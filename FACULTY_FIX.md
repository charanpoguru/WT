# Faculty Request Visibility - Fixed

## Problem
Faculty were unable to see requests sent to them. When a student submitted a request and faculty logged in, the request was not visible on the faculty dashboard.

## Root Cause
The faculty login system was generating faculty IDs based on the email prefix (e.g., `f-alan` from `alan.t@univ.edu`), but the request system used hardcoded faculty IDs from the faculty list (e.g., `f1`, `f2`). This ID mismatch meant:

1. **Student sends request**: Creates request with `facultyId: "f1"` (Dr. Sarah Wilson from faculty list)
2. **Faculty logs in**: Gets `id: "f-sarah"` (generated from email)
3. **Query result**: Faculty queries with their ID (`f-sarah`) but request has `facultyId: "f1"` → NO MATCH

## Solution
Updated the faculty login endpoint (`/api/auth/login`) to:
1. Look up the faculty member in the hardcoded faculty list by email
2. If found, use the correct faculty ID from the list (e.g., `f1`)
3. If not found in list, fall back to generating an ID

## Faculty Email to ID Mapping
```
sarah.w@univ.edu     → f1 (Dr. Sarah Wilson)
alan.t@univ.edu      → f2 (Prof. Alan Turing)
principal@univ.edu   → f3 (Dr. James Principal)
library@univ.edu     → f4 (Mrs. Emily Librarian)
```

## Testing
✅ Faculty login now returns correct ID  
✅ Requests are visible to faculty dashboard  
✅ Faculty can approve/reject requests  

## How to Use
1. **Student** logs in and sends request to a faculty member
2. **Faculty** logs in with their `@univ.edu` email
3. Faculty dashboard automatically loads all requests sent to them
4. Faculty can approve, reject, or add remarks to requests

## What Changed
- `backend/server.js` (lines 482-516): Updated faculty login logic to match email to faculty list

