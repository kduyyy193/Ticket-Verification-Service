import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { pool } from './db';
import { JWT_SECRET } from './auth';

const BUYERS = [
  'linh.nguyen@example.com',
  'minh.tran@example.com',
  'anh.pham@example.com',
  'huong.le@example.com',
  'tuan.vu@example.com',
  'mai.do@example.com',
  'duc.hoang@example.com',
  'lan.bui@example.com',
];

function ticketToken(ticketId: string, eventId: string): string {
  return jwt.sign({ ticketId, eventId }, JWT_SECRET, { expiresIn: '30d' });
}

async function main() {
  console.log('seeding...');

  await pool.query('TRUNCATE tickets, events, users RESTART IDENTITY CASCADE');

  const adminHash = await bcrypt.hash('password123', 10);
  const staffHash = await bcrypt.hash('password123', 10);

  await pool.query(
    'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3), ($4, $5, $6)',
    [
      'admin@ticketverify.test', adminHash, 'admin',
      'staff@ticketverify.test', staffHash, 'staff',
    ]
  );

  const eventA = await pool.query(
    `INSERT INTO events (name, starts_at, venue) VALUES ($1, $2, $3) RETURNING id`,
    ['Hanoi Spring Festival', new Date('2026-06-15T18:00:00Z'), 'Hanoi Opera House']
  );
  const eventB = await pool.query(
    `INSERT INTO events (name, starts_at, venue) VALUES ($1, $2, $3) RETURNING id`,
    ['Saigon Tech Conf 2026', new Date('2026-07-20T09:00:00Z'), 'Saigon Convention Center']
  );

  const eventIds = [eventA.rows[0].id, eventB.rows[0].id];

  const total = 50;
  for (let i = 0; i < total; i++) {
    const eventId = eventIds[i % 2];
    const buyer = BUYERS[i % BUYERS.length];
    const ticketId = crypto.randomUUID();
    const token = ticketToken(ticketId, eventId);
    let status: 'active' | 'used' | 'revoked' = 'active';
    if (i % 7 === 0) status = 'used';
    if (i % 11 === 0) status = 'revoked';
    const amount = 25 + (i % 4) * 10;
    const externalOrderId = `ORD-${1000 + i}`;
    const createdAt = new Date(Date.now() - i * 60_000);

    await pool.query(
      `INSERT INTO tickets (id, event_id, buyer_email, token, status, amount, external_order_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [ticketId, eventId, buyer, token, status, amount, externalOrderId, createdAt]
    );
  }

  console.log(`seeded 2 users, 2 events, ${total} tickets`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
