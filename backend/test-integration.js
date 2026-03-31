/**
 * Integration Test: Validation + Error Handling + Standardized Responses
 * Tests the full workflow with proper request validation and error handling
 */

const http = require('http');
const BASE_URL = 'http://localhost:3000';

let testResults = { passed: 0, failed: 0 };
let tokens = {};

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function logTest(name, passed, details = '') {
  if (passed) {
    console.log(`${colors.green}✓${colors.reset} ${name}`);
    testResults.passed++;
  } else {
    console.log(`${colors.red}✗${colors.reset} ${name}`);
    if (details) console.log(`  ${details}`);
    testResults.failed++;
  }
}

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: { raw: data }
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function testHealth() {
  console.log(`\n${colors.blue}Testing Health Check${colors.reset}`);
  const res = await makeRequest('GET', '/api/health');
  logTest('Health check returns 200', res.statusCode === 200);
  logTest('Health response has status field', res.body.status === 'ok');
}

async function testInvalidLoginValidation() {
  console.log(`\n${colors.blue}Testing Login Validation${colors.reset}`);

  // Missing email
  let res = await makeRequest('POST', '/api/auth/login', { password: 'Test123' });
  logTest('Missing email returns 400', res.statusCode === 400);
  logTest('Response has success: false', res.body.success === false);
  logTest('Response has error details', Array.isArray(res.body.errors) || res.body.message);

  // Invalid email format
  res = await makeRequest('POST', '/api/auth/login', {
    email: 'notanemail',
    password: 'Test123'
  });
  logTest('Invalid email format returns 400', res.statusCode === 400);
  logTest('Error indicates email field', 
    res.body.errors?.some(e => e.field === 'email') || res.body.message.includes('email'));

  // Weak password
  res = await makeRequest('POST', '/api/auth/login', {
    email: 'test@example.com',
    password: 'weak'
  });
  logTest('Weak password returns 400', res.statusCode === 400);

  // Missing password
  res = await makeRequest('POST', '/api/auth/login', { email: 'test@example.com' });
  logTest('Missing password returns 400', res.statusCode === 400);
}

async function testValidLogin() {
  console.log(`\n${colors.blue}Testing Valid Login${colors.reset}`);

  // Register first
  const registerRes = await makeRequest('POST', '/api/auth/register', {
    username: 'testuser',
    email: 'test@example.com',
    password: 'TestPassword123',
    role: 'student'
  });

  if (registerRes.statusCode === 201 || registerRes.statusCode === 200) {
    logTest('User registration successful', true);

    // Then login
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'test@example.com',
      password: 'TestPassword123'
    });

    logTest('Login returns 200', loginRes.statusCode === 200);
    logTest('Response has success: true', loginRes.body.success === true);
    logTest('Response includes token', !!loginRes.body.data?.token);
    logTest('Response has message', !!loginRes.body.message);
    logTest('Response has timestamp', !!loginRes.body.timestamp);

    if (loginRes.body.data?.token) {
      tokens.student = loginRes.body.data.token;
    }
  } else {
    logTest('User registration', false, `Got ${registerRes.statusCode}`);
  }
}

async function testUnauthorizedAccess() {
  console.log(`\n${colors.blue}Testing Unauthorized Access${colors.reset}`);

  // No token
  let res = await makeRequest('GET', '/api/students');
  logTest('No token returns 401', res.statusCode === 401);
  logTest('Response indicates authentication required', res.body.message?.includes('Auth'));

  // Invalid token
  res = await makeRequest('GET', '/api/students', null, 'invalid.token.here');
  logTest('Invalid token returns 401', res.statusCode === 401);

  // Malformed header
  res = await makeRequest('GET', '/api/students', null, 'not-a-valid-token');
  logTest('Malformed token returns 401', res.statusCode === 401);
}

async function testAuthenticatedRequest() {
  console.log(`\n${colors.blue}Testing Authenticated Request${colors.reset}`);

  if (!tokens.student) {
    console.log(`${colors.yellow}⊘${colors.reset} Skipping - no student token available`);
    return;
  }

  const res = await makeRequest('GET', '/api/students/profile', null, tokens.student);
  logTest('Authenticated request succeeds', res.statusCode === 200);
  logTest('Response has success: true', res.body.success === true);
  logTest('Response has data field', res.body.data !== undefined);
  logTest('Response has timestamp', res.body.timestamp !== undefined);
}

async function testInvalidWorkflowTransition() {
  console.log(`\n${colors.blue}Testing Workflow Validation${colors.reset}`);

  if (!tokens.student) {
    console.log(`${colors.yellow}⊘${colors.reset} Skipping - no authentication token`);
    return;
  }

  // Invalid status enum
  let res = await makeRequest('PATCH', '/api/workflow/request-123/transition', {
    status: 'invalid_status',
    reason: 'Testing'
  }, tokens.student);

  logTest('Invalid status returns 400', res.statusCode === 400);
  logTest('Error indicates which field is invalid', 
    res.body.errors?.some(e => e.field === 'status') || res.body.message.includes('status'));

  // Missing required reason
  res = await makeRequest('POST', '/api/workflow/request-123/reject', {}, tokens.student);
  logTest('Rejection without reason returns 400', res.statusCode === 400);
  logTest('Error indicates reason is required',
    res.body.errors?.some(e => e.field === 'reason') || res.body.message.includes('reason'));
}

