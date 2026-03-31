/**
 * TC Approval Workflow Controller
 * Handles workflow API endpoints
 * Uses standardized response format: { success, message, data, errors }
 */

const workflowService = require('../services/workflowService');
const { WORKFLOW_STATUS } = require('../config/workflow');
const { asyncHandler } = require('../middleware/errorHandler');
const { validateEnum, validateId } = require('../services/validationService');

/**
 * GET /api/workflow/:requestId
 * Get workflow details for a request
 */
const getWorkflow = asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  // Validate request ID format
  validateId(requestId, 'requestId');

  const workflow = await workflowService.getWorkflowDetails(requestId);

  if (!workflow) {
    return res.sendNotFound('Request');
  }

  res.sendSuccess(workflow, 'Workflow details retrieved successfully');
});

/**
 * PATCH /api/workflow/:requestId/transition
 * Process a workflow state transition
 */
const transitionWorkflow = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { status, reason } = req.body;
  const { id: userId, role } = req.user;

  // Validate input
  validateId(requestId, 'requestId');
  validateEnum(status, 'status', Object.values(WORKFLOW_STATUS));

  // Validate transition
  const validation = await workflowService.validateTransition(
    requestId,
    status,
    role
  );

  if (!validation.valid) {
    return res.sendForbidden(validation.message);
  }

  // Process transition
  const workflow = await workflowService.processTransition({
    requestId,
    newStatus: status,
    userRole: role,
    userId,
    reason
  });

  res.sendSuccess(workflow, `Request transitioned to ${status}`);
});

/**
 * GET /api/workflow/:requestId/allowed-transitions
 * Get allowed next state transitions
 */
const getAllowedTransitions = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { role } = req.user;

  // Validate request ID format
  validateId(requestId, 'requestId');

  const transitions = await workflowService.getAllowedTransitions(requestId, role);

  res.sendSuccess(transitions, 'Allowed transitions retrieved successfully');
});

/**
 * GET /api/workflow/status/:status
 * Get requests by workflow status (admin/faculty only)
 */
const getRequestsByStatus = asyncHandler(async (req, res) => {
  const { status } = req.params;

  // Validate status parameter
  validateEnum(status, 'status', Object.values(WORKFLOW_STATUS));

  const requests = await workflowService.getRequestsByStatus(status);

  res.sendSuccess(requests, `Requests with status ${status} retrieved successfully`);
});

/**
 * GET /api/workflow/stats
 * Get workflow statistics (admin only)
 */
const getStats = asyncHandler(async (req, res) => {
  const stats = await workflowService.getWorkflowStats();

  res.sendSuccess(stats, 'Workflow statistics retrieved successfully');
});

/**
 * GET /api/workflow/faculty/pending
 * Get pending requests for faculty review
 */
const getFacultyPending = asyncHandler(async (req, res) => {
  const { id: facultyId } = req.user;

  const requests = await workflowService.getFacultyPendingRequests(facultyId);

  res.sendSuccess(requests, 'Pending requests retrieved successfully');
});

/**
 * GET /api/workflow/admin/pending
 * Get requests pending admin approval
 */
const getAdminPending = asyncHandler(async (req, res) => {
  const requests = await workflowService.getAdminPendingRequests();

  res.sendSuccess(requests, 'Pending approvals retrieved successfully');
});

/**
 * POST /api/workflow/:requestId/approve
 * Approve a request (shorthand for transition to approved state)
 */
const approveRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { reason } = req.body;
  const { id: userId, role } = req.user;

  // Validate request ID format
  validateId(requestId, 'requestId');

  // Determine target status based on role
  const targetStatus = role === 'faculty' ? WORKFLOW_STATUS.FACULTY_APPROVED : WORKFLOW_STATUS.ADMIN_APPROVED;

  // Process transition
  const workflow = await workflowService.processTransition({
    requestId,
    newStatus: targetStatus,
    userRole: role,
    userId,
    reason: reason || 'Approved'
  });

  res.sendSuccess(workflow, `Request approved successfully`);
});

/**
 * POST /api/workflow/:requestId/reject
 * Reject a request (shorthand for transition to rejected state)
 */
const rejectRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { reason } = req.body;
  const { id: userId, role } = req.user;

  // Validate request ID format
  validateId(requestId, 'requestId');

  // Reason is required for rejection
  if (!reason) {
    return res.sendBadRequest('Rejection reason is required', [
      { field: 'reason', message: 'Reason must be provided for rejection' }
    ]);
  }

  // Determine target status based on role
  const targetStatus = role === 'faculty' ? WORKFLOW_STATUS.FACULTY_REJECTED : WORKFLOW_STATUS.ADMIN_REJECTED;

  // Process transition
  const workflow = await workflowService.processTransition({
    requestId,
    newStatus: targetStatus,
    userRole: role,
    userId,
    reason
  });

  res.sendSuccess(workflow, `Request rejected with reason: ${reason}`);
});/**
 * GET /api/workflow/:requestId/allowed-transitions
 * Get allowed next states for a request
 */
