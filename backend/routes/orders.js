const express = require('express');
const router = express.Router();
const db = require('../db');

// Create a new POS checkout order (Atomic Transaction)
router.post('/', async (req, res) => {
  const { total_amount, items, user_id, customer_id, payment_method } = req.body;

  try {
    await db.query('BEGIN');

    // 1. Create the order
    const orderResult = await db.query(
      `INSERT INTO orders (order_type, status, payment_status, payment_method, total_amount, user_id, customer_id) 
       VALUES ('pos', 'completed', 'paid', $1, $2, $3, $4) RETURNING *`,
      [payment_method || 'cash', total_amount, user_id, customer_id || null]
    );
    const orderId = orderResult.rows[0].id;

    // 2. Process each item
    for (const item of items) {
      await db.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, item.product_id, item.quantity, item.unit_price, item.subtotal]
      );

      // Deduct stock natively
      await db.query(
        `UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );

      // Log movement for auditing
      await db.query(
        `INSERT INTO inventory_logs (product_id, change_amount, reason) VALUES ($1, $2, $3)`,
        [item.product_id, -item.quantity, `SALE Order #${orderId}`]
      );
    }

    await db.query('COMMIT');
    res.status(201).json({ success: true, order: orderResult.rows[0] });
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('Checkout failed:', err);
    res.status(500).json({ error: 'Checkout transaction failed' });
  }
});

// @route   GET /api/orders
// @desc    Get all orders (Sales history)
// @access  Admin/Cashier
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT o.*, c.first_name, c.last_name, u.username as processed_by
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Failed to fetch sales history' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order details
router.get('/:id', async (req, res) => {
  try {
    const orderItems = await db.query(`
      SELECT oi.*, p.name as product_name, p.sku
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [req.params.id]);
    res.json(orderItems.rows);
  } catch (err) {
    console.error('Error fetching order details:', err);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// @route   POST /api/orders/:id/refund
// @desc    Process a return/refund for an order
// @access  Admin/Cashier
router.post('/:id/refund', async (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body; // Who processed the refund

  try {
    await db.query('BEGIN');

    const orderResult = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) throw new Error('Order not found');
    const order = orderResult.rows[0];

    if (order.status === 'refunded' || order.payment_status === 'refunded') {
       await db.query('ROLLBACK');
       return res.status(400).json({ error: 'Order already refunded' });
    }

    // Mark order as refunded
    await db.query(
      "UPDATE orders SET status = 'refunded', payment_status = 'refunded' WHERE id = $1",
      [id]
    );

    // Get order items and put stock back
    const orderItems = await db.query('SELECT * FROM order_items WHERE order_id = $1', [id]);
    for (const item of orderItems.rows) {
      await db.query(
        "UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2",
        [item.quantity, item.product_id]
      );
      
      await db.query(
        "INSERT INTO inventory_logs (product_id, user_id, change_amount, reason) VALUES ($1, $2, $3, $4)",
        [item.product_id, user_id, item.quantity, `REFUND Order #${id}`]
      );
    }

    await db.query('COMMIT');
    res.json({ message: 'Order successfully refunded and inventory restored' });
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('Error refunding order:', err);
    res.status(500).json({ error: err.message || 'Failed to refund order' });
  }
});

module.exports = router;
