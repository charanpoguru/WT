// Routes for students
const express = require("express");
const studentController = require("../controllers/studentController");
const { authorizeRole, auditLog } = require("../middleware/authorizationMiddleware");
const { ROLES } = require("../config/permissions");

const router = express.Router();

// Faculty and Admin can view all students
router.get("/", authorizeRole([ROLES.FACULTY, ROLES.ADMIN]), studentController.getAllStudents);

// Authenticated students can view and update their own profile
router.get("/profile/me", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), studentController.getMyProfile);
router.patch("/profile/me", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), auditLog("update_profile"), studentController.updateMyProfile);

module.exports = router;
