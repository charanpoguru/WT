// Request handlers for authentication
const authService = require("../services/authService");

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    
    const result = await authService.authenticate(email, password);
    
    if (!result.success) {
      return res.status(401).json({
        success: false,
        status: 401,
        error: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error during login",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

async function signup(req, res) {
  try {
    const { email, password, confirmPassword, name, role = "student", department } = req.body || {};

    // Log received data for debugging
    console.log("Signup request received:", { 
      email, 
      name, 
      role, 
      department,
      passwordLength: password?.length,
      passwordsMatch: password === confirmPassword
    });

    // Validate passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Passwords do not match",
      });
    }

    const result = await authService.register(email, password, name, role, department);

    if (!result.success) {
      console.log("Registration service returned error:", result.error);
      return res.status(400).json({
        success: false,
        status: 400,
        error: result.error,
      });
    }

    return res.status(201).json({
      success: true,
      status: 201,
      token: result.token,
      user: result.user,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error during signup",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * Get current user info from JWT token
 * Protected route - requires valid token
 */
function getCurrentUser(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        status: 401,
        error: "User not authenticated",
      });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      user: req.user,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error",
    });
  }
}

/**
 * Logout - client should discard token
 * This is mostly for cleanup on backend if needed
 */
function logout(req, res) {
  // JWT tokens are stateless, so no server-side action needed
  // Client should delete the token from localStorage/sessionStorage
  return res.status(200).json({
    success: true,
    status: 200,
    message: "Logged out successfully. Please delete the token from your client.",
  });
}

/**
 * Request password reset
 * Public route - sends reset token to user's email
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body || {};
    console.log("[FORGOT_PASSWORD] Request received with email:", email);

    const result = await authService.requestPasswordReset(email);
    console.log("[FORGOT_PASSWORD] Service result:", result);

    return res.status(result.success ? 200 : 400).json({
      success: result.success,
      status: result.success ? 200 : 400,
      message: result.message,
      error: result.error,
      isDevelopment: result.isDevelopment,
      emailMessage: result.emailMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error during password reset request",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * Reset password with token
 * Public route - completes password reset
 */
async function resetPassword(req, res) {
  try {
    const { token, newPassword, confirmPassword } = req.body || {};

    const result = await authService.resetUserPassword(token, newPassword, confirmPassword);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      message: result.message,
      user: result.user,
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error during password reset",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * Change password directly
 * Public route - changes password with email verification
 */
async function changePassword(req, res) {
  try {
    const { email, newPassword, confirmPassword } = req.body || {};

    if (!email) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Email is required",
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "New password is required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Passwords do not match",
      });
    }

    const result = await authService.changeUserPassword(email, newPassword);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      message: result.message,
      user: result.user,
    });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Server error during password change",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

module.exports = {
  login,
  signup,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
};
