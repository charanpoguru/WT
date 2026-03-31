@echo off
REM Authentication Setup Script for Windows
REM Installs bcrypt and jsonwebtoken packages

echo 🔐 Installing Authentication Packages...
echo.

cd backend

if not exist "node_modules" (
  echo 📦 node_modules not found. Installing all dependencies...
  call npm install
) else (
  echo ✅ node_modules already exists
)

echo.
echo 🔒 Installing bcrypt and jsonwebtoken...
call npm install bcrypt jsonwebtoken

echo.
echo ✅ Authentication packages installed successfully!
echo.
echo 📋 Environment Setup:
echo    - Create .env file in backend\ directory
echo    - Add: JWT_SECRET=your-secret-key
echo    - Add: DB_HOST, DB_USER, DB_PASSWORD, etc.
echo.
echo 🚀 To start the server:
echo    npm start
echo.
echo 📝 Documentation: See AUTHENTICATION_GUIDE.md
pause
