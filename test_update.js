const http = require('http');

async function testProfileUpdate() {
  // First login
  const loginData = JSON.stringify({
    email: 'charanpoguru2@gmail.com',
    password: 'password'
  });

  const loginPromise = new Promise((resolve, reject) => {
    const req = http.request('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(loginData);
    req.end();
  });

  const loginRes = await loginPromise;
  console.log('Login response:', JSON.stringify(loginRes, null, 2));

  const token = loginRes?.token || loginRes?.data?.token;
  if (!token) {
    console.log('Failed to get token');
    process.exit(1);
  }

  console.log('✓ Got token');

  // Now update profile
  const profileData = JSON.stringify({
    name: 'Charan Updated',
    email: 'charanpoguru2@gmail.com',
    phone: '9876543210',
    department: 'Computer Science',
    year: '2nd Year',
    dateOfBirth: '2003-05-15',
    bloodGroup: 'B+',
    nationality: 'Indian',
    fatherName: 'Father',
    motherName: 'Mother',
    address: '123 Main St'
  });

  const updatePromise = new Promise((resolve, reject) => {
    const req = http.request('http://localhost:5000/api/students/profile/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(profileData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(profileData);
    req.end();
  });

  const updateRes = await updatePromise;
  console.log('\n✓ Profile update response:');
  console.log(JSON.stringify(updateRes, null, 2));

  // Now fetch the profile again to verify it was saved
  await new Promise(resolve => setTimeout(resolve, 1000));

  const fetchPromise = new Promise((resolve, reject) => {
    const req = http.request('http://localhost:5000/api/students/profile/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });

  const fetchRes = await fetchPromise;
  console.log('\n✓ Profile fetch (verify persistence):');
  console.log(JSON.stringify(fetchRes, null, 2));
  
  // Check if phone was actually persisted
  const phoneFromDB = fetchRes?.data?.phone || fetchRes?.phone;
  if (phoneFromDB === '9876543210') {
    console.log('\n✅ SUCCESS! Profile changes are persisting in the database!');
  } else {
    console.log('\n❌ FAIL: Phone number did not persist:', phoneFromDB);
  }
}

testProfileUpdate().catch(console.error);
