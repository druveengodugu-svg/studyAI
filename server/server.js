// ============================================================
// StudyAI - Day 14: Express Backend Server with MongoDB,
// JWT Auth, Subjects, Tasks, and Dashboard Analytics
// ============================================================

import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB, getDatabaseStatus } from "./config/database.js";
import logger from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Load environment variables explicitly from server/.env
dotenv.config({ path: path.resolve(__dirname, ".env") });

// 2. Initialize Express
const app = express();
const PORT = Number(process.env.PORT) || 5000;

// 3. Configure CORS for the React frontend origin and JSON body parsing
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server / Postman requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error("Not allowed by CORS");
      corsError.status = 403;
      return callback(corsError);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// 4. Register request logger before routes
app.use(logger);

// 5. Public health check endpoint (exposes connection status without credentials)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StudyAI backend is running",
    status: "healthy",
    database: getDatabaseStatus(),
  });
});

// 6. Mount Authentication, Subject, Task, and Analytics REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/stats", statsRoutes);

// 7. Register 404 and global error-handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// 8. Connect to MongoDB first, then start accepting API requests
const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`StudyAI Express server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error(`Failed to start StudyAI server on port ${PORT}: ${error.message}`);
      process.exit(1);
    });
  } catch (error) {
    console.error("Server startup aborted because MongoDB connection failed.");
    process.exit(1);
  }
};

startServer();

export { app };
