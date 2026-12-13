// ============================================================
// StudyAI - Day 10: Express Backend Server (ES Module)
// ============================================================

import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables explicitly from server/.env
dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Enable Cross-Origin Resource Sharing and JSON body parsing
app.use(cors());
app.use(express.json());

/**
 * Health check endpoint to verify that the Express server is running.
 */
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StudyAI backend is running",
    status: "healthy",
  });
});

// Clean error-handling middleware (does not expose env variables or internal secrets)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message: "Internal server error",
  });
});

const server = app.listen(PORT, () => {
  console.log(`StudyAI Express server running on port ${PORT}`);
});

server.on("error", (error) => {
  console.error(`Failed to start StudyAI server on port ${PORT}: ${error.message}`);
  process.exitCode = 1;
});

export { app, server };
