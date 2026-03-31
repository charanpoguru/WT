/**
 * Global Error Handler Middleware
 * Catches and formats all errors consistently across the application
 * 
 * Error types handled:
 * - ValidationError (from validationService)
 * - Custom application errors
 * - Database errors
 * - Authentication/Authorization errors
 * - Generic JavaScript errors
 */

const { validationErrorResponse, errorResponse } = require('../utils/responseFormatter');

/**
 * Custom Error Classes
 */
class AppError extends Error {
  constructor(message, statusCode = 500, field = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.field = field;
    this.timestamp = new Date().toISOString();
  }
}

class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, 400, field);
    this.field = field;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
    this.resource = resource;
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409);
  }
}

class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super(message, 400);
  }
}

/**
 * Categorize database errors into application-level errors
 * @param {Error} err - Database error
 * @returns {AppError}
 */
function categorizeDatabaseError(err) {
  const message = err.message || '';
  
  if (message.includes('NOT NULL constraint failed') || message.includes('cannot be null')) {
    return new ValidationError('Required field is missing', 'database');
  }
  
  if (message.includes('UNIQUE constraint failed') || message.includes('duplicate entry')) {
    return new ConflictError('This resource already exists');
  }
  
  if (message.includes('FOREIGN KEY constraint')) {
    return new BadRequestError('Invalid reference to related resource');
  }
  
  if (message.includes('no such table') || message.includes('Table does not exist')) {
    return new AppError('Database schema error', 500);
  }
  
  return new AppError('Database error occurred', 500);
}

/**
 * Global error handler middleware
 * Must be the last middleware registered
 * 
 * @param {Error} err - Error object
 * @param {object} req - Express request
 * @param {object} res - Express response
 * @param {function} next - Express next
 */
function errorHandler(err, req, res, next) {
  // Log error details for debugging (in production, use proper logging service)
  console.error(`[${new Date().toISOString()}] Error:`, {
    name: err.name,
    message: err.message,
    statusCode: err.statusCode || 500,
    field: err.field,
    path: req.path,
    method: req.method,
    userId: req.user?.id
  });

  let appError = err;

  // Handle ValidationError with errors array (from validationService)
  if (err.name === 'ValidationError' && err.errors && Array.isArray(err.errors)) {
    const response = validationErrorResponse(err.errors);
    return res.status(response.statusCode).json(response.body);
  }

  // Handle ValidationError (single field error)
  if (err instanceof ValidationError && err.field) {
    const response = validationErrorResponse([{
      field: err.field,
      message: err.message
    }]);
    return res.status(response.statusCode).json(response.body);
  }

  // Handle custom AppError instances
  if (err instanceof AppError) {
    appError = err;
  }
  // Handle database errors
  else if (err.code && (err.code.includes('SQLITE') || err.code === 'ER_' || err.sqlState)) {
    appError = categorizeDatabaseError(err);
  }
  // Handle known error patterns
  else if (err.message) {
    if (err.message.includes('jwt') || err.message.includes('token')) {
      appError = new UnauthorizedError('Invalid or expired token');
    }
    else if (err.message.includes('not found')) {
      appError = new NotFoundError();
    }
    else if (err.message.includes('permission') || err.message.includes('forbidden')) {
      appError = new ForbiddenError();
    }
    else if (err.message.includes('duplicate') || err.message.includes('exists')) {
      appError = new ConflictError(err.message);
    }
  }

  // Default to server error
  if (!(appError instanceof AppError)) {
    appError = new AppError(err.message || 'Internal server error', 500);
  }

  // Send error response
  const response = errorResponse(
    appError.message,
    appError.statusCode || 500,
    appError.field ? [{ field: appError.field, message: appError.message }] : []
  );

  res.status(response.statusCode).json(response.body);
}

/**
 * Async error wrapper for Express route handlers
 * Wraps async handlers to catch and forward errors to error handler middleware
 * 
 * Usage: router.get('/path', asyncHandler(async (req, res) => { ... }))
 * 
 * @param {function} fn - Async route handler
 * @returns {function} - Express middleware
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    return Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 Not Found middleware
 * Should be registered after all route handlers
 * 
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`,
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  // Error classes for use in controllers
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  BadRequestError
};
