const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const WorkEntry = require('../models/WorkEntry');

test('work entries require an owner and positive numeric values', () => {
  const entry = new WorkEntry({
    userId: new mongoose.Types.ObjectId(),
    date: '2026-12-11',
    workName: 'Assembly',
    quantity: 3,
    price: 250,
  });

  assert.equal(entry.validateSync(), undefined);
});

test('work entry serialization does not expose its owner id', () => {
  const entry = new WorkEntry({
    userId: new mongoose.Types.ObjectId(),
    date: '2026-12-11',
    workName: 'Assembly',
    quantity: 3,
    price: 250,
  });

  assert.equal(Object.hasOwn(entry.toJSON(), 'userId'), false);
});

test('legacy entries without an owner fail validation', () => {
  const entry = new WorkEntry({
    date: '2026-12-11',
    workName: 'Unassigned work',
    quantity: 1,
    price: 1,
  });

  assert.ok(entry.validateSync().errors.userId);
});
