import { z } from "zod";

export const incidentResolveSchema = z.object({
  observacionCierre: z.string().max(2000).optional(),
});
