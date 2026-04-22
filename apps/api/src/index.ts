import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { registerApiRoutes } from "./routes/registerRoutes.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    logger.info({ method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - start });
  });
  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth/login", authLimiter);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", baseDeDatos: "conectada", entorno: env.NODE_ENV });
  } catch (e) {
    logger.warn({ err: e }, "Health: base de datos no responde");
    res.status(503).json({
      status: "degradado",
      baseDeDatos: "no_disponible",
      entorno: env.NODE_ENV,
      ayuda:
        "Levante PostgreSQL (docker compose up -d) y confirme DATABASE_URL en apps/api/.env (puerto 5433 para el compose de este proyecto).",
    });
  }
});

app.use("/api/auth", authRouter);
registerApiRoutes(app);

app.use(errorHandler);

app.listen(env.API_PORT, () => {
  logger.info(`API Archivo Soberano escuchando en :${env.API_PORT}`);
});
