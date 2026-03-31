#!/usr/bin/env node

/**
 * Authorization Testing Suite
 * Tests role-based access control across all endpoints
 * 
 * Usage:
 *   node test-authorization.js
 * 
 * Note: Start the backend server before running tests
 */

const http = require('http');

// Configuration
const API_BASE = 'http://localhost:5000/api';
const TEST_TIMEOUT = 5000;

// Test data
const testUsers = {
  admin: {
    id: 'a1',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    token: null
  },
  faculty: {
    id: 'f1',
    email: 'faculty@example.com',
    password: 'faculty123',
    role: 'faculty',
    token: null
  },
  student: {
    id: 's1',
    email: 'student@example.com',
    password: 'student123',
    role: 'student',
    token: null
  },
  otherStudent: {
    id: 's2',
    email: 'other@example.com',
    password: 'student123',
    role: 'student',
    token: null
  }
};

// Test tracking
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const testResults = [];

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
  console.log('\n🔐 AUTHORIZATION TESTING SUITE\n');
  console.log('='.repeat(60));

  // ============================================
  // Phase 1: Setup & Authentication
  // ============================================
  console.log('\n📋 Phase 1: Login All Users\n');

  await test('Admin login', async () => {
    await loginUser(testUsers.admin);
  });

  await test('Faculty login', async () => {
    await loginUser(testUsers.faculty);
  });

  await test('Student login', async () => {
    await loginUser(testUsers.student);
  });

  await test('Other Student login', async () => {
    await loginUser(testUsers.otherStudent);
  });

  // ============================================
  // Phase 2: Authorization Tests - Students Endpoint
  // ============================================
  console.log('\n📚 Phase 2: Students Endpoint Authorization\n');

  await test('Admin can list students', async () => {
    const response = await makeRequest('GET', '/students', null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
  });

  await test('Faculty can list students', async () => {
    const response = await makeRequest('GET', '/students', null, testUsers.faculty.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
  });

  await test('Student CANNOT list students (403)', async () => {
    const response = await makeRequest('GET', '/students', null, testUsers.student.token);
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Unauthenticated CANNOT list students (401)', async () => {
    const response = await makeRequest('GET', '/students', null, null);
    assert(response.status === 401, `Expected 401, got ${response.status}`);
  });

  // ============================================
  // Phase 3: Authorization Tests - Requests Endpoint
  // ============================================
  console.log('\n📝 Phase 3: Requests (TC) Endpoint Authorization\n');

  let createdRequestId = null;

  await test('Student can create TC request (201)', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.student.id,
      reason: 'Graduation',
      facultyId: testUsers.faculty.id
    }, testUsers.student.token);
    
    assert(response.status === 201, `Expected 201, got ${response.status}`);
    assert(response.data.data?.id, 'No request ID in response');
    createdRequestId = response.data.data.id;
  });

  await test('Student CANNOT create request for another student (403)', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.otherStudent.id,
      reason: 'Graduation',
      facultyId: testUsers.faculty.id
    }, testUsers.student.token);
    
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Admin can create request for any student (201)', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.otherStudent.id,
      reason: 'Graduation',
      facultyId: testUsers.faculty.id
    }, testUsers.admin.token);
    
    assert(response.status === 201, `Expected 201, got ${response.status}`);
  });

  await test('Faculty CANNOT create request (403)', async () => {
    const response = await makeRequest('POST', '/requests', {
      studentId: testUsers.student.id,
      reason: 'Graduation',
      facultyId: testUsers.faculty.id
    }, testUsers.faculty.token);
    
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Any authenticated user can list requests (200)', async () => {
    const response = await makeRequest('GET', '/requests', null, testUsers.student.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
  });

  await test('Unauthenticated CANNOT list requests (401)', async () => {
    const response = await makeRequest('GET', '/requests', null, null);
    assert(response.status === 401, `Expected 401, got ${response.status}`);
  });

  // ============================================
  // Phase 4: Authorization Tests - Request Status Change
  // ============================================
  console.log('\n✅ Phase 4: Request Status Change Authorization\n');

  if (createdRequestId) {
    await test('Faculty can approve request (200)', async () => {
      const response = await makeRequest(
        'PATCH',
        `/requests/${createdRequestId}/status`,
        { status: 'approved' },
        testUsers.faculty.token
      );
      
      assert(response.status === 200, `Expected 200, got ${response.status}`);
    });

    await test('Student CANNOT approve request (403)', async () => {
      const response = await makeRequest(
        'PATCH',
        `/requests/${createdRequestId}/status`,
        { status: 'approved' },
        testUsers.student.token
      );
      
      assert(response.status === 403, `Expected 403, got ${response.status}`);
    });

    await test('Admin can approve request (200)', async () => {
      const response = await makeRequest(
        'PATCH',
        `/requests/${createdRequestId}/status`,
        { status: 'pending' },
        testUsers.admin.token
      );
      
      assert(response.status === 200, `Expected 200, got ${response.status}`);
    });
  }

  // ============================================
  // Phase 5: Authorization Tests - Documents Endpoint
  // ============================================
  console.log('\n📄 Phase 5: Documents Endpoint Authorization\n');

  let uploadedDocId = null;

  await test('Student can upload document (201)', async () => {
    const response = await makeRequest('POST', '/documents/upload', {
      studentId: testUsers.student.id,
      filename: 'certificate.pdf',
      contentType: 'application/pdf'
    }, testUsers.student.token);
    
    assert(response.status === 201, `Expected 201, got ${response.status}`);
    uploadedDocId = response.data.data?.id;
  });

  await test('Student CANNOT upload for another student (403)', async () => {
    const response = await makeRequest('POST', '/documents/upload', {
      studentId: testUsers.otherStudent.id,
      filename: 'certificate.pdf',
      contentType: 'application/pdf'
    }, testUsers.student.token);
    
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Faculty CANNOT upload document (403)', async () => {
    const response = await makeRequest('POST', '/documents/upload', {
      studentId: testUsers.student.id,
      filename: 'certificate.pdf',
      contentType: 'application/pdf'
    }, testUsers.faculty.token);
    
    assert(response.status === 403, `Expected 403, got ${response.status}`);
  });

  await test('Any user can list documents (200)', async () => {
    const response = await makeRequest('GET', '/documents', null, testUsers.student.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
  });

  if (uploadedDocId) {
    await test('Faculty can verify document (200)', async () => {
      const response = await makeRequest(
        'PATCH',
        `/documents/${uploadedDocId}/status`,
        { status: 'verified' },
        testUsers.faculty.token
      );
      
      assert(response.status === 200, `Expected 200, got ${response.status}`);
    });

    await test('Student CANNOT verify document (403)', async () => {
      const response = await makeRequest(
        'PATCH',
        `/documents/${uploadedDocId}/status`,
        { status: 'verified' },
        testUsers.student.token
      );
      
      assert(response.status === 403, `Expected 403, got ${response.status}`);
    });

    await test('Admin can delete document (200)', async () => {
      const response = await makeRequest(
        'DELETE',
        `/documents/${uploadedDocId}`,
        null,
        testUsers.admin.token
      );
      
      assert([200, 204].includes(response.status), `Expected 200/204, got ${response.status}`);
    });

    await test('Faculty CANNOT delete document (403)', async () => {
      // Upload new doc first
      const uploadResp = await makeRequest('POST', '/documents/upload', {
        studentId: testUsers.student.id,
        filename: 'test.pdf',
        contentType: 'application/pdf'
      }, testUsers.admin.token);

      const docId = uploadResp.data.data?.id;
      if (docId) {
        const response = await makeRequest(
          'DELETE',
          `/documents/${docId}`,
          null,
          testUsers.faculty.token
        );
        
        assert(response.status === 403, `Expected 403, got ${response.status}`);
      }
    });
  }

  // ============================================
  // Phase 6: Authorization Tests - Faculty Endpoint
  // ============================================
  console.log('\n👨‍🏫 Phase 6: Faculty Endpoint Authorization\n');

  await test('Admin can list faculty (200)', async () => {
    const response = await makeRequest('GET', '/faculty', null, testUsers.admin.token);
    assert(response.status === 200, `Expected 200, got ${response.status}`);
  });

  await test('Student CANNOT list faculty (403)', async () => {
    const response = await makeRequest('GET', '/faculty', null, testUsers.student.token);
    assert(response.status === 403, `Expected 403, got ${response.status}`);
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

  // Exit with appropriate code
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
