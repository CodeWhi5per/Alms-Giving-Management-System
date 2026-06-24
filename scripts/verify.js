#!/usr/bin/env node

/**
 * Verification Script
 * Checks that all migration components are in place
 *
 * Usage: node scripts/verify.js
 */

const fs = require('fs');
const path = require('path');

const checks = {
  files: [
    'lib/db.ts',
    'lib/types.ts',
    'lib/totals.ts',
    'hooks/useData.ts',
    'app/api/donations/route.ts',
    'app/api/donations/[id]/route.ts',
    'app/api/donations/[id]/toggle/route.ts',
    'app/api/food-items/route.ts',
    'app/api/food-items/[id]/route.ts',
    'app/api/budget-items/route.ts',
    'app/api/budget-items/[id]/route.ts',
    'app/api/budget-items/[id]/line-items/route.ts',
    'app/api/budget-items/[id]/line-items/[lineItemId]/route.ts',
    'app/api/totals/route.ts',
    'scripts/init-db.js',
    'scripts/migrate.js',
    'scripts/quickstart.js',
    '.env.example',
    'package.json',
    'SETUP_GUIDE.md',
    'MIGRATION_CHECKLIST.md',
    'MIGRATION_SUMMARY.md',
    'README.md',
  ],
  envVariables: ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'],
};

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║           🔍 MIGRATION VERIFICATION SCRIPT 🔍              ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

let allPassed = true;

// Check files
console.log('📁 Checking Files...\n');
const baseDir = path.join(__dirname, '..');
let filesPassed = 0;
let filesFailed = 0;

checks.files.forEach((file) => {
  const filePath = path.join(baseDir, file);
  if (fs.existsSync(filePath)) {
    console.log(`  ✅ ${file}`);
    filesPassed++;
  } else {
    console.log(`  ❌ ${file} - NOT FOUND`);
    filesFailed++;
    allPassed = false;
  }
});

console.log(`\n📊 Files: ${filesPassed} passed, ${filesFailed} failed\n`);

// Check .env.local
console.log('⚙️  Checking Configuration...\n');
const envPath = path.join(baseDir, '.env.local');
const envExamplePath = path.join(baseDir, '.env.example');

if (fs.existsSync(envPath)) {
  console.log('  ✅ .env.local exists');

  const envContent = fs.readFileSync(envPath, 'utf-8');
  let envPassed = 0;
  let envFailed = 0;

  checks.envVariables.forEach((variable) => {
    if (envContent.includes(variable)) {
      console.log(`     ✅ ${variable} configured`);
      envPassed++;
    } else {
      console.log(`     ⚠️  ${variable} not found`);
      envFailed++;
    }
  });

  console.log(`\n  Environment: ${envPassed}/${checks.envVariables.length} variables\n`);
} else {
  console.log('  ❌ .env.local not found');
  console.log('  ℹ️  Copy .env.example to .env.local and update with your values\n');
  allPassed = false;
}

if (fs.existsSync(envExamplePath)) {
  console.log('  ✅ .env.example template exists\n');
} else {
  console.log('  ❌ .env.example template not found\n');
  allPassed = false;
}

// Check package.json scripts
console.log('📦 Checking npm Scripts...\n');
const packagePath = path.join(baseDir, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
const requiredScripts = ['dev', 'build', 'start', 'lint', 'init-db', 'migrate', 'quickstart'];

let scriptsPassed = 0;
let scriptsFailed = 0;

requiredScripts.forEach((script) => {
  if (packageJson.scripts && packageJson.scripts[script]) {
    console.log(`  ✅ npm run ${script}`);
    scriptsPassed++;
  } else {
    console.log(`  ❌ npm run ${script} - NOT FOUND`);
    scriptsFailed++;
    allPassed = false;
  }
});

console.log(`\n📋 Scripts: ${scriptsPassed} passed, ${scriptsFailed} failed\n`);

// Check dependencies
console.log('🔗 Checking Dependencies...\n');
const requiredDeps = ['next', 'react', 'react-dom', 'mysql2', 'lucide-react', 'tailwindcss'];
const requiredDevDeps = ['typescript'];

let depsPassed = 0;
let depsFailed = 0;

requiredDeps.forEach((dep) => {
  if (packageJson.dependencies && packageJson.dependencies[dep]) {
    console.log(`  ✅ ${dep} - ${packageJson.dependencies[dep]}`);
    depsPassed++;
  } else {
    console.log(`  ❌ ${dep} - NOT FOUND`);
    depsFailed++;
    allPassed = false;
  }
});

console.log('');

requiredDevDeps.forEach((dep) => {
  if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
    console.log(`  ✅ ${dep} (dev) - ${packageJson.devDependencies[dep]}`);
    depsPassed++;
  } else {
    console.log(`  ❌ ${dep} (dev) - NOT FOUND`);
    depsFailed++;
    allPassed = false;
  }
});

console.log(`\n📦 Dependencies: ${depsPassed} passed, ${depsFailed} failed\n`);

// Final summary
console.log('╔════════════════════════════════════════════════════════════╗');
if (allPassed) {
  console.log('║                  ✅ ALL CHECKS PASSED ✅                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  console.log('Your migration is ready! Next steps:\n');
  console.log('  1. Update .env.local with your MySQL credentials');
  console.log('  2. Run: npm run quickstart');
  console.log('  3. Or manually: npm run init-db && npm run dev\n');
} else {
  console.log('║              ⚠️  SOME CHECKS FAILED ⚠️                   ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  console.log('Please review the failed items above and ensure all files are present.\n');
  console.log('Documentation:\n');
  console.log('  - SETUP_GUIDE.md');
  console.log('  - MIGRATION_CHECKLIST.md');
  console.log('  - README.md\n');
}

process.exit(allPassed ? 0 : 1);

