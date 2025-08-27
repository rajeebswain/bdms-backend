// FILE: src/config/env.ts
// [CFG-1] Environment parsing & validation

import 'dotenv/config'; // 👈 add this line so .env is loaded before parsing

import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z
    .string()
    .url()
    .refine((s) => s.includes('sslmode=require'), { message: 'DATABASE_URL must include ?sslmode=require' }),
  JWT_SECRET: z.string().min(8),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info')
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  // [CFG-2]
  console.error('[ENV] Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
