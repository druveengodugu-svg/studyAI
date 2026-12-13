// ============================================================
// StudyAI - Day 4: Async Utilities (CommonJS)
// ============================================================

/**
 * Races a promise against a timeout duration and rejects if it exceeds `ms`.
 * Always clears the timer after settlement to prevent dangling open handles.
 *
 * @param {Promise<*>} promise - Async operation to monitor.
 * @param {number} ms - Maximum allowed duration in milliseconds (must be > 0).
 * @returns {Promise<*>} Resolves with the promise result or rejects on timeout.
 */
const fetchWithTimeout = async (promise, ms) => {
  if (!promise || typeof promise.then !== "function") {
    throw new TypeError("Invalid promise: expected a Promise or thenable.");
  }

  if (typeof ms !== "number" || Number.isNaN(ms) || !Number.isFinite(ms) || ms <= 0) {
    throw new TypeError("Invalid timeout: expected a positive number of milliseconds.");
  }

  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
};

module.exports = {
  fetchWithTimeout,
};
