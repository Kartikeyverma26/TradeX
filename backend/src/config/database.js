import mysql from 'mysql2/promise';
import env from './env.js';
import logger from '../utils/logger.js';

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: ['DATE'],
});

export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    try {
      await conn.ping();
      logger.info('MySQL connected', { database: env.db.database, host: env.db.host });
    } finally {
      conn.release();
    }
  } catch (err) {
    err.message =
      err.message ||
      'Could not connect — check DB_PASSWORD in backend/.env and that MySQL is running';
    throw err;
  }
}

export default pool;
