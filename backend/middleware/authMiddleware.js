// Authentication middleware for protecting routes
const { verifyToken, extractToken } = require("../utils/jwt");

/**
 * Middleware to verify JWT token and protect routes
 * Attaches user info to req.user if token is valid
 */
function authMiddleware(req, res, next) {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        status: 401,
        error: "Authorization token is required",
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(401).json({
      success: false,
      status: 401,
      error: error.message || "Invalid or expired token",
    });
  }
}

/**
 * Middleware to verify user role
 * Use after authMiddleware to check specific roles
 * @param {string|Array<string>} allowedRoles - Role(s) allowed to access route
 */
function roleMiddleware(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        status: 401,
        error: "User not authenticated",
      });
    }

    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    if (!rolesArray.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        status: 403,
        error: `Access denied. Required role(s): ${rolesArray.join(", ")}`,
      });
    }

    next();
  };
}

/**
 * Optional auth middleware - doesn't fail if no token present
 * Useful for endpoints that work with or without authentication
 */
function optionalAuthMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }
  } catch (error) {
    console.warn("Optional auth failed (non-critical):", error.message);
    // Don't fail - just skip authentication
  }

  next();
}

module.exports = {
  authMiddleware,
  roleMiddleware,
  optionalAuthMiddleware,
};
