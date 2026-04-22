import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

export function ReferenteDetailPage(): React.ReactElement {
  const { id } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["referente", id],
    queryFn: () => apiJson<unknown>(`/api/referentes/${id}`),
    enabled: !!id,
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-primary">Ficha de referente</h1>
      <pre className="overflow-auto bg-surface-container-lowest p-4 text-xs shadow-sm">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
