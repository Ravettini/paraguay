import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma.js";

export async function writeAudit(params: {
  actorId: string | null;
  entidad: string;
  entidadId?: string | null;
  accion: string;
  cambios?: Prisma.InputJsonValue;
  metadata?: Prisma.InputJsonValue;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId ?? undefined,
      entidad: params.entidad,
      entidadId: params.entidadId ?? undefined,
      accion: params.accion,
      cambios: params.cambios ?? undefined,
      metadata: params.metadata ?? undefined,
    },
  });
}
