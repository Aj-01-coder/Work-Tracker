const User = require('../models/User');

module.exports = function requireAuth(req, res, next) {
  if (!req.userId) {
    return res.status(401).json({ message: 'Please sign in to continue' });
  }

  return User.exists({ _id: req.userId })
    .then(userExists => (
      userExists
        ? next()
        : res.status(401).json({ message: 'Please sign in to continue' })
    ))
    .catch(next);
};
