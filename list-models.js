const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyCYcteq4iOgJNZFaSYS7v6f8_CbfX_Pxu8';

const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
  try {
    console.log('Fetching available models for your API key...\n');
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
    );
    
    const data = await response.json();
    
    if (data.models) {
      console.log('✅ Available models:\n');
      data.models.forEach(model => {
        if (model.supportedGenerationMethods?.includes('generateContent')) {
          console.log(`✓ ${model.name.replace('models/', '')}`);
          console.log(`  Description: ${model.description}`);
          console.log('');
        }
      });
    } else {
      console.log('❌ No models found or API key issue');
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

listModels();
