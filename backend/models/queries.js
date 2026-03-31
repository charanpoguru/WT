// Database query helpers for all models
const { getPool } = require("../config/database");

// Row mapping helpers
function mapDbRow(row) {
  return {
    id: row.id,
    studentId: row.studentId,
    studentName: row.studentName,
    facultyId: row.facultyId,
    facultyName: row.facultyName,
    dept: row.dept,
    type: row.type,
    reason: row.reason,
    status: row.status,
    documents: row.documents ? JSON.parse(row.documents) : [],
    createdAt: row.createdAt,
    remarks: row.remarks,
  };
}

function mapDocRow(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    status: row.status,
    fileName: row.fileName,
    date: row.date,
    url: row.url,
    studentId: row.studentId,
    studentName: row.studentName,
  };
}

// Database query functions
async function dbGetStudents() {
  const pool = getPool();
  if (!pool) return null;
  const [rows] = await pool.query("SELECT id, name, dept, year, email, status FROM students");
  return rows;
}

async function dbGetFaculty() {
  const pool = getPool();
  if (!pool) return null;
  const [rows] = await pool.query("SELECT id, name, role, dept, email FROM faculty");
  return rows;
}

async function dbGetDocuments(filters = {}) {
  const pool = getPool();
  if (!pool) return null;
  let sql = "SELECT * FROM documents";
  const params = [];
  const clauses = [];

  if (filters.studentId) {
    clauses.push("studentId = ?");
    params.push(filters.studentId);
  }
  if (filters.status) {
    clauses.push("LOWER(status) = LOWER(?)");
    params.push(filters.status);
  }
  if (clauses.length) {
    sql += " WHERE " + clauses.join(" AND ");
  }

  const [rows] = await pool.query(sql, params);
  return rows.map(mapDocRow);
}

async function dbUpdateDocumentStatus(id, status) {
  const pool = getPool();
  if (!pool) return null;
  const [result] = await pool.query("UPDATE documents SET status = ? WHERE id = ?", [status, id]);
  if (result.affectedRows === 0) return null;
  const [rows] = await pool.query("SELECT * FROM documents WHERE id = ?", [id]);
  return rows[0] ? mapDocRow(rows[0]) : null;
}

async function dbFindUserByEmail(email) {
  const pool = getPool();
  if (!pool) return null;
  const [studRows] = await pool.query("SELECT id, name, dept, year, email, status FROM students WHERE email = ? LIMIT 1", [email]);
  if (studRows.length) {
    const s = studRows[0];
    return { ...s, role: "student" };
  }
  const [facRows] = await pool.query("SELECT id, name, role, dept, email FROM faculty WHERE email = ? LIMIT 1", [email]);
  if (facRows.length) {
    const f = facRows[0];
    return { ...f, role: "faculty" };
  }
  return null;
}

async function dbGetRequests(role, userId) {
  const pool = getPool();
  if (!pool) return null;
  let sql = "SELECT * FROM requests";
  const params = [];

  if (role === "student" && userId) {
    sql += " WHERE studentId = ?";
    params.push(userId);
  }
  if (role === "faculty" && userId) {
    sql += " WHERE facultyId = ?";
    params.push(userId);
  }

  const [rows] = await pool.query(sql, params);
  return rows.map(mapDbRow);
}

async function dbGetRequestById(id) {
  const pool = getPool();
  if (!pool) return null;
  const [rows] = await pool.query("SELECT * FROM requests WHERE id = ?", [id]);
  return rows[0] ? mapDbRow(rows[0]) : null;
}

async function dbInsertRequest(payload) {
  const pool = getPool();
  if (!pool) return null;
  const sql = `
    INSERT INTO requests (id, studentId, studentName, facultyId, facultyName, dept, type, reason, status, documents, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const docs = Array.isArray(payload.documents) ? JSON.stringify(payload.documents) : JSON.stringify([]);

  await pool.query(sql, [
    payload.id,
    payload.studentId,
    payload.studentName,
    payload.facultyId,
    payload.facultyName,
    payload.dept,
    payload.type,
    payload.reason,
    payload.status,
    docs,
    payload.createdAt,
  ]);

  return payload;
}

async function dbUpdateRequestStatus(id, status, remarks) {
  const pool = getPool();
  if (!pool) return null;
  const [result] = await pool.query(
    "UPDATE requests SET status = ?, remarks = ? WHERE id = ?",
    [status, remarks || null, id]
  );
  if (result.affectedRows === 0) return null;
  return dbGetRequestById(id);
}

module.exports = {
  // Queries
  dbGetStudents,
  dbGetFaculty,
  dbGetDocuments,
  dbUpdateDocumentStatus,
  dbFindUserByEmail,
  dbGetRequests,
  dbGetRequestById,
  dbInsertRequest,
  dbUpdateRequestStatus,
};
