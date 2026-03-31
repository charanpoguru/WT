/**
 * Authorization Middleware
 * Enforces role-based access control on routes
 */

const permissions = require("../config/permissions");

/**
 * Check if user has required permission
 * @param {string|Array<string>} requiredPermissions - Permission(s) required
 */
function authorize(requiredPermissions) {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          status: 401,
          error: "Authentication required",
        });
      }

      const userRole = req.user.role;
      const permissionsArray = Array.isArray(requiredPermissions)
        ? requiredPermissions
        : [requiredPermissions];

      // Check if user has at least one of the required permissions
      const hasPermission = permissionsArray.some((perm) => {
        return permissions.hasPermission(userRole, perm);
      });

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          status: 403,
          error: "Access denied",
          message: `Required permission(s): ${permissionsArray.join(", ")}`,
          userRole,
        });
      }

      next();
    } catch (error) {
      console.error("Authorization error:", error.message);
      return res.status(500).json({
        success: false,
        status: 500,
        error: "Authorization check failed",
      });
    }
  };
}

/**
 * Check if user has role(s)
 * @param {string|Array<string>} requiredRoles - Role(s) required
 */
function authorizeRole(requiredRoles) {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          status: 401,
          error: "Authentication required",
        });
      }

      const userRole = req.user.role;
      const rolesArray = Array.isArray(requiredRoles)
        ? requiredRoles
        : [requiredRoles];

      if (!rolesArray.includes(userRole)) {
        return res.status(403).json({
          success: false,
          status: 403,
          error: "Insufficient permissions",
          message: `Required role(s): ${rolesArray.join(", ")}. Your role: ${userRole}`,
          userRole,
        });
      }

      next();
    } catch (error) {
      console.error("Role authorization error:", error.message);
      return res.status(500).json({
        success: false,
        status: 500,
        error: "Authorization check failed",
      });
    }
  };
}

/**
 * Check if user owns the resource or is admin
 * @param {Function} resourceFetcher - Async function to fetch resource, receives (req)
 */
function authorizeOwnership(resourceFetcher) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          status: 401,
          error: "Authentication required",
        });
      }

      const userRole = req.user.role;
      const userId = req.user.id;

      // Admin can access anything
      if (userRole === permissions.ROLES.ADMIN) {
        return next();
      }

      // Fetch the resource
      const resource = await resourceFetcher(req);

      if (!resource) {
        return res.status(404).json({
          success: false,
          status: 404,
          error: "Resource not found",
        });
      }

      // Check ownership
      const canAccess = permissions.canAccessResource(
        userRole,
        req.method,
        resource,
        userId
      );

      if (!canAccess) {
        return res.status(403).json({
          success: false,
          status: 403,
          error: "Access denied",
          message: "You don't have permission to access this resource",
        });
      }

      // Attach resource to request for use in controller
      req.resource = resource;
      next();
    } catch (error) {
      console.error("Ownership authorization error:", error.message);
      return res.status(500).json({
        success: false,
        status: 500,
        error: "Authorization check failed",
      });
    }
  };
}

/**
 * Audit middleware - log all admin actions
 */
function auditLog(action) {
  return (req, res, next) => {
    // Attach audit info to request
    req.audit = {
      action,
      userId: req.user?.id,
      userRole: req.user?.role,
      timestamp: new Date(),
      ip: req.ip,
      method: req.method,
      path: req.path,
      body: req.body,
    };

    // Log admin actions
    if (req.user?.role === permissions.ROLES.ADMIN) {
      console.log(`[AUDIT] ${action} - User: ${req.user.id}`);
    }

    next();
  };
}

module.exports = {
  authorize,
  authorizeRole,
  authorizeOwnership,
  auditLog,
};
