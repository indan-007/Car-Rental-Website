import express from "express";
import { changeBookingStatus, checkAvailabilityOfCar, createBooking, getOwnerBookings, getUserBookings } from "../controllers/bookingController.js";
import { protect } from "../middleware/auth.js";

const bookingRouter = express.Router();

bookingRouter.post('/check-availability', checkAvailabilityOfCar);
bookingRouter.post('/create', protect, createBooking);
bookingRouter.get('/user', protect, getUserBookings);
bookingRouter.get('/owner', protect, getOwnerBookings);
bookingRouter.put('/change-status', protect, changeBookingStatus);

// Temporary: list all bookings (unauthenticated) for development
// Remove or protect before production
bookingRouter.get('/', async (req, res) => {
  try {
    const bookings = await (await import('../models/Booking.js')).default.find({}).populate('car');
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default bookingRouter
