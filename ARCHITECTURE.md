# Architecture Documentation - Campus TC Approval System

## System Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│           Campus TC Approval System                   │
├─────────────────────────────────────────────────────┤
│                                                       │
│  ┌──────────────────────────────────────────────┐  │
│  │            Presentation Layer                │  │
│  │  (HTML Pages + React Components)             │  │
│  │                                               │  │
│  │  • index.html (Landing)                      │  │
│  │  • login.html (Authentication)               │  │
│  │  • student-dashboard.html (Student Portal)   │  │
│  │  • faculty-dashboard.html (Faculty Portal)   │  │
│  └──────────────────────────────────────────────┘  │
│                      ↓                               │
│  ┌──────────────────────────────────────────────┐  │
│  │          Business Logic Layer                │  │
│  │  (React Apps + Component Logic)              │  │
│  │                                               │  │
│  │  • app.js (Landing page logic)               │  │
│  │  • login-app.js (Login logic)                │  │
│  │  • student-app.js (Student features)         │  │
│  │  • faculty-app.js (Faculty features)         │  │
│  └──────────────────────────────────────────────┘  │
│                      ↓                               │
│  ┌──────────────────────────────────────────────┐  │
│  │         Component Layer                      │  │
│  │  (Reusable React Components)                 │  │
│  │                                               │  │
│  │  • Navbar, Sidebar, ThemeToggle              │  │
│  │  • StatCard, RequestCard, DocumentCard       │  │
│  │  • ApprovalProgress                          │  │
│  └──────────────────────────────────────────────┘  │
│                      ↓                               │
│  ┌──────────────────────────────────────────────┐  │
│  │         Utility Layer                        │  │
│  │  (Helpers & Services)                        │  │
│  │                                               │  │
│  │  • dataManager.js (Data & Storage)           │  │
│  │  • themeManager.js (Theme Context)           │  │
│  └──────────────────────────────────────────────┘  │
│                      ↓                               │
│  ┌──────────────────────────────────────────────┐  │
│  │         Data Layer                           │  │
│  │  (LocalStorage)                              │  │
│  │                                               │  │
│  │  • Requests                                  │  │
│  │  • Documents                                 │  │
│  │  • User Sessions                             │  │
│  │  • Theme Preference                          │  │
│  └──────────────────────────────────────────────┘  │
│                                                       │
└─────────────────────────────────────────────────────┘
```

---

## Component Hierarchy

```
┌─ App (Landing Page)
│  └─ Navbar
│  └─ Hero Section
│  └─ Features Section
│  └─ CTA Section
│  └─ Footer

├─ LoginApp
│  └─ Role Selector (Student/Faculty)
│  └─ Login Form
│  └─ Google OAuth Button
│  └─ Registration Link

├─ StudentApp
│  ├─ Sidebar (Student Menu)
│  ├─ Dashboard
│  │  ├─ StatCard (4x)
│  │  ├─ Recent Requests List
│  │  └─ Documents Status
│  ├─ My Profile
│  ├─ Upload Documents
│  │  ├─ Document Upload Modal
│  │  └─ Progress Indicator
│  ├─ Create Request
│  │  └─ Faculty Selection
│  ├─ Approval Status
│  │  └─ ApprovalProgress
│  ├─ Request History
│  └─ Document Preview Modal

└─ FacultyApp
   ├─ Sidebar (Faculty Menu)
   ├─ Dashboard
   │  ├─ StatCard (4x)
   │  └─ Request Inbox Table
   ├─ Request Details
   │  ├─ Student Information
   │  ├─ Document List (DocumentCard)
   │  └─ Approve/Reject Actions
   ├─ Student Directory
   │  └─ Student Cards
   ├─ Verified Documents
   │  └─ Document List (DocumentCard)
   └─ Approved Requests
```

---

## Data Flow Architecture

### Student Request Flow

```
┌─────────────────┐
│  Student Login  │
└────────┬────────┘
         │
         ↓
┌────────────────────────┐
│  Set Current User      │
│  (localStorage)        │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Load Student Data     │
│  • Documents           │
│  • Requests            │
│  • Profile             │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Display Dashboard     │
│  • Stats               │
│  • Activity            │
│  • Quick Actions       │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Create/View Request   │
│  • Select Faculty      │
│  • Add Message         │
│  • Submit              │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Update localStorage   │
│  • New Request         │
│  • Refresh Data        │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Track Progress        │
│  • View Status         │
│  • Monitor Approval    │
└────────────────────────┘
```

### Faculty Review Flow

```
┌─────────────────┐
│  Faculty Login  │
└────────┬────────┘
         │
         ↓
┌────────────────────────┐
│  Set Current User      │
│  (localStorage)        │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Load Faculty Data     │
│  • Pending Requests    │
│  • Students            │
│  • Verified Docs       │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Display Dashboard     │
│  • Request Inbox       │
│  • Stats               │
│  • Quick Actions       │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Review Request        │
│  • Student Details     │
│  • Documents           │
│  • Request Reason      │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Make Decision         │
│  • Approve/Reject      │
│  • Add Comments        │
│  • Confirm             │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Update localStorage   │
│  • Request Status      │
│  • Refresh Data        │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Display Confirmation  │
│  • Success Message     │
│  • Redirect to List    │
└────────────────────────┘
```

---

## State Management

### Component State

Each app component manages:

```javascript
// Student App State
{
  activePage: string,           // Current page
  currentUser: object,          // Logged-in user
  myRequests: array,            // Student's requests
  documents: array,             // Uploaded documents
  mobileMenuOpen: boolean,      // Mobile sidebar
  notification: object,         // Toast message
  selectedDocType: string,      // Selected document
  showUploadModal: boolean,     // Upload modal
  showDocPreview: boolean,      // Preview modal
  uploadProgress: number,       // Upload %, 0-100
  selectedDoc: object           // Preview document
}

// Faculty App State
{
  activePage: string,           // Current page
  currentUser: object,          // Logged-in user
  pendingRequests: array,       // Requests to review
  students: array,              // Student directory
  verifiedDocs: array,          // Verified documents
  mobileMenuOpen: boolean,      // Mobile sidebar
  selectedRequest: object       // Selected request
}
```

### Context State

```javascript
// Theme Context
{
  theme: 'light' | 'dark',
  toggleTheme: function
}
```

### Local Storage State

```javascript
// localStorage Keys
campus_tc_current_user    → Current session user
campus_tc_requests        → All requests array
campus_tc_documents       → All documents array
campus_tc_students        → Student directory
theme                     → Theme preference
```

---

## Data Structures

### User Object
```javascript
{
  id: string,              // Unique identifier
  name: string,            // Full name
  email: string,           // Email address
  role: 'student'|'faculty', // User role
  dept: string,            // Department
  year?: string            // Academic year (student only)
}
```

### Request Object
```javascript
{
  id: string,              // Unique request ID (REQ-timestamp)
  studentId: string,       // Student reference
  studentName: string,     // Student's name
  facultyId: string,       // Faculty reference
  facultyName: string,     // Faculty's name
  dept: string,            // Department
  type: string,            // Request type (e.g., "TC")
  reason: string,          // Request reason/message
  status: 'Pending'|'Approved'|'Rejected',
  createdAt: string        // Creation date
}
```

### Document Object
```javascript
{
  id: number,              // Unique document ID
  type: string,            // Document type
  name: string,            // Display name
  status: 'pending'|'uploaded'|'verified'|'rejected',
  fileName?: string,       // Uploaded file name
  date?: string,           // Upload date
  url?: string,            // File URL/preview
  studentId: string,       // Student reference
  studentName: string,     // Student name
  comments?: string        // Faculty comments
}
```

---

## Technology Stack

### Frontend
- **React 18**: UI framework
- **Tailwind CSS**: Styling
- **Lucide Icons**: Icon library
- **Babel Standalone**: JSX compilation

### Storage
- **LocalStorage**: Data persistence
- **Session Storage**: Temporary data

### Build
- **No build process**: Runs directly in browser
- **CDN resources**: Loaded from CDN
- **Babel runtime**: In-browser compilation

---

## File Structure & Responsibilities

```
components/
├── Navbar.js              - Top navigation component
├── Sidebar.js             - Side navigation component
├── ThemeToggle.js         - Dark mode toggle
├── StatCard.js            - Dashboard stat card
├── RequestCard.js         - Request display card
├── DocumentCard.js        - Document card component
└── ApprovalProgress.js    - Progress visualization

utils/
├── dataManager.js         - Data management & storage
│   ├── Mock data (faculty, students, documents)
│   ├── User session management
│   ├── Request CRUD operations
│   ├── Document management
│   └── localStorage helpers
└── themeManager.js        - Theme context provider
    └── Dark/light mode management

Pages/
├── index.html             - Landing page HTML
├── login.html             - Login page HTML
├── student-dashboard.html - Student portal HTML
└── faculty-dashboard.html - Faculty portal HTML

Apps/
├── app.js                 - Landing page React app
├── login-app.js           - Login React app
├── student-app.js         - Student portal React app
└── faculty-app.js         - Faculty portal React app
```

---

## Request Lifecycle

```
1. CREATION
   ├─ Student selects faculty
   ├─ Adds message/reason
   └─ Submits request
         ↓
2. STORAGE
   ├─ Save to localStorage
   ├─ Generate unique ID
   └─ Set status: "Pending"
         ↓
3. DISPLAY
   ├─ Show in faculty inbox
   ├─ Add to student history
   └─ Update statistics
         ↓
4. REVIEW
   ├─ Faculty views request
   ├─ Reviews documents
   └─ Adds comments
         ↓
5. DECISION
   ├─ Faculty clicks Approve/Reject
   ├─ Status updates
   ├─ Comments saved
   └─ Student notified
         ↓
6. COMPLETION
   ├─ Request marked complete
   ├─ Move to history
   ├─ Update statistics
   └─ Archive for records
```

---

## Theme Architecture

### Theme System
```
HTML Element (document.documentElement)
    ↓
Add/Remove 'dark' class
    ↓
Tailwind CSS processes:
  - dark:bg-slate-900
  - dark:text-white
  - dark:border-slate-700
    ↓
Components re-render
    ↓
Theme preference saved to localStorage
```

### Theme Context
```javascript
ThemeProvider (Context)
    ↓
Wraps App Components
    ↓
Provides: { theme, toggleTheme }
    ↓
ThemeToggle Component
    ↓
Updates document.documentElement.classList
    ↓
All Components respond via Tailwind classes
```

---

## Responsive Design Architecture

### Breakpoints
```
Mobile:          < 640px   (sm)
Tablet:          640-1024px (md, lg)
Desktop:        > 1024px    (lg, xl)
Large Desktop:  > 1280px    (2xl)
```

### Responsive Components
```
Navbar
├─ Desktop: Full horizontal menu
└─ Mobile: Hamburger menu

Sidebar
├─ Desktop: Fixed left sidebar
└─ Mobile: Overlay sidebar (off-canvas)

Layout
├─ Desktop: Multi-column grid
└─ Mobile: Single column layout

Tables
├─ Desktop: Full table display
└─ Mobile: Card layout (stacked)
```

---

## Component Communication

### Props Flow
```
App
  ↓
├─ Sidebar (props: activePage, onNavigate)
├─ MainContent (props: activePage, currentUser)
│   ├─ Dashboard (props: data)
│   ├─ Profile (props: user)
│   ├─ Requests (props: requests, onAction)
│   └─ Documents (props: documents, onAction)
└─ Modal (props: open, onClose, data)
```

### Event Handlers
```
onClick → Handler Function
  ↓
Update Component State
  ↓
Update localStorage
  ↓
Re-render Component
  ↓
Show Notification
```

---

## Performance Optimization

### Strategies
1. **Minimal Re-renders**: Only on state changes
2. **Component Splitting**: Smaller components
3. **LocalStorage Caching**: Fast data access
4. **Lazy Loading**: Load on demand
5. **CSS Optimization**: Tailwind JIT

### Metrics
- **Load Time**: < 2 seconds
- **Interaction**: Instant (localStorage)
- **Animation**: Smooth 60fps
- **Memory**: Minimal footprint

---

## Security Considerations

### Current Implementation
- ✅ localStorage for data persistence
- ✅ Session isolation per user
- ✅ Role-based access control
- ✅ No external API calls

### Future Enhancements
- 🔒 JWT token authentication
- 🔒 Password hashing
- 🔒 HTTPS encryption
- 🔒 API rate limiting
- 🔒 Input validation
- 🔒 SQL injection prevention

---

## Scalability Considerations

### Current Limitations
- localStorage max: ~5-10MB
- Single browser/device
- No server sync
- No real-time updates

### Future Scaling
- Move to backend database
- Implement real API
- WebSocket for real-time
- Distributed caching
- Load balancing

---

## Testing Architecture

### Unit Testing
```
Components/
├── Navbar.test.js
├── Sidebar.test.js
├── StatCard.test.js
└── ...test.js

Utils/
├── dataManager.test.js
└── themeManager.test.js
```

### Integration Testing
```
Workflows/
├── StudentFlow.test.js
├── FacultyFlow.test.js
└── AuthFlow.test.js
```

### E2E Testing
```
E2E/
├── Landing.test.js
├── Login.test.js
├── StudentDashboard.test.js
└── FacultyDashboard.test.js
```

---

## Deployment Architecture

### Static Site
```
Server/CDN
    ↓
Serve HTML files
    ↓
Load React/Babel from CDN
    ↓
Tailwind CSS from CDN
    ↓
Browser renders
    ↓
React hydrates
    ↓
Fully functional app
```

### Hosting Options
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront
- Firebase Hosting

---

## Future Architecture Enhancements

### Backend Integration
```
Frontend (React)
    ↓ (HTTPS)
↔ API Gateway
    ↓
  Backend (Node/Express)
    ↓
  Database (MongoDB)
    ↓
  Cache Layer (Redis)
```

### Microservices
```
Auth Service
Request Service
Document Service
Notification Service
Analytics Service
```

### Real-time Updates
```
WebSocket Server
    ↓
Pub/Sub System
    ↓
Connected Clients
    ↓
Instant Updates
```

---

## Documentation Map

- **README.md**: Complete documentation
- **QUICKSTART.md**: Quick setup guide
- **FEATURES.md**: Feature documentation
- **ARCHITECTURE.md**: This file
- **CODE COMMENTS**: Inline documentation

---

## Summary

The Campus TC Approval System uses a modern, layered architecture that separates concerns and enables easy maintenance and scalability. The component-based React architecture with localStorage backend provides a solid foundation for both current functionality and future enhancements.

**Key Architectural Principles**:
- ✅ Component-driven development
- ✅ Separation of concerns
- ✅ State management
- ✅ Responsive design
- ✅ Accessibility
- ✅ Performance
- ✅ Scalability

The architecture is designed to be:
- **Maintainable**: Clear structure and naming
- **Extensible**: Easy to add features
- **Testable**: Independent components
- **Performant**: Optimized rendering
- **Scalable**: Ready for backend integration
