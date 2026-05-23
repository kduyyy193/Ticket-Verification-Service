import { Pool } from 'pg';

const connectionString =
  process.env.DATABASE_URL ||
  'postgres://ticketverify:ticketverify@localhost:5433/ticketverify';

export const pool = new Pool({ connectionString });

export async function query<T = any>(text: string, params: any[] = []) {
  return pool.query<T>(text, params);
}
