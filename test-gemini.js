const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyCYcteq4iOgJNZFaSYS7v6f8_CbfX_Pxu8';

const genAI = new GoogleGenerativeAI(API_KEY);

const modelsToTest = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
];

async function testModel(modelName) {
  try {
    console.log(`\nTesting ${modelName}...`);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Say hello');
    const response = await result.response;
    const text = response.text();
    console.log(`✅ ${modelName} works!`);
    console.log(`Response: ${text.substring(0, 50)}...`);
    return true;
  } catch (error) {
    console.log(`❌ ${modelName} failed: ${error.message}`);
    return false;
  }
}

async function testAllModels() {
  console.log('Testing Gemini API Key and Models...\n');
  console.log(`API Key: ${API_KEY.substring(0, 20)}...`);
  
  for (const modelName of modelsToTest) {
    await testModel(modelName);
  }
  
  console.log('\n✅ Test complete!');
}

testAllModels().catch(console.error);
