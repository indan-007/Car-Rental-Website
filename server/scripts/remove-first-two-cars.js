import connectDB from "../configs/db.js";
import Car from "../models/Car.js";

const run = async () => {
  try {
    await connectDB();
    console.log("Connected to DB, fetching cars...");

    // Find the first two cars by creation time
    const cars = await Car.find().sort({ createdAt: 1 }).limit(2);
    if (!cars || cars.length === 0) {
      console.log("No cars found.");
      process.exit(0);
    }

    console.log("Will remove the following cars:");
    cars.forEach((c) => console.log(`${c._id} - ${c.brand} ${c.model}`));

    const ids = cars.map((c) => c._id);
    const result = await Car.deleteMany({ _id: { $in: ids } });
    console.log(`Deleted ${result.deletedCount} car(s).`);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message || err);
    process.exit(1);
  }
};

run();
