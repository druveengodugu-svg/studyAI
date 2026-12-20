// ============================================================
// StudyAI - Day 12: Express Backend Server with JWT Auth (ES Module)
// ============================================================

import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import logger from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Load environment variables explicitly from server/.env
dotenv.config({ path: path.resolve(__dirname, ".env") });

// 2. Initialize Express
const app = express();
const PORT = Number(process.env.PORT) || 5000;

// 3. Configure CORS
app.use(cors());

// 4. Configure JSON body parsing
app.use(express.json());

// 5. Register request logger before routes
app.use(logger);

// 6. Public health check endpoint (Day 10)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StudyAI backend is running",
    status: "healthy",
  });
});

// 7. Mount Authentication & Protected Task REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// 8. Register 404 handler for unknown routes
app.use(notFoundHandler);

// 9. Register global error handler after all routes and 404 handler
app.use(errorHandler);

// 10. Start server
const server = app.listen(PORT, () => {
  console.log(`StudyAI Express server running on port ${PORT}`);
});

server.on("error", (error) => {
  console.error(`Failed to start StudyAI server on port ${PORT}: ${error.message}`);
  process.exitCode = 1;
});

export { app, server };
