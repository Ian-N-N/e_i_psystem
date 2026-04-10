const fs = require('fs');
const path = require('path');
const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database_schema.sql'), 'utf-8');
    
    console.log('Refreshing schema...');
    await db.query(sql);
    
    console.log('Seeding initial users...');
    const salt = await bcrypt.genSalt(10);
    const adminPass = await bcrypt.hash('admin123', salt);
    const cashierPass = await bcrypt.hash('cashier123', salt);
    const customerPass = await bcrypt.hash('customer123', salt);

    await db.query(`
      INSERT INTO users (username, password_hash, role) VALUES 
      ('admin', $1, 'admin'),
      ('cashier', $2, 'cashier')
      ON CONFLICT (username) DO NOTHING
    `, [adminPass, cashierPass]);

    await db.query(`
      INSERT INTO customers (first_name, last_name, email, password_hash) VALUES 
      ('John', 'Doe', 'customer@example.com', $1)
      ON CONFLICT (email) DO NOTHING
    `, [customerPass]);

    console.log('Database and Users seeded successfully!');
  } catch (err) {
    console.error('Error during seeding process:', err);
  } finally {
    process.exit();
  }
}

seed();
