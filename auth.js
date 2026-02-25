/**
 * Authentication Utilities
 * Handles JWT and password operations
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

class AuthManager {
  static async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  }

  static async verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  static generateToken(userId, email, role = 'user') {
    return jwt.sign(
      { userId, email, role },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
  }

  static verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-key');
    } catch (err) {
      return null;
    }
  }

  static extractToken(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }
}

// Middleware for protecting routes
const authMiddleware = (req, res, next) => {
  const token = AuthManager.extractToken(req);
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const decoded = AuthManager.verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  req.user = decoded;
  next();
};

// Middleware for admin role verification
const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

module.exports = {
  AuthManager,
  authMiddleware,
  adminMiddleware
};
