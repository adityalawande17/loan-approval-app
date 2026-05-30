const express = require('express');
const router  = express.Router();
const pool    = require('./db');
const { validateApplication, validateStatus, VALID_STATUSES } = require('./validators');

// POST /api/applications — submit new loan application
router.post('/applications', async (req, res) => {
  const errors = validateApplication(req.body);
  if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });

  const { name, mobile, amount, purpose, language } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO applications (name, mobile, amount, purpose, language)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, mobile, amount, purpose, language, status, created_at`,
      [name.trim(), mobile, parseFloat(amount), purpose.trim(), language]
    );
    return res.status(201).json({ message: 'Application submitted', application: result.rows[0] });
  } catch (err) {
    console.error('POST /applications error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/applications — list all, optional ?status= filter, optional ?search= filter
router.get('/applications', async (req, res) => {
  const { status, search } = req.query;

  if (status && !VALID_STATUSES.includes(status))
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });

  try {
    let query  = 'SELECT * FROM applications';
    const params = [];
    const conditions = [];

    if (status) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(name ILIKE $${params.length} OR mobile ILIKE $${params.length})`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    return res.json({ applications: result.rows, total: result.rowCount });
  } catch (err) {
    console.error('GET /applications error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/applications/:id/status — update application status
router.patch('/applications/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  // Basic UUID format check
  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRe.test(id))
    return res.status(400).json({ error: 'Invalid application id' });

  const statusError = validateStatus(status);
  if (statusError) return res.status(400).json({ error: statusError });

  try {
    const result = await pool.query(
      `UPDATE applications SET status = $1 WHERE id = $2
       RETURNING id, name, mobile, amount, purpose, language, status, created_at`,
      [status, id]
    );
    if (result.rowCount === 0)
      return res.status(404).json({ error: 'Application not found' });

    return res.json({ message: 'Status updated', application: result.rows[0] });
  } catch (err) {
    console.error('PATCH /applications/:id/status error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/summary — dashboard stats
router.get('/summary', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)                                          AS total,
        COALESCE(SUM(amount), 0)                         AS total_amount,
        COUNT(*) FILTER (WHERE status = 'pending')       AS pending,
        COUNT(*) FILTER (WHERE status = 'approved')      AS approved,
        COUNT(*) FILTER (WHERE status = 'rejected')      AS rejected
      FROM applications
    `);
    const row = result.rows[0];
    return res.json({
      total:        parseInt(row.total),
      total_amount: parseFloat(row.total_amount),
      pending:      parseInt(row.pending),
      approved:     parseInt(row.approved),
      rejected:     parseInt(row.rejected),
    });
  } catch (err) {
    console.error('GET /summary error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
