#!/usr/bin/env node

/**
 * TC Approval Workflow Testing Suite
 * Tests the complete workflow state transitions
 * 
 * Workflow States:
 *   pending → under_review → faculty_approved → admin_approved → completed
 *   pending → under_review → faculty_rejected → pending (resubmit)
 *   pending → cancelled
 * 
 * Usage:
 *   node test-workflow.js
 */

const http = require('http');

const API_BASE = 'http://localhost:5000/api';
const TEST_TIMEOUT = 5000;

// Test data
const testUsers = {
  student: {
    id: 's1',
    email: 'student@example.com',
    password: 'student123',
    role: 'student',
    token: null
  },
  faculty: {
    id: 'f1',
    email: 'faculty@example.com',
    password: 'faculty123',
    role: 'faculty',
    token: null
  },
  admin: {
    id: 'a1',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    token: null
  }
};

// Test tracking
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const testResults = [];
let createdRequestId = null;

/**
 * Make HTTP request
 */
function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: TEST_TIMEOUT
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = responseData ? JSON.parse(responseData) : {};
          resolve({
            status: res.statusCode,
            data: parsed,
            headers: res.headers
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: responseData,
            headers: res.headers
          });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

/**
 * Test runner
 */
async function test(name, fn) {
  totalTests++;
  try {
    await fn();
    passedTests++;
    testResults.push({ name, status: '✅ PASS', error: null });
    console.log(`✅ ${name}`);
  } catch (error) {
    failedTests++;
    testResults.push({ name, status: '❌ FAIL', error: error.message });
    console.log(`❌ ${name}`);
    console.log(`   Error: ${error.message}`);
  }
}

/**
 * Assertion helper
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

/**
 * Login user and save token
 */
async function loginUser(user) {
  const response = await makeRequest('POST', '/auth/login', {
    email: user.email,
    password: user.password
  });

  assert(response.status === 200, `Login failed for ${user.email}: ${response.status}`);
  assert(response.data.token, 'No token in login response');

  user.token = response.data.token;
  return response;
}

/**
 * Test Suite
 */
