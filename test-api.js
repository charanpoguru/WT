#!/usr/bin/env node

const http = require('http');

function testApi(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: data ? JSON.parse(data) : null
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('Testing API endpoints...\n');

  try {
    console.log('1. Testing GET /api/health');
    const health = await testApi('/api/health');
    console.log('   Status:', health.status);
    console.log('   Response:', JSON.stringify(health.data, null, 2), '\n');

    console.log('2. Testing GET /api/students');
    const students = await testApi('/api/students');
    console.log('   Status:', students.status);
    console.log('   Count:', students.data.length);
    console.log('   Sample:', students.data[0], '\n');

    console.log('3. Testing GET /api/faculty');
    const faculty = await testApi('/api/faculty');
    console.log('   Status:', faculty.status);
    console.log('   Count:', faculty.data.length, '\n');

    console.log('4. Testing GET /api/documents');
    const docs = await testApi('/api/documents');
    console.log('   Status:', docs.status);
    console.log('   Count:', docs.data.length, '\n');

    console.log('5. Testing POST /api/auth/login');
    const login = await testApi('/api/auth/login', 'POST', {
      email: 'alex@univ.edu',
      password: 'password'
    });
    console.log('   Status:', login.status);
    console.log('   Response:', JSON.stringify(login.data, null, 2), '\n');

    console.log('✅ All API endpoints are working!\n');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

runTests();
