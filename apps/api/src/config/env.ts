import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  /** Puerto HTTP de la API. Usar API_PORT (no PORT) para no chocar con Vite u otras apps que definen PORT=5173. */
  API_PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().url(),
  /** Misma URL que DATABASE_URL si no hay pooler; en Supabase usar conexión directa (p. ej. puerto 5432). */
  DIRECT_URL: z.string().url(),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  COOKIE_SECRET: z.string().min(16).optional(),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);
