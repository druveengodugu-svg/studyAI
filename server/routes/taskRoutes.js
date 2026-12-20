// ============================================================
// StudyAI - Day 12: Protected Task REST API Routes (ES Module)
// ============================================================

import { Router } from "express";
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";
import {
  validateCreateTask,
  validateUpdateTask,
} from "../middleware/validateTask.js";

const router = Router();

// All /api/tasks routes require a valid authenticated JWT
router.use(protect);

router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.post("/", validateCreateTask, createTask);
router.put("/:id", validateUpdateTask, updateTask);
router.delete("/:id", deleteTask);

export default router;
