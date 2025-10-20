import connectDB from "../configs/db.js";
import Car from "../models/Car.js";

const run = async () => {
  try {
    await connectDB();
    console.log("Connected to DB, fetching first two cars...");

    const cars = await Car.find().sort({ createdAt: 1 }).limit(2);
    if (!cars || cars.length === 0) {
      console.log("No cars found.");
      process.exit(0);
    }

    console.log("First two cars:");
    cars.forEach((c, i) => {
      console.log(
        `${i + 1}) _id: ${c._id} | ${c.brand} ${c.model} | pricePerDay: ${
          c.pricePerDay
        } | location: ${c.location}`
      );
    });

    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message || err);
    process.exit(1);
  }
};

run();
