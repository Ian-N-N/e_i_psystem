const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all inventory logs
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT il.*, p.name as product_name 
      FROM inventory_logs il
      JOIN products p ON il.product_id = p.id
      ORDER BY il.created_at DESC
      LIMIT 100
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add stock / Log inventory change
router.post('/adjust', async (req, res) => {
  const { product_id, change_amount, reason } = req.body;
  
  try {
    await db.query('BEGIN');
    
    // 1. Insert log
    const logResult = await db.query(
      'INSERT INTO inventory_logs (product_id, change_amount, reason) VALUES ($1, $2, $3) RETURNING *',
      [product_id, change_amount, reason]
    );

    // 2. Update stock quantity
    await db.query(
      'UPDATE products SET stock_quantity = stock_quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [change_amount, product_id]
    );

    await db.query('COMMIT');
    res.status(201).json(logResult.rows[0]);
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
