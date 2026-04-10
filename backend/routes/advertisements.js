const express = require('express');
const router = express.Router();
const db = require('../db');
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

// @route   GET /api/advertisements
// @desc    Get all active advertisements
// @access  Public
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM advertisements WHERE is_active = true ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching advertisements:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/advertisements/all
// @desc    Get all advertisements (including inactive)
// @access  Admin Private
router.get('/all', verifyAdmin, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM advertisements ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching advertisements:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/advertisements
// @desc    Create a new advertisement
// @access  Admin Private
router.post('/', verifyAdmin, async (req, res) => {
  const { title, image_url, link_url, is_active } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO advertisements (title, image_url, link_url, is_active) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, image_url, link_url, is_active !== undefined ? is_active : true]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating advertisement:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/advertisements/:id
// @desc    Update an advertisement (e.g. toggle active)
// @access  Admin Private
router.put('/:id', verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, image_url, link_url, is_active } = req.body;
  try {
    const result = await db.query(
      'UPDATE advertisements SET title = COALESCE($1, title), image_url = COALESCE($2, image_url), link_url = COALESCE($3, link_url), is_active = COALESCE($4, is_active) WHERE id = $5 RETURNING *',
      [title, image_url, link_url, is_active, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Ad not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating advertisement:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/advertisements/:id
// @desc    Delete an advertisement
// @access  Admin Private
router.delete('/:id', verifyAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM advertisements WHERE id = $1', [id]);
    res.json({ message: 'Advertisement deleted' });
  } catch (err) {
    console.error('Error deleting advertisement:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
