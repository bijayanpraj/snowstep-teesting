
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import shoeRoute from "./routes/shoeRoute.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";

const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_ORIGIN,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// ==========================================
// MONGODB CONNECTION
// ==========================================

let connectionPromise;

const connectDb = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const mongoUri =
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV !== "production"
      ? "mongodb://127.0.0.1:27017/snowstep"
      : "");

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  connectionPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    })
    .then(() => {
      console.log("MongoDB connected successfully");
    })
    .catch((error) => {
      connectionPromise = null;
      console.error("MongoDB connection failed:", error.message);
      throw error;
    });

  return connectionPromise;
};

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", async (req, res) => {
  try {
    await connectDb();

    res.status(200).json({
      success: true,
      service: "snowstep-api",
      database: "connected",
    });
  } catch (error) {
    console.error("Health check failed:", error.message);

    res.status(503).json({
      success: false,
      service: "snowstep-api",
      database: "disconnected",
      message: "Database connection failed.",
    });
  }
});

// ==========================================
// DATABASE MIDDLEWARE
// ==========================================

app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    console.error("Database unavailable:", error.message);

    res.status(503).json({
      success: false,
      message: "The database is currently unavailable.",
    });
  }
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/shoe", shoeRoute);
app.use("/api/shoe", shoeRoute);
app.use("/api/shoes", shoeRoute);

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ==========================================
// ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error);

  const status =
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status <= 599
      ? error.status
      : 500;

  res.status(status).json({
    success: false,
    message:
      status === 400
        ? "The request body is invalid."
        : "An unexpected server error occurred.",
  });
});

// ==========================================
// EXPORT EXPRESS APP FOR VERCEL
// ==========================================

export default app;
