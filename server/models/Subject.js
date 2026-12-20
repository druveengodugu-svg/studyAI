// ============================================================
// StudyAI - Day 14: Subject Mongoose Model (ES Module)
// ============================================================

import mongoose from "mongoose";

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [60, "Subject name must not exceed 60 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    color: {
      type: String,
      trim: true,
      default: "#3B82F6",
      match: [HEX_COLOR_REGEX, "Color must be a valid hex code (e.g., #F7DF1E)"],
    },
    user: {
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

// Subject names are unique per user, not globally across all users
subjectSchema.index({ user: 1, name: 1 }, { unique: true });

subjectSchema.pre("save", function () {
  this.updatedAt = new Date();
});

const Subject = mongoose.model("Subject", subjectSchema);

export { HEX_COLOR_REGEX };
export default Subject;
