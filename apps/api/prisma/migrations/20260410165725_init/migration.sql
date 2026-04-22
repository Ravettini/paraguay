-- CreateEnum
CREATE TYPE "RoleCode" AS ENUM ('ADMIN', 'COORDINADOR', 'REFERENTE');

-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('AFILIADO_SIN_ASIGNACION', 'CIRCUITO_SIN_COBERTURA', 'DIRECCION_INVALIDA', 'DIRECCION_INCOMPLETA', 'POSIBLE_DUPLICADO', 'SEGUIMIENTO_VENCIDO', 'INCONSISTENCIA_OPERATIVA');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('ABIERTA', 'EN_REVISION', 'RESUELTA');

-- CreateEnum
CREATE TYPE "ImportJobStatus" AS ENUM ('PENDIENTE', 'PROCESANDO', 'COMPLETADA', 'ERROR');

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "code" "RoleCode" NOT NULL,
    "nombre" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenteProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "codigoInterno" TEXT,
    "notas" TEXT,
    "maxCargaSugerida" INTEGER NOT NULL DEFAULT 80,
    "activoEnCampo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferenteProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Territory" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "departmentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Territory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoordinatorTerritory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "territoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CoordinatorTerritory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Zone" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "territoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Circuit" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Circuit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StatusCatalog" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "etiqueta" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "esFinal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StatusCatalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Affiliate" (
    "id" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "telefono" TEXT,
    "circuitId" TEXT NOT NULL,
    "estadoActualId" TEXT,
    "ultimaInteraccionEn" TIMESTAMP(3),
    "ultimaVisitaEn" TIMESTAMP(3),
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "prioridad" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Affiliate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Address" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "calle" TEXT NOT NULL,
    "barrio" TEXT,
    "ciudad" TEXT,
    "referencia" TEXT,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "referenteUserId" TEXT NOT NULL,
    "creadoPorId" TEXT,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validTo" TIMESTAMP(3),
    "nota" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Interaction" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "registradoPorId" TEXT NOT NULL,
    "territoryId" TEXT,
    "visitado" BOOLEAN NOT NULL,
    "contactado" BOOLEAN NOT NULL,
    "ocurridoEn" TIMESTAMP(3) NOT NULL,
    "resultadoId" TEXT NOT NULL,
    "observaciones" TEXT,
    "proximoPaso" TEXT,
    "seguimientoRequerido" BOOLEAN NOT NULL DEFAULT false,
    "fechaSeguimiento" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Interaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "tipo" "IncidentType" NOT NULL,
    "estado" "IncidentStatus" NOT NULL DEFAULT 'ABIERTA',
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "affiliateId" TEXT,
    "circuitId" TEXT,
    "zonaId" TEXT,
    "responsableId" TEXT,
    "resueltaEn" TIMESTAMP(3),
    "observacionCierre" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT,
    "accion" TEXT NOT NULL,
    "cambios" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportJob" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "estado" "ImportJobStatus" NOT NULL DEFAULT 'PENDIENTE',
    "totalFilas" INTEGER NOT NULL DEFAULT 0,
    "exitosos" INTEGER NOT NULL DEFAULT 0,
    "errores" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalizadaEn" TIMESTAMP(3),

    CONSTRAINT "ImportJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Role_code_key" ON "Role"("code");

-- CreateIndex
CREATE UNIQUE INDEX "User_documento_key" ON "User"("documento");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_documento_idx" ON "User"("documento");

-- CreateIndex
CREATE INDEX "User_roleId_idx" ON "User"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenteProfile_userId_key" ON "ReferenteProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenteProfile_codigoInterno_key" ON "ReferenteProfile"("codigoInterno");

-- CreateIndex
CREATE UNIQUE INDEX "Department_codigo_key" ON "Department"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Territory_codigo_key" ON "Territory"("codigo");

-- CreateIndex
CREATE INDEX "Territory_departmentId_idx" ON "Territory"("departmentId");

-- CreateIndex
CREATE INDEX "CoordinatorTerritory_territoryId_idx" ON "CoordinatorTerritory"("territoryId");

-- CreateIndex
CREATE UNIQUE INDEX "CoordinatorTerritory_userId_territoryId_key" ON "CoordinatorTerritory"("userId", "territoryId");

-- CreateIndex
CREATE INDEX "Zone_territoryId_idx" ON "Zone"("territoryId");

-- CreateIndex
CREATE UNIQUE INDEX "Zone_territoryId_codigo_key" ON "Zone"("territoryId", "codigo");

-- CreateIndex
CREATE INDEX "Circuit_zoneId_idx" ON "Circuit"("zoneId");

-- CreateIndex
CREATE UNIQUE INDEX "Circuit_zoneId_codigo_key" ON "Circuit"("zoneId", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "StatusCatalog_codigo_key" ON "StatusCatalog"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Affiliate_documento_key" ON "Affiliate"("documento");

-- CreateIndex
CREATE INDEX "Affiliate_documento_idx" ON "Affiliate"("documento");

-- CreateIndex
CREATE INDEX "Affiliate_nombres_apellidos_idx" ON "Affiliate"("nombres", "apellidos");

-- CreateIndex
CREATE INDEX "Affiliate_circuitId_idx" ON "Affiliate"("circuitId");

-- CreateIndex
CREATE INDEX "Affiliate_estadoActualId_idx" ON "Affiliate"("estadoActualId");

-- CreateIndex
CREATE UNIQUE INDEX "Address_affiliateId_key" ON "Address"("affiliateId");

-- CreateIndex
CREATE INDEX "Assignment_affiliateId_validTo_idx" ON "Assignment"("affiliateId", "validTo");

-- CreateIndex
CREATE INDEX "Assignment_referenteUserId_validTo_idx" ON "Assignment"("referenteUserId", "validTo");

-- CreateIndex
CREATE INDEX "Interaction_affiliateId_ocurridoEn_idx" ON "Interaction"("affiliateId", "ocurridoEn");

-- CreateIndex
CREATE INDEX "Interaction_registradoPorId_idx" ON "Interaction"("registradoPorId");

-- CreateIndex
CREATE INDEX "Interaction_ocurridoEn_idx" ON "Interaction"("ocurridoEn");

-- CreateIndex
CREATE INDEX "Incident_estado_tipo_idx" ON "Incident"("estado", "tipo");

-- CreateIndex
CREATE INDEX "Incident_affiliateId_idx" ON "Incident"("affiliateId");

-- CreateIndex
CREATE INDEX "AuditLog_entidad_entidadId_idx" ON "AuditLog"("entidad", "entidadId");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_idx" ON "AuditLog"("actorId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferenteProfile" ADD CONSTRAINT "ReferenteProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Territory" ADD CONSTRAINT "Territory_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoordinatorTerritory" ADD CONSTRAINT "CoordinatorTerritory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoordinatorTerritory" ADD CONSTRAINT "CoordinatorTerritory_territoryId_fkey" FOREIGN KEY ("territoryId") REFERENCES "Territory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Zone" ADD CONSTRAINT "Zone_territoryId_fkey" FOREIGN KEY ("territoryId") REFERENCES "Territory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Circuit" ADD CONSTRAINT "Circuit_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Affiliate" ADD CONSTRAINT "Affiliate_circuitId_fkey" FOREIGN KEY ("circuitId") REFERENCES "Circuit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Affiliate" ADD CONSTRAINT "Affiliate_estadoActualId_fkey" FOREIGN KEY ("estadoActualId") REFERENCES "StatusCatalog"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_referenteUserId_fkey" FOREIGN KEY ("referenteUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interaction" ADD CONSTRAINT "Interaction_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interaction" ADD CONSTRAINT "Interaction_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interaction" ADD CONSTRAINT "Interaction_territoryId_fkey" FOREIGN KEY ("territoryId") REFERENCES "Territory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interaction" ADD CONSTRAINT "Interaction_resultadoId_fkey" FOREIGN KEY ("resultadoId") REFERENCES "StatusCatalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_circuitId_fkey" FOREIGN KEY ("circuitId") REFERENCES "Circuit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_zonaId_fkey" FOREIGN KEY ("zonaId") REFERENCES "Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportJob" ADD CONSTRAINT "ImportJob_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
