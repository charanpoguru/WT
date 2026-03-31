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

    console.log("Found student:", student, "Found professor:", professor);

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

    requestService.addRequest(newRequest);

    console.log("Request created successfully:", newRequest);
    return res.status(201).json({
      success: true,
      status: 201,
      data: newRequest,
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
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Invalid status. Must be one of: Pending, Approved, Rejected",
        validStatuses: Array.from(config.validRequestStatuses),
      });
    }

    const updated = await requestService.updateRequestStatus(id, status, remarks);

    if (!updated) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Request not found",
        requestId: id,
      });
    }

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
