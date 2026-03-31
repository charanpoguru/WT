// Application configuration
module.exports = {
  port: process.env.PORT || 5000,
  
  // Demo credentials for authentication
  allowedUsers: [
    // Students
    { id: "s-001", email: "alex@univ.edu", password: "password", role: "student", name: "Alex Kumar" },
    // Faculty
    { id: "f-001", email: "alan.t@univ.edu", password: "password", role: "faculty", name: "Dr. Alan Thompson" },
    { id: "f-002", email: "sarah.wilson@univ.edu", password: "password", role: "faculty", name: "Dr. Sarah Wilson" },
    { id: "f-003", email: "james.patel@univ.edu", password: "password", role: "faculty", name: "Dr. James Patel" },
    { id: "f-004", email: "monica.sharma@univ.edu", password: "password", role: "faculty", name: "Dr. Monica Sharma" },
    { id: "f-005", email: "robert.chen@univ.edu", password: "password", role: "faculty", name: "Dr. Robert Chen" },
  ],

  // Allowed email domains for auto-login
  studentEmailDomains: new Set(["rguktrkv.ac.in"]),
  gmailDomain: "gmail.com",
  
  // Valid request statuses
  validRequestStatuses: new Set(["Pending", "Approved", "Rejected"]),

  // File upload configuration
  maxFileSize: 50 * 1024 * 1024, // 50MB
  tempDir: '/tmp/',
};
