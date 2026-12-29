import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z
    .string()
    .trim()
    .default('http://localhost:5000/api')
    .pipe(z.url('VITE_API_URL must be a valid absolute URL')),
});

const parsed = envSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL || undefined,
});

if (!parsed.success) {
  throw new Error(`Invalid frontend environment configuration: ${parsed.error.message}`);
}

export const clientEnv = {
  apiUrl: parsed.data.VITE_API_URL.replace(/\/+$/, ''),
} as const;
