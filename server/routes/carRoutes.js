import express from "express";
import Car from "../models/Car.js";

const carRouter = express.Router();

// Get all cars
carRouter.get("/", async (req, res) => {
  try {
    const cars = await Car.find();
    res.json({ success: true, cars });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

export default carRouter
