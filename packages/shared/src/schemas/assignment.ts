import { z } from "zod";

export const assignmentBulkSchema = z.object({
  affiliateIds: z.array(z.string().uuid()).min(1).max(500),
  referenteUserId: z.string().uuid(),
  note: z.string().max(500).optional(),
});

export const assignmentByCircuitSchema = z.object({
  circuitId: z.string().uuid(),
  referenteUserId: z.string().uuid(),
  note: z.string().max(500).optional(),
});

export const assignmentByZoneSchema = z.object({
  zoneId: z.string().uuid(),
  referenteUserId: z.string().uuid(),
  note: z.string().max(500).optional(),
});
