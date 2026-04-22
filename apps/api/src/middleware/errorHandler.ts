import { PrismaClientInitializationError } from "@prisma/client/runtime/library";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/AppError.js";
import { logger } from "../lib/logger.js";

const DB_UNAVAILABLE =
  "No se pudo conectar a la base de datos. Verifique que PostgreSQL esté en ejecución (por ejemplo: docker compose up -d en la carpeta del proyecto) y que DATABASE_URL en apps/api/.env use el mismo puerto que publica Docker (5433 en este repo) y usuario/contraseña ast / ast_dev_secret.";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, code: err.code });
    return;
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const msg = first ? `${first.path.join(".") || "dato"}: ${first.message}` : "Datos inválidos";
    res.status(400).json({ error: msg });
    return;
  }
  if (err instanceof PrismaClientInitializationError) {
    logger.error({ err }, "Prisma: base de datos no disponible");
    res.status(503).json({ error: DB_UNAVAILABLE });
    return;
  }
  logger.error({ err }, "Error no controlado");
  res.status(500).json({ error: "Error interno del servidor" });
}
