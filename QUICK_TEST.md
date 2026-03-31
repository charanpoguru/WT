# Quick Testing Guide

## 🔗 Access URLs

```
Landing Page:     http://localhost:8000/index.html
Login Page:       http://localhost:8000/login.html
Faculty App:      Accessible after login as faculty
Student App:      Accessible after login as student
```

## 👤 Demo Credentials

### Student Login
```
Email:     alex@example.com
Password:  password
```

### Faculty Login
```
Email:     sarah@example.com
Password:  password
```

---

## ✅ Test Scenarios

### Test 1: Document Upload & Validation (5 min)

**Steps:**
1. Go to `http://localhost:8000/login.html`
2. Login as student (alex@example.com / password)
3. Click "Upload Documents" in sidebar
4. Notice red alert icons on Aadhaar, Bonafide, Fee Receipt (required docs)
5. Try to click "Create Request" in sidebar
6. Notice button is disabled with message about documents
7. Upload all 3 required documents
8. Now "Create Request" button should be enabled
9. Delete one document and watch button disable again

**Expected Results:**
- ✓ Required documents clearly marked
- ✓ Send button disabled until all required docs uploaded
- ✓ Real-time validation feedback

---

### Test 2: Faculty Request Management (5 min)

**Steps:**
1. Go to `http://localhost:8000/login.html`
2. Login as faculty (sarah@example.com / password)
3. Click "Requests" in sidebar (first menu item)
4. See list of student TC requests with:
   - Student Name
   - Student ID
   - Department
   - Date submitted
   - Status badge (Pending/Approved/Rejected)
5. Type a student name in search box
6. Requests filter in real-time
7. Click "Approve" or "Reject" button
8. Status updates immediately
9. Click "Details" to see full request info

**Expected Results:**
- ✓ Request list loads with all submissions
- ✓ Search filters results instantly
- ✓ Approve/Reject buttons work
- ✓ Status badges update

---

### Test 3: Faculty Student Search (3 min)

**Steps:**
1. In faculty portal, click "Students" sidebar menu
2. See searchable list of all students
3. Type a name in search box
4. List filters by name/ID/email
5. Use department dropdown filter
6. Results update based on both filters

**Expected Results:**
- ✓ Search filters by name, ID, email
- ✓ Dropdown filter works
- ✓ Both filters work together
- ✓ Instant results

---

### Test 4: Sticky Navigation Bar (2 min)

**Steps:**
1. Go to `http://localhost:8000/index.html`
2. Page loads with transparent navbar
3. Scroll down slowly
4. At 10px scroll, navbar background appears
5. Navbar becomes opaque with shadow
6. Scroll back to top
7. Navbar returns to transparent state

**Expected Results:**
- ✓ Navbar is sticky (doesn't scroll away)
- ✓ Smooth transition on scroll
- ✓ Shadow appears on scroll
- ✓ Responsive at top of page

---

### Test 5: Dark Mode Toggle (2 min)

**Steps:**
1. Go to any page (landing or portal)
2. Find moon/sun icon in navbar or profile area
3. Click to toggle dark mode
4. All colors invert smoothly
5. Icons still visible in both modes
6. Text contrast maintained
7. Cards and backgrounds update

**Expected Results:**
- ✓ Dark mode works everywhere
- ✓ No elements become unreadable
- ✓ Icons visible in both themes
- ✓ Smooth transition (no flashing)

---

### Test 6: Mobile Responsiveness (3 min)

**Steps:**
1. Open any page on desktop
2. Press F12 to open developer tools
3. Click device toggle (mobile view)
4. Select mobile device (iPhone 12)
5. Sidebar should collapse/hide
6. Click hamburger menu to open sidebar
7. All features work on mobile
8. Resize to tablet size
9. Layout adjusts properly

**Expected Results:**
- ✓ Sidebar collapses on mobile
- ✓ Hamburger menu works
- ✓ Content readable on small screens
- ✓ Buttons/inputs easy to tap
- ✓ Tablet layout is optimal

---

### Test 7: Icons Display (2 min)

**Steps:**
1. Open any page in portal
2. Look for icons in:
   - Navbar (graduation cap logo)
   - Sidebar menu items (dashboard, inbox, users, user, file, send)
   - Cards and buttons
   - Status indicators
3. All icons should be small image icons
4. Icons should be visible in both light and dark modes

**Expected Results:**
- ✓ All icons render as images
- ✓ Icons are consistent size
- ✓ Icons match their purpose
- ✓ No placeholder text (like "icon-*")

---

### Test 8: Profile Pages (2 min)

**Steps:**
1. In faculty portal, click "Profile" sidebar menu
2. See faculty profile information
3. Profile shows name, department, email, role
4. Similar test for student profile
5. Check that info is accurate

**Expected Results:**
- ✓ Profile page shows correct info
- ✓ Data matches login user
- ✓ Layout is clean and organized

---

## 🐛 Troubleshooting

### If Server Not Running
```bash
# Check if server is running
ps aux | grep http.server

# Kill existing server (if needed)
pkill -f "http.server"

# Start new server on port 8000
cd /home/user/Desktop/tcccc
python3 -m http.server 8000
```

### If Icons Not Showing
- Check if `lib/lucide.css` exists
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for CSS errors
- Make sure all lib files are in `/lib/` directory

### If Pages Not Loading
- Check if server is running
- Verify URL is correct (http:// not https://)
- Check port (should be 8000)
- Clear browser cache

### If Dark Mode Not Working
- Check ThemeProvider is wrapping the app
- Verify `lib/tailwindcss.min.js` is loaded
- Check console for JavaScript errors

### If Documents Don't Save
- Check if localStorage is enabled
- Check browser console for errors
- Try incognito/private mode
- Check browser storage quota

---

## 📊 Feature Checklist

### Navigation & UI
- [ ] Sticky navbar with scroll detection
- [ ] Sidebar with role-based menus
- [ ] Dark mode toggle
- [ ] Mobile responsive layout
- [ ] Smooth transitions and animations

### Student Features
- [ ] Document upload with required indicators
- [ ] Document validation before request
- [ ] Create TC request
- [ ] View request history
- [ ] View profile

### Faculty Features
- [ ] View all student requests
- [ ] Search requests by name/ID
- [ ] Approve/Reject requests
- [ ] View request details
- [ ] Search students
- [ ] Filter students by department
- [ ] View student profiles

### Icons & Styling
- [ ] All icons display correctly
- [ ] Colors are professional
- [ ] Hover effects work
- [ ] Dark mode colors are readable
- [ ] Mobile layout is responsive

---

## 🎯 Success Criteria

**All items must pass for system to be "ready":**

✅ Navigation works on all pages
✅ Document upload prevents invalid requests
✅ Faculty can approve/reject requests
✅ Search filters work in real-time
✅ Icons display correctly
✅ Dark mode toggle works
✅ Mobile layout responsive
✅ No console errors
✅ Smooth animations
✅ Data persists on refresh

---

## 📞 Support

If you encounter any issues:

1. Check browser console (F12 → Console tab)
2. Look for red error messages
3. Check if server is running on port 8000
4. Verify all files in `/lib/` directory
5. Clear browser cache and reload
6. Try in incognito/private mode

---

**System Ready for Testing: ✅ YES**

All 10 improvements are implemented and ready to demonstrate.
