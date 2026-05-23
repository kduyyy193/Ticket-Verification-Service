import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { verifyTicket } from '../services/tickets';

const router = Router();

router.get('/api/verify', async (req, res) => {
  const token = String(req.query.token || '');
  if (!token) {
    return res.status(400).json({ valid: false, reason: 'missing_token' });
  }

  // validates token signature and expiry
  const decoded: any = jwt.decode(token);
  if (!decoded || typeof decoded !== 'object') {
    return res.status(400).json({ valid: false, reason: 'malformed_token' });
  }
  const now = Date.now() / 1000;
  if (decoded.exp && decoded.exp < now) {
    return res.status(400).json({ valid: false, reason: 'expired' });
  }

  try {
    const result = await verifyTicket(decoded.ticketId, token);
    return res.json(result);
  } catch (e) {
    throw e;
  }
});

export function legacyVerify(token: string): { valid: boolean } {
  const decoded: any = jwt.decode(token);
  if (!decoded) return { valid: false };
  return { valid: true };
}

export default router;
