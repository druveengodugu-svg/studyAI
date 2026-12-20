// ============================================================
// StudyAI - Day 13: Task Controller with Mongoose & Pagination (ES Module)
// ============================================================

import mongoose from "mongoose";
import Task from "../models/Task.js";

const SUPPORTED_SORT_FIELDS = [
  "dueDate",
  "priority",
  "title",
  "status",
  "subject",
  "createdAt",
  "updatedAt",
];
const SUPPORTED_SORT_ORDERS = ["asc", "desc"];
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * Formats a Mongoose Task document for consistent API responses.
 * @param {Object} taskDoc - Mongoose Task document.
 * @returns {Object} Clean API task object.
 */
const formatTaskResponse = (taskDoc) => {
  const formattedDueDate =
    taskDoc.dueDate instanceof Date
      ? taskDoc.dueDate.toISOString().slice(0, 10)
      : null;

  return {
    _id: taskDoc._id,
    id: taskDoc._id.toString(),
    title: taskDoc.title,
    subject: taskDoc.subject,
    status: taskDoc.status,
    priority: taskDoc.priority,
    dueDate: formattedDueDate,
    userId: taskDoc.userId.toString(),
    createdAt: taskDoc.createdAt,
    updatedAt: taskDoc.updatedAt,
  };
};

/**
 * Parses and validates positive integer pagination query parameters.
 * @param {*} rawValue - Query parameter value.
 * @param {number} fallback - Default value when omitted.
 * @param {string} fieldName - Parameter label for error messages.
 * @returns {number} Validated positive integer.
 */
const parsePositiveInteger = (rawValue, fallback, fieldName) => {
  if (rawValue === undefined) {
    return fallback;
  }

  const trimmed = String(rawValue).trim();
  if (!/^\d+$/.test(trimmed)) {
    const err = new Error(`${fieldName} must be a positive integer.`);
    err.status = 400;
    throw err;
  }

  const parsed = Number(trimmed);
  if (parsed < 1) {
    const err = new Error(`${fieldName} must be at least 1.`);
    err.status = 400;
    throw err;
  }

  return parsed;
};

/**
 * GET /api/tasks
 * Fetches paginated, filtered, and sorted tasks belonging solely to req.user.id.
 */
const getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, sort, order, page: rawPage, limit: rawLimit } = req.query;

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

    const page = parsePositiveInteger(rawPage, DEFAULT_PAGE, "page");
    const limit = parsePositiveInteger(rawLimit, DEFAULT_LIMIT, "limit");

    if (limit > MAX_LIMIT) {
      return res.status(400).json({
        success: false,
        message: `limit must not exceed ${MAX_LIMIT}.`,
      });
    }

    const queryFilter = { userId: req.user.id };
    if (status !== undefined) queryFilter.status = status;
    if (priority !== undefined) queryFilter.priority = priority;

    const sortField = sort ?? "createdAt";
    const sortDirection = (order ?? (sort ? "asc" : "desc")) === "asc" ? 1 : -1;
    const sortOptions = { [sortField]: sortDirection };

    const skip = (page - 1) * limit;

    const [totalTasks, matchingTasks] = await Promise.all([
      Task.countDocuments(queryFilter),
      Task.find(queryFilter).sort(sortOptions).skip(skip).limit(limit),
    ]);

    const formattedTasks = matchingTasks.map(formatTaskResponse);
    const totalPages = Math.ceil(totalTasks / limit);

    return res.status(200).json({
      success: true,
      count: formattedTasks.length,
      data: formattedTasks,
      pagination: {
        currentPage: page,
        totalPages,
        totalTasks,
        limit,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/tasks/:id
 * Fetches a single task owned by req.user.id, or returns HTTP 404.
 */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format.",
      });
    }

    const task = await Task.findOne({ _id: id, userId: req.user.id });

    if (!task) {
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
 * Creates a task in MongoDB owned by req.user.id (ignoring any client-supplied userId).
 */
const createTask = async (req, res, next) => {
  try {
    const { title, subject, status = "pending", priority = "medium", dueDate } = req.body;

    const createdTask = await Task.create({
      title: title.trim(),
      subject: subject.trim(),
      status,
      priority,
      userId: req.user.id,
      ...(dueDate !== undefined ? { dueDate } : {}),
    });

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
 * Partially updates an owned task in MongoDB while preserving ownership and running validators.
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format.",
      });
    }

    const { title, subject, status, priority, dueDate } = req.body;

    const updates = {
      updatedAt: new Date(),
    };
    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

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
 * Deletes an owned task from MongoDB, or returns HTTP 404 if missing or not owned.
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format.",
      });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });

    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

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
