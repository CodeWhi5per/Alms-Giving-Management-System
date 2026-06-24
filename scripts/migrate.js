#!/usr/bin/env node

/**
 * Data Migration Script
 * Converts localStorage data to MySQL database
 *
 * Usage: node scripts/migrate.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'dansala_db',
};

// Sample data from localStorage (replace with actual data)
const SAMPLE_DATA = {
  donations: [
    { id: '1', name: 'Danushka', amount: 5000, collected: true, date: '2025-06-15' },
    { id: '2', name: 'Priyantha', amount: 10000, collected: true, date: '2025-06-16' },
    { id: '3', name: 'Sanduni', amount: 3500, collected: false, date: '2025-06-17' },
    { id: '4', name: 'Chamara', amount: 7500, collected: true, date: '2025-06-18' },
    { id: '5', name: 'Nimal', amount: 2000, collected: false, date: '2025-06-19' },
  ],
  foodItems: [
    { id: '1', item_name: 'Noodles', quantity: 10, unit: 'kg', unit_price: 180, total: 1800, category: 'Ingredients', date: '2025-06-18' },
    { id: '2', item_name: 'Vegetables', quantity: 5, unit: 'kg', unit_price: 120, total: 600, category: 'Ingredients', date: '2025-06-18' },
    { id: '3', item_name: 'Cooking Oil', quantity: 3, unit: 'liters', unit_price: 350, total: 1050, category: 'Ingredients', date: '2025-06-18' },
    { id: '4', item_name: 'Cooking Gas', quantity: 2, unit: 'units', unit_price: 2800, total: 5600, category: 'Cooking Gas', date: '2025-06-18' },
  ],
  budgetItems: [
    {
      id: '1',
      topic: 'Decoration Budget',
      description: 'Stage and venue decoration items',
      estimated_amount: 15000,
      date: '2025-06-18',
      lineItems: [
        { id: '1-1', item_name: 'Flags', quantity: 50, unit_price: 100, total: 5000 },
        { id: '1-2', item_name: 'Lights', quantity: 100, unit_price: 80, total: 8000 },
        { id: '1-3', item_name: 'Flowers', quantity: 200, unit_price: 25, total: 5000 },
      ],
    },
  ],
};

async function migrateData() {
  let connection;
  try {
    console.log('📊 Starting data migration...\n');

    connection = await mysql.createConnection(config);
    console.log('✓ Connected to MySQL database');

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...');
    await connection.execute('DELETE FROM budget_line_items');
    await connection.execute('DELETE FROM budget_items');
    await connection.execute('DELETE FROM food_items');
    await connection.execute('DELETE FROM donations');
    console.log('✓ Cleared existing data');

    // Migrate donations
    console.log('\n💰 Migrating donations...');
    for (const donation of SAMPLE_DATA.donations) {
      await connection.execute(
        'INSERT INTO donations (id, name, amount, collected, date) VALUES (?, ?, ?, ?, ?)',
        [donation.id, donation.name, donation.amount, donation.collected, donation.date]
      );
    }
    console.log(`✓ Migrated ${SAMPLE_DATA.donations.length} donations`);

    // Migrate food items
    console.log('\n🍜 Migrating food items...');
    for (const item of SAMPLE_DATA.foodItems) {
      await connection.execute(
        'INSERT INTO food_items (id, item_name, quantity, unit, unit_price, total, category, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [item.id, item.item_name, item.quantity, item.unit, item.unit_price, item.total, item.category, item.date]
      );
    }
    console.log(`✓ Migrated ${SAMPLE_DATA.foodItems.length} food items`);

    // Migrate budget items
    console.log('\n💼 Migrating budget items...');
    for (const budget of SAMPLE_DATA.budgetItems) {
      await connection.execute(
        'INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES (?, ?, ?, ?, ?)',
        [budget.id, budget.topic, budget.description, budget.estimated_amount, budget.date]
      );

      // Migrate line items
      for (const lineItem of budget.lineItems) {
        await connection.execute(
          'INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES (?, ?, ?, ?, ?, ?)',
          [lineItem.id, budget.id, lineItem.item_name, lineItem.quantity, lineItem.unit_price, lineItem.total]
        );
      }
    }
    console.log(`✓ Migrated ${SAMPLE_DATA.budgetItems.length} budget items`);

    console.log('\n✅ Data migration completed successfully!\n');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run migration
migrateData().catch(console.error);

