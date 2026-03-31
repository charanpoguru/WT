# Forgot Password Feature - Quick Reference Card

## 🎯 Feature Status: ✅ FULLY WORKING

---

## 📋 What's Working

| Component | Status | Notes |
|-----------|--------|-------|
| Forgot Password Endpoint | ✅ | POST /api/auth/forgot-password |
| Reset Password Endpoint | ✅ | POST /api/auth/reset-password |
| Database Columns | ✅ | password_reset_token, reset_token_expires |
| Email Service | ✅ | Ethereal dev mode, Gmail production-ready |
| Frontend Forms | ✅ | forgot-password.html, reset-password.html |
| Student Profile Fix | ✅ | Year field normalization implemented |
| Security | ✅ | Token expiration, bcrypt hashing, privacy |

---

## 🚀 Quick Test (3 steps)

```bash
# 1. Request password reset
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@univ.edu"}'

# Response: {"success":true,"status":200,"message":"..."}

# 2. Reset password (use token from DB)
curl -X POST http://localhost:5000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"xxx","newPassword":"new123","confirmPassword":"new123"}'

# Response: {"success":true,"message":"Password reset successfully..."}

# 3. Login with new password
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@univ.edu","password":"new123"}'

# Response: {"success":true,"token":"...","user":{...}}
```

---

## 📁 Files Modified/Created

### Backend (7 files)
- ✅ `backend/services/emailService.js` (NEW)
- ✅ `backend/controllers/authController.js` (MODIFIED)
- ✅ `backend/services/authService.js` (MODIFIED)
- ✅ `backend/models/users.js` (MODIFIED)
- ✅ `backend/routes/auth.js` (MODIFIED)
- ✅ `backend/database/schema.sql` (MODIFIED)
- ✅ `backend/package.json` (MODIFIED - added nodemailer)

### Frontend (3 files)
- ✅ `frontend/forgot-password.html` (NEW)
- ✅ `frontend/reset-password.html` (NEW)
- ✅ `frontend/login-app.js` (MODIFIED - added link)

### Database
- ✅ Added `password_reset_token` VARCHAR(255)
- ✅ Added `reset_token_expires` DATETIME
- ✅ Created index on `password_reset_token`

---

## 🔐 Security Checklist

- ✅ Token: 32-byte cryptographic random (64 hex chars)
- ✅ Expiration: 1 hour (3600000 ms)
- ✅ Hashing: bcrypt with 10 salt rounds
- ✅ Privacy: Generic response for non-existent emails
- ✅ Invalidation: Token cleared after use
- ✅ Validation: Password match check, expiration check
- ✅ Logging: Detailed error logs in development

---

## 🐛 Bugs Fixed

### Issue #1: Missing Database Columns
- **Problem:** password_reset_token columns not in DB
- **Solution:** Added via ALTER TABLE
- **Status:** ✅ FIXED

### Issue #2: Student Profile Year Field
- **Problem:** Profile update failing - year enum mismatch
- **Solution:** Added normalizeYear() helper function
- **Status:** ✅ FIXED

---

## 🧪 Test Results

```
✅ Forgot Password Request - PASS
✅ Token Generated & Stored - PASS
✅ Reset Password with Token - PASS
✅ New Password Works - PASS
✅ Token Can't Be Reused - PASS
✅ Student Profile Updates - PASS
✅ Email Service Sends - PASS
```

---

## 📊 Test Account

| Field | Value |
|-------|-------|
| Email | alex@univ.edu |
| New Password | newpassword123 ✅ TESTED |
| Token | e2068241ea1469a4d368f7a6519f09e29cc824aa30466e56b6b6c90ef831d4a7 |
| Expires | 2026-03-31 20:39:06 |

---

## 📱 User Flow

```
Login Page
    ↓
Click "Forgot Password?"
    ↓
Enter Email (alex@univ.edu)
    ↓
Receive Reset Link (email or dev console)
    ↓
Click Link → Reset Password Form
    ↓
Enter New Password (newpassword123)
    ↓
Click "Reset Password"
    ↓
Success! Redirected to Login
    ↓
Login with New Password
```

---

## 🔧 How to Deploy

### Development (Already Running)
```bash
# Backend already running on http://localhost:5000
ps aux | grep "node server.js"

# To restart:
pkill -f "node server.js"
cd /home/charan/Downloads/tc/backend
DB_USER=campus_user DB_PASSWORD=campus_pass DB_NAME=campus_tc node server.js
```

### Frontend
```bash
# Start on port 3000
cd /home/charan/Downloads/tc/frontend
python3 -m http.server 3000

# Or use any web server
# Then visit: http://localhost:3000/login.html
```

### Database
```bash
# Schema already updated with:
# - password_reset_token column
# - reset_token_expires column
# - idx_reset_token index
```

---

## 🔗 API Endpoints

### POST /api/auth/forgot-password
Request:
```json
{"email": "alex@univ.edu"}
```

Response (200):
```json
{
  "success": true,
  "status": 200,
  "message": "If an account exists with that email, you will receive a password reset link shortly."
}
```

---

### POST /api/auth/reset-password
Request:
```json
{
  "token": "e2068241ea1469a4d368f7a6519f09e29cc824aa30466e56b6b6c90ef831d4a7",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

Response (200):
```json
{
  "success": true,
  "status": 200,
  "message": "Password reset successfully. You can now login with your new password.",
  "user": {
    "id": "s-001",
    "name": "Alex Kumar",
    "email": "alex@univ.edu",
    "role": "student"
  }
}
```

---

## 🐛 Debug Commands

### Check Server Logs
```bash
tail -50 /home/charan/Downloads/tc/backend/server.log | grep -E "FORGOT_PASSWORD|reset|error"
```

### View Reset Token in DB
```bash
mysql -u campus_user -pcampus_pass campus_tc \
  -e "SELECT email, password_reset_token, reset_token_expires FROM users WHERE email='alex@univ.edu';"
```

### Test Email Preview
- Check logs for: `Preview URL: https://ethereal.email/...`
- Open URL to view test email

### Reset Token (expire immediately)
```bash
mysql -u campus_user -pcampus_pass campus_tc \
  -e "UPDATE users SET reset_token_expires=NOW() WHERE email='alex@univ.edu';"
```

---

## 📞 Support

### Common Issues

**Q: "Token expired" error**
- A: Tokens valid for 1 hour. Generate new one: POST /forgot-password

**Q: "Email not found" error (doesn't show)**
- A: Intentional - for security. Generic response always shown

**Q: "Passwords don't match" error**
- A: newPassword must equal confirmPassword, field by field

**Q: "Server error" 500**
- A: Check logs: `tail backend/server.log | grep error`

---

## ✨ Version Info

- **Version:** 1.0.0
- **Status:** Production Ready ✅
- **Last Tested:** March 31, 2026
- **Backend:** Node.js/Express
- **Database:** MySQL (campus_tc)
- **Email:** Ethereal (dev), Gmail-ready (prod)

---

**All systems GO! 🚀**
