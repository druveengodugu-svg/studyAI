// ============================================================
// StudyAI - Day 12: Authentication Controller (ES Module)
// ============================================================

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userDatabase } from "../data/userDatabase.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const SALT_ROUNDS = 10;

/**
 * Generates a signed JWT for the given user ID.
 * Fails safely if JWT_SECRET is missing from environment variables.
 * @param {string} userId - Authenticated user's ID.
 * @returns {string} Signed JWT token.
 */
const generateAuthToken = (userId) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }

  return jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
};

/**
 * POST /api/auth/register
 * Validates registration data, hashes password with bcryptjs, creates user, and returns a JWT.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (
      typeof name !== "string" ||
      name.trim() === "" ||
      typeof email !== "string" ||
      email.trim() === "" ||
      typeof password !== "string" ||
      password === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      });
    }

    const existingUser = userDatabase.findUserByEmail(trimmedEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const createdUser = userDatabase.createUser({
      name: trimmedName,
      email: trimmedEmail,
      password: hashedPassword,
    });

    const token = generateAuthToken(createdUser.id);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user by email and password and returns a JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      email.trim() === "" ||
      typeof password !== "string" ||
      password === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRecord = userDatabase.findUserByEmail(normalizedEmail);

    if (!userRecord) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateAuthToken(userRecord.id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Returns safe profile information for the currently authenticated user.
 */
const getMe = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const safeUser = userDatabase.findUserById(userId);

    if (!safeUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: safeUser,
    });
  } catch (error) {
    return next(error);
  }
};

export { register, login, getMe };
