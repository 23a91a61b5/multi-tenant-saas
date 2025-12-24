const jwt = require('jsonwebtoken');

// Verify JWT and extract user data
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: "Unauthorised: No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Contains { userId, tenantId, role }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Unauthorised: Invalid token" });
  }
};

// Role-based access control
const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Forbidden: Insufficient permissions" });
    }
    next();
  };
};

module.exports = { authenticate, authorize };