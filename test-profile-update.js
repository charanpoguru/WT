const http = require('http');

// Step 1: Login to get JWT token
console.log('🔐 Step 1: Logging in...');

const loginData = JSON.stringify({
  email: 'alex@univ.edu',
  password: 'password'
});

const loginOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': loginData.length
  }
};

const loginReq = http.request(loginOptions, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    if (res.statusCode === 200) {
      const loginResponse = JSON.parse(data);
      const token = loginResponse.data.token;
      console.log('✅ Login successful, token:', token.substring(0, 20) + '...');
      
      // Step 2: Update profile with year that needs normalization
      console.log('\n📝 Step 2: Updating profile with year="2nd"...');
      
      const updateData = JSON.stringify({
        firstName: 'Alex',
        lastName: 'Kumar',
        email: 'alex@univ.edu',
        department: 'Computer Science',
        year: '2nd',  // This should be normalized to '2nd Year'
        rollNumber: 'CS001',
        dateOfBirth: '2003-01-15',
        bloodGroup: 'O+',
        nationality: 'Indian',
        fatherName: 'Kumar Senior',
        motherName: 'Kumar Ma',
        address: '123 Main St'
      });
      
      const updateOptions = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/students/profile/me',
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': updateData.length,
          'Authorization': `Bearer ${token}`
        }
      };
      
      const updateReq = http.request(updateOptions, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          console.log(`\n${res.statusCode === 200 ? '✅' : '❌'} Status: ${res.statusCode}`);
          try {
            const updateResponse = JSON.parse(data);
            console.log('Response:', JSON.stringify(updateResponse, null, 2));
            
            if (res.statusCode === 200 && updateResponse.data) {
              console.log('\n✨ Success! Profile updated. Year value in DB:', updateResponse.data.year);
              if (updateResponse.data.year === '2nd Year') {
                console.log('✅ Year was correctly normalized from "2nd" to "2nd Year"');
              }
            }
          } catch (e) {
            console.log('Response:', data);
          }
        });
      });
      
      updateReq.on('error', console.error);
      updateReq.write(updateData);
      updateReq.end();
    } else {
      console.log('❌ Login failed:', data);
    }
  });
});

loginReq.on('error', console.error);
loginReq.write(loginData);
loginReq.end();
