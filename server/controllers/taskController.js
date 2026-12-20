// ============================================================
// StudyAI - Day 14: Task Controller with Populate, Search,
// Date Range Filtering, Pagination, and Completion Tracking
// ============================================================

import mongoose from "mongoose";
import Subject from "../models/Subject.js";
import Task from "../models/Task.js";
import { isValidDueDate } from "../middleware/validateTask.js";

const SUPPORTED_SORT_FIELDS = [
  "dueDate",
  "priority",
  "title",
  "status",
  "subject",
  "createdAt",
  "updatedAt",
  "completedAt",
];
const SUPPORTED_SORT_ORDERS = ["asc", "desc"];
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * Escapes special RegExp characters in user search text.
 * @param {string} value - Raw search query.
 * @returns {string} Escaped regex pattern.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Parses a date boundary string for range filtering.
 * Uses UTC day start/end for YYYY-MM-DD inputs to match Mongoose Date storage.
 */
const parseDateBoundary = (rawDate, boundType, fieldName) => {
  if (!isValidDueDate(rawDate)) {
    const err = new Error(`${fieldName} must be a valid date.`);
    err.status = 400;
    throw err;
  }

  const trimmed = String(rawDate).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const suffix = boundType === "start" ? "T00:00:00.000Z" : "T23:59:59.999Z";
    return new Date(`${trimmed}${suffix}`);
  }

  return new Date(trimmed);
};

/**
 * Formats a Mongoose Task document (with optional populated subjectId) for API JSON.
 * Preserves Day 1-13 `subject` string while exposing populated `subjectDetails`.
 * @param {Object} taskDoc - Mongoose Task document.
 * @returns {Object} Clean API task object.
 */
const formatTaskResponse = (taskDoc) => {
  const formattedDueDate =
    taskDoc.dueDate instanceof Date
      ? taskDoc.dueDate.toISOString().slice(0, 10)
      : null;

  const isPopulatedSubject =
    taskDoc.subjectId &&
    typeof taskDoc.subjectId === "object" &&
    taskDoc.subjectId._id !== undefined;

  const subjectIdString = isPopulatedSubject
    ? taskDoc.subjectId._id.toString()
    : taskDoc.subjectId
      ? taskDoc.subjectId.toString()
      : null;

  const subjectDetails = isPopulatedSubject
    ? {
        _id: taskDoc.subjectId._id,
        id: taskDoc.subjectId._id.toString(),
        name: taskDoc.subjectId.name,
        description: taskDoc.subjectId.description ?? "",
        color: taskDoc.subjectId.color,
      }
    : null;

  return {
    _id: taskDoc._id,
    id: taskDoc._id.toString(),
    title: taskDoc.title,
    subject: taskDoc.subject,
    subjectId: subjectIdString,
    ...(subjectDetails ? { subjectDetails } : {}),
    status: taskDoc.status,
    priority: taskDoc.priority,
    dueDate: formattedDueDate,
    completedAt: taskDoc.completedAt ?? null,
    userId: taskDoc.userId.toString(),
    createdAt: taskDoc.createdAt,
    updatedAt: taskDoc.updatedAt,
  };
};

/**
 * Parses and validates positive integer pagination query parameters.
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
 * Fetches paginated, filtered, searched, date-bounded, and sorted tasks
 * belonging solely to req.user.id, populating subject details.
 */
const getAllTasks = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      subject,
      subjectId,
      search,
      q,
      dueDateFrom,
      dueDateTo,
      startDate,
      endDate,
      sort,
      order,
      page: rawPage,
      limit: rawLimit,
    } = req.query;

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
    if (subject !== undefined && subject.trim() !== "") {
      queryFilter.subject = subject.trim();
    }

    if (subjectId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(subjectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subjectId format.",
        });
      }
      queryFilter.subjectId = subjectId;
    }

    // Text search across title and subject (case-insensitive)
    const rawSearch = search ?? q;
    if (typeof rawSearch === "string" && rawSearch.trim() !== "") {
      const searchRegex = new RegExp(escapeRegex(rawSearch.trim()), "i");
      queryFilter.$or = [{ title: searchRegex }, { subject: searchRegex }];
    }

    // Date range filtering on dueDate
    const rawFrom = dueDateFrom ?? startDate;
    const rawTo = dueDateTo ?? endDate;
    if (rawFrom !== undefined || rawTo !== undefined) {
      queryFilter.dueDate = {};
      if (rawFrom !== undefined) {
        queryFilter.dueDate.$gte = parseDateBoundary(rawFrom, "start", "startDate");
      }
      if (rawTo !== undefined) {
        queryFilter.dueDate.$lte = parseDateBoundary(rawTo, "end", "endDate");
      }
    }

    const sortField = sort ?? "createdAt";
    const sortDirection = (order ?? (sort ? "asc" : "desc")) === "asc" ? 1 : -1;
    const sortOptions = { [sortField]: sortDirection };
    const skip = (page - 1) * limit;

    const [totalTasks, matchingTasks] = await Promise.all([
      Task.countDocuments(queryFilter),
      Task.find(queryFilter)
        .populate("subjectId", "name description color")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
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
 * Fetches a single task owned by req.user.id with populated subject details.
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

    const task = await Task.findOne({ _id: id, userId: req.user.id }).populate(
      "subjectId",
      "name description color"
    );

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
 * Creates a task owned by req.user.id, verifying ownership of any referenced subjectId.
 */
const createTask = async (req, res, next) => {
  try {
    const {
      title,
      subject,
      subjectId,
      status = "pending",
      priority = "medium",
      dueDate,
    } = req.body;

    let resolvedSubjectName = typeof subject === "string" ? subject.trim() : "";
    let resolvedSubjectId = null;

    if (subjectId !== undefined && subjectId !== null) {
      const ownedSubject = await Subject.findOne({
        _id: subjectId,
        user: req.user.id,
      });

      if (!ownedSubject) {
        return res.status(404).json({
          success: false,
          message: "Subject not found",
        });
      }

      resolvedSubjectId = ownedSubject._id;
      if (!resolvedSubjectName) {
        resolvedSubjectName = ownedSubject.name;
      }
    }

    const createdTask = await Task.create({
      title: title.trim(),
      subject: resolvedSubjectName,
      subjectId: resolvedSubjectId,
      status,
      priority,
      completedAt: status === "completed" ? new Date() : null,
      userId: req.user.id,
      ...(dueDate !== undefined ? { dueDate } : {}),
    });

    await createdTask.populate("subjectId", "name description color");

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
 * Partially updates an owned task, preserves userId, tracks completedAt transitions,
 * validates ownership of any updated subjectId, and populates subject details.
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

    const existingTask = await Task.findOne({ _id: id, userId: req.user.id });
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { title, subject, subjectId, status, priority, dueDate } = req.body;

    const updates = {
      updatedAt: new Date(),
    };

    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    if (subjectId !== undefined) {
      if (subjectId === null) {
        updates.subjectId = null;
      } else {
        const ownedSubject = await Subject.findOne({
          _id: subjectId,
          user: req.user.id,
        });

        if (!ownedSubject) {
          return res.status(404).json({
            success: false,
            message: "Subject not found",
          });
        }

        updates.subjectId = ownedSubject._id;
        if (subject === undefined) {
          updates.subject = ownedSubject.name;
        }
      }
    }

    // Track completedAt accurately on status transitions without altering existing completion dates
    if (status !== undefined) {
      updates.status = status;
      if (status !== existingTask.status) {
        updates.completedAt = status === "completed" ? new Date() : null;
      }
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("subjectId", "name description color");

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
