// Database queries for TC requests
const { getPool } = require("../config/database");

async function createTCRequest(requestData) {
  const pool = getPool();
  if (!pool) return null;

  const { id, student_id, request_type, reason, faculty_id, status } = requestData;
  const sql = `
    INSERT INTO tc_requests (id, student_id, request_type, reason, faculty_id, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  try {
    await pool.query(sql, [id, student_id, request_type, reason, faculty_id, status || 'pending']);
    return getTCRequestById(id);
  } catch (err) {
    console.error("Error creating TC request:", err.message);
    return null;
  }
}

async function getTCRequestById(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT tr.id, tr.student_id, tr.faculty_id, tr.request_type, tr.reason, tr.status,
             tr.created_at, tr.requested_at, tr.approved_at, tr.updated_at, tr.remarks,
             s.id as student_id_db, s.department, s.year, s.registration_number, s.user_id as student_user_id,
             u.id as user_id, u.name as student_name,
             f.id as faculty_id_db, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.id = ?
    `, [id]);
    
    if (rows[0]) {
      console.log("[DB] getTCRequestById result:", {
        id: rows[0].id,
        student_name: rows[0].student_name,
        registration_number: rows[0].registration_number,
        department: rows[0].department
      });
      
      // Normalize snake_case to camelCase
      const req = rows[0];
      return {
        ...req,
        studentId: req.student_id,
        studentName: req.student_name,
        facultyId: req.faculty_id,
        facultyName: req.faculty_name,
        dept: req.department || 'N/A',
        registration_number: req.registration_number || null,
        createdAt: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A',
        approvedAt: req.approved_at ? new Date(req.approved_at).toLocaleDateString() : null,
        requestedAt: req.requested_at ? new Date(req.requested_at).toLocaleDateString() : 'N/A'
      };
    }
    return null;
  } catch (err) {
    console.error("Error fetching TC request:", err.message);
    return null;
  }
}

async function getTCRequestsByStudent(student_id_or_user_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    // Try to get student by user_id first, then use student_id
    const [studentRows] = await pool.query(`
      SELECT id FROM students WHERE user_id = ?
      LIMIT 1
    `, [student_id_or_user_id]);
    
    let actualStudentId = student_id_or_user_id;
    if (studentRows.length > 0) {
      actualStudentId = studentRows[0].id;
    }
    
    const [rows] = await pool.query(`
      SELECT tr.id, tr.student_id, tr.faculty_id, tr.request_type, tr.reason, tr.status,
             tr.created_at, tr.requested_at, tr.approved_at, tr.updated_at, tr.remarks,
             s.id as student_id_db, s.department, s.year, s.registration_number, s.user_id as student_user_id,
             u.id as user_id, u.name as student_name,
             f.id as faculty_id_db, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.student_id = ?
      ORDER BY tr.requested_at DESC
    `, [actualStudentId]);
    
    console.log("[DB] getTCRequestsByStudent results:", {
      count: rows.length,
      first_request: rows[0] ? {
        id: rows[0].id,
        student_name: rows[0].student_name,
        registration_number: rows[0].registration_number,
        department: rows[0].department
      } : null
    });
    
    // Normalize snake_case to camelCase
    return rows.map(req => ({
      ...req,
      studentId: req.student_id,
      studentName: req.student_name,
      facultyId: req.faculty_id,
      facultyName: req.faculty_name,
      dept: req.department || 'N/A',
      registration_number: req.registration_number || null,
      createdAt: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A',
      approvedAt: req.approved_at ? new Date(req.approved_at).toLocaleDateString() : null,
      requestedAt: req.requested_at ? new Date(req.requested_at).toLocaleDateString() : 'N/A'
    }));
  } catch (err) {
    console.error("Error fetching requests by student:", err.message);
    return null;
  }
}

async function getTCRequestsByFaculty(faculty_id_or_user_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    // Try to get faculty by user_id first, then use faculty_id
    const [facultyRows] = await pool.query(`
      SELECT id FROM faculty WHERE user_id = ?
      LIMIT 1
    `, [faculty_id_or_user_id]);
    
    let actualFacultyId = faculty_id_or_user_id;
    if (facultyRows.length > 0) {
      actualFacultyId = facultyRows[0].id;
    }
    
    const [rows] = await pool.query(`
      SELECT tr.id, tr.student_id, tr.faculty_id, tr.request_type, tr.reason, tr.status, 
             tr.created_at, tr.requested_at, tr.approved_at, tr.updated_at, tr.remarks,
             s.id as student_id_db, s.department, s.year, s.registration_number, s.user_id as student_user_id,
             u.id as user_id, u.name as student_name, 
             f.id as faculty_id_db, fu.name as faculty_name
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.faculty_id = ?
      ORDER BY tr.requested_at DESC
    `, [actualFacultyId]);
    
    console.log("[DB] getTCRequestsByFaculty results:", {
      count: rows.length,
      first_request: rows[0] ? {
        id: rows[0].id,
        student_name: rows[0].student_name,
        registration_number: rows[0].registration_number,
        department: rows[0].department
      } : null
    });
    
    // Normalize snake_case to camelCase
    return rows.map(req => ({
      ...req,
      studentId: req.student_id,
      studentName: req.student_name,
      facultyId: req.faculty_id,
      facultyName: req.faculty_name,
      dept: req.department || 'N/A',
      registration_number: req.registration_number || null,
      createdAt: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A',
      approvedAt: req.approved_at ? new Date(req.approved_at).toLocaleDateString() : null,
      requestedAt: req.requested_at ? new Date(req.requested_at).toLocaleDateString() : 'N/A'
    }));
  } catch (err) {
    console.error("Error fetching requests by faculty:", err.message);
    return null;
  }
}

