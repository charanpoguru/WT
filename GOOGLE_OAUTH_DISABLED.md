# Login Guide - Google OAuth Disabled

## ✅ What Changed
Google OAuth has been disabled due to OAuth configuration requirements. The system now uses simple email/password login which works in demo mode.

## 📝 How to Login

### **Student Login**
1. Go to: `http://localhost:8000/login.html`
2. Click **Student** tab
3. Use any of these emails:
   - `r220xxx@rguktrkv.ac.in` (or any `@rguktrkv.ac.in` email)
   - `yourname@gmail.com` (or any Gmail address)
4. Password: `password` (or any password - demo mode)
5. Click **Sign In**

### **Faculty Login**
1. Go to: `http://localhost:8000/login.html`
2. Click **Faculty** tab
3. Use one of these emails:
   - `sarah.w@univ.edu` (Dr. Sarah Wilson)
   - `alan.t@univ.edu` (Prof. Alan Turing)
   - `principal@univ.edu` (Dr. James Principal)
   - `library@univ.edu` (Mrs. Emily Librarian)
4. Password: `password` (or any password - demo mode)
5. Click **Sign In**

## ✨ Demo Mode Features
- No Google OAuth required
- No OAuth configuration needed
- Works with any password
- Instant login
- Perfect for testing

## 🔧 If You Need Google OAuth Later
To enable Google OAuth in production:
1. Create a Google Cloud Console project
2. Configure OAuth 2.0 credentials
3. Set authorized redirect URIs to your domain
4. Update the Client ID in `frontend/login.html`
5. Uncomment the Google OAuth code in `frontend/login-app.js`

For now, the system is fully functional with email/password login!
