/**
 * TC Approval Workflow Routes
 */

const express = require('express');
const workflowController = require('../controllers/workflowController');
const { authorizeRole, auditLog } = require('../middleware/authorizationMiddleware');
const { ROLES } = require('../config/permissions');

const router = express.Router();

/**
 * Workflow Information Endpoints
 */

// GET /api/workflow/:requestId - Get workflow details
router.get('/:requestId', workflowController.getWorkflow);

// GET /api/workflow/:requestId/allowed-transitions - Get allowed next states
router.get('/:requestId/allowed-transitions', workflowController.getAllowedTransitions);

/**
 * Workflow Query Endpoints
 */

// GET /api/workflow/status/:status - Get all requests with a status
router.get('/status/:status', 
  authorizeRole([ROLES.ADMIN, ROLES.FACULTY]),
  workflowController.getRequestsByStatus
);

// GET /api/workflow/stats - Get workflow statistics
router.get('/stats',
  authorizeRole([ROLES.ADMIN]),
  workflowController.getStats
);

// GET /api/workflow/faculty/pending - Get pending requests for faculty
router.get('/faculty/pending',
  authorizeRole([ROLES.FACULTY, ROLES.ADMIN]),
  workflowController.getFacultyPending
);

// GET /api/workflow/admin/pending - Get requests pending admin approval
router.get('/admin/pending',
  authorizeRole([ROLES.ADMIN]),
  workflowController.getAdminPending
);

/**
 * Workflow Action Endpoints
 */

// PATCH /api/workflow/:requestId/transition - Process a state transition
router.patch('/:requestId/transition',
  auditLog('workflow_transition'),
  workflowController.transitionWorkflow
);

// POST /api/workflow/:requestId/approve - Approve request (shorthand)
router.post('/:requestId/approve',
  authorizeRole([ROLES.FACULTY, ROLES.ADMIN]),
  auditLog('approve_request'),
  workflowController.approveRequest
);

// POST /api/workflow/:requestId/reject - Reject request (shorthand)
router.post('/:requestId/reject',
  authorizeRole([ROLES.FACULTY, ROLES.ADMIN]),
  auditLog('reject_request'),
  workflowController.rejectRequest
);

module.exports = router;
