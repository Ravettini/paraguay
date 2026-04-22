import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

export function AsignacionesPage(): React.ReactElement {
  const { data: refData } = useQuery({
    queryKey: ["referentes"],
    queryFn: () => apiJson<{ items: { id: string; nombres: string; apellidos: string }[] }>("/api/referentes"),
  });
  const { data: zones } = useQuery({
    queryKey: ["zones"],
    queryFn: () => apiJson<{ items: { id: string; nombre: string }[] }>("/api/zones"),
  });

  const [zoneId, setZoneId] = useState("");
  const [referenteId, setReferenteId] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      apiJson("/api/assignments/by-zone", {
        method: "POST",
        body: JSON.stringify({ zoneId, referenteUserId: referenteId }),
      }),
  });

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-primary">Asignación masiva por zona</h1>
      <p className="text-sm text-on-surface-variant">
        Reasigna todos los afiliados de una zona al referente seleccionado. Las asignaciones previas quedan
        cerradas en el historial.
      </p>
      <div className="space-y-3 bg-surface-container-lowest p-6 shadow-sm">
        <label className="block text-xs font-bold uppercase text-on-surface-variant">Zona</label>
        <select
          className="w-full bg-surface px-3 py-2 text-sm"
          value={zoneId}
          onChange={(e) => setZoneId(e.target.value)}
        >
          <option value="">Seleccione…</option>
          {zones?.items.map((z) => (
            <option key={z.id} value={z.id}>
              {z.nombre}
            </option>
          ))}
        </select>
        <label className="block text-xs font-bold uppercase text-on-surface-variant">Referente</label>
        <select
          className="w-full bg-surface px-3 py-2 text-sm"
          value={referenteId}
          onChange={(e) => setReferenteId(e.target.value)}
        >
          <option value="">Seleccione…</option>
          {refData?.items.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nombres} {r.apellidos}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="w-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-white"
          disabled={!zoneId || !referenteId || mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          Ejecutar asignación
        </button>
        {mutation.isSuccess ? (
          <p className="text-sm text-green-700">Operación completada exitosamente.</p>
        ) : null}
        {mutation.isError ? <p className="text-sm text-secondary">No se pudo completar la operación.</p> : null}
      </div>
    </div>
  );
}
