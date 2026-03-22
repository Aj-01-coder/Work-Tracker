const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const workEntriesRouter = require('./routes/workEntries');

const app = express();

// Middleware — parse JSON + allow React to call this server
app.use(cors());
app.use(express.json());

app.use('/api/work-entries', workEntriesRouter);

// Test route — visit http://localhost:5000 to confirm it works
app.get('/', (req, res) => {
  res.json({ message: 'Work Tracker API is running ✅' });
});

// Connect to MongoDB, then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected ✅');
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT} ✅`);
    });
  })
  .catch((err) => console.log('MongoDB error:', err));


// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// require('dotenv').config();

// const workRoutes = require('./routes/WorkRoutes');

// const app = express();

// // Validate environment variables
// if (!process.env.MONGO_URI) {
//   console.error('ERROR: MONGO_URI not defined in .env file');
//   process.exit(1);
// }

// // Middleware
// app.use(cors());
// app.use(express.json());

// // Routes
// app.use('/api/works', workRoutes);

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ error: 'Internal server error' });
// });

// // Connect to MongoDB
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log('MongoDB Connected Successfully!');
//     const PORT = process.env.PORT || 5000;
//     app.listen(PORT, () => {
//       console.log(`Server is running on port ${PORT}`);
//     });
//   })
//   .catch((error) => {
//     console.log('Connection Failed!', error);
//     process.exit(1);
//   });