# Forgot Password Feature Implementation

## Overview
A complete **forgot password** feature has been implemented that allows users to securely reset their passwords via email. The feature works like a real password reset system with secure token-based verification.

## Architecture

### Backend Components

#### 1. **Database Schema Updates** (`backend/database/schema.sql`)
- Added `password_reset_token` (VARCHAR): Stores the reset token
- Added `reset_token_expires` (DATETIME): Token expiration timestamp
- Added index on `password_reset_token` for quick lookups

#### 2. **Email Service** (`backend/services/emailService.js`)
- Uses **Nodemailer** for sending emails
- Supports both production (Gmail SMTP) and development (Ethereal test emails)
- Generates professional HTML emails with reset links
- For development: Displays reset links in console and response
- Token is valid for 1 hour

#### 3. **Authentication Service** (`backend/services/authService.js`)
New functions:
- `requestPasswordReset(email)`: Generates a secure reset token and sends email
- `resetUserPassword(token, newPassword, confirmPassword)`: Validates token and updates password

#### 4. **User Model** (`backend/models/users.js`)
New database functions:
- `setPasswordResetToken(email, token, expiresIn)`: Stores reset token in database
- `getUserByResetToken(token)`: Retrieves user by valid reset token
- `resetPassword(token, newPasswordHash)`: Updates password and clears token

#### 5. **API Routes** (`backend/routes/auth.js`)
New endpoints:
- `POST /api/auth/forgot-password`: Request password reset
- `POST /api/auth/reset-password`: Complete password reset

#### 6. **Controllers** (`backend/controllers/authController.js`)
New handlers:
- `forgotPassword()`: Handles forgot password requests
- `resetPassword()`: Handles password reset with token

### Frontend Components

#### 1. **Forgot Password Page** (`frontend/forgot-password.html`)
- Professional form for entering email address
- Displays success message when email is sent
- Shows development mode reset link (for testing without email server)
- Links back to login page
- Dark mode support
- Responsive design

#### 2. **Reset Password Page** (`frontend/reset-password.html`)
- Extracts token from URL query parameter
- Validates token and shows error if expired/invalid
- Form for entering new password and confirmation
- Password visibility toggle
- Shows success message with redirect to login
- Dark mode support
- Responsive design

#### 3. **Login Page Update** (`frontend/login-app.js`)
- Added "Forgot Password?" link below sign-in button
- Links to forgot-password.html

## How to Use

### For Users:

1. **Request Password Reset**
   - Click "Forgot Password?" on the login page
   - Enter your email address
   - Click "Send Reset Link"
   - Check your email for reset link (valid for 1 hour)

2. **Reset Password**
   - Click the link in the email
   - Enter your new password (minimum 6 characters)
   - Confirm password
   - Click "Reset Password"
   - Login with your new password

### For Development:

**Without Email Server (Development Mode):**
1. In `forgot-password.html`, the reset link appears in the success message
2. Copy the reset link and open it in your browser
3. Complete the password reset

**With Email Server (Production):**
1. Set environment variables:
   ```bash
   export EMAIL_USER=your-email@gmail.com
   export EMAIL_PASSWORD=your-app-password
   export NODE_ENV=production
   ```
2. The system will use your configured email service

## Security Features

✅ **Secure Token Generation**: Random 32-byte hex tokens  
✅ **Token Expiration**: Tokens valid for 1 hour only  
✅ **Password Hashing**: New passwords hashed with bcrypt  
✅ **Token Validation**: Validates token before allowing reset  
✅ **One-time Use**: Token cleared after successful reset  
✅ **Email Verification**: Only users with registered emails can reset  
✅ **HTTPS Ready**: Works with HTTPS in production  

## API Response Examples

### Request Password Reset
```json
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "student@example.com"
}

// Success Response (200)
{
  "success": true,
  "status": 200,
  "message": "If an account exists with that email, you will receive a password reset link shortly.",
  "isDevelopment": true,
  "emailMessage": "http://localhost:3000/reset-password.html?token=abc123..."
}
```

### Reset Password
```json
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "abc123...",
  "newPassword": "newPassword123",
  "confirmPassword": "newPassword123"
}

// Success Response (200)
{
  "success": true,
  "status": 200,
  "message": "Password reset successfully. You can now login with your new password.",
  "user": {
    "id": "user-xyz",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

## Database Queries

Reset tokens are stored temporarily:
```sql
-- Check reset token status
SELECT id, email, password_reset_token, reset_token_expires 
FROM users 
WHERE password_reset_token = 'token-hash' 
AND reset_token_expires > NOW();

-- Clear token after reset (automatic)
UPDATE users 
SET password_reset_token = NULL, reset_token_expires = NULL 
WHERE id = 'user-id';
```

## Error Handling

The system handles:
- ❌ Missing email address
- ❌ Non-existent user email (security: doesn't reveal)
- ❌ Invalid reset token
- ❌ Expired reset token (after 1 hour)
- ❌ Password validation (minimum 6 characters)
- ❌ Password mismatch
- ❌ Email sending failures (graceful fallback)

## Files Modified/Created

✅ `backend/database/schema.sql` - Added columns  
✅ `backend/services/emailService.js` - Created  
✅ `backend/services/authService.js` - Added functions  
✅ `backend/models/users.js` - Added database functions  
✅ `backend/controllers/authController.js` - Added handlers  
✅ `backend/routes/auth.js` - Added endpoints  
✅ `backend/package.json` - Added nodemailer  
✅ `frontend/forgot-password.html` - Created  
✅ `frontend/reset-password.html` - Created  
✅ `frontend/login-app.js` - Added link  

## Testing the Feature

### Manual Testing Flow:
1. Start the backend server
2. Go to `http://localhost:3000/login.html`
3. Click "Forgot Password?"
4. Enter any registered user's email
5. Copy the reset link from the success message (development mode)
6. Click the link or paste in browser
7. Enter new password
8. Submit and see success message
9. Login with new password

### Test Accounts:
- Email: `test@example.com` (if exists in database)
- Email: `student@example.com` (if exists in database)

## Production Deployment

For production deployment:

1. **Install Nodemailer** (if not already):
   ```bash
   cd backend
   npm install
   ```

2. **Set email credentials** as environment variables:
   ```bash
   export EMAIL_USER=your-email@gmail.com
   export EMAIL_PASSWORD=your-app-specific-password
   export NODE_ENV=production
   ```

3. **Update email domain** in `emailService.js`:
   - Change `http://localhost:3000` to your actual domain

4. **Use HTTPS** for security

5. **Database migration** (run this SQL):
   ```sql
   ALTER TABLE users ADD COLUMN password_reset_token VARCHAR(255) NULL;
   ALTER TABLE users ADD COLUMN reset_token_expires DATETIME NULL;
   CREATE INDEX idx_reset_token ON users(password_reset_token);
   ```

## Support & Troubleshooting

### Issue: Email not sending
- Check if `NODE_ENV` is set correctly
- Verify `EMAIL_USER` and `EMAIL_PASSWORD` environment variables
- In development, reset link appears in console and response

### Issue: Token expired
- Tokens are valid for 1 hour
- User must request a new reset link

### Issue: Password not changing
- Check password meets minimum 6 characters
- Verify passwords match
- Check database connection

## Future Enhancements

Possible improvements:
- [ ] SMS-based password reset
- [ ] Security questions for additional verification
- [ ] Password reset history/audit log
- [ ] Rate limiting on reset requests
- [ ] Two-factor authentication integration
- [ ] Resend reset link functionality
