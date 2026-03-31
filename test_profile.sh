#!/bin/bash

# Login as the newly created student
LOGIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"charanpoguru2@gmail.com","password":"password"}')

TOKEN=$(echo $LOGIN | jq -r '.data.token // .token // empty')
USERID=$(echo $LOGIN | jq -r '.data.user.id // .user.id // empty')

echo "Login response: $LOGIN"
echo "Token: $TOKEN"
echo "User ID: $USERID"

if [ -z "$TOKEN" ]; then
  echo "Login failed - no token"
  exit 1
fi

# Try to update profile
UPDATE=$(curl -s -X PATCH http://localhost:5000/api/students/profile/me \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Updated Name",
    "email": "charanpoguru2@gmail.com",
    "phone": "9876543210",
    "department": "Computer Science",
    "year": "2nd Year",
    "dateOfBirth": "2003-05-15",
    "bloodGroup": "B+",
    "nationality": "Indian",
    "fatherName": "Father Name",
    "motherName": "Mother Name",
    "address": "123 Main St"
  }')

echo ""
echo "Profile update response:"
echo $UPDATE | jq .
