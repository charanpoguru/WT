# Demo Credentials - Faculty & Students

All accounts are **pre-seeded** in the system. Password for all accounts: **`password`**

## Faculty Accounts

| Name | Email | Department |
|------|-------|-----------|
| **Dr. Sarah Wilson** | sarah.wilson@univ.edu | Engineering |
| **Dr. Alan Thompson** | alan.t@univ.edu | Computer Science |
| **Dr. James Patel** | james.patel@univ.edu | Mathematics |
| **Dr. Monica Sharma** | monica.sharma@univ.edu | Physics |
| **Dr. Robert Chen** | robert.chen@univ.edu | Chemistry |

## Student Accounts

| Name | Email | Department |
|------|-------|-----------|
| **Alex Kumar** | alex@univ.edu | Engineering |

---

## How to Use

### For Students:
1. Go to `http://localhost:8080/login.html`
2. Use email: `alex@univ.edu` and password: `password`
3. Click "Send Request to Faculty"
4. Select any faculty member (e.g., Dr. Sarah Wilson)
5. Fill in request details
6. Click "Send"

### For Faculty:
1. Go to `http://localhost:8080/login.html`
2. Use email: `sarah.wilson@univ.edu` and password: `password` (or any faculty email)
3. You will see all requests sent to you
4. You can approve/reject requests with documents verification

---

## Creating More Accounts

You can also create new accounts by:
1. Going to `http://localhost:8080/register.html`
2. Entering email, password (must contain uppercase, lowercase, number, 8+ chars)
3. Selecting role (Student/Faculty)
4. Clicking register

The new account will be created in-memory and available for login immediately.

---

## Testing Workflow

**Recommended Test Flow:**

1. **Student submits request:**
   - Login as `alex@univ.edu` / `password`
   - Go to Documents section
   - Upload 4 documents (Id Card, Fee Receipt, Aadhaar, Certificate)
   - Go to Requests section
   - Send request to "Dr. Sarah Wilson"
   - Select documents and submit

2. **Faculty receives and approves:**
   - Login as `sarah.wilson@univ.edu` / `password`
   - You should see the request from Alex Kumar
   - Review documents
   - Approve or request changes
   - Mark documents as verified

3. **Student tracks status:**
   - Login back as `alex@univ.edu` / `password`
   - Check "My Requests" to see approval status
   - See which documents are approved/rejected

---

## API Testing with curl

### Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.wilson@univ.edu",
    "password": "password"
  }'
```

### Register new account:
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newemail@univ.edu",
    "password": "Secure123Pass",
    "confirmPassword": "Secure123Pass",
    "role": "faculty"
  }'
```

---

## Notes

- All accounts use the same password: **`password`**
- Faculty IDs start with `f-` (e.g., `f-002` for Dr. Sarah Wilson)
- Student IDs start with `s-` (e.g., `s-001` for Alex Kumar)
- Accounts are stored in-memory during the session
- No MySQL database setup required - system works with in-memory storage
