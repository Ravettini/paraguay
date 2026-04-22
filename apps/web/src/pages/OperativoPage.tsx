import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiJson } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type AffiliateRow = {
  id: string;
  nombres: string;
  apellidos: string;
  documento: string;
  estadoActual?: { etiqueta: string } | null;
};

export function OperativoPage(): React.ReactElement {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["operativo", "bandeja"],
    queryFn: () =>
      apiJson<{
        items: AffiliateRow[];
        total: number;
      }>("/api/affiliates?pageSize=50&page=1"),
  });

  const { data: dash } = useQuery({
    queryKey: ["dashboard", "referente"],
    queryFn: () =>
      apiJson<{ asignados: number; pendientes: number; visitados: number; avance: number }>(
        "/api/dashboard/referente"
      ),
    enabled: user?.role === "REFERENTE",
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando bandeja…</p>;

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden bg-surface-container-lowest p-8 shadow-cloud lg:col-span-7">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
              Progreso de relevamiento
            </span>
            <h3 className="display-md text-4xl font-extrabold tracking-tighter text-primary">
              {dash ? `${dash.visitados} de ${dash.asignados}` : "—"}
            </h3>
            <p className="mt-2 max-w-md text-sm text-on-surface-variant">
              Avance personal sobre afiliados asignados. Registre cada visita para mantener el archivo
              actualizado.
            </p>
          </div>
          <div className="mt-6 w-full">
            <div className="h-2 w-full overflow-hidden bg-surface-container-high">
              <div
                className="h-full sovereign-gradient"
                style={{ width: `${dash?.avance ?? 0}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] font-bold uppercase text-slate-400">
              <span>Objetivo: cobertura completa</span>
              <span className="text-primary">{dash?.avance ?? 0}%</span>
            </div>
          </div>
        </div>
      </div>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Afiliado</th>
              <th className="px-6 py-3">Documento</th>
              <th className="px-6 py-3">Estado</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {data?.items.map((a, i) => (
              <tr key={a.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4">
                  {a.nombres} {a.apellidos}
                </td>
                <td className="px-6 py-4 font-mono text-xs">{a.documento}</td>
                <td className="px-6 py-4 text-xs">{a.estadoActual?.etiqueta ?? "—"}</td>
                <td className="px-6 py-4 text-right">
                  <Link
                    className="text-xs font-bold uppercase tracking-widest text-primary underline"
                    to={`/afiliados/${a.id}`}
                  >
                    Gestionar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
