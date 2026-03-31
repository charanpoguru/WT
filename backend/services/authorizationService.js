/**
 * Authorization Service
 * Business logic layer for permission enforcement
 * Works alongside middleware for defense-in-depth
 */

const permissions = require("../config/permissions");

/**
 * Verify student can create request
 */
async function verifyStudentCanCreateRequest(userId, studentId) {
  // Student can only create request for themselves
  if (userId !== studentId) {
    return {
      authorized: false,
      message: "Students can only create requests for themselves",
    };
  }

  return { authorized: true };
}

/**
 * Verify faculty can approve/reject request
 */
async function verifyFacultyCanApproveRequest(userRole, userId, requestData) {
  // Admin can do anything
  if (userRole === permissions.ROLES.ADMIN) {
    return { authorized: true };
  }

  // Faculty can only approve requests assigned to them
  if (userRole === permissions.ROLES.FACULTY) {
    if (requestData.faculty_id !== userId && requestData.facultyId !== userId) {
      return {
        authorized: false,
        message: "Faculty can only approve requests assigned to them",
      };
    }
  }

  return { authorized: true };
}

/**
 * Verify faculty can verify documents
 */
async function verifyFacultyCanVerifyDocuments(
  userRole,
  userId,
  studentId
) {
  // Admin can verify any document
  if (userRole === permissions.ROLES.ADMIN) {
    return { authorized: true };
  }

  // Faculty can verify documents for students under their supervision
  if (userRole === permissions.ROLES.FACULTY) {
    // In a real system, check if faculty supervises this student
    // For now, we allow any faculty to verify
    return { authorized: true };
  }

  return {
    authorized: false,
    message: "Only faculty and admins can verify documents",
  };
}

/**
 * Verify student can upload document
 */
async function verifyStudentCanUploadDocument(userId, studentId) {
  // Student can only upload for themselves
  if (userId !== studentId) {
    return {
      authorized: false,
      message: "Students can only upload documents for themselves",
    };
  }

  return { authorized: true };
}

/**
 * Verify user can view resource
 */
function verifyCanViewResource(userRole, userId, resourceOwnerId, resourceType) {
  // Admin can view anything
  if (userRole === permissions.ROLES.ADMIN) {
    return { authorized: true };
  }

  // Student can view own resources
  if (userRole === permissions.ROLES.STUDENT) {
    if (userId === resourceOwnerId) {
      return { authorized: true };
    }
    return {
      authorized: false,
      message: `Students can only view their own ${resourceType}`,
    };
  }

  // Faculty can view all resources for evaluation
  if (userRole === permissions.ROLES.FACULTY) {
    return { authorized: true };
  }

  return { authorized: false };
}

/**
 * Verify user can delete resource
 */
function verifyCanDeleteResource(userRole, userId, resourceOwnerId) {
  // Admin can delete anything
  if (userRole === permissions.ROLES.ADMIN) {
    return { authorized: true };
  }

  // Student can delete own resources
  if (userRole === permissions.ROLES.STUDENT) {
    if (userId === resourceOwnerId) {
      return { authorized: true };
    }
    return {
      authorized: false,
      message: "Students can only delete their own resources",
    };
  }

  return {
    authorized: false,
    message: "Only admins can delete resources",
  };
}

/**
 * Get filtered request list based on user role
 */
function filterRequestsByRole(userRole, userId, requests) {
  if (userRole === permissions.ROLES.ADMIN) {
    // Admin sees all requests
    return requests;
  }

  if (userRole === permissions.ROLES.STUDENT) {
    // Students see only their own requests
    return requests.filter((req) => req.student_id === userId || req.studentId === userId);
  }

  if (userRole === permissions.ROLES.FACULTY) {
    // Faculty sees requests assigned to them or all pending ones
    return requests.filter(
      (req) =>
        req.faculty_id === userId ||
        req.facultyId === userId ||
        req.status === "pending"
    );
  }

  return [];
}

/**
 * Get filtered documents list based on user role
 */
function filterDocumentsByRole(userRole, userId, documents) {
  if (userRole === permissions.ROLES.ADMIN) {
    // Admin sees all documents
    return documents;
  }

  if (userRole === permissions.ROLES.STUDENT) {
    // Students see only their own documents
    return documents.filter(
      (doc) => doc.student_id === userId || doc.studentId === userId
    );
  }

  if (userRole === permissions.ROLES.FACULTY) {
    // Faculty sees all documents for verification
    return documents;
  }

  return [];
}

/**
 * Verify user can issue certificate
 */
function verifyCanIssueCertificate(userRole, requestData) {
  // Only faculty and admin can issue certificates
  if (!permissions.ROLES.FACULTY === userRole && userRole !== permissions.ROLES.ADMIN) {
    return {
      authorized: false,
      message: "Only faculty and admins can issue certificates",
    };
  }

  // Request must be approved before issuing
  if (requestData.status !== "approved") {
    return {
      authorized: false,
      message: "Can only issue certificate for approved requests",
    };
  }

  return { authorized: true };
}

module.exports = {
  verifyStudentCanCreateRequest,
  verifyFacultyCanApproveRequest,
  verifyFacultyCanVerifyDocuments,
  verifyStudentCanUploadDocument,
  verifyCanViewResource,
  verifyCanDeleteResource,
  filterRequestsByRole,
  filterDocumentsByRole,
  verifyCanIssueCertificate,
};
