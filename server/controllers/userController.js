import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Car from "../models/Car.js";

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "dev_secret", {
    expiresIn: "30d",
  });
};

//Register User (Standard, not used by Firebase flow but good to have)
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    const token = generateToken(user._id.toString());
    res.json({ success: true, token, user });
  } catch (error) {
    console.error("Register User Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Login User (Standard, not used by Firebase flow)
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }
    const token = generateToken(user._id.toString());
    res.json({ success: true, token, user });
  } catch (error) {
    console.error("Login User Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get User data using Token (JWT)
export const getUserData = async (req, res) => {
  try {
    const { user } = req;
    res.json({ success: true, user });
  } catch (error) {
    console.error("Get User Data Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Cars for the Frontend
export const getCars = async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true });
    res.json({ success: true, cars });
  } catch (error) {
    console.error("Get Cars Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify Firebase idToken and create/update user in MongoDB
export const firebaseLogin = async (req, res) => {
  try {
    const { idToken, role, name: clientName } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: "No idToken provided" });
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) {
      console.error("CRITICAL SERVER ERROR: FIREBASE_API_KEY is not configured.");
      return res.status(500).json({ success: false, message: "Server not configured for Firebase" });
    }

    const verifyUrl = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`;
    const resp = await fetch(verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    const json = await resp.json();

    if (!resp.ok || json.error) {
      console.error("Firebase token verification failed:", json.error);
      return res.status(401).json({ success: false, message: "Invalid Firebase token" });
    }

    const fbUser = json.users[0];
    const email = fbUser.email;
    const firebaseName = fbUser.displayName || "";

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: clientName || firebaseName,
        email,
        role: role || 'customer',
        password: "", // Not needed for Firebase auth
      });
    } else {
      if (!user.name && (clientName || firebaseName)) {
        user.name = clientName || firebaseName;
        await user.save();
      }
    }

    const token = generateToken(user._id.toString());
    res.json({ success: true, token, user });
  } catch (error) {
    console.error("Firebase Login Controller Error:", error);
    res.status(500).json({ success: false, message: "An unexpected server error occurred." });
  }
};