const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const saltBytes = 16;
const hashBytes = 64;
const cost = 32768;

const deriveHash = (password, salt) => scrypt(
  password,
  salt,
  hashBytes,
  { N: cost, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
);

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(saltBytes);
  const hash = await deriveHash(password, salt);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
};

const verifyPassword = async (password, encodedHash) => {
  const [algorithm, encodedSalt, encodedDigest] = encodedHash.split('$');
  if (algorithm !== 'scrypt' || !encodedSalt || !encodedDigest) return false;

  const salt = Buffer.from(encodedSalt, 'base64');
  const digest = Buffer.from(encodedDigest, 'base64');
  if (salt.length !== saltBytes || digest.length !== hashBytes) return false;

  const candidate = await deriveHash(password, salt);
  return crypto.timingSafeEqual(candidate, digest);
};

module.exports = { hashPassword, verifyPassword };
