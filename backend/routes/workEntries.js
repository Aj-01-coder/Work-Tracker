const express = require('express');
const router = express.Router();
const WorkEntry = require('../models/WorkEntry');

// GET all entries
router.get('/', async (req, res) => {
  try {
    const entries = await WorkEntry.find().sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new entry
router.post('/', async (req, res) => {
  const { date, workName, quantity, price } = req.body;
  try {
    const entry = new WorkEntry({ date, workName, quantity, price });
    const saved = await entry.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE an entry by ID
router.delete('/:id', async (req, res) => {
  try {
    await WorkEntry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;



// const express = require('express');
// const Work = require('../models/WorkEntry');
// const router = express.Router();

// // Add new work
// router.post('/add', async (req, res) => {
//   try {
//     const { date, workName, customerName, quantity, pricePerPiece, advancePayment, notes } = req.body;
    
//     // Validate required fields
//     if (!date || !workName || !customerName || !quantity || !pricePerPiece) {
//       return res.status(400).json({ error: 'All required fields must be filled' });
//     }

//     const totalEarning = quantity * pricePerPiece;
//     const remainingPayment = totalEarning - (advancePayment || 0);

//     const newWork = new Work({
//       date,
//       workName,
//       customerName,
//       quantity,
//       pricePerPiece,
//       totalEarning,
//       advancePayment: advancePayment || 0,
//       remainingPayment,
//       notes: notes || ''
//     });

//     const savedWork = await newWork.save();
//     res.status(201).json(savedWork);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// // Get all works
// router.get('/', async (req, res) => {
//   try {
//     const works = await WorkEntry.find().sort({ date: -1 });
//     res.json(works);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// // Update work
// router.put('/update/:id', async (req, res) => {
//   try {
//     const { date, workName, customerName, quantity, pricePerPiece, advancePayment, notes } = req.body;
    
//     const totalEarning = quantity * pricePerPiece;
//     const remainingPayment = totalEarning - (advancePayment || 0);

//     const updatedWork = await Work.findByIdAndUpdate(
//       req.params.id,
//       {
//         date,
//         workName,
//         customerName,
//         quantity,
//         pricePerPiece,
//         totalEarning,
//         advancePayment,
//         remainingPayment,
//         notes
//       },
//       { new: true }
//     );

//     if (!updatedWork) {
//       return res.status(404).json({ error: 'Work not found' });
//     }

//     res.json(updatedWork);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// // Delete work
// router.delete('/delete/:id', async (req, res) => {
//   try {
//     const deletedWork = await Work.findByIdAndDelete(req.params.id);
//     if (!deletedWork) {
//       return res.status(404).json({ error: 'Work not found' });
//     }
//     res.json({ message: 'Work deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// module.exports = router;






// // import React, { useState, useEffect } from 'react';
// // import axios from 'axios';

// // function AddWork({ onWorkAdded, editingWork, onCancelEdit }) {
// //   const [formData, setFormData] = useState({
// //     date: '',
// //     workName: '',
// //     customerName: '',
// //     quantity: '',
// //     pricePerPiece: '',
// //     advancePayment: '',
// //     notes: ''
// //   });

// //   const [message, setMessage] = useState('');

// //   // Fill form when editing
// //   useEffect(() => {
// //     if (editingWork) {
// //       setFormData({
// //         date: editingWork.date.split('T')[0],
// //         workName: editingWork.workName,
// //         customerName: editingWork.customerName,
// //         quantity: editingWork.quantity,
// //         pricePerPiece: editingWork.pricePerPiece,
// //         advancePayment: editingWork.advancePayment,
// //         notes: editingWork.notes || ''
// //       });
// //     }
// //   }, [editingWork]);

// //   const handleChange = (e) => {
// //     setFormData({ ...formData, [e.target.name]: e.target.value });
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     try {
// //       if (editingWork) {
// //         await axios.put(
// //           `http://localhost:5000/api/works/update/${editingWork._id}`,
// //           formData
// //         );
// //         setMessage('✅ Work updated successfully!');
// //         onCancelEdit();
// //       } else {
// //         await axios.post('http://localhost:5000/api/works/add', formData);
// //         setMessage('✅ Work added successfully!');
// //       }
// //       setFormData({
// //         date: '',
// //         workName: '',
// //         customerName: '',
// //         quantity: '',
// //         pricePerPiece: '',
// //         advancePayment: '',
// //         notes: ''
// //       });
// //       onWorkAdded();
// //     } catch (error) {
// //       setMessage('❌ Something went wrong!');
// //     }
// //   };

// //   return (
// //     <div style={styles.container}>
// //       <h2 style={styles.heading}>
// //         {editingWork ? '✏️ Edit Work Entry' : '➕ Add New Work'}
// //       </h2>
// //       {message && <p style={styles.message}>{message}</p>}
// //       <div style={styles.form}>
// //         <input style={styles.input} type="date" name="date"
// //           value={formData.date} onChange={handleChange} />
// //         <input style={styles.input} type="text" name="workName"
// //           placeholder="Work Name (e.g. Shirt)" value={formData.workName}
// //           onChange={handleChange} />
// //         <input style={styles.input} type="text" name="customerName"
// //           placeholder="Customer Name" value={formData.customerName}
// //           onChange={handleChange} />
// //         <input style={styles.input} type="number" name="quantity"
// //           placeholder="Quantity" value={formData.quantity}
// //           onChange={handleChange} />
// //         <input style={styles.input} type="number" name="pricePerPiece"
// //           placeholder="Price Per Piece" value={formData.pricePerPiece}
// //           onChange={handleChange} />
// //         <input style={styles.input} type="number" name="advancePayment"
// //           placeholder="Advance Payment" value={formData.advancePayment}
// //           onChange={handleChange} />
// //         <textarea style={styles.textarea} name="notes"
// //           placeholder="Notes (optional)" value={formData.notes}
// //           onChange={handleChange} />
// //         <button style={styles.button} onClick={handleSubmit}>
// //           {editingWork ? 'Update Work Entry' : 'Add Work Entry'}
// //         </button>
// //         {editingWork && (
// //           <button style={styles.cancelButton} onClick={onCancelEdit}>
// //             Cancel
// //           </button>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // const styles = {
// //   container: {
// //     backgroundColor: '#ffffff',
// //     borderRadius: '10px',
// //     padding: '25px',
// //     boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
// //     marginBottom: '30px'
// //   },
// //   heading: { color: '#2c3e50', marginBottom: '20px' },
// //   form: { display: 'flex', flexDirection: 'column', gap: '12px' },
// //   input: {
// //     padding: '12px', borderRadius: '8px',
// //     border: '1px solid #ddd', fontSize: '16px', outline: 'none'
// //   },
// //   textarea: {
// //     padding: '12px', borderRadius: '8px',
// //     border: '1px solid #ddd', fontSize: '16px',
// //     outline: 'none', height: '80px', resize: 'none'
// //   },
// //   button: {
// //     padding: '14px', backgroundColor: '#2c3e50',
// //     color: '#ffffff', border: 'none', borderRadius: '8px',
// //     fontSize: '16px', cursor: 'pointer', fontWeight: 'bold'
// //   },
// //   cancelButton: {
// //     padding: '14px', backgroundColor: '#95a5a6',
// //     color: '#ffffff', border: 'none', borderRadius: '8px',
// //     fontSize: '16px', cursor: 'pointer', fontWeight: 'bold'
// //   },
// //   message: {
// //     padding: '10px', borderRadius: '8px',
// //     backgroundColor: '#f0fff0', color: '#27ae60', marginBottom: '10px'
// //   }
// // };

// // export default AddWork;