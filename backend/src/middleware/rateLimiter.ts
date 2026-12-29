import { rateLimit } from 'express-rate-limit';
import type { ApiErrorResponse } from '@astrix/shared';

const rateLimitBody: ApiErrorResponse = {
  success: false,
  error: {
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please slow down and try again shortly.',
  },
};

export const baselineRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitBody,
});
