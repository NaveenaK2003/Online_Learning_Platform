const fetch = require('node-fetch');

async function testJWTDebug() {
  try {
    console.log('=== JWT Token Debug Test ===');
    
    // Step 1: Login to get a token
    console.log('\n1. Attempting login...');
    const loginResponse = await fetch('http://localhost:8070/api/learnsphere/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'pootheshmm@gmail.com',
        password: 'password123'
      })
    });

    console.log('Login response status:', loginResponse.status);
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('Login successful!');
      console.log('Token received:', loginData.token ? 'Yes' : 'No');
      console.log('Is instructor:', loginData.instructor);
      
      // Step 2: Test the new email endpoint
      console.log('\n2. Testing user/email endpoint...');
      const userResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/email/pootheshmm@gmail.com`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('User endpoint response status:', userResponse.status);
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        console.log('User data retrieved successfully:', userData);
      } else {
        const errorText = await userResponse.text();
        console.log('User endpoint error:', errorText);
      }
      
      // Step 3: Test the original ID endpoint
      console.log('\n3. Testing user/{id} endpoint...');
      const userByIdResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/1`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('User by ID endpoint response status:', userByIdResponse.status);
      
      if (userByIdResponse.ok) {
        const userByIdData = await userByIdResponse.json();
        console.log('User by ID data:', userByIdData);
      } else {
        const errorText = await userByIdResponse.text();
        console.log('User by ID endpoint error:', errorText);
      }
      
      // Step 4: Test without token
      console.log('\n4. Testing without token...');
      const noTokenResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/email/pootheshmm@gmail.com`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('No token response status:', noTokenResponse.status);
      
    } else {
      const errorText = await loginResponse.text();
      console.log('Login failed:', errorText);
    }
  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testJWTDebug(); 