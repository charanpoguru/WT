# Campus TC Approval System

A modern, full-featured web application for managing Transfer Certificate (TC) approval requests digitally. Built with React, Tailwind CSS, and localStorage for a smooth, responsive user experience.

## 🎯 Overview

Campus TC Approval System streamlines the process of requesting and approving Transfer Certificates between students and faculty. It eliminates manual paperwork and provides real-time tracking of application status with a professional, dark-mode-enabled interface.

### Key Features

✅ **Two-Portal System**: Separate dashboards for students and faculty  
✅ **Modern Dark Theme**: Full dark/light mode support with persistent storage  
✅ **Document Management**: Upload, view, and manage certificates and required documents  
✅ **Request Tracking**: Real-time approval status with progress visualization  
✅ **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices  
✅ **Role-Based Access**: Student and faculty-specific features and permissions  
✅ **Mock Authentication**: Easy login system with demo credentials

---

## 📁 Project Structure

```
tcccc/
├── index.html                    # Landing page
├── login.html                    # Login portal
├── student-dashboard.html        # Student dashboard
├── faculty-dashboard.html        # Faculty dashboard
│
├── app.js                        # Landing page React app
├── login-app.js                  # Login React app
├── student-app.js                # Student dashboard React app
├── faculty-app.js                # Faculty dashboard React app
│
├── components/
│   ├── Navbar.js                 # Top navigation bar
│   ├── Sidebar.js                # Sidebar navigation
│   ├── ThemeToggle.js            # Dark/Light mode toggle
│   ├── StatCard.js               # Dashboard statistics cards
│   ├── RequestCard.js            # Request display card
│   ├── DocumentCard.js           # Document management card
│   └── ApprovalProgress.js       # Progress tracker component
│
├── utils/
│   ├── dataManager.js            # Mock data & localStorage management
│   └── themeManager.js           # Theme context provider
│
└── trickle/
    ├── assets/                   # Design assets
    └── notes/                    # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- No backend server or installation required
- Works entirely in the browser using localStorage

### Installation

1. **Clone or extract the project**:
   ```bash
   cd tcccc
   ```

2. **Open in browser**:
   - Double-click `index.html` to open the landing page
   - Or serve with a local server (recommended):
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Python 2
     python -m SimpleHTTPServer 8000
     
     # Using Node.js with http-server
     npx http-server
     ```

3. **Access the application**:
   - Open `http://localhost:8000` in your browser
   - Navigate to the landing page and click "Login Portal"

---

## 🔐 Demo Credentials

### Student Login
- **Role**: Student
- **Auto-filled Email**: `alex@univ.edu`
- **Password**: Any password (demo mode)

### Faculty Login
- **Role**: Faculty
- **Auto-filled Email**: `faculty@univ.edu`
- **Password**: Any password (demo mode)

---

## 🎨 Features Overview

### 📊 Student Portal

#### Dashboard
- Quick statistics on request status
- Uploaded documents overview
- Recent request activity
- One-click access to all features

#### My Profile
- View and manage student information
- Personal details and department info
- User ID and role display

#### Upload Documents
- Upload required certificates and documents
- Support for PDF, JPG, PNG formats
- Upload progress indication
- Document status tracking (Pending/Uploaded/Verified)

#### Create Request
- Select faculty members for approval
- Add request reason/message
- Track request to multiple approvers
- One-click faculty selection

#### Approval Status
- Real-time approval progress tracking
- Visual progress bar
- Detailed approval workflow stages
- Request history

#### Request History
- View all past requests
- Filter by status
- Sort by date
- Detailed request information

### 👨‍🏫 Faculty Portal

#### Dashboard
- Quick statistics on pending requests
- Student directory overview
- Verified documents count
- Recent request activity

#### Request Inbox
- View all pending approval requests
- Quick action buttons
- Request prioritization
- Search and filter options

#### Student Directory
- Browse all student profiles
- View student details
- Department and year information
- Contact information

#### Verified Documents
- View all verified student documents
- Document type and verification date
- Download verified documents
- Audit trail

#### Request Management
- Approve/Reject requests
- Add comments on requests
- View document attachments
- Manage multiple requests efficiently

---

## 🎭 Theme System

### Dark Mode Toggle

The application includes a complete dark mode system:

- **Toggle Location**: Top-right corner of navbar
- **Auto Detection**: Respects system preference on first visit
- **Persistence**: Theme choice saved in localStorage
- **Complete Coverage**: All components support dark mode

### Theme Features

- 🌙 Smooth transitions between light and dark modes
- 🎨 Optimized colors for both themes
- ♿ Proper contrast ratios for accessibility
- 📱 Consistent styling across all devices

---

## 🧩 Component Library

### Core Components

#### `Navbar.js`
- Fixed navigation bar with logo
- Theme toggle button
- Mobile hamburger menu
- Navigation links
- Responsive design

#### `Sidebar.js`
- Collapsible sidebar navigation
- Role-specific menu items
- Active page highlighting
- Mobile overlay support
- User profile card
- Sign out button

#### `ThemeToggle.js`
- Simple theme toggle button
- Sun/Moon icons
- Smooth transitions
- Context-aware styling

#### `StatCard.js`
- Dashboard statistics card
- Icon display
- Color-coded themes
- Subtext support
- Hover effects

#### `RequestCard.js`
- Request information display
- Status badge with icon
- Compact and full modes
- Action buttons
- Date information

#### `DocumentCard.js`
- Document type display
- Status badge
- File information
- Action buttons (View, Download, Delete)
- Faculty verification options

#### `ApprovalProgress.js`
- Multi-stage approval visualization
- Progress bar
- Stage indicators
- Status icons
- Completion tracking

---

## 🔄 Data Management

### localStorage Schema

The application uses localStorage for data persistence:

```javascript
// User Session
campus_tc_current_user: {
  role: 'student' | 'faculty',
  email: string,
  name: string,
  id: string,
  dept: string
}

// Requests
campus_tc_requests: Array<{
  id: string,
  studentId: string,
  studentName: string,
  facultyId: string,
  facultyName: string,
  dept: string,
  reason: string,
  type: string,
  status: 'Pending' | 'Approved' | 'Rejected',
  createdAt: string
}>
```

### Mock Data

The application includes comprehensive mock data:

- **4 Faculty Members**: Different roles and departments
- **4 Student Profiles**: Various departments and years
- **4 Sample Documents**: Different types and statuses

---

## 🎨 Styling & Design

### Design System

- **Color Palette**: Indigo primary, slate neutrals, status colors
- **Typography**: Clear hierarchy with semantic sizes
- **Spacing**: Consistent 4px-based spacing system
- **Shadows**: Subtle elevation system
- **Borders**: Soft borders with dark mode variants

### Tailwind CSS

- Complete Tailwind CSS setup
- Custom configuration for:
  - Extended colors (slate-850, slate-900)
  - Custom animations (fade-in-up, slide-in-right)
  - Dark mode class strategy

### Responsive Breakpoints

- Mobile: `< 640px`
- Tablet: `640px - 1024px`
- Desktop: `> 1024px`
- Large Desktop: `> 1280px`

---

## 🎯 User Workflows

### Student Request Flow

1. **Login** → Enter credentials
2. **Dashboard** → View quick stats
3. **Create Request** → Select faculty members
4. **Monitor Progress** → Track approval status
5. **View History** → Review past requests

### Faculty Review Flow

1. **Login** → Access faculty dashboard
2. **View Inbox** → See pending requests
3. **Review Request** → Examine student details and documents
4. **Make Decision** → Approve or reject
5. **Track History** → Monitor all decisions

---

## 🔧 Configuration

### Theme Configuration

Located in HTML head sections:

```javascript
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: { 850: '#151e2e', 900: '#0f172a' }
      }
    }
  }
}
```

### Local Storage Keys

All keys are defined in `utils/dataManager.js`:

```javascript
const STORAGE_KEYS = {
  USERS: 'campus_tc_users',
  REQUESTS: 'campus_tc_requests',
  DOCUMENTS: 'campus_tc_documents',
  CURRENT_USER: 'campus_tc_current_user',
  STUDENTS: 'campus_tc_students'
};
```

---

## 🚀 Performance

- **No Build Process**: Runs directly in browser
- **Fast Load Times**: Minimal external dependencies
- **Efficient Rendering**: Optimized React components
- **LocalStorage**: Instant data access
- **CDN Resources**: Loaded from fast CDN servers

---

## ♿ Accessibility

- Semantic HTML structure
- ARIA labels where needed
- Keyboard navigation support
- Proper contrast ratios (WCAG AA)
- Focus indicators for interactive elements
- Screen reader friendly

---

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🔮 Future Enhancements

Potential features for future development:

- [ ] Backend API integration
- [ ] Email notifications
- [ ] PDF export of documents
- [ ] Advanced search and filtering
- [ ] Role hierarchy and delegation
- [ ] Bulk operations
- [ ] Analytics dashboard
- [ ] Audit logs
- [ ] File compression
- [ ] Real-time updates with WebSockets

---

## 📄 File Descriptions

### HTML Files

| File | Purpose |
|------|---------|
| `index.html` | Landing page with features overview |
| `login.html` | Login portal with role selection |
| `student-dashboard.html` | Student dashboard container |
| `faculty-dashboard.html` | Faculty dashboard container |

### JavaScript Apps

| File | Purpose |
|------|---------|
| `app.js` | Landing page React component |
| `login-app.js` | Login form and authentication |
| `student-app.js` | Student dashboard and features |
| `faculty-app.js` | Faculty dashboard and features |

### Components

| File | Purpose |
|------|---------|
| `Navbar.js` | Navigation bar component |
| `Sidebar.js` | Side navigation component |
| `ThemeToggle.js` | Dark mode toggle |
| `StatCard.js` | Dashboard stat cards |
| `RequestCard.js` | Request display |
| `DocumentCard.js` | Document management |
| `ApprovalProgress.js` | Progress visualization |

### Utilities

| File | Purpose |
|------|---------|
| `dataManager.js` | Mock data and localStorage |
| `themeManager.js` | Theme context provider |

---

## 🤝 Contributing

To customize or extend this project:

1. Modify component files in `components/`
2. Update logic in `*-app.js` files
3. Add new components as needed
4. Update `dataManager.js` for new data structures

---

## 📝 License

This project is provided as-is for educational and demonstration purposes.

---

## 🆘 Troubleshooting

### Theme not persisting
- Check if localStorage is enabled
- Clear browser cache and reload
- Check browser's privacy settings

### Components not displaying
- Ensure all script files are loaded
- Check browser console for errors
- Verify file paths are correct

### Login not working
- Clear localStorage: `localStorage.clear()`
- Reload the page
- Use demo credentials provided

### Styling issues
- Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Check if Tailwind CSS is loaded
- Verify dark mode class on `<html>` element

---

## 📧 Support

For issues or questions:
- Check the component documentation
- Review the mock data in `dataManager.js`
- Inspect browser console for error messages
- Verify all files are present in correct directories

---

## 🎉 Enjoy!

The Campus TC Approval System is ready to use. Start by opening `index.html` in your browser and exploring the features!

**Happy coding! 🚀**
