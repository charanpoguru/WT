// Routes for faculty
const express = require("express");
const facultyController = require("../controllers/facultyController");
const { authorizeRole, auditLog } = require("../middleware/authorizationMiddleware");
const { ROLES } = require("../config/permissions");

const router = express.Router();

// Admin can view all faculty
router.get("/", authorizeRole(ROLES.ADMIN), facultyController.getAllFaculty);

module.exports = router;
