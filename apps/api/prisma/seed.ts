import "dotenv/config";
import { PrismaClient, RoleCode, IncidentType, IncidentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Demo1234!";

async function main(): Promise<void> {
  // TRUNCATE en una sola operación evita fallos de FK y problemas con deleteMany en Postgres/Supabase
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "AuditLog",
      "ImportJob",
      "Incident",
      "Interaction",
      "Assignment",
      "Address",
      "Affiliate",
      "Circuit",
      "Zone",
      "CoordinatorTerritory",
      "Territory",
      "Department",
      "ReferenteProfile",
      "User",
      "Role",
      "StatusCatalog"
    RESTART IDENTITY CASCADE;
  `);

  const roles = await prisma.$transaction([
    prisma.role.create({ data: { code: "ADMIN", nombre: "Administrador general" } }),
    prisma.role.create({ data: { code: "COORDINADOR", nombre: "Coordinador territorial" } }),
    prisma.role.create({ data: { code: "REFERENTE", nombre: "Referente territorial" } }),
  ]);
  const roleMap = Object.fromEntries(roles.map((r) => [r.code, r.id])) as Record<RoleCode, string>;

  const estados = [
    { codigo: "pendiente", etiqueta: "Pendiente", orden: 1 },
    { codigo: "visitado_sin_contacto", etiqueta: "Visitado sin contacto", orden: 2 },
    { codigo: "visitado_con_contacto", etiqueta: "Visitado con contacto", orden: 3 },
    { codigo: "ausente", etiqueta: "Ausente", orden: 4 },
    { codigo: "domicilio_no_encontrado", etiqueta: "Domicilio no encontrado", orden: 5 },
    { codigo: "dato_incorrecto", etiqueta: "Dato incorrecto", orden: 6 },
    { codigo: "interesado", etiqueta: "Interesado", orden: 7 },
    { codigo: "rechaza_contacto", etiqueta: "Rechaza contacto", orden: 8 },
    { codigo: "requiere_seguimiento", etiqueta: "Requiere seguimiento", orden: 9 },
    { codigo: "resuelto", etiqueta: "Resuelto", orden: 10 },
  ];
  for (const e of estados) {
    await prisma.statusCatalog.create({ data: e });
  }
  const statusByCode = Object.fromEntries(
    (await prisma.statusCatalog.findMany()).map((s) => [s.codigo, s.id])
  ) as Record<string, string>;

  const hash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const dept = await prisma.department.create({
    data: { codigo: "ASU", nombre: "Asunción y Central" },
  });
  const dept2 = await prisma.department.create({
    data: { codigo: "IT", nombre: "Itapúa" },
  });

  const t1 = await prisma.territory.create({
    data: { nombre: "Gran Asunción", codigo: "GA", departmentId: dept.id },
  });
  const t2 = await prisma.territory.create({
    data: { nombre: "Central Sur", codigo: "CS", departmentId: dept.id },
  });
  const t3 = await prisma.territory.create({
    data: { nombre: "Encarnación Operativa", codigo: "ENC", departmentId: dept2.id },
  });

  const z1 = await prisma.zone.create({
    data: { nombre: "Lambaré - Centro", codigo: "LAM-C", territoryId: t1.id },
  });
  const z2 = await prisma.zone.create({
    data: { nombre: "Fernando de la Mora Norte", codigo: "FDM-N", territoryId: t1.id },
  });
  const z3 = await prisma.zone.create({
    data: { nombre: "Capiatá Rural", codigo: "CAP-R", territoryId: t2.id },
  });
  const z4 = await prisma.zone.create({
    data: { nombre: "Centro Encarnación", codigo: "ENC-C", territoryId: t3.id },
  });

  const circuits = await prisma.$transaction([
    prisma.circuit.create({ data: { nombre: "Circuito Lambaré 1", codigo: "L1", zoneId: z1.id } }),
    prisma.circuit.create({ data: { nombre: "Circuito Lambaré 2", codigo: "L2", zoneId: z1.id } }),
    prisma.circuit.create({ data: { nombre: "Circuito FDM A", codigo: "FA", zoneId: z2.id } }),
    prisma.circuit.create({ data: { nombre: "Circuito Capiatá 3", codigo: "C3", zoneId: z3.id } }),
    prisma.circuit.create({ data: { nombre: "Circuito Encarnación 1", codigo: "E1", zoneId: z4.id } }),
  ]);

  const admin = await prisma.user.create({
    data: {
      documento: "1234567",
      nombres: "Roberto",
      apellidos: "Argüello",
      email: "admin@archivo.py",
      passwordHash: hash,
      roleId: roleMap.ADMIN,
    },
  });

  const coord1 = await prisma.user.create({
    data: {
      documento: "2345678",
      nombres: "María",
      apellidos: "González",
      email: "coord1@archivo.py",
      passwordHash: hash,
      roleId: roleMap.COORDINADOR,
    },
  });
  const coord2 = await prisma.user.create({
    data: {
      documento: "3456789",
      nombres: "Luis",
      apellidos: "Benítez",
      email: "coord2@archivo.py",
      passwordHash: hash,
      roleId: roleMap.COORDINADOR,
    },
  });

  await prisma.coordinatorTerritory.createMany({
    data: [
      { userId: coord1.id, territoryId: t1.id },
      { userId: coord1.id, territoryId: t2.id },
      { userId: coord2.id, territoryId: t3.id },
    ],
  });

  const nombres = [
    "Juan",
    "Ana",
    "Carlos",
    "Lucía",
    "Pedro",
    "Rosa",
    "Diego",
    "Laura",
    "Miguel",
    "Silvia",
  ];
  const apellidos = [
    "Acosta",
    "Benítez",
    "Cardozo",
    "Duarte",
    "Escobar",
    "Franco",
    "Giménez",
    "Herrera",
    "Insfrán",
    "Jara",
  ];

  const referentes: { id: string }[] = [];
  for (let i = 0; i < 12; i++) {
    const doc = `${4000000 + i}`;
    const u = await prisma.user.create({
      data: {
        documento: doc,
        nombres: nombres[i % nombres.length],
        apellidos: `${apellidos[i % apellidos.length]} Referente`,
        passwordHash: hash,
        roleId: roleMap.REFERENTE,
        referenteProfile: {
          create: { codigoInterno: `REF-${doc}`, maxCargaSugerida: 80, activoEnCampo: true },
        },
      },
    });
    referentes.push({ id: u.id });
  }

  const calles = [
    "Av. Eusebio Ayala",
    "Calle Palma",
    "Av. República Argentina",
    "Calle Chile",
    "Ruta Mcal. Estigarribia",
    "Av. Monday",
    "Calle Primero de Marzo",
  ];
  const barrios = ["Centro", "San Roque", "Ñu Guazú", "Santa Rosa", "Villa Universitaria"];

  const affiliates: { id: string; circuitId: string }[] = [];
  for (let i = 0; i < 220; i++) {
    const c = circuits[i % circuits.length];
    const doc = `${5000000 + i}`;
    const aff = await prisma.affiliate.create({
      data: {
        documento: doc,
        nombres: nombres[i % nombres.length],
        apellidos: apellidos[i % apellidos.length],
        telefono: `09${(1000000 + i).toString().slice(0, 6)}`,
        circuitId: c.id,
        estadoActualId: statusByCode.pendiente,
        address: {
          create: {
            calle: `${calles[i % calles.length]} ${100 + (i % 900)}`,
            barrio: barrios[i % barrios.length],
            ciudad: i % 3 === 0 ? "Asunción" : i % 3 === 1 ? "Lambaré" : "Encarnación",
            referencia: "Frente a plaza o edificio institucional",
          },
        },
      },
    });
    affiliates.push({ id: aff.id, circuitId: c.id });
  }

  for (let i = 0; i < affiliates.length; i++) {
    const ref = referentes[i % referentes.length];
    await prisma.assignment.create({
      data: {
        affiliateId: affiliates[i].id,
        referenteUserId: ref.id,
        creadoPorId: coord1.id,
      },
    });
  }

  const codigosResultado = [
    "visitado_con_contacto",
    "ausente",
    "pendiente",
    "interesado",
    "rechaza_contacto",
    "requiere_seguimiento",
  ];
  for (let i = 0; i < 120; i++) {
    const aff = affiliates[i + 10];
    const refUser = referentes[i % referentes.length];
    const resCod = codigosResultado[i % codigosResultado.length];
    const fecha = new Date(Date.now() - (i % 20) * 86400000);
    const circuit = await prisma.circuit.findFirst({
      where: { id: aff.circuitId },
      include: { zone: true },
    });
    if (!circuit) continue;
    await prisma.interaction.create({
      data: {
        affiliateId: aff.id,
        registradoPorId: refUser.id,
        territoryId: circuit.zone.territoryId,
        visitado: true,
        contactado: resCod !== "ausente",
        ocurridoEn: fecha,
        resultadoId: statusByCode[resCod],
        observaciones: "Gestión de campo registrada en visita domiciliaria.",
        proximoPaso: i % 5 === 0 ? "Revisar en 7 días" : null,
        seguimientoRequerido: resCod === "requiere_seguimiento",
      },
    });
    await prisma.affiliate.update({
      where: { id: aff.id },
      data: {
        estadoActualId: statusByCode[resCod],
        ultimaInteraccionEn: fecha,
        ultimaVisitaEn: fecha,
      },
    });
  }

  await prisma.incident.createMany({
    data: [
      {
        tipo: IncidentType.CIRCUITO_SIN_COBERTURA,
        estado: IncidentStatus.ABIERTA,
        titulo: "Circuito sin cobertura detectada",
        descripcion: "Revisión automática: circuito con baja asignación.",
        circuitId: circuits[3].id,
      },
      {
        tipo: IncidentType.SEGUIMIENTO_VENCIDO,
        estado: IncidentStatus.ABIERTA,
        titulo: "Seguimiento vencido",
        descripcion: "Afiliado con seguimiento pendiente mayor a 15 días.",
        affiliateId: affiliates[5].id,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        entidad: "User",
        entidadId: admin.id,
        accion: "SEED",
        metadata: { nota: "Datos demostrativos Paraguay" },
      },
      {
        actorId: coord1.id,
        entidad: "Territory",
        entidadId: t1.id,
        accion: "VIEW",
      },
    ],
  });

  // eslint-disable-next-line no-console
  console.log("Seed completado. Usuario admin documento:", admin.documento, "clave:", DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
