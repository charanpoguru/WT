# Database Schema Diagram

## Complete Entity Relationship Diagram (ERD)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                             DATABASE SCHEMA                                  │
└──────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│              users                       │
├─────────────────────────────────────────┤
│ PK  id (VARCHAR 64)                     │
│     name (VARCHAR 255) NOT NULL         │
│     email (VARCHAR 255) UNIQUE          │
│     password (VARCHAR 255)              │
│     role (ENUM: student|faculty|admin)  │
│     department (VARCHAR 255)            │
│     status (ENUM: active|inactive)      │
│     created_at (TIMESTAMP)              │
│     updated_at (TIMESTAMP)              │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┬──────────────┐
        │             │              │
        ▼             ▼              ▼
┌──────────────────┐ ┌────────────────────┐ ┌──────────────────┐
│    students      │ │     faculty        │ │   audit_logs     │
├──────────────────┤ ├────────────────────┤ ├──────────────────┤
│ PK  id           │ │ PK  id             │ │ PK id            │
│ FK  user_id ──┐  │ │ FK  user_id ───┐  │ │ FK user_id       │
│     department│  │ │     department  │  │ │    action        │
│     year      │  │ │     designation │  │ │    entity_type   │
│     reg_no    │  │ │     office_room │  │ │    entity_id     │
│     phone     │  │ │     phone       │  │ │    old_values    │
│     created_at│  │ │     created_at  │  │ │    new_values    │
│     updated_at│  │ │     updated_at  │  │ │    ip_address    │
└──────────────┬┘  └────────────────┬──┘  │    user_agent    │
               │                    │      │    created_at    │
               │  ┌────────────────┘      └──────────────────┘
               │  │
               ▼  ▼
┌───────────────────────────────────────┐
│          documents                    │
├───────────────────────────────────────┤
│ PK  id (INT AUTO)                    │
│ FK  student_id ─────────────┐         │
│ FK  document_type_id ───┐   │         │
│     file_name           │   │         │
│     file_path           │   │         │
│     file_size           │   │         │
│     file_type           │   │         │
│     status (ENUM:       │   │         │
│       pending|          │   │         │
│       uploaded|         │   │         │
│       verified|         │   │         │
│       rejected|         │   │         │
│       expired)          │   │         │
│     uploaded_at         │   │         │
│     verified_at         │   │         │
│ FK  verified_by         │   │         │
│     rejection_reason    │   │         │
│     expiry_date         │   │         │
│     created_at          │   │         │
│     updated_at          │   │         │
└──────────────┬──────────┘   │         │
               │              │         │
               │              ▼         │
               │    ┌──────────────────────┐
               │    │  document_types      │
               │    ├──────────────────────┤
               │    │ PK  id (INT AUTO)   │
               │    │     code (VARCHAR)  │
               │    │     name (VARCHAR)  │
               │    │     description     │
               │    │     required_for... │
               │    │     created_at      │
               │    └──────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│       tc_request_documents               │
│  (Junction table)                        │
├──────────────────────────────────────────┤
│ PK  id (INT AUTO)                       │
│ FK  tc_request_id                       │
│ FK  document_id                         │
│     required (BOOLEAN)                  │
│     verified (BOOLEAN)                  │
│     created_at                          │
└──────────────┬──────────────────────────┘
               │
               ├─────┐
               │     │
               ▼     ▼
