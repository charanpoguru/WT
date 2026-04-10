// Request handlers for students
const studentService = require("../services/studentService");
const userService = require("../services/userService");

async function getAllStudents(req, res) {
  try {
    const students = await studentService.getAllStudents();
    return res.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch students",
    });
  }
}

// Helper function to convert ISO date string to MySQL DATE format (YYYY-MM-DD)
function formatDateForDB(dateValue) {
  if (!dateValue) return null;
  
  // If it's already a string in YYYY-MM-DD format, return it
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return dateValue;
  }
  
  // If it's an ISO date string (2003-05-14T18:30:00.000Z), extract just the date
  if (typeof dateValue === 'string' && dateValue.includes('T')) {
    return dateValue.split('T')[0];
  }
  
  // If it's a Date object, format it
  if (dateValue instanceof Date) {
    const year = dateValue.getFullYear();
    const month = String(dateValue.getMonth() + 1).padStart(2, '0');
    const day = String(dateValue.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  return null;
}

// Helper function to normalize year to proper format
function normalizeYear(year) {
  if (!year) return year; // Return empty/null as-is, don't default to 1st Year
  
  const yearStr = String(year).trim().toLowerCase();
  
  // Map common variations to proper format
  if (yearStr.includes('1st') || yearStr === '1' || yearStr === 'i') return '1st Year';
  if (yearStr.includes('2nd') || yearStr === '2' || yearStr === 'ii') return '2nd Year';
  if (yearStr.includes('3rd') || yearStr === '3' || yearStr === 'iii') return '3rd Year';
  if (yearStr.includes('4th') || yearStr === '4' || yearStr === 'iv') return '4th Year';
  
  // If it matches the exact format already, return as-is
  if (/^\d(st|nd|rd|th) Year$/.test(String(year))) return String(year);
  
  // Return as-is if not matching any pattern (don't default to 1st Year)
  return String(year);
}

// Get current student profile
async function getMyProfile(req, res) {
  try {
    const userId = req.user.id; // From auth middleware
    const userEmail = req.user.email;
    
    console.log("[GET_PROFILE] Fetching profile for userId:", userId, "email:", userEmail);
    
    // First check in-memory storage for latest user data (in case it was updated there)
    let userDataFromMemory = null;
    if (global.registeredUsers && global.registeredUsers[userEmail]) {
      userDataFromMemory = global.registeredUsers[userEmail];
      console.log("[GET_PROFILE] Found user in in-memory storage:", userEmail);
    }
    
    const student = await studentService.getStudentByUserId(userId);
    
    if (!student) {
      console.warn("[GET_PROFILE] No student profile found in database for userId:", userId);
      // If no student profile in DB, return user profile with available data
      // Use in-memory data if available, otherwise use token data
      const userData = userDataFromMemory || req.user;
      return res.json({
        id: userId,
        user_id: userId,
        name: userData.name || req.user.name,
        email: userData.email || req.user.email,
        phone: userData.phone || req.user.phone || '',
        department: userData.department || req.user.department || '',
        date_of_birth: userData.date_of_birth || '',
        blood_group: userData.blood_group || '',
        nationality: userData.nationality || '',
        father_name: userData.father_name || '',
        mother_name: userData.mother_name || '',
        address: userData.address || '',
        year: userData.year || '',
        registration_number: userData.registration_number || ''
      });
    }

    console.log("[GET_PROFILE] Found student profile in DB:", {
      id: student.id,
      user_id: student.user_id,
      registration_number: student.registration_number,
      registration_number_is_empty: !student.registration_number,
      year: student.year
    });

    return res.json(student);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch profile",
    });
  }
}

