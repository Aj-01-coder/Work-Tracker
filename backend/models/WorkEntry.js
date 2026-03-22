// const mongoose = require('mongoose');
const mongoose = require('mongoose');

const workEntrySchema = new mongoose.Schema({
  date:      { type: String, required: true },
  workName:  { type: String, required: true },
  quantity:  { type: Number, required: true },
  price:     { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('WorkEntry', workEntrySchema);



// const workSchema = new mongoose.Schema({
//     date: {
//         type: Date,
//         required: true
//     },
//     workName: {
//         type: String,
//         required: true
//     },
//     customerName: {
//         type: String,
//         required: true
//     },
//     quantity: {
//         type: Number,
//         required: true
//     },
//     pricePerPiece: {
//         type: Number,
//         required: true
//     },
//     totalEarning: {
//         type: Number,
//         required: true
//     },
//     advancePayment: {
//         type: Number,
//         default: 0
//     },
//     remainingPayment: {
//         type: Number,
//         required: true
//     },
//     notes: {
//         type: String,
//         default: ''
//     }
// },
// { timestamps: true }
// );

// module.exports = mongoose.model('WorkEntry', workEntrySchema);
