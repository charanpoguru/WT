#!/bin/bash

# Test request workflow with correct endpoints

BASE_URL="http://localhost:5000"

echo "=== Campus TC Request System Test ==="
echo ""

# Use a test student ID that exists in backend
STUDENT_ID="s-test-$(date +%s)"
STUDENT_NAME="Test Student $(date +%s)"

# Step 1: Get faculty list
echo "Step 1: Getting faculty list..."
FACULTY_RESPONSE=$(curl -s "$BASE_URL/api/faculty")
FACULTY_ID=$(echo $FACULTY_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
FACULTY_NAME=$(echo $FACULTY_RESPONSE | grep -o '"name":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "Faculty ID: $FACULTY_ID"
echo "Faculty Name: $FACULTY_NAME"
echo ""

# Step 2: Create a request
echo "Step 2: Creating a request..."
REQUEST_RESPONSE=$(curl -s -X POST "$BASE_URL/api/requests" \
  -H "Content-Type: application/json" \
  -d "{
    \"studentId\": \"$STUDENT_ID\",
    \"studentName\": \"$STUDENT_NAME\",
    \"facultyId\": \"$FACULTY_ID\",
    \"facultyName\": \"$FACULTY_NAME\",
    \"reason\": \"Requesting approval for Transfer Certificate.\",
    \"type\": \"Transfer Certificate\",
    \"dept\": \"Computer Science\"
  }")

echo "Request Creation Response:"
echo "$REQUEST_RESPONSE" | jq '.' 2>/dev/null || echo "$REQUEST_RESPONSE"
REQUEST_ID=$(echo $REQUEST_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "Request ID: $REQUEST_ID"
echo ""

# Step 3: Get requests for the student
echo "Step 3: Getting requests for student..."
GET_REQUESTS=$(curl -s "$BASE_URL/api/requests?role=student&userId=$STUDENT_ID")
echo "Get Requests Response:"
echo "$GET_REQUESTS" | jq '.data | length' 2>/dev/null || echo "Could not parse, raw: $GET_REQUESTS"
echo ""

# Step 4: Verify the request appears
if echo "$GET_REQUESTS" | grep -q "$REQUEST_ID"; then
    echo "✓ SUCCESS: Request appears in request list!"
    echo "✓ STATE SYNCHRONIZATION WORKING!"
else
    echo "✗ FAILED: Request does not appear in request list!"
    echo "Request details:"
    echo "$REQUEST_RESPONSE" | jq '.'
    echo ""
    echo "Get requests details:"
    echo "$GET_REQUESTS" | jq '.'
fi
