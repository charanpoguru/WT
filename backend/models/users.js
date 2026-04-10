// Database queries for users, students, and faculty
const { getPool } = require("../config/database");

// ==================== USERS ====================

async function createUser(userData) {
  const pool = getPool();
  if (!pool) return null;

  const { id, name, email, password, role, department, status } = userData;
  const sql = `
    INSERT INTO users (id, name, email, password, role, department, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    await pool.query(sql, [id, name, email, password, role, department, status || 'active']);
    return getUserById(id);
  } catch (err) {
    console.error("Error creating user:", err.message);
    return null;
  }
}

async function getUserById(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching user:", err.message);
    return null;
  }
}

async function getUserByEmail(email) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching user by email:", err.message);
    return null;
  }
}

async function getUsersByRole(role) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE role = ?",
      [role]
    );
    return rows;
  } catch (err) {
    console.error("Error fetching users by role:", err.message);
    return null;
  }
}

async function updateUser(id, updates) {
  const pool = getPool();
  if (!pool) return null;

  const fields = Object.keys(updates);
  if (fields.length === 0) {
    return getUserById(id);
  }
  const values = Object.values(updates);
  const setClause = fields.map(f => `${f} = ?`).join(", ");

  try {
    const [result] = await pool.query(
      `UPDATE users SET ${setClause}, updated_at = NOW() WHERE id = ?`,
      [...values, id]
    );
    console.log("[DB] updateUser result:", { id, affectedRows: result.affectedRows, changedRows: result.changedRows });
    if (result.affectedRows === 0) {
      return null;
    }
    return getUserById(id);
  } catch (err) {
    console.error("Error updating user:", err.message);
    return null;
  }
}

// ==================== PASSWORD RESET ====================

async function setPasswordResetToken(email, token, expiresIn = 3600000) {
  const pool = getPool();
  if (!pool) return null;

  const expiresAt = new Date(Date.now() + expiresIn);

  try {
    const [result] = await pool.query(
      `UPDATE users SET password_reset_token = ?, reset_token_expires = ? WHERE email = ?`,
      [token, expiresAt, email]
    );
    if (result.affectedRows === 0) {
      return null;
    }
    return getUserByEmail(email);
  } catch (err) {
    console.error("Error setting password reset token:", err.message);
    return null;
  }
}

async function getUserByResetToken(token) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(
      `SELECT * FROM users WHERE password_reset_token = ? AND reset_token_expires > NOW()`,
      [token]
    );
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching user by reset token:", err.message);
    return null;
  }
}

async function resetPassword(token, newPasswordHash) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [result] = await pool.query(
      `UPDATE users SET password = ?, password_reset_token = NULL, reset_token_expires = NULL WHERE password_reset_token = ? AND reset_token_expires > NOW()`,
      [newPasswordHash, token]
    );
    if (result.affectedRows === 0) {
      return null;
    }
    // Return the updated user
    const user = await getUserByResetToken(token);
    if (!user) {
      return await pool.query(
        `SELECT * FROM users WHERE password_reset_token IS NULL AND reset_token_expires IS NULL LIMIT 1`
      );
    }
    return user;
  } catch (err) {
    console.error("Error resetting password:", err.message);
    return null;
  }
}

// ==================== STUDENTS ====================

async function createStudent(studentData) {
  const pool = getPool();
  if (!pool) return null;

  const { 
    id, user_id, department, year, registration_number, phone,
    date_of_birth, blood_group, nationality, father_name, mother_name, address 
  } = studentData;
  const sql = `
    INSERT INTO students 
    (id, user_id, department, year, registration_number, phone, date_of_birth, blood_group, nationality, father_name, mother_name, address)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    console.log("[DB] Creating student with data:", { id, user_id, department, year, registration_number });
    await pool.query(sql, [
      id, user_id, department, year, registration_number, phone,
      date_of_birth || null, blood_group || '', nationality || '', father_name || '', mother_name || '', address || ''
    ]);
    console.log("[DB] Student created successfully:", id);
    return getStudentById(id);
  } catch (err) {
    console.error("[DB] Error creating student:", err.message, err.code, err.sql);
    console.error("[DB] Stack:", err.stack);
    throw err; // Throw error instead of silently returning null
  }
}

