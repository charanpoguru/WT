// Business logic for requests
const { requests } = require("../models/data");
const {
  getAllTCRequests,
  getTCRequestById,
  getTCRequestsByStudent,
  getTCRequestsByFaculty,
  updateTCRequestStatus,
  createTCRequest
} = require("../models/requests");
const fs = require("fs");
const path = require("path");
const studentService = require("./studentService");
const facultyService = require("./facultyService");

// Path to persistent storage file
const REQUESTS_FILE = path.join(__dirname, "../requests.json");

// Load requests from file
function loadRequestsFromFile() {
  try {
    if (fs.existsSync(REQUESTS_FILE)) {
      const data = fs.readFileSync(REQUESTS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn("Failed to load requests from file:", error.message);
  }
  return [];
}

// Save requests to file
function saveRequestsToFile(reqs) {
  try {
    fs.writeFileSync(REQUESTS_FILE, JSON.stringify(reqs, null, 2), 'utf-8');
  } catch (error) {
    console.error("Failed to save requests to file:", error.message);
  }
}

// Helper function to enrich a request with student and faculty names
async function enrichRequest(req) {
  // Always try to enrich registration_number from student data if studentId exists
  if (req.studentId) {
    try {
      // Try to get student by user ID first (since studentId often contains user IDs from frontend)
      let student = await studentService.getStudentByUserId(req.studentId);
      
      // If not found by user ID, try by student ID
      if (!student) {
        student = await studentService.getStudentById(req.studentId);
      }
      
      if (student) {
        // Update studentName if missing
        if (!req.studentName) {
          req.studentName = student.name || "Unknown Student";
        }
        // Always update registration_number if student has one and request doesn't or is empty
        if (student.registration_number && (!req.registration_number || req.registration_number === "")) {
          req.registration_number = student.registration_number;
        }
        // Update department if missing
        if (!req.dept && student.department) {
          req.dept = student.department;
        }
      }
    } catch (e) {
      // Silently fail - we'll use defaults
    }
  }
  
  // If faculty name is missing, try to look it up
  if (!req.facultyName && req.facultyId) {
    try {
      const faculty = await facultyService.getFacultyById(req.facultyId);
      if (faculty) {
        req.facultyName = faculty.name || "Unknown Faculty";
      }
    } catch (e) {
      // Silently fail - we'll use defaults
    }
  }
  
  // Ensure default values
  if (!req.studentName) req.studentName = "Unknown Student";
  if (!req.facultyName) req.facultyName = "Unknown Faculty";
  if (!req.dept) req.dept = "N/A";
  
  return req;
}

// Initialize in-memory storage from file
let persistedRequests = loadRequestsFromFile();

async function getAllRequestsService(role = null, userId = null) {
  // Try database first
  let dbReqs = null;
  if (role === "student" && userId) {
    dbReqs = await getTCRequestsByStudent(userId);
  } else if (role === "faculty" && userId) {
    dbReqs = await getTCRequestsByFaculty(userId);
  } else {
    dbReqs = await getAllTCRequests();
  }

  if (dbReqs && dbReqs.length > 0) {
    // Merge with persisted requests
    const mergedMap = new Map();
    dbReqs.forEach(req => mergedMap.set(req.id, req));
    
    let memoryReqs = persistedRequests;
    if (role === "student" && userId) {
      memoryReqs = memoryReqs.filter((r) => r.studentId === userId);
    }
    if (role === "faculty" && userId) {
      memoryReqs = memoryReqs.filter((r) => r.facultyId === userId);
    }
    
    // Enrich memory requests with student/faculty names
    for (let req of memoryReqs) {
      await enrichRequest(req);
      if (!mergedMap.has(req.id)) {
        mergedMap.set(req.id, req);
      }
    }
    
    return Array.from(mergedMap.values());
  }

  // Fall back to persisted only
  let result = persistedRequests;
  if (role === "student" && userId) {
    result = result.filter((r) => r.studentId === userId);
  }
  if (role === "faculty" && userId) {
    result = result.filter((r) => r.facultyId === userId);
  }
  
  // Enrich all requests with student/faculty names
  for (let req of result) {
    await enrichRequest(req);
  }
  
  return result;
}

async function getRequestByIdService(id) {
  // Try database first
  const dbReq = await getTCRequestById(id);
  if (dbReq) return dbReq;

  // Fall back to persisted
  let req = persistedRequests.find((r) => r.id === id);
  if (req) {
    await enrichRequest(req);
  }
  return req;
}

function addRequest(newRequest) {
  persistedRequests.push(newRequest);
  saveRequestsToFile(persistedRequests);
  return newRequest;
}

async function updateRequestStatusService(id, status, remarks) {
  // Try database first
  const updated = await updateTCRequestStatus(id, status, remarks);
  if (updated) return updated;

  // Fall back to persisted
  const request = persistedRequests.find((r) => r.id === id);
  if (!request) return null;

  request.status = status;
  if (remarks) request.remarks = remarks;
  request.updatedAt = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  saveRequestsToFile(persistedRequests);
  return request;
}

module.exports = {
  getAllRequestsService,
  getRequestByIdService,
  addRequest,
  updateRequestStatusService,
  createTCRequest,
  // Legacy exports
  getAllRequests: getAllRequestsService,
  getRequestById: getRequestByIdService,
  updateRequestStatus: updateRequestStatusService,
};
