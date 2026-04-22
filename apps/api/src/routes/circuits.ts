import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { userCanAccessTerritory } from "../services/scope.js";

export const circuitsRouter = Router();

circuitsRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const zoneId = z.string().uuid().optional().parse(req.query.zoneId);
    const where: { deletedAt: null; zoneId?: string } = { deletedAt: null };
    if (zoneId) {
      const zone = await prisma.zone.findFirst({ where: { id: zoneId } });
      if (!zone) throw new AppError(404, "Zona no encontrada");
      if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, zone.territoryId))) {
        throw new AppError(403, "Sin acceso");
      }
      where.zoneId = zoneId;
    }
    const items = await prisma.circuit.findMany({
      where,
      orderBy: { nombre: "asc" },
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

const circuitBody = z.object({
  nombre: z.string().min(2),
  codigo: z.string().min(1),
  zoneId: z.string().uuid(),
});

circuitsRouter.post("/", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const data = circuitBody.parse(req.body);
    const zone = await prisma.zone.findFirst({ where: { id: data.zoneId } });
    if (!zone) throw new AppError(404, "Zona no encontrada");
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, zone.territoryId))) {
      throw new AppError(403, "Sin acceso");
    }
    const c = await prisma.circuit.create({ data });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Circuit",
      entidadId: c.id,
      accion: "CREATE",
      cambios: data,
    });
    res.status(201).json(c);
  } catch (e) {
    next(e);
  }
});

circuitsRouter.patch("/:id", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const data = circuitBody.partial().parse(req.body);
    const c = await prisma.circuit.update({ where: { id }, data });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Circuit",
      entidadId: id,
      accion: "UPDATE",
      cambios: data,
    });
    res.json(c);
  } catch (e) {
    next(e);
  }
});
