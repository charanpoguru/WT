/**
 * TC Approval Workflow Configuration
 * Defines workflow states, transitions, and rules
 */

/**
 * Workflow Status Constants
 */
const WORKFLOW_STATUS = {
  PENDING: 'pending',           // Student submitted, waiting for faculty review
  UNDER_REVIEW: 'under_review', // Faculty is reviewing
  FACULTY_APPROVED: 'faculty_approved', // Faculty approved, waiting for admin
  FACULTY_REJECTED: 'faculty_rejected', // Faculty rejected
  ADMIN_APPROVED: 'admin_approved',     // Admin gave final approval
  ADMIN_REJECTED: 'admin_rejected',     // Admin rejected
  COMPLETED: 'completed',       // Certificate issued
  CANCELLED: 'cancelled'        // Student cancelled
};

/**
 * Workflow Transitions
 * Defines valid status transitions and who can perform them
 */
const WORKFLOW_TRANSITIONS = {
  [WORKFLOW_STATUS.PENDING]: {
    description: 'Submitted by student',
    nextStates: [
      {
        status: WORKFLOW_STATUS.UNDER_REVIEW,
        roles: ['faculty', 'admin'],
        action: 'Faculty starts review'
      },
      {
        status: WORKFLOW_STATUS.CANCELLED,
        roles: ['student', 'admin'],
        action: 'Student or admin cancels'
      }
    ]
  },
  
  [WORKFLOW_STATUS.UNDER_REVIEW]: {
    description: 'Faculty is reviewing documents',
    nextStates: [
      {
        status: WORKFLOW_STATUS.FACULTY_APPROVED,
        roles: ['faculty', 'admin'],
        action: 'Faculty approves'
      },
      {
        status: WORKFLOW_STATUS.FACULTY_REJECTED,
        roles: ['faculty', 'admin'],
        action: 'Faculty rejects'
      }
    ]
  },
  
  [WORKFLOW_STATUS.FACULTY_APPROVED]: {
    description: 'Approved by faculty, waiting for admin',
    nextStates: [
      {
        status: WORKFLOW_STATUS.ADMIN_APPROVED,
        roles: ['admin'],
        action: 'Admin gives final approval'
      },
      {
        status: WORKFLOW_STATUS.ADMIN_REJECTED,
        roles: ['admin'],
        action: 'Admin rejects'
      }
    ]
  },
  
  [WORKFLOW_STATUS.FACULTY_REJECTED]: {
    description: 'Rejected by faculty',
    nextStates: [
      {
        status: WORKFLOW_STATUS.PENDING,
        roles: ['student', 'admin'],
        action: 'Student resubmits'
      },
      {
        status: WORKFLOW_STATUS.CANCELLED,
        roles: ['student', 'admin'],
        action: 'Cancelled'
      }
    ]
  },
  
  [WORKFLOW_STATUS.ADMIN_APPROVED]: {
    description: 'Approved by admin, ready for certificate',
    nextStates: [
      {
        status: WORKFLOW_STATUS.COMPLETED,
        roles: ['admin'],
        action: 'Certificate issued'
      }
    ]
  },
  
  [WORKFLOW_STATUS.ADMIN_REJECTED]: {
    description: 'Rejected by admin',
    nextStates: [
      {
        status: WORKFLOW_STATUS.PENDING,
        roles: ['student', 'admin'],
        action: 'Student resubmits'
      },
      {
        status: WORKFLOW_STATUS.CANCELLED,
        roles: ['student', 'admin'],
        action: 'Cancelled'
      }
    ]
  },
  
  [WORKFLOW_STATUS.COMPLETED]: {
    description: 'Certificate issued',
    nextStates: []
  },
  
  [WORKFLOW_STATUS.CANCELLED]: {
    description: 'Cancelled',
    nextStates: [
      {
        status: WORKFLOW_STATUS.PENDING,
        roles: ['student', 'admin'],
        action: 'Reopen request'
      }
    ]
  }
};

/**
 * Check if a transition is valid
 * @param {string} currentStatus - Current workflow status
 * @param {string} targetStatus - Desired target status
 * @param {string} userRole - User role (admin, faculty, student)
 * @returns {object} - { valid: boolean, message: string }
 */
function isValidTransition(currentStatus, targetStatus, userRole) {
  if (!WORKFLOW_TRANSITIONS[currentStatus]) {
    return {
      valid: false,
      message: `Invalid current status: ${currentStatus}`
    };
  }

  const transition = WORKFLOW_TRANSITIONS[currentStatus];
  const allowedTransition = transition.nextStates.find(t => t.status === targetStatus);

  if (!allowedTransition) {
    return {
      valid: false,
      message: `Cannot transition from "${currentStatus}" to "${targetStatus}"`
    };
  }

  if (!allowedTransition.roles.includes(userRole)) {
    return {
      valid: false,
      message: `Role "${userRole}" cannot perform this transition. Allowed roles: ${allowedTransition.roles.join(', ')}`
    };
  }

  return {
    valid: true,
    message: `Valid transition: ${allowedTransition.action}`
  };
}

/**
 * Get allowed next states for a given status and role
 * @param {string} status - Current workflow status
 * @param {string} userRole - User role
 * @returns {array} - Array of allowed next states
 */
function getAllowedNextStates(status, userRole) {
  if (!WORKFLOW_TRANSITIONS[status]) {
    return [];
  }

  const transition = WORKFLOW_TRANSITIONS[status];
  return transition.nextStates
    .filter(t => t.roles.includes(userRole))
    .map(t => ({
      status: t.status,
      action: t.action
    }));
}

/**
 * Get workflow status description
 * @param {string} status - Workflow status
 * @returns {string} - Description of the status
 */
function getStatusDescription(status) {
  if (!WORKFLOW_TRANSITIONS[status]) {
    return 'Unknown status';
  }
  return WORKFLOW_TRANSITIONS[status].description;
}

/**
 * Workflow Status Groups
 */
const STATUS_GROUPS = {
  PENDING: [
    WORKFLOW_STATUS.PENDING,
    WORKFLOW_STATUS.UNDER_REVIEW
  ],
  
  APPROVED: [
    WORKFLOW_STATUS.FACULTY_APPROVED,
    WORKFLOW_STATUS.ADMIN_APPROVED,
    WORKFLOW_STATUS.COMPLETED
  ],
  
  REJECTED: [
    WORKFLOW_STATUS.FACULTY_REJECTED,
    WORKFLOW_STATUS.ADMIN_REJECTED
  ],
  
  TERMINAL: [
    WORKFLOW_STATUS.COMPLETED,
    WORKFLOW_STATUS.CANCELLED
  ]
};

/**
 * Check if status is in a group
 * @param {string} status - Workflow status
 * @param {string} group - Status group (PENDING, APPROVED, REJECTED, TERMINAL)
 * @returns {boolean}
 */
function isInStatusGroup(status, group) {
  return STATUS_GROUPS[group] && STATUS_GROUPS[group].includes(status);
}

module.exports = {
  WORKFLOW_STATUS,
  WORKFLOW_TRANSITIONS,
  isValidTransition,
  getAllowedNextStates,
  getStatusDescription,
  STATUS_GROUPS,
  isInStatusGroup
};