async function getAllowedTransitionsOld(req, res) {
  try {
    const { requestId } = req.params;
    const { role } = req.user;

    const transitions = await workflowService.getAllowedTransitions(requestId, role);

    res.json({
      success: true,
      data: {
        requestId,
        userRole: role,
        allowedTransitions: transitions
      }
    });
  } catch (err) {
    console.error('Error getting allowed transitions:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * GET /api/workflow/status/:status
 * Get all requests with a specific status
 */
async function getRequestsByStatusOld(req, res) {
  try {
    const { status } = req.params;

    // Validate status
    const validStatuses = Object.values(WORKFLOW_STATUS);
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Valid options: ${validStatuses.join(', ')}`
      });
    }

    const requests = await workflowService.getRequestsByStatus(status);

    res.json({
      success: true,
      data: {
        status,
        count: requests.length,
        requests
      }
    });
  } catch (err) {
    console.error('Error getting requests by status:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * GET /api/workflow/stats
 * Get workflow statistics
 */
async function getStatsOld(req, res) {
  try {
    const stats = await workflowService.getWorkflowStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    console.error('Error getting workflow stats:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * GET /api/workflow/faculty/pending
 * Get pending requests for current faculty
 */
async function getFacultyPendingOld(req, res) {
  try {
    const { id: facultyId } = req.user;

    if (req.user.role !== 'faculty' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only faculty and admin can view pending requests'
      });
    }

    const requests = await workflowService.getFacultyPendingRequests(facultyId);

    res.json({
      success: true,
      data: {
        count: requests.length,
        pendingRequests: requests
      }
    });
  } catch (err) {
    console.error('Error getting faculty pending requests:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * GET /api/workflow/admin/pending
 * Get pending requests waiting for admin approval
 */
async function getAdminPendingOld(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only admin can access this endpoint'
      });
    }

    const requests = await workflowService.getAdminPendingRequests();

    res.json({
      success: true,
      data: {
        status: WORKFLOW_STATUS.FACULTY_APPROVED,
        count: requests.length,
        pendingRequests: requests
      }
    });
  } catch (err) {
    console.error('Error getting admin pending requests:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * POST /api/workflow/:requestId/approve
 * Shorthand endpoint for approving a request
 */
async function approveRequestOld(req, res) {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;
    const { id: userId, role } = req.user;

    let targetStatus;
    if (role === 'faculty') {
      targetStatus = WORKFLOW_STATUS.FACULTY_APPROVED;
    } else if (role === 'admin') {
      targetStatus = WORKFLOW_STATUS.ADMIN_APPROVED;
    } else {
      return res.status(403).json({
        success: false,
        error: 'Only faculty and admin can approve requests'
      });
    }

    const workflow = await workflowService.processTransition({
      requestId,
      newStatus: targetStatus,
      userRole: role,
      userId,
      reason: reason || 'Approved'
    });

    res.json({
      success: true,
      message: `Request approved by ${role}`,
      data: workflow
    });
  } catch (err) {
    console.error('Error approving request:', err);
    
    if (err.code === 'INVALID_TRANSITION') {
      return res.status(403).json({
        success: false,
        error: err.message
      });
    }

    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

/**
 * POST /api/workflow/:requestId/reject
 * Shorthand endpoint for rejecting a request
 */
async function rejectRequestOld(req, res) {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;
    const { id: userId, role } = req.user;

    let targetStatus;
    if (role === 'faculty') {
      targetStatus = WORKFLOW_STATUS.FACULTY_REJECTED;
    } else if (role === 'admin') {
      targetStatus = WORKFLOW_STATUS.ADMIN_REJECTED;
    } else {
      return res.status(403).json({
        success: false,
        error: 'Only faculty and admin can reject requests'
      });
    }

    const workflow = await workflowService.processTransition({
      requestId,
      newStatus: targetStatus,
      userRole: role,
      userId,
      reason: reason || 'Rejected'
    });

    res.json({
      success: true,
      message: `Request rejected by ${role}`,
      data: workflow
    });
  } catch (err) {
    console.error('Error rejecting request:', err);
    
    if (err.code === 'INVALID_TRANSITION') {
      return res.status(403).json({
        success: false,
        error: err.message
      });
    }

    res.status(500).json({
      success: false,
      error: err.message
    });
  }
}

module.exports = {
  getWorkflow,
  transitionWorkflow,
  getAllowedTransitions,
  getRequestsByStatus,
  getStats,
  getFacultyPending,
  getAdminPending,
  approveRequest,
  rejectRequest
};
