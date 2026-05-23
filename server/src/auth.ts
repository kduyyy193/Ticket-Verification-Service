import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export interface SessionPayload {
  userId: string;
  email: string;
  role: 'admin' | 'staff';
}

export function signSession(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.session;
  if (!token) {
    return res.status(401).json({ error: 'unauthenticated' });
  }
  const payload = verifySession(token);
  if (!payload) {
    return res.status(401).json({ error: 'invalid_session' });
  }
  (req as any).user = payload;
  next();
}
