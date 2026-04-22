import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

export function PlanificacionPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["affiliates", "plan"],
    queryFn: () => apiJson<{ items: { id: string; nombres: string; apellidos: string }[] }>("/api/affiliates?pageSize=100"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Organizando ruta…</p>;

  const pendientes = data?.items.slice(0, 40) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Planificación del día</h1>
      <p className="text-sm text-on-surface-variant">
        Listado priorizado de gestiones pendientes. Marque resultados desde la ficha del afiliado.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {pendientes.map((a) => (
          <div key={a.id} className="bg-surface-container-lowest p-4 shadow-sm">
            <p className="font-semibold text-primary">
              {a.nombres} {a.apellidos}
            </p>
            <p className="text-xs text-on-surface-variant">ID interno: {a.id.slice(0, 8)}…</p>
          </div>
        ))}
      </div>
    </div>
  );
}
