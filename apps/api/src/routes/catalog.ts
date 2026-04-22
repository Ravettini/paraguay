import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const catalogRouter = Router();

catalogRouter.get("/estados", async (_req, res, next) => {
  try {
    const items = await prisma.statusCatalog.findMany({ orderBy: { orden: "asc" } });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});
