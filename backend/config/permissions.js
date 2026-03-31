/**
 * Role-Based Access Control (RBAC) Configuration
 * Defines permissions for each user role
 */

const ROLES = {
  STUDENT: "student",
  FACULTY: "faculty",
  ADMIN: "admin",
};

/**
 * Permission definitions for each role
 * Format: action -> [allowed_roles]
 */
const PERMISSIONS = {
  // Student permissions
  "student:view-own-requests": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "student:view-all-requests": [ROLES.ADMIN],
  "student:create-request": [ROLES.STUDENT, ROLES.ADMIN],
  "student:upload-document": [ROLES.STUDENT, ROLES.ADMIN],
  "student:view-own-documents": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "student:view-all-students": [ROLES.FACULTY, ROLES.ADMIN],

  // Faculty permissions
  "faculty:view-requests": [ROLES.FACULTY, ROLES.ADMIN],
  "faculty:approve-request": [ROLES.FACULTY, ROLES.ADMIN],
  "faculty:reject-request": [ROLES.FACULTY, ROLES.ADMIN],
  "faculty:verify-documents": [ROLES.FACULTY, ROLES.ADMIN],
  "faculty:view-all-faculty": [ROLES.ADMIN],

  // Admin permissions
  "admin:view-all": [ROLES.ADMIN],
  "admin:create-user": [ROLES.ADMIN],
  "admin:update-user": [ROLES.ADMIN],
  "admin:delete-user": [ROLES.ADMIN],
  "admin:manage-faculty": [ROLES.ADMIN],
  "admin:issue-certificate": [ROLES.FACULTY, ROLES.ADMIN],
  "admin:audit-logs": [ROLES.ADMIN],
};

/**
 * Endpoint-specific role requirements
 * Format: method path -> [allowed_roles]
 */
const ENDPOINT_PERMISSIONS = {
  // Student endpoints
  "GET /api/students": [ROLES.FACULTY, ROLES.ADMIN],
  "GET /api/students/:id": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "POST /api/students": [ROLES.ADMIN],
  "PATCH /api/students/:id": [ROLES.ADMIN],
  "DELETE /api/students/:id": [ROLES.ADMIN],

  // Faculty endpoints
  "GET /api/faculty": [ROLES.ADMIN, ROLES.FACULTY],
  "GET /api/faculty/:id": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "POST /api/faculty": [ROLES.ADMIN],
  "PATCH /api/faculty/:id": [ROLES.ADMIN],
  "DELETE /api/faculty/:id": [ROLES.ADMIN],

  // Document endpoints
  "GET /api/documents": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "GET /api/documents/:id": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "POST /api/documents": [ROLES.STUDENT, ROLES.ADMIN],
  "PATCH /api/documents/:id/status": [ROLES.FACULTY, ROLES.ADMIN],
  "DELETE /api/documents/:id": [ROLES.STUDENT, ROLES.ADMIN],

  // Request endpoints
  "GET /api/requests": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "GET /api/requests/:id": [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  "POST /api/requests": [ROLES.STUDENT, ROLES.ADMIN],
  "PATCH /api/requests/:id/status": [ROLES.FACULTY, ROLES.ADMIN],
  "DELETE /api/requests/:id": [ROLES.STUDENT, ROLES.ADMIN],
};

/**
 * Get allowed roles for a specific permission
 * @param {string} permission - Permission key (e.g., "student:create-request")
 * @returns {Array<string>} Array of allowed role names
 */
function getAllowedRoles(permission) {
  return PERMISSIONS[permission] || [];
}

/**
 * Check if a role has a specific permission
 * @param {string} role - User role
 * @param {string} permission - Permission key
 * @returns {boolean} True if role has permission
 */
function hasPermission(role, permission) {
  const allowedRoles = getAllowedRoles(permission);
  return allowedRoles.includes(role);
}

/**
 * Get allowed roles for an endpoint
 * @param {string} method - HTTP method (GET, POST, PATCH, DELETE)
 * @param {string} path - Route path
 * @returns {Array<string>} Array of allowed role names
 */
function getEndpointRoles(method, path) {
  const key = `${method} ${path}`;
  return ENDPOINT_PERMISSIONS[key] || [];
}

/**
 * Check if user role is allowed for endpoint
 * @param {string} role - User role
 * @param {string} method - HTTP method
 * @param {string} path - Route path
 * @returns {boolean} True if allowed
 */
function isEndpointAllowed(role, method, path) {
  const allowedRoles = getEndpointRoles(method, path);
  
  // If no specific rules defined, allow authenticated users
  if (allowedRoles.length === 0) {
    return true;
  }
  
  return allowedRoles.includes(role);
}

/**
 * Context-based permission check
 * Checks if user can perform action on a resource they own
 * @param {string} role - User role
 * @param {string} action - Action to perform
 * @param {Object} resourceOwner - Object with userId/studentId/facultyId
 * @param {string} currentUserId - Current user's ID
 * @returns {boolean} True if allowed
 */
function canAccessResource(role, action, resourceOwner, currentUserId) {
  // Admin can do anything
  if (role === ROLES.ADMIN) {
    return true;
  }

  // Student can access own resources
  if (role === ROLES.STUDENT) {
    const ownerId = resourceOwner.student_id || resourceOwner.studentId || resourceOwner.user_id || resourceOwner.userId;
    return ownerId === currentUserId;
  }

  // Faculty can access resources assigned to them
  if (role === ROLES.FACULTY) {
    const facultyId = resourceOwner.faculty_id || resourceOwner.facultyId;
    if (action.includes("approve") || action.includes("verify")) {
      return facultyId === currentUserId;
    }
    // Faculty can view all requests/documents for filtering
    return true;
  }

  return false;
}

module.exports = {
  ROLES,
  PERMISSIONS,
  ENDPOINT_PERMISSIONS,
  getAllowedRoles,
  hasPermission,
  getEndpointRoles,
  isEndpointAllowed,
  canAccessResource,
};
