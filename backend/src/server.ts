import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(
      {
        port: env.PORT,
        environment: env.NODE_ENV,
        allowedOrigins: env.allowedOrigins,
      },
      'AJ ASTRIX 2.0 backend server started (Phase 0)',
    );
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    logger.info({ signal }, 'Shutdown signal received; closing server gracefully');
    server.close(async (closeError) => {
      if (closeError) {
        logger.error({ err: closeError }, 'Error closing HTTP server');
      }
      await disconnectDatabase();
      process.exit(closeError ? 1 : 0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err: unknown) => {
  logger.fatal({ err }, 'Failed to start backend server');
  process.exit(1);
});
