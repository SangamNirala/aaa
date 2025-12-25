#!/usr/bin/env node

/**
 * AdaptiLearn Setup Verification Script
 * Run this to verify your environment is configured correctly
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 AdaptiLearn Setup Verification\n');

let hasErrors = false;
let hasWarnings = false;

// Check Node.js version
console.log('Checking Node.js version...');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion >= 20) {
  console.log(`✅ Node.js ${nodeVersion} (>= 20 required)\n`);
} else {
  console.log(`❌ Node.js ${nodeVersion} - Version 20 or higher required\n`);
  hasErrors = true;
}

// Check if .env exists
console.log('Checking environment configuration...');
const envPath = path.join(__dirname, '.env');

if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  
  // Read and check .env contents
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Check for required variables
  const requiredVars = ['GEMINI_API_KEY', 'MONGODB_URI'];
  const missingVars = [];
  
  requiredVars.forEach(varName => {
    const regex = new RegExp(`^${varName}=.+`, 'm');
    if (!regex.test(envContent)) {
      missingVars.push(varName);
    }
  });
  
  if (missingVars.length > 0) {
    console.log(`⚠️  Missing or empty variables: ${missingVars.join(', ')}`);
    hasWarnings = true;
  } else {
    console.log('✅ Required environment variables are set');
  }
  
  // Check if using example values
  if (envContent.includes('your_gemini_api_key_here')) {
    console.log('⚠️  GEMINI_API_KEY appears to be the example value');
    hasWarnings = true;
  }
  
  console.log('');
} else {
  console.log('❌ .env file not found');
  console.log('   Run: cp .env.example .env\n');
  hasErrors = true;
}

// Check if node_modules exists
console.log('Checking dependencies...');
const nodeModulesPath = path.join(__dirname, 'node_modules');

if (fs.existsSync(nodeModulesPath)) {
  console.log('✅ node_modules directory exists');
  
  // Check for key dependencies
  const keyDeps = ['express', 'mongoose', '@google/generative-ai', 'socket.io'];
  const missingDeps = [];
  
  keyDeps.forEach(dep => {
    const depPath = path.join(nodeModulesPath, dep);
    if (!fs.existsSync(depPath)) {
      missingDeps.push(dep);
    }
  });
  
  if (missingDeps.length > 0) {
    console.log(`⚠️  Missing dependencies: ${missingDeps.join(', ')}`);
    console.log('   Run: npm install');
    hasWarnings = true;
  } else {
    console.log('✅ Key dependencies are installed');
  }
  
  console.log('');
} else {
  console.log('❌ node_modules not found');
  console.log('   Run: npm install\n');
  hasErrors = true;
}

// Check if TypeScript is compiled
console.log('Checking TypeScript compilation...');
const distPath = path.join(__dirname, 'dist');

if (fs.existsSync(distPath)) {
  console.log('✅ dist directory exists (TypeScript compiled)');
  console.log('');
} else {
  console.log('⚠️  dist directory not found');
  console.log('   TypeScript not yet compiled (will compile on first run)');
  console.log('   Or run: npm run build\n');
}

// Check project structure
console.log('Checking project structure...');
const requiredDirs = [
  'src',
  'src/config',
  'src/controllers',
  'src/middleware',
  'src/models',
  'src/routes',
  'src/services',
  'src/types',
  'src/utils'
];

const missingDirs = requiredDirs.filter(dir => !fs.existsSync(path.join(__dirname, dir)));

if (missingDirs.length === 0) {
  console.log('✅ All required directories exist');
  console.log('');
} else {
  console.log(`❌ Missing directories: ${missingDirs.join(', ')}\n`);
  hasErrors = true;
}

// Check documentation
console.log('Checking documentation...');
const docs = ['README.md', 'QUICKSTART.md', 'API_DOCUMENTATION.md'];
const missingDocs = docs.filter(doc => !fs.existsSync(path.join(__dirname, doc)));

if (missingDocs.length === 0) {
  console.log('✅ Documentation files present');
  console.log('');
} else {
  console.log(`⚠️  Missing documentation: ${missingDocs.join(', ')}\n`);
  hasWarnings = true;
}

// Summary
console.log('═══════════════════════════════════════════════════════');

if (!hasErrors && !hasWarnings) {
  console.log('✅ All checks passed! Your setup looks good.');
  console.log('\nNext steps:');
  console.log('1. Make sure MongoDB is running');
  console.log('2. Run: npm run dev');
  console.log('3. Open: examples/simple-client.html');
  console.log('\nOr follow QUICKSTART.md for detailed instructions.');
} else if (hasErrors) {
  console.log('❌ Setup incomplete. Please fix the errors above.');
  console.log('\nQuick fix:');
  console.log('1. cp .env.example .env');
  console.log('2. Edit .env and add your GEMINI_API_KEY');
  console.log('3. npm install');
  console.log('4. npm run dev');
} else if (hasWarnings) {
  console.log('⚠️  Setup mostly complete, but check warnings above.');
  console.log('\nYou can probably run the server, but:');
  console.log('- Make sure to set your actual GEMINI_API_KEY in .env');
  console.log('- Make sure MongoDB is running');
  console.log('\nThen run: npm run dev');
}

console.log('═══════════════════════════════════════════════════════\n');

process.exit(hasErrors ? 1 : 0);