async function testNotFoundError() {
  console.log(`\n${colors.blue}Testing 404 Not Found${colors.reset}`);

  if (!tokens.student) {
    console.log(`${colors.yellow}⊘${colors.reset} Skipping - no authentication token`);
    return;
  }

  const res = await makeRequest('GET', '/api/workflow/nonexistent-123', null, tokens.student);
  logTest('Nonexistent resource returns 404', res.statusCode === 404);
  logTest('Response has success: false', res.body.success === false);
  logTest('Response message indicates not found', res.body.message.includes('not found'));
}

async function testResponseFormat() {
  console.log(`\n${colors.blue}Testing Response Format Consistency${colors.reset}`);

  if (!tokens.student) {
    console.log(`${colors.yellow}⊘${colors.reset} Skipping - no authentication token`);
    return;
  }

  const res = await makeRequest('GET', '/api/students/profile', null, tokens.student);

  // Check standard response structure
  logTest('Response has success field', typeof res.body.success === 'boolean');
  logTest('Response has message field', typeof res.body.message === 'string');
  logTest('Response has timestamp field', typeof res.body.timestamp === 'string');
  
  if (res.statusCode === 200) {
    logTest('Success response has data field', res.body.data !== undefined);
  }

  // Check timestamp format (ISO 8601)
  const timestamp = new Date(res.body.timestamp);
  logTest('Timestamp is valid ISO 8601', !isNaN(timestamp.getTime()));
}

async function testBadRequest() {
  console.log(`\n${colors.blue}Testing Bad Request (400)${colors.reset}`);

  // Send invalid JSON
  const url = new URL('/api/auth/login', BASE_URL);
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  };

  await new Promise((resolve) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        logTest('Bad request returns 400', res.statusCode === 400);
        resolve();
      });
    });

    req.write('{"invalid json]');
    req.end();
  });
}

async function testErrorPropagation() {
  console.log(`\n${colors.blue}Testing Error Propagation${colors.reset}`);

  // Missing required field in registration
  const res = await makeRequest('POST', '/api/auth/register', {
    username: 'testuser',
    // Missing email and password
    role: 'student'
  });

  logTest('Missing required fields returns 400', res.statusCode === 400);
  logTest('Error includes field information', Array.isArray(res.body.errors) || res.body.message);
  logTest('Response maintains format with errors', res.body.success === false && res.body.message);
}

async function testInvalidMethodOnRoute() {
  console.log(`\n${colors.blue}Testing Method Not Allowed${colors.reset}`);

  // Try DELETE on auth endpoint (typically POST)
  const url = new URL('/api/auth/login', BASE_URL);
  const options = { method: 'DELETE' };

  await new Promise((resolve) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        // Expect either 404 (route not found) or 405 (method not allowed)
        logTest('Invalid method returns error status', res.statusCode >= 400);
        resolve();
      });
    });
    req.end();
  });
}

async function testDataTypeValidation() {
  console.log(`\n${colors.blue}Testing Data Type Validation${colors.reset}`);

  // Send number instead of string for email
  const res = await makeRequest('POST', '/api/auth/login', {
    email: 12345,
    password: 'TestPassword123'
  });

  logTest('Non-string email rejected', res.statusCode === 400);
  logTest('Validation error returned', res.body.success === false);
}

async function runAllTests() {
  console.log(`\n${colors.blue}${'='.repeat(60)}`);
  console.log('INTEGRATION TEST: Validation + Error Handling');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  console.log(`${colors.yellow}Make sure the server is running on ${BASE_URL}${colors.reset}\n`);

  try {
    await testHealth();
    await testInvalidLoginValidation();
    await testValidLogin();
    await testUnauthorizedAccess();
    await testAuthenticatedRequest();
    await testInvalidWorkflowTransition();
    await testNotFoundError();
    await testResponseFormat();
    await testBadRequest();
    await testErrorPropagation();
    await testInvalidMethodOnRoute();
    await testDataTypeValidation();

    console.log(`\n${colors.blue}${'='.repeat(60)}`);
    console.log(`${colors.green}PASSED: ${testResults.passed}${colors.reset} | ${colors.red}FAILED: ${testResults.failed}${colors.reset}`);
    console.log(`${'='.repeat(60)}${colors.reset}\n`);

    const total = testResults.passed + testResults.failed;
    const percentage = ((testResults.passed / total) * 100).toFixed(2);
    console.log(`Success Rate: ${percentage}% (${testResults.passed}/${total})\n`);

    if (testResults.failed === 0) {
      console.log(`${colors.green}✓ All integration tests passed!${colors.reset}\n`);
    } else {
      console.log(`${colors.red}✗ Some tests failed${colors.reset}\n`);
    }

    process.exit(testResults.failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('${colors.red}Test error:${colors.reset}', err.message);
    process.exit(1);
  }
}

// Wait a moment for server to be ready
console.log('Waiting for server to be ready...');
setTimeout(runAllTests, 1000);
