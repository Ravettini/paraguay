import { z } from "zod";

export const loginSchema = z.object({
  documento: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
  remember: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
