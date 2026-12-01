import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import shoeRoute from "./routes/shoeRoute.js";
import newsletterRoute from "./routes/newsletterRoute.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";

const app = express();
const port = process.env.PORT || 8000;

app.use(
  cors(
    process.env.FRONTEND_ORIGIN
      ? { origin: process.env.FRONTEND_ORIGIN }
      : undefined
  )
);
app.use(express.json());

let connectionPromise;

const connectDb = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (mongoose.connection.readyState === 0) {
    connectionPromise = null;
  }

  if (!connectionPromise) {
    const mongoUri =
      process.env.MONGODB_URI ||
      (process.env.NODE_ENV !== "production"
        ? "mongodb://127.0.0.1:27017/snowstep"
        : "");

    if (!mongoUri) {
      throw new Error("MONGODB_URI must be configured in production.");
    }

    connectionPromise = mongoose.connect(mongoUri).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;
};

app.get("/api/health", async (req, res) => {
  try {
    await connectDb();
    res.status(200).json({ success: true, database: "connected" });
  } catch (error) {
    console.error(`Health check failed: ${error.message}`);
    res.status(503).json({
      success: false,
      database: "disconnected",
      message: "The database is currently unavailable.",
    });
  }
});

app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    console.error(`Unable to connect to the database: ${error.message}`);
    res.status(503).json({
      success: false,
      message: "The database is currently unavailable.",
    });
  }
});

app.use("/shoe", shoeRoute);
app.use("/api/shoes", shoeRoute);
app.use("/api/newsletter", newsletterRoute);
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Snowstep server running on port ${port}`);
  });
}

export default app;