import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { pool } from '../db';
import { cache } from '../cache';
import { JWT_SECRET } from '../auth';

const PAGE_SIZE = Number(process.env.PAGE_SIZE) || 10;

const TAX_RATE = 0.05;

export interface TicketRow {
  id: string;
  event_id: string;
  buyer_email: string;
  token: string;
  status: 'active' | 'used' | 'revoked';
  amount: number;
  external_order_id: string | null;
  created_at: string;
  eventName?: string;
  tax?: number;
  total?: number;
}

export async function listTickets(page: number = 1): Promise<TicketRow[]> {
  const offset = (page - 1) * PAGE_SIZE;
  const result = await pool.query(
    `SELECT * FROM tickets ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [PAGE_SIZE, offset]
  );
  const rows = result.rows as TicketRow[];

  for (const t of rows) {
    const ev = await pool.query(`SELECT name FROM events WHERE id = $1`, [t.event_id]);
    t.eventName = ev.rows[0]?.name;
    t.tax = t.amount * TAX_RATE;
    t.total = t.amount + t.tax;
  }

  return rows;
}

export async function getTicketById(id: string): Promise<TicketRow | null> {
  return ticketRepoFindById(id);
}

async function ticketRepoFindById(id: string): Promise<TicketRow | null> {
  const result = await pool.query(`SELECT * FROM tickets WHERE id = $1`, [id]);
  return result.rows[0] || null;
}

export interface IssueTicketInput {
  eventId: string;
  buyerEmail: string;
  amount: number;
  externalOrderId?: string;
}

export async function issueTicket(input: IssueTicketInput): Promise<TicketRow> {
  const ticketId = crypto.randomUUID();
  const token = jwt.sign(
    { ticketId, eventId: input.eventId },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  const result = await pool.query(
    `INSERT INTO tickets (id, event_id, buyer_email, token, status, amount, external_order_id, created_at)
     VALUES ($1, $2, $3, $4, 'active', $5, $6, $7)
     RETURNING *`,
    [
      ticketId,
      input.eventId,
      input.buyerEmail,
      token,
      input.amount,
      input.externalOrderId || null,
      new Date(),
    ]
  );

  return result.rows[0];
}

export async function revokeTicket(id: string): Promise<TicketRow | null> {
  const result = await pool.query(
    `UPDATE tickets SET status = 'revoked' WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0] || null;
}

export interface VerifyResult {
  valid: boolean;
  reason?: string;
  ticket?: { id: string; eventId: string; buyerEmail: string };
}

export async function verifyTicket(ticketId: string, token: string): Promise<VerifyResult> {
  const cacheKey = `verify:${token}`;
  const cached = await cache.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const lookup = await pool.query(
    `SELECT * FROM tickets WHERE id = $1`,
    [ticketId]
  );
  const row = lookup.rows[0];

  if (!row) {
    const result: VerifyResult = { valid: false, reason: 'unknown_token' };
    await cache.set(cacheKey, JSON.stringify(result), 3600);
    return result;
  }

  if (row.status === 'revoked') {
    const result: VerifyResult = { valid: false, reason: 'revoked' };
    await cache.set(cacheKey, JSON.stringify(result), 3600);
    return result;
  }

  if (row.status === 'used') {
    const result: VerifyResult = { valid: false, reason: 'already_used' };
    await cache.set(cacheKey, JSON.stringify(result), 3600);
    return result;
  }

  await pool.query(
    `UPDATE tickets SET status = 'used' WHERE id = $1`,
    [row.id]
  );

  const result: VerifyResult = {
    valid: true,
    ticket: {
      id: row.id,
      eventId: row.event_id,
      buyerEmail: row.buyer_email,
    },
  };
  await cache.set(cacheKey, JSON.stringify(result), 3600);
  return result;
}

export async function getEventName(eventId: string): Promise<string | null> {
  try {
    const result = await pool.query(`SELECT name FROM events WHERE id = $1`, [eventId]);
    return result.rows[0]?.name || null;
  } catch (e) {
    return null;
  }
}
