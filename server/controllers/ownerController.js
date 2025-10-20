import imagekit from "../configs/imageKit.js";
import Car from "../models/Car.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import fs from "fs";

// API to change Role of User
export const changeRoleToOwner = async (req, res) => {
  try {
    const { _id } = req.user;
    await User.findByIdAndUpdate(_id, { role: "owner" });
    res.json({ success: true, message: "Now you can list cars" });
  } catch (error) {
    console.error(error);
    // If this is a Mongoose validation error, extract field messages
    if (error && error.name === "ValidationError" && error.errors) {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.json({
        success: false,
        message: `Validation failed: ${messages.join(", ")}`,
      });
    }
    res.json({ success: false, message: error.message });
  }
};

// API to List Car
export const addCar = async (req, res) => {
  try {
    const { _id } = req.user;
    // Frontend sends multipart form with `image` and a `carData` JSON string.
    // Parse `carData` if present, otherwise fall back to fields on req.body
    let car = {};
    if (req.body && req.body.carData) {
      try {
        car = JSON.parse(req.body.carData);
      } catch (err) {
        // If parsing fails, fall back to raw body
        car = req.body;
      }
    } else {
      car = req.body || {};
    }
    const imageFile = req.file || (Array.isArray(req.files) && req.files[0]);

    // Debug: log incoming payload
    console.log("addCar payload – body:", car);
    console.log(
      "addCar payload – file:",
      !!imageFile,
      imageFile && imageFile.originalname
    );

    // Basic server-side validation for required fields
    const requiredFields = [
      "brand",
      "model",
      "year",
      "pricePerDay",
      "category",
      "transmission",
      "fuel_type",
      "location",
      "description",
      "seating_capacity",
    ];

    const missing = requiredFields.filter((f) => {
      const v = car[f];
      return v === undefined || v === null || String(v).trim() === "";
    });

    if (!imageFile) missing.push("image");

    if (missing.length > 0) {
      return res.json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}`,
      });
    }

    // Coerce numeric fields
    car.year = Number(car.year) || 0;
    car.pricePerDay = Number(car.pricePerDay) || 0;
    car.seating_capacity = Number(car.seating_capacity) || 0;

    // Upload Image to ImageKit
    let image = undefined;
    if (imageFile) {
      const fileBuffer = fs.readFileSync(imageFile.path);
      const response = await imagekit.upload({
        file: fileBuffer,
        fileName: imageFile.originalname,
        folder: "/cars",
      });

      // For URL Generation works for both images and videos
      var optimizedImageUrl = imagekit.url({
        path: response.filePath,
        transformation: [
          { width: "1280" }, // Width resizing
          { quality: "auto" }, // Auto Compression
          { format: "webp" }, // Convert to modern format
        ],
      });
      image = optimizedImageUrl;
    }

    await Car.create({ ...car, owner: _id, image });

    res.json({ success: true, message: "Car Added" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to List Owner cars
export const getOwnerCars = async (req, res) => {
  try {
    const { _id } = req.user;
    const cars = await Car.find({ owner: _id });
    res.json({ success: true, cars });
  } catch (error) {
    console.error(error.message);
    return res.json({ success: false, message: error.message });
  }
};

// API to Toggle Car Availability
export const toggleCarAvailability = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);

    // Checking is car belongs to the user
    if (car.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    car.isAvailable = !car.isAvailable;
    await car.save();

    res.json({ success: true, message: "Availability toggled" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API tp Delete a car
export const deleteCar = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);

    // Checking is acr belongs to the user
    if (!car || car.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    await Car.findByIdAndDelete(carId);
    return res.json({ success: true, message: "Car deleted" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get Dashboard data
export const getDashboardData = async (req, res) => {
  try {
    const { _id, role } = req.user;

    if (role !== "owner")
      return res.json({ success: false, message: "Unauthorized" });

    const cars = await Car.find({ owner: _id });
    const bookings = await Booking.find({ owner: _id })
      .populate("car")
      .sort({ createdAt: -1 });

    const pendingBookings = await Booking.find({
      owner: _id,
      status: "pending",
    });
    const completedBookings = await Booking.find({
      owner: _id,
      status: "completed",
    });

    // Calculate monthlyRevenue from bookings where status is confirmed
    const monthlyRevenue = bookings
      .slice()
      .filter((booking) => booking.status === "confirmed")
      .reduce((acc, booking) => acc + booking.price, 0);

    const dashboardData = {
      totalCars: cars.length,
      totalBookings: bookings.length,
      pendingBookings: pendingBookings.length,
      completedBookings: completedBookings.length,
      recentBookings: bookings.slice(0, 3),
      monthlyRevenue,
    };

    // Return DashboardData with capital D to match client usage
    res.json({ success: true, DashboardData: dashboardData });
  } catch (error) {
    console.error(error.message);
    return res.json({ success: false, message: error.message });
  }
};

// API to update user image
export const updateUserImage = async (req, res) => {
  try {
    const { _id } = req.user;

    const imageFile = req.file;

    // Upload Image to ImageKit
    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/users",
    });

    // Optimization through imagekit URL transformation
    var optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { width: "480" }, // Width resizing
        { quality: "auto" }, // Auto Compression
        { format: "webp" }, // Convert to modern format
      ],
    });

    const image = optimizedImageUrl;

    await User.findByIdAndUpdate(_id, { image });
    res.json({ success: true, message: "Image Updated" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to update an existing car
export const updateCar = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    console.log("updateCar called, carId:", carId);
    console.log("request body keys:", Object.keys(req.body));

    let car = await Car.findById(carId);
    if (!car) return res.json({ success: false, message: "Car not found" });
    if (car.owner.toString() !== _id.toString())
      return res.json({ success: false, message: "Unauthorized" });

    // Parse incoming carData if present
    let updated = {};
    if (req.body && req.body.carData) {
      try {
        updated = JSON.parse(req.body.carData);
      } catch (err) {
        updated = req.body;
      }
    } else {
      updated = req.body || {};
    }

    const imageFile = req.file || (Array.isArray(req.files) && req.files[0]);

    // If image provided, upload and set new image URL
    if (imageFile) {
      const fileBuffer = fs.readFileSync(imageFile.path);
      const response = await imagekit.upload({
        file: fileBuffer,
        fileName: imageFile.originalname,
        folder: "/cars",
      });
      const optimizedImageUrl = imagekit.url({
        path: response.filePath,
        transformation: [
          { width: "1280" },
          { quality: "auto" },
          { format: "webp" },
        ],
      });
      updated.image = optimizedImageUrl;
    }

    // Coerce numeric fields
    if (updated.year) updated.year = Number(updated.year) || 0;
    if (updated.pricePerDay)
      updated.pricePerDay = Number(updated.pricePerDay) || 0;
    if (updated.seating_capacity)
      updated.seating_capacity = Number(updated.seating_capacity) || 0;

    await Car.findByIdAndUpdate(carId, { $set: updated });
    return res.json({ success: true, message: "Car updated" });
  } catch (error) {
    console.error(error.message);
    return res.json({ success: false, message: error.message });
  }
};
// (file cleaned; no duplicated code follows)
