import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import ownerRouter from "./routes/ownerRoutes.js";
import carRouter from "./routes/carRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import subscriberRouter from "./routes/subscriberRoutes.js";

// Initialize Express App
const app = express();

// Simple request logger to help debug incoming requests and status codes in dev
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`
    );
  });
  next();
});

// Connect Database
try {
  await connectDB();
  console.log("MongoDB Connected Successfully");
} catch (error) {
  console.error("MongoDB Connection Error:", error.message);
  process.exit(1);
}

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      // Vite dev server default port (user uses 5174)
      "http://localhost:5174",
      "http://127.0.0.1:5174",
      "http://localhost:5175",
      "http://127.0.0.1:5175",
      "http://localhost:3000",
      "http://localhost:5000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Mock data when DB is disabled
if (process.env.DISABLE_DB === "true") {
  const mockCars = [
    {
      _id: "1",
      brand: "BMW",
      model: "X5",
      type: "SUV",
      year: 2006,
      transmission: "Semi-Automatic",
      fuelType: "Hybrid",
      seats: 4,
      pricePerDay: 300,
      location: "New York",
      image:
        "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?q=80&w=2940&auto=format&fit=crop",
      available: true,
    },
    {
      _id: "2",
      brand: "Toyota",
      model: "Corolla",
      type: "Sedan",
      year: 2021,
      transmission: "Automatic",
      fuelType: "Diesel",
      seats: 4,
      pricePerDay: 130,
      location: "Los Angeles",
      image:
        "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?q=80&w=2069&auto=format&fit=crop",
      available: true,
    },
    {
      _id: "3",
      brand: "Jeep",
      model: "Wrangler",
      type: "SUV",
      year: 2023,
      transmission: "Automatic",
      fuelType: "Hybrid",
      seats: 4,
      pricePerDay: 200,
      location: "Los Angeles",
      image:
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=2940&auto=format&fit=crop",
      available: true,
    },
    {
      _id: "4",
      brand: "Ford",
      model: "Neo 6",
      type: "Sedan",
      year: 2022,
      transmission: "Semi-Automatic",
      fuelType: "Diesel",
      seats: 2,
      pricePerDay: 209,
      location: "Houston",
      image:
        "https://images.unsplash.com/photo-1606664515555-c04c9a4f1777?q=80&w=2940&auto=format&fit=crop",
      available: true,
    },
  ];

  app.get("/api/cars", (req, res) => {
    res.json({ success: true, cars: mockCars });
  });
}

// Mount routes
app.use(
  "/api/cars",
  process.env.DISABLE_DB === "true" ? (req, res, next) => next() : carRouter
);
app.use("/api/users", userRouter);
app.use("/api/owners", ownerRouter);
// Also mount singular path to avoid client/server path mismatches
app.use("/api/owner", ownerRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/subscribers", subscriberRouter);

app.get("/", (req, res) => res.send("Server is running"));

// Debug endpoint to list registered routes and router stacks
// Use this after restarting the server to verify mounted paths (safe in dev only)
app.get("/__routes", (req, res) => {
  try {
    const routes = [];
    app._router.stack.forEach((layer) => {
      if (layer.route && layer.route.path) {
        // Direct routes like app.get/post
        routes.push({
          type: "route",
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        });
      } else if (layer.name === "router" && layer.regexp) {
        // Mounted routers (may include ownerRouter, carRouter, etc.)
        routes.push({
          type: "router",
          regexp: layer.regexp.toString(),
          // attempt to show keys from the router stack
          stack:
            layer.handle && layer.handle.stack
              ? layer.handle.stack.map((l) => l.route && l.route.path)
              : null,
        });
      }
    });
    res.json({ success: true, routes });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

if (process.env.DISABLE_DB === "true") {
  // Lightweight mock endpoints for development without MongoDB
  const mockCars = [
    {
      _id: "1",
      brand: "BMW",
      model: "X5",
      category: "SUV",
      year: 2006,
      image: "/car_image1.png",
      location: "New York",
      pricePerDay: 300,
    },
    {
      _id: "2",
      brand: "Toyota",
      model: "Corolla",
      category: "Sedan",
      year: 2021,
      image: "/car_image2.png",
      location: "Chicago",
      pricePerDay: 130,
    },
    {
      _id: "3",
      brand: "Jeep",
      model: "Wrangler",
      category: "SUV",
      year: 2023,
      image: "/car_image3.png",
      location: "Los Angeles",
      pricePerDay: 200,
    },
  ];
  const mockBookings = [];

  app.get("/api/cars", (req, res) => res.json(mockCars));
  app.get("/api/bookings", (req, res) =>
    res.json({ success: true, bookings: mockBookings })
  );
  app.get("/api/users/data", (req, res) => {
    // Not logged in by default in mock mode
    return res.json({ success: false, message: "Not authenticated (mock)" });
  });
  app.post("/api/users/register", (req, res) => {
    // Accept any credentials and return a mock token
    return res.json({ success: true, token: "mock-dev-token" });
  });
  app.post("/api/users/login", (req, res) => {
    // Accept any credentials and return a mock token
    return res.json({ success: true, token: "mock-dev-token" });
  });
} else {
  app.use("/api/users", userRouter);
  app.use("/api/owner", ownerRouter);
  app.use("/api/cars", carRouter);
  app.use("/api/bookings", bookingRouter);
  app.use("/api/admin", adminRouter);
}

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));

// Centralized error handler (must be after all routes)
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err && err.stack ? err.stack : err);
  const status = err && err.status ? err.status : 500;
  const response = {
    success: false,
    message: err.message || "Internal Server Error",
  };
  // Include stack in development for easier debugging
  if (process.env.NODE_ENV !== "production") {
    response.stack = err.stack;
  }
  res.status(status).json(response);
});
