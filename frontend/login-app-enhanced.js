// Enhanced Login Application with JWT Authentication
// This file shows how to properly implement login with JWT token handling
// Include this as a reference for the frontend/login-app.js

/**
 * Authentication Helper Functions
 * Handles token storage, API calls with auth headers
 */

class AuthManager {
  constructor() {
    this.tokenKey = "authToken";
    this.userKey = "user";
    this.apiBase = "http://localhost:5000/api";
  }

  /**
   * Store authentication token in localStorage
   */
  setToken(token) {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Retrieve stored authentication token
   */
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Check if user is authenticated (has valid token)
   */
  isAuthenticated() {
    const token = this.getToken();
    return token && token.length > 0;
  }

  /**
   * Store user information in localStorage
   */
  setUser(user) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Retrieve stored user information
   */
  getUser() {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }

  /**
   * Clear authentication data (logout)
   */
  clearAuth() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  /**
   * Make authenticated API call with JWT token
   */
  async fetchWithAuth(endpoint, options = {}) {
    const token = this.getToken();
    
    if (!token) {
      throw new Error("No authentication token. Please login first.");
    }

    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      ...options.headers,
    };

    try {
      const response = await fetch(`${this.apiBase}${endpoint}`, {
        ...options,
        headers,
      });

      // Handle 401 - token expired or invalid
      if (response.status === 401) {
        console.warn("Token invalid or expired. Redirecting to login.");
        this.clearAuth();
        window.location.href = "/login.html";
        throw new Error("Session expired. Please login again.");
      }

      return response;
    } catch (error) {
      console.error("API call failed:", error);
      throw error;
    }
  }

  /**
   * Login user with email and password
   */
  async login(email, password) {
    try {
      const response = await fetch(`${this.apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.success) {
        // Store authentication data
        this.setToken(data.token);
        this.setUser(data.user);
        
        console.log("✅ Login successful:", data.user);
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || "Login failed");
      }
    } catch (error) {
      console.error("❌ Login error:", error.message);
      throw error;
    }
  }

  /**
   * Register new user
   */
  async signup(email, password, confirmPassword, name, role = "student") {
    try {
      const response = await fetch(`${this.apiBase}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          confirmPassword,
          name,
          role,
          department: "Computer Science",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Signup failed");
      }

      if (data.success) {
        // Store authentication data
        this.setToken(data.token);
        this.setUser(data.user);
        
        console.log("✅ Signup successful:", data.user);
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || "Signup failed");
      }
    } catch (error) {
      console.error("❌ Signup error:", error.message);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      // Call logout endpoint (optional, mainly for server-side cleanup)
      await fetch(`${this.apiBase}/auth/logout`, { method: "POST" });
    } catch (error) {
      console.warn("Logout endpoint call failed, but clearing local auth");
    } finally {
      // Clear local authentication regardless of server response
      this.clearAuth();
      console.log("✅ Logged out successfully");
    }
  }

  /**
   * Get current user info from server (verify token)
   */
  async getCurrentUser() {
    try {
      const response = await this.fetchWithAuth("/auth/me", {
        method: "GET",
      });

      const data = await response.json();

      if (data.success) {
        return data.user;
      } else {
        throw new Error(data.error || "Failed to fetch user");
      }
    } catch (error) {
      console.error("❌ Get current user error:", error.message);
      throw error;
    }
  }
}

// ============================================================================
// UI COMPONENTS AND EVENT HANDLERS
// ============================================================================

const auth = new AuthManager();

/**
 * Handle login form submission
 */
async function handleLoginSubmit(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail")?.value.trim();
  const password = document.getElementById("loginPassword")?.value;

  // Validation
  if (!email || !password) {
    showError("Email and password are required");
    return;
  }

  if (!email.includes("@")) {
    showError("Please enter a valid email address");
    return;
  }

  if (password.length < 3) {
    showError("Password must be at least 3 characters");
    return;
  }

  try {
    // Show loading state
    showLoading("Logging in...");

    // Attempt login
    const result = await auth.login(email, password);

    // Success - redirect based on role
    showSuccess("Login successful! Redirecting...");
    setTimeout(() => {
      redirectDashboard(result.user.role);
    }, 500);
  } catch (error) {
    showError(error.message || "Login failed");
  }
}

/**
 * Handle signup form submission
 */
async function handleSignupSubmit(event) {
  event.preventDefault();

  const email = document.getElementById("signupEmail")?.value.trim();
  const password = document.getElementById("signupPassword")?.value;
  const confirmPassword = document.getElementById("confirmPassword")?.value;
  const name = document.getElementById("fullName")?.value.trim();
  const role = document.getElementById("userRole")?.value || "student";

  // Validation
  if (!email || !password || !confirmPassword || !name) {
    showError("All fields are required");
    return;
  }

  if (!email.includes("@")) {
    showError("Please enter a valid email address");
    return;
  }

  if (password.length < 6) {
    showError("Password must be at least 6 characters");
    return;
  }

  if (password !== confirmPassword) {
    showError("Passwords do not match");
    return;
  }

  if (name.length < 2) {
    showError("Please enter your full name");
    return;
  }

  try {
    // Show loading state
    showLoading("Creating account...");

    // Attempt signup
    const result = await auth.signup(email, password, confirmPassword, name, role);

    // Success - redirect based on role
    showSuccess("Account created successfully! Redirecting...");
    setTimeout(() => {
      redirectDashboard(result.user.role);
    }, 500);
  } catch (error) {
    showError(error.message || "Signup failed");
  }
}

/**
 * Handle logout
 */
async function handleLogout() {
  try {
    await auth.logout();
    window.location.href = "/login.html";
  } catch (error) {
    console.error("Logout error:", error);
    // Force redirect even if server call fails
    window.location.href = "/login.html";
  }
}

/**
 * Redirect to appropriate dashboard based on user role
 */
function redirectDashboard(role) {
  switch (role) {
    case "student":
      window.location.href = "/student-dashboard.html";
      break;
    case "faculty":
      window.location.href = "/faculty-dashboard.html";
      break;
    case "admin":
      window.location.href = "/admin-dashboard.html";
      break;
    default:
      window.location.href = "/";
  }
}

/**
 * Check if user is authenticated on page load
 */
function checkAuth() {
  if (auth.isAuthenticated()) {
    const user = auth.getUser();
    console.log("User already logged in:", user);

    // Redirect to dashboard
    redirectDashboard(user.role);
  }
}

/**
 * Verify authentication token with server
 */
async function verifyToken() {
  try {
    const user = await auth.getCurrentUser();
    console.log("✅ Token verified. User:", user);
    return true;
  } catch (error) {
    console.warn("❌ Token verification failed:", error.message);
    // Token is invalid - clear and redirect to login
    auth.clearAuth();
    window.location.href = "/login.html";
    return false;
  }
}

// ============================================================================
// UI HELPER FUNCTIONS
// ============================================================================

/**
 * Show error message
 */
function showError(message) {
  console.error("Error:", message);
  // Update UI error element
  const errorDiv = document.getElementById("errorMessage");
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
    errorDiv.className = "error-message";
  }
  // Hide loading state
  hideLoading();
}

/**
 * Show success message
 */
function showSuccess(message) {
  console.log("Success:", message);
  const successDiv = document.getElementById("successMessage");
  if (successDiv) {
    successDiv.textContent = message;
    successDiv.style.display = "block";
    successDiv.className = "success-message";
  }
}

/**
 * Show loading state
 */
function showLoading(message = "Loading...") {
  const loadingDiv = document.getElementById("loadingMessage");
  if (loadingDiv) {
    loadingDiv.textContent = message;
    loadingDiv.style.display = "block";
  }
  // Disable submit button
  const submitBtn = document.querySelector("button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = message;
  }
}

/**
 * Hide loading state
 */
function hideLoading() {
  const loadingDiv = document.getElementById("loadingMessage");
  if (loadingDiv) {
    loadingDiv.style.display = "none";
  }
  // Re-enable submit button
  const submitBtn = document.querySelector("button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
}

/**
 * Clear all messages
 */
function clearMessages() {
  const errorDiv = document.getElementById("errorMessage");
  const successDiv = document.getElementById("successMessage");
  const loadingDiv = document.getElementById("loadingMessage");

  if (errorDiv) errorDiv.style.display = "none";
  if (successDiv) successDiv.style.display = "none";
  if (loadingDiv) loadingDiv.style.display = "none";
}

// ============================================================================
// INITIALIZE ON PAGE LOAD
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Check if already logged in
  checkAuth();

  // Attach form handlers
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLoginSubmit);
  }

  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", handleSignupSubmit);
  }

  // Attach logout handlers
  const logoutBtns = document.querySelectorAll("[data-logout]");
  logoutBtns.forEach((btn) => {
    btn.addEventListener("click", handleLogout);
  });

  // Clear messages on input focus
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input) => {
    input.addEventListener("focus", clearMessages);
  });

  console.log("✅ Authentication system initialized");
});

// ============================================================================
// USAGE IN HTML
// ============================================================================

/*
<form id="loginForm">
  <input 
    type="email" 
    id="loginEmail" 
    placeholder="Email" 
    required
  />
  <input 
    type="password" 
    id="loginPassword" 
    placeholder="Password" 
    required
  />
  <button type="submit">Login</button>
</form>

<form id="signupForm" style="display:none;">
  <input 
    type="text" 
    id="fullName" 
    placeholder="Full Name" 
    required
  />
  <input 
    type="email" 
    id="signupEmail" 
    placeholder="Email" 
    required
  />
  <input 
    type="password" 
    id="signupPassword" 
    placeholder="Password" 
    required
  />
  <input 
    type="password" 
    id="confirmPassword" 
    placeholder="Confirm Password" 
    required
  />
  <select id="userRole">
    <option value="student">Student</option>
    <option value="faculty">Faculty</option>
  </select>
  <button type="submit">Sign Up</button>
</form>

<div id="errorMessage" style="display:none;"></div>
<div id="successMessage" style="display:none;"></div>
<div id="loadingMessage" style="display:none;"></div>

<script src="login-app-enhanced.js"></script>
*/
