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
      ('cashier', $2, 'cashier')
      ON CONFLICT (username) DO NOTHING
    `, [adminPass, cashierPass]);

    console.log('Inserting demo customer...');
    await db.query(`
      INSERT INTO customers (first_name, last_name, email, password_hash) VALUES 
      ('Demo', 'Customer', 'customer@example.com', $1)
      ON CONFLICT (email) DO NOTHING
    `, [customerPass]);

    console.log('Inserting default advertisement...');
    await db.query(`
      INSERT INTO advertisements (title, image_url, link_url, is_active) VALUES 
      ('Elevate Your Tech', '/ads/hero_ad.png', '/', true)
      ON CONFLICT DO NOTHING
    `);

    console.log('Demo data seeded successfully!');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seed();
