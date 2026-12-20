// ============================================================
// StudyAI - Day 14: Task Validation Middleware (ES Module)
// Supports both string `subject` and ObjectId `subjectId`.
// ============================================================

import mongoose from "mongoose";

const VALID_STATUSES = ["pending", "in-progress", "completed"];
const VALID_PRIORITIES = ["high", "medium", "low"];
const MAX_TITLE_LENGTH = 100;

/**
 * Checks whether a value is a plain non-array object.
 * @param {*} value - Value to inspect.
 * @returns {boolean} True if plain object.
 */
const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Validates whether a dueDate input is a valid date without calendar rollover.
 * @param {*} value - Date string or Date instance.
 * @returns {boolean} True when valid.
 */
const isValidDueDate = (value) => {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }

  if (typeof value !== "string" || value.trim() === "") {
    return false;
  }

  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() + 1 === month &&
      date.getUTCDate() === day
    );
  }

  const parsed = new Date(trimmed);
  return !Number.isNaN(parsed.getTime());
};

/**
 * Validates shared optional/supplied fields without mutating req.body.
 * @param {Object} body - Request payload.
 * @param {Object} options - Validation mode options.
 * @param {boolean} options.requireAll - True for POST creation, false for partial PUT updates.
 * @returns {string[]} List of validation error messages.
 */
const collectValidationErrors = (body, { requireAll }) => {
  const errors = [];

  if (requireAll || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      errors.push("Title is required and must be a non-empty string.");
    } else if (body.title.trim().length > MAX_TITLE_LENGTH) {
      errors.push(`Title must not exceed ${MAX_TITLE_LENGTH} characters.`);
    }
  }

  // On create, allow either non-empty `subject` string OR valid `subjectId` ObjectId
  if (requireAll) {
    const hasSubjectString = typeof body.subject === "string" && body.subject.trim() !== "";
    const hasSubjectId = body.subjectId !== undefined && body.subjectId !== null;

    if (!hasSubjectString && !hasSubjectId) {
      errors.push("Subject is required and must be a non-empty string.");
    } else if (body.subject !== undefined && !hasSubjectString) {
      errors.push("Subject is required and must be a non-empty string.");
    }
  } else if (body.subject !== undefined) {
    if (typeof body.subject !== "string" || body.subject.trim() === "") {
      errors.push("Subject must be a non-empty string.");
    }
  }

  if (body.subjectId !== undefined && body.subjectId !== null) {
    if (typeof body.subjectId !== "string" || !mongoose.Types.ObjectId.isValid(body.subjectId)) {
      errors.push("subjectId must be a valid ObjectId.");
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !VALID_STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(", ")}.`);
    }
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== "string" || !VALID_PRIORITIES.includes(body.priority)) {
      errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(", ")}.`);
    }
  }

  if (body.dueDate !== undefined) {
    if (!isValidDueDate(body.dueDate)) {
      errors.push("dueDate must be a valid date.");
    }
  }

  return errors;
};

/**
 * Middleware for POST /api/tasks: enforces required fields and validates supplied fields.
 */
const validateCreateTask = (req, res, next) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Request body must be a valid JSON object.",
    });
  }

  const errors = collectValidationErrors(req.body, { requireAll: true });
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  return next();
};

const UPDATABLE_FIELDS = ["title", "subject", "subjectId", "status", "priority", "dueDate"];

/**
 * Middleware for PUT /api/tasks/:id: allows partial updates, rejects empty body,
 * and validates only supplied fields.
 */
const validateUpdateTask = (req, res, next) => {
  if (!isPlainObject(req.body) || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Update body must be a non-empty JSON object.",
    });
  }

  const hasUpdatableField = UPDATABLE_FIELDS.some((field) => req.body[field] !== undefined);
  if (!hasUpdatableField) {
    return res.status(400).json({
      success: false,
      message: `At least one valid field must be provided (${UPDATABLE_FIELDS.join(", ")}).`,
    });
  }

  const errors = collectValidationErrors(req.body, { requireAll: false });
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  return next();
};

export {
  VALID_STATUSES,
  VALID_PRIORITIES,
  MAX_TITLE_LENGTH,
  isValidDueDate,
  validateCreateTask,
  validateUpdateTask,
};
