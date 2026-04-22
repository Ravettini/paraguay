import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken, type AccessPayload } from "../lib/jwt.js";
import { AppError } from "../lib/AppError.js";

export type AuthedRequest = Request & { user?: AccessPayload };

export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const token = bearer ?? req.cookies?.accessToken;
  if (!token) {
    next();
    return;
  }
  try {
    req.user = verifyAccessToken(token);
  } catch {
    // ignorar token inválido en optional
  }
  next();
}

export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const token = bearer ?? req.cookies?.accessToken;
  if (!token) {
    next(new AppError(401, "No autenticado"));
    return;
  }
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new AppError(401, "Sesión expirada o inválida"));
  }
}
