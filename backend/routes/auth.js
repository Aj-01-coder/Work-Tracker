const express = require('express');
const User = require('../models/User');
const { hashPassword, verifyPassword } = require('../security/passwords');
const {
  createSession,
  destroySession,
} = require('../middleware/cookieSession');

const router = express.Router();
const rateLimitWindowMs = 15 * 60 * 1000;
const maxAttemptsPerWindow = 10;
const authAttempts = new Map();

const cleanupRateLimitBuckets = setInterval(() => {
  const now = Date.now();
  for (const [ip, attempt] of authAttempts) {
    if (attempt.resetAt <= now) authAttempts.delete(ip);
  }
}, 60 * 1000);
cleanupRateLimitBuckets.unref();

const validEmail = (email) => (
  typeof email === 'string'
  && email.length <= 254
  && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
);

const validPassword = (password) => (
  typeof password === 'string'
  && password.length >= 8
  && password.length <= 128
);

const rateLimitAuth = (req, res, next) => {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  let attempt = authAttempts.get(key);

  if (!attempt || attempt.resetAt <= now) {
    attempt = { count: 0, resetAt: now + rateLimitWindowMs };
  }
  if (attempt.count >= maxAttemptsPerWindow) {
    res.set('Retry-After', String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({
      message: 'Too many attempts. Please try again later.',
    });
  }

  attempt.count += 1;
  authAttempts.set(key, attempt);
  return next();
};

router.post('/signup', rateLimitAuth, async (req, res, next) => {
  const { email, password } = req.body || {};
  if (!validEmail(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  if (!validPassword(password)) {
    return res.status(400).json({
      message: 'Password must be between 8 and 128 characters',
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await hashPassword(password);
    const user = await User.create({ email: normalizedEmail, passwordHash });
    await createSession(req, res, user.id);

    return res.status(201).json({
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }
    return next(error);
  }
});

router.post('/login', rateLimitAuth, async (req, res, next) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== 'string' || password.length > 128) {
    return res.status(400).json({ message: 'Enter a valid email and password' });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash');
    let passwordMatches = false;
    if (user) {
      passwordMatches = await verifyPassword(password, user.passwordHash);
    } else {
      await hashPassword(password);
    }

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }

    await createSession(req, res, user.id);
    return res.json({
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', async (req, res, next) => {
  if (!req.userId) {
    return res.status(401).json({ message: 'Please sign in to continue' });
  }

  try {
    const user = await User.findById(req.userId).select('email');
    if (!user) {
      await destroySession(req, res);
      return res.status(401).json({ message: 'Please sign in to continue' });
    }

    return res.json({ user: { id: user.id, email: user.email } });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    await destroySession(req, res);
    return res.sendStatus(204);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
