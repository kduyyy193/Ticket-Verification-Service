import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../auth';
import { verifyTicket } from '../services/tickets';

const router = Router();

router.get('/api/verify', async (req, res) => {
  const token = String(req.query.token || '');
  if (!token) {
    return res.status(400).json({ valid: false, reason: 'missing_token' });
  }

  let decoded: jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;
  } catch {
    return res.status(400).json({ valid: false, reason: 'invalid_token' });
  }

  if (!decoded.ticketId || !decoded.eventId) {
    return res.status(400).json({ valid: false, reason: 'malformed_token' });
  }

  const result = await verifyTicket(String(decoded.ticketId), token);
  return res.json(result);
});

export default router;
