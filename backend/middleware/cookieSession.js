const crypto = require('node:crypto');
const AuthSession = require('../models/AuthSession');

const cookieName = 'work-tracker.sid';
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) => crypto
  .createHmac('sha256', process.env.SESSION_SECRET)
  .update(token)
  .digest('hex');

const getCookieToken = (req) => {
  const cookies = req.headers.cookie?.split(';') || [];
  const sessionCookie = cookies
    .map(cookie => cookie.trim())
    .find(cookie => cookie.startsWith(`${cookieName}=`));

  if (!sessionCookie) return null;
  const token = sessionCookie.slice(cookieName.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
};

const cookieOptions = () => {
  const sameSite = process.env.SESSION_SAME_SITE || 'lax';
  return [
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite[0].toUpperCase()}${sameSite.slice(1)}`,
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  ];
};

const setSessionCookie = (res, token) => {
  res.append('Set-Cookie', [
    `${cookieName}=${token}`,
    ...cookieOptions(),
    `Max-Age=${Math.floor(sessionLifetimeMs / 1000)}`,
  ].join('; '));
};

const clearSessionCookie = (res) => {
  res.append('Set-Cookie', [
    `${cookieName}=`,
    ...cookieOptions(),
    'Max-Age=0',
  ].join('; '));
};

const createSession = async (req, res, userId) => {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);

  await AuthSession.create({ tokenHash, userId, expiresAt });

  const previousToken = getCookieToken(req);
  if (previousToken) {
    await AuthSession.deleteOne({ tokenHash: hashToken(previousToken) });
  }

  setSessionCookie(res, token);
};

const destroySession = async (req, res) => {
  const token = getCookieToken(req);
  if (token) {
    await AuthSession.deleteOne({ tokenHash: hashToken(token) });
  }
  clearSessionCookie(res);
};

const loadSession = async (req, res, next) => {
  const token = getCookieToken(req);
  if (!token) return next();

  try {
    const storedSession = await AuthSession.findOne({
      tokenHash: hashToken(token),
      expiresAt: { $gt: new Date() },
    }).select('userId');

    if (storedSession) {
      req.userId = storedSession.userId.toString();
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  clearSessionCookie,
  createSession,
  destroySession,
  loadSession,
};
