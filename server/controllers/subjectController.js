// ============================================================
// StudyAI - Day 14: Subject CRUD Controller (ES Module)
// Strategy on delete: detaches associated tasks cleanly by setting
// subjectId = null while preserving each task's legacy string subject name.
// ============================================================

import mongoose from "mongoose";
import Subject, { HEX_COLOR_REGEX } from "../models/Subject.js";
import Task from "../models/Task.js";

const SUPPORTED_SUBJECT_SORTS = ["name", "createdAt", "updatedAt"];

const formatSubjectResponse = (subjectDoc) => ({
  _id: subjectDoc._id,
  id: subjectDoc._id.toString(),
  name: subjectDoc.name,
  description: subjectDoc.description ?? "",
  color: subjectDoc.color,
  user: subjectDoc.user.toString(),
  createdAt: subjectDoc.createdAt,
  updatedAt: subjectDoc.updatedAt,
});

/**
 * POST /api/subjects
 * Creates a new subject owned by req.user.id (ignoring client-supplied user).
 */
const createSubject = async (req, res, next) => {
  try {
    const { name, description, color } = req.body ?? {};

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Subject name is required and must be a non-empty string.",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Subject description must be a string.",
      });
    }

    if (color !== undefined && (typeof color !== "string" || !HEX_COLOR_REGEX.test(color.trim()))) {
      return res.status(400).json({
        success: false,
        message: "Color must be a valid hex code (e.g., #F7DF1E).",
      });
    }

    const trimmedName = name.trim();
    const existingSubject = await Subject.findOne({
      user: req.user.id,
      name: trimmedName,
    });

    if (existingSubject) {
      return res.status(409).json({
        success: false,
        message: `Subject "${trimmedName}" already exists for this user.`,
      });
    }

    const createdSubject = await Subject.create({
      name: trimmedName,
      ...(description !== undefined ? { description: description.trim() } : {}),
      ...(color !== undefined ? { color: color.trim() } : {}),
      user: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: formatSubjectResponse(createdSubject),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Subject already exists for this user.",
      });
    }
    return next(error);
  }
};

/**
 * GET /api/subjects
 * Lists only the authenticated user's subjects with optional sorting.
 */
const getAllSubjects = async (req, res, next) => {
  try {
    const { sort = "name", order = "asc" } = req.query;

    if (!SUPPORTED_SUBJECT_SORTS.includes(sort)) {
      return res.status(400).json({
        success: false,
        message: `Unsupported sort field "${sort}". Supported fields: ${SUPPORTED_SUBJECT_SORTS.join(", ")}.`,
      });
    }

    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({
        success: false,
        message: 'Invalid sort order. Expected "asc" or "desc".',
      });
    }

    const sortDirection = order === "asc" ? 1 : -1;
    const subjects = await Subject.find({ user: req.user.id }).sort({
      [sort]: sortDirection,
    });

    const formattedSubjects = subjects.map(formatSubjectResponse);

    return res.status(200).json({
      success: true,
      count: formattedSubjects.length,
      data: formattedSubjects,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/subjects/:id
 * Retrieves a single subject owned by req.user.id, or HTTP 404.
 */
const getSubjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID format.",
      });
    }

    const subject = await Subject.findOne({ _id: id, user: req.user.id });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatSubjectResponse(subject),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/subjects/:id
 * Partially updates an owned subject while preserving ownership.
 */
const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID format.",
      });
    }

    const { name, description, color } = req.body ?? {};
    if (name === undefined && description === undefined && color === undefined) {
      return res.status(400).json({
        success: false,
        message: "At least one updatable field (name, description, color) is required.",
      });
    }

    const updates = { updatedAt: new Date() };

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Subject name must be a non-empty string.",
        });
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Subject description must be a string.",
        });
      }
      updates.description = description.trim();
    }

    if (color !== undefined) {
      if (typeof color !== "string" || !HEX_COLOR_REGEX.test(color.trim())) {
        return res.status(400).json({
          success: false,
          message: "Color must be a valid hex code (e.g., #F7DF1E).",
        });
      }
      updates.color = color.trim();
    }

    const updatedSubject = await Subject.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedSubject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: formatSubjectResponse(updatedSubject),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Subject name already exists for this user.",
      });
    }
    return next(error);
  }
};

/**
 * DELETE /api/subjects/:id
 * Deletes an owned subject and detaches associated tasks cleanly (sets subjectId = null
 * while preserving each task's string `subject` name).
 */
const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID format.",
      });
    }

    const deletedSubject = await Subject.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!deletedSubject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    // Clear broken subjectId references on tasks belonging to this user
    await Task.updateMany(
      { userId: req.user.id, subjectId: deletedSubject._id },
      { $set: { subjectId: null, updatedAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
      data: formatSubjectResponse(deletedSubject),
    });
  } catch (error) {
    return next(error);
  }
};

export {
  createSubject,
  getAllSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
};