┌────────────────────────────────────────┐
│         tc_requests                    │
├────────────────────────────────────────┤
│ PK  id (VARCHAR 64)                   │
│ FK  student_id                         │
│     request_type (VARCHAR)             │
│     status (ENUM:                      │
│       pending|approved|rejected|issued)│
│     reason (TEXT)                      │
│     remarks (TEXT)                     │
│ FK  faculty_id                         │
│     requested_at (TIMESTAMP)           │
│     approved_at (TIMESTAMP)            │
│     issued_at (TIMESTAMP)              │
│     created_at (TIMESTAMP)             │
│     updated_at (TIMESTAMP)             │
└──────────────┬───────────────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│       request_history                  │
│    (Audit trail for requests)          │
├────────────────────────────────────────┤
│ PK  id (INT AUTO)                     │
│ FK  tc_request_id                      │
│     action (VARCHAR)                   │
│     status_from (ENUM)                 │
│     status_to (ENUM)                   │
│ FK  actor_id                           │
│     comments (TEXT)                    │
│     created_at (TIMESTAMP)             │
└────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────┐
│              Frontend (React App)                   │
│          - Student Dashboard                       │
│          - Faculty Dashboard                       │
│          - Admin Interface                         │
└────────────────────┬────────────────────────────────┘
                     │
                     │ HTTP/REST API
                     ▼
┌─────────────────────────────────────────────────────┐
│           Express Backend (server.js)               │
│  - routes/                                          │
│  - controllers/                                     │
│  - services/                                        │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│         Data Models (models/)                       │
│  - users.js      (User/Student/Faculty queries)    │
│  - documents.js  (Document queries)                │
│  - requests.js   (TC Request queries)              │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│       MySQL Database (campus_tc)                    │
│                                                     │
│  Tables:                                            │
│  - users              (Centralized users)           │
│  - students           (Student details)             │
│  - faculty            (Faculty details)             │
│  - documents          (Student documents)           │
│  - document_types     (Ref: Doc types)              │
│  - tc_requests        (Transfer cert requests)      │
│  - tc_request_documents (Request-Doc mapping)       │
│  - request_history    (Audit trail)                 │
│  - audit_logs         (System audit)                │
└─────────────────────────────────────────────────────┘
```

---

## Request Lifecycle

```
Student → Login
    ↓
[auth endpoint]
    │
    ├─→ Query: users.email = ? (Verify credentials)
    │
    └─→ Return: JWT token + User info
        ├─ id
        ├─ name
        ├─ role
        └─ department


Student → Upload Document
    ↓
[upload endpoint]
    │
    ├─→ File saved to /uploads/
    │
    ├─→ Insert into documents table
    │   ├─ student_id
    │   ├─ document_type_id
    │   ├─ file_path
    │   └─ status = 'uploaded'
    │
    └─→ Return: Document record


Faculty → Verify Document
    ↓
[update document endpoint]
    │
    ├─→ Update documents table
    │   ├─ status = 'verified'
    │   ├─ verified_at = NOW()
    │   └─ verified_by = faculty_id
    │
    └─→ Return: Updated document


Student → Request TC
    ↓
[create request endpoint]
    │
    ├─→ Insert into tc_requests table
    │   ├─ id (unique REQ-XXXXX)
    │   ├─ student_id
    │   ├─ request_type
    │   ├─ faculty_id
    │   └─ status = 'pending'
    │
    ├─→ Insert into tc_request_documents
    │   ├─ tc_request_id
    │   ├─ document_id
    │   └─ required = true
    │
    ├─→ Insert into request_history
    │   ├─ tc_request_id
    │   ├─ action = 'created'
    │   ├─ actor_id = student_id
    │   └─ status_to = 'pending'
    │
    └─→ Return: Request record


Faculty → Approve Request
    ↓
[update request endpoint]
    │
    ├─→ Update tc_requests table
    │   ├─ status = 'approved'
    │   ├─ approved_at = NOW()
    │   └─ remarks (optional)
    │
    ├─→ Insert into request_history
    │   ├─ tc_request_id
    │   ├─ action = 'approved'
    │   ├─ actor_id = faculty_id
    │   ├─ status_from = 'pending'
    │   └─ status_to = 'approved'
    │
    ├─→ Insert into audit_logs
    │   ├─ user_id = faculty_id
    │   ├─ action = 'tc_request_approved'
    │   ├─ entity_type = 'tc_requests'
    │   └─ new_values = {status: 'approved'}
    │
    └─→ Return: Updated request
