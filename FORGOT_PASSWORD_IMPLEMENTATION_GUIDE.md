# Forgot Password Feature - Implementation Guide

## Overview

This document provides a complete guide to the Forgot Password feature implementation for the Campus TC Approval System.

## Feature Architecture

### Frontend Components

#### 1. Login Page (`login.html` / `login-app.js`)
- **Location**: `/frontend/login.html`, `/frontend/login-app.js`
- **Features**:
  - "Forgot?" link next to password field (line ~239 in login-app.js)
  - "Forgot Password?" link at bottom of form (line ~262 in login-app.js)
  - Both links navigate to `forgot-password.html`

#### 2. Forgot Password Page (`forgot-password.html`)
- **Location**: `/frontend/forgot-password.html`
- **Functionality**:
  - User enters their registered email
  - Form validates email is not empty
  - Submits request to `/api/auth/forgot-password`
  - Shows success message (privacy: same message for existing/non-existing emails)
  - Development mode: displays email content for testing

**User Flow**:
```
1. User clicks "Forgot Password?" link
2. Navigates to /forgot-password.html
3. Enters email address
4. Clicks "Send Reset Link"
5. Receives confirmation message
6. Checks email for reset link
```

#### 3. Reset Password Page (`reset-password.html`)
- **Location**: `/frontend/reset-password.html`
- **Functionality**:
  - Extracts token from URL query parameter (?token=...)
  - Validates token is present
  - Shows password form if token exists
  - Shows error if token is missing or expired
  - User enters new password and confirmation
  - Password requirements:
    - Minimum 6 characters
    - Must match confirmation password
  - Submits to `/api/auth/reset-password`
  - Shows success with redirect to login

**User Flow**:
```
1. User receives email with reset link
2. Clicks link: /reset-password.html?token=<token>
3. Token is validated on page load
4. User enters new password
5. Form validates passwords match
6. Submits reset request
7. On success: shown success message → redirected to login
8. On error: shown error message → can request new link
```

### Backend Components

#### 1. Auth Routes (`backend/routes/auth.js`)
```javascript
POST /api/auth/forgot-password    // Request password reset
POST /api/auth/reset-password     // Complete password reset
```

#### 2. Auth Controller (`backend/controllers/authController.js`)

**Method**: `forgotPassword(req, res)`
- Input: `{ email }`
- Calls: `authService.requestPasswordReset(email)`
- Returns: Success status with message
- Security: Always returns success (no email enumeration)

**Method**: `resetPassword(req, res)`
- Input: `{ token, newPassword, confirmPassword }`
- Calls: `authService.resetUserPassword(token, newPassword, confirmPassword)`
- Returns: Success status with message
- Validates: Token valid, not expired, passwords match and meet requirements

#### 3. Auth Service (`backend/services/authService.js`)

**Method**: `requestPasswordReset(email)`
```javascript
async function requestPasswordReset(email) {
  // 1. Validate email
  // 2. Check if user exists (privately - no error exposure)
  // 3. Generate secure random token (32 bytes hex)
  // 4. Store token in database with expiry (1 hour)
  // 5. Send email with reset link
  // 6. Return success message
}
```

**Method**: `resetUserPassword(token, newPassword, confirmPassword)`
```javascript
async function resetUserPassword(token, newPassword, confirmPassword) {
  // 1. Validate inputs
  // 2. Verify token is valid and not expired
  // 3. Hash new password (bcrypt, 10 rounds)
  // 4. Update user password in database
  // 5. Clear/invalidate reset token
  // 6. Return success message
}
```

#### 4. Email Service (`backend/services/emailService.js`)

**Method**: `sendPasswordResetEmail(email, resetToken, userName)`
- Generates HTML email with reset link
- Link format: `http://localhost:3000/reset-password.html?token=<token>`
- Includes security notice about not sharing the link
- Expiry information (1 hour)
- Plain text fallback for non-HTML clients
- Development mode: Ethereal test account with preview URL
- Production: Uses configured email service

**Email Template Features**:
- Professional design with gradient header
- Clear call-to-action button
- Alternative plain text link
- Security warning
- Auto-generated message from system

#### 5. User Model (`backend/models/users.js`)

