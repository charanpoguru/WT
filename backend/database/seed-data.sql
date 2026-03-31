-- Sample data for development and testing
-- USE campus_tc;

-- Clear existing data
DELETE FROM audit_logs;
DELETE FROM request_history;
DELETE FROM tc_request_documents;
DELETE FROM tc_requests;
DELETE FROM documents;
DELETE FROM document_types;
DELETE FROM faculty;
DELETE FROM students;
DELETE FROM users;

-- Insert Users
INSERT INTO users (id, name, email, password, role, department, status) VALUES
('s1', 'Alex Student', 'alex@univ.edu', 'password', 'student', 'Computer Science', 'active'),
('s2', 'Maria Garcia', 'maria@univ.edu', 'password', 'student', 'Electrical Eng.', 'active'),
('s3', 'John Doe', 'john@univ.edu', 'password', 'student', 'Mechanical Eng.', 'active'),
('s4', 'Samantha Lee', 'sam@univ.edu', 'password', 'student', 'Computer Science', 'active'),
('f1', 'Dr. Sarah Wilson', 'sarah.w@univ.edu', 'password', 'faculty', 'Computer Science', 'active'),
('f2', 'Prof. Alan Turing', 'alan.t@univ.edu', 'password', 'faculty', 'Computer Science', 'active'),
('f3', 'Dr. James Principal', 'principal@univ.edu', 'password', 'faculty', 'Administration', 'active'),
('f4', 'Mrs. Emily Librarian', 'library@univ.edu', 'password', 'faculty', 'Library', 'active'),
('admin1', 'Admin User', 'admin@univ.edu', 'password', 'admin', 'Administration', 'active');

-- Insert Students
INSERT INTO students (id, user_id, department, year, registration_number, phone) VALUES
('s1', 's1', 'Computer Science', '4th Year', 'CS2022001', '9876543210'),
('s2', 's2', 'Electrical Eng.', '3rd Year', 'EE2023002', '9876543211'),
('s3', 's3', 'Mechanical Eng.', '4th Year', 'ME2022003', '9876543212'),
('s4', 's4', 'Computer Science', '2nd Year', 'CS2024004', '9876543213');

-- Insert Faculty
INSERT INTO faculty (id, user_id, department, designation, phone, office_room) VALUES
('f1', 'f1', 'Computer Science', 'Class Advisor', '9876543220', 'CS-101'),
('f2', 'f2', 'Computer Science', 'Head of Dept', '9876543221', 'CS-200'),
('f3', 'f3', 'Administration', 'Principal', '9876543222', 'ADMIN-001'),
('f4', 'f4', 'Library', 'Librarian', '9876543223', 'LIB-001');

-- Insert Documents
INSERT INTO documents (id, student_id, document_type_id, file_name, file_path, status, uploaded_at, verified_at, verified_by) VALUES
(1, 's1', 1, 'no_dues_signed.pdf', '/uploads/s1_no_dues_1234567890.pdf', 'verified', NOW(), NOW(), 'f4'),
(2, 's1', 2, 'id_card_front.jpg', '/uploads/s1_id_card_1234567890.jpg', 'uploaded', NOW(), NULL, NULL),
(3, 's1', 3, 'marksheets.pdf', '/uploads/s1_marksheets_1234567890.pdf', 'pending', NULL, NULL, NULL),
(4, 's2', 4, 'intern_cert.pdf', '/uploads/s2_internship_1234567890.pdf', 'verified', NOW(), NOW(), 'f2'),
(5, 's2', 5, 'lib_clearance.pdf', '/uploads/s2_library_1234567890.pdf', 'verified', NOW(), NOW(), 'f4'),
(6, 's3', 6, 'hostel_clearance.jpg', '/uploads/s3_hostel_1234567890.jpg', 'uploaded', NOW(), NULL, NULL),
(7, 's3', 2, 'id_card.jpg', '/uploads/s3_id_card_1234567890.jpg', 'verified', NOW(), NOW(), 'f1'),
(8, 's3', 3, 'marksheets_sem8.pdf', '/uploads/s3_marksheets_1234567890.pdf', 'verified', NOW(), NOW(), 'f2'),
(9, 's4', 1, 'no_dues.pdf', '/uploads/s4_no_dues_1234567890.pdf', 'uploaded', NOW(), NULL, NULL),
(10, 's4', 2, 'id_card.jpg', '/uploads/s4_id_card_1234567890.jpg', 'verified', NOW(), NOW(), 'f1');

-- Insert TC Requests
INSERT INTO tc_requests (id, student_id, request_type, status, reason, faculty_id, requested_at, approved_at) VALUES
('REQ-001', 's1', 'Transfer Certificate', 'pending', 'Graduation', 'f2', NOW(), NULL),
('REQ-002', 's2', 'Transfer Certificate', 'pending', 'Job requirement', 'f2', NOW(), NULL),
('REQ-003', 's3', 'Transfer Certificate', 'approved', 'Graduation', 'f2', DATE_SUB(NOW(), INTERVAL 5 DAY), NOW()),
('REQ-004', 's4', 'Transfer Certificate', 'pending', 'Higher studies', 'f1', NOW(), NULL);

-- Insert TC Request Documents
INSERT INTO tc_request_documents (tc_request_id, document_id, required, verified) VALUES
('REQ-001', 1, TRUE, TRUE),
('REQ-001', 2, TRUE, FALSE),
('REQ-001', 3, TRUE, FALSE),
('REQ-002', 4, TRUE, TRUE),
('REQ-002', 5, TRUE, TRUE),
('REQ-003', 7, TRUE, TRUE),
('REQ-003', 8, TRUE, TRUE),
('REQ-004', 9, TRUE, FALSE),
('REQ-004', 10, TRUE, TRUE);
