# Authorization System - Quick Start Guide

## What is Authorization?

**Authorization** = "What can you do?" (decides what actions are allowed)
**Authentication** = "Who are you?" (verifies identity)

## Three User Roles

| Role | Can Do |
|------|--------|
| **ADMIN** | Everything - full system control |
| **FACULTY** | Approve/reject requests, verify documents, view data |
| **STUDENT** | Create requests, upload documents |

---

## How It Works (3 Layers)

### 1️⃣ Authentication Layer (JWT Token)
```
Request arrives
    ↓
Check: Is authorization header present?
Check: Is JWT token valid and not expired?
    ↓
If no token → 401 Unauthorized
If bad token → 401 Unauthorized
```

### 2️⃣ Authorization Layer (Role Check)
```
Token verified
    ↓
Check: What is user's role?
Check: Does role have access to this resource?
    ↓
If wrong role → 403 Forbidden
If right role → Continue
```

### 3️⃣ Service Layer (Resource Ownership)
```
Role verified
    ↓
Check: Does user own this resource?
Check: Is user assigned to this request?
    ↓
If not owner → 403 Forbidden
If owner → Execute action
```

---

## Example: Student Creates Request

```javascript
// Frontend sends request with JWT token
POST /api/requests
Authorization: Bearer <token>
{
  "studentId": "s1",
  "reason": "Graduation",
  "facultyId": "f2"
}

// Backend processes:
// Layer 1: Verify JWT is valid ✓
// Layer 2: Check role is "student" ✓
// Layer 3: Check studentId matches current user ✓
// Result: 201 Created - Request saved
```

## Example: Faculty Approves Request

```javascript
// Frontend sends approval
PATCH /api/requests/REQ-001/status
Authorization: Bearer <faculty-token>
{
  "status": "approved"
}

// Backend processes:
// Layer 1: Verify JWT is valid ✓
// Layer 2: Check role is "faculty" ✓
// Layer 3: Check faculty is assigned to request ✓
// Result: 200 OK - Request approved
```

## Example: Student Tries Wrong Action

```javascript
// Student tries to approve request (not allowed)
PATCH /api/requests/REQ-001/status
Authorization: Bearer <student-token>
{
  "status": "approved"
}

// Backend processes:
// Layer 1: Verify JWT is valid ✓
// Layer 2: Check role is "student" ✗
// Result: 403 Forbidden
// Error: "Your role (student) cannot perform this action"
```

---

## Response Codes

```
200 OK               ✅ Action allowed and successful
201 Created          ✅ Resource created
204 No Content       ✅ Action successful, no response
400 Bad Request      ⚠️  Invalid input
401 Unauthorized     🔐 Login required - provide JWT token
403 Forbidden        🚫 Access denied - role not allowed
404 Not Found        ❓ Resource doesn't exist
500 Server Error     💥 Backend problem
```

---

## Testing Authorization

### Start the Server
```bash
cd backend
npm start
```

### Run Authorization Tests
```bash
cd backend
node test-authorization.js
```

### Manual Testing with cURL

**Login as Student:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"student123"}'

# Response: { "token": "eyJhbGc..." }
```

**Test: Student Creates Request (ALLOWED)**
```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Authorization: Bearer <student-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "s1",
    "reason": "Graduation",
    "facultyId": "f1"
  }'

# Expected: 201 Created
```

**Test: Student Approves Request (NOT ALLOWED)**
```bash
curl -X PATCH http://localhost:5000/api/requests/REQ-001/status \
  -H "Authorization: Bearer <student-token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"approved"}'

# Expected: 403 Forbidden
```

**Test: No Token (NOT ALLOWED)**
```bash
curl -X GET http://localhost:5000/api/requests

