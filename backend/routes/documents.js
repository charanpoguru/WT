// Routes for documents
const express = require("express");
const documentController = require("../controllers/documentController");
const { authorizeRole, auditLog } = require("../middleware/authorizationMiddleware");
const { ROLES } = require("../config/permissions");

const router = express.Router();

// All authenticated users can view documents
router.get("/", documentController.getDocuments);

// Students and Admin can upload documents
router.post("/upload", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), auditLog("upload_document"), documentController.uploadDocument);

// Get documents by student (Faculty can view for students they supervise)
router.get("/student/:studentId", documentController.getStudentDocuments);

// Faculty and Admin can verify/reject documents
router.patch("/:id/status", authorizeRole([ROLES.FACULTY, ROLES.ADMIN]), auditLog("verify_document"), documentController.updateDocumentStatus);

// Update document
router.patch("/:id/update", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), auditLog("update_document"), documentController.updateDocument);

// Students and Admin can delete documents
router.delete("/:id", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), auditLog("delete_document"), documentController.deleteDocument);

module.exports = router;
