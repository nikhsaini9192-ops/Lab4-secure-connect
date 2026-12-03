const jwt = require('jsonwebtoken');

function parseCookies(header = '') {
  const cookies = {};
  header.split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > -1) cookies[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return cookies;
}

// Looks for the JWT in the Authorization header first, then in the "token" cookie.
function extractToken(headers = {}) {
  const auth = headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return parseCookies(headers.cookie).token || null;
}

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

function verifyJwt(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { extractToken, signToken, verifyJwt };
