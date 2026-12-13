const { verifyToken } = require('../utils/authToken');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  req.user = {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  };
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'Admin privileges required for this action' });
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };
