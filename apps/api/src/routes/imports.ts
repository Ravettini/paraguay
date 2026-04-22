import { Router } from "express";
import multer from "multer";
import { parse } from "csv-parse/sync";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/requireRole.js";
import { writeAudit } from "../lib/audit.js";

export const importsRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

importsRouter.post("/padron", requireRole("ADMIN", "COORDINADOR"), upload.single("archivo"), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.file) throw new Error("Archivo requerido");
    const circuitId = z.string().uuid().parse(req.body.circuitId);
    const circuit = await prisma.circuit.findFirst({
      where: { id: circuitId },
      include: { zone: true },
    });
    if (!circuit) throw new Error("Circuito no encontrado");

    const text = req.file.buffer.toString("utf-8");
    const records = parse(text, { columns: true, skip_empty_lines: true, trim: true }) as Record<
      string,
      string
    >[];

    let exitosos = 0;
    const errores: { fila: number; error: string }[] = [];

    const pendiente = await prisma.statusCatalog.findFirst({ where: { codigo: "pendiente" } });

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      try {
        const documento = (row.documento ?? row.Documento ?? "").replace(/\./g, "");
        const nombres = row.nombres ?? row.Nombres ?? "";
        const apellidos = row.apellidos ?? row.Apellidos ?? "";
        const calle = row.calle ?? row.Calle ?? "";
        if (!documento || !nombres || !apellidos || !calle) throw new Error("Faltan columnas obligatorias");

        await prisma.affiliate.create({
          data: {
            documento,
            nombres,
            apellidos,
            telefono: row.telefono ?? null,
            circuitId,
            estadoActualId: pendiente?.id,
            address: {
              create: {
                calle,
                barrio: row.barrio ?? null,
                ciudad: row.ciudad ?? null,
                referencia: row.referencia ?? null,
              },
            },
          },
        });
        exitosos++;
      } catch (err) {
        errores.push({ fila: i + 2, error: err instanceof Error ? err.message : "Error" });
      }
    }

    const job = await prisma.importJob.create({
      data: {
        usuarioId: req.user!.sub,
        nombreArchivo: req.file.originalname,
        estado: "COMPLETADA",
        totalFilas: records.length,
        exitosos,
        errores: errores.length ? errores : undefined,
        finalizadaEn: new Date(),
      },
    });

    await writeAudit({
      actorId: req.user!.sub,
      entidad: "ImportJob",
      entidadId: job.id,
      accion: "IMPORT_PADRON",
      metadata: { exitosos, total: records.length },
    });

    res.json({ jobId: job.id, totalFilas: records.length, exitosos, errores });
  } catch (e) {
    next(e);
  }
});
