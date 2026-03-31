# Database Integration Guide

## Overview
The Campus TC Approval System now uses MySQL for persistent data storage. This guide covers database setup, schema design, and usage.

---

## Database Schema

### Core Tables

#### 1. **users** - Authentication & User Management
```sql
CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'faculty', 'admin'),
  department VARCHAR(255),
  status ENUM('active', 'inactive'),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```
**Purpose:** Central user table for all authentication
**Indexes:** email, role for fast lookups

---

#### 2. **students** - Student-Specific Data
```sql
CREATE TABLE students (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64),  -- Foreign key to users
  department VARCHAR(255),
  year ENUM('1st Year', '2nd Year', '3rd Year', '4th Year'),
  registration_number VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```
**Purpose:** Extended student information
**Relationship:** One-to-one with users table

---

#### 3. **faculty** - Faculty-Specific Data
```sql
CREATE TABLE faculty (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64),  -- Foreign key to users
  department VARCHAR(255),
  designation VARCHAR(255),
  phone VARCHAR(20),
  office_room VARCHAR(100),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```
**Purpose:** Extended faculty information
**Relationship:** One-to-one with users table

---

#### 4. **document_types** - Reference Data
```sql
CREATE TABLE document_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE,
  name VARCHAR(255),
  description TEXT,
  required_for_graduation BOOLEAN,
  created_at TIMESTAMP
);
```
**Purpose:** Predefined document types (No Dues, ID Card, etc.)
**Pre-loaded:** 8 document types

---

#### 5. **documents** - Student Document Storage
```sql
CREATE TABLE documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(64),  -- Foreign key to students
  document_type_id INT,    -- Foreign key to document_types
  file_name VARCHAR(255),
  file_path VARCHAR(500),
  file_size INT,
  file_type VARCHAR(50),
  status ENUM('pending', 'uploaded', 'verified', 'rejected', 'expired'),
  uploaded_at TIMESTAMP,
  verified_at TIMESTAMP,
  verified_by VARCHAR(64),  -- Foreign key to users
  rejection_reason TEXT,
  expiry_date DATE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```
**Purpose:** Track all documents submitted by students
**Statuses:** pending → uploaded → verified/rejected
**Indexes:** student_id, status, document_type

---

#### 6. **tc_requests** - Transfer Certificate Requests
```sql
CREATE TABLE tc_requests (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64),   -- Foreign key to students
  request_type VARCHAR(100),
  status ENUM('pending', 'approved', 'rejected', 'issued'),
  reason TEXT,
  remarks TEXT,
  faculty_id VARCHAR(64),   -- Foreign key to faculty
  requested_at TIMESTAMP,
  approved_at TIMESTAMP,
  issued_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```
**Purpose:** Main TC request workflow
**Statuses:** pending → approved/rejected → issued
**Indexes:** student_id, status, faculty_id

---

#### 7. **tc_request_documents** - Request-Document Mapping
```sql
CREATE TABLE tc_request_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tc_request_id VARCHAR(64),   -- Foreign key to tc_requests
  document_id INT,             -- Foreign key to documents
  required BOOLEAN,
  verified BOOLEAN,
  created_at TIMESTAMP
);
```
**Purpose:** Junction table linking documents to TC requests
**Usage:** Track which documents are needed for each request

---

#### 8. **request_history** - Audit Trail
```sql
CREATE TABLE request_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tc_request_id VARCHAR(64),
  action VARCHAR(100),
  status_from ENUM('pending', 'approved', 'rejected', 'issued'),
  status_to ENUM('pending', 'approved', 'rejected', 'issued'),
  actor_id VARCHAR(64),
  comments TEXT,
  created_at TIMESTAMP
);
```
**Purpose:** Complete audit log of all request changes
**Usage:** Compliance and troubleshooting

---

#### 9. **audit_logs** - System-Wide Audit
```sql
CREATE TABLE audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64),
  action VARCHAR(255),
  entity_type VARCHAR(100),
  entity_id VARCHAR(64),
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP
);
```
**Purpose:** Track all sensitive operations
**Usage:** Security compliance and debugging

---

## Setup Instructions

### Option 1: Automated Setup (Recommended)

#### Linux/Mac:
```bash
cd backend
chmod +x init-db.sh
./init-db.sh
```

#### Windows:
```cmd
cd backend
init-db.bat
```

### Option 2: Manual Setup

#### Step 1: Connect to MySQL
```bash
mysql -u root -p
```

#### Step 2: Run Schema
```bash
USE campus_tc;
SOURCE backend/database/schema.sql;
```

#### Step 3: Load Sample Data
```bash
SOURCE backend/database/seed-data.sql;
```

---

## Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=campus_tc

# Initialize schema on startup
INIT_DB=true

# API Configuration
PORT=5000
NODE_ENV=development
```

### Connection in Code

The database is configured in `config/database.js`:

```javascript
const { initDb, getPool } = require('./config/database');

// Initialize database on server startup
await initDb();

// Use pool in models
const pool = getPool();
const [rows] = await pool.query("SELECT * FROM students");
```

---

## Data Models & Queries

### User Queries (models/users.js)

```javascript
// Create user
await createUser({
  id: 's1',
  name: 'Alex',
  email: 'alex@univ.edu',
  password: 'hashedPassword',
  role: 'student'
});

