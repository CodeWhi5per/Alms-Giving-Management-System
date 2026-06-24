import { getConnection } from '../lib/db';

const SQL_QUERIES = [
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
  )`,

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
  )`,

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
  )`,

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
  )`,
];

export async function initializeDatabase() {
  const connection = await getConnection();

  try {
    console.log('Initializing database schema...');

    for (const query of SQL_QUERIES) {
      await connection.execute(query);
      console.log('✓ Query executed successfully');
    }

    console.log('✓ Database schema initialized successfully!');
  } catch (error) {
    console.error('✗ Error initializing database:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

// Run if executed directly
if (require.main === module) {
  initializeDatabase().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

