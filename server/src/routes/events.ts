import { Router } from 'express';
import { pool } from '../db';
import { requireAuth } from '../auth';

const router = Router();

router.get('/api/events', requireAuth, async (_req, res) => {
  const result = await pool.query(
    `SELECT id, name, starts_at, venue FROM events ORDER BY starts_at ASC`
  );
  res.json({ events: result.rows });
});

export default router;
