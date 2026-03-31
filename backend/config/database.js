// Database configuration and helper functions
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "password";
const DB_NAME = process.env.DB_NAME || "campus_tc";
const INIT_DB = process.env.INIT_DB === "true"; // Flag to initialize schema

let pool = null;

/**
 * Initialize database connection and optionally create schema
 */
async function initDb() {
  try {
    // First, connect to MySQL server (not specific database)
    const tempPool = await mysql.createPool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 2,
      queueLimit: 0,
    });

    // Create database if it doesn't exist
    await tempPool.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    await tempPool.end();

    // Now connect to the specific database
    pool = await mysql.createPool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelayMs: 0,
    });

    // Initialize schema if requested
    if (INIT_DB) {
      await initializeSchema();
      console.log("✓ Database schema initialized");
    } else {
      // Just verify connection
      const [result] = await pool.query("SELECT 1 as test");
      console.log("✓ MySQL connected to database:", DB_NAME);
    }
  } catch (err) {
    pool = null;
    console.error("✗ MySQL connection failed:", err.message);
    console.log("Note: Backend will use in-memory data. To enable MySQL:");
    console.log("  1. Ensure MySQL is running");
    console.log("  2. Set INIT_DB=true to create schema");
    console.log("  3. Check database credentials in .env");
  }
}

/**
 * Initialize database schema from SQL file
 */
async function initializeSchema() {
  if (!pool) return;

  try {
    const schemaPath = path.join(__dirname, "../database/schema.sql");
    const schemaSQL = fs.readFileSync(schemaPath, "utf-8");

    // Split SQL statements by semicolon and execute each
    const statements = schemaSQL
      .split(";")
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      try {
        await pool.query(statement);
      } catch (err) {
        // Ignore "already exists" errors
        if (!err.message.includes("already exists")) {
          console.warn("Warning:", err.message);
        }
      }
    }

    console.log("✓ Database schema created successfully");
  } catch (err) {
    console.error("✗ Failed to initialize schema:", err.message);
    throw err;
  }
}

/**
 * Seed database with sample data
 */
async function seedDatabase() {
  if (!pool) {
    console.warn("Cannot seed: Database not connected");
    return;
  }

  try {
    const seedPath = path.join(__dirname, "../database/seed-data.sql");
    const seedSQL = fs.readFileSync(seedPath, "utf-8");

    const statements = seedSQL
      .split(";")
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      if (statement) {
        await pool.query(statement);
      }
    }

    console.log("✓ Database seeded with sample data");
  } catch (err) {
    console.error("✗ Failed to seed database:", err.message);
  }
}

/**
 * Test database connection
 */
async function testConnection() {
  if (!pool) {
    console.log("Database not connected");
    return false;
  }

  try {
    const [result] = await pool.query("SELECT 1 as test");
    console.log("✓ Database connection healthy");
    return true;
  } catch (err) {
    console.error("✗ Database connection test failed:", err.message);
    return false;
  }
}

/**
 * Close database connection
 */
async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log("✓ Database connection closed");
  }
}

function getPool() {
  return pool;
}

module.exports = {
  initDb,
  getPool,
  testConnection,
  seedDatabase,
  closeDb,
};
