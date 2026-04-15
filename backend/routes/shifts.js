const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

// Middleware to verify cashier or admin token
const verifyCashierOrAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);
  
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.sendStatus(403);
    if (!decoded.user || (decoded.user.role !== 'cashier' && decoded.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Cashier/Admin access required' });
    }
    req.user = decoded.user;
    next();
  });
};

// @route   GET /api/shifts
// @desc    Get all shifts (Audit Log for Admin)
// @access  Admin only
router.get('/', verifyCashierOrAdmin, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required for audit logs' });
    }
    const result = await db.query(`
      SELECT s.*, u.username as cashier_name 
      FROM shifts s
      LEFT JOIN users u ON s.cashier_id = u.id
      ORDER BY s.start_time DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching shift history:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/shifts/current
// @desc    Get the current open shift for the logged-in user
// @access  Cashier/Admin
router.get('/current', verifyCashierOrAdmin, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM shifts WHERE cashier_id = $1 AND status = 'open' ORDER BY start_time DESC LIMIT 1",
      [req.user.id]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    console.error('Error fetching current shift:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/shifts/start
// @desc    Start a new shift
// @access  Cashier/Admin
router.post('/start', verifyCashierOrAdmin, async (req, res) => {
  const { starting_balance } = req.body; // in cents
  
  try {
    // Check if already open shift
    const existing = await db.query(
      "SELECT id FROM shifts WHERE cashier_id = $1 AND status = 'open'",
      [req.user.id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'You already have an open shift' });
    }

    const result = await db.query(
      'INSERT INTO shifts (cashier_id, starting_balance) VALUES ($1, $2) RETURNING *',
      [req.user.id, starting_balance || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error starting shift:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/shifts/:id/end
// @desc    End a shift (Calculates expected vs actual cash)
// @access  Cashier/Admin
router.post('/:id/end', verifyCashierOrAdmin, async (req, res) => {
  const { id } = req.params;
  const { actual_cash } = req.body; // in cents

  try {
    const shiftResult = await db.query("SELECT * FROM shifts WHERE id = $1 AND status = 'open'", [id]);
    if (shiftResult.rows.length === 0) {
      return res.status(404).json({ error: 'Open shift not found' });
    }
    const shift = shiftResult.rows[0];

    // Calculate expected cash from transactions (cash only)
    const txResult = await db.query(
      "SELECT SUM(total_amount) as total FROM orders WHERE user_id = $1 AND created_at >= $2 AND payment_method = 'cash'",
      [shift.cashier_id, shift.start_time]
    );
    
    // Starting balance + Cash sales = Expected cash
    const cashSales = parseInt(txResult.rows[0].total || 0, 10);
    const expected_cash = shift.starting_balance + cashSales;

    // Close shift
    const closedShift = await db.query(
      "UPDATE shifts SET end_time = CURRENT_TIMESTAMP, expected_cash = $1, actual_cash = $2, status = 'closed' WHERE id = $3 RETURNING *",
      [expected_cash, actual_cash !== undefined ? actual_cash : null, id]
    );

    res.json(closedShift.rows[0]);
  } catch (err) {
    console.error('Error ending shift:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
