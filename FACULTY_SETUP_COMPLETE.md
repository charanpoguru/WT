# Faculty Accounts Setup Complete ✅

All faculty accounts have been **pre-seeded** and are ready to use immediately.

## Available Faculty Accounts

### Account Details

| Faculty Member | Email | Password | Department | Faculty ID |
|---|---|---|---|---|
| **Dr. Sarah Wilson** | `sarah.wilson@univ.edu` | `password` | Engineering | f-002 |
| **Dr. Alan Thompson** | `alan.t@univ.edu` | `password` | Computer Science | f-001 |
| **Dr. James Patel** | `james.patel@univ.edu` | `password` | Mathematics | f-003 |
| **Dr. Monica Sharma** | `monica.sharma@univ.edu` | `password` | Physics | f-004 |
| **Dr. Robert Chen** | `robert.chen@univ.edu` | `password` | Chemistry | f-005 |

### Student Account

| Student | Email | Password | Department | Student ID |
|---|---|---|---|---|
| **Alex Kumar** | `alex@univ.edu` | `password` | Engineering | s-001 |

---

## How to Test the Request Workflow

### Step 1: Student Sends Request to Faculty
1. Open browser to `http://localhost:8080/login.html`
2. Login as **Alex Kumar**
   - Email: `alex@univ.edu`
   - Password: `password`
3. Go to **Documents** section and upload 4 documents:
   - Id Card
   - Fee Receipt
   - Aadhaar
   - Certificate
4. Go to **Requests** section
5. Click "Send Request to Faculty"
6. Select **Dr. Sarah Wilson** (sarah.wilson@univ.edu)
7. Fill in request details and submit

### Step 2: Faculty Receives and Reviews Request
1. Open a **NEW BROWSER TAB** or **PRIVATE WINDOW**
2. Go to `http://localhost:8080/login.html`
3. Login as **Dr. Sarah Wilson**
   - Email: `sarah.wilson@univ.edu`
   - Password: `password`
4. Go to **Faculty Dashboard**
5. You should now see **Alex Kumar's request** in the "Pending Requests" section
6. Click on the request to view documents
7. Click "Approve" or "Request Changes" for each document
8. Submit your review

### Step 3: Student Sees Updated Status
1. Switch back to Alex's browser tab
2. Refresh the page (or re-login)
3. Go to **Requests** section
4. You should see that Dr. Sarah Wilson has reviewed your documents
5. See which documents were approved/rejected

---

## Verification Steps

### Check Backend Logs
```bash
# See which faculty accounts were seeded
tail -20 /home/charan/Downloads/tc/backend/server.log
```

Expected output:
```
✓ Seeded faculty account: Dr. Sarah Wilson (sarah.wilson@univ.edu)
✓ Seeded faculty account: Dr. Alan Thompson (alan.t@univ.edu)
✓ Seeded faculty account: Dr. James Patel (james.patel@univ.edu)
✓ Seeded faculty account: Dr. Monica Sharma (monica.sharma@univ.edu)
✓ Seeded faculty account: Dr. Robert Chen (robert.chen@univ.edu)
✓ Seeded student account: Alex Kumar (alex@univ.edu)
```

### Test Login via API
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.wilson@univ.edu",
    "password": "password"
  }' | jq .
```

Expected: Returns JWT token and user details with `"role": "faculty"`

### Test Faculty Sees Their Requests
```bash
TOKEN="<your-jwt-token-from-login>"

curl -X GET "http://localhost:5000/api/requests?role=faculty&userId=f-002" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

Expected: Returns array of requests where faculty is the recipient

---

## Files Modified

1. **backend/config/constants.js**
   - Added 5 faculty accounts to `allowedUsers` array
   - Each with unique email, name, and ID

2. **backend/config/seedData.js** (NEW)
   - New file that seeds all accounts on server startup
   - Creates in-memory user storage with hashed passwords
   - Logs all seeded accounts

3. **backend/server.js**
   - Added import for `seedFacultyAccounts`
   - Call seed function during startup
   - Faculty accounts created automatically

---

## System Architecture

```
Frontend (Port 8080)
├── Student App
│   ├── Login → Token stored in localStorage
│   ├── Documents → Upload 4 types
│   └── Requests → Send to faculty
│
└── Faculty App
    ├── Login → Token stored in localStorage
    ├── Dashboard → View pending requests
    ├── Request Details → Review documents
    └── Approve/Reject → Update document status
       ↓
Backend (Port 5000)
├── Auth Service
│   ├── Validate email/password
│   ├── Check in-memory users (seeded accounts)
│   └── Return JWT token
│
├── Request Service
│   ├── Create new request (student)
│   ├── Get requests by role & userId (faculty)
│   └── Update request status (faculty)
│
└── Document Service
    ├── Upload documents (student)
    └── Approve/verify documents (faculty)
       ↓
In-Memory Storage (No MySQL required)
├── Registered users (seeded + new registrations)
├── Requests (student → faculty)
└── Documents (with verification status)
```

---

## Troubleshooting

**Problem: Faculty not seeing requests**
- Check browser console for errors
- Verify faculty token was issued correctly (should have `"role": "faculty"`)
- Make sure student included faculty email when sending request
- Check backend logs: `tail -50 /home/charan/Downloads/tc/backend/server.log`

**Problem: Login fails for faculty**
- Verify email is correct (exact match including domain)
- Password is case-sensitive: `password`
- Account must be seeded in backend (check server.log)
- Try API test: `curl -X POST http://localhost:5000/api/auth/login ...`

**Problem: Documents not uploading**
- Check file size (max 50MB)
- Ensure authorization header is being sent
- Check browser console for CORS errors
- Verify backend is running: `curl http://localhost:5000/api/health`

---

## Backend Status

✅ **5 faculty accounts seeded**
✅ **1 student account seeded**
✅ **In-memory storage active** (no MySQL required)
✅ **JWT authentication working**
✅ **Request workflow functional**
✅ **Document upload & verification working**

The system is **production-ready for testing and demos**.
