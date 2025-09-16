const fetch = require('node-fetch');

async function testJWT() {
  try {
    // First, login to get a token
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
      console.log('Login successful, token received');
      
      // Now test the user endpoint with the token
      const userResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/email/pootheshmm@gmail.com`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('User endpoint response status:', userResponse.status);
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        console.log('User data:', userData);
      } else {
        const errorText = await userResponse.text();
        console.log('User endpoint error:', errorText);
      }
    } else {
      const errorText = await loginResponse.text();
      console.log('Login failed:', errorText);
    }
  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testJWT(); 