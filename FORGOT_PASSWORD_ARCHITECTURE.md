# Forgot Password Feature - Architecture Diagram

## User Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        FORGOT PASSWORD WORKFLOW                          │
└─────────────────────────────────────────────────────────────────────────┘

PHASE 1: REQUEST PASSWORD RESET
─────────────────────────────────

User on Login Page (login.html)
         │
         │ Click "Forgot Password?" link
         ↓
Forgot Password Page (forgot-password.html)
         │
         │ Enter email → Click "Send Reset Link"
         ↓
   [Frontend API Call]
         │
         ├─→ POST /api/auth/forgot-password
         │   Content: { email }
         │
Backend Processing
         │
         ├─→ authController.forgotPassword()
         │   ├─→ authService.requestPasswordReset()
         │   │   ├─→ Validate email
         │   │   ├─→ Check user exists (privately)
         │   │   ├─→ Generate token (crypto.randomBytes)
         │   │   ├─→ setPasswordResetToken() → DB update
         │   │   │   ├─→ INSERT/UPDATE password_reset_token
         │   │   │   └─→ INSERT/UPDATE reset_token_expires (now + 1 hour)
         │   │   └─→ emailService.sendPasswordResetEmail()
         │   │       ├─→ Generate reset link
         │   │       ├─→ Format HTML email
         │   │       └─→ Send via Ethereal/SMTP
         │   │
         │   └─→ Return response { success: true, message, isDevelopment }
         │
Frontend Shows Success Message
         │
         ├─→ "If an account exists..." message shown
         ├─→ [Dev mode] Reset link displayed for testing
         │
User Checks Email
         │
         └─→ Copy reset link from email


PHASE 2: RESET PASSWORD
─────────────────────────

User Clicks Email Link
         │
         ├─→ http://localhost:3000/reset-password.html?token=<token>
         │
Reset Password Page Loads
         │
         ├─→ Extract token from URL
         │
   [Frontend Validation]
         │
         ├─→ If token missing → Show error "No reset token provided"
         ├─→ If token exists → Show password form
         │
User Enters New Password
         │
         ├─→ Password field
         ├─→ Confirm password field
         ├─→ Click "Reset Password"
         │
   [Frontend Validation]
         │
         ├─→ Check password min 6 characters
         ├─→ Check passwords match
         │
   [Backend API Call]
         │
         ├─→ POST /api/auth/reset-password
         │   Content: { token, newPassword, confirmPassword }
         │
Backend Processing
         │
         ├─→ authController.resetPassword()
         │   ├─→ authService.resetUserPassword()
         │   │   ├─→ Validate token not empty
         │   │   ├─→ Validate password requirements
         │   │   ├─→ Check passwords match
         │   │   ├─→ getUserByResetToken(token)
         │   │   │   └─→ SELECT user WHERE token = ? AND expires > NOW()
         │   │   │       └─→ If no result: invalid/expired
         │   │   ├─→ Hash password (bcrypt, 10 rounds)
         │   │   ├─→ resetPassword() → DB update
         │   │   │   └─→ UPDATE users SET password = ?, token = NULL, expires = NULL
         │   │   │       WHERE token = ? AND expires > NOW()
         │   │   │
         │   │   └─→ Return { success: true, message, user }
         │   │
         │   └─→ Return response { success: true }
         │
Frontend Shows Success
         │
         ├─→ "Password Reset Successful" message
         ├─→ "You can now login with your new password"
         │
User Logs In
         │
         ├─→ Click "Go to Login"
         └─→ Login with new password → Dashboard
```

## System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                            FRONTEND LAYER                                │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  login.html / login-app.js        forgot-password.html                  │
│  ┌─────────────────────────┐      ┌──────────────────────────┐          │
│  │ Login Form              │      │ Email Input Form         │          │
│  │ [Forgot Password] link  │──→   │ [Send Reset Link] button │          │
│  └─────────────────────────┘      └──────────────────────────┘          │
│                                             │                           │
│                                             ↓                           │
│                                   reset-password.html                   │
│                                   ┌──────────────────────────┐          │
│                                   │ Token Validation         │          │
│                                   │ New Password Form        │          │
│                                   │ [Reset Password] button  │          │
│                                   └──────────────────────────┘          │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↕ HTTP API
┌──────────────────────────────────────────────────────────────────────────┐
│                          BACKEND LAYER (Node.js)                         │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Routes (auth.js)                                                       │
│  ┌────────────────────────────────────────────┐                        │
│  │ POST /api/auth/forgot-password             │                        │
│  │ POST /api/auth/reset-password              │                        │
│  └────────────────────────────────────────────┘                        │
│           ↓                                                             │
│  Controller (authController.js)                                        │
│  ┌────────────────────────────────────────────┐                        │
│  │ forgotPassword(req, res)                   │                        │
│  │ resetPassword(req, res)                    │                        │
│  └────────────────────────────────────────────┘                        │
│           ↓                                                             │
│  Service Layer (authService.js)                                        │
│  ┌────────────────────────────────────────────┐                        │
│  │ requestPasswordReset(email)                │                        │
│  │  ├─ Validate email                         │                        │
│  │  ├─ Check user exists                      │                        │
│  │  ├─ Generate token                         │                        │
│  │  ├─ Call setPasswordResetToken()           │                        │
│  │  └─ Call sendPasswordResetEmail()          │                        │
│  │                                            │                        │
│  │ resetUserPassword(token, pwd1, pwd2)       │                        │
│  │  ├─ Validate inputs                        │                        │
│  │  ├─ Get user by token                      │                        │
│  │  ├─ Hash password (bcrypt)                 │                        │
│  │  ├─ Call resetPassword()                   │                        │
│  │  └─ Return success                         │                        │
│  └────────────────────────────────────────────┘                        │
│           ↓                                                             │
│  Models & Services                                                     │
│  ┌────────────────────────────────────────────┐                        │
│  │ users.js (Database Models)                 │                        │
│  │  ├─ setPasswordResetToken()                │                        │
│  │  ├─ getUserByResetToken()                  │                        │
│  │  └─ resetPassword()                        │                        │
│  │                                            │                        │
│  │ emailService.js                            │                        │
│  │  └─ sendPasswordResetEmail()               │                        │
│  │      ├─ Format HTML email                  │                        │
│  │      ├─ Create reset link                  │                        │
│  │      └─ Send via SMTP/Ethereal             │                        │
│  └────────────────────────────────────────────┘                        │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↕
┌──────────────────────────────────────────────────────────────────────────┐
│                        DATABASE LAYER (MySQL)                            │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  users Table                                                           │
│  ┌─────────────────────────────────────────┐                          │
│  │ id (PK)               │ VARCHAR(64)     │                          │
│  │ name                  │ VARCHAR(255)    │                          │
│  │ email (UNIQUE)        │ VARCHAR(255)    │                          │
│  │ password              │ VARCHAR(255)    │                          │
│  │ role                  │ ENUM(...)       │                          │
│  │ department            │ VARCHAR(255)    │                          │
│  │ status                │ ENUM(...)       │                          │
│  ├─────────────────────────────────────────┤ NEW                      │
│  │ password_reset_token  │ VARCHAR(255)    │ ← Token storage          │
│  │ reset_token_expires   │ DATETIME        │ ← Expiry time            │
│  ├─────────────────────────────────────────┤                          │
│  │ created_at            │ TIMESTAMP       │                          │
│  │ updated_at            │ TIMESTAMP       │                          │
│  │ INDEX (password_reset_token)            │ ← Fast lookup            │
│  └─────────────────────────────────────────┘                          │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

## Security Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      SECURITY MECHANISMS                                │
└─────────────────────────────────────────────────────────────────────────┘

1. EMAIL PRIVACY (No Enumeration)
   ─────────────────────────────
   
   Input: user@example.com (registered) or fake@example.com (unregistered)
            │
            ↓
   Check: user exists in database?
            │
            ├─→ YES: Send reset email
            │        Generate token
            │        Return success
            │
            ├─→ NO:  Don't send email
            │        Still return success (same message)
            │
            ↓
   Output: User can't tell if email was registered
           (Attacker can't enumerate valid emails)


2. TOKEN SECURITY
   ───────────────
   
   Token Generation:
   ┌────────────────────────────────────┐
   │ crypto.randomBytes(32)             │ → 32 random bytes
   │ .toString('hex')                   │ → 64 hex characters
   │ Example: a1b2c3d4e5...xyz0123     │
   └────────────────────────────────────┘
   
   Token Storage:
   ┌────────────────────────────────────┐
   │ users table                        │
   │ password_reset_token: a1b2c3d4... │ (64 char hex)
   │ reset_token_expires: 2026-03-31   │ (1 hour from now)
   │                      15:30:45     │
   └────────────────────────────────────┘
   
   Token Validation:
   ┌────────────────────────────────────┐
   │ SELECT * FROM users               │
   │ WHERE password_reset_token = ?     │
   │ AND reset_token_expires > NOW()    │
   │                                    │
   │ If no result:                      │
   │  → Invalid OR Expired              │
   │  → Same error message              │
   └────────────────────────────────────┘
   
   Token Lifetime: 1 hour
   ┌─────────────────────────┐
   │ Created: 14:30:45       │
   │ Expires: 15:30:45       │
   │ Duration: 3600 seconds  │
   │ Status: In database     │
   │ After use: Cleared      │
   └─────────────────────────┘


3. PASSWORD SECURITY
   ──────────────────
   
   Input Password: "MyNewPassword123"
            │
            ↓
   Validation:
   ├─ Length check: >= 6 characters ✓
   ├─ Match check: newPassword === confirmPassword ✓
            │
            ↓
   Hashing (bcrypt):
   ┌──────────────────────────────────┐
   │ bcrypt.hash(password, 10)        │
   │ 10 = salt rounds                 │
   │ Higher = more secure but slower  │
   │                                  │
   │ Input:  "MyNewPassword123"       │
   │ Output: "$2b$10$abc123def456..." │ (60 char hash)
   └──────────────────────────────────┘
            │
            ↓
   Database Storage:
   ├─ password: "$2b$10$abc123def456..."
   ├─ password_reset_token: NULL (cleared)
   ├─ reset_token_expires: NULL (cleared)
            │
            ↓
   Future Login:
   ├─ Input password: "MyNewPassword123"
   ├─ bcrypt.compare(input, stored_hash)
   └─ Returns: true/false


4. ERROR HANDLING
   ───────────────
   
   Invalid/Expired Token:
   Error: "Password reset link is invalid or has expired"
   (Same message prevents information leakage)
   
   Password Requirements:
   Error: "Password must be at least 6 characters"
   (Clear requirement, no hidden info)
   
   Non-matching Passwords:
   Error: "Passwords do not match"
   (Clear requirement, no hidden info)
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    REQUEST PASSWORD RESET DATA FLOW                     │
└─────────────────────────────────────────────────────────────────────────┘

Frontend Request:
┌──────────────────────────────────┐
│ POST /api/auth/forgot-password   │
│ {                                │
│   "email": "user@example.com"   │
│ }                                │
└──────────────────────────────────┘
         ↓
Backend Processing:
┌──────────────────────────────────────────────────┐
│ 1. authController.forgotPassword()               │
│    ├─ Extract email from request body            │
│    └─ Call authService.requestPasswordReset()   │
│                                                  │
│ 2. authService.requestPasswordReset()            │
│    ├─ Trim and validate email                   │
│    ├─ Call getUserByEmail(email)                │
│    │  └─ Database query                         │
│    ├─ If user found:                            │
│    │  ├─ Generate token                         │
│    │  ├─ Call setPasswordResetToken()           │
│    │  │  ├─ Create expiry time (now + 1 hour)  │
│    │  │  └─ Database update                     │
│    │  ├─ Call sendPasswordResetEmail()          │
│    │  │  └─ Email service sends message        │
│    │  └─ Return success                         │
│    │                                             │
│    └─ If user NOT found:                        │
│       └─ Return success (same message)          │
│                                                  │
│ 3. Return response to frontend:                 │
│    {                                             │
│      "success": true,                           │
│      "message": "If an account exists..."      │
│    }                                             │
└──────────────────────────────────────────────────┘
         ↓
Database Operations:
┌──────────────────────────────────────────────────┐
│ users table UPDATE:                              │
│                                                  │
│ UPDATE users                                     │
│ SET                                              │
│   password_reset_token = 'a1b2c3d4e5...',      │
│   reset_token_expires = '2026-03-31 15:30:45'  │
│ WHERE email = 'user@example.com'                │
│                                                  │
│ Result:                                          │
│ ┌─────────────────────────────────────────────┐ │
│ │ Column                   │ Before │ After   │ │
│ ├─────────────────────────────────────────────┤ │
│ │ password_reset_token     │ NULL   │ a1b2... │ │
│ │ reset_token_expires      │ NULL   │ 15:30   │ │
│ │ updated_at               │ 14:00  │ 14:30   │ │
│ └─────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
         ↓
Email Service:
┌──────────────────────────────────────────────────┐
│ sendPasswordResetEmail()                          │
│                                                  │
│ Email Content:                                   │
│ ┌─────────────────────────────────────────────┐ │
│ │ To: user@example.com                        │ │
│ │ Subject: Password Reset Request             │ │
│ │                                             │ │
│ │ Hello User,                                 │ │
│ │                                             │ │
│ │ Click below to reset password:              │ │
│ │ [RESET PASSWORD BUTTON]                     │ │
│ │                                             │ │
│ │ Or copy link:                               │ │
│ │ http://localhost:3000/reset-password.html?  │ │
│ │ token=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6... │ │
│ │                                             │ │
│ │ Link expires in 1 hour.                     │ │
│ │ Do not share this link.                     │ │
│ └─────────────────────────────────────────────┘ │
│                                                  │
│ Development Mode:                                │
│ └─ Send via Ethereal test account               │
│ └─ Log preview URL to console                   │
│                                                  │
│ Production Mode:                                 │
│ └─ Send via configured SMTP/Gmail               │
│ └─ No console output (silent)                    │
└──────────────────────────────────────────────────┘
         ↓
Frontend Response:
┌──────────────────────────────────┐
│ Response Code: 200               │
│ {                                │
│   "success": true,               │
│   "status": 200,                 │
│   "message": "If an account..." │
│   "isDevelopment": true,         │
│   "emailMessage": "Reset link..." │
│ }                                │
│                                  │
│ Frontend displays:               │
│ ✓ Success message                │
│ ✓ "Check your email"             │
│ ✓ [Development] Reset link       │
│ ✓ "Back to Login" button         │
└──────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                      RESET PASSWORD DATA FLOW                           │
└─────────────────────────────────────────────────────────────────────────┘

Frontend Request:
┌──────────────────────────────────┐
│ POST /api/auth/reset-password    │
│ {                                │
│   "token": "a1b2c3d4e5...",     │
│   "newPassword": "NewPwd123",   │
│   "confirmPassword": "NewPwd123"│
│ }                                │
└──────────────────────────────────┘
         ↓
Backend Validation:
┌──────────────────────────────────────────────────────┐
│ 1. authController.resetPassword()                    │
│    └─ Call authService.resetUserPassword()          │
│                                                      │
│ 2. authService.resetUserPassword()                   │
│    ├─ Validate token not empty                      │
│    ├─ Validate password >= 6 chars                  │
│    ├─ Validate confirmPassword not empty            │
│    ├─ Check: newPassword === confirmPassword        │
│    │                                                 │
│    ├─ Call getUserByResetToken(token)               │
│    │  └─ Database: SELECT WHERE token=? AND exp>NOW │
│    │                                                 │
│    ├─ If user found:                                │
│    │  ├─ Hash password: bcrypt(password, 10)       │
│    │  ├─ Call resetPassword()                       │
│    │  │  └─ Database update                         │
│    │  └─ Return success                             │
│    │                                                 │
│    └─ If token invalid/expired:                     │
│       └─ Return error                               │
└──────────────────────────────────────────────────────┘
         ↓
Database Operations:
┌──────────────────────────────────────────────────────┐
│ users table UPDATE:                                  │
│                                                      │
│ UPDATE users                                         │
│ SET                                                  │
│   password = '$2b$10$abc123def456...',              │
│   password_reset_token = NULL,                      │
│   reset_token_expires = NULL,                       │
│   updated_at = NOW()                                │
│ WHERE                                                │
│   password_reset_token = 'a1b2c3d4e5...'           │
│   AND reset_token_expires > NOW()                   │
│                                                      │
│ Result:                                              │
│ ┌──────────────────────────────────────────────────┐│
│ │ Column                  │ Before    │ After     ││
│ ├──────────────────────────────────────────────────┤│
│ │ password                │ $2a$10..  │ $2b$10..  ││
│ │ password_reset_token    │ a1b2...   │ NULL      ││
│ │ reset_token_expires     │ 15:30:45  │ NULL      ││
│ │ updated_at              │ 14:30:45  │ 14:35:20  ││
│ └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
         ↓
Frontend Response:
┌──────────────────────────────────┐
│ Response Code: 200               │
│ {                                │
│   "success": true,               │
│   "status": 200,                 │
│   "message": "Password reset..." │
│   "user": {                      │
│     "id": "user-123",            │
│     "name": "User Name",         │
│     "email": "user@example.com", │
│     "role": "student"            │
│   }                              │
│ }                                │
│                                  │
│ Frontend displays:               │
│ ✓ Success message                │
│ ✓ "Password Reset Successful"    │
│ ✓ "Go to Login" button           │
└──────────────────────────────────┘
```

