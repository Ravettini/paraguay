import { Router } from "express";
import { z } from "zod";
import { interactionCreateSchema } from "@ast/shared";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";
import { userCanAccessTerritory } from "../services/scope.js";

export const interactionsRouter = Router();

interactionsRouter.post("/", requireRole("ADMIN", "COORDINADOR", "REFERENTE"), async (req: AuthedRequest, res, next) => {
  try {
    const body = interactionCreateSchema.parse(req.body);
    const user = req.user!;

    const aff = await prisma.affiliate.findFirst({
      where: { id: body.affiliateId, deletedAt: null },
      include: {
        circuit: { include: { zone: true } },
        assignments: { where: { validTo: null } },
      },
    });
    if (!aff) throw new AppError(404, "Afiliado no encontrado");

    if (!(await userCanAccessTerritory(user.sub, user.role, aff.circuit.zone.territoryId))) {
      throw new AppError(403, "Sin acceso territorial");
    }
    if (user.role === "REFERENTE") {
      const mine = aff.assignments.some((a) => a.referenteUserId === user.sub);
      if (!mine) throw new AppError(403, "No tiene asignación activa sobre este afiliado");
    }

    const resultado = await prisma.statusCatalog.findFirst({
      where: { codigo: body.resultadoCodigo },
    });
    if (!resultado) throw new AppError(400, "Código de resultado inválido");

    const ocurridoEn = new Date(body.ocurridoEn);
    const fechaSeguimiento = body.fechaSeguimiento ? new Date(body.fechaSeguimiento) : null;

    const interaction = await prisma.$transaction(async (tx) => {
      const row = await tx.interaction.create({
        data: {
          affiliateId: aff.id,
          registradoPorId: user.sub,
          territoryId: aff.circuit.zone.territoryId,
          visitado: body.visitado,
          contactado: body.contactado,
          ocurridoEn,
          resultadoId: resultado.id,
          observaciones: body.observaciones ?? null,
          proximoPaso: body.proximoPaso ?? null,
          seguimientoRequerido: body.seguimientoRequerido,
          fechaSeguimiento,
        },
      });

      await tx.affiliate.update({
        where: { id: aff.id },
        data: {
          estadoActualId: resultado.id,
          ultimaInteraccionEn: ocurridoEn,
          ultimaVisitaEn: body.visitado ? ocurridoEn : undefined,
        },
      });

      return row;
    });

    await writeAudit({
      actorId: user.sub,
      entidad: "Interaction",
      entidadId: interaction.id,
      accion: "CREATE",
      cambios: body,
    });

    res.status(201).json(interaction);
  } catch (e) {
    next(e);
  }
});

interactionsRouter.get("/affiliate/:affiliateId", async (req: AuthedRequest, res, next) => {
  try {
    const affiliateId = z.string().uuid().parse(req.params.affiliateId);
    const aff = await prisma.affiliate.findFirst({
      where: { id: affiliateId },
      include: { circuit: { include: { zone: true } }, assignments: { where: { validTo: null } } },
    });
    if (!aff) throw new AppError(404, "No encontrado");
    if (!(await userCanAccessTerritory(req.user!.sub, req.user!.role, aff.circuit.zone.territoryId))) {
      throw new AppError(403, "Sin acceso");
    }
    if (req.user!.role === "REFERENTE") {
      const mine = aff.assignments.some((a) => a.referenteUserId === req.user!.sub);
      if (!mine) throw new AppError(403, "Sin acceso");
    }
    const items = await prisma.interaction.findMany({
      where: { affiliateId },
      orderBy: { ocurridoEn: "desc" },
      include: {
        resultado: true,
        registradoPor: { select: { nombres: true, apellidos: true, id: true } },
      },
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});
