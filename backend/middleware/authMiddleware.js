const authService = require('../services/authService');

// Middleware to protect routes
const protectedRoute = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Não autorizado.' });
  }
  const token = authHeader.split(' ')[1];
  const decoded = authService.verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
  req.userId = decoded.userId;
  req.userRole = decoded.role; // Extract user role from token
  next();
};

// Middleware to protect admin routes
const adminAuth = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

module.exports = {
  protectedRoute,
  adminAuth
};