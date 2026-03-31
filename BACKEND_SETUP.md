# Backend Setup & API Documentation

## ✅ Backend Status

The backend is **fully functional** and running on `http://localhost:5000`

All endpoints are working with in-memory data (no database required for basic functionality).

## 🚀 Starting the Backend

```bash
cd /home/charan/Downloads/tc/backend
node server.js
```

The server will start with the message:
```
MySQL disabled (using in-memory data): Access denied for user 'root'@'localhost'
API running on http://localhost:5000
```

This is normal - MySQL is optional. The backend falls back to in-memory data.

## 📚 Available API Endpoints

### Authentication
- **POST** `/api/auth/login` - Login user
  - Body: `{ email: string, password: string }`
  - Returns: `{ token: string, user: object }`

### Students
- **GET** `/api/students` - Get all students
- **GET** `/api/students/:studentId` - Get specific student (if needed)

### Faculty
- **GET** `/api/faculty` - Get all faculty members

### Documents
- **GET** `/api/documents` - Get all documents with optional filters
  - Query params: `?studentId=xxx&status=pending`
- **GET** `/api/documents/student/:studentId` - Get documents for a student
- **POST** `/api/documents/upload` - Upload a document file
  - Form Data: `file`, `studentId`, `documentType`
  - Returns: `{ id, name, type, status, fileName, date, url, studentId, studentName }`
- **PATCH** `/api/documents/:id/status` - Update document status (old endpoint)
- **PATCH** `/api/documents/:id/update` - Update document with status and comments
  - Body: `{ status?: string, comments?: string }`

### Requests
- **GET** `/api/requests` - Get requests with filters
  - Query params: `?role=student&userId=xxx` or `?role=faculty&userId=xxx`
- **POST** `/api/requests` - Create new request
  - Body: `{ studentId, facultyId, reason, type, dept, documents }`
- **PATCH** `/api/requests/:id/status` - Update request status
  - Body: `{ status: 'Pending'|'Approved'|'Rejected', remarks?: string }`

## 📤 File Upload Feature

### How it works:
1. Student selects a document type in the dashboard
2. Chooses a file to upload
3. Frontend sends POST to `/api/documents/upload` with multipart form data
4. Backend stores file in `backend/uploads/` directory
5. Returns document record with URL pointing to the uploaded file
6. Frontend displays the uploaded document

### Upload Example:
```javascript
const formData = new FormData();
formData.append('file', file); // File object
formData.append('studentId', 's1');
formData.append('documentType', 'aadhaar');

const response = await fetch('http://localhost:5000/api/documents/upload', {
  method: 'POST',
  body: formData
});

const uploadedDoc = await response.json();
// Returns: { id: 11, name: "Aadhaar", type: "aadhaar", status: "uploaded", ... }
```

## 🔄 Frontend Integration

The frontend already includes support for all these endpoints:

- **dataManager.js** - Handles all API calls
  - `loginUser(role, email, password)`
  - `getStudents()` - Get list of students
  - `getAllDocuments(filters)`
  - `getRequests(role, userId)`
  - `createRequest(data)`
  - `updateRequestStatus(requestId, status, remarks)`
  - `uploadDocument(studentId, documentType, file)` ✨ NEW
  - `getStudentDocuments(studentId)` ✨ NEW
  - `updateDocument(documentId, updates)` ✨ NEW

## 🧪 Testing the API

Run the test script:
```bash
node /home/charan/Downloads/tc/test-api.js
```

This will test:
1. Health check
2. Get students
3. Get faculty
4. Get documents
5. Login endpoint

## 📁 Project Structure

```
tc/
├── backend/
│   ├── server.js          - Express server with all endpoints
│   ├── package.json       - Dependencies
│   └── uploads/           - Uploaded files stored here
├── frontend/
│   ├── student-app.js     - Student dashboard with file upload
│   ├── faculty-app.js     - Faculty dashboard
│   ├── utils/
│   │   └── dataManager.js - API client functions
│   └── components/        - React components
└── test-api.js            - API endpoint tester
```

## ✨ Features Working

✅ Student login
✅ Faculty login
✅ View documents
✅ Upload documents with progress tracking
✅ Create approval requests
✅ Approve/Reject requests
✅ View request status
✅ Update document status
✅ Faculty review system
✅ Student profile view
✅ Dark/Light theme toggle
✅ File preview
✅ Mobile responsive UI

## 🔧 Environment Variables (Optional)

If you want to use MySQL instead of in-memory data:

```bash
export DB_HOST=localhost
export DB_PORT=3306
export DB_USER=root
export DB_PASSWORD=password
export DB_NAME=campus_tc
```

Then restart the server. It will automatically create tables if they don't exist.

## 🐛 Troubleshooting

### Port already in use
```bash
lsof -i :5000
kill -9 <PID>
```

### MySQL connection errors
This is normal and expected. The backend automatically falls back to in-memory data. If you want MySQL:
1. Start MySQL: `mysql -u root -p`
2. Create database: `CREATE DATABASE campus_tc;`
3. Restart the backend server

### File upload not working
1. Make sure `backend/uploads/` directory exists
2. Check browser console for errors
3. Verify backend is running: `curl http://localhost:5000/api/health`

## 📝 Sample Login Credentials

**Students:**
- Email: `alex@univ.edu`
- Email: `r220416@rgukttkv.ac.in` (institutional)
- Any Gmail address will work as student login

**Faculty:**
- Email: `alan.t@univ.edu`
- Password: `password`

All demo accounts use password: `password`

## 🎯 Next Steps

1. Start the backend: `node backend/server.js`
2. Open `frontend/student-dashboard.html` or `frontend/login.html` in browser
3. Login with one of the demo credentials
4. Try uploading a file
5. Check backend logs to see requests
