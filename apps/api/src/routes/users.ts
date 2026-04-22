import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/AppError.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { hashPassword } from "../lib/password.js";
import { writeAudit } from "../lib/audit.js";

export const usersRouter = Router();

const createUserSchema = z.object({
  documento: z.string().min(3),
  nombres: z.string().min(1),
  apellidos: z.string().min(1),
  email: z.string().email().optional().nullable(),
  password: z.string().min(8),
  roleCode: z.enum(["ADMIN", "COORDINADOR", "REFERENTE"]),
});

usersRouter.get("/", requireRole("ADMIN"), async (_req: AuthedRequest, res, next) => {
  try {
    const items = await prisma.user.findMany({
      where: { deletedAt: null },
      include: { role: true, referenteProfile: true },
      orderBy: { apellidos: "asc" },
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

usersRouter.post("/", requireRole("ADMIN"), async (req: AuthedRequest, res, next) => {
  try {
    const data = createUserSchema.parse(req.body);
    const role = await prisma.role.findFirst({ where: { code: data.roleCode } });
    if (!role) throw new AppError(400, "Rol inválido");
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        documento: data.documento.replace(/\./g, ""),
        nombres: data.nombres,
        apellidos: data.apellidos,
        email: data.email ?? undefined,
        passwordHash,
        roleId: role.id,
        ...(data.roleCode === "REFERENTE"
          ? {
              referenteProfile: {
                create: { codigoInterno: `REF-${data.documento}`, maxCargaSugerida: 80 },
              },
            }
          : {}),
      },
    });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "User",
      entidadId: user.id,
      accion: "CREATE",
    });
    res.status(201).json(user);
  } catch (e) {
    next(e);
  }
});

usersRouter.patch("/:id/activo", requireRole("ADMIN"), async (req: AuthedRequest, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const activo = z.boolean().parse(req.body.activo);
    const u = await prisma.user.update({ where: { id }, data: { activo } });
    await writeAudit({
      actorId: req.user!.sub,
      entidad: "User",
      entidadId: id,
      accion: activo ? "ACTIVATE" : "DEACTIVATE",
    });
    res.json(u);
  } catch (e) {
    next(e);
  }
});
