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
  if (!year) return '1st Year';
  
  const yearStr = String(year).trim().toLowerCase();
  
  // Map common variations to proper format
  if (yearStr.includes('1st') || yearStr === '1' || yearStr === 'i') return '1st Year';
  if (yearStr.includes('2nd') || yearStr === '2' || yearStr === 'ii') return '2nd Year';
  if (yearStr.includes('3rd') || yearStr === '3' || yearStr === 'iii') return '3rd Year';
  if (yearStr.includes('4th') || yearStr === '4' || yearStr === 'iv') return '4th Year';
  
  // If it matches the exact format already, return as-is
  if (/^\d(st|nd|rd|th) Year$/.test(String(year))) return String(year);
  
  return '1st Year'; // Default to 1st Year
}

// Get current student profile
async function getMyProfile(req, res) {
  try {
    const userId = req.user.id; // From auth middleware
    const student = await studentService.getStudentByUserId(userId);
    
    if (!student) {
      // If no student profile in DB, return user profile with available data
      return res.json({
        id: userId,
        user_id: userId,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || '',
        department: req.user.department || '',
        date_of_birth: '',
        blood_group: '',
        nationality: '',
        father_name: '',
        mother_name: '',
        address: ''
      });
    }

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

    // Update user basic info
    if (name || email || phone || department) {
      const userUpdates = {};
      if (name) userUpdates.name = name;
      if (email) userUpdates.email = email;
      if (phone) userUpdates.phone = phone;
      if (department) userUpdates.department = department;
      
      const updatedUser = await userService.updateUser(userId, userUpdates);
      if (!updatedUser) {
        return res.status(500).json({
          success: false,
          status: 500,
          error: "Failed to persist user profile updates",
        });
      }
      console.log("[PROFILE_UPDATE] User row updated:", updatedUser.id);
    }

    // Get student ID from user
    let student = await studentService.getStudentByUserId(userId);
    
    // If student profile doesn't exist, create it
    if (!student) {
      console.log("[PROFILE_UPDATE] Student record not found. Creating new one...");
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
    }
    
    // Update student additional info
    if (student) {
      const studentUpdates = {};
      if ('department' in req.body) studentUpdates.department = department;
      if ('year' in req.body) studentUpdates.year = normalizeYear(year);
      if ('rollNumber' in req.body) studentUpdates.registration_number = rollNumber;
      if ('dateOfBirth' in req.body) studentUpdates.date_of_birth = formatDateForDB(dateOfBirth);
      if ('bloodGroup' in req.body) studentUpdates.blood_group = bloodGroup;
      if ('nationality' in req.body) studentUpdates.nationality = nationality;
      if ('fatherName' in req.body) studentUpdates.father_name = fatherName;
      if ('motherName' in req.body) studentUpdates.mother_name = motherName;
      if ('address' in req.body) studentUpdates.address = address;

      if (Object.keys(studentUpdates).length > 0) {
        const updatedStudentRow = await studentService.updateStudent(student.id, studentUpdates);
        if (!updatedStudentRow) {
          return res.status(500).json({
            success: false,
            status: 500,
            error: "Failed to persist student profile updates",
          });
        }
        console.log("[PROFILE_UPDATE] Student row updated:", updatedStudentRow.id);
      }

      // Fetch updated profile
      const updatedStudent = await studentService.getStudentByUserId(userId);
      if (!updatedStudent) {
        return res.status(404).json({
          success: false,
          status: 404,
          error: "Updated student profile not found",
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
