/**
 * API Response Formatter
 * Standardizes all API responses across the application
 * 
 * Standard response format:
 * {
 *   "success": true/false,
 *   "message": "Human-readable message",
 *   "data": {...},
 *   "errors": [...],
 *   "timestamp": "ISO 8601 timestamp"
 * }
 */

/**
 * Format success response
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {object} - Formatted response object
 */
function successResponse(data = null, message = 'Success', statusCode = 200) {
  return {
    statusCode,
    body: {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Format error response
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {array} errors - Array of detailed errors
 * @returns {object} - Formatted response object
 */
function errorResponse(message = 'An error occurred', statusCode = 500, errors = []) {
  return {
    statusCode,
    body: {
      success: false,
      message,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Format validation error response
 * @param {array} validationErrors - Array of validation errors
 * @returns {object} - Formatted response object
 */
function validationErrorResponse(validationErrors = []) {
  return {
    statusCode: 400,
    body: {
      success: false,
      message: 'Validation failed',
      errors: validationErrors.map(err => ({
        field: err.field || 'unknown',
        message: err.message
      })),
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Format created response
 * @param {any} data - Created resource data
 * @param {string} message - Success message
 * @returns {object} - Formatted response object
 */
function createdResponse(data, message = 'Resource created successfully') {
  return successResponse(data, message, 201);
}

/**
 * Format not found response
 * @param {string} resource - Resource name
 * @returns {object} - Formatted response object
 */
function notFoundResponse(resource = 'Resource') {
  return errorResponse(`${resource} not found`, 404);
}

/**
 * Format forbidden response
 * @param {string} message - Forbidden message
 * @returns {object} - Formatted response object
 */
function forbiddenResponse(message = 'Access denied') {
  return errorResponse(message, 403);
}

/**
 * Format unauthorized response
 * @param {string} message - Unauthorized message
 * @returns {object} - Formatted response object
 */
function unauthorizedResponse(message = 'Authentication required') {
  return errorResponse(message, 401);
}

/**
 * Format bad request response
 * @param {string} message - Error message
 * @param {array} errors - Detailed errors
 * @returns {object} - Formatted response object
 */
function badRequestResponse(message = 'Bad request', errors = []) {
  return errorResponse(message, 400, errors);
}

/**
 * Format server error response
 * @param {string} message - Error message
 * @returns {object} - Formatted response object
 */
function serverErrorResponse(message = 'Internal server error') {
  return errorResponse(message, 500);
}

/**
 * Format conflict response
 * @param {string} message - Conflict message
 * @returns {object} - Formatted response object
 */
function conflictResponse(message = 'Resource conflict') {
  return errorResponse(message, 409);
}

/**
 * Middleware to add response helper functions to res object
 */
function responseFormatterMiddleware(req, res, next) {
  // Success response
  res.sendSuccess = (data, message = 'Success', statusCode = 200) => {
    const response = successResponse(data, message, statusCode);
    res.status(response.statusCode).json(response.body);
  };

  // Created response
  res.sendCreated = (data, message = 'Resource created successfully') => {
    const response = createdResponse(data, message);
    res.status(response.statusCode).json(response.body);
  };

  // Error response
  res.sendError = (message, statusCode = 500, errors = []) => {
    const response = errorResponse(message, statusCode, errors);
    res.status(response.statusCode).json(response.body);
  };

  // Validation error
  res.sendValidationError = (validationErrors = []) => {
    const response = validationErrorResponse(validationErrors);
    res.status(response.statusCode).json(response.body);
  };

  // Not found
  res.sendNotFound = (resource = 'Resource') => {
    const response = notFoundResponse(resource);
    res.status(response.statusCode).json(response.body);
  };

  // Forbidden
  res.sendForbidden = (message = 'Access denied') => {
    const response = forbiddenResponse(message);
    res.status(response.statusCode).json(response.body);
  };

  // Unauthorized
  res.sendUnauthorized = (message = 'Authentication required') => {
    const response = unauthorizedResponse(message);
    res.status(response.statusCode).json(response.body);
  };

  // Bad request
  res.sendBadRequest = (message = 'Bad request', errors = []) => {
    const response = badRequestResponse(message, errors);
    res.status(response.statusCode).json(response.body);
  };

  // Server error
  res.sendServerError = (message = 'Internal server error') => {
    const response = serverErrorResponse(message);
    res.status(response.statusCode).json(response.body);
  };

  // Conflict
  res.sendConflict = (message = 'Resource conflict') => {
    const response = conflictResponse(message);
    res.status(response.statusCode).json(response.body);
  };

  next();
}

module.exports = {
  successResponse,
  errorResponse,
  validationErrorResponse,
  createdResponse,
  notFoundResponse,
  forbiddenResponse,
  unauthorizedResponse,
  badRequestResponse,
  serverErrorResponse,
  conflictResponse,
  responseFormatterMiddleware
};