async function runTests() {
  console.log('\n🔄 TC APPROVAL WORKFLOW TESTING SUITE\n');
  console.log('='.repeat(60));

  // ============================================
  // Phase 1: Setup & Authentication
  // ============================================
  console.log('\n📋 Phase 1: Login All Users\n');

  await test('Student login', async () => {
    await loginUser(testUsers.student);
  });

  await test('Faculty login', async () => {
    await loginUser(testUsers.faculty);
  });

  await test('Admin login', async () => {
    await loginUser(testUsers.admin);
  });

  // ============================================
  // Phase 2: Create Request (Pending State)
  // ============================================
  console.log('\n📝 Phase 2: Create TC Request (Pending State)\n');

  await test('Student creates request', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.student.id,
      reason: 'Graduation',
      facultyId: testUsers.faculty.id
    }, testUsers.student.token);

    assert(response.status === 201, `Expected 201, got ${response.status}`);
    assert(response.data.data?.id, 'No request ID in response');
    
    createdRequestId = response.data.data.id;
  });

  await test('Request created in PENDING state', async () => {
    assert(createdRequestId, 'No request ID available');
    
    const response = await makeRequest('GET', `/workflow/${createdRequestId}`, null, testUsers.student.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'pending', `Expected pending, got ${response.data.data?.currentStatus}`);
  });

  // ============================================
  // Phase 3: Faculty Review Workflow
  // ============================================
  console.log('\n👨‍🏫 Phase 3: Faculty Review (UNDER_REVIEW → FACULTY_APPROVED)\n');

  await test('Faculty views workflow details', async () => {
    const response = await makeRequest('GET', `/workflow/${createdRequestId}`, null, testUsers.faculty.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.request, 'No request data');
  });

  await test('Faculty transitions to UNDER_REVIEW', async () => {
    const response = await makeRequest('PATCH', `/workflow/${createdRequestId}/transition`, {
      status: 'under_review',
      reason: 'Starting document review'
    }, testUsers.faculty.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'under_review', 'Status not updated');
  });

  await test('Faculty approves request', async () => {
    const response = await makeRequest('POST', `/workflow/${createdRequestId}/approve`, {
      reason: 'All documents verified and complete'
    }, testUsers.faculty.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'faculty_approved', `Expected faculty_approved, got ${response.data.data?.currentStatus}`);
  });

  // ============================================
  // Phase 4: Admin Final Approval
  // ============================================
  console.log('\n👨‍💼 Phase 4: Admin Final Approval (ADMIN_APPROVED)\n');

  await test('Admin views pending approvals', async () => {
    const response = await makeRequest('GET', '/workflow/admin/pending', null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.count >= 0, 'No pending count');
  });

  await test('Admin approves request', async () => {
    const response = await makeRequest('POST', `/workflow/${createdRequestId}/approve`, {
      reason: 'Final approval granted'
    }, testUsers.admin.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'admin_approved', `Expected admin_approved, got ${response.data.data?.currentStatus}`);
  });

  // ============================================
  // Phase 5: Certificate Issuance
  // ============================================
  console.log('\n📜 Phase 5: Complete Workflow (Issue Certificate)\n');

  await test('Admin transitions to COMPLETED', async () => {
    const response = await makeRequest('PATCH', `/workflow/${createdRequestId}/transition`, {
      status: 'completed',
      reason: 'Certificate issued'
    }, testUsers.admin.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'completed', `Expected completed, got ${response.data.data?.currentStatus}`);
  });

  await test('Request is in terminal state', async () => {
    const response = await makeRequest('GET', `/workflow/${createdRequestId}`, null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.isTerminal === true, 'Request should be terminal');
  });

  // ============================================
  // Phase 6: Rejection Workflow
  // ============================================
  console.log('\n❌ Phase 6: Rejection & Resubmission Workflow\n');

  let rejectedRequestId = null;

  await test('Student creates another request', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.student.id,
      reason: 'Graduation - Resubmission',
      facultyId: testUsers.faculty.id
    }, testUsers.student.token);

    assert(response.status === 201, `Expected 201, got ${response.status}`);
    rejectedRequestId = response.data.data?.id;
    assert(rejectedRequestId, 'No request ID');
  });

  await test('Faculty rejects request', async () => {
    // Transition to under review first
    await makeRequest('PATCH', `/workflow/${rejectedRequestId}/transition`, {
      status: 'under_review'
    }, testUsers.faculty.token);

    // Then reject
    const response = await makeRequest('POST', `/workflow/${rejectedRequestId}/reject`, {
      reason: 'Missing required documents'
    }, testUsers.faculty.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'faculty_rejected', 'Request not rejected');
  });

  await test('Student can resubmit after rejection', async () => {
    const response = await makeRequest('PATCH', `/workflow/${rejectedRequestId}/transition`, {
      status: 'pending',
      reason: 'Resubmitting with additional documents'
    }, testUsers.student.token);

    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.currentStatus === 'pending', 'Failed to return to pending');
  });

  // ============================================
  // Phase 7: Workflow Information
  // ============================================
  console.log('\n📊 Phase 7: Workflow Information & Statistics\n');

  await test('Get workflow statistics', async () => {
    const response = await makeRequest('GET', '/workflow/stats', null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(response.data.data?.total >= 0, 'No total in stats');
  });

  await test('Get requests by status', async () => {
    const response = await makeRequest('GET', '/workflow/status/completed', null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(Array.isArray(response.data.data?.requests), 'Requests not an array');
  });

  await test('Get allowed transitions for student', async () => {
    const response = await makeRequest('GET', `/workflow/${rejectedRequestId}/allowed-transitions`, 
      null, testUsers.student.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
    assert(Array.isArray(response.data.data?.allowedTransitions), 'Transitions not an array');
  });

  // ============================================
  // Phase 8: Access Control
  // ============================================
  console.log('\n🔐 Phase 8: Access Control\n');

  await test('Student cannot admin approve', async () => {
    const response = await makeRequest('POST', `/workflow/${rejectedRequestId}/approve`, 
      { reason: 'Test' }, testUsers.student.token);
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Faculty cannot access admin pending', async () => {
    const response = await makeRequest('GET', '/workflow/admin/pending', null, testUsers.faculty.token);
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Invalid status returns error', async () => {
    const response = await makeRequest('GET', '/workflow/status/invalid_status', null, testUsers.admin.token);
    assert(response.status === 400, `Expected 400, got ${response.status}`);
  });

  // ============================================
  // Results Summary
  // ============================================
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 TEST RESULTS SUMMARY\n');

  console.log(`Total Tests:    ${totalTests}`);
  console.log(`Passed:         ${passedTests} ✅`);
  console.log(`Failed:         ${failedTests} ❌`);
  console.log(`Success Rate:   ${((passedTests / totalTests) * 100).toFixed(1)}%`);

  if (failedTests > 0) {
    console.log('\n❌ FAILED TESTS:\n');
    testResults
      .filter(r => r.status.includes('FAIL'))
      .forEach(r => {
        console.log(`  • ${r.name}`);
        console.log(`    ${r.error}`);
      });
  }

  console.log('\n' + '='.repeat(60) + '\n');

  process.exit(failedTests > 0 ? 1 : 0);
}

/**
 * Main execution
 */
async function main() {
  try {
    await runTests();
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
