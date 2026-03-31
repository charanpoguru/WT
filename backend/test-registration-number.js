async function test() {
  try {
    console.log('Testing registration_number field in TC requests...\n');
    
    const mysql = require('mysql2/promise');
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'password',
      database: 'campus_tc',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    
    const conn = await pool.getConnection();
    
    // Get a student with registration_number
    console.log('1. Getting a student with registration_number...');
    const [students] = await conn.execute(`
      SELECT user_id, registration_number, department 
      FROM students 
      WHERE registration_number IS NOT NULL 
      LIMIT 1
    `);
    
    if (students.length === 0) {
      console.log('No students with registration_number found');
      await conn.release();
      await pool.end();
      return;
    }
    
    const student = students[0];
    console.log(`   Found: ${student.user_id} with registration_number: ${student.registration_number}\n`);
    
    // Get a faculty member
    console.log('2. Getting a faculty member...');
    const [faculty] = await conn.execute(`
      SELECT id, user_id, department 
      FROM faculty 
      LIMIT 1
    `);
    
    if (faculty.length === 0) {
      console.log('No faculty members found');
      await conn.release();
      await pool.end();
      return;
    }
    
    const facultyMember = faculty[0];
    console.log(`   Found: ${facultyMember.user_id}\n`);
    
    // Create a test TC request
    const requestId = 'test-req-' + Date.now();
    const studentUserId = student.user_id;
    const facultyId = facultyMember.id;
    
    console.log(`3. Creating TC request...`);
    
    const insertSQL = `
      INSERT INTO tc_requests (id, student_id, request_type, reason, faculty_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    await conn.execute(insertSQL, [
      requestId,
      studentUserId,
      'Transfer Certificate',
      'Test request',
      facultyId,
      'pending'
    ]);
    
    console.log(`   Created with ID: ${requestId}\n`);
    
    // Now retrieve it using the same query as the API
    console.log(`4. Retrieving using getTCRequestById query...`);
    
    const [retrieved] = await conn.execute(`
      SELECT tr.*, s.id as student_id, u.name as student_name, f.id as faculty_id, fu.name as faculty_name, s.department as dept, s.registration_number
      FROM tc_requests tr
      LEFT JOIN students s ON tr.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN faculty f ON tr.faculty_id = f.id
      LEFT JOIN users fu ON f.user_id = fu.id
      WHERE tr.id = ?
    `, [requestId]);
    
    if (retrieved.length === 0) {
      console.log('Request not found!');
      await conn.release();
      await pool.end();
      return;
    }
    
    const req = retrieved[0];
    console.log('\n   Raw database result:');
    console.log(`   - id: ${req.id}`);
    console.log(`   - student_id: ${req.student_id}`);
    console.log(`   - student_name: ${req.student_name}`);
    console.log(`   - registration_number: ${req.registration_number}`);
    console.log(`   - dept: ${req.dept}`);
    console.log(`   - status: ${req.status}`);
    
    // Simulate the API response mapping
    const apiResponse = {
      ...req,
      studentId: req.student_id,
      studentName: req.student_name,
      facultyId: req.faculty_id,
      facultyName: req.faculty_name,
      dept: req.dept || 'N/A',
      registration_number: req.registration_number || null
    };
    
    console.log('\n5. Faculty app would display:');
    console.log(`   Student ID: ${apiResponse.registration_number || apiResponse.studentId}`);
    console.log(`   Student Name: ${apiResponse.studentName}`);
    console.log(`   Department: ${apiResponse.dept}`);
    console.log(`   Status: ${apiResponse.status}`);
    
    // Clean up
    console.log('\n6. Cleaning up test request...');
    await conn.execute('DELETE FROM tc_requests WHERE id = ?', [requestId]);
    
    await conn.release();
    await pool.end();
    
    console.log('\n✅ Test complete!\n');
    if (apiResponse.registration_number) {
      console.log(`✓ registration_number is properly returned: ${apiResponse.registration_number}`);
      console.log('✓ Faculty will see the student\'s roll number as Student ID');
    } else {
      console.log('✗ registration_number is NULL - there may be a JOIN issue');
    }
  } catch (err) {
    console.error('Fatal error:', err);
  }
}

test();
