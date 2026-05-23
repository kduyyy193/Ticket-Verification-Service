import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db';
import { signSession } from '../auth';

const router = Router();

router.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'missing_fields' });
  }

  const result = await pool.query(
    `SELECT id, email, password_hash, role FROM users WHERE email = $1`,
    [email]
  );
  const user = result.rows[0];
  if (!user) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  const token = signSession({ userId: user.id, email: user.email, role: user.role });
  res.cookie('session', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.json({ user: { id: user.id, email: user.email, role: user.role } });
});

router.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('session');
  res.json({ ok: true });
});

router.get('/api/auth/me', async (req, res) => {
  const token = req.cookies?.session;
  if (!token) return res.json({ user: null });
  const { verifySession } = await import('../auth');
  const payload = verifySession(token);
  res.json({ user: payload });
});

export default router;
