/**
 * Global Error Handler Middleware
 * Catches unhandled errors thrown from controllers/routes and formats
 * a consistent JSON error response so the frontend always gets clean JSON.
 */

const errorHandler = (err, req, res, next) => {
  // Log full error in development
  console.error(`[ERROR] ${new Date().toISOString()} | ${req.method} ${req.url}`);
  console.error(err.stack || err.message);

  // SQLite constraint violations
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(409).json({
      message: 'A database constraint was violated. This record may already exist.',
      detail: err.message,
    });
  }

  // JWT errors (should normally be caught by authMiddleware, but just in case)
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token. Please log in again.' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Session expired. Please log in again.' });
  }

  // Validation errors explicitly thrown with status
  if (err.status && err.message) {
    return res.status(err.status).json({ message: err.message });
  }

  // Fallback: Internal Server Error
  res.status(500).json({
    message: 'Internal server error. Please try again later.',
  });
};

module.exports = errorHandler;
