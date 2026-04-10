const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all products
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM products ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create product
router.post('/', async (req, res) => {
  const { category_id, sku, name, description, retail_price, wholesale_price, stock_quantity, image_url } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO products 
      (category_id, sku, name, description, retail_price, wholesale_price, stock_quantity, image_url) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [category_id || 1, sku, name, description || '', retail_price, wholesale_price || 0, stock_quantity || 0, image_url || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  const { category_id, sku, name, description, retail_price, wholesale_price, stock_quantity, image_url } = req.body;
  try {
    const result = await db.query(
      `UPDATE products 
       SET category_id=$1, sku=$2, name=$3, description=$4, retail_price=$5, wholesale_price=$6, stock_quantity=$7, image_url=$8, updated_at=CURRENT_TIMESTAMP
       WHERE id=$9 RETURNING *`,
      [category_id, sku, name, description, retail_price, wholesale_price, stock_quantity, image_url, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query('DELETE FROM products WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
