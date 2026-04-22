import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiJson } from "@/lib/api";

type T = {
  id: string;
  nombre: string;
  codigo: string;
  metricas?: { afiliados: number; referentes: number };
};

export function TerritoriesPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["territories"],
    queryFn: () => apiJson<{ items: T[] }>("/api/territories"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando territorios…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-primary">Territorios</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {data?.items.map((t) => (
          <Link
            key={t.id}
            to={`/territorios/${t.id}`}
            className="block bg-surface-container-lowest p-6 shadow-sm transition hover:shadow-cloud"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{t.codigo}</p>
            <h2 className="mt-2 text-xl font-bold text-primary">{t.nombre}</h2>
            <div className="mt-4 flex gap-6 text-sm text-on-surface-variant">
              <span>Afiliados: {t.metricas?.afiliados ?? "—"}</span>
              <span>Referentes activos: {t.metricas?.referentes ?? "—"}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
