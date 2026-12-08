const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        pr.proposal_id, pr.project_id, p.title AS project_title, p.status AS project_status,
        pr.freelancer_id, u.full_name AS freelancer_name, pr.proposed_amount,
        pr.estimated_days, pr.cover_letter, pr.status AS proposal_status, pr.submitted_at
      FROM proposals pr
      JOIN projects p ON pr.project_id = p.project_id
      JOIN freelancers f ON pr.freelancer_id = f.freelancer_id
      JOIN users u ON f.user_id = u.user_id
      ORDER BY pr.submitted_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { project_id, freelancer_id, proposed_amount, estimated_days, cover_letter } = req.body;
    if (!project_id || !freelancer_id || !proposed_amount || !estimated_days) {
      return res.status(400).json({ error: 'All proposal fields except cover_letter are required.' });
    }
    const [result] = await pool.query(
      `INSERT INTO proposals (project_id, freelancer_id, proposed_amount, estimated_days, cover_letter, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [Number(project_id), Number(freelancer_id), Number(proposed_amount), Number(estimated_days), cover_letter || '']
    );
    res.status(201).json({ proposal_id: result.insertId, message: 'Proposal submitted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/accept', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [proposals] = await conn.query('SELECT * FROM proposals WHERE proposal_id = ?', [req.params.id]);
    if (proposals.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Proposal not found.' });
    }
    const proposal = proposals[0];
    await conn.query("UPDATE proposals SET status = 'Accepted' WHERE proposal_id = ?", [proposal.proposal_id]);
    await conn.query("UPDATE proposals SET status = 'Rejected' WHERE project_id = ? AND proposal_id <> ?", [proposal.project_id, proposal.proposal_id]);
    const [assignResult] = await conn.query(
      `INSERT INTO assignments (project_id, proposal_id, freelancer_id, agreed_amount) VALUES (?, ?, ?, ?)`,
      [proposal.project_id, proposal.proposal_id, proposal.freelancer_id, proposal.proposed_amount]
    );
    await conn.commit();
    res.json({ assignment_id: assignResult.insertId, message: 'Proposal accepted and project assigned.' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
