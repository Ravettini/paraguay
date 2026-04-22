import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiJson } from "@/lib/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "@/lib/auth";

type GeneralDash = {
  kpis: {
    referentesActivos: number;
    afiliadosTotal: number;
    afiliadosAsignados: number;
    afiliadosVisitados: number;
    tasaContacto: number;
    avanceVisitas: number;
  };
  rankingReferentes: { id: string; nombres: string; apellidos: string; gestiones: number }[];
};

export function DashboardPage(): React.ReactElement {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "general"],
    queryFn: () => apiJson<GeneralDash>("/api/dashboard/general"),
  });

  const chartData =
    data?.rankingReferentes.slice(0, 6).map((r, i) => ({
      nombre: `${r.nombres[0]}. ${r.apellidos.split(" ")[0] ?? ""}`,
      gestiones: r.gestiones,
      idx: `R${i + 1}`,
    })) ?? [];

  if (user?.role === "REFERENTE") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Su resumen operativo</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-variant">
            Su rol se centra en el contacto con afiliados del padrón: el dashboard general está resumido aquí porque
            las acciones cotidianas (visitas, llamadas, notas) se cargan en la bandeja operativa. Allí verá a quién
            debe gestionar y podrá dejar constancia de cada interacción para la trazabilidad del archivo.
          </p>
        </div>
        <Link
          to="/operativo"
          className="inline-flex items-center gap-2 bg-primary px-4 py-3 text-sm font-bold uppercase tracking-widest text-white"
        >
          Ir a bandeja operativa
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <p className="text-sm text-on-surface-variant">Cargando métricas…</p>;
  }
  if (error) {
    return <p className="text-sm text-secondary">No se pudieron cargar los datos.</p>;
  }

  const k = data!.kpis;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-primary">Resumen operativo</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-on-surface-variant">
          Vista general de la gestión territorial según su alcance (territorios que puede ver). Los números combinan
          el padrón de afiliados, las asignaciones vigentes a referentes y la actividad reciente (gestiones de los
          últimos días en el gráfico y la tasa de contacto). Use el menú lateral para el detalle por módulo
          (territorios, afiliados, planificación, etc.).
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3 border-l-4 border-secondary bg-secondary-fixed px-6 py-4 text-on-secondary-fixed shadow-sm">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined shrink-0">warning</span>
            <div className="space-y-1 text-sm">
              <p className="font-bold">Alerta operativa</p>
              <p className="font-medium leading-relaxed opacity-95">
                Las incidencias son situaciones que requieren seguimiento explícito (reclamos, conflictos, datos
                inconsistentes). Reviselas en el módulo para priorizar respuestas y dejar el caso cerrado o derivado.
              </p>
              <Link to="/incidencias" className="inline-block text-xs font-bold uppercase tracking-wider underline">
                Ir a incidencias
              </Link>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 bg-surface-container-highest px-6 py-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined shrink-0 text-primary">history</span>
            <div className="space-y-1 text-sm text-on-surface">
              <p className="font-bold text-primary">Pendientes y planificación</p>
              <p className="font-medium leading-relaxed text-on-surface-variant">
                Los seguimientos con fecha comprometida que ya vencieron deberían retomarse desde Planificación: ahí
                concentra compromisos futuros y atrasados para no perder contactos con el padrón.
              </p>
              <Link
                to="/planificacion"
                className="inline-block text-xs font-bold uppercase tracking-wider text-primary underline"
              >
                Ir a planificación
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
        <Kpi
          title="Referentes activos"
          description="Usuarios con rol referente habilitados (no dados de baja)."
          value={k.referentesActivos}
          icon="groups"
        />
        <Kpi
          title="Afiliados totales"
          description="Personas en el padrón dentro de su alcance territorial."
          value={k.afiliadosTotal}
          icon="person_add"
        />
        <Kpi
          title="Afiliados asignados"
          description="Con asignación vigente hoy a un referente (circuito activo)."
          value={k.afiliadosAsignados}
          icon="person_add"
        />
        <Kpi
          title="Afiliados visitados"
          description="Al menos una visita registrada (hay fecha de última visita)."
          value={k.afiliadosVisitados}
          icon="location_on"
        />
        <Kpi
          title="Tasa de contacto"
          description="Sobre las gestiones del período (~últimos 30 días), % con contacto efectivo."
          value={`${k.tasaContacto}%`}
          icon="call"
          accent
        />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 bg-surface-container-lowest p-8 shadow-sm lg:col-span-2">
          <div>
            <h4 className="text-lg font-bold tracking-tight text-primary">Actividad por referente (período)</h4>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Cada punto es un referente; la altura indica cuántas gestiones (visitas o contactos registrados) acumuló
              en el período analizado (por defecto los últimos ~30 días). Sirve para ver quién concentra la carga
              operativa.
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceef0" />
                <XAxis dataKey="idx" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="gestiones" stroke="#002a84" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-4 bg-surface-container-lowest p-8 shadow-sm">
          <div>
            <h4 className="text-lg font-bold tracking-tight text-primary">Avance territorial</h4>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Porcentaje del padrón total que ya tiene al menos una visita. Es distinto de la tasa de contacto: aquí
              mide cobertura acumulada del padrón; la tasa mira solo las gestiones recientes y si hubo contacto.
            </p>
          </div>
          <div className="sovereign-gradient flex min-h-32 flex-col justify-between p-6 text-white shadow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-200">Avance visitas</p>
            <div>
              <p className="text-3xl font-extrabold">{k.avanceVisitas}%</p>
              <p className="text-[10px] text-blue-200">Sobre padrón total</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  title,
  description,
  value,
  icon,
  accent,
}: {
  title: string;
  description?: string;
  value: string | number;
  icon: string;
  accent?: boolean;
}): React.ReactElement {
  return (
    <div className="relative flex min-h-36 flex-col justify-between gap-3 overflow-hidden bg-surface-container-lowest p-6 shadow-sm">
      <div className="pointer-events-none absolute -bottom-4 -right-4 opacity-5">
        <span className="material-symbols-outlined text-[120px]">{icon}</span>
      </div>
      <div className="relative z-[1] pr-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{title}</p>
        {description ? (
          <p className="mt-1 text-[11px] leading-snug text-on-surface-variant">{description}</p>
        ) : null}
      </div>
      <p className={`relative z-[1] text-3xl font-extrabold ${accent ? "text-primary" : "text-primary"}`}>{value}</p>
    </div>
  );
}
