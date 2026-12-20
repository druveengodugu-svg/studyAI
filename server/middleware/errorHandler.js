// ============================================================
// StudyAI - Day 13: 404 & Global Error-Handling Middleware (ES Module)
// ============================================================

/**
 * Handles requests to unknown routes with a consistent HTTP 404 JSON response.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global error-handling middleware registered after all routes and 404 handler.
 * Handles malformed JSON, Mongoose validation/cast/duplicate-key errors, JWT errors,
 * and unexpected server errors without exposing secrets, URIs, or stack traces.
 */
const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  if (err?.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || "Validation failed.",
      ...(messages.length > 0 ? { errors: messages } : {}),
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID format.",
    });
  }

  if (err?.code === 11000) {
    let duplicateMessage = "Duplicate field value entered.";
    if (err?.keyPattern?.email) {
      duplicateMessage = "Email is already registered.";
    } else if (err?.keyPattern?.name) {
      duplicateMessage = "Subject name already exists for this user.";
    }
    return res.status(409).json({
      success: false,
      message: duplicateMessage,
    });
  }

  if (err?.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Authentication token has expired.",
    });
  }

  if (err?.name === "JsonWebTokenError" || err?.name === "NotBeforeError") {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Invalid authentication token.",
    });
  }

  const statusCode =
    Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  const message =
    statusCode >= 500
      ? "Internal server error"
      : err?.message || "Request failed";

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export { notFoundHandler, errorHandler };
