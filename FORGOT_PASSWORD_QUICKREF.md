# Forgot Password Feature - Quick Reference

## User Flow

### For Users Requesting Reset
```
Login Page
    ↓
Click "Forgot Password?" link
    ↓
/forgot-password.html
    ↓
Enter email → Click "Send Reset Link"
    ↓
Success message (check email)
    ↓
Open email → Click reset link
    ↓
/reset-password.html?token=...
```

### For Users Resetting Password
```
Reset Link from Email
    ↓
/reset-password.html
    ↓
Enter new password → Confirm password
    ↓
Click "Reset Password"
    ↓
Success message
    ↓
Click "Go to Login"
    ↓
Login with new password
```

## API Endpoints

### Forgot Password Request
```bash
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

Response:
```json
{
  "success": true,
  "message": "If an account exists with that email, you will receive a password reset link shortly."
}
```

### Reset Password
```bash
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "abc123...",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

Response:
```json
{
  "success": true,
  "message": "Password reset successfully. You can now login with your new password."
}
```

## Files Involved

| File | Purpose |
|------|---------|
| `frontend/login-app.js` | Login page with forgot password links |
| `frontend/forgot-password.html` | Form to request password reset |
| `frontend/reset-password.html` | Form to set new password |
| `backend/routes/auth.js` | Route definitions |
| `backend/controllers/authController.js` | Route handlers |
| `backend/services/authService.js` | Business logic |
| `backend/services/emailService.js` | Email sending |
| `backend/models/users.js` | Database operations |
| `backend/database/schema.sql` | Database schema |

## Testing

### Manual Test
1. Go to `http://localhost:3000/login.html`
2. Click "Forgot Password?"
3. Enter your email
4. Copy reset link from dev console
5. Navigate to reset link
6. Enter new password
7. Login with new password

### Automated Test
```bash
cd /home/charan/Downloads/tc/backend
node test-forgot-password.js
```

## Security Checklist

- [x] Email privacy - no enumeration attacks
- [x] Token expires after 1 hour
- [x] Token stored in database with expiry
- [x] Passwords hashed with bcrypt (10 rounds)
- [x] Password must be 6+ characters
- [x] Password must be confirmed
- [x] Token cleared after reset
- [x] Invalid/expired token rejected
- [x] Error messages don't reveal details

## Configuration

### Change Token Expiry
File: `backend/services/authService.js` (line ~286)
```javascript
// Change 3600000 (1 hour) to desired milliseconds
const updatedUser = await setPasswordResetToken(trimmedEmail, resetToken, 3600000);
```

### Change Email Service
File: `backend/services/emailService.js` (line ~7)
```javascript
// Set environment variables for production
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=production
```

## Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid or Expired Link" | Token invalid or expired | Request new reset link |
| "Passwords do not match" | Password fields don't match | Re-enter and confirm password |
| "Password must be at least 6 characters" | Password too short | Use longer password |
| "Server error" | Database/email service issue | Check logs, verify DB connection |
| Email not received | Email service not configured | Check EMAIL_USER/PASSWORD env vars |

## Development Mode Features

In development:
- Reset link shown in response for testing
- Ethereal test email account auto-created
- Email preview URL provided in logs
- No actual emails sent (unless configured)

## Features

✅ Secure token generation (crypto.randomBytes)
✅ 1-hour token expiry
✅ Bcrypt password hashing
✅ Email privacy protection
✅ Rate limiting ready
✅ Clean error handling
✅ Responsive design
✅ Dark mode support
✅ Development mode testing
✅ Production email integration

## Quick Links

- **Frontend Files**: `/frontend/forgot-password.html`, `/frontend/reset-password.html`
- **Backend Logic**: `/backend/services/authService.js`
- **Email Service**: `/backend/services/emailService.js`
- **Database**: `/backend/database/schema.sql`
- **Full Documentation**: `/FORGOT_PASSWORD_IMPLEMENTATION_GUIDE.md`
- **Test Suite**: `/backend/test-forgot-password.js`
