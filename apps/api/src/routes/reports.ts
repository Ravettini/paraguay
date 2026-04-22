import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { territoryScopeForUser } from "../services/scope.js";

export const reportsRouter = Router();

const qSchema = z.object({
  desde: z.string().datetime({ offset: true }),
  hasta: z.string().datetime({ offset: true }),
  formato: z.enum(["json", "csv"]).optional().default("json"),
});

reportsRouter.get("/gestiones", async (req: AuthedRequest, res, next) => {
  try {
    const q = qSchema.parse(req.query);
    const desde = new Date(q.desde);
    const hasta = new Date(q.hasta);
    const scope = await territoryScopeForUser(req.user!.sub, req.user!.role);
    if (scope !== null && scope.length === 0) {
      if (q.formato === "csv") {
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.send("fecha,afiliado_doc\n");
        return;
      }
      res.json({ items: [] });
      return;
    }
    const aff =
      scope === null
        ? {}
        : { circuit: { zone: { territoryId: { in: scope } } } };

    const rows = await prisma.interaction.findMany({
      where: {
        ocurridoEn: { gte: desde, lte: hasta },
        affiliate: { deletedAt: null, ...aff },
      },
      include: {
        affiliate: {
          select: {
            documento: true,
            nombres: true,
            apellidos: true,
            circuit: { select: { nombre: true, zone: { select: { nombre: true, territory: true } } } },
          },
        },
        resultado: true,
        registradoPor: { select: { nombres: true, apellidos: true, documento: true } },
      },
      orderBy: { ocurridoEn: "desc" },
      take: 5000,
    });

    if (q.formato === "csv") {
      const header =
        "fecha,afiliado_doc,afiliado_nombre,territorio,circuito,referente,resultado,visitado,contactado";
      const lines = rows.map((r) =>
        [
          r.ocurridoEn.toISOString(),
          r.affiliate.documento,
          `${r.affiliate.nombres} ${r.affiliate.apellidos}`,
          r.affiliate.circuit.zone.territory.nombre,
          r.affiliate.circuit.nombre,
          `${r.registradoPor.nombres} ${r.registradoPor.apellidos}`,
          r.resultado.etiqueta,
          r.visitado ? "sí" : "no",
          r.contactado ? "sí" : "no",
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(",")
      );
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", "attachment; filename=gestiones.csv");
      res.send([header, ...lines].join("\n"));
      return;
    }

    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});
