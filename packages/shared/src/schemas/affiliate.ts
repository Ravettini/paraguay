import { z } from "zod";

export const affiliateCreateSchema = z.object({
  documento: z.string().min(1).max(32),
  nombres: z.string().min(1).max(120),
  apellidos: z.string().min(1).max(120),
  telefono: z.string().max(40).optional().nullable(),
  circuitId: z.string().uuid(),
  calle: z.string().min(1).max(200),
  barrio: z.string().max(120).optional().nullable(),
  ciudad: z.string().max(120).optional().nullable(),
  referencia: z.string().max(200).optional().nullable(),
});

export const affiliateUpdateSchema = affiliateCreateSchema.partial();

export type AffiliateCreateInput = z.infer<typeof affiliateCreateSchema>;
