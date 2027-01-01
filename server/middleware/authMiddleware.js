const jwt = require('jsonwebtoken');
const pool = require('../config/db');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_jwt_real_estate_key_2026');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Optional auth: attaches user if token is present and valid, but doesn't block guests
function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_jwt_real_estate_key_2026');
      req.user = decoded;
    } catch (err) {
      // Ignore invalid token for optional auth
    }
  }
  next();
}

// Admin authorization: verifies current role directly from MySQL
async function adminMiddleware(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Authorization token required' });
    }

    const [rows] = await pool.query('SELECT role FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Account not found' });
    }

    if (rows[0].role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access required' });
    }

    req.user.role = 'admin';
    next();
  } catch (error) {
    console.error('adminMiddleware error:', error);
    return res.status(500).json({ message: 'Server error verifying admin access' });
  }
}

module.exports = { authMiddleware, optionalAuthMiddleware, adminMiddleware };