**Methods**:
- `setPasswordResetToken(email, token, expiresIn)` - Store token with expiry
- `getUserByResetToken(token)` - Fetch user if token valid and not expired
- `resetPassword(token, newPasswordHash)` - Update password and clear token

### Database Schema

**Table**: `users`

```sql
CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,  -- bcrypt hash
  role ENUM('student', 'faculty', 'admin') NOT NULL,
  department VARCHAR(255),
  phone VARCHAR(20),
  status ENUM('active', 'inactive') DEFAULT 'active',
  password_reset_token VARCHAR(255) NULL,        -- NEW
  reset_token_expires DATETIME NULL,             -- NEW
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_reset_token (password_reset_token)   -- NEW
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Key Fields**:
- `password_reset_token`: Secure random token (32-byte hex string)
- `reset_token_expires`: Expiry timestamp (1 hour from generation)
- Indexed for fast lookup of valid tokens

## Security Implementation

### 1. Email Privacy
**Problem**: Attackers could enumerate valid emails
**Solution**: 
- Same success message for existing and non-existing emails
- No indication of whether email was found in system
- Legitimate users still receive reset email

**Code**:
```javascript
if (!user) {
  // For security, don't reveal whether email exists
  return { 
    success: true, 
    message: "If an account exists with that email, you will receive a password reset link shortly." 
  };
}
```

### 2. Token Security
**Features**:
- Generated using `crypto.randomBytes(32).toString('hex')` - 64 character hex string
- 1-hour expiry (3,600,000 milliseconds)
- Stored in database with exact expiry timestamp
- Cleared immediately after successful password reset
- Indexed in database for efficient lookup

**Validation**:
```sql
SELECT * FROM users 
WHERE password_reset_token = ? 
AND reset_token_expires > NOW()
```

### 3. Password Security
**Features**:
- Bcrypt hashing with 10 salt rounds
- Minimum 6 characters required
- Must be confirmed (matches confirmation field)
- Hashed both during registration and reset
- Original password never compared in plain text

**Code**:
```javascript
const saltRounds = 10;
const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
```

### 4. Rate Limiting (Recommended Addition)
Consider implementing rate limiting on:
- `/api/auth/forgot-password` - Max 3 requests per email per hour
- `/api/auth/reset-password` - Max 5 attempts per token per hour

### 5. HTTPS in Production
- All password-related endpoints should use HTTPS
- Reset links should only work over HTTPS
- Set secure HTTP-only cookies if tokens are stored in cookies

## API Endpoints

### POST /api/auth/forgot-password

**Request**:
```json
{
  "email": "user@example.com"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "status": 200,
  "message": "If an account exists with that email, you will receive a password reset link shortly.",
  "isDevelopment": false,
  "emailMessage": null
}
```

**Response (Development Mode)**:
```json
{
  "success": true,
  "status": 200,
  "message": "...",
  "isDevelopment": true,
  "emailMessage": "Reset link for testing: http://localhost:3000/reset-password.html?token=..."
}
```

### POST /api/auth/reset-password

**Request**:
```json
{
  "token": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6...",
  "newPassword": "newPassword123",
  "confirmPassword": "newPassword123"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "status": 200,
  "message": "Password reset successfully. You can now login with your new password.",
  "user": {
    "id": "user-id",
    "name": "User Name",
    "email": "user@example.com",
    "role": "student"
  }
}
```

**Response (Error)**:
```json
{
  "success": false,
  "status": 400,
  "error": "Password reset link is invalid or has expired"
}
```

**Error Cases**:
- Invalid token: "Password reset link is invalid or has expired"
- Expired token: "Password reset link is invalid or has expired"
- Password mismatch: "Passwords do not match"
- Short password: "Password must be at least 6 characters"
- Missing field: "[field] is required"

## Testing

### Manual Testing Steps

#### Test 1: Request Password Reset
1. Navigate to `http://localhost:3000/login.html`
2. Click "Forgot?" or "Forgot Password?" link
3. Enter a registered email
4. Click "Send Reset Link"
5. See success message
6. In development: Copy reset link from message

#### Test 2: Reset Password
1. From reset link: `http://localhost:3000/reset-password.html?token=...`
2. Page shows form for new password
3. Enter new password (min 6 chars)
4. Enter confirmation password
5. Click "Reset Password"
6. See success message
7. Click "Go to Login"
8. Login with new password

