// Refactored Express backend using layered architecture
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const fileUpload = require("express-fileupload");
const path = require("path");
const fs = require("fs");

// Import configuration
const config = require("./config/constants");
const { initDb } = require("./config/database");
const { seedFacultyAccounts } = require("./config/seedData");

// Import middleware
const { authMiddleware, roleMiddleware } = require("./middleware/authMiddleware");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const { responseFormatterMiddleware } = require("./utils/responseFormatter");

// Import routes
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/students");
const facultyRoutes = require("./routes/faculty");
const documentRoutes = require("./routes/documents");
const requestRoutes = require("./routes/requests");
const workflowRoutes = require("./routes/workflow");

const app = express();
const PORT = config.port;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Global Middleware setup
app.use(cors());
app.use(express.json());
app.use(fileUpload({
  limits: { fileSize: config.maxFileSize },
  useTempFiles: true,
  tempFileDir: config.tempDir,
}));
app.use(morgan("dev"));
app.use(responseFormatterMiddleware);  // Add response formatter middleware
app.use("/uploads", express.static(uploadsDir));

// Health check endpoint (public)
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);

// Protected routes - require authentication
app.use("/api/students", authMiddleware, studentRoutes);
app.use("/api/faculty", authMiddleware, facultyRoutes);
app.use("/api/documents", authMiddleware, documentRoutes);
app.use("/api/requests", authMiddleware, requestRoutes);
app.use("/api/workflow", authMiddleware, workflowRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
async function start() {
  await initDb();
  
  // Seed faculty and student accounts
  await seedFacultyAccounts();

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
    console.log(`Authentication: JWT enabled with bcrypt password hashing`);
  });
}

start();
