#!/bin/bash

# Authentication Setup Script
# Installs bcrypt and jsonwebtoken packages

echo "🔐 Installing Authentication Packages..."
echo ""

cd "$(dirname "$0")"

if [ ! -d "backend" ]; then
  echo "❌ Error: backend directory not found"
  exit 1
fi

cd backend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 node_modules not found. Installing all dependencies..."
  npm install
else
  echo "✅ node_modules already exists"
fi

# Install auth packages
echo ""
echo "🔒 Installing bcrypt and jsonwebtoken..."
npm install bcrypt jsonwebtoken

echo ""
echo "✅ Authentication packages installed successfully!"
echo ""
echo "📋 Environment Setup:"
echo "   - Create .env file in backend/ directory"
echo "   - Add: JWT_SECRET=your-secret-key"
echo "   - Add: DB_HOST, DB_USER, DB_PASSWORD, etc."
echo ""
echo "🚀 To start the server:"
echo "   npm start"
echo ""
echo "📝 Documentation: See AUTHENTICATION_GUIDE.md"
