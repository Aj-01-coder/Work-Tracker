const crypto = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const isProduction = process.env.NODE_ENV === 'production';
if (!process.env.SESSION_SECRET && !isProduction) {
  process.env.SESSION_SECRET = crypto.randomBytes(48).toString('hex');
}

const authRouter = require('./routes/auth');
const workEntriesRouter = require('./routes/workEntries');
const { loadSession } = require('./middleware/cookieSession');

const app = express();
const PORT = process.env.PORT || 5000;
const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
const sameSite = process.env.SESSION_SAME_SITE || 'lax';

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is not defined');
  process.exit(1);
}
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error('SESSION_SECRET must contain at least 32 characters');
  process.exit(1);
}
if (isProduction && !process.env.FRONTEND_URL) {
  console.error('FRONTEND_URL must be set in production');
  process.exit(1);
}
if (!['lax', 'strict', 'none'].includes(sameSite)) {
  console.error('SESSION_SAME_SITE must be lax, strict, or none');
  process.exit(1);
}
if (sameSite === 'none' && !isProduction) {
  console.error('SESSION_SAME_SITE=none requires production HTTPS');
  process.exit(1);
}

if (isProduction) app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  if (isProduction) {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return next();
});
app.use(cors({
  origin: frontendOrigin,
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));

app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  if (req.get('origin') !== frontendOrigin) {
    return res.status(403).json({ message: 'Request origin is not allowed' });
  }
  return next();
});

app.use(loadSession);
app.use('/api/auth', authRouter);
app.use('/api/work-entries', workEntriesRouter);

app.get('/', (req, res) => {
  res.json({ message: 'Work Tracker API is running' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error('Request failed:', err.message);
  return res.status(500).json({ message: 'An unexpected server error occurred' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
