function mutationGuard(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  if (process.env.NODE_ENV === 'test') return next();
  const origin = req.get('origin');
  const allowed = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
  if (origin && origin.replace(/\/$/, '') !== allowed) {
    return res.status(403).json({ message: 'Request origin is not allowed' });
  }
  next();
}

module.exports = { mutationGuard };
