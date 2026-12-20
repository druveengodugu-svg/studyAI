// ============================================================
// StudyAI - Day 12: 404 & Global Error-Handling Middleware (ES Module)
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
 * Handles malformed JSON bodies (400), JWT errors (401), known HTTP errors (4xx),
 * and unexpected errors (500) without exposing secrets or stack traces.
 */
const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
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
