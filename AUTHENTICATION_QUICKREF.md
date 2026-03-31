# Authentication Quick Reference Card

## 🚀 Start Backend
```bash
cd backend
npm install bcrypt jsonwebtoken  # First time only
npm start                        # Starts on :5000
```

---

## 🔐 Login Request
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@campus.edu","password":"admin123"}'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "admin-001",
    "name": "Admin User",
    "email": "admin@campus.edu",
    "role": "admin"
  }
}
```

---

## 📝 Signup Request
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"student@univ.edu",
    "password":"MyPass123",
    "confirmPassword":"MyPass123",
    "name":"John Doe",
    "role":"student"
  }'
```

---

## 🔑 Using Token (Protected Route)
```bash
# Get token from login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Use in request
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# Works with any protected endpoint
curl -X GET http://localhost:5000/api/students \
  -H "Authorization: Bearer $TOKEN"
```

---

## ✅ Test All Features
```bash
cd backend
node test-auth.js
```

Expected: 8 passing tests ✅

---

## 📂 Key Files

| File | Purpose |
|------|---------|
| `backend/utils/jwt.js` | Token generation/verification |
| `backend/middleware/authMiddleware.js` | Route protection |
| `backend/services/authService.js` | Login/signup logic |
| `backend/test-auth.js` | Test suite |
| `frontend/login-app-enhanced.js` | Frontend implementation |

---

## 🔌 Protected Endpoints

```
✅ All require: Authorization: Bearer <token>

GET  /api/auth/me             → Get current user
GET  /api/students            → List students
GET  /api/faculty             → List faculty
POST /api/documents           → Upload document
GET  /api/documents           → List documents
POST /api/requests            → Create request
GET  /api/requests            → List requests
```

---

## 🚫 Public Endpoints

```
❌ No token required

POST /api/auth/login          → Login
POST /api/auth/signup         → Register
POST /api/auth/logout         → Logout
GET  /api/health              → Health check
```

---

## 💾 Frontend Integration

```javascript
// Store token
localStorage.setItem("authToken", token);

// Use in requests
fetch("/api/students", {
  headers: { "Authorization": `Bearer ${token}` }
});

// Logout
localStorage.removeItem("authToken");
```

---

## 🧪 Demo Credentials
```
Email: admin@campus.edu
Password: admin123

Email: faculty@univ.edu
Password: faculty123
```

---

## ⚙️ Configuration

Create `.env` in backend/:
```
JWT_SECRET=your-secret-key
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=campus_tc
```

---

## 🆘 Common Errors

| Error | Fix |
|-------|-----|
| "Cannot find module 'bcrypt'" | `npm install bcrypt jsonwebtoken` |
| "401 Unauthorized" | Add `Authorization: Bearer <token>` header |
| "Token has expired" | Login again to get new token |
| "Invalid token" | Token may be corrupted or wrong |

---

## 📊 Token Structure

```
Header:   {"alg":"HS256","typ":"JWT"}
Payload:  {"id":"user-001","email":"...","role":"student","name":"..."}
Signature: HMAC-SHA256(header.payload, JWT_SECRET)
```

**Expiry:** 24 hours from creation

---

## 🔒 Password Hashing

```
User Password:     "MyPassword123"
         ↓ (bcrypt, 10 rounds)
Stored Hash:       "$2b$10$...96 character hash..."
         ↓ (on login)
bcrypt.compare() → true/false
```

---

## 📋 API Response Codes

```
200 ✅ Success
201 ✅ Created (signup)
400 ❌ Bad request (validation error)
401 ❌ Unauthorized (no/invalid token)
403 ❌ Forbidden (insufficient role)
500 ❌ Server error
```

---

## 🎯 Typical Workflow

```
1. User fills login form
2. POST /api/auth/login
3. Backend: bcrypt.compare(password, hash) → true
4. Backend: jwt.sign(user) → token
5. Frontend: localStorage.setItem("authToken", token)
6. User makes API call
7. Frontend: adds "Authorization: Bearer <token>"
8. Backend: authMiddleware → jwt.verify(token)
9. Request proceeds with req.user populated
10. User data returned from database
```

---

## 🚀 Production Checklist

- [ ] Use strong JWT_SECRET (64+ chars)
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Implement rate limiting
- [ ] Add password reset flow
- [ ] Configure CORS for frontend domain
- [ ] Monitor JWT token usage
- [ ] Set secure cookie flags
- [ ] Regular security audits
- [ ] Backup production secrets

---

## 📚 Full Documentation

- **AUTHENTICATION_GUIDE.md** - 500+ line detailed reference
- **AUTHENTICATION_IMPLEMENTATION.md** - Implementation summary
- **AUTHENTICATION_CHECKLIST.md** - Complete checklist

---

## 🆘 Need Help?

1. Check error message → AUTHENTICATION_GUIDE.md
2. Run tests → `node test-auth.js`
3. Check logs → npm output in terminal
4. Verify .env → Check configuration section
5. Check token → Decode at jwt.io

---

**Version:** 1.0  
**Status:** Production Ready ✅  
**Last Updated:** March 24, 2026