// Update student profile
async function updateMyProfile(req, res) {
  try {
    const userId = req.user.id; // From auth middleware
    const {
      name,
      email,
      phone,
      department,
      year,
      rollNumber,
      dateOfBirth,
      bloodGroup,
      nationality,
      fatherName,
      motherName,
      address
    } = req.body;
    console.log("[PROFILE_UPDATE] Incoming payload:", { userId, body: req.body });

    // Check if user exists in database, if not check in-memory
    const userEmail = req.user.email;
    
    // Try to update user in database
    if (name || email || phone || department) {
      const userUpdates = {};
      if (name) userUpdates.name = name;
      if (email) userUpdates.email = email;
      if (phone) userUpdates.phone = phone;
      if (department) userUpdates.department = department;
      
      const updatedUser = await userService.updateUser(userId, userUpdates);
      
      // If update failed (user not in database), update in-memory user if it exists
      if (!updatedUser) {
        console.log("[PROFILE_UPDATE] User not found in database, checking in-memory storage");
        if (global.registeredUsers && global.registeredUsers[userEmail]) {
          const inMemoryUser = global.registeredUsers[userEmail];
          if (name) inMemoryUser.name = name;
          if (email) inMemoryUser.email = email;
          if (phone) inMemoryUser.phone = phone;
          if (department) inMemoryUser.department = department;
          
          // Also store extended profile fields in in-memory user
          if (year) inMemoryUser.year = normalizeYear(year);
          if (rollNumber) inMemoryUser.registration_number = rollNumber;
          if (dateOfBirth) inMemoryUser.date_of_birth = formatDateForDB(dateOfBirth);
          if (bloodGroup) inMemoryUser.blood_group = bloodGroup;
          if (nationality) inMemoryUser.nationality = nationality;
          if (fatherName) inMemoryUser.father_name = fatherName;
          if (motherName) inMemoryUser.mother_name = motherName;
          if (address) inMemoryUser.address = address;
          
          console.log("[PROFILE_UPDATE] In-memory user updated with full profile data");
        } else {
          console.warn("[PROFILE_UPDATE] User not found in database or in-memory storage");
          // Don't fail - continue with student profile update
        }
      } else {
        console.log("[PROFILE_UPDATE] User row updated:", updatedUser.id);
      }
    }

    // Get student ID from user
    let student = await studentService.getStudentByUserId(userId);
    
    // If student profile doesn't exist, try to create it
    // BUT only if the user actually exists in the database (has a user_id FK reference)
    if (!student) {
      console.log("[PROFILE_UPDATE] Student record not found.");
      
      // Check if user exists in database before trying to create student record
      const userExists = await userService.getUserById(userId);
      if (userExists) {
        console.log("[PROFILE_UPDATE] User exists in DB, creating new student record...");
        const studentId = `s-${Date.now()}`;
        const newStudentData = {
          id: studentId,
          user_id: userId,
          department: department || req.user.department || '',
          year: normalizeYear(year),
          registration_number: rollNumber || '',
          phone: phone || req.user.phone || '',
          date_of_birth: formatDateForDB(dateOfBirth),
          blood_group: bloodGroup || '',
          nationality: nationality || '',
          father_name: fatherName || '',
          mother_name: motherName || '',
          address: address || ''
        };
        
        try {
          const createdStudent = await studentService.createStudent(newStudentData);
          if (!createdStudent) {
            console.error("[PROFILE_UPDATE] createStudent returned null/falsy");
            return res.status(500).json({
              success: false,
              status: 500,
              error: "Failed to create student profile",
            });
          }
          student = createdStudent;
          console.log("[PROFILE_UPDATE] New student record created:", studentId);
        } catch (err) {
          console.error("[PROFILE_UPDATE] Error creating student:", err.message);
          console.error("[PROFILE_UPDATE] Full error:", err);
          return res.status(500).json({
            success: false,
            status: 500,
            error: "Failed to create student profile: " + err.message,
          });
        }
      } else {
        console.log("[PROFILE_UPDATE] User NOT in database (in-memory user). Skipping student record creation.");
        // For in-memory users, just return success with the data they provided
        // The in-memory user has already been updated above
        return res.status(200).json({
          success: true,
          status: 200,
          message: "Profile updated successfully",
          data: {
            id: userId,
            user_id: userId,
            name: name || req.user.name,
            email: email || req.user.email,
            phone: phone || req.user.phone,
            department: department || req.user.department,
            year: normalizeYear(year),
            registration_number: rollNumber || '',
            date_of_birth: dateOfBirth || '',
            blood_group: bloodGroup || '',
            nationality: nationality || '',
            father_name: fatherName || '',
            mother_name: motherName || '',
            address: address || ''
          }
        });
      }
    }
    // Update student additional info
    if (student) {
      const studentUpdates = {};
      if ('department' in req.body) studentUpdates.department = department;
      if ('year' in req.body) studentUpdates.year = normalizeYear(year);
      if ('rollNumber' in req.body) {
        studentUpdates.registration_number = rollNumber;
        console.log("[PROFILE_UPDATE] Setting registration_number to:", rollNumber);
      }
      if ('dateOfBirth' in req.body) studentUpdates.date_of_birth = formatDateForDB(dateOfBirth);
      if ('bloodGroup' in req.body) studentUpdates.blood_group = bloodGroup;
      if ('nationality' in req.body) studentUpdates.nationality = nationality;
      if ('fatherName' in req.body) studentUpdates.father_name = fatherName;
      if ('motherName' in req.body) studentUpdates.mother_name = motherName;
      if ('address' in req.body) studentUpdates.address = address;

      console.log("[PROFILE_UPDATE] Student updates to apply:", studentUpdates);
      console.log("[PROFILE_UPDATE] Updating student ID:", student.id, "with updates:", JSON.stringify(studentUpdates));
      
      if (Object.keys(studentUpdates).length > 0) {
        const updatedStudentRow = await studentService.updateStudent(student.id, studentUpdates);
        if (!updatedStudentRow) {
          console.error("[PROFILE_UPDATE] Failed to update student row in database for student ID:", student.id);
          console.error("[PROFILE_UPDATE] Updates that failed:", studentUpdates);
          // Don't fail completely - still return the data
        } else {
          console.log("[PROFILE_UPDATE] Student row updated successfully:", updatedStudentRow.id);
          console.log("[PROFILE_UPDATE] Updated values in DB:", { 
            registration_number: updatedStudentRow.registration_number, 
            year: updatedStudentRow.year,
            student_id: updatedStudentRow.id,
            user_id: updatedStudentRow.user_id
          });
        }
      } else {
        console.log("[PROFILE_UPDATE] No student updates to apply - all fields empty");
      }

      // Fetch updated profile
      const updatedStudent = await studentService.getStudentByUserId(userId);
      if (!updatedStudent) {
        // If fetch from DB fails, return the student object we have
        console.log("[PROFILE_UPDATE] Could not re-fetch from DB, returning current student object");
        return res.status(200).json({
          success: true,
          status: 200,
          message: "Profile updated successfully",
          data: student,
        });
      }
      console.log("[PROFILE_UPDATE] Updated profile from DB:", updatedStudent);
      
      // Return updated student directly (same format as GET endpoint)
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Profile updated successfully",
        data: updatedStudent,
      });
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to update profile",
    });
  }
}

module.exports = {
  getAllStudents,
  getMyProfile,
  updateMyProfile,
};
