import { Router } from "express";
import { z } from "zod";
import { assignmentBulkSchema, assignmentByCircuitSchema, assignmentByZoneSchema } from "@ast/shared";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { userCanAccessTerritory } from "../services/scope.js";

export const assignmentsRouter = Router();

async function ensureReferente(id: string): Promise<void> {
  const u = await prisma.user.findFirst({
    where: { id, activo: true, deletedAt: null },
    include: { role: true },
  });
  if (!u || u.role.code !== "REFERENTE") throw new AppError(400, "El usuario no es referente activo");
}

assignmentsRouter.post("/bulk", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const body = assignmentBulkSchema.parse(req.body);
    await ensureReferente(body.referenteUserId);

    const result = await prisma.$transaction(async (tx) => {
      let count = 0;
      for (const aid of body.affiliateIds) {
        const aff = await tx.affiliate.findFirst({
          where: { id: aid, deletedAt: null },
          include: { circuit: { include: { zone: true } } },
        });
        if (!aff) continue;
        if (
          !(await userCanAccessTerritory(req.user!.sub, req.user!.role, aff.circuit.zone.territoryId))
        ) {
          continue;
        }
        await tx.assignment.updateMany({
          where: { affiliateId: aid, validTo: null },
          data: { validTo: new Date() },
        });
        await tx.assignment.create({
          data: {
            affiliateId: aid,
            referenteUserId: body.referenteUserId,
            creadoPorId: req.user!.sub,
            nota: body.note,
          },
        });
        count++;
      }
      return count;
    });

    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Assignment",
      accion: "BULK_ASSIGN",
      cambios: { count: result, referenteUserId: body.referenteUserId },
    });

    res.json({ asignados: result });
  } catch (e) {
    next(e);
  }
});

assignmentsRouter.post("/by-circuit", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const body = assignmentByCircuitSchema.parse(req.body);
    await ensureReferente(body.referenteUserId);
    const circuit = await prisma.circuit.findFirst({
      where: { id: body.circuitId, deletedAt: null },
      include: { zone: true },
    });
    if (!circuit) throw new AppError(404, "Circuito no encontrado");
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, circuit.zone.territoryId))) {
      throw new AppError(403, "Sin acceso");
    }
    const affiliates = await prisma.affiliate.findMany({
      where: { circuitId: body.circuitId, deletedAt: null },
      select: { id: true },
    });
    const ids = affiliates.map((a) => a.id);
    req.body = { affiliateIds: ids, referenteUserId: body.referenteUserId, note: body.note };
    // re-use bulk by calling internal - duplicate logic briefly:
    const result = await prisma.$transaction(async (tx) => {
      let count = 0;
      for (const aid of ids) {
        await tx.assignment.updateMany({
          where: { affiliateId: aid, validTo: null },
          data: { validTo: new Date() },
        });
        await tx.assignment.create({
          data: {
            affiliateId: aid,
            referenteUserId: body.referenteUserId,
            creadoPorId: req.user!.sub,
            nota: body.note,
          },
        });
        count++;
      }
      return count;
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Assignment",
      accion: "ASSIGN_BY_CIRCUIT",
      entidadId: body.circuitId,
      cambios: { count: result },
    });
    res.json({ asignados: result });
  } catch (e) {
    next(e);
  }
});

assignmentsRouter.post("/by-zone", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const body = assignmentByZoneSchema.parse(req.body);
    await ensureReferente(body.referenteUserId);
    const zone = await prisma.zone.findFirst({ where: { id: body.zoneId, deletedAt: null } });
    if (!zone) throw new AppError(404, "Zona no encontrada");
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, zone.territoryId))) {
      throw new AppError(403, "Sin acceso");
    }
    const affiliates = await prisma.affiliate.findMany({
      where: { deletedAt: null, circuit: { zoneId: body.zoneId } },
      select: { id: true },
    });
    const ids = affiliates.map((a) => a.id);
    const result = await prisma.$transaction(async (tx) => {
      let count = 0;
      for (const aid of ids) {
        await tx.assignment.updateMany({
          where: { affiliateId: aid, validTo: null },
          data: { validTo: new Date() },
        });
        await tx.assignment.create({
          data: {
            affiliateId: aid,
            referenteUserId: body.referenteUserId,
            creadoPorId: req.user!.sub,
            nota: body.note,
          },
        });
        count++;
      }
      return count;
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Assignment",
      accion: "ASSIGN_BY_ZONE",
      entidadId: body.zoneId,
      cambios: { count: result },
    });
    res.json({ asignados: result });
  } catch (e) {
    next(e);
  }
});

assignmentsRouter.get("/referente/:userId/carga", async (req: AuthedRequest, res, next) => {
  try {
    const userId = z.string().uuid().parse(req.params.userId);
    if (req.user!.role === "REFERENTE" && req.user!.sub !== userId) {
      throw new AppError(403, "Sin acceso");
    }
    const activos = await prisma.assignment.count({
      where: { referenteUserId: userId, validTo: null },
    });
    res.json({ activos });
  } catch (e) {
    next(e);
  }
});