## Component Interaction Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                    COMPONENT INTERACTIONS                          │
└────────────────────────────────────────────────────────────────────┘

Frontend Layer:
┌─────────────┐         ┌──────────────────┐         ┌───────────────┐
│  Login Page │         │ Forgot Password  │         │  Reset        │
│             │         │ Page             │         │  Password     │
│ [Forgot?]   │────────→│                  │────────→│  Page         │
│ [Forgot     │         │ [Email Input]    │         │               │
│  Password?] │         │ [Send Link]      │         │ [Token Check] │
│             │         │                  │         │ [Pwd Form]    │
│             │←────────│ [Success]        │←────────│ [Submit]      │
└─────────────┘         └──────────────────┘         └───────────────┘
      │                        │                           │
      │                        │                           │
      ↓ HTTP API               ↓ HTTP API                  ↓ HTTP API
                    ┌──────────────────────────────┐
                    │   Backend Routes (auth.js)   │
                    │                              │
                    │ POST /forgot-password        │
                    │ POST /reset-password         │
                    └──────────────────────────────┘
                               │
                               ↓
                    ┌──────────────────────────────┐
                    │    Controllers              │
                    │                              │
                    │ forgotPassword()             │
                    │ resetPassword()              │
                    └──────────────────────────────┘
                               │
                   ┌───────────┴───────────┐
                   │                       │
                   ↓                       ↓
          ┌────────────────────┐  ┌────────────────────┐
          │   Auth Service     │  │  Email Service     │
          │                    │  │                    │
          │ requestPassword    │  │ sendPasswordReset  │
          │ Reset()            │  │ Email()            │
          │                    │  │                    │
          │ resetUserPassword()│  │ Format HTML email  │
          │                    │  │ Send via SMTP      │
          └────────────────────┘  └────────────────────┘
                   │
                   ↓
          ┌────────────────────┐
          │   User Models      │
          │                    │
          │ setPasswordReset   │
          │ Token()            │
          │                    │
          │ getUserByReset     │
          │ Token()            │
          │                    │
          │ resetPassword()    │
          └────────────────────┘
                   │
                   ↓
          ┌────────────────────┐
          │   Database         │
          │  (MySQL)           │
          │                    │
          │  users table       │
          │  - password        │
          │  - token field     │
          │  - expiry field    │
          └────────────────────┘
```

This architecture ensures clean separation of concerns, security, and maintainability.
