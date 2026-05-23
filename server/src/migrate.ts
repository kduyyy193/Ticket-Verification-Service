import fs from 'fs';
import path from 'path';
import { pool } from './db';

async function main() {
  const dir = path.join(__dirname, '..', 'migrations');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    console.log(`applying ${file}`);
    await pool.query(sql);
  }

  console.log('migrations complete');
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
