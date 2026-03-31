# Forgot Password Feature - Quick Start

## ⚡ 5-Minute Setup

### Step 1: Install Dependency
```bash
cd backend
npm install
```

### Step 2: Update Database
```bash
# Linux/Mac:
./init-db.sh

# OR Windows:
init-db.bat

# OR manually run:
mysql -u root -p campus_tc < database/schema.sql
```

### Step 3: Start Backend
```bash
cd backend
node server.js
# You should see: "Server running on port 3001"
```

### Step 4: Open Frontend
Open in your browser:
```
http://localhost:3000/login.html
```

### Step 5: Test It!
1. Click **"Forgot Password?"** link
2. Enter an email: `test@example.com`
3. Click **"Send Reset Link"**
4. Copy the reset link that appears
5. Paste in browser or click it
6. Enter new password: `newPassword123`
7. Click **"Reset Password"**
8. Click **"Go to Login"**
9. Login with new password!

---

## 📁 Files You Need to Know

| File | Purpose |
|------|---------|
| `backend/services/emailService.js` | Sends reset emails |
| `frontend/forgot-password.html` | Email entry form |
| `frontend/reset-password.html` | Password reset form |
| `backend/database/schema.sql` | Database setup |
| `FORGOT_PASSWORD_TESTING.md` | Full testing guide |

---

## 🚀 What Was Added

### Backend
- ✅ Email sending service
- ✅ Password reset endpoints
- ✅ Token validation
- ✅ Database functions

### Frontend
- ✅ Forgot password page
- ✅ Reset password page
- ✅ Login page link

### Security
- ✅ Token generation & validation
- ✅ Password hashing
- ✅ 1-hour token expiration
- ✅ Email verification

---

## ⚠️ Important

**Database columns added:**
- `password_reset_token` - Stores reset token
- `reset_token_expires` - Token expiration time

Run `init-db.sh` or `init-db.bat` to apply these changes!

---

## 🧪 Testing Without Email

In **development mode** (default):
- Reset link appears in the success message
- No email server needed
- Perfect for testing locally

In **production mode**:
- Emails sent via Gmail/SMTP
- Set `EMAIL_USER` and `EMAIL_PASSWORD` env vars
- Set `NODE_ENV=production`

---

## 📖 Full Documentation

- See **FORGOT_PASSWORD_IMPLEMENTATION.md** for technical details
- See **FORGOT_PASSWORD_TESTING.md** for complete test cases
- See **FORGOT_PASSWORD_SUMMARY.md** for complete overview

---

## ✅ Checklist

- [ ] Installed dependencies (`npm install`)
- [ ] Updated database (`init-db.sh` or `.bat`)
- [ ] Backend running (`node server.js`)
- [ ] Frontend accessible (`http://localhost:3000`)
- [ ] "Forgot Password?" link visible on login
- [ ] Can request password reset
- [ ] Can reset password with link
- [ ] Can login with new password

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Link not showing | Make sure you're in development mode (default) |
| Database error | Run `init-db.sh` to update schema |
| Reset link broken | Check backend is running on port 3001 |
| Page not loading | Check frontend is on `http://localhost:3000` |

---

## 🎉 You're Done!

Your forgot password feature is now **fully functional**!

Users can:
1. Request password reset
2. Get reset link via email (or console in dev)
3. Reset their password securely
4. Login with new password

---

## 📞 Need Help?

Check the comprehensive testing guide:
```
FORGOT_PASSWORD_TESTING.md
```

It includes:
- 10 detailed test cases
- API testing with cURL
- Common issues & solutions
- Database verification queries

**Happy testing! 🚀**
