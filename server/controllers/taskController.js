// ============================================================
// StudyAI - Day 12: User-Scoped Task Controllers (ES Module)
// Reuses Day 3 database.js, Day 1 sampleData.js, and Day 3 transforms.js.
// Legacy sample tasks without userId remain inaccessible to authenticated users.
// ============================================================

import { createDatabase } from "../data/database.js";
import { student as sampleStudent, tasks as sampleTasks } from "../data/sampleData.js";
import transforms from "../utils/transforms.js";

const { transformTask } = transforms;

const SUPPORTED_SORT_FIELDS = ["dueDate", "priority", "title", "status", "subject", "id"];
const SUPPORTED_SORT_ORDERS = ["asc", "desc"];

/**
 * Formats a task for API responses while preserving its owner userId.
 * @param {Object} task - Stored task object.
 * @returns {Object} Clean API task object.
 */
const formatTaskResponse = (task) => ({
  ...transformTask(task),
  ...(task?.userId !== undefined ? { userId: task.userId } : {}),
});

/**
 * Builds an independent seed copy from Day 1 sampleData with "task-001" string IDs
 * so the original sampleData arrays and objects remain completely untouched.
 * Note: Legacy sample tasks have no userId and are therefore hidden from user queries.
 */
const buildInitialSeedData = () => ({
  student: {
    ...sampleStudent,
    enrolledSubjects: [...sampleStudent.enrolledSubjects],
    createdAt: new Date(sampleStudent.createdAt.getTime()),
  },
  tasks: sampleTasks.map((task) => ({
    ...task,
    id: typeof task.id === "number" ? `task-${String(task.id).padStart(3, "0")}` : task.id,
    dueDate: new Date(task.dueDate.getTime()),
  })),
});

// Single shared in-memory database instance for the Express REST API
const db = createDatabase(buildInitialSeedData());

/**
 * GET /api/tasks
 * Retrieves tasks owned by req.user.id with optional status/priority filtering and sorting.
 */
const getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, sort, order } = req.query;

    if (sort !== undefined && !SUPPORTED_SORT_FIELDS.includes(sort)) {
      return res.status(400).json({
        success: false,
        message: `Unsupported sort field "${sort}". Supported fields: ${SUPPORTED_SORT_FIELDS.join(", ")}.`,
      });
    }

    if (order !== undefined && !SUPPORTED_SORT_ORDERS.includes(order)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sort order "${order}". Expected "asc" or "desc".`,
      });
    }

    const matchingTasks = db.getAllTasks({
      userId: req.user.id,
      status,
      priority,
      sortBy: sort,
      order: order ?? "asc",
    });

    const formattedTasks = matchingTasks.map(formatTaskResponse);

    return res.status(200).json({
      success: true,
      count: formattedTasks.length,
      data: formattedTasks,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/tasks/:id
 * Retrieves a single task owned by req.user.id, or returns HTTP 404 if missing or unowned.
 */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = db.getTask(id);

    if (!task || task.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatTaskResponse(task),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/tasks
 * Creates a new task owned by req.user.id (never trusting client-supplied userId).
 */
const createTask = async (req, res, next) => {
  try {
    const { title, subject, status = "pending", priority = "medium", dueDate } = req.body;

    const taskPayload = {
      title: title.trim(),
      subject: subject.trim(),
      status,
      priority,
      userId: req.user.id,
      ...(dueDate !== undefined ? { dueDate } : {}),
    };

    const createdTask = db.addTask(taskPayload);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: formatTaskResponse(createdTask),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/tasks/:id
 * Updates supplied fields on an owned task immutably while preserving id and userId.
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existingTask = db.getTask(id);

    if (!existingTask || existingTask.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { title, subject, status, priority, dueDate } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updatedTask = db.updateTask(id, updates);

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: formatTaskResponse(updatedTask),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/tasks/:id
 * Deletes an owned task by ID, or returns HTTP 404 if missing or owned by another user.
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existingTask = db.getTask(id);

    if (!existingTask || existingTask.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const deletedTask = db.deleteTask(id);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: formatTaskResponse(deletedTask),
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
