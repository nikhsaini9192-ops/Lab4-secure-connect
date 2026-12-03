const { extractToken, verifyJwt } = require('../utils/token');

// Protects a route: requires a valid JWT.
function verifyToken(req, res, next) {
  const token = extractToken(req.headers);
  if (!token) return res.status(403).json({ message: 'No token provided' });

  try {
    req.user = verifyJwt(token); // { id, username, role }
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    res.status(401).json({ message });
  }
}

// Role-based access control: allow only the listed roles.
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient role' });
    }
    next();
  };
}

module.exports = { verifyToken, authorizeRoles };
