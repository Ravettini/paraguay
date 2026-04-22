import { Router } from "express";
import { z } from "zod";
import { loginSchema } from "@ast/shared";
import { prisma } from "../lib/prisma.js";
import { verifyPassword } from "../lib/password.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt.js";
import { AppError } from "../lib/AppError.js";
import { writeAudit } from "../lib/audit.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export const authRouter = Router();

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findFirst({
      where: { documento: body.documento.trim(), deletedAt: null },
      include: { role: true },
    });
    if (!user || !user.activo) {
      throw new AppError(401, "Credenciales inválidas o usuario inactivo");
    }
    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) throw new AppError(401, "Credenciales inválidas o usuario inactivo");

    const access = signAccessToken(user.id, user.role.code);
    const refresh = signRefreshToken(user.id);

    res.cookie("accessToken", access, { ...COOKIE_BASE, maxAge: 15 * 60 * 1000, path: "/" });
    res.cookie("refreshToken", refresh, { ...COOKIE_BASE, maxAge: 7 * 24 * 60 * 60 * 1000, path: "/" });

    await writeAudit({
      actorId: user.id,
      entidad: "User",
      entidadId: user.id,
      accion: "LOGIN",
      metadata: { documento: user.documento },
    });

    res.json({
      user: {
        id: user.id,
        documento: user.documento,
        nombres: user.nombres,
        apellidos: user.apellidos,
        role: user.role.code,
        roleNombre: user.role.nombre,
      },
    });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/refresh", async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) throw new AppError(401, "Sesión no encontrada");
    const { sub } = verifyRefreshToken(token);
    const user = await prisma.user.findFirst({
      where: { id: sub, deletedAt: null, activo: true },
      include: { role: true },
    });
    if (!user) throw new AppError(401, "Usuario inválido");

    const access = signAccessToken(user.id, user.role.code);
    res.cookie("accessToken", access, { ...COOKIE_BASE, maxAge: 15 * 60 * 1000, path: "/" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/logout", optionalAuth, async (req, res, next) => {
  try {
    const u = (req as AuthedRequest).user;
    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });
    if (u?.sub) {
      await writeAudit({ actorId: u.sub, entidad: "User", entidadId: u.sub, accion: "LOGOUT" });
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

authRouter.get("/me", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const uid = z.string().uuid().parse(req.user?.sub);
    const user = await prisma.user.findFirst({
      where: { id: uid, deletedAt: null },
      include: { role: true, referenteProfile: true },
    });
    if (!user || !user.activo) throw new AppError(401, "Usuario inválido");
    res.json({
      id: user.id,
      documento: user.documento,
      nombres: user.nombres,
      apellidos: user.apellidos,
      email: user.email,
      role: user.role.code,
      roleNombre: user.role.nombre,
      referenteProfile: user.referenteProfile,
    });
  } catch (e) {
    next(e);
  }
});
