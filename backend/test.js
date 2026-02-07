require('dotenv').config();
const axios = require('axios');

async function testEndpoints() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found');
    return;
  }

  console.log('🔑 API Key:', apiKey.substring(0, 10) + '...\n');

  const endpoints = [
    // Your working project endpoint
    {
      name: 'v1beta/openai (your working project)',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      data: {
        model: "gemini-1.5-flash",
        messages: [{ role: "user", content: "Say hello" }]
      }
    },
    // Standard Gemini endpoints
    {
      name: 'v1beta/models (standard)',
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data: {
        contents: [{ 
          role: "user", 
          parts: [{ text: "Say hello" }] 
        }]
      }
    },
    {
      name: 'v1/models (new)',
      url: `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data: {
        contents: [{ 
          role: "user", 
          parts: [{ text: "Say hello" }] 
        }]
      }
    },
    // OpenAI-compatible endpoint
    {
      name: 'v1/openai (alternative)',
      url: 'https://generativelanguage.googleapis.com/v1/openai/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      data: {
        model: "gemini-1.5-flash",
        messages: [{ role: "user", content: "Say hello" }]
      }
    }
  ];

  for (const endpoint of endpoints) {
    console.log(`🧪 Testing: ${endpoint.name}`);
    console.log(`   URL: ${endpoint.url.split('?')[0]}`);
    
    try {
      const response = await axios({
        url: endpoint.url,
        method: endpoint.method,
        headers: endpoint.headers,
        data: endpoint.data,
        timeout: 10000
      });

      console.log(`✅ SUCCESS!`);
      console.log(`   Response: ${JSON.stringify(response.data).substring(0, 100)}...\n`);
      return endpoint; // Return the first working endpoint
      
    } catch (error) {
      console.log(`❌ FAILED: ${error.response?.status || error.code} - ${error.message}`);
      if (error.response?.data?.error) {
        console.log(`   Error: ${JSON.stringify(error.response.data.error)}`);
      }
      console.log();
    }
  }

  console.log('🚫 No endpoints worked. Please check:');
  console.log('1. API key is valid');
  console.log('2. Gemini API is enabled in Google Cloud Console');
  console.log('3. Billing is enabled for the project');
}

testEndpoints();