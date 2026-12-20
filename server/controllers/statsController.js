// ============================================================
// StudyAI - Day 14: Dashboard Analytics Controller (ES Module)
// Uses server local calendar dates (YYYY-MM-DD) consistently for
// weekly progress calculations.
// ============================================================

import Subject from "../models/Subject.js";
import Task from "../models/Task.js";

const DEFAULT_FALLBACK_COLOR = "#64748B";

/**
 * Formats a Date into the server's local calendar date string (YYYY-MM-DD).
 * @param {Date} date - Date instance.
 * @returns {string} Local calendar date key.
 */
const toLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Builds the chronological array of the previous 7 local calendar days (including today).
 * @param {Date} [referenceDate=new Date()] - Anchor date.
 * @returns {Array<{ date: string, completedTasks: number }>} 7-day timeline.
 */
const buildLastSevenDays = (referenceDate = new Date()) => {
  const days = [];
  const base = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayDate = new Date(base);
    dayDate.setDate(base.getDate() - offset);
    days.push({
      date: toLocalDateKey(dayDate),
      completedTasks: 0,
    });
  }

  return days;
};

/**
 * GET /api/stats/dashboard
 * Computes status counts, priority counts, completion rate, subject breakdown,
 * and 7-day weekly progress scoped strictly to req.user.id.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [userSubjects, userTasks] = await Promise.all([
      Subject.find({ user: userId }).sort({ name: 1 }),
      Task.find({ userId }),
    ]);

    const tasksByStatus = {
      pending: 0,
      "in-progress": 0,
      completed: 0,
    };

    const tasksByPriority = {
      high: 0,
      medium: 0,
      low: 0,
    };

    // Seed subject breakdown with all user subjects (including those with 0 tasks)
    const breakdownBySubjectId = new Map();
    const breakdownBySubjectName = new Map();

    for (const subj of userSubjects) {
      const entry = {
        subjectId: subj._id.toString(),
        name: subj.name,
        color: subj.color,
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
      };
      breakdownBySubjectId.set(entry.subjectId, entry);
      breakdownBySubjectName.set(subj.name.toLowerCase(), entry);
    }

    const weeklyProgress = buildLastSevenDays(new Date());
    const weeklyMap = new Map(weeklyProgress.map((item) => [item.date, item]));

    for (const task of userTasks) {
      if (task.status in tasksByStatus) {
        tasksByStatus[task.status] += 1;
      }

      if (task.priority in tasksByPriority) {
        tasksByPriority[task.priority] += 1;
      }

      // Weekly progress counts tasks completed during the last 7 local calendar days
      if (task.status === "completed" && task.completedAt instanceof Date) {
        const completedKey = toLocalDateKey(task.completedAt);
        const dayBucket = weeklyMap.get(completedKey);
        if (dayBucket) {
          dayBucket.completedTasks += 1;
        }
      }

      // Match task to Subject document by subjectId first, then by name, else create fallback bucket
      const linkedId = task.subjectId ? task.subjectId.toString() : null;
      let subjectEntry = linkedId ? breakdownBySubjectId.get(linkedId) : null;

      if (!subjectEntry && task.subject) {
        subjectEntry = breakdownBySubjectName.get(task.subject.toLowerCase()) ?? null;
      }

      if (!subjectEntry) {
        const fallbackName = task.subject || "Unassigned";
        const key = fallbackName.toLowerCase();
        subjectEntry = breakdownBySubjectName.get(key);

        if (!subjectEntry) {
          subjectEntry = {
            subjectId: null,
            name: fallbackName,
            color: DEFAULT_FALLBACK_COLOR,
            totalTasks: 0,
            completedTasks: 0,
            pendingTasks: 0,
            inProgressTasks: 0,
          };
          breakdownBySubjectName.set(key, subjectEntry);
        }
      }

      subjectEntry.totalTasks += 1;
      if (task.status === "completed") subjectEntry.completedTasks += 1;
      else if (task.status === "pending") subjectEntry.pendingTasks += 1;
      else if (task.status === "in-progress") subjectEntry.inProgressTasks += 1;
    }

    const totalTasks = userTasks.length;
    const completionRate =
      totalTasks === 0
        ? 0
        : Number(((tasksByStatus.completed / totalTasks) * 100).toFixed(2));

    const subjectBreakdown = Array.from(new Set(breakdownBySubjectName.values()));

    return res.status(200).json({
      success: true,
      data: {
        totalTasks,
        tasksByStatus,
        tasksByPriority,
        completionRate,
        subjectBreakdown,
        weeklyProgress,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export { getDashboardStats };
