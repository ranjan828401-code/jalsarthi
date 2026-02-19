const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/weather', require('./routes/weather'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/irrigation', require('./routes/irrigation'));
app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/water-calc', require('./routes/water-calc'));

// Serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌾 JalSarthi+ server running on port ${PORT}`);
});
