// Request handlers for requests
const requestService = require("../services/requestService");
const studentService = require("../services/studentService");
const facultyService = require("../services/facultyService");
const config = require("../config/constants");

function makeRequestId() {
  return "REQ-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
}

async function getAllRequests(req, res) {
  try {
    const { role, userId } = req.query;
    const allRequests = await requestService.getAllRequests(role, userId);

    return res.status(200).json({
      success: true,
      status: 200,
      data: allRequests,
      count: allRequests.length,
    });
  } catch (error) {
    console.error("Error fetching requests:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch requests",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

async function createRequest(req, res) {
  try {
    const { studentId, studentName, facultyId, facultyName, reason, type, dept, documents: docTypes = [] } = req.body || {};

    console.log("Create request endpoint called with:", { studentId, facultyId, reason, type, dept });

    // Validation
    if (!studentId) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "studentId is required",
      });
    }
    if (!facultyId) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "facultyId is required",
      });
    }
    if (!reason) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "reason is required",
      });
    }
    if (!type) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "type is required",
      });
    }

    // Find student - try by user ID first, then by student ID
    let student = await studentService.getStudentByUserId(studentId);
    if (!student) {
      student = await studentService.getStudentById(studentId);
    }
    if (!student && studentName) {
      student = { id: studentId, name: studentName, email: "", dept: dept || "Computer Science", status: "Active" };
    }

    // Find faculty
    let professor = await facultyService.getFacultyById(facultyId);
    if (!professor && facultyName) {
      professor = { id: facultyId, name: facultyName, email: "", dept: "Faculty", role: "Faculty" };
    }

    console.log("[CREATE_REQ] Found student object:", {
      id: student?.id,
      name: student?.name,
      registration_number: student?.registration_number,
      dept: student?.dept,
      user_id: student?.user_id
    });
    console.log("[CREATE_REQ] Found professor:", { id: professor?.id, name: professor?.name });

    if (!student) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Student not found",
        studentId,
      });
    }

    if (!professor) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Faculty not found",
        facultyId,
      });
    }

    // Create new request
    const newRequest = {
      id: makeRequestId(),
      studentId,
      studentName: student.name,
      registration_number: student.registration_number || "",
      facultyId,
      facultyName: professor.name,
      dept: dept || student.dept,
      type,
      reason,
      documents: Array.isArray(docTypes) ? docTypes : [],
      status: "Pending",
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };

    console.log("[CREATE_REQ] Request object before DB save:", {
      id: newRequest.id,
      studentName: newRequest.studentName,
      registration_number: newRequest.registration_number,
      student_id: student.id
    });

    // Try to save to database first
    const dbRequest = await requestService.createTCRequest({
      id: newRequest.id,
      student_id: student.id,
      request_type: newRequest.type,
      reason: newRequest.reason,
      faculty_id: newRequest.facultyId,
      status: 'pending'
    });

    // Also save to in-memory for backwards compatibility
    requestService.addRequest(newRequest);

    console.log("[CREATE_REQ] Request created successfully. DB save:", dbRequest ? "SUCCESS" : "FAILED", "DB Request data:", dbRequest);
    return res.status(201).json({
      success: true,
      status: 201,
      data: dbRequest || newRequest,
      message: "Request created successfully",
    });
  } catch (error) {
    console.error("Error creating request:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to create request",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

async function updateRequestStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body || {};

    console.log("[UPDATE_STATUS] Received request:", { id, status, remarks });

    // Validation
    if (!id) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Request ID is required",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Status is required",
      });
    }

    if (!config.validRequestStatuses.has(status)) {
      console.error("[UPDATE_STATUS] Invalid status:", { status, validStatuses: Array.from(config.validRequestStatuses) });
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Invalid status. Must be one of: Pending, Approved, Rejected",
        validStatuses: Array.from(config.validRequestStatuses),
      });
    }

    console.log("[UPDATE_STATUS] Updating request status to:", status);
    const updated = await requestService.updateRequestStatus(id, status, remarks);

    if (!updated) {
      console.error("[UPDATE_STATUS] Request not found or update failed:", id);
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Request not found",
        requestId: id,
      });
    }

    console.log("[UPDATE_STATUS] Successfully updated request:", { id, newStatus: updated.status || updated.status });
    return res.status(200).json({
      success: true,
      status: 200,
      data: updated,
      message: "Request status updated successfully",
    });
  } catch (error) {
    console.error("Error updating request status:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to update request status",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

module.exports = {
  getAllRequests,
  createRequest,
  updateRequestStatus,
};
