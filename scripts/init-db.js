#!/usr/bin/env node

/**
 * Database Initialization Script
 * Initializes MySQL schema for the Dansala project
 *
 * Usage: node scripts/init-db.js
 */

const mysql = require('mysql2/promise');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

const database = process.env.DB_NAME || 'dansala_db';

const SQL_QUERIES = [
  // Create database if not exists
  `CREATE DATABASE IF NOT EXISTS ${database}`,


  // Donations table
  `CREATE TABLE IF NOT EXISTS donations (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    collected BOOLEAN DEFAULT FALSE,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    INDEX idx_collected (collected)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Food items table
  `CREATE TABLE IF NOT EXISTS food_items (
    id VARCHAR(36) PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100),
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    INDEX idx_category (category)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Budget items table
  `CREATE TABLE IF NOT EXISTS budget_items (
    id VARCHAR(36) PRIMARY KEY,
    topic VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Budget line items table
  `CREATE TABLE IF NOT EXISTS budget_line_items (
    id VARCHAR(36) PRIMARY KEY,
    budget_id VARCHAR(36) NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (budget_id) REFERENCES budget_items(id) ON DELETE CASCADE,
    INDEX idx_budget_id (budget_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

async function initializeDatabase() {
  let connection;
  try {
    console.log('🔧 Initializing database...\n');

    connection = await mysql.createConnection(config);
    console.log('✓ Connected to MySQL server');

    // Create database first
    try {
      await connection.query(`CREATE DATABASE IF NOT EXISTS ${database}`);
      console.log(`✓ Database '${database}' ready`);
    } catch (error) {
      console.error(`❌ Error creating database:`, error.message);
      throw error;
    }

    // Close connection and reconnect to the specific database
    await connection.end();
    connection = await mysql.createConnection({
      ...config,
      database: database,
    });

    // Create tables - skip the first query (CREATE DATABASE) and USE statement
    for (let i = 1; i < SQL_QUERIES.length; i++) {
      const query = SQL_QUERIES[i];
      try {
        await connection.query(query);
        if (query.includes('CREATE TABLE')) {
          const tableName = query.match(/CREATE TABLE IF NOT EXISTS (\w+)/)?.[1];
          console.log(`✓ Table '${tableName}' created/verified`);
        }
      } catch (error) {
        console.error(`❌ Error executing query:`, error.message);
        throw error;
      }
    }

    console.log('\n✅ Database initialization completed successfully!\n');
  } catch (error) {
    console.error('❌ Initialization failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run if executed directly
if (require.main === module) {
  initializeDatabase().catch(console.error);
}

module.exports = { initializeDatabase };

