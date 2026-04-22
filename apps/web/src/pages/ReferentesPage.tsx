import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiJson } from "@/lib/api";

type R = {
  id: string;
  documento: string;
  nombres: string;
  apellidos: string;
  cargaActiva: number;
};

export function ReferentesPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["referentes"],
    queryFn: () => apiJson<{ items: R[] }>("/api/referentes"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando referentes…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Referentes territoriales</h1>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Nombre</th>
              <th className="px-6 py-3">Documento</th>
              <th className="px-6 py-3">Carga activa</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((r, i) => (
              <tr key={r.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4">
                  <Link className="font-semibold text-primary hover:underline" to={`/referentes/${r.id}`}>
                    {r.nombres} {r.apellidos}
                  </Link>
                </td>
                <td className="px-6 py-4">{r.documento}</td>
                <td className="px-6 py-4">{r.cargaActiva}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
