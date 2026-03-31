// Seed initial faculty and student accounts into in-memory storage and database
const bcrypt = require("bcrypt");
const { getPool } = require("./database");

async function seedFacultyAccounts() {
  // Pre-populate faculty accounts for immediate access
  const facultyAccounts = [
    {
      id: "f-001",
      name: "Dr. Alan Thompson",
      email: "alan.t@univ.edu",
      password: "password",
      role: "faculty",
      department: "Computer Science",
      status: "active",
    },
    {
      id: "f-002",
      name: "Dr. Sarah Wilson",
      email: "sarah.wilson@univ.edu",
      password: "password",
      role: "faculty",
      department: "Engineering",
      status: "active",
    },
    {
      id: "f-003",
      name: "Dr. James Patel",
      email: "james.patel@univ.edu",
      password: "password",
      role: "faculty",
      department: "Mathematics",
      status: "active",
    },
    {
      id: "f-004",
      name: "Dr. Monica Sharma",
      email: "monica.sharma@univ.edu",
      password: "password",
      role: "faculty",
      department: "Physics",
      status: "active",
    },
    {
      id: "f-005",
      name: "Dr. Robert Chen",
      email: "robert.chen@univ.edu",
      password: "password",
      role: "faculty",
      department: "Chemistry",
      status: "active",
    },
  ];

  const studentAccounts = [
    {
      id: "s-001",
      name: "Alex Kumar",
      email: "alex@univ.edu",
      password: "password",
      role: "student",
      department: "Engineering",
      status: "active",
    },
  ];

  // Initialize in-memory storage if not already done
  if (!global.registeredUsers) {
    global.registeredUsers = {};
  }
  if (!global.seedDataLoaded) {
    global.seedDataLoaded = true;

    // Hash passwords and store all accounts
    for (const faculty of facultyAccounts) {
      const hashedPassword = await bcrypt.hash(faculty.password, 10);
      global.registeredUsers[faculty.email] = {
        ...faculty,
        password: hashedPassword,
      };
      console.log(`✓ Seeded faculty account: ${faculty.name} (${faculty.email})`);
    }

    for (const student of studentAccounts) {
      const hashedPassword = await bcrypt.hash(student.password, 10);
      global.registeredUsers[student.email] = {
        ...student,
        password: hashedPassword,
      };
      console.log(`✓ Seeded student account: ${student.name} (${student.email})`);
    }

    // Seed to database if available
    const pool = getPool();
    if (pool) {
      try {
        // Insert faculty records first
        for (const faculty of facultyAccounts) {
          const hashedPassword = await bcrypt.hash(faculty.password, 10);
          // Insert user
          await pool.query(
            `INSERT IGNORE INTO users (id, name, email, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [faculty.id, faculty.name, faculty.email, hashedPassword, faculty.role, faculty.department, faculty.status]
          );
          // Insert faculty profile
          await pool.query(
            `INSERT IGNORE INTO faculty (id, user_id, department, designation) VALUES (?, ?, ?, ?)`,
            [faculty.id, faculty.id, faculty.department, "Faculty"]
          );
        }
        console.log("✓ Seeded faculty records to database");
        
        // Insert student records
        for (const student of studentAccounts) {
          const hashedPassword = await bcrypt.hash(student.password, 10);
          // Insert user
          await pool.query(
            `INSERT IGNORE INTO users (id, name, email, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [student.id, student.name, student.email, hashedPassword, student.role, student.department, student.status]
          );
          // Insert student profile
          await pool.query(
            `INSERT IGNORE INTO students (id, user_id, department, year) VALUES (?, ?, ?, ?)`,
            [student.id, student.id, student.department, "2nd Year"]
          );
        }
        console.log("✓ Seeded student records to database");
      } catch (err) {
        console.warn("Warning: Could not seed records to database:", err.message);
      }
    }

    console.log(
      `\n📚 Faculty & Student Accounts Ready:\n` +
      `   Faculty credentials (password: "password"):\n` +
      `   - Dr. Sarah Wilson: sarah.wilson@univ.edu\n` +
      `   - Dr. Alan Thompson: alan.t@univ.edu\n` +
      `   - Dr. James Patel: james.patel@univ.edu\n` +
      `   - Dr. Monica Sharma: monica.sharma@univ.edu\n` +
      `   - Dr. Robert Chen: robert.chen@univ.edu\n\n` +
      `   Student credentials (password: "password"):\n` +
      `   - Alex Kumar: alex@univ.edu\n`
    );
  }
}

module.exports = {
  seedFacultyAccounts,
};
