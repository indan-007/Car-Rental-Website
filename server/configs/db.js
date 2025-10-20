import mongoose from "mongoose";

const DEFAULT_DB_NAME = "car-rental";

/**
 * Connect to MongoDB with retries and clear logging.
 * Does not print the full connection string to avoid leaking credentials.
 */
const connectDB = async ({ maxRetries = 5, retryDelayMs = 2000 } = {}) => {
  const baseUri = process.env.MONGODB_URI;

  if (!baseUri) {
    console.error(
      "MongoDB connection failed: MONGODB_URI is not defined in environment."
    );
    process.exit(1);
  }

  const connectUri = `${baseUri}/${DEFAULT_DB_NAME}`;

  mongoose.connection.on("connected", () => console.log("MongoDB: connected"));
  mongoose.connection.on("disconnected", () =>
    console.warn("MongoDB: disconnected")
  );
  mongoose.connection.on("error", (err) =>
    console.error("MongoDB error:", err && err.message ? err.message : err)
  );

  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      attempt += 1;
      if (attempt > 1) {
        console.log(`MongoDB: retry attempt ${attempt} of ${maxRetries}...`);
      } else {
        console.log("MongoDB: attempting initial connection...");
      }

      await mongoose.connect(connectUri, {
        // mongoose 6+ ignores these options but keeping safe defaults
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      // connection successful
      console.log("MongoDB: connected successfully");
      return;
    } catch (err) {
      console.error(
        `MongoDB connection attempt ${attempt} failed:`,
        err && err.message ? err.message : err
      );
      if (attempt >= maxRetries) {
        console.error("MongoDB: all connection attempts failed. Exiting.");
        process.exit(1);
      }
      // wait before next attempt (exponential backoff)
      const delay = retryDelayMs * attempt;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
};

export default connectDB;
