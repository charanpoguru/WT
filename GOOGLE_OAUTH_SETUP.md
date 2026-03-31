# Google OAuth Configuration Fix

## Problem
Google OAuth rejects `0.0.0.0:8000` because it's not a valid origin. You need to:
1. Run your frontend server on `localhost` instead of `0.0.0.0`
2. Configure Google OAuth with proper redirect URIs

## Solution

### Step 1: Update Frontend Server Startup

Replace your Python server command:

**❌ Current (wrong):**
```bash
cd /home/charan/Downloads/tc/frontend
python3 -m http.server 8000
```

**✅ Correct (use localhost):**
```bash
cd /home/charan/Downloads/tc/frontend
python3 -m http.server 8000 --bind 127.0.0.1
```

Or for development that allows both localhost and 127.0.0.1:
```bash
cd /home/charan/Downloads/tc/frontend
python3 -m http.server 8000 --bind localhost
```

### Step 2: Access URLs
After starting with `--bind localhost`, use these URLs:
- `http://localhost:8000/login.html`
- `http://127.0.0.1:8000/login.html`

Do NOT use `http://0.0.0.0:8000` (this won't work in browsers)

### Step 3: Configure Google OAuth in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Click on your OAuth 2.0 Client ID
5. Under **Authorized JavaScript origins**, add:
   - `http://localhost:8000`
   - `http://127.0.0.1:8000`
   - (Optional) `http://your-domain.com` for production

6. Under **Authorized redirect URIs**, add:
   - `http://localhost:8000/login.html`
   - `http://127.0.0.1:8000/login.html`
   - (Optional) `http://your-domain.com/login.html` for production

7. Click **Save**

### Step 4: Verify Frontend Configuration

The frontend already has the correct API base URL:

**File: `frontend/utils/dataManager.js` (Line 3)**
```javascript
const API_BASE_URL = window.API_BASE_URL || "http://localhost:5000";
```
✅ This is correct - no changes needed

**File: `frontend/login.html` (Line 63)**
```javascript
window.GOOGLE_CLIENT_ID = "62318803568-hrmc0kolve3t945akc5bai9mp9k791h5.apps.googleusercontent.com";
```
✅ This is your OAuth Client ID - replace with your actual Client ID if needed

## Backend Configuration ✅

The backend is already correctly configured:

**File: `backend/server.js` (Line 47)**
```javascript
const DB_HOST = process.env.DB_HOST || "localhost";
```
✅ Uses localhost for database

**Line 1013:**
```javascript
console.log(`API running on http://localhost:${PORT}`);
```
✅ Logs localhost URL

## Quick Start Script

Create a file called `start_dev.sh`:

```bash
#!/bin/bash

echo "Starting Campus TC System..."
echo ""

# Start backend
echo "Starting backend (port 5000)..."
cd /home/charan/Downloads/tc/backend
DB_USER=campus_user DB_PASSWORD=campus_pass DB_NAME=campus_tc node server.js &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
echo ""

# Start frontend
echo "Starting frontend (port 8000 on localhost)..."
cd /home/charan/Downloads/tc/frontend
python3 -m http.server 8000 --bind localhost &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
echo ""

echo "=========================================="
echo "✅ System Ready!"
echo "=========================================="
echo ""
echo "Access URLs:"
echo "  - Login:  http://localhost:8000/login.html"
echo "  - Backend: http://localhost:5000"
echo ""
echo "Google OAuth Setup:"
echo "  1. Configure http://localhost:8000 in Google Cloud Console"
echo "  2. Add redirect URI: http://localhost:8000/login.html"
echo ""
echo "To stop all servers:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo "=========================================="
```

## Environment Variables for Flexibility

Add this to your frontend's config (optional):

**File: `frontend/login.html`** - Add after line 63:
```javascript
<script>
    // Allow customization via environment variables or URL parameters
    window.GOOGLE_CLIENT_ID = window.GOOGLE_CLIENT_ID || 
                             new URLSearchParams(window.location.search).get('clientId') ||
                             "62318803568-hrmc0kolve3t945akc5bai9mp9k791h5.apps.googleusercontent.com";
    
    window.API_BASE_URL = window.API_BASE_URL ||
                         new URLSearchParams(window.location.search).get('apiUrl') ||
                         "http://localhost:5000";
</script>
```

## Troubleshooting

| Error | Solution |
|-------|----------|
| "Error 400: invalid_request" | Make sure you're using `localhost:8000` not `0.0.0.0:8000` |
| "CORS error" | Check backend CORS is allowing `http://localhost:8000` |
| "Google button not showing" | Check browser console (F12) for errors, check Client ID is correct |
| "OAuth redirect failed" | Make sure redirect URI is added to Google Cloud Console |

## Current Status

✅ **Backend:** Using `localhost:5000` - Ready
✅ **Frontend Config:** Using `http://localhost:5000` for API - Ready  
❌ **Frontend Server:** Need to restart with `--bind localhost`
❌ **Google OAuth:** Need to add URLs to Google Cloud Console

## Next Steps

1. Stop current frontend server: `pkill -f "python3.*http.server"`
2. Start with: `cd /home/charan/Downloads/tc/frontend && python3 -m http.server 8000 --bind localhost`
3. Update Google Cloud Console with `http://localhost:8000` and `http://localhost:8000/login.html`
4. Test login at `http://localhost:8000/login.html`
