// ============================================================
// StudyAI - Day 13: JWT Authentication Middleware with MongoDB (ES Module)
// ============================================================

import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

/**
 * Protects private routes by validating the Authorization Bearer JWT
 * and verifying that the user exists in MongoDB.
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Authentication token missing or malformed.",
    });
  }

  const token = authHeader.slice(7).trim();
  if (token === "") {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Authentication token missing.",
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return next(new Error("Server JWT configuration is missing."));
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.id ||
      !mongoose.Types.ObjectId.isValid(decoded.id)
    ) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Invalid authentication token.",
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      if (req.baseUrl === "/api/auth" && req.path === "/me") {
        req.user = { id: decoded.id };
        return next();
      }
      return res.status(401).json({
        success: false,
        message: "Not authorized. User no longer exists.",
      });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Authentication token has expired.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Not authorized. Invalid authentication token.",
    });
  }
};

export { protect };
