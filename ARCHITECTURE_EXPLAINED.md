# Backend Architecture Restructuring Guide

## Overview
Your backend has been restructured into a **layered architecture** pattern. This is a professional way to organize code that makes it easier to maintain, test, and scale.

---

## The Architecture Layers

### 1. **config/** - Configuration Management
**What it does:** Stores all app settings in one place.

**Why it exists:**
- Prevents hardcoded values scattered throughout the code
- Easy to change settings without touching business logic
- Centralized credentials and constants (like email domains, port number)
- Files:
  - `database.js` - MySQL connection setup and schema creation
  - `constants.js` - API configuration (allowed users, valid statuses, file size limits)

**Real-world analogy:** Like a control panel where you adjust all settings before the app runs.

---

### 2. **models/** - Data Structures & Database Queries
**What it does:** Defines data shapes and talks to the database.

**Why it exists:**
- Separates database concerns from business logic
- All database queries in one place (easy to update if you switch databases)
- Defines how data looks and moves around
- Files:
  - `data.js` - In-memory data (students, faculty, documents, requests)
  - `queries.js` - All database operations (SELECT, UPDATE, INSERT)

**Real-world analogy:** Like a librarian who knows exactly where every book is and how to retrieve it.

---

### 3. **services/** - Business Logic
**What it does:** Contains the core logic of your application.

**Why it exists:**
- Handles "what should happen" (e.g., "when a request is created, validate it")
- Reusable logic that multiple controllers can call
- Independent of how data is stored (works with DB or in-memory)
- Files:
  - `authService.js` - Login logic, email validation
  - `studentService.js` - Student operations (find, list, etc.)
  - `facultyService.js` - Faculty operations
  - `documentService.js` - Document management logic
  - `requestService.js` - Request workflow logic

**Real-world analogy:** Like a store manager who knows the business rules (discounts, inventory, etc.) but doesn't directly serve customers or handle cash.

---

### 4. **controllers/** - Request Handlers
**What it does:** Receives HTTP requests, calls services, sends responses.

**Why it exists:**
- Separates "how to respond to requests" from "what the business logic is"
- Handles validation, error messages, response formatting
- Routes data between frontend requests and backend services
- Files:
  - `authController.js` - Handles login requests
  - `studentController.js` - Handles student list requests
  - `facultyController.js` - Handles faculty list requests
  - `documentController.js` - Handles document CRUD operations
  - `requestController.js` - Handles request workflow

**Real-world analogy:** Like a restaurant server who takes your order, passes it to the kitchen, and brings the plate back formatted nicely.

---

### 5. **routes/** - URL Paths
**What it does:** Maps URLs to controllers.

**Why it exists:**
- Clean separation of URL structure from business logic
- Easy to see all API endpoints by looking at route files
- Can group related routes together
- Files:
  - `auth.js` - `/api/auth/*` endpoints
  - `students.js` - `/api/students/*` endpoints
  - `faculty.js` - `/api/faculty/*` endpoints
  - `documents.js` - `/api/documents/*` endpoints
  - `requests.js` - `/api/requests/*` endpoints

**Real-world analogy:** Like a restaurant menu that tells you what dishes are available and where to order them.

---

### 6. **middleware/** - Helper Functions
**What it does:** Functions that support other layers.

**Why it exists:**
- Reusable utilities needed across the app
- Handles cross-cutting concerns (like file saving)
- Can be added to the request pipeline
- Files:
  - `fileStorage.js` - Load/save documents to disk

**Real-world analogy:** Like utility services (cleaning, supplies) that support the main operations.

---

## How Data Flows Through The Architecture

```
Frontend Request
    ↓
routes/ (Match URL to controller)
    ↓
controllers/ (Validate request, call service)
    ↓
services/ (Apply business logic)
    ↓
models/ (Query database or in-memory data)
    ↓
middleware/ (Save files, etc.)
    ↓
Response sent to Frontend
```

### Example: Creating a Request

1. **Frontend** sends POST to `/api/requests`
2. **routes/requests.js** routes to `createRequest` controller
3. **controllers/requestController.js** validates the data
4. **services/requestService.js** creates the request object
5. **models/queries.js** saves to database (or falls back to in-memory)
6. **Response** sent back with created request

---

## Benefits of This Structure

✅ **Maintainability** - Easy to find and fix bugs
✅ **Reusability** - Services can be used by multiple controllers
✅ **Testability** - Each layer can be tested independently
✅ **Scalability** - Easy to add new features without breaking existing code
✅ **Separation of Concerns** - Each file has one job
✅ **Database Independence** - Can switch from in-memory to MySQL without changing controllers

---

## New server.js

The main `server.js` is now much cleaner! It:
- Imports configuration
- Sets up middleware
- Mounts all routes
- Initializes the database
- Starts the server

It no longer contains thousands of lines of inline route handlers.

---

## How to Add a New Feature

Want to add an endpoint for "get documents by type"?

1. Add logic to **services/documentService.js**
2. Add handler to **controllers/documentController.js**
3. Add route to **routes/documents.js**
4. Done! Frontend can now call it

No need to touch server.js or other layers.

---

## Summary Table

| Layer | Purpose | Example |
|-------|---------|---------|
| **routes/** | URL mapping | `/api/requests` → createRequest |
| **controllers/** | Request handling | Validate, call service, format response |
| **services/** | Business logic | "Create a request, validate it" |
| **models/** | Data & queries | `requests` array, `dbInsertRequest()` |
| **config/** | Settings | Port number, allowed users |
| **middleware/** | Utilities | File I/O operations |

This structure is industry standard and used by professional Node.js apps everywhere! 🚀
