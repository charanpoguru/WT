// Routes for requests
const express = require("express");
const requestController = require("../controllers/requestController");
const { authorizeRole, auditLog } = require("../middleware/authorizationMiddleware");
const { ROLES } = require("../config/permissions");

const router = express.Router();

// All authenticated users can view requests
router.get("/", requestController.getAllRequests);

// Students and Admin can create requests
router.post("/", authorizeRole([ROLES.STUDENT, ROLES.ADMIN]), auditLog("create_tc_request"), requestController.createRequest);

// Faculty and Admin can approve/reject/process requests
router.patch("/:id/status", authorizeRole([ROLES.FACULTY, ROLES.ADMIN]), auditLog("update_request_status"), requestController.updateRequestStatus);

module.exports = router;
