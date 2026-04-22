import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { territoryScopeForUser } from "../services/scope.js";

export const dashboardRouter = Router();

const rangeSchema = z.object({
  desde: z.string().datetime({ offset: true }).optional(),
  hasta: z.string().datetime({ offset: true }).optional(),
  territoryId: z.string().uuid().optional(),
});

dashboardRouter.get("/general", async (req: AuthedRequest, res, next) => {
  try {
    const q = rangeSchema.parse(req.query);
    const desde = q.desde ? new Date(q.desde) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const hasta = q.hasta ? new Date(q.hasta) : new Date();
    const scope = await territoryScopeForUser(req.user!.sub, req.user!.role);

    const territoryIds: string[] | null =
      q.territoryId && (scope === null || scope.includes(q.territoryId))
        ? [q.territoryId]
        : scope === null
          ? null
          : scope;

    if (territoryIds !== null && territoryIds.length === 0) {
      res.json({
        kpis: {
          referentesActivos: 0,
          afiliadosTotal: 0,
          afiliadosAsignados: 0,
          afiliadosVisitados: 0,
          tasaContacto: 0,
          avanceVisitas: 0,
        },
        periodo: { desde, hasta },
        rankingReferentes: [],
      });
      return;
    }

    const affScope =
      territoryIds === null
        ? { deletedAt: null }
        : { deletedAt: null, circuit: { zone: { territoryId: { in: territoryIds } } } };

    const [
      referentesActivos,
      afiliadosTotal,
      asignados,
      visitados,
      interactionsPeriod,
    ] = await Promise.all([
      prisma.user.count({
        where: { activo: true, deletedAt: null, role: { code: "REFERENTE" } },
      }),
      prisma.affiliate.count({ where: affScope }),
      prisma.assignment.count({
        where: { validTo: null, affiliate: affScope },
      }),
      prisma.affiliate.count({
        where: { ...affScope, ultimaVisitaEn: { not: null } },
      }),
      prisma.interaction.findMany({
        where: {
          ocurridoEn: { gte: desde, lte: hasta },
          affiliate: affScope,
        },
        select: { contactado: true, visitado: true, registradoPorId: true },
      }),
    ]);

    const tasaContacto =
      interactionsPeriod.length === 0
        ? 0
        : Math.round(
            (interactionsPeriod.filter((i) => i.contactado).length / interactionsPeriod.length) * 1000
          ) / 10;

    const byRef = new Map<string, number>();
    for (const i of interactionsPeriod) {
      byRef.set(i.registradoPorId, (byRef.get(i.registradoPorId) ?? 0) + 1);
    }
    const topIds = [...byRef.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const users = await prisma.user.findMany({
      where: { id: { in: topIds.map(([id]) => id) } },
      select: { id: true, nombres: true, apellidos: true },
    });
    const rankingReferentes = topIds.map(([id, total]) => {
      const u = users.find((x) => x.id === id);
      return {
        id,
        nombres: u?.nombres ?? "",
        apellidos: u?.apellidos ?? "",
        gestiones: total,
      };
    });

    res.json({
      kpis: {
        referentesActivos,
        afiliadosTotal,
        afiliadosAsignados: asignados,
        afiliadosVisitados: visitados,
        tasaContacto,
        avanceVisitas:
          afiliadosTotal === 0 ? 0 : Math.round((visitados / afiliadosTotal) * 1000) / 10,
      },
      periodo: { desde, hasta },
      rankingReferentes,
    });
  } catch (e) {
    next(e);
  }
});

dashboardRouter.get("/territorial", async (req: AuthedRequest, res, next) => {
  try {
    const scope = await territoryScopeForUser(req.user!.sub, req.user!.role);
    const territories = await prisma.territory.findMany({
      where: scope === null ? { deletedAt: null } : { id: { in: scope }, deletedAt: null },
    });
    const out = [];
    for (const t of territories) {
      const afiliados = await prisma.affiliate.count({
        where: { deletedAt: null, circuit: { zone: { territoryId: t.id } } },
      });
      const visitados = await prisma.affiliate.count({
        where: {
          deletedAt: null,
          ultimaVisitaEn: { not: null },
          circuit: { zone: { territoryId: t.id } },
        },
      });
      out.push({
        territorio: t,
        afiliados,
        visitados,
        cobertura: afiliados === 0 ? 0 : Math.round((visitados / afiliados) * 1000) / 10,
      });
    }
    res.json({ items: out });
  } catch (e) {
    next(e);
  }
});

dashboardRouter.get("/referente", async (req: AuthedRequest, res, next) => {
  try {
    if (req.user!.role !== "REFERENTE") {
      res.json({ mensaje: "Vista solo referente", asignados: 0, pendientes: 0, visitados: 0, avance: 0 });
      return;
    }
    const uid = req.user!.sub;
    const [asignados, pendientes, visitados] = await Promise.all([
      prisma.assignment.count({ where: { referenteUserId: uid, validTo: null } }),
      prisma.affiliate.count({
        where: {
          deletedAt: null,
          assignments: { some: { referenteUserId: uid, validTo: null } },
          estadoActual: { codigo: "pendiente" },
        },
      }),
      prisma.affiliate.count({
        where: {
          deletedAt: null,
          assignments: { some: { referenteUserId: uid, validTo: null } },
          ultimaVisitaEn: { not: null },
        },
      }),
    ]);
    res.json({
      asignados,
      pendientes,
      visitados,
      avance: asignados === 0 ? 0 : Math.round((visitados / asignados) * 1000) / 10,
    });
  } catch (e) {
    next(e);
  }
});
