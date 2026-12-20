// ============================================================
// StudyAI - Day 13: MongoDB Connection Configuration (ES Module)
// ============================================================

import dns from "node:dns";
import mongoose from "mongoose";

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Ensures Node's c-ares DNS resolver has reachable DNS servers for mongodb+srv://
 * when the local OS defaults Node DNS to loopback (127.0.0.1 / ::1).
 */
const ensureSrvDnsServers = (mongoUri) => {
  if (!mongoUri.startsWith("mongodb+srv://")) {
    return;
  }

  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length === 0 ||
    currentServers.every((addr) => addr === "127.0.0.1" || addr === "::1");

  if (onlyLoopback) {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
  }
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

  ensureSrvDnsServers(mongoUri);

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
