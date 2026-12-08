const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/assignments', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        a.assignment_id, p.title AS project_title, c.organization_name,
        u.full_name AS freelancer_name, f.avg_rating, a.agreed_amount,
        fn_assignment_paid_amount(a.assignment_id) AS paid_amount,
        fn_calculate_platform_fee(a.agreed_amount, 0.10) AS platform_fee_10pct
      FROM assignments a
      JOIN projects p ON a.project_id = p.project_id
      JOIN clients c ON p.client_id = c.client_id
      JOIN freelancers f ON a.freelancer_id = f.freelancer_id
      JOIN users u ON f.user_id = u.user_id
      ORDER BY a.assignment_id DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        pay.payment_id, pay.assignment_id, p.title AS project_title,
        pay.amount, fn_calculate_platform_fee(pay.amount, 0.10) AS fee_10pct,
        pay.payment_status, pay.paid_at
      FROM payments pay
      JOIN assignments a ON pay.assignment_id = a.assignment_id
      JOIN projects p ON a.project_id = p.project_id
      ORDER BY pay.payment_id DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { assignment_id, amount, payment_status } = req.body;
    if (!assignment_id || !amount) {
      return res.status(400).json({ error: 'assignment_id and amount are required.' });
    }
    const statusVal = payment_status || 'Completed';
    const paidAtVal = statusVal === 'Completed' ? new Date() : null;
    const [result] = await pool.query(
      'INSERT INTO payments (assignment_id, amount, payment_status, paid_at) VALUES (?, ?, ?, ?)',
      [Number(assignment_id), Number(amount), statusVal, paidAtVal]
    );
    res.status(201).json({ payment_id: result.insertId, message: 'Payment recorded.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/reviews', async (req, res) => {
  try {
    const { assignment_id, reviewer_user_id, rating, comment } = req.body;
    if (!assignment_id || !reviewer_user_id || !rating) {
      return res.status(400).json({ error: 'assignment_id, reviewer_user_id, and rating are required.' });
    }
    const [result] = await pool.query(
      'INSERT INTO reviews (assignment_id, reviewer_user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [Number(assignment_id), Number(reviewer_user_id), Number(rating), comment || '']
    );
    res.status(201).json({ review_id: result.insertId, message: 'Review added.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
