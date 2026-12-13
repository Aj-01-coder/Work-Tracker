const express = require('express');
const router = express.Router();
const WorkEntry = require('../models/WorkEntry');
const requireAuth = require('../middleware/requireAuth');

router.use(requireAuth);

const isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime())
    && parsedDate.toISOString().slice(0, 10) === value;
};

const validateEntry = ({ date, workName, quantity, price }) => {
  if (!isValidDate(date)) {
    return 'Enter a valid date in YYYY-MM-DD format';
  }
  if (typeof workName !== 'string' || !workName.trim()) {
    return 'Work name is required';
  }
  if (workName.trim().length > 100) {
    return 'Work name cannot exceed 100 characters';
  }

  const numericQuantity = Number(quantity);
  const numericPrice = Number(price);
  if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
    return 'Quantity must be a number greater than zero';
  }
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return 'Price must be a number greater than zero';
  }

  return null;
};

const normalizeEntry = ({ date, workName, quantity, price }) => ({
  date,
  workName: workName.trim(),
  quantity: Number(quantity),
  price: Number(price),
});

router.post('/import', async (req, res, next) => {
  const { entries } = req.body || {};
  if (!Array.isArray(entries) || entries.length > 500) {
    return res.status(400).json({
      message: 'Import must contain an array of up to 500 work entries',
    });
  }

  const importOperations = [];
  const guestIds = new Set();
  for (const entry of entries) {
    const validationError = validateEntry(entry || {});
    if (
      validationError
      || typeof entry.guestId !== 'string'
      || !/^[A-Za-z0-9_-]{1,64}$/.test(entry.guestId)
      || guestIds.has(entry.guestId)
    ) {
      return res.status(400).json({
        message: validationError
          || 'Each imported entry must have a unique, valid ID',
      });
    }
    guestIds.add(entry.guestId);

    importOperations.push({
      updateOne: {
        filter: { userId: req.userId, guestId: entry.guestId },
        update: {
          $setOnInsert: {
            ...normalizeEntry(entry),
            userId: req.userId,
            guestId: entry.guestId,
          },
        },
        upsert: true,
      },
    });
  }

  try {
    if (importOperations.length > 0) {
      await WorkEntry.bulkWrite(importOperations, { ordered: true });
    }
    return res.json({ imported: importOperations.length });
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const entries = await WorkEntry.find({ userId: req.userId })
      .sort({ date: -1, createdAt: -1 });
    return res.json(entries);
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  const payload = req.body || {};
  const validationError = validateEntry(payload);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const entry = new WorkEntry({
      ...normalizeEntry(payload),
      userId: req.userId,
    });
    const saved = await entry.save();
    return res.status(201).json(saved);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return res.status(400).json({ message: 'Invalid entry ID' });
  }

  const payload = req.body || {};
  const validationError = validateEntry(payload);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const updatedEntry = await WorkEntry.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      normalizeEntry(payload),
      { new: true, runValidators: true },
    );
    if (!updatedEntry) {
      return res.status(404).json({ message: 'Entry not found' });
    }
    return res.json(updatedEntry);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return res.status(400).json({ message: 'Invalid entry ID' });
  }

  try {
    const deletedEntry = await WorkEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deletedEntry) {
      return res.status(404).json({ message: 'Entry not found' });
    }
    return res.json({ message: 'Entry deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
