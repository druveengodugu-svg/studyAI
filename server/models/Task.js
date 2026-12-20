// ============================================================
// StudyAI - Day 14: Task Mongoose Model with Subject Ref & completedAt
// Safe migration: preserves legacy string `subject` while adding
// ObjectId `subjectId` reference and `completedAt` timestamp.
// ============================================================

import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title must not exceed 100 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "in-progress", "completed"],
        message: "Status must be one of: pending, in-progress, completed",
      },
      default: "pending",
    },
    priority: {
      type: String,
      enum: {
        values: ["high", "medium", "low"],
        message: "Priority must be one of: high, medium, low",
      },
      default: "medium",
    },
    dueDate: {
      type: Date,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes optimize per-user queries, filtering, sorting, and weekly completion analytics
taskSchema.index({ userId: 1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, priority: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, subjectId: 1 });
taskSchema.index({ userId: 1, completedAt: 1 });

// Keep updatedAt and completedAt synchronized on document save
taskSchema.pre("save", function () {
  this.updatedAt = new Date();

  if (this.isNew || this.isModified("status")) {
    if (this.status === "completed") {
      if (!this.completedAt) {
        this.completedAt = new Date();
      }
    } else {
      this.completedAt = null;
    }
  }
});

const Task = mongoose.model("Task", taskSchema);

export default Task;
