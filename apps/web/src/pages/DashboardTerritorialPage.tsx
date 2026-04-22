import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

type Row = {
  territorio: { id: string; nombre: string; codigo: string };
  afiliados: number;
  visitados: number;
  cobertura: number;
};

export function DashboardTerritorialPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "territorial"],
    queryFn: () => apiJson<{ items: Row[] }>("/api/dashboard/territorial"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-primary">Dashboard territorial</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-on-surface-variant">
          Desglose por territorio (nivel superior de la jerarquía: debajo están zonas y circuitos). Cada fila resume
          cuántos afiliados hay en ese territorio, cuántos ya tienen al menos una visita cargada y qué porcentaje del
          padrón territorial eso representa. Útil para comparar avance entre regiones y detectar cuellos de botella.
        </p>
      </div>
      <div className="rounded-sm border border-outline-variant/30 bg-surface-container-low p-4 text-xs leading-relaxed text-on-surface-variant">
        <p className="font-bold uppercase tracking-wider text-primary">Guía de columnas</p>
        <ul className="mt-2 list-inside list-disc space-y-1 marker:text-primary">
          <li>
            <span className="font-semibold text-on-surface">Territorio:</span> ámbito superior del padrón (debajo se
            desglosan zonas y circuitos).
          </li>
          <li>
            <span className="font-semibold text-on-surface">Afiliados:</span> cantidad de personas del padrón en ese
            territorio.
          </li>
          <li>
            <span className="font-semibold text-on-surface">Visitados:</span> afiliados con al menos una visita
            registrada (hay fecha de última visita).
          </li>
          <li>
            <span className="font-semibold text-on-surface">Cobertura:</span> porcentaje del padrón territorial ya
            visitado (visitados ÷ afiliados).
          </li>
        </ul>
      </div>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Territorio</th>
              <th className="px-6 py-3">Afiliados</th>
              <th className="px-6 py-3">Visitados</th>
              <th className="px-6 py-3">Cobertura</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((r, i) => (
              <tr key={r.territorio.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4 font-semibold text-primary">{r.territorio.nombre}</td>
                <td className="px-6 py-4">{r.afiliados}</td>
                <td className="px-6 py-4">{r.visitados}</td>
                <td className="px-6 py-4">{r.cobertura}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
