function requireLogin(req, res, next) {
  if (req.session && req.session.owner) {
    return next();
  }
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ error: 'Please login first' });
  }
  res.redirect('/login.html');
}

module.exports = requireLogin;