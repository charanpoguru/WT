/**
 * TC Approval Workflow Service
 * Handles workflow state transitions and validation
 */

const { getPool } = require('../config/database');
const {
  WORKFLOW_STATUS,
  isValidTransition,
  getAllowedNextStates,
  getStatusDescription,
  isInStatusGroup
} = require('../config/workflow');

/**
 * Get workflow details for a request
 * @param {string} requestId - Request ID
 * @returns {object} - Workflow details
 */
async function getWorkflowDetails(requestId) {
  const pool = getPool();
  
  try {
    // Get request with all related info
    const [rows] = await pool.query(`
      SELECT 
        tr.*,
        s.id as student_id, u.name as student_name,
        f.id as faculty_id, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.id = ?
    `, [requestId]);

    if (!rows || rows.length === 0) {
      return null;
    }

    const request = rows[0];
    
    // Get workflow history
    const [history] = await pool.query(`
      SELECT * FROM workflow_history
      WHERE request_id = ?
      ORDER BY timestamp DESC
    `, [requestId]);

    return {
      request: {
        id: request.id,
        student_id: request.student_id,
        student_name: request.student_name,
        faculty_id: request.faculty_id,
        faculty_name: request.faculty_name,
        reason: request.reason,
        requested_at: request.requested_at
      },
      currentStatus: request.status,
      statusDescription: getStatusDescription(request.status),
      history: history || [],
      isTerminal: isInStatusGroup(request.status, 'TERMINAL'),
      isPending: isInStatusGroup(request.status, 'PENDING'),
      isApproved: isInStatusGroup(request.status, 'APPROVED'),
      isRejected: isInStatusGroup(request.status, 'REJECTED')
    };
  } catch (err) {
    console.error('Error getting workflow details:', err.message);
    throw err;
  }
}

/**
 * Validate status transition
 * @param {string} requestId - Request ID
 * @param {string} newStatus - New status to transition to
 * @param {string} userRole - User role performing transition
 * @returns {object} - { valid: boolean, message: string, currentStatus: string }
 */
async function validateTransition(requestId, newStatus, userRole) {
  const pool = getPool();

  try {
    // Get current status
    const [rows] = await pool.query(
      'SELECT status FROM tc_requests WHERE id = ?',
      [requestId]
    );

    if (!rows || rows.length === 0) {
      return {
        valid: false,
        message: 'Request not found',
        currentStatus: null
      };
    }

    const currentStatus = rows[0].status;

    // Check if transition is valid
    const transitionResult = isValidTransition(currentStatus, newStatus, userRole);

    return {
      valid: transitionResult.valid,
      message: transitionResult.message,
      currentStatus,
      newStatus,
      userRole
    };
  } catch (err) {
    console.error('Error validating transition:', err.message);
    throw err;
  }
}

/**
 * Process workflow transition
 * @param {object} transitionData - { requestId, newStatus, userRole, userId, reason }
 * @returns {object} - Updated request with workflow info
 */
async function processTransition(transitionData) {
  const pool = getPool();
  const { requestId, newStatus, userRole, userId, reason } = transitionData;

  try {
    // Validate transition first
    const validation = await validateTransition(requestId, newStatus, userRole);
    if (!validation.valid) {
      const error = new Error(validation.message);
      error.code = 'INVALID_TRANSITION';
      throw error;
    }

    const currentStatus = validation.currentStatus;

    // Start transaction
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Update request status
      await connection.query(
        'UPDATE tc_requests SET status = ?, updated_at = NOW() WHERE id = ?',
        [newStatus, requestId]
      );

      // Record workflow history
      await connection.query(`
        INSERT INTO workflow_history 
        (request_id, from_status, to_status, actor_role, actor_id, reason, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
      `, [requestId, currentStatus, newStatus, userRole, userId, reason || null]);

      await connection.commit();
      connection.release();

      // Return updated workflow details
      return await getWorkflowDetails(requestId);
    } catch (err) {
      await connection.rollback();
      connection.release();
      throw err;
    }
  } catch (err) {
    console.error('Error processing transition:', err.message);
    throw err;
  }
}

/**
 * Get allowed next states for current request status
 * @param {string} requestId - Request ID
 * @param {string} userRole - User role
 * @returns {array} - Array of allowed next states
 */
async function getAllowedTransitions(requestId, userRole) {
  try {
    const [rows] = await pool.query(
      'SELECT status FROM tc_requests WHERE id = ?',
      [requestId]
    );

    if (!rows || rows.length === 0) {
      return [];
    }

    const currentStatus = rows[0].status;
    return getAllowedNextStates(currentStatus, userRole);
  } catch (err) {
    console.error('Error getting allowed transitions:', err.message);
    return [];
  }
}

/**
 * Get requests by status
 * @param {string} status - Workflow status
 * @returns {array} - Requests with that status
 */
async function getRequestsByStatus(status) {
  const pool = getPool();

  try {
    const [rows] = await pool.query(`
      SELECT tr.*, s.id as student_id, u.name as student_name,
             s.registration_number, s.department as student_department, s.year as student_year,
             f.id as faculty_id, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.status = ?
      ORDER BY tr.requested_at DESC
    `, [status]);

    return rows || [];
  } catch (err) {
    console.error('Error getting requests by status:', err.message);
    return [];
  }
}

/**
 * Get workflow statistics
 * @returns {object} - Statistics on workflow statuses
 */
async function getWorkflowStats() {
  const pool = getPool();

  try {
    const [rows] = await pool.query(`
      SELECT status, COUNT(*) as count
      FROM tc_requests
      GROUP BY status
    `);

    const stats = {};
    rows.forEach(row => {
      stats[row.status] = row.count;
    });

    return {
      byStatus: stats,
      total: rows.reduce((sum, row) => sum + row.count, 0)
    };
  } catch (err) {
    console.error('Error getting workflow stats:', err.message);
    return { byStatus: {}, total: 0 };
  }
}

/**
 * Get pending requests for faculty
 * @param {string} facultyId - Faculty ID
 * @returns {array} - Pending requests assigned to faculty
 */
async function getFacultyPendingRequests(facultyId) {
  const pool = getPool();

  try {
    const [rows] = await pool.query(`
      SELECT tr.*, s.id as student_id, u.name as student_name,
             s.registration_number, s.department as student_department, s.year as student_year
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      WHERE tr.faculty_id = ? 
      AND tr.status IN (?, ?)
      ORDER BY tr.requested_at ASC
    `, [facultyId, WORKFLOW_STATUS.PENDING, WORKFLOW_STATUS.UNDER_REVIEW]);

    return rows || [];
  } catch (err) {
    console.error('Error getting faculty pending requests:', err.message);
    return [];
  }
}

/**
 * Get pending requests for admin
 * @returns {array} - Requests waiting for admin approval
 */
async function getAdminPendingRequests() {
  const pool = getPool();

  try {
    const [rows] = await pool.query(`
      SELECT tr.*, s.id as student_id, u.name as student_name,
             f.id as faculty_id, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.status = ?
      ORDER BY tr.requested_at ASC
    `, [WORKFLOW_STATUS.FACULTY_APPROVED]);

    return rows || [];
  } catch (err) {
    console.error('Error getting admin pending requests:', err.message);
    return [];
  }
}

module.exports = {
  getWorkflowDetails,
  validateTransition,
  processTransition,
  getAllowedTransitions,
  getRequestsByStatus,
  getWorkflowStats,
  getFacultyPendingRequests,
  getAdminPendingRequests,
  WORKFLOW_STATUS
};
