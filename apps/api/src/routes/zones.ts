import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { userCanAccessTerritory } from "../services/scope.js";

export const zonesRouter = Router();

zonesRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const territoryId = z.string().uuid().optional().parse(req.query.territoryId);
    const where: { deletedAt: null; territoryId?: string } = { deletedAt: null };
    if (territoryId) {
      if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, territoryId))) {
        throw new AppError(403, "Sin acceso");
      }
      where.territoryId = territoryId;
    }
    const items = await prisma.zone.findMany({
      where,
      orderBy: { nombre: "asc" },
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

const zoneBody = z.object({
  nombre: z.string().min(2),
  codigo: z.string().min(1),
  territoryId: z.string().uuid(),
});

zonesRouter.post("/", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const data = zoneBody.parse(req.body);
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, data.territoryId))) {
      throw new AppError(403, "Sin acceso a este territorio");
    }
    const zr = await prisma.zone.create({ data });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Zone",
      entidadId: zr.id,
      accion: "CREATE",
      cambios: data,
    });
    res.status(201).json(zr);
  } catch (e) {
    next(e);
  }
});

zonesRouter.patch("/:id", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const data = zoneBody.partial().parse(req.body);
    const zr = await prisma.zone.update({ where: { id }, data });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Zone",
      entidadId: id,
      accion: "UPDATE",
      cambios: data,
    });
    res.json(zr);
  } catch (e) {
    next(e);
  }
});