```

---

## Index Strategy

```
Frequently Queried Columns:
┌─────────────────────────────────────────┐
│ Table             │ Indexed Columns     │
├─────────────────────────────────────────┤
│ users             │ email, role         │
│ students          │ user_id             │
│ faculty           │ user_id             │
│ documents         │ student_id, status  │
│ tc_requests       │ student_id, status  │
│ request_history   │ tc_request_id       │
│ audit_logs        │ user_id, entity_id  │
└─────────────────────────────────────────┘

Why these indexes?
- email: Login queries use WHERE email = ?
- status: Filtering by status (pending, verified, etc.)
- student_id: All queries filtered by student
- role: Filtering users by type
- Foreign keys: Automatic for JOINs
```

---

## Constraint Hierarchy

```
Constraints ensure data integrity:

users (Root table)
  ├─ UNIQUE(email) → No duplicate logins
  ├─ PK(id) → Every user is unique
  └─ CHECK(role IN ('student','faculty','admin'))

     ├─ students (FK: user_id)
     │  ├─ UNIQUE(registration_number)
     │  └─ CHECK(year IN ('1st','2nd','3rd','4th'))
     │       ├─ documents (FK: student_id)
     │       │  ├─ FK: document_type_id
     │       │  ├─ FK: verified_by
     │       │  └─ CHECK(status IN (...))
     │       │       └─ tc_request_documents (FK: document_id)
     │       │
     │       └─ tc_requests (FK: student_id)
     │          ├─ FK: faculty_id
     │          ├─ CHECK(status IN (...))
     │          └─ request_history (FK: tc_request_id)
     │
     └─ faculty (FK: user_id)
        └─ tc_requests (FK: faculty_id)

Cascading deletes:
- Delete user → Delete student/faculty
- Delete student → Delete documents & requests
- Delete request → Delete request_documents & history
```

---

## Table Statistics

```
Size Estimates (per 10,000 students):

Table                  │ Rows      │ Est. Size
────────────────────────┼───────────┼──────────
users                   │ 11,000    │ 2 MB
students                │ 10,000    │ 1 MB
faculty                 │ 200       │ 50 KB
documents               │ 50,000    │ 10 MB
document_types          │ 8         │ 1 KB
tc_requests             │ 10,000    │ 5 MB
tc_request_documents    │ 30,000    │ 2 MB
request_history         │ 40,000    │ 8 MB
audit_logs              │ 100,000   │ 20 MB
────────────────────────┴───────────┴──────────
Total (typical)         │ ~251,200  │ ~50 MB
```

---

## Key Relationships

### One-to-Many
```
1 user ──────→ M audit_logs
1 student ───→ M documents
1 student ───→ M tc_requests
1 faculty ───→ M tc_requests
1 request ───→ M tc_request_documents
1 request ───→ M request_history
```

### Many-to-Many (via junction table)
```
tc_requests ──┬─→ tc_request_documents ←─┬─ documents
              └─────────────────────────┘
```

### One-to-One
```
users (1) ←──→ (1) students
users (1) ←──→ (1) faculty
```

---

## Views (Optional, for faster queries)

```sql
-- View: Active student requests
CREATE VIEW student_requests_active AS
SELECT 
  tr.id,
  tr.student_id,
  u.name as student_name,
  tr.request_type,
  tr.status,
  tr.requested_at
FROM tc_requests tr
JOIN students s ON tr.student_id = s.id
JOIN users u ON s.user_id = u.id
WHERE tr.status IN ('pending', 'approved');

-- View: Document completion status
CREATE VIEW student_document_status AS
SELECT 
  s.id as student_id,
  u.name,
  COUNT(d.id) as total_docs,
  SUM(CASE WHEN d.status = 'verified' THEN 1 ELSE 0 END) as verified_docs,
  SUM(CASE WHEN d.status = 'pending' THEN 1 ELSE 0 END) as pending_docs
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN documents d ON s.id = d.student_id
GROUP BY s.id;
```

---

Perfect! Complete database schema documentation created!
