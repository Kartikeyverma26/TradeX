/**
 * Load sample products, clients, and shipments into MySQL.
 * Usage: npm run seed
 */
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import pool from '../src/config/database.js';
import env from '../src/config/env.js';
import logger from '../src/utils/logger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedPath = join(__dirname, '..', 'db', 'seed.sql');

async function seed() {
  const sql = readFileSync(seedPath, 'utf8');
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  const conn = await pool.getConnection();
  try {
    for (const statement of statements) {
      await conn.query(statement);
    }
    logger.info('Sample data loaded successfully', { database: env.db.database });
    console.log('\n  8 products, 20 clients (5 per page), 20 shipments added.\n');
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((err) => {
  logger.error('Seed failed', { message: err.message });
  process.exit(1);
});
