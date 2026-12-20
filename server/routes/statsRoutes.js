// ============================================================
// StudyAI - Day 14: Stats & Analytics Routes (ES Module)
// ============================================================

import { Router } from "express";
import { getDashboardStats } from "../controllers/statsController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/dashboard", protect, getDashboardStats);

export default router;
