import 'reflect-metadata'; // We need this in order to use @Decorators

import config from '../config';

console.log('==========================================');
console.log('🚀 [app.ts] Starting OEM Backend');
console.log('🔧 [app.ts] process.env.USE_MEMORY_DB:', process.env.USE_MEMORY_DB);
console.log('🔧 [app.ts] config.useInMemoryDB:', config.useInMemoryDB);
console.log('==========================================');

import express from 'express';
import { exec } from 'child_process';

import Logger from './loaders/logger';

async function startServer() {
  const app = express();

  await require('./loaders').default({ expressApp: app });

  const server = app.listen(config.port, () => {

    console.log("Server listening on port: " + config.port);

    Logger.info(`
      ################################################
      🛡️  Server listening on port: ${config.port} 🛡️
      ################################################
    `);

    // Open Swagger UI in default browser
    const swaggerUrl = `http://localhost:${config.port}/api-docs`;
    Logger.info(`📚 Swagger documentation available at: ${swaggerUrl}`);

    // Auto-open browser with Swagger UI
    const openCommand = process.platform === 'win32' ? 'start' :
                       process.platform === 'darwin' ? 'open' : 'xdg-open';

    exec(`${openCommand} ${swaggerUrl}`, (error) => {
      if (error) {
        Logger.warn(`Could not automatically open browser: ${error.message}`);
        Logger.info(`Please manually open: ${swaggerUrl}`);
      } else {
        Logger.info('🚀 Opening Swagger UI in your default browser...');
      }
    });
    })
    .on('error', (err) => {
      Logger.error(err);
      process.exit(1);
      return;
  });

  // Graceful shutdown handling
  const gracefulShutdown = async (signal: string) => {
    Logger.info(`\n${signal} received. Closing server gracefully...`);

    server.close(() => {
      Logger.info('✅ Server closed successfully');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      Logger.error('⚠️  Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  // Handle different termination signals
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2')); // nodemon restart
}

startServer();
