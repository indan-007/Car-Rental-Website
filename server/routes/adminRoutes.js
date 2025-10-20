import express from "express";
import User from "../models/User.js";
import Car from "../models/Car.js";

const adminRouter = express.Router();

adminRouter.get("/dashboard", async (req, res) => {
  try {
    const users = await User.countDocuments();
    const cars = await Car.countDocuments();

    // 🔹 Later, replace these with real Booking model queries
    const totalBookings = 0;
    const pendingBookings = 0;
    const completedBookings = 0;
    const recentBookings = [];
    const monthlyBookings = 0;
    const monthlyRevenue = 0;

    res.json({
      totalCars: cars,
      totalBookings,
      pendingBookings,
      completedBookings,
      recentBookings,
      monthlyBookings,
      monthlyRevenue,
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

export default adminRouter;
