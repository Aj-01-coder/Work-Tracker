const mongoose = require('mongoose');

const workEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  guestId: {
    type: String,
    select: false,
    maxlength: 64,
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
    trim: true,
  },
  workName: {
    type: String,
    required: [true, 'Work name is required'],
    trim: true,
    maxlength: [100, 'Work name cannot exceed 100 characters'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be greater than zero'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0.01, 'Price must be greater than zero'],
  },
}, {
  timestamps: true,
  toJSON: {
    transform(document, result) {
      delete result.userId;
      delete result.guestId;
      delete result.__v;
      return result;
    },
  },
});

workEntrySchema.index(
  { userId: 1, guestId: 1 },
  {
    unique: true,
    partialFilterExpression: { guestId: { $type: 'string' } },
  },
);

module.exports = mongoose.model('WorkEntry', workEntrySchema);
