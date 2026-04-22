import type { NextFunction, Response } from "express";
import type { RoleCode } from "@prisma/client";
import type { AuthedRequest } from "./authMiddleware.js";
import { AppError } from "../lib/AppError.js";

export function requireRole(...allowed: RoleCode[]) {
  return (req: AuthedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "No autenticado"));
      return;
    }
    if (!allowed.includes(req.user.role)) {
      next(new AppError(403, "Sin permisos para esta operación"));
      return;
    }
    next();
  };
}
