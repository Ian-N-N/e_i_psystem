const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Middleware to verify admin token
const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);
  
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.sendStatus(403);
    if (!decoded.user || decoded.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    req.user = decoded.user;
    next();
  });
};

// @route   GET /api/admin/password-resets
// @desc    Get all pending password reset requests
// @access  Admin Private
router.get('/password-resets', verifyAdmin, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT r.id, r.customer_id, r.status, r.created_at, c.email, c.first_name, c.last_name 
      FROM password_reset_requests r
      JOIN customers c ON r.customer_id = c.id
      WHERE r.status = 'pending'
      ORDER BY r.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching password resets:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/admin/password-resets/:id/resolve
// @desc    Admin resolves a reset request by setting a temporary password
// @access  Admin Private
router.post('/password-resets/:id/resolve', verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const { temporaryPassword } = req.body;
  
  if (!temporaryPassword) {
    return res.status(400).json({ error: 'Temporary password is required' });
  }

  try {
    // Get the request
    const requestResult = await db.query('SELECT customer_id FROM password_reset_requests WHERE id = $1 AND status = $2', [id, 'pending']);
    if (requestResult.rows.length === 0) {
      return res.status(404).json({ error: 'Pending request not found' });
    }
    const customerId = requestResult.rows[0].customer_id;

    // Hash the temp password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(temporaryPassword, salt);

    // Update customer password AND force password change flag
    await db.query(
      'UPDATE customers SET password_hash = $1, requires_password_change = true WHERE id = $2',
      [password_hash, customerId]
    );

    // Mark request as resolved
    await db.query('UPDATE password_reset_requests SET status = $1 WHERE id = $2', ['resolved', id]);

    res.json({ message: 'Password reset request resolved successfully' });
  } catch (err) {
    console.error('Error resolving password reset:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
