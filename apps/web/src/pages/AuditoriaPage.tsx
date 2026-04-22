import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function AuditoriaPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["audit"],
    queryFn: () =>
      apiJson<{
        items: { id: string; accion: string; entidad: string; createdAt: string; actor: { nombres: string } | null }[];
      }>("/api/audit-logs?pageSize=50&page=1"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando auditoría…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Auditoría del sistema</h1>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Fecha</th>
              <th className="px-6 py-3">Actor</th>
              <th className="px-6 py-3">Entidad</th>
              <th className="px-6 py-3">Acción</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((r, i) => (
              <tr key={r.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4 text-xs">
                  {format(new Date(r.createdAt), "dd/MM/yyyy HH:mm", { locale: es })}
                </td>
                <td className="px-6 py-4 text-xs">{r.actor?.nombres ?? "Sistema"}</td>
                <td className="px-6 py-4 text-xs">{r.entidad}</td>
                <td className="px-6 py-4 text-xs font-semibold">{r.accion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
