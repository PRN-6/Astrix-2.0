import { Router } from 'express';
import type { ApiSuccessResponse, HealthStatusPayload } from '@astrix/shared';
import { getDatabaseState } from '../config/database.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  const payload: ApiSuccessResponse<HealthStatusPayload> = {
    success: true,
    data: {
      status: 'ok',
      service: 'astrix-2.0-backend',
      phase: 0,
      environment: env.NODE_ENV,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: {
        configured: env.isDatabaseConfigured,
        state: getDatabaseState(),
      },
      integrations: {
        cloudinaryConfigured: env.isCloudinaryConfigured,
        brevoConfigured: env.isBrevoConfigured,
      },
    },
  };

  res.status(200).json(payload);
});

export const healthRouter = router;