// Get user by email
const user = await getUserByEmail('alex@univ.edu');

// Get users by role
const students = await getUsersByRole('student');
```

### Document Queries (models/documents.js)

```javascript
// Get documents by student
const docs = await getDocumentsByStudent('s1');

// Update document status
await updateDocumentStatus(1, 'verified', 'f1');

// Get documents by status
const pending = await getDocumentsByStatus('pending');
```

### Request Queries (models/requests.js)

```javascript
// Get requests by student
const requests = await getTCRequestsByStudent('s1');

// Get requests by faculty
const assigned = await getTCRequestsByFaculty('f2');

// Update request status
await updateTCRequestStatus('REQ-001', 'approved', 'All documents verified');
```

---

## Sample Data

### Pre-loaded Users

**Students:**
- alex@univ.edu (4th Year, CS) - ID: s1
- maria@univ.edu (3rd Year, EE) - ID: s2
- john@univ.edu (4th Year, ME) - ID: s3
- sam@univ.edu (2nd Year, CS) - ID: s4

**Faculty:**
- alan.t@univ.edu (Head of CS) - ID: f2
- sarah.w@univ.edu (Class Advisor) - ID: f1
- principal@univ.edu (Principal) - ID: f3
- library@univ.edu (Librarian) - ID: f4

**Admin:**
- admin@univ.edu - ID: admin1

All use password: `password` (for demo only!)

### Pre-loaded Document Types

1. No Dues Certificate (Required for graduation)
2. College ID Card (Required)
3. Semester Marksheets (Required)
4. Internship Certificate (Optional)
5. Library Clearance (Required)
6. Hostel Clearance (Optional)
7. Conduct Certificate (Required)
8. Character Certificate (Required)

---

## Best Practices

### 1. Always Use Prepared Statements
```javascript
// ✅ Good - prevents SQL injection
await pool.query("SELECT * FROM users WHERE id = ?", [userId]);

// ❌ Bad - vulnerable to SQL injection
await pool.query(`SELECT * FROM users WHERE id = '${userId}'`);
```

### 2. Handle Null Values
```javascript
// Database returns null for missing values
const result = await getUserById('nonexistent');
if (!result) {
  // Handle missing user
}
```

### 3. Use Transactions for Multi-Step Operations
```javascript
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();
  await connection.query("INSERT INTO tc_requests ...");
  await connection.query("INSERT INTO request_history ...");
  await connection.commit();
} catch (err) {
  await connection.rollback();
  throw err;
} finally {
  connection.release();
}
```

### 4. Keep Timestamps Current
```javascript
// Automatically updated by MySQL triggers
// No need to manually set in code:
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

---

## Troubleshooting

### Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:3306

Solutions:
1. Check MySQL is running: systemctl status mysql
2. Verify credentials in .env
3. Check host/port configuration
```

### Schema Already Exists
```
Error: database 'campus_tc' already exists

Solution:
- First setup will create schema
- Subsequent runs check if tables exist before creating
```

### Access Denied
```
Error: Access denied for user 'root'@'localhost'

Solutions:
1. Verify MySQL password in .env
2. Ensure user has database creation privileges
3. Reset MySQL: mysql -u root -p < /dev/null
```

---

## Backup & Restore

### Backup Database
```bash
mysqldump -u root -p campus_tc > backup.sql
```

### Restore Database
```bash
mysql -u root -p campus_tc < backup.sql
```

### Export to CSV
```bash
SELECT * FROM users INTO OUTFILE '/tmp/users.csv' FIELDS TERMINATED BY ',' ENCLOSED BY '"';
```

---

## Performance Tips

1. **Indexes:** Already created on common query fields
   - users.email, users.role
   - documents.student_id, documents.status
   - tc_requests.student_id, tc_requests.status

2. **Connection Pooling:** Pool of 10 connections for concurrent requests

3. **Query Optimization:** Use `.select()` to fetch only needed columns

4. **Pagination:** For large results, use LIMIT and OFFSET:
   ```javascript
   const [rows] = await pool.query(
     "SELECT * FROM documents LIMIT 10 OFFSET 0"
   );
   ```

---

## Security Considerations

⚠️ **Important:** Change default passwords before production!

1. **Password Hashing:** Use bcrypt in production
   ```javascript
   const bcrypt = require('bcrypt');
   const hashedPassword = await bcrypt.hash(password, 10);
   ```

2. **HTTPS Only:** Always use HTTPS in production

3. **SQL Injection:** Always use parameterized queries

4. **Input Validation:** Validate all user inputs before database operations

5. **Audit Logs:** All sensitive operations are logged automatically

---

## Migration Guide

If migrating from in-memory to MySQL:

1. Set `INIT_DB=true` in .env
2. Run backend server (schema creates automatically)
3. Old in-memory data remains in `documents.json`
4. All new data goes to MySQL
5. Services handle both sources transparently

---

## Migration Guide

For transitioning from in-memory data:

1. Database queries have fallback to in-memory data
2. New requests will be in database
3. Old in-memory data still accessible
4. No data loss during transition

---

## Next Steps

1. ✅ Database schema created
2. ✅ Sample data loaded
3. ✅ Models ready to use
4. → Update services to use database functions
5. → Update controllers to call services
6. → Deploy to production with proper credentials

Happy coding! 🚀
