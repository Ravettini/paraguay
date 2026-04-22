import { z } from "zod";

export const interactionCreateSchema = z.object({
  affiliateId: z.string().uuid(),
  visitado: z.boolean(),
  contactado: z.boolean(),
  ocurridoEn: z.string().datetime({ offset: true }),
  resultadoCodigo: z.string().min(1).max(64),
  observaciones: z.string().max(4000).optional().nullable(),
  proximoPaso: z.string().max(2000).optional().nullable(),
  seguimientoRequerido: z.boolean().default(false),
  fechaSeguimiento: z.string().datetime({ offset: true }).optional().nullable(),
});

export type InteractionCreateInput = z.infer<typeof interactionCreateSchema>;
