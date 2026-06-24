#!/usr/bin/env node

/**
 * Quick Start Script
 * Automates the initial setup of the Dansala project
 *
 * Usage: node scripts/quickstart.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function quickStart() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║          🍜 DANSALA PROJECT - QUICK START WIZARD 🍜         ║');
  console.log('╚═════════════════════════════════════���══════════════════════╝\n');

  try {
    // Check if .env.local exists
    const envPath = path.join(__dirname, '../.env.local');
    let envContent = '';

    if (fs.existsSync(envPath)) {
      console.log('✓ Found existing .env.local file\n');
      envContent = fs.readFileSync(envPath, 'utf-8');
    } else {
      console.log('⚠️  No .env.local file found. Let\'s set up your database connection.\n');

      const dbHost = await question('MySQL Host (default: localhost): ') || 'localhost';
      const dbPort = await question('MySQL Port (default: 3306): ') || '3306';
      const dbUser = await question('MySQL User (default: root): ') || 'root';
      const dbPassword = await question('MySQL Password: ') || '';
      const dbName = await question('Database Name (default: dansala_db): ') || 'dansala_db';

      envContent = `# MySQL Database Configuration
DB_HOST=${dbHost}
DB_PORT=${dbPort}
DB_USER=${dbUser}
DB_PASSWORD=${dbPassword}
DB_NAME=${dbName}

# Application Environment
NODE_ENV=development
`;

      fs.writeFileSync(envPath, envContent);
      console.log('\n✓ Created .env.local file with your configuration\n');
    }

    // Check if node_modules exists
    if (!fs.existsSync(path.join(__dirname, '../node_modules'))) {
      console.log('📦 Installing dependencies...\n');
      const { execSync } = require('child_process');
      try {
        execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
        console.log('\n✓ Dependencies installed\n');
      } catch (error) {
        console.error('❌ Failed to install dependencies');
        process.exit(1);
      }
    } else {
      console.log('✓ Dependencies already installed\n');
    }

    // Ask about initializing database
    const initDb = await question('Initialize database schema? (y/n): ');
    if (initDb.toLowerCase() === 'y') {
      console.log('\n🔧 Initializing database...\n');
      const { execSync } = require('child_process');
      try {
        execSync('node scripts/init-db.js', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
        console.log('\n✓ Database initialized\n');

        // Ask about migrating sample data
        const migrate = await question('Migrate sample data? (y/n): ');
        if (migrate.toLowerCase() === 'y') {
          console.log('\n📊 Migrating sample data...\n');
          try {
            execSync('node scripts/migrate.js', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
            console.log('\n✓ Sample data migrated\n');
          } catch (error) {
            console.error('⚠️  Sample data migration failed. You can run it later with: npm run migrate\n');
          }
        }
      } catch (error) {
        console.error('❌ Database initialization failed. Check your MySQL connection and .env.local settings.\n');
        process.exit(1);
      }
    }

    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                  ✅ SETUP COMPLETE! ✅                     ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('📚 Next steps:\n');
    console.log('   1. Review .env.local to ensure correct database settings');
    console.log('   2. Start development server:');
    console.log('      npm run dev\n');
    console.log('   3. Open http://localhost:3000 in your browser\n');
    console.log('📖 For detailed setup information, see: SETUP_GUIDE.md\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

quickStart().catch(console.error);

