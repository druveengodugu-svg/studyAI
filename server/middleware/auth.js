// ============================================================
// StudyAI - Day 12: JWT Authentication Middleware (ES Module)
// ============================================================

import jwt from "jsonwebtoken";
import { userDatabase } from "../data/userDatabase.js";

/**
 * Protects private routes by validating the Authorization Bearer JWT.
 * Attaches the verified user's ID (and safe profile fields when present) to req.user.
 */
const protect = (req, res, next) => {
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
    if (!decoded || typeof decoded !== "object" || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Invalid authentication token.",
      });
    }

    const safeUser = userDatabase.findUserById(decoded.id);
    req.user = safeUser ? { ...safeUser } : { id: decoded.id };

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
