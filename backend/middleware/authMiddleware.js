const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  // Get token from header
  const token = req.header('Authorization');

  // Check if no token (and if it has the Bearer prefix)
  if (!token) {
    return res.status(401).json({ error: 'No token, authorization denied' });
  }

  try {
    // Some clients might send it as "Bearer [token]"
    const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    
    // Verify token
    const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);
    
    // Add user from payload
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};
