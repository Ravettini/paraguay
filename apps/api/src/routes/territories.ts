import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { territoryScopeForUser, userCanAccessTerritory } from "../services/scope.js";

export const territoriesRouter = Router();

territoriesRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const user = req.user!;
    const scope = await territoryScopeForUser(user.sub, user.role);
    const where =
      scope === null
        ? { deletedAt: null }
        : { deletedAt: null, id: { in: scope } };

    const rows = await prisma.territory.findMany({
      where,
      include: {
        department: true,
        zones: {
          where: { deletedAt: null },
          include: {
            _count: { select: { circuits: true } },
          },
        },
      },
      orderBy: { nombre: "asc" },
    });

    const enriched = await Promise.all(
      rows.map(async (t) => {
        const afiliados = await prisma.affiliate.count({
          where: {
            deletedAt: null,
            circuit: { zone: { territoryId: t.id } },
          },
        });
        const referentes = await prisma.user.count({
          where: {
            activo: true,
            role: { code: "REFERENTE" },
            assignmentsAsReferente: {
              some: {
                validTo: null,
                affiliate: { circuit: { zone: { territoryId: t.id } } },
              },
            },
          },
        });
        return { ...t, metricas: { afiliados, referentes } };
      })
    );

    res.json({ items: enriched });
  } catch (e) {
    next(e);
  }
});

territoriesRouter.get("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const user = req.user!;
    if (!(await userCanAccessTerritory(user.sub, user.role, id))) {
      throw new AppError(403, "Sin acceso a este territorio");
    }
    const t = await prisma.territory.findFirst({
      where: { id, deletedAt: null },
      include: {
        department: true,
        zones: {
          where: { deletedAt: null },
          include: {
            circuits: { where: { deletedAt: null } },
          },
        },
      },
    });
    if (!t) throw new AppError(404, "Territorio no encontrado");
    res.json(t);
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  nombre: z.string().min(2),
  codigo: z.string().min(2),
  departmentId: z.string().uuid().optional().nullable(),
});

territoriesRouter.post("/", requireRole("ADMIN"), async (req: AuthedRequest, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const t = await prisma.territory.create({
      data: {
        nombre: data.nombre,
        codigo: data.codigo,
        departmentId: data.departmentId ?? undefined,
      },
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Territory",
      entidadId: t.id,
      accion: "CREATE",
      cambios: data,
    });
    res.status(201).json(t);
  } catch (e) {
    next(e);
  }
});

territoriesRouter.patch("/:id", requireRole("ADMIN"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const data = createSchema.partial().parse(req.body);
    const t = await prisma.territory.update({
      where: { id },
      data,
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Territory",
      entidadId: id,
      accion: "UPDATE",
      cambios: data,
    });
    res.json(t);
  } catch (e) {
    next(e);
  }
});
