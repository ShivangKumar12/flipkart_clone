const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'flipkart-clone-secret-key-2024';

/**
 * Auth middleware — extracts userId from:
 *  1. JWT Bearer token (if present and valid)
 *  2. X-User-Id header (if present)
 *  3. Falls back to default user (no login required per spec)
 */
function authMiddleware(req, res, next) {
  // 1. Try JWT token first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.userId = decoded.userId;
      return next();
    } catch (err) {
      // Token invalid — fall through
    }
  }

  // 2. Fallback to X-User-Id header
  if (req.headers['x-user-id']) {
    req.userId = req.headers['x-user-id'];
    return next();
  }

  // 3. Default user — no login required per project specification
  req.userId = 'default-user-id-001';
  next();
}

module.exports = { authMiddleware, JWT_SECRET };
