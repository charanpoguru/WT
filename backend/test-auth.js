#!/usr/bin/env node

/**
 * Authentication Test Suite
 * Tests login, signup, JWT verification, and protected routes
 * 
 * Usage: node test-auth.js
 */

const http = require("http");

const API_BASE = "http://localhost:5000";
let authToken = null;

// Color codes for terminal output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message, color = "reset") {
  console.log(colors[color] + message + colors.reset);
}

function makeRequest(method, endpoint, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (authToken) {
      options.headers["Authorization"] = `Bearer ${authToken}`;
    }

    const req = http.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
          });
        }
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function testHealthCheck() {
  log("\n📋 Test 1: Health Check", "cyan");
  log("─".repeat(50));

  try {
    const res = await makeRequest("GET", "/api/health");
    log(`Status: ${res.status}`, res.status === 200 ? "green" : "red");
    log(`Response: ${JSON.stringify(res.body, null, 2)}`);
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
  }
}

async function testSignup() {
  log("\n📋 Test 2: User Signup (Registration)", "cyan");
  log("─".repeat(50));

  const testUser = {
    email: `testuser${Date.now()}@univ.edu`,
    password: "TestPassword123",
    confirmPassword: "TestPassword123",
    name: "Test User",
    role: "student",
    department: "Computer Science",
  };

  log(`Email: ${testUser.email}`);
  log(`Password: ${testUser.password}`);

  try {
    const res = await makeRequest("POST", "/api/auth/signup", testUser);
    log(`Status: ${res.status}`, res.status === 201 ? "green" : "red");

    if (res.status === 201 && res.body.success) {
      log(`✅ User registered successfully!`, "green");
      log(`Token: ${res.body.token.substring(0, 20)}...`);
      log(`User: ${JSON.stringify(res.body.user, null, 2)}`);
      authToken = res.body.token;
      return true;
    } else {
      log(`Error: ${res.body.error}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function testLogin() {
  log("\n📋 Test 3: User Login (Demo Credentials)", "cyan");
  log("─".repeat(50));

  const credentials = {
    email: "admin@campus.edu",
    password: "admin123",
  };

  log(`Email: ${credentials.email}`);
  log(`Password: ${credentials.password}`);

  try {
    const res = await makeRequest("POST", "/api/auth/login", credentials);
    log(`Status: ${res.status}`, res.status === 200 ? "green" : "red");

    if (res.status === 200 && res.body.success) {
      log(`✅ Login successful!`, "green");
      log(`Token: ${res.body.token.substring(0, 20)}...`);
      log(`User: ${JSON.stringify(res.body.user, null, 2)}`);
      authToken = res.body.token;
      return true;
    } else {
      log(`Error: ${res.body.error}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function testGetCurrentUser() {
  log("\n📋 Test 4: Get Current User (Protected Route)", "cyan");
  log("─".repeat(50));

  if (!authToken) {
    log(`⚠️  No token available. Run login test first.`, "yellow");
    return false;
  }

  log(`Token: ${authToken.substring(0, 20)}...`);

  try {
    const res = await makeRequest("GET", "/api/auth/me");
    log(`Status: ${res.status}`, res.status === 200 ? "green" : "red");

    if (res.status === 200 && res.body.success) {
      log(`✅ Current user retrieved!`, "green");
      log(`User: ${JSON.stringify(res.body.user, null, 2)}`);
      return true;
    } else {
      log(`Error: ${res.body.error}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function testInvalidToken() {
  log("\n📋 Test 5: Invalid Token (Should Fail)", "cyan");
  log("─".repeat(50));

  const invalidToken = "invalid_token_here";
  authToken = invalidToken; // Temporarily set invalid token

  log(`Token: ${invalidToken}`);

  try {
    const res = await makeRequest("GET", "/api/auth/me");
    log(`Status: ${res.status}`, res.status === 401 ? "green" : "red");

    if (res.status === 401) {
      log(`✅ Invalid token correctly rejected!`, "green");
      log(`Error: ${res.body.error}`);
      authToken = null; // Reset
      return true;
    } else {
      log(`❌ Expected 401, got ${res.status}`, "red");
      authToken = null; // Reset
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    authToken = null; // Reset
    return false;
  }
}

async function testMissingToken() {
  log("\n📋 Test 6: Missing Token (Should Fail)", "cyan");
  log("─".repeat(50));

  authToken = null; // No token

  try {
    const res = await makeRequest("GET", "/api/auth/me");
    log(`Status: ${res.status}`, res.status === 401 ? "green" : "red");

    if (res.status === 401) {
      log(`✅ Missing token correctly rejected!`, "green");
      log(`Error: ${res.body.error}`);
      return true;
    } else {
      log(`❌ Expected 401, got ${res.status}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function testInvalidCredentials() {
  log("\n📋 Test 7: Invalid Credentials (Should Fail)", "cyan");
  log("─".repeat(50));

  const badCredentials = {
    email: "admin@campus.edu",
    password: "wrong_password",
  };

  log(`Email: ${badCredentials.email}`);
  log(`Password: ${badCredentials.password}`);

  try {
    const res = await makeRequest("POST", "/api/auth/login", badCredentials);
    log(`Status: ${res.status}`, res.status === 401 ? "green" : "red");

    if (res.status === 401) {
      log(`✅ Invalid credentials correctly rejected!`, "green");
      log(`Error: ${res.body.error}`);
      return true;
    } else {
      log(`❌ Expected 401, got ${res.status}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function testLogout() {
  log("\n📋 Test 8: Logout", "cyan");
  log("─".repeat(50));

  try {
    const res = await makeRequest("POST", "/api/auth/logout");
    log(`Status: ${res.status}`, res.status === 200 ? "green" : "red");

    if (res.status === 200 && res.body.success) {
      log(`✅ Logout successful!`, "green");
      log(`Message: ${res.body.message}`);
      authToken = null;
      return true;
    } else {
      log(`Error: ${res.body.error}`, "red");
      return false;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, "red");
    return false;
  }
}

async function runAllTests() {
  log("\n" + "=".repeat(50), "blue");
  log("🔐 AUTHENTICATION TEST SUITE", "blue");
  log("=".repeat(50), "blue");

  try {
    await testHealthCheck();
    await testSignup();
    await testLogin();
    await testGetCurrentUser();
    await testInvalidToken();
    await testMissingToken();
    await testInvalidCredentials();
    await testLogout();

    log("\n" + "=".repeat(50), "blue");
    log("✅ All tests completed!", "green");
    log("=".repeat(50), "blue");
  } catch (error) {
    log(`\n❌ Test suite failed: ${error.message}`, "red");
  }

  process.exit(0);
}

// Run tests
runAllTests();