#### Test 3: Invalid Token
1. Navigate to `http://localhost:3000/reset-password.html?token=invalid-token`
2. See error: "Invalid or Expired Link"
3. Option to request new link

#### Test 4: Token Expiry
1. Request reset password
2. Note reset token with current time
3. Wait 1 hour (or modify database to set expired timestamp)
4. Try to use token
5. See error: "Invalid or Expired Link"

### Automated Testing

Run the test suite:
```bash
cd /home/charan/Downloads/tc/backend
node test-forgot-password.js
```

**Test Coverage**:
- User creation
- Forgot password request
- Token extraction (development mode)
- Password reset with token
- Invalid token rejection
- Non-existent email handling (security)

## Configuration

### Email Service (Development)
**File**: `backend/services/emailService.js`

**Development Mode** (Default):
- Uses Ethereal test email service
- Creates temporary test account
- Logs preview URL for email testing
- Doesn't actually send emails

**Production Mode**:
Set environment variables:
```bash
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=production
```

### Token Expiry
**File**: `backend/services/authService.js`, line ~286
```javascript
const updatedUser = await setPasswordResetToken(trimmedEmail, resetToken, 3600000);
// 3600000 milliseconds = 1 hour
```

To change expiry:
- 30 minutes: `1800000`
- 2 hours: `7200000`
- 24 hours: `86400000`

## Troubleshooting

### Issue: "Server error during password reset request"
**Solution**:
1. Check database connection
2. Verify `users` table has `password_reset_token` and `reset_token_expires` columns
3. Check backend logs: `tail -f /home/charan/Downloads/tc/backend/server.log`

### Issue: Reset link not working
**Solution**:
1. Copy link exactly from email/dev message (no line breaks)
2. Check token hasn't expired (1 hour limit)
3. Verify frontend is serving `/reset-password.html` correctly

### Issue: Email not received
**Solution** (Development):
1. Open Ethereal preview URL from console
2. Check spam/junk folder
3. In production: verify email credentials and SMTP settings

### Issue: Password change doesn't work
**Solution**:
1. Verify password meets requirements (min 6 chars)
2. Confirm both password fields match
3. Check token is still valid (not expired)
4. Check database has write permissions

## Code References

### Key Files
- Frontend: `/frontend/forgot-password.html` - Request reset
- Frontend: `/frontend/reset-password.html` - Complete reset
- Frontend: `/frontend/login-app.js` - Navigation links
- Backend: `/backend/controllers/authController.js` - Route handlers
- Backend: `/backend/services/authService.js` - Business logic
- Backend: `/backend/services/emailService.js` - Email sending
- Backend: `/backend/models/users.js` - Database operations
- Backend: `/backend/routes/auth.js` - Route definitions
- Database: `/backend/database/schema.sql` - Schema definition

### Key Functions
- `authService.requestPasswordReset(email)` - Initiate reset
- `authService.resetUserPassword(token, newPass, confirmPass)` - Complete reset
- `emailService.sendPasswordResetEmail(email, token, name)` - Send reset email
- `users.setPasswordResetToken(email, token, expiresIn)` - Store token
- `users.getUserByResetToken(token)` - Validate token
- `users.resetPassword(token, passwordHash)` - Update password

## Feature Enhancement Ideas

1. **Rate Limiting**: Limit reset requests per email to prevent abuse
2. **SMS Option**: Send reset code via SMS as alternative to email
3. **Security Questions**: Additional verification before reset
4. **Account Recovery**: Multiple recovery methods (email, phone, security questions)
5. **Password History**: Prevent reuse of recent passwords
6. **Login Notifications**: Notify user when password is changed
7. **Two-Factor Auth**: Add OTP verification to reset process
8. **Audit Logging**: Log all password reset attempts
9. **Custom Domain**: Use configured domain in reset email
10. **Multi-language**: Support email in multiple languages

## Summary

The Forgot Password feature is fully implemented with:
- ✅ Secure token generation and validation
- ✅ 1-hour token expiry
- ✅ Bcrypt password hashing
- ✅ Email privacy (no enumeration)
- ✅ Clean error handling
- ✅ Development mode email testing
- ✅ Production-ready email service integration
- ✅ Responsive frontend pages
- ✅ Comprehensive API endpoints
- ✅ Database schema with indices

All components work together to provide a secure, user-friendly password reset workflow.
