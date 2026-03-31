# Forgot Password Feature - Quick Testing Guide

## Prerequisites

1. **Backend must be running:**
   ```bash
   cd backend
   npm install  # Install nodemailer if not already installed
   node server.js
   ```

2. **Frontend must be accessible:**
   - At `http://localhost:3000` (or your configured frontend port)

3. **Database must be initialized:**
   - Run `init-db.sh` or `init-db.bat` to ensure schema is updated with password reset columns

## Step-by-Step Testing

### Test 1: Request Password Reset via Email Form

**Steps:**
1. Open browser and go to `http://localhost:3000/login.html`
2. Click the **"Forgot Password?"** link below the Sign In button
3. You should see the Forgot Password page
4. Enter a registered user's email (e.g., `test@example.com`)
5. Click **"Send Reset Link"**

**Expected Results:**
- ✅ Page shows "Check your email" success message
- ✅ In development mode: Reset link displayed in the success message
- ✅ Link format: `http://localhost:3000/reset-password.html?token=xxxxx`

**What happens in backend:**
- Generates random 32-byte reset token
- Stores token in `users.password_reset_token`
- Sets expiration to 1 hour from now
- Attempts to send email (Ethereal test email in dev mode)

---

### Test 2: Reset Password with Valid Token

**Steps:**
1. Copy the reset link from Test 1 success message
2. Paste it in a new browser tab or click it
3. You should see the Reset Password page
4. Enter new password: `newPassword123`
5. Confirm password: `newPassword123`
6. Click **"Reset Password"**

**Expected Results:**
- ✅ Page shows "Password Reset Successful" message
- ✅ Can see "Go to Login" button
- ✅ Button redirects to login page

**What happens in backend:**
- Validates token against database
- Verifies token hasn't expired
- Hashes new password with bcrypt
- Updates user record
- Clears reset token from database
- Returns success response

---

### Test 3: Login with New Password

**Steps:**
1. Click "Go to Login" or navigate to `http://localhost:3000/login.html`
2. Enter the email used in Test 1
3. Enter password: `newPassword123` (new password from Test 2)
4. Select role (Student/Faculty)
5. Click **"Sign In"**

**Expected Results:**
- ✅ Login successful
- ✅ Redirects to dashboard
- ✅ User is logged in with token

---

### Test 4: Invalid Token Handling

**Steps:**
1. Manually navigate to: `http://localhost:3000/reset-password.html?token=invalid123`
2. You should see the reset form

**Expected Results:**
- ✅ Page shows an error section at the top
- ❌ Form shows "Invalid or Expired Link" message
- ✅ Offers to request new link

---

### Test 5: Expired Token (After 1 Hour)

**Steps:**
1. Request password reset (Test 1)
2. Wait 1 hour (or manually update database):
   ```sql
   UPDATE users SET reset_token_expires = NOW() - INTERVAL 1 HOUR WHERE email = 'test@example.com';
   ```
3. Try to use the reset link

**Expected Results:**
- ✅ Page shows "Invalid or Expired Link" message
- ✅ "Request New Link" button available

---

### Test 6: Mismatched Passwords

**Steps:**
1. Start password reset with valid token
2. Enter password: `newPassword123`
3. Confirm password: `differentPassword456`
4. Click **"Reset Password"**

**Expected Results:**
- ✅ Error message: "Passwords do not match"
- ❌ Form does not submit
- Form remains for retry

---

### Test 7: Password Too Short

**Steps:**
1. Start password reset with valid token
2. Enter password: `pass` (only 4 characters)
3. Confirm password: `pass`
4. Click **"Reset Password"**

**Expected Results:**
- ✅ Error message: "Password must be at least 6 characters"
- Form remains for retry

---

### Test 8: Non-existent Email

**Steps:**
1. Go to forgot password page
2. Enter email: `nonexistent@example.com`
3. Click **"Send Reset Link"**

**Expected Results:**
- ✅ Shows same success message (security feature)
- ✅ No error revealed about email existence
- ✅ In backend logs, shows "non-existent email" message

---

### Test 9: Multiple Reset Requests

**Steps:**
1. Request password reset for same email
2. Within seconds, request again
3. Use the LATEST link (token should be different)

**Expected Results:**
- ✅ Both requests succeed
- ✅ Only the latest token is valid
- ✅ Old token becomes invalid

---

### Test 10: Dark Mode Support

**Steps:**
1. Open forgot-password.html
2. Check if dark mode toggle works (top-right)
3. Open reset-password.html
4. Check dark mode styling

**Expected Results:**
- ✅ Both pages support dark/light mode
- ✅ Forms are readable in both modes
- ✅ Colors maintain good contrast

---

## API Testing (Using cURL or Postman)

### Request Password Reset
```bash
curl -X POST http://localhost:3001/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "status": 200,
  "message": "If an account exists with that email, you will receive a password reset link shortly.",
  "isDevelopment": true,
  "emailMessage": "http://localhost:3000/reset-password.html?token=abc123..."
}
```

### Reset Password
```bash
curl -X POST http://localhost:3001/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "your-token-here",
    "newPassword": "newPassword123",
    "confirmPassword": "newPassword123"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "status": 200,
  "message": "Password reset successfully. You can now login with your new password.",
  "user": {
    "id": "user-xxx",
    "name": "User Name",
    "email": "test@example.com",
    "role": "student"
  }
}
```

---

## Database Verification

### Check Password Reset Token
```sql
SELECT id, email, password_reset_token, reset_token_expires 
FROM users 
WHERE email = 'test@example.com';
```

### Expected Output After Reset Request:
- `password_reset_token`: Contains the random token (32-byte hex string)
- `reset_token_expires`: Shows datetime 1 hour in future

### Expected Output After Password Reset:
- `password_reset_token`: NULL
- `reset_token_expires`: NULL

---

## Debugging

### Enable Backend Logs
The backend logs important password reset events:

```
Password reset requested for: test@example.com
[DB] Setting password reset token for: test@example.com
Sending password reset email to: test@example.com
Preview URL: https://ethereal.email/message/...
[DB] Resetting password with token: abc123...
```

### Check Node Version
```bash
node --version  # Should be v12 or higher
```

### Verify Dependencies
```bash
cd backend
npm list nodemailer  # Should show nodemailer version
```

### Clear Cache (if needed)
```bash
# Frontend cache
localStorage.clear()

# Restart backend
node server.js
```

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Reset link not appearing" | Check if in development mode, reset link should show in success message |
| "Email not sent" | In dev: check console output. In prod: verify EMAIL_USER/PASSWORD environment vars |
| "Token rejected immediately" | Check database connection. Ensure password_reset_token column exists |
| "Redirect not working" | Verify frontend files are at correct paths |
| "CORS errors" | Check backend CORS configuration |
| "404 on forgot-password.html" | File must be in `frontend/` directory |

---

## Success Checklist

- [ ] "Forgot Password?" link visible on login page
- [ ] Forgot password form loads successfully
- [ ] Reset link generated and displayed (dev mode)
- [ ] Reset password form loads with valid token
- [ ] Password reset successful message shows
- [ ] Login works with new password
- [ ] Expired token shows error message
- [ ] Password validation works (6+ chars)
- [ ] Mismatched passwords show error
- [ ] Dark mode works on both pages

---

## Feature Ready! 🎉

Once all tests pass, your forgot password feature is production-ready!
