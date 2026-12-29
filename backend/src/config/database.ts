import mongoose from 'mongoose';
import type { DatabaseConnectionState } from '@astrix/shared';
import { env } from './env.js';
import { logger } from './logger.js';

const READY_STATE_MAP: Record<number, DatabaseConnectionState> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseState(): DatabaseConnectionState {
  return READY_STATE_MAP[mongoose.connection.readyState] ?? 'disconnected';
}

export async function connectDatabase(): Promise<void> {
  if (!env.isDatabaseConfigured) {
    logger.warn('MONGODB_URI is not configured; running without a database connection (Phase 0).');
    return;
  }

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });

  logger.info({ state: getDatabaseState() }, 'Connected to MongoDB');
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
}
