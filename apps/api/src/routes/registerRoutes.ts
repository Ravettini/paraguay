import { Router, type Express } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { territoriesRouter } from "./territories.js";
import { affiliatesRouter } from "./affiliates.js";
import { assignmentsRouter } from "./assignments.js";
import { interactionsRouter } from "./interactions.js";
import { referentesRouter } from "./referentes.js";
import { dashboardRouter } from "./dashboard.js";
import { reportsRouter } from "./reports.js";
import { incidentsRouter } from "./incidents.js";
import { auditRouter } from "./audit.js";
import { importsRouter } from "./imports.js";
import { usersRouter } from "./users.js";
import { catalogRouter } from "./catalog.js";
import { zonesRouter } from "./zones.js";
import { circuitsRouter } from "./circuits.js";

const protectedApi = Router();
protectedApi.use(requireAuth);

protectedApi.use("/territories", territoriesRouter);
protectedApi.use("/zones", zonesRouter);
protectedApi.use("/circuits", circuitsRouter);
protectedApi.use("/affiliates", affiliatesRouter);
protectedApi.use("/assignments", assignmentsRouter);
protectedApi.use("/interactions", interactionsRouter);
protectedApi.use("/referentes", referentesRouter);
protectedApi.use("/dashboard", dashboardRouter);
protectedApi.use("/reports", reportsRouter);
protectedApi.use("/incidents", incidentsRouter);
protectedApi.use("/audit-logs", auditRouter);
protectedApi.use("/imports", importsRouter);
protectedApi.use("/users", usersRouter);
protectedApi.use("/catalog", catalogRouter);

export function registerApiRoutes(app: Express): void {
  app.use("/api", protectedApi);
}
