import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  MONGODB_URI: z.string().trim().default(''),

  SESSION_SECRET: z.string().default(''),
  COOKIE_SECRET: z.string().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().trim().default(''),
  CLOUDINARY_API_KEY: z.string().trim().default(''),
  CLOUDINARY_API_SECRET: z.string().trim().default(''),

  BREVO_API_KEY: z.string().trim().default(''),
  EMAIL_FROM: z.string().trim().default(''),
  EMAIL_FROM_NAME: z.string().trim().default('AJ ASTRIX 2.0'),

  FRONTEND_URL: z.string().trim().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

const rawEnv = parsed.data;

if (rawEnv.NODE_ENV === 'production') {
  const missing: string[] = [];
  if (!rawEnv.MONGODB_URI) missing.push('MONGODB_URI');
  if (rawEnv.SESSION_SECRET.length < 32) missing.push('SESSION_SECRET (>= 32 chars)');
  if (rawEnv.COOKIE_SECRET.length < 32) missing.push('COOKIE_SECRET (>= 32 chars)');
  if (!rawEnv.FRONTEND_URL) missing.push('FRONTEND_URL');

  if (missing.length > 0) {
    throw new Error(`Missing required production environment settings: ${missing.join(', ')}`);
  }
}

const allowedOrigins = rawEnv.FRONTEND_URL.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter((origin) => origin.length > 0);

export const env = {
  ...rawEnv,
  allowedOrigins,
  isProduction: rawEnv.NODE_ENV === 'production',
  isTest: rawEnv.NODE_ENV === 'test',
  isDevelopment: rawEnv.NODE_ENV === 'development',
  isDatabaseConfigured: rawEnv.MONGODB_URI.length > 0,
  isCloudinaryConfigured:
    rawEnv.CLOUDINARY_CLOUD_NAME.length > 0 &&
    rawEnv.CLOUDINARY_API_KEY.length > 0 &&
    rawEnv.CLOUDINARY_API_SECRET.length > 0,
  isBrevoConfigured: rawEnv.BREVO_API_KEY.length > 0 && rawEnv.EMAIL_FROM.length > 0,
} as const;