# Expected: 401 Unauthorized
```

---

## API Endpoints & Permissions

### Students Endpoint (`/api/students`)

| Method | Endpoint | Admin | Faculty | Student |
|--------|----------|:-----:|:-------:|:-------:|
| GET | `/students` | ✅ | ✅ | ❌ |
| GET | `/students/:id` | ✅ | ✅ | ✅ |
| POST | `/students` | ✅ | ❌ | ❌ |
| PATCH | `/students/:id` | ✅ | ❌ | ❌ |
| DELETE | `/students/:id` | ✅ | ❌ | ❌ |

### Faculty Endpoint (`/api/faculty`)

| Method | Endpoint | Admin | Faculty | Student |
|--------|----------|:-----:|:-------:|:-------:|
| GET | `/faculty` | ✅ | ❌ | ❌ |
| GET | `/faculty/:id` | ✅ | ✅ | ✅ |
| POST | `/faculty` | ✅ | ❌ | ❌ |

### Requests Endpoint (`/api/requests`)

| Method | Endpoint | Admin | Faculty | Student |
|--------|----------|:-----:|:-------:|:-------:|
| GET | `/requests` | ✅ | ✅ | ✅ |
| POST | `/requests` | ✅ | ❌ | ✅ |
| PATCH | `/requests/:id/status` | ✅ | ✅ | ❌ |

### Documents Endpoint (`/api/documents`)

| Method | Endpoint | Admin | Faculty | Student |
|--------|----------|:-----:|:-------:|:-------:|
| GET | `/documents` | ✅ | ✅ | ✅ |
| POST | `/documents/upload` | ✅ | ❌ | ✅ |
| PATCH | `/documents/:id/status` | ✅ | ✅ | ❌ |
| DELETE | `/documents/:id` | ✅ | ❌ | ❌ |

---

## Common Authorization Scenarios

### Scenario 1: Student Creates TC Request
```
✅ Student s1 can create request for student s1
❌ Student s1 cannot create request for student s2
✅ Admin can create request for any student
❌ Faculty cannot create requests
```

### Scenario 2: Faculty Approves Request
```
✅ Faculty can approve requests assigned to them
❌ Faculty cannot approve requests not assigned to them
✅ Admin can approve any request
❌ Student cannot approve any request
```

### Scenario 3: Upload Documents
```
✅ Student can upload documents for themselves
❌ Student cannot upload documents for others
✅ Admin can upload documents for any student
❌ Faculty cannot upload documents
```

### Scenario 4: Delete Documents
```
✅ Admin can delete any document
❌ Faculty cannot delete documents
❌ Student cannot delete documents (even own)
```

---

## Authorization Files

### `backend/config/permissions.js`
Central location for all permission definitions:
```javascript
// Define what each role can do
PERMISSIONS = {
  "student:create-request": ["student", "admin"],
  "faculty:approve-request": ["faculty", "admin"],
  // ... many more
}
```

### `backend/middleware/authorizationMiddleware.js`
Middleware that enforces permissions:
```javascript
// Applied to routes
router.post("/", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), handler);
```

### `backend/services/authorizationService.js`
Service layer permission checks:
```javascript
// Check resource ownership
await authService.checkRequestOwnership(userId, requestId);
// Check role assignment
await authService.checkFacultyAssignment(facultyId, requestId);
```

---

## Debugging Authorization Issues

### Problem: Getting 403 Forbidden when I shouldn't

**Checklist:**
1. ✅ Am I sending a valid JWT token?
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN"
   ```

2. ✅ Is my user role correct?
   ```javascript
   // Check database: SELECT role FROM users WHERE id = 'your_id'
   ```

3. ✅ Am I trying an allowed action for my role?
   ```javascript
   // Check RBAC_AUTHORIZATION_GUIDE.md for your role's permissions
   ```

4. ✅ Is the token not expired?
   ```javascript
   // Tokens expire after 24 hours - login again
   ```

### Problem: Getting 401 Unauthorized

**Checklist:**
1. ✅ Did I include the Authorization header?
   ```bash
   curl -H "Authorization: Bearer TOKEN"
   ```

2. ✅ Is the token format correct?
   ```javascript
   // Should be: Bearer <token>, not just <token>
   ```

3. ✅ Is my token valid (not corrupted)?
   ```bash
   # Try logging in again to get a fresh token
   curl -X POST http://localhost:5000/api/auth/login
   ```

---

## What Happens During Denial

### When 403 Forbidden (Authorization Denied)

```javascript
// Frontend receives:
{
  "error": "Insufficient permissions",
  "required": ["faculty", "admin"],
  "user_role": "student"
}

// Browser console might show:
// Access Denied: Your role (student) cannot approve requests
```

### When 401 Unauthorized (Not Authenticated)

```javascript
// Frontend receives:
{
  "error": "Not authenticated",
  "message": "Please login first"
}

// Browser shows login page
```

---

## Next Steps

1. **Run Tests**
   ```bash
   cd backend
   node test-authorization.js
   ```

2. **Check Authorization Works**
   - Login as different roles
   - Try allowed actions (should succeed)
   - Try forbidden actions (should fail with 403)

3. **Update Frontend** (Optional)
   - Hide buttons for non-allowed actions
   - Show warnings before forbidden requests
   - Redirect to login on 401 errors

4. **Read Full Guide**
   - See `RBAC_AUTHORIZATION_GUIDE.md` for detailed information

---

## Key Points to Remember

✅ **Three Layers of Protection**
1. Authentication (Are you logged in?)
2. Role Authorization (Do you have the right role?)
3. Resource Ownership (Is this your resource?)

✅ **Three Roles**
- ADMIN: Full access
- FACULTY: Can approve/verify
- STUDENT: Can create/upload own

✅ **Common HTTP Codes**
- 401 = Login needed
- 403 = You don't have permission
- 200/201 = Success

✅ **Defense in Depth**
Multiple layers of checking so if one fails, others still protect

---

## Status

✅ Authorization system: **Fully Implemented**
✅ All endpoints protected: **Yes**
✅ Test suite ready: **Yes**
✅ Documentation complete: **Yes**

**Next:** Run tests to validate everything works!
