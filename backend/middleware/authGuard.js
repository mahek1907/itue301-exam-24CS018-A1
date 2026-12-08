const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
    return res.status(401).json({ success: false, message: 'A valid Bearer authentication token is required.' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || typeof decoded.id !== 'string' || !decoded.role) {
      return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (_) { return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' }); }
};
