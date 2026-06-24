#!/usr/bin/env node

/**
 * Database Seed Script
 * Populates the database with initial data for development/testing
 */

require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');

const SEED_DONATIONS = [
  { id: 'seed-d-1', name: 'Danushka', amount: 5000, collected: true, date: '2025-06-15' },
  { id: 'seed-d-2', name: 'Priyantha', amount: 10000, collected: true, date: '2025-06-16' },
  { id: 'seed-d-3', name: 'Sanduni', amount: 3500, collected: false, date: '2025-06-17' },
  { id: 'seed-d-4', name: 'Chamara', amount: 7500, collected: true, date: '2025-06-18' },
  { id: 'seed-d-5', name: 'Nimal', amount: 2000, collected: false, date: '2025-06-19' },
];

const SEED_FOOD_ITEMS = [
  { id: 'seed-f-1', item_name: 'Noodles', quantity: 10, unit: 'kg', unit_price: 180, total: 1800, category: 'Ingredients', date: '2025-06-18' },
  { id: 'seed-f-2', item_name: 'Vegetables', quantity: 5, unit: 'kg', unit_price: 120, total: 600, category: 'Ingredients', date: '2025-06-18' },
  { id: 'seed-f-3', item_name: 'Cooking Oil', quantity: 3, unit: 'liters', unit_price: 350, total: 1050, category: 'Ingredients', date: '2025-06-18' },
  { id: 'seed-f-4', item_name: 'Cooking Gas', quantity: 2, unit: 'units', unit_price: 2800, total: 5600, category: 'Cooking Gas', date: '2025-06-18' },
];

const SEED_BUDGET_ITEMS = [
  { id: 'seed-b-1', topic: 'Decoration Budget', description: 'Stage and venue decoration items', estimated_amount: 15000, date: '2025-06-19' },
  { id: 'seed-b-2', topic: 'Transport Budget', description: 'Vehicle hire and fuel costs', estimated_amount: 8000, date: '2025-06-18' },
];

const SEED_BUDGET_LINE_ITEMS = [
  { id: 'seed-bl-1', budget_id: 'seed-b-1', item_name: 'Tent', quantity: 1, unit_price: 3500, total: 3500 },
  { id: 'seed-bl-2', budget_id: 'seed-b-1', item_name: 'Tables', quantity: 10, unit_price: 150, total: 1500 },
  { id: 'seed-bl-3', budget_id: 'seed-b-1', item_name: 'Chairs', quantity: 50, unit_price: 80, total: 4000 },
  { id: 'seed-bl-4', budget_id: 'seed-b-2', item_name: 'Van Hire', quantity: 2, unit_price: 3000, total: 6000 },
];

async function seedDatabase() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dansala_db',
  });

  try {
    console.log('🌱 Starting database seeding...\n');

    const connection = await pool.getConnection();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await connection.execute('DELETE FROM budget_line_items');
    await connection.execute('DELETE FROM budget_items');
    await connection.execute('DELETE FROM food_items');
    await connection.execute('DELETE FROM donations');
    console.log('✓ Existing data cleared\n');

    // Seed donations
    console.log('📝 Seeding donations...');
    for (const donation of SEED_DONATIONS) {
      await connection.execute(
        'INSERT INTO donations (id, name, amount, collected, date) VALUES (?, ?, ?, ?, ?)',
        [donation.id, donation.name, donation.amount, donation.collected, donation.date]
      );
    }
    console.log(`✓ ${SEED_DONATIONS.length} donations added\n`);

    // Seed food items
    console.log('🍽️  Seeding food items...');
    for (const item of SEED_FOOD_ITEMS) {
      await connection.execute(
        'INSERT INTO food_items (id, item_name, quantity, unit, unit_price, total, category, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [item.id, item.item_name, item.quantity, item.unit, item.unit_price, item.total, item.category, item.date]
      );
    }
    console.log(`✓ ${SEED_FOOD_ITEMS.length} food items added\n`);

    // Seed budget items
    console.log('💰 Seeding budget items...');
    for (const budget of SEED_BUDGET_ITEMS) {
      await connection.execute(
        'INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES (?, ?, ?, ?, ?)',
        [budget.id, budget.topic, budget.description, budget.estimated_amount, budget.date]
      );
    }
    console.log(`✓ ${SEED_BUDGET_ITEMS.length} budget items added\n`);

    // Seed budget line items
    console.log('📋 Seeding budget line items...');
    for (const lineItem of SEED_BUDGET_LINE_ITEMS) {
      await connection.execute(
        'INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES (?, ?, ?, ?, ?, ?)',
        [lineItem.id, lineItem.budget_id, lineItem.item_name, lineItem.quantity, lineItem.unit_price, lineItem.total]
      );
    }
    console.log(`✓ ${SEED_BUDGET_LINE_ITEMS.length} budget line items added\n`);

    await connection.end();

    console.log('✅ Database seeding completed successfully!');
    console.log('\nSeed Summary:');
    console.log(`  - Donations: ${SEED_DONATIONS.length}`);
    console.log(`  - Food Items: ${SEED_FOOD_ITEMS.length}`);
    console.log(`  - Budget Items: ${SEED_BUDGET_ITEMS.length}`);
    console.log(`  - Budget Line Items: ${SEED_BUDGET_LINE_ITEMS.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();

