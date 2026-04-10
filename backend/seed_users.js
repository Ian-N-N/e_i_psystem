const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    const salt = await bcrypt.genSalt(10);
    const adminPass = await bcrypt.hash('admin123', salt);
    const cashierPass = await bcrypt.hash('cashier123', salt);
    const customerPass = await bcrypt.hash('customer123', salt);

    console.log('Inserting demo users...');
    await db.query(`
      INSERT INTO users (username, password_hash, role) VALUES 
      ('admin', $1, 'admin'),
      ('cashier', $2, 'cashier'),
      ('customer', $3, 'customer')
      ON CONFLICT (username) DO NOTHING
    `, [adminPass, cashierPass, customerPass]);

    console.log('Demo users seeded successfully!');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seed();
