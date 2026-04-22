import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { paginationQuerySchema } from "@ast/shared";

export const auditRouter = Router();

auditRouter.get("/", requireRole("ADMIN"), async (req: AuthedRequest, res, next) => {
  try {
    const pq = paginationQuerySchema.parse(req.query);
    const entidad = z.string().optional().parse(req.query.entidad);
    const where = entidad ? { entidad } : {};
    const [total, items] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (pq.page - 1) * pq.pageSize,
        take: pq.pageSize,
        include: { actor: { select: { nombres: true, apellidos: true, documento: true } } },
      }),
    ]);
    res.json({ items, total, page: pq.page, pageSize: pq.pageSize });
  } catch (e) {
    next(e);
  }
});
