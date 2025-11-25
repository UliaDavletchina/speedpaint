const pool = require('../config/db');

async function createRound(req, res) {
  try {
    // req.user from middleware
    const userId = req.user.id;
    const { img1, img2 } = req.body; // expect base64 or URLs
    const result = await pool.query(
      'INSERT INTO rounds (user_id, img1, img2) VALUES ($1, $2, $3) RETURNING *',
      [userId, img1 || null, img2 || null]
    );
    res.json({ ok: true, round: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getRoundsByUser(req, res) {
  try {
    const userId = parseInt(req.params.id, 10);
    // Small security: ensure requesting user is owner OR admin — for now allow if same id
    if (req.user.id !== userId) return res.status(403).json({ error: 'Forbidden' });

    const { rows } = await pool.query(
      'SELECT id, user_id, img1, img2, created_at FROM rounds WHERE user_id=$1 ORDER BY created_at DESC',
      [userId]
    );
    return res.json({ rounds: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createRound, getRoundsByUser };
