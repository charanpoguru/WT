#!/bin/bash

echo "========================================="
echo "Campus TC System - Quick Start"
echo "========================================="
echo ""

# Check if backend is running
if lsof -i :5000 > /dev/null 2>&1; then
    echo "✅ Backend is already running on port 5000"
else
    echo "🚀 Starting backend server..."
    cd /home/charan/Downloads/tc/backend
    node server.js &
    sleep 3
    echo "✅ Backend started on port 5000"
fi

echo ""
echo "========================================="
echo "🎯 System Ready!"
echo "========================================="
echo ""
echo "📍 Frontend Access:"
echo "   - Student: http://localhost:8000/frontend/login.html"
echo "   - Or open: /home/charan/Downloads/tc/frontend/login.html"
echo ""
echo "📍 API Base URL:"
echo "   - http://localhost:5000"
echo ""
echo "📝 Demo Credentials:"
echo "   Student Email: alex@univ.edu"
echo "   Faculty Email: alan.t@univ.edu"
echo "   Password: password"
echo ""
echo "📚 Documentation:"
echo "   - Backend Setup: BACKEND_SETUP.md"
echo "   - API Testing: node test-api.js"
echo ""
echo "========================================="
echo ""
echo "✨ All systems operational!"
echo "You can now:"
echo "  1. Open the frontend in your browser"
echo "  2. Login with demo credentials"
echo "  3. Upload documents"
echo "  4. Create approval requests"
echo "========================================="
