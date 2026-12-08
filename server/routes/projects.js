const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/projects?category=&status=
router.get('/', async (req, res) => {
  try {
    const { category, status } = req.query;
    let sql = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.budget,
        p.status,
        p.created_at,
        c.client_id,
        c.organization_name,
        c.industry,
        GROUP_CONCAT(DISTINCT s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS required_skills,
        GROUP_CONCAT(DISTINCT s.category ORDER BY s.category SEPARATOR ', ') AS categories
      FROM projects p
      JOIN clients c ON p.client_id = c.client_id
      LEFT JOIN project_skills ps ON p.project_id = ps.project_id
      LEFT JOIN ai_skills s ON ps.skill_id = s.skill_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND p.status = ?';
      params.push(status);
    }
    if (category) {
      sql += ' AND s.category = ?';
      params.push(category);
    }

    sql += `
      GROUP BY p.project_id, p.title, p.description, p.budget, p.status,
               p.created_at, c.client_id, c.organization_name, c.industry
      ORDER BY p.created_at DESC
    `;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/meta/options (clients, skills, and freelancers for dropdowns)
router.get('/meta/options', async (req, res) => {
  try {
    const [clients] = await pool.query(
      'SELECT client_id, organization_name, industry FROM clients ORDER BY organization_name'
    );
    const [skills] = await pool.query(
      'SELECT skill_id, skill_name, category FROM ai_skills ORDER BY category, skill_name'
    );
    const [freelancers] = await pool.query(`
      SELECT f.freelancer_id, u.full_name, f.hourly_rate, f.avg_rating
      FROM freelancers f
      JOIN users u ON f.user_id = u.user_id
      ORDER BY u.full_name
    `);
    res.json({ clients, skills, freelancers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/directory/talent (Freelancers + skills + AI services)
router.get('/directory/talent', async (req, res) => {
  try {
    const [freelancers] = await pool.query(`
      SELECT
        f.freelancer_id,
        u.full_name,
        u.email,
        f.bio,
        f.hourly_rate,
        f.avg_rating,
        GROUP_CONCAT(DISTINCT CONCAT(s.skill_name, ' (', fs.proficiency_level, ')') ORDER BY s.skill_name SEPARATOR ', ') AS skills
      FROM freelancers f
      JOIN users u ON f.user_id = u.user_id
      LEFT JOIN freelancer_skills fs ON f.freelancer_id = fs.freelancer_id
      LEFT JOIN ai_skills s ON fs.skill_id = s.skill_id
      GROUP BY f.freelancer_id, u.full_name, u.email, f.bio, f.hourly_rate, f.avg_rating
      ORDER BY f.avg_rating DESC
    `);

    const [services] = await pool.query(`
      SELECT
        srv.service_id,
        srv.title,
        srv.description,
        srv.base_price,
        u.full_name AS freelancer_name,
        f.avg_rating
      FROM ai_services srv
      JOIN freelancers f ON srv.freelancer_id = f.freelancer_id
      JOIN users u ON f.user_id = u.user_id
      ORDER BY srv.service_id DESC
    `);

    res.json({ freelancers, services });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/matching-freelancers/:skillId (calls Stored Procedure)
router.get('/matching-freelancers/:skillId', async (req, res) => {
  try {
    const [resultSets] = await pool.query('CALL sp_get_freelancers_by_skill(?)', [
      req.params.skillId
    ]);
    res.json(resultSets[0] || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects (calls Stored Procedure sp_create_project)
router.post('/', async (req, res) => {
  try {
    const { client_id, title, description, budget, skill_id } = req.body;
    if (!client_id || !title || !description || !budget) {
      return res.status(400).json({ error: 'client_id, title, description, and budget are required.' });
    }

    const [resultSets] = await pool.query(
      'CALL sp_create_project(?, ?, ?, ?, ?)',
      [Number(client_id), title.trim(), description.trim(), Number(budget), skill_id ? Number(skill_id) : null]
    );

    const createdInfo = resultSets[0]?.[0] || { message: 'Project created successfully' };
    res.status(201).json(createdInfo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;