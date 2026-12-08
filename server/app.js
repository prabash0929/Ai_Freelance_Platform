const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./config/db');
require('dotenv').config();

const projectsRouter = require('./routes/projects');
const proposalsRouter = require('./routes/proposals');
const paymentsRouter = require('./routes/payments');
const reportsRouter = require('./routes/reports');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.use('/api/projects', projectsRouter);
app.use('/api/proposals', proposalsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/reports', reportsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});