// Database queries for documents
const { getPool } = require("../config/database");

async function createDocument(documentData) {
  const pool = getPool();
  if (!pool) return null;

  const { student_id, document_type_id, file_name, file_path, file_size, file_type, status } = documentData;
  const sql = `
    INSERT INTO documents (student_id, document_type_id, file_name, file_path, file_size, file_type, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    const [result] = await pool.query(sql, [
      student_id,
      document_type_id,
      file_name,
      file_path,
      file_size,
      file_type,
      status || 'pending'
    ]);
    return getDocumentById(result.insertId);
  } catch (err) {
    console.error("Error creating document:", err.message);
    return null;
  }
}

async function getDocumentById(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT d.*, dt.code, dt.name as document_name
      FROM documents d
      LEFT JOIN document_types dt ON d.document_type_id = dt.id
      WHERE d.id = ?
    `, [id]);
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching document:", err.message);
    return null;
  }
}

async function getDocumentsByStudent(student_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT d.*, dt.code, dt.name as document_name
      FROM documents d
      LEFT JOIN document_types dt ON d.document_type_id = dt.id
      WHERE d.student_id = ?
      ORDER BY d.created_at DESC
    `, [student_id]);
    return rows;
  } catch (err) {
    console.error("Error fetching student documents:", err.message);
    return null;
  }
}

async function getDocumentsByStatus(status) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT d.*, dt.code, dt.name as document_name, s.id as student_id
      FROM documents d
      LEFT JOIN document_types dt ON d.document_type_id = dt.id
      LEFT JOIN students s ON d.student_id = s.id
      WHERE d.status = ?
      ORDER BY d.created_at DESC
    `, [status]);
    return rows;
  } catch (err) {
    console.error("Error fetching documents by status:", err.message);
    return null;
  }
}

async function updateDocumentStatus(id, status, verifiedBy = null) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const timestamp = ['verified', 'rejected'].includes(status) ? 'NOW()' : 'NULL';
    await pool.query(
      `UPDATE documents 
       SET status = ?, verified_at = ${timestamp === 'NOW()' ? 'NOW()' : 'NULL'}, verified_by = ?, updated_at = NOW() 
       WHERE id = ?`,
      [status, verifiedBy, id]
    );
    return getDocumentById(id);
  } catch (err) {
    console.error("Error updating document status:", err.message);
    return null;
  }
}

async function deleteDocument(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const doc = await getDocumentById(id);
    await pool.query("DELETE FROM documents WHERE id = ?", [id]);
    return doc;
  } catch (err) {
    console.error("Error deleting document:", err.message);
    return null;
  }
}

async function getDocumentTypes() {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM document_types ORDER BY name"
    );
    return rows;
  } catch (err) {
    console.error("Error fetching document types:", err.message);
    return null;
  }
}

async function getDocumentTypeByCode(code) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM document_types WHERE code = ? LIMIT 1",
      [code]
    );
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching document type:", err.message);
    return null;
  }
}

module.exports = {
  createDocument,
  getDocumentById,
  getDocumentsByStudent,
  getDocumentsByStatus,
  updateDocumentStatus,
  deleteDocument,
  getDocumentTypes,
  getDocumentTypeByCode,
};
