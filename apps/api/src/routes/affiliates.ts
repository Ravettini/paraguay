import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { affiliateCreateSchema, affiliateUpdateSchema, paginationQuerySchema } from "@ast/shared";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { territoryScopeForUser, userCanAccessTerritory } from "../services/scope.js";

export const affiliatesRouter = Router();

function buildWhere(
  user: { sub: string; role: import("@prisma/client").RoleCode },
  query: Record<string, unknown>
): Prisma.AffiliateWhereInput {
  const pq = paginationQuerySchema
    .extend({
      q: z.string().optional(),
      territoryId: z.string().uuid().optional(),
      zoneId: z.string().uuid().optional(),
      circuitId: z.string().uuid().optional(),
      estadoCodigo: z.string().optional(),
      referenteId: z.string().uuid().optional(),
    })
    .partial()
    .parse(query);

  const and: Prisma.AffiliateWhereInput[] = [{ deletedAt: null }];

  if (pq.q) {
    const q = pq.q.trim();
    and.push({
      OR: [
        { nombres: { contains: q, mode: "insensitive" } },
        { apellidos: { contains: q, mode: "insensitive" } },
        { documento: { contains: q.replace(/\./g, ""), mode: "insensitive" } },
        { address: { calle: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (pq.circuitId) and.push({ circuitId: pq.circuitId });
  if (pq.zoneId) and.push({ circuit: { zoneId: pq.zoneId } });
  if (pq.territoryId) and.push({ circuit: { zone: { territoryId: pq.territoryId } } });
  if (pq.estadoCodigo) {
    and.push({ estadoActual: { codigo: pq.estadoCodigo } });
  }
  if (pq.referenteId) {
    and.push({
      assignments: { some: { referenteUserId: pq.referenteId, validTo: null } },
    });
  }

  if (user.role === "REFERENTE") {
    and.push({
      assignments: { some: { referenteUserId: user.sub, validTo: null } },
    });
  }

  return { AND: and };
}

affiliatesRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const user = req.user!;
    const pq = paginationQuerySchema.parse(req.query);
    const scope = await territoryScopeForUser(user.sub, user.role);

    const where = buildWhere(user, req.query);
    if (user.role === "COORDINADOR") {
      if (!scope || scope.length === 0) {
        where.AND = [{ id: "00000000-0000-0000-0000-000000000000" }];
      } else {
        const prev = where.AND as Prisma.AffiliateWhereInput[] | undefined;
        where.AND = [...(prev ?? []), { circuit: { zone: { territoryId: { in: scope } } } }];
      }
    }

    const [total, items] = await Promise.all([
      prisma.affiliate.count({ where }),
      prisma.affiliate.findMany({
        where,
        skip: (pq.page - 1) * pq.pageSize,
        take: pq.pageSize,
        orderBy: { updatedAt: "desc" },
        include: {
          estadoActual: true,
          circuit: {
            include: { zone: { include: { territory: true } } },
          },
          address: true,
          assignments: {
            where: { validTo: null },
            take: 1,
            include: {
              referente: {
                select: { id: true, nombres: true, apellidos: true, documento: true },
              },
            },
          },
        },
      }),
    ]);

    res.json({
      items,
      total,
      page: pq.page,
      pageSize: pq.pageSize,
      totalPages: Math.ceil(total / pq.pageSize),
    });
  } catch (e) {
    next(e);
  }
});

affiliatesRouter.get("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const user = req.user!;
    const a = await prisma.affiliate.findFirst({
      where: { id, deletedAt: null },
      include: {
        estadoActual: true,
        address: true,
        circuit: { include: { zone: { include: { territory: true } } } },
        assignments: {
          orderBy: { validFrom: "desc" },
          take: 20,
          include: {
            referente: { select: { id: true, nombres: true, apellidos: true, documento: true } },
          },
        },
        interactions: {
          orderBy: { ocurridoEn: "desc" },
          take: 50,
          include: {
            resultado: true,
            registradoPor: { select: { nombres: true, apellidos: true, id: true } },
          },
        },
        incidents: { where: { estado: { not: "RESUELTA" } }, take: 20 },
      },
    });
    if (!a) throw new AppError(404, "Afiliado no encontrado");

    const tid = a.circuit.zone.territoryId;
    if (!(await userCanAccessTerritory(user.sub, user.role, tid))) {
      throw new AppError(403, "Sin acceso");
    }
    if (user.role === "REFERENTE") {
      const mine = a.assignments.some((x) => x.validTo === null && x.referenteUserId === user.sub);
      if (!mine) throw new AppError(403, "Sin acceso");
    }

    res.json(a);
  } catch (e) {
    next(e);
  }
});

affiliatesRouter.post("/", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const data = affiliateCreateSchema.parse(req.body);
    const circuit = await prisma.circuit.findFirst({
      where: { id: data.circuitId, deletedAt: null },
      include: { zone: true },
    });
    if (!circuit) throw new AppError(404, "Circuito no encontrado");
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, circuit.zone.territoryId))) {
      throw new AppError(403, "Sin acceso");
    }
    const pendiente = await prisma.statusCatalog.findFirst({ where: { codigo: "pendiente" } });
    const created = await prisma.affiliate.create({
      data: {
        documento: data.documento.replace(/\./g, ""),
        nombres: data.nombres,
        apellidos: data.apellidos,
        telefono: data.telefono ?? null,
        circuitId: data.circuitId,
        estadoActualId: pendiente?.id,
        address: {
          create: {
            calle: data.calle,
            barrio: data.barrio ?? null,
            ciudad: data.ciudad ?? null,
            referencia: data.referencia ?? null,
          },
        },
      },
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Affiliate",
      entidadId: created.id,
      accion: "CREATE",
      cambios: data,
    });
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

affiliatesRouter.patch("/:id", requireRole("ADMIN", "COORDINADOR"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const data = affiliateUpdateSchema.parse(req.body);
    const existing = await prisma.affiliate.findFirst({
      where: { id, deletedAt: null },
      include: { circuit: { include: { zone: true } } },
    });
    if (!existing) throw new AppError(404, "No encontrado");
    if (
      !(await userCanAccessTerritory(req.user!.sub, req.user!.role, existing.circuit.zone.territoryId))
    ) {
      throw new AppError(403, "Sin acceso");
    }

    const { calle, barrio, ciudad, referencia, ...rest } = data;
    const hasAddr =
      calle !== undefined || barrio !== undefined || ciudad !== undefined || referencia !== undefined;
    const updated = await prisma.affiliate.update({
      where: { id },
      data: {
        ...rest,
        documento: rest.documento ? rest.documento.replace(/\./g, "") : undefined,
        address: hasAddr
          ? {
              update: {
                ...(calle !== undefined ? { calle } : {}),
                ...(barrio !== undefined ? { barrio } : {}),
                ...(ciudad !== undefined ? { ciudad } : {}),
                ...(referencia !== undefined ? { referencia } : {}),
              },
            }
          : undefined,
      },
      include: { address: true },
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "Affiliate",
      entidadId: id,
      accion: "UPDATE",
      cambios: data,
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});
