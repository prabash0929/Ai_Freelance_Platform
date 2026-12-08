const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/summary', async (req, res) => {
  try {
    const [freelancerSummary] = await pool.query('SELECT * FROM vw_freelancer_project_summary');
    const [paymentSummary] = await pool.query('SELECT * FROM vw_project_payment_summary');
    const [[totals]] = await pool.query(`
      SELECT
        COALESCE(SUM(amount), 0.00) AS total_completed_revenue,
        fn_calculate_platform_fee(COALESCE(SUM(amount), 0.00), 0.10) AS estimated_platform_fees
      FROM payments
      WHERE payment_status = 'Completed'
    `);
    res.json({ freelancerSummary, paymentSummary, totals });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
