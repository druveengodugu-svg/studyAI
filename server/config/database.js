// ============================================================
// StudyAI - Day 13: MongoDB Connection Configuration (ES Module)
// ============================================================

import mongoose from "mongoose";

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Returns the current Mongoose connection status label without exposing URIs or credentials.
 * @returns {string} Connection status ("connected", "disconnected", "connecting", or "disconnecting").
 */
const getDatabaseStatus = () =>
  READY_STATE_LABELS[mongoose.connection.readyState] || "disconnected";

/**
 * Establishes a connection to MongoDB using process.env.MONGODB_URI.
 * Throws if MONGODB_URI is missing and never logs connection strings or credentials.
 * @returns {Promise<typeof mongoose>} Active Mongoose instance.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.trim() === "") {
    throw new Error("MONGODB_URI is missing from environment variables.");
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(
      `MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`
    );
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};

export { connectDB, getDatabaseStatus };
