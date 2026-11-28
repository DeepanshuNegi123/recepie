const jwt = require('jsonwebtoken');

const authenticateUser = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      return res.status(401).json({ message: 'No authorization header provided' });
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid or expired token' });
      }
      
      req.user = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email
      };
      
      next();
    });
    
  } catch (err) {
    return res.status(500).json({ message: 'Authentication failed' });
  }
};

const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      req.user = null;
      return next();
    }
    
    const token = authHeader.split(' ')[1];
    if (!token) {
      req.user = null;
      return next();
    }
    
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err || !decoded) {
        req.user = null;
      } else {
        req.user = {
          id: decoded.id,
          username: decoded.username,
          email: decoded.email
        };
      }
      next();
    });
  } catch (err) {
    req.user = null;
    next();
  }
};

module.exports = { authenticateUser, optionalAuth };