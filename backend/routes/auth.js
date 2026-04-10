const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

// Middleware to verify token for protected routes
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user.user;
    next();
  });
};

// @route   POST /api/auth/register
// @desc    Register a new e-commerce customer
// @access  Public
router.post('/register', async (req, res) => {
  const { email, password, first_name, last_name, phone, address } = req.body;

  try {
    const userCheck = await db.query('SELECT * FROM customers WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await db.query(
      'INSERT INTO customers (email, password_hash, first_name, last_name, phone, address) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email',
      [email, password_hash, first_name, last_name, phone, address]
    );

    res.status(201).json({ message: 'Registration successful', customerId: newUser.rows[0].id });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate staff user (Admin/Cashier) & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const payload = { user: { id: user.id, username: user.username, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: payload.user });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// @route   POST /api/auth/customer-login
// @desc    Authenticate customer & get token
// @access  Public
router.post('/customer-login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM customers WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const customer = result.rows[0];
    const isMatch = await bcrypt.compare(password, customer.password_hash);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const payload = { user: { id: customer.id, email: customer.email, role: 'customer' } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
      if (err) throw err;
      res.json({ 
        token, 
        user: payload.user, 
        requiresPasswordChange: customer.requires_password_change 
      });
    });
  } catch (err) {
    console.error('Customer login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Customer requests a password reset
// @access  Public
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const customerResult = await db.query('SELECT id FROM customers WHERE email = $1', [email]);
    if (customerResult.rows.length > 0) {
      await db.query(
        'INSERT INTO password_reset_requests (customer_id, status) VALUES ($1, $2)', 
        [customerResult.rows[0].id, 'pending']
      );
    }
    res.json({ message: 'If that email is in our system, the admin has been notified to reset your password.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/auth/change-password
// @desc    Customer changes password (forced or manual)
// @access  Private (Needs token)
router.post('/change-password', authenticateToken, async (req, res) => {
  const { newPassword } = req.body;
  try {
    if (req.user.role !== 'customer') {
       return res.status(403).json({ error: 'Only customers can change passwords here.' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);
    
    await db.query(
      'UPDATE customers SET password_hash = $1, requires_password_change = false WHERE id = $2',
      [password_hash, req.user.id]
    );
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
