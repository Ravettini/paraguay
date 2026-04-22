import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";

export const referentesRouter = Router();

referentesRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const items = await prisma.user.findMany({
      where: {
        activo: true,
        deletedAt: null,
        role: { code: "REFERENTE" },
      },
      include: {
        referenteProfile: true,
        assignmentsAsReferente: { where: { validTo: null } },
      },
      orderBy: { apellidos: "asc" },
    });
    const mapped = items.map((u) => ({
      id: u.id,
      documento: u.documento,
      nombres: u.nombres,
      apellidos: u.apellidos,
      perfil: u.referenteProfile,
      cargaActiva: u.assignmentsAsReferente.length,
    }));
    res.json({ items: mapped });
  } catch (e) {
    next(e);
  }
});

referentesRouter.get("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    if (req.user!.role === "REFERENTE" && req.user!.sub !== id) {
      throw new AppError(403, "Sin acceso");
    }
    const u = await prisma.user.findFirst({
      where: { id, deletedAt: null, role: { code: "REFERENTE" } },
      include: {
        referenteProfile: true,
        assignmentsAsReferente: {
          where: { validTo: null },
          include: {
            affiliate: {
              select: {
                id: true,
                nombres: true,
                apellidos: true,
                documento: true,
                estadoActual: true,
              },
            },
          },
        },
      },
    });
    if (!u) throw new AppError(404, "Referente no encontrado");
    res.json(u);
  } catch (e) {
    next(e);
  }
});
