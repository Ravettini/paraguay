import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

type Inc = {
  id: string;
  titulo: string;
  tipo: string;
  estado: string;
  createdAt: string;
};

export function IncidenciasPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["incidents"],
    queryFn: () => apiJson<{ items: Inc[] }>("/api/incidents"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando incidencias…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Incidencias operativas</h1>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Título</th>
              <th className="px-6 py-3">Tipo</th>
              <th className="px-6 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((r, i) => (
              <tr key={r.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4 font-semibold text-primary">{r.titulo}</td>
                <td className="px-6 py-4 text-xs">{r.tipo}</td>
                <td className="px-6 py-4 text-xs">{r.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
