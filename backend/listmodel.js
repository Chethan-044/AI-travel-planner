require('dotenv').config();
const axios = require('axios');

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found');
    return;
  }

  console.log('🔑 API Key:', apiKey.substring(0, 10) + '...\n');
  
  // First, let's check if the API key is valid
  console.log('1. Testing API key validity...');
  try {
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      { timeout: 10000 }
    );
    
    console.log('✅ API key is valid!');
    console.log('\n📋 Available models:');
    
    const models = response.data.models || [];
    
    if (models.length === 0) {
      console.log('No models found. You may need to enable the API.');
    } else {
      models.forEach(model => {
        console.log(`\n📦 ${model.name}`);
        console.log(`   Display: ${model.displayName}`);
        console.log(`   Description: ${model.description}`);
        console.log(`   Supported: ${model.supportedGenerationMethods?.join(', ') || 'None'}`);
        console.log(`   Version: ${model.version}`);
      });
      
      // Check for common working models
      console.log('\n🔍 Looking for common working models:');
      const commonModels = ['gemini-pro', 'gemini-1.0-pro', 'text-bison-001', 'chat-bison-001'];
      
      const available = models.filter(m => commonModels.includes(m.name.split('/').pop()));
      if (available.length > 0) {
        console.log('Found these working models:');
        available.forEach(m => console.log(`   ✅ ${m.name}`));
      } else {
        console.log('No common models found. Trying all models...');
      }
      
      // Test each model that supports generateContent
      console.log('\n🧪 Testing models that support generateContent:');
      const generateModels = models.filter(m => 
        m.supportedGenerationMethods?.includes('generateContent')
      );
      
      for (const model of generateModels.slice(0, 5)) { // Test first 5
        const modelName = model.name.split('/').pop();
        console.log(`\n   Testing ${modelName}...`);
        
        try {
          const testResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              contents: [{
                parts: [{ text: "Say 'Hello' if working" }]
              }]
            },
            {
              headers: { 'Content-Type': 'application/json' },
              timeout: 10000
            }
          );
          
          console.log(`   ✅ ${modelName} WORKS!`);
          console.log(`      Response: ${testResponse.data.candidates[0].content.parts[0].text}`);
          
        } catch (error) {
          console.log(`   ❌ ${modelName} failed: ${error.response?.status || error.code}`);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ API key test failed:', error.message);
    
    if (error.response?.status === 403) {
      console.log('\n🔒 Possible issues:');
      console.log('1. API not enabled in Google Cloud Console');
      console.log('2. Billing not enabled');
      console.log('3. API key restricted (check API key restrictions)');
      console.log('\n📋 To fix:');
      console.log('1. Go to: https://console.cloud.google.com/');
      console.log('2. Enable "Generative Language API"');
      console.log('3. Set up billing if not already done');
      console.log('4. Check API key restrictions');
    } else if (error.response?.status === 401) {
      console.log('\n🔑 Invalid API key');
      console.log('Generate a new key at: https://makersuite.google.com/app/apikey');
    }
  }
}

listModels();