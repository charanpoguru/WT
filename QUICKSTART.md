# Quick Start Guide - Campus TC Approval System

## ⚡ 30 Second Setup

### Option 1: Open Directly
1. Double-click `index.html` in your file explorer
2. Click "Login Portal"
3. Choose Student or Faculty
4. Explore the dashboards!

### Option 2: Local Server (Recommended)

**Windows:**
```bash
# Open Command Prompt in project folder
python -m http.server 8000
# Then open: http://localhost:8000
```

**Mac/Linux:**
```bash
# Open Terminal in project folder
python3 -m http.server 8000
# Then open: http://localhost:8000
```

**Using Node.js:**
```bash
npx http-server
# Then open: http://localhost:8080
```

---

## 🔑 Login Credentials

### Student Portal
- Role: **Student**
- Password: **(any password)**

### Faculty Portal
- Role: **Faculty**
- Password: **(any password)**

---

## 📂 Project Files Overview

```
tcccc/
├── index.html                 ← Start here (Landing page)
├── login.html                 ← Login page
├── student-dashboard.html     ← Student portal
├── faculty-dashboard.html     ← Faculty portal
│
├── app.js                     ← Landing page logic
├── login-app.js               ← Login logic
├── student-app.js             ← Student features
├── faculty-app.js             ← Faculty features
│
├── components/
│   ├── Navbar.js              ← Top navigation
│   ├── Sidebar.js             ← Side navigation
│   ├── ThemeToggle.js         ← Dark mode toggle
│   ├── StatCard.js            ← Stat cards
│   ├── RequestCard.js         ← Request display
│   ├── DocumentCard.js        ← Document management
│   └── ApprovalProgress.js    ← Progress tracker
│
└── utils/
    ├── dataManager.js         ← Data & storage
    └── themeManager.js        ← Theme system
```

---

## 🎯 Key Features

### ✨ For Students
- 📊 Dashboard with quick stats
- 📄 Upload and manage documents
- 📮 Create approval requests
- 📈 Track approval progress
- 📋 View request history

### ✨ For Faculty
- 📥 View pending requests
- 👥 Browse student directory
- ✅ Approve/Reject requests
- 📄 Verify documents
- 📊 View statistics

---

## 🌙 Dark Mode

- **Toggle**: Click the sun/moon icon in top-right corner
- **Auto-detect**: Automatically matches your system theme on first visit
- **Persistent**: Your choice is saved

---

## 🎨 Modern UI Features

✅ Responsive design (works on mobile, tablet, desktop)  
✅ Smooth animations and transitions  
✅ Dark mode support  
✅ Card-based layouts  
✅ Status badges and progress indicators  
✅ Professional color scheme  

---

## 📊 Demo Data

The system includes mock data for testing:

**Students:**
- Alex Student (Computer Science)
- Maria Garcia (Electrical Engineering)
- John Doe (Mechanical Engineering)
- Samantha Lee (Computer Science)

**Faculty:**
- Dr. Sarah Wilson (Class Advisor)
- Prof. Alan Turing (Head of Department)
- Dr. James Principal (Principal)
- Mrs. Emily Librarian (Librarian)

**Documents:**
- No Dues Certificate
- College ID Card
- Semester Marksheets
- Internship Certificate

---

## 🔧 Customization

### Change Colors
Edit the color values in HTML head:
```javascript
tailwind.config = {
  theme: {
    extend: {
      colors: {
        slate: { 850: '#151e2e', 900: '#0f172a' }
      }
    }
  }
}
```

### Add More Faculty
Edit `utils/dataManager.js`:
```javascript
const MOCK_FACULTY = [
  // Add your faculty here
];
```

### Modify Data
All mock data is in `utils/dataManager.js` - easy to customize!

---

## ⚙️ Browser Requirements

- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- localStorage enabled
- Cookie support (optional)

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Page looks broken** | Hard refresh: `Ctrl+Shift+R` |
| **Dark mode won't work** | Check browser console, enable localStorage |
| **Can't login** | Clear: `localStorage.clear()` in console |
| **Components missing** | Check all files are in correct folders |

---

## 📱 Mobile Usage

The application is fully responsive:
- ✅ Mobile phone (portrait & landscape)
- ✅ Tablet
- ✅ Desktop
- ✅ Large screens

Sidebar automatically becomes a hamburger menu on mobile!

---

## 🎓 Learning Resources

- **React Basics**: Check component structure in `components/`
- **Tailwind CSS**: All styling uses Tailwind classes
- **LocalStorage**: See `utils/dataManager.js` for implementation
- **Theme System**: Check `utils/themeManager.js`

---

## 📞 Common Actions

### View Student Dashboard
1. Go to index.html → "Login Portal"
2. Select "Student"
3. Click "Sign In"

### View Faculty Dashboard
1. Go to index.html → "Login Portal"
2. Select "Faculty"
3. Click "Sign In"

### Create a Request (Student)
1. Click "Create Request" in sidebar
2. Select faculty member
3. Click "Send Request"

### Approve a Request (Faculty)
1. Click "Dashboard" to view requests
2. Click "View" on a pending request
3. Click "Approve" or "Reject"

### Toggle Dark Mode
1. Click the sun/moon icon (top-right)
2. Theme changes instantly
3. Choice is saved automatically

---

## 🚀 Next Steps

1. **Explore the UI**: Click around and try all features
2. **Create requests**: See how the system works
3. **Test dark mode**: Toggle and see all components respond
4. **Customize**: Modify mock data and styling
5. **Integrate backend**: When ready, connect to real APIs

---

## 💡 Tips & Tricks

- **localStorage**: All data is stored locally - perfect for offline testing
- **No refresh needed**: Instant feedback on actions
- **Mobile friendly**: Works great on all devices
- **Dark mode**: Optimized for eye comfort in low light
- **Fast**: No server needed, everything runs in browser

---

## 📝 Notes

- This is a **demo application** using mock data
- All data is stored in **browser's localStorage**
- No server or backend required
- Perfect for **prototyping** and **learning**
- Ready for **backend integration**

---

## 🎉 You're All Set!

Start exploring the Campus TC Approval System. Happy learning! 🚀

**Questions?** Check the main [README.md](./README.md) for detailed documentation.
