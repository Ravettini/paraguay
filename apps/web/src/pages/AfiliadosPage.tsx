import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { apiJson } from "@/lib/api";

type AffiliateRow = {
  id: string;
  documento: string;
  nombres: string;
  apellidos: string;
  telefono?: string | null;
  estadoActual?: { etiqueta: string; codigo: string } | null;
  circuit: { nombre: string; zone: { nombre: string; territory: { nombre: string } } };
  assignments: { referente: { nombres: string; apellidos: string } }[];
};

export function AfiliadosPage(): React.ReactElement {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "";
  const page = Number(sp.get("page") ?? "1");

  const { data, isLoading } = useQuery({
    queryKey: ["affiliates", q, page],
    queryFn: () => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      params.set("page", String(page));
      params.set("pageSize", "25");
      return apiJson<{
        items: AffiliateRow[];
        total: number;
        totalPages: number;
      }>(`/api/affiliates?${params.toString()}`);
    },
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando padrón…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-primary">Padrón de afiliados</h1>
        <form
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const v = String(fd.get("q") ?? "");
            setSp({ q: v, page: "1" });
          }}
        >
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </span>
          <input
            name="q"
            defaultValue={q}
            className="w-80 border-none bg-surface-container-low py-2 pl-10 pr-4 text-xs uppercase tracking-widest focus:ring-1 focus:ring-primary"
            placeholder="Buscar por nombre o documento"
          />
        </form>
      </div>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Documento</th>
              <th className="px-6 py-3">Nombre</th>
              <th className="px-6 py-3">Territorio / Circuito</th>
              <th className="px-6 py-3">Referente</th>
              <th className="px-6 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((a, i) => (
              <tr key={a.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4 font-mono text-xs">{a.documento}</td>
                <td className="px-6 py-4">
                  <Link className="font-semibold text-primary hover:underline" to={`/afiliados/${a.id}`}>
                    {a.nombres} {a.apellidos}
                  </Link>
                </td>
                <td className="px-6 py-4 text-xs text-on-surface-variant">
                  {a.circuit.zone.territory.nombre} · {a.circuit.nombre}
                </td>
                <td className="px-6 py-4 text-xs">
                  {a.assignments[0]
                    ? `${a.assignments[0].referente.nombres} ${a.assignments[0].referente.apellidos}`
                    : "—"}
                </td>
                <td className="px-6 py-4 text-xs">{a.estadoActual?.etiqueta ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-xs text-on-surface-variant">
        <span>
          Página {page} de {data?.totalPages ?? 1} — {data?.total ?? 0} registros
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="border border-outline-variant/30 px-3 py-1 uppercase tracking-widest disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setSp({ q, page: String(page - 1) })}
          >
            Anterior
          </button>
          <button
            type="button"
            className="border border-outline-variant/30 px-3 py-1 uppercase tracking-widest disabled:opacity-40"
            disabled={page >= (data?.totalPages ?? 1)}
            onClick={() => setSp({ q, page: String(page + 1) })}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
