-- Campus TC Approval System Database Schema
-- Created: March 24, 2026

CREATE DATABASE IF NOT EXISTS campus_tc;
USE campus_tc;

-- Users table (for authentication)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'faculty', 'admin') NOT NULL,
  department VARCHAR(255),
  phone VARCHAR(20),
  status ENUM('active', 'inactive') DEFAULT 'active',
  password_reset_token VARCHAR(255) NULL,
  reset_token_expires DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_reset_token (password_reset_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Students table (extends users for student-specific data)
CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  department VARCHAR(255) NOT NULL,
  year ENUM('1st Year', '2nd Year', '3rd Year', '4th Year') NOT NULL,
  registration_number VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  date_of_birth DATE,
  blood_group VARCHAR(10),
  nationality VARCHAR(100),
  father_name VARCHAR(255),
  mother_name VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_registration (registration_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Faculty table (extends users for faculty-specific data)
CREATE TABLE IF NOT EXISTS faculty (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  department VARCHAR(255) NOT NULL,
  designation VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  office_room VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Document types reference table
CREATE TABLE IF NOT EXISTS document_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  required_for_graduation BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Documents table (student documents)
CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(64) NOT NULL,
  document_type_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT,
  file_type VARCHAR(50),
  status ENUM('pending', 'uploaded', 'verified', 'rejected', 'expired') DEFAULT 'pending',
  uploaded_at TIMESTAMP NULL,
  verified_at TIMESTAMP NULL,
  verified_by VARCHAR(64),
  rejection_reason TEXT,
  expiry_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (document_type_id) REFERENCES document_types(id),
  FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_student_id (student_id),
  INDEX idx_status (status),
  INDEX idx_document_type (document_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TC (Transfer Certificate) Requests table
CREATE TABLE IF NOT EXISTS tc_requests (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) NOT NULL,
  request_type VARCHAR(100) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'issued') DEFAULT 'pending',
  reason TEXT,
  remarks TEXT,
  faculty_id VARCHAR(64),
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP NULL,
  issued_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (faculty_id) REFERENCES faculty(id) ON DELETE SET NULL,
  INDEX idx_student_id (student_id),
  INDEX idx_status (status),
  INDEX idx_faculty_id (faculty_id),
  INDEX idx_requested_at (requested_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Request documents junction table (links documents to TC requests)
CREATE TABLE IF NOT EXISTS tc_request_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tc_request_id VARCHAR(64) NOT NULL,
  document_id INT NOT NULL,
  required BOOLEAN DEFAULT FALSE,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tc_request_id) REFERENCES tc_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
  UNIQUE KEY unique_request_document (tc_request_id, document_id),
  INDEX idx_request_id (tc_request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Request workflow history (audit trail)
CREATE TABLE IF NOT EXISTS request_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tc_request_id VARCHAR(64) NOT NULL,
  action VARCHAR(100) NOT NULL,
  status_from ENUM('pending', 'approved', 'rejected', 'issued') NOT NULL,
  status_to ENUM('pending', 'approved', 'rejected', 'issued') NOT NULL,
  actor_id VARCHAR(64) NOT NULL,
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tc_request_id) REFERENCES tc_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_request_id (tc_request_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit log for sensitive operations
CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64),
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id VARCHAR(64),
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default document types
INSERT INTO document_types (code, name, description, required_for_graduation) VALUES
('no_dues', 'No Dues Certificate', 'Certificate from library confirming no dues', TRUE),
('id_card', 'College ID Card', 'Original or xerox of college ID card', TRUE),
('marksheets', 'Semester Marksheets', 'Certified copies of all semester marksheets', TRUE),
('internship', 'Internship Certificate', 'Certificate of completion for internship', FALSE),
('library_clearance', 'Library Clearance', 'Certificate from library', TRUE),
('hostel_clearance', 'Hostel Clearance', 'Certificate from hostel office', FALSE),
('conduct', 'Conduct Certificate', 'Certificate of good conduct', TRUE),
('character', 'Character Certificate', 'Certificate from institution', TRUE);

-- Create indexes for common queries
CREATE INDEX idx_tc_requests_student_status ON tc_requests(student_id, status);
CREATE INDEX idx_documents_student_status ON documents(student_id, status);
CREATE INDEX idx_users_email_role ON users(email, role);
