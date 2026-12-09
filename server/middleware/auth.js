const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const token = req.cookies?.payout_access;
  if (!token) return res.status(401).json({ message: 'Authentication required' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired or invalid' });
  }
}

function issueAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d', issuer: 'payout-decoder' });
  res.cookie('payout_access', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

module.exports = { requireAuth, issueAuthCookie };
