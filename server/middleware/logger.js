// ============================================================
// StudyAI - Day 11: Request Logger Middleware (ES Module)
// ============================================================

/**
 * Logs each incoming HTTP request with timestamp, method, URL, and final status code.
 * Never logs sensitive headers, environment variables, or request bodies.
 */
const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();

  res.on("finish", () => {
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - ${res.statusCode}`);
  });

  next();
};

export default logger;
