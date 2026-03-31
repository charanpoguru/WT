# How to Test Faculty Request Visibility

## Quick Test (1-2 minutes)

### Step 1: Student Login & Send Request
1. Open browser: `http://localhost:8000/login.html`
2. Click **Student** tab
3. Email: `student1@rguktrkv.ac.in`
4. Password: `password` (any password works)
5. Click **Sign In**
6. Upload at least one document (or click "Skip Documents")
7. Go to **Send Request** section
8. Click **Send Request** to "Dr. Sarah Wilson" or any faculty
9. Confirm the request was sent (you should see success notification)

### Step 2: Faculty Login & View Request
1. Open **new browser tab or incognito**: `http://localhost:8000/login.html`
2. Click **Faculty** tab
3. Email: `sarah.w@univ.edu` (for Dr. Sarah Wilson)
4. Password: `password`
5. Click **Sign In**
6. You should see the request from the student in your dashboard
7. Click the request to view student details
8. Click **Approve** or **Reject** button
9. Request status should update

### Step 3: Student Checks Status
1. Go back to the student account (or original browser tab)
2. Click **Request History** menu
3. You should see the request with updated status (Approved/Rejected)

## Testing Checklist

- [ ] Student can send request to faculty
- [ ] Faculty sees request in their dashboard
- [ ] Faculty can approve/reject request
- [ ] Student can see the updated status
- [ ] Duplicate requests are prevented
- [ ] Request history displays all requests

## Faculty Test Accounts
Use these `@univ.edu` emails to login as faculty:
- `sarah.w@univ.edu` → Dr. Sarah Wilson
- `alan.t@univ.edu` → Prof. Alan Turing  
- `principal@univ.edu` → Dr. James Principal
- `library@univ.edu` → Mrs. Emily Librarian

## Troubleshooting

**Faculty doesn't see request:**
1. Make sure faculty email is one of the listed accounts above
2. Check browser console (F12) for any error messages
3. Verify backend is running: `curl http://localhost:5000/api/faculty`

**Request not showing in student history:**
1. Try refreshing the page
2. Click on "Request History" tab to reload
3. Check browser console for errors