async function getTCRequestsByStatus(status) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT tr.*, s.id as student_id, u.name as student_name, f.id as faculty_id, fu.name as faculty_name, s.department as dept, s.registration_number
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.status = ?
      ORDER BY tr.requested_at DESC
    `, [status]);
    
    // Normalize snake_case to camelCase
    return rows.map(req => ({
      ...req,
      studentId: req.student_id,
      studentName: req.student_name,
      facultyId: req.faculty_id,
      facultyName: req.faculty_name,
      dept: req.dept || 'N/A',
      registration_number: req.registration_number || null
    }));
  } catch (err) {
    console.error("Error fetching requests by status:", err.message);
    return null;
  }
}

async function getAllTCRequests() {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT tr.*, s.id as student_id, u.name as student_name, f.id as faculty_id, fu.name as faculty_name, s.department as dept, s.registration_number
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      ORDER BY tr.requested_at DESC
    `);
    
    // Normalize snake_case to camelCase
    return rows.map(req => ({
      ...req,
      studentId: req.student_id,
      studentName: req.student_name,
      facultyId: req.faculty_id,
      facultyName: req.faculty_name,
      dept: req.dept || 'N/A',
      registration_number: req.registration_number || null
    }));
  } catch (err) {
    console.error("Error fetching all TC requests:", err.message);
    return null;
  }
}

async function updateTCRequestStatus(id, status, remarks = null) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const statusLower = status.toLowerCase();
    const approvalTime = ['approved', 'issued'].includes(statusLower);
    
    console.log("[DB] Updating request status:", { id, status, statusLower, approvalTime });
    
    await pool.query(
      `UPDATE tc_requests 
       SET status = ?, remarks = ?, approved_at = ${approvalTime ? 'NOW()' : 'approved_at'}, updated_at = NOW() 
       WHERE id = ?`,
      [status, remarks, id]
    );
    
    const updated = await getTCRequestById(id);
    console.log("[DB] Updated request:", { id, status: updated?.status });
    return updated;
  } catch (err) {
    console.error("Error updating TC request status:", err.message);
    return null;
  }
}

async function addRequestDocument(tc_request_id, document_id, required = true) {
  const pool = getPool();
  if (!pool) return null;

  try {
    await pool.query(
      `INSERT INTO tc_request_documents (tc_request_id, document_id, required)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE required = VALUES(required)`,
      [tc_request_id, document_id, required]
    );
    return true;
  } catch (err) {
    console.error("Error adding document to request:", err.message);
    return null;
  }
}

async function getRequestDocuments(tc_request_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT trd.*, d.*, dt.code, dt.name as document_name
      FROM tc_request_documents trd
      JOIN documents d ON trd.document_id = d.id
      LEFT JOIN document_types dt ON d.document_type_id = dt.id
      WHERE trd.tc_request_id = ?
      ORDER BY trd.created_at
    `, [tc_request_id]);
    return rows;
  } catch (err) {
    console.error("Error fetching request documents:", err.message);
    return null;
  }
}

async function addRequestHistory(tc_request_id, action, status_from, status_to, actor_id, comments = null) {
  const pool = getPool();
  if (!pool) return null;

  try {
    await pool.query(
      `INSERT INTO request_history (tc_request_id, action, status_from, status_to, actor_id, comments)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tc_request_id, action, status_from, status_to, actor_id, comments]
    );
    return true;
  } catch (err) {
    console.error("Error adding request history:", err.message);
    return null;
  }
}

async function getRequestHistory(tc_request_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT rh.*, u.name as actor_name
      FROM request_history rh
      LEFT JOIN users u ON rh.actor_id = u.id
      WHERE rh.tc_request_id = ?
      ORDER BY rh.created_at DESC
    `, [tc_request_id]);
    return rows;
  } catch (err) {
    console.error("Error fetching request history:", err.message);
    return null;
  }
}

module.exports = {
  createTCRequest,
  getTCRequestById,
  getTCRequestsByStudent,
  getTCRequestsByFaculty,
  getTCRequestsByStatus,
  getAllTCRequests,
  updateTCRequestStatus,
  addRequestDocument,
  getRequestDocuments,
  addRequestHistory,
  getRequestHistory,
};
