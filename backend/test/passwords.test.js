const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../security/passwords');

test('password hashes can be verified without storing the password', async () => {
  const password = 'correct horse battery staple';
  const encodedHash = await hashPassword(password);

  assert.notEqual(encodedHash, password);
  assert.match(encodedHash, /^scrypt\$/);
  assert.equal(await verifyPassword(password, encodedHash), true);
  assert.equal(await verifyPassword('incorrect password', encodedHash), false);
});

test('malformed stored password hashes are rejected', async () => {
  assert.equal(await verifyPassword('any password', 'not-a-hash'), false);
});
