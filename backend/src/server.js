import app from './app.js';
import env from './config/env.js';
import { testConnection } from './config/database.js';
import logger from './utils/logger.js';

async function start() {
  try {
    await testConnection();
  } catch (err) {
    logger.error('Database connection failed', { message: err.message });
    logger.error('Check .env and ensure MySQL is running with database exportnest_db');
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    logger.info(`ExportNest API listening on http://localhost:${env.port}`);
    logger.info(`Health: http://localhost:${env.port}/api/health`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${env.port} is already in use.`);
      logger.error('Stop the other server or run:');
      logger.error(`  Get-NetTCPConnection -LocalPort ${env.port} | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`);
      process.exit(1);
    }
    logger.error('Server failed to start', { message: err.message });
    process.exit(1);
  });
}

start();
