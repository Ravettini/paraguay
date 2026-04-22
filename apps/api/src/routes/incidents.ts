import { Router } from "express";
import { z } from "zod";
import { incidentResolveSchema } from "@ast/shared";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";

export const incidentsRouter = Router();

incidentsRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const estado = z.enum(["ABIERTA", "EN_REVISION", "RESUELTA"]).optional().parse(req.query.estado);
    const items = await prisma.incident.findMany({
      where: estado ? { estado } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        affiliate: { select: { id: true, nombres: true, apellidos: true, documento: true } },
      },
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

incidentsRouter.patch("/:id/resolver", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const body = incidentResolveSchema.parse(req.body);
    const inc = await prisma.incident.update({
      where: { id },
      data: {
        estado: "RESUELTA",
        resueltaEn: new Date(),
        responsableId: req.user!.sub,
        observacionCierre: body.observacionCierre ?? null,
      },
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Incident",
      entidadId: id,
      accion: "RESOLVER",
    });
    res.json(inc);
  } catch (e) {
    next(e);
  }
});

incidentsRouter.get("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const inc = await prisma.incident.findFirst({ where: { id } });
    if (!inc) throw new AppError(404, "Incidencia no encontrada");
    res.json(inc);
  } catch (e) {
    next(e);
  }
});
