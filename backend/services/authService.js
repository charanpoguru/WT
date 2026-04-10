// Business logic for authentication
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const config = require("../config/constants");
const { getUserByEmail, createUser, setPasswordResetToken, getUserByResetToken, resetPassword, createStudent } = require("../models/users");
const { generateToken } = require("../utils/jwt");
const { sendPasswordResetEmail } = require("./emailService");
const { students, faculty } = require("../models/data");

async function authenticate(email, password) {
  const trimmedEmail = typeof email === "string" ? email.trim() : "";

  // Validate input
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }
  if (!password) {
    return { success: false, error: "Password is required" };
  }

  try {
    // Try to fetch user from database first
    const user = await getUserByEmail(trimmedEmail);
    
    if (user) {
      // Verify password hash
      const passwordMatch = await bcrypt.compare(password, user.password);
      
      if (passwordMatch && user.status === "active") {
        const token = generateToken(user);
        return {
          success: true,
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            status: user.status,
          },
        };
      }
    }
  } catch (error) {
    console.error("Database authentication error:", error.message);
    // Fall through to other methods
  }

  // Check in-memory registered users (if database is not available)
  if (global.registeredUsers && global.registeredUsers[trimmedEmail]) {
    const inMemoryUser = global.registeredUsers[trimmedEmail];
    try {
      const passwordMatch = await bcrypt.compare(password, inMemoryUser.password);
      if (passwordMatch && inMemoryUser.status === "active") {
        const token = generateToken(inMemoryUser);
        return {
          success: true,
          token,
          user: {
            id: inMemoryUser.id,
            name: inMemoryUser.name,
            email: inMemoryUser.email,
            role: inMemoryUser.role,
            department: inMemoryUser.department,
            status: inMemoryUser.status,
          },
        };
      }
    } catch (error) {
      console.error("In-memory auth error:", error.message);
    }
  }

  // DEMO MODE: Check hardcoded allowed users (for development/testing without database)
  const allowedUser = config.allowedUsers.find(
    (u) => u.email.toLowerCase() === trimmedEmail.toLowerCase() && u.password === password
  );

  if (allowedUser) {
    const token = generateToken({
      id: allowedUser.id || `user-${Date.now()}`,
      name: allowedUser.name || trimmedEmail.split("@")[0],
      email: allowedUser.email,
      role: allowedUser.role,
    });
    
    return {
      success: true,
      token,
      user: {
        id: allowedUser.id || `user-${Date.now()}`,
        name: allowedUser.name || trimmedEmail.split("@")[0],
        email: allowedUser.email,
        role: allowedUser.role,
        department: "Demo",
        status: "active",
      },
    };
  }

  // AUTO-REGISTER GOOGLE OAUTH USERS
  // If authentication fails and email is from Gmail, auto-register the user
  if (trimmedEmail.toLowerCase().endsWith("@gmail.com") && password === "password") {
    console.log(`Auto-registering Google OAuth user: ${trimmedEmail}`);
    
    try {
      // Extract name from email (before @)
      const nameFromEmail = trimmedEmail.split("@")[0].replace(/[._]/g, " ");
      const capitalizedName = nameFromEmail
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      // Determine role based on email or default to student
      const role = "student";
      const department = "Self-Registered";

      // Use the register function to create the user
      const registrationResult = await register(
        trimmedEmail,
        password,
        capitalizedName || trimmedEmail.split("@")[0],
        role,
        department
      );

      if (registrationResult.success) {
        console.log(`Successfully auto-registered Google user: ${trimmedEmail}`);
        return registrationResult;
      }
      
      // If database registration failed, use in-memory fallback for Google OAuth
      console.log(`Database registration failed, using in-memory fallback for Google user: ${trimmedEmail}`);
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      const userId = `google-user-${Date.now()}`;
      
      // Initialize global registry if needed
      if (!global.registeredUsers) {
        global.registeredUsers = {};
      }
      
      // Store in memory
      const googleUser = {
        id: userId,
        name: capitalizedName || trimmedEmail.split("@")[0],
        email: trimmedEmail,
        password: hashedPassword,
        role: role,
        department: department,
        status: "active",
      };
      
      global.registeredUsers[trimmedEmail] = googleUser;
      
      const token = generateToken(googleUser);
      console.log(`Successfully created in-memory Google user: ${trimmedEmail}`);
      
      return {
        success: true,
        token,
        user: {
          id: googleUser.id,
          name: googleUser.name,
          email: googleUser.email,
          role: googleUser.role,
          department: googleUser.department,
          status: googleUser.status,
        },
      };
    } catch (error) {
      console.error("Google OAuth auto-registration error:", error.message);
      return { 
        success: false, 
        error: "Authentication failed. Please try again." 
      };
    }
  }

  // AUTO-REGISTER INSTITUTIONAL STUDENTS
  // If authentication fails and email is from rguktrkv.ac.in, auto-register the user as student
  const emailDomain = trimmedEmail.split("@")[1]?.toLowerCase();
  if (emailDomain === "rguktrkv.ac.in") {
    console.log(`Auto-registering institutional student: ${trimmedEmail}`);
    
    try {
      // Extract student ID from email
      const studentId = trimmedEmail.split("@")[0].toUpperCase();
      const nameFromEmail = studentId.replace(/[._]/g, " ");

      // Hash the password for storage
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      const userId = `student-${Date.now()}`;
      
      // Initialize global registry if needed
      if (!global.registeredUsers) {
        global.registeredUsers = {};
      }
      
      // Store in memory
      const institutionalUser = {
        id: userId,
        name: nameFromEmail || studentId,
        email: trimmedEmail,
        password: hashedPassword,
        role: "student",
        department: "Not Assigned",
        status: "active",
      };
      
      global.registeredUsers[trimmedEmail] = institutionalUser;
      
      const token = generateToken(institutionalUser);
      console.log(`Successfully auto-registered institutional student: ${trimmedEmail}`);
      
      return {
        success: true,
        token,
        user: {
          id: institutionalUser.id,
          name: institutionalUser.name,
          email: institutionalUser.email,
          role: institutionalUser.role,
          department: institutionalUser.department,
          status: institutionalUser.status,
        },
      };
    } catch (error) {
      console.error("Institutional student auto-registration error:", error.message);
      return { 
        success: false, 
        error: "Authentication failed. Please try again." 
      };
    }
  }

  return { success: false, error: "Invalid email or password" };
}

/**
 * Register a new user (signup)
 * @param {string} email - User email
 * @param {string} password - User password (will be hashed)
 * @param {string} name - User full name
 * @param {string} role - User role (student|faculty|admin)
 * @param {string} department - User department
 * @returns {Object} Success status, token, and user data
 */
async function register(email, password, name, role = "student", department = "Computer Science") {
  const trimmedEmail = typeof email === "string" ? email.trim() : "";

  console.log("Register function called with:", { 
    email: trimmedEmail, 
    name, 
    role, 
    department,
    passwordLength: password?.length 
  });

  // Validate input
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }
  if (!password || password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" };
  }
  if (!name || name.trim().length === 0) {
    return { success: false, error: "Name is required" };
  }
  if (!["student", "faculty", "admin"].includes(role)) {
    return { success: false, error: "Invalid role specified" };
  }

  try {
    // Check if user already exists
    const existingUser = await getUserByEmail(trimmedEmail);
    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate user ID
    const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const newUserData = {
      id: userId,
      name: name.trim(),
      email: trimmedEmail,
      password: hashedPassword,
      role,
      department: department || "General",
      status: "active",
    };

    // Create new user in database
    let newUser = await createUser(newUserData);

    // If database fails, store in-memory
    if (!newUser) {
      console.log("Database save failed, storing user in-memory");
      if (!global.registeredUsers) {
        global.registeredUsers = {};
      }
      global.registeredUsers[trimmedEmail] = newUserData;
      newUser = newUserData;
    } else {
      // For STUDENT role, automatically create a student profile record
      if (role === "student") {
        const studentId = `s-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const studentData = {
          id: studentId,
          user_id: newUser.id,
          department: department || "General",
          year: "", // Empty initially, will be filled in profile edit
          registration_number: "",
          phone: "",
          date_of_birth: null,
          blood_group: "",
          nationality: "",
          father_name: "",
          mother_name: "",
          address: ""
        };
        
        try {
          console.log("[AUTH] Creating student profile for new user:", newUser.id);
          await createStudent(studentData);
          console.log("[AUTH] Student profile created successfully for user:", newUser.id);
        } catch (err) {
          console.error("[AUTH] Error creating student profile:", err.message);
          // Don't fail registration if student profile creation fails - user can still be created
          // They'll get the profile created on first profile update
        }
      }
    }

    // Generate token
    const token = generateToken(newUser);

    return {
      success: true,
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        department: newUser.department,
        status: newUser.status,
      },
    };
  } catch (error) {
    console.error("Registration error:", error.message);
    
    // Fallback: Store in-memory if database error occurs
    try {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      if (!global.registeredUsers) {
        global.registeredUsers = {};
      }
      
      global.registeredUsers[trimmedEmail] = {
        id: userId,
        name: name.trim(),
        email: trimmedEmail,
        password: hashedPassword,
        role,
        department: department || "General",
        status: "active",
      };
      
      const token = generateToken(global.registeredUsers[trimmedEmail]);
      
      return {
        success: true,
        token,
        user: {
          id: userId,
          name: name.trim(),
          email: trimmedEmail,
          role,
          department: department || "General",
          status: "active",
        },
      };
    } catch (fallbackError) {
      console.error("In-memory registration fallback failed:", fallbackError.message);
      return { 
        success: false, 
        error: "Registration failed: " + error.message 
      };
    }
  }
}

// ==================== PASSWORD RESET ====================

async function requestPasswordReset(email) {
  const trimmedEmail = typeof email === "string" ? email.trim() : "";

  // Validate input
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }

  try {
    // Check if user exists
    const user = await getUserByEmail(trimmedEmail);
    if (!user) {
      // For security, don't reveal whether email exists
      console.log(`Password reset requested for non-existent email: ${trimmedEmail}`);
      return { 
        success: true, 
        message: "If an account exists with that email, you will receive a password reset link shortly." 
      };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Store reset token in database (valid for 1 hour)
    const updatedUser = await setPasswordResetToken(trimmedEmail, resetToken, 3600000);
    
    if (!updatedUser) {
      return { success: false, error: "Failed to process password reset request" };
    }

    // Send password reset email
    const emailResult = await sendPasswordResetEmail(trimmedEmail, resetToken, user.name);
    
    if (!emailResult.success && !emailResult.isDevelopment) {
      console.error("Failed to send password reset email:", emailResult.error);
      return { 
        success: false, 
        error: "Failed to send password reset email. Please try again later." 
      };
    }

    return { 
      success: true, 
      message: "If an account exists with that email, you will receive a password reset link shortly.",
      isDevelopment: emailResult.isDevelopment,
      emailMessage: emailResult.isDevelopment ? emailResult.message : undefined,
    };
  } catch (error) {
    console.error("Password reset request error:", error.message);
    return { 
      success: false, 
      error: "Password reset request failed: " + error.message 
    };
  }
}

async function resetUserPassword(token, newPassword, confirmPassword) {
  // Validate input
  if (!token || token.trim().length === 0) {
    return { success: false, error: "Invalid reset token" };
  }
  if (!newPassword) {
    return { success: false, error: "New password is required" };
  }
  if (newPassword.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, error: "Passwords do not match" };
  }

  try {
    // Verify reset token is valid
    const user = await getUserByResetToken(token);
    if (!user) {
      return { 
        success: false, 
        error: "Password reset link is invalid or has expired" 
      };
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token
    const updatedUser = await resetPassword(token, hashedPassword);
    
    if (!updatedUser) {
      return { success: false, error: "Failed to reset password" };
    }

    return { 
      success: true, 
      message: "Password reset successfully. You can now login with your new password.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    };
  } catch (error) {
    console.error("Password reset error:", error.message);
    return { 
      success: false, 
      error: "Password reset failed: " + error.message 
    };
  }
}

// ==================== DIRECT PASSWORD CHANGE ====================

async function changeUserPassword(email, newPassword) {
  const trimmedEmail = typeof email === "string" ? email.trim() : "";

  // Validate input
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }
  if (!newPassword) {
    return { success: false, error: "New password is required" };
  }
  if (newPassword.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" };
  }

  try {
    // Check if user exists in database
    const user = await getUserByEmail(trimmedEmail);
    if (user) {
      // Hash the new password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      
      // Update password in database
      const result = await resetPassword(trimmedEmail, hashedPassword);
      
      if (result) {
        return {
          success: true,
          message: "Password changed successfully",
          user: {
            id: result.id,
            name: result.name,
            email: result.email,
            role: result.role,
            department: result.department,
            status: result.status,
          }
        };
      }
    }

    // Check in in-memory registered users (case-insensitive)
    if (global.registeredUsers) {
      const inMemoryUser = Object.values(global.registeredUsers).find(
        u => u.email.toLowerCase() === trimmedEmail.toLowerCase()
      );
      
      if (inMemoryUser) {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        
        // Update password in memory
        inMemoryUser.password = hashedPassword;
        
        return {
          success: true,
          message: "Password changed successfully",
          user: {
            id: inMemoryUser.id,
            name: inMemoryUser.name,
            email: inMemoryUser.email,
            role: inMemoryUser.role,
            department: inMemoryUser.department,
            status: inMemoryUser.status,
          }
        };
      }
    }

    // Check demo mode users (case-insensitive)
    const allowedUser = config.allowedUsers.find(
      (u) => u.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (allowedUser) {
      // In demo mode, update the demo user's password
      allowedUser.password = newPassword;
      
      return {
        success: true,
        message: "Password changed successfully (demo mode)",
        user: {
          id: allowedUser.id,
          name: allowedUser.name,
          email: allowedUser.email,
          role: allowedUser.role,
          department: "Demo",
          status: "active",
        }
      };
    }

    // AUTO-REGISTER INSTITUTIONAL STUDENTS (if changing password for non-existent rguktrkv account)
    const emailDomain = trimmedEmail.split("@")[1]?.toLowerCase();
    if (emailDomain === "rguktrkv.ac.in") {
      console.log(`Auto-creating institutional student account for password change: ${trimmedEmail}`);
      
      try {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        const studentId = trimmedEmail.split("@")[0].toUpperCase();
        const userId = `student-${Date.now()}`;
        
        // Initialize global registry if needed
        if (!global.registeredUsers) {
          global.registeredUsers = {};
        }
        
        // Create and store the user
        const institutionalUser = {
          id: userId,
          name: studentId || "Student",
          email: trimmedEmail,
          password: hashedPassword,
          role: "student",
          department: "Not Assigned",
          status: "active",
        };
        
        global.registeredUsers[trimmedEmail] = institutionalUser;
        
        console.log(`Successfully created institutional student account: ${trimmedEmail}`);
        return {
          success: true,
          message: "Account created and password set successfully",
          user: {
            id: institutionalUser.id,
            name: institutionalUser.name,
            email: institutionalUser.email,
            role: institutionalUser.role,
            department: institutionalUser.department,
            status: institutionalUser.status,
          }
        };
      } catch (error) {
        console.error("Institutional student auto-creation error:", error.message);
        return { 
          success: false, 
          error: "Failed to create account: " + error.message 
        };
      }
    }

    return { 
      success: false, 
      error: "No account found with that email address" 
    };
  } catch (error) {
    console.error("Password change error:", error.message);
    return { 
      success: false, 
      error: "Password change failed: " + error.message 
    };
  }
}

module.exports = {
  authenticate,
  register,
  requestPasswordReset,
  resetUserPassword,
  changeUserPassword,
};