async function getStudentById(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT s.*, u.name, u.email, u.status
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `, [id]);
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching student:", err.message);
    return null;
  }
}

async function getStudentByUserId(user_id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT s.id, s.user_id, s.department, s.year, s.registration_number, s.phone, 
             s.date_of_birth, s.blood_group, s.nationality, s.father_name, s.mother_name, s.address,
             s.created_at, s.updated_at,
             u.name, u.email, u.status
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = ?
    `, [user_id]);
    
    if (rows[0]) {
      console.log("[DB] getStudentByUserId result:", {
        id: rows[0].id,
        user_id: rows[0].user_id,
        name: rows[0].name,
        email: rows[0].email,
        registration_number: rows[0].registration_number,
        year: rows[0].year
      });
    }
    
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching student by user_id:", err.message);
    return null;
  }
}

async function getAllStudents() {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT s.*, u.name, u.email, u.status
      FROM students s
      JOIN users u ON s.user_id = u.id
      ORDER BY s.id
    `);
    return rows;
  } catch (err) {
    console.error("Error fetching students:", err.message);
    return null;
  }
}

async function getStudentsByDepartment(department) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT s.*, u.name, u.email, u.status
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.department = ?
      ORDER BY s.id
    `, [department]);
    return rows;
  } catch (err) {
    console.error("Error fetching students by department:", err.message);
    return null;
  }
}

async function updateStudent(id, updates) {
  const pool = getPool();
  if (!pool) return null;

  const fields = Object.keys(updates);
  if (fields.length === 0) {
    return getStudentById(id);
  }
  const values = Object.values(updates);
  const setClause = fields.map(f => `${f} = ?`).join(", ");

  try {
    console.log("[DB] Attempting to update student:", { id, fields, values });
    const [result] = await pool.query(
      `UPDATE students SET ${setClause}, updated_at = NOW() WHERE id = ?`,
      [...values, id]
    );
    console.log("[DB] updateStudent result:", { id, affectedRows: result.affectedRows, changedRows: result.changedRows, fieldCount: result.fieldCount });
    
    // Even if affectedRows is 0, fetch the record to verify it exists
    const updated = await getStudentById(id);
    if (!updated) {
      console.error("[DB] Student record not found after update attempt:", id);
      return null;
    }
    
    console.log("[DB] Fetched updated student record:", { 
      id: updated.id, 
      user_id: updated.user_id,
      registration_number: updated.registration_number,
      year: updated.year
    });
    return updated;
  } catch (err) {
    console.error("Error updating student:", err.message, err.code);
    return null;
  }
}

// ==================== FACULTY ====================

async function createFaculty(facultyData) {
  const pool = getPool();
  if (!pool) return null;

  const { id, user_id, department, designation, phone, office_room } = facultyData;
  const sql = `
    INSERT INTO faculty (id, user_id, department, designation, phone, office_room)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  try {
    await pool.query(sql, [id, user_id, department, designation, phone, office_room]);
    return getFacultyById(id);
  } catch (err) {
    console.error("Error creating faculty:", err.message);
    return null;
  }
}

async function getFacultyById(id) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT f.*, u.name, u.email, u.status
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE f.id = ?
    `, [id]);
    return rows[0] || null;
  } catch (err) {
    console.error("Error fetching faculty:", err.message);
    return null;
  }
}

async function getAllFaculty() {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT f.*, u.name, u.email, u.status
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      ORDER BY f.id
    `);
    return rows;
  } catch (err) {
    console.error("Error fetching faculty:", err.message);
    return null;
  }
}

async function getFacultyByDepartment(department) {
  const pool = getPool();
  if (!pool) return null;

  try {
    const [rows] = await pool.query(`
      SELECT f.*, u.name, u.email, u.status
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE f.department = ?
      ORDER BY f.id
    `, [department]);
    return rows;
  } catch (err) {
    console.error("Error fetching faculty by department:", err.message);
    return null;
  }
}

async function updateFaculty(id, updates) {
  const pool = getPool();
  if (!pool) return null;

  const fields = Object.keys(updates);
  const values = Object.values(updates);
  const setClause = fields.map(f => `${f} = ?`).join(", ");

  try {
    await pool.query(
      `UPDATE faculty SET ${setClause}, updated_at = NOW() WHERE id = ?`,
      [...values, id]
    );
    return getFacultyById(id);
  } catch (err) {
    console.error("Error updating faculty:", err.message);
    return null;
  }
}

module.exports = {
  // Users
  createUser,
  getUserById,
  getUserByEmail,
  getUsersByRole,
  updateUser,
  setPasswordResetToken,
  getUserByResetToken,
  resetPassword,

  // Students
  createStudent,
  getStudentById,
  getStudentByUserId,
  getAllStudents,
  getStudentsByDepartment,
  updateStudent,

  // Faculty
  createFaculty,
  getFacultyById,
  getAllFaculty,
  getFacultyByDepartment,
  updateFaculty,
};
