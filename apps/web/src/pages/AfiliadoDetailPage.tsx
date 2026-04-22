import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiJson } from "@/lib/api";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const interactionSchema = z.object({
  visitado: z.boolean(),
  contactado: z.boolean(),
  resultadoCodigo: z.string().min(1),
  observaciones: z.string().optional(),
  proximoPaso: z.string().optional(),
  seguimientoRequerido: z.boolean().optional(),
});

type InteractionForm = z.infer<typeof interactionSchema>;

export function AfiliadoDetailPage(): React.ReactElement {
  const { id } = useParams();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["affiliate", id],
    queryFn: () => apiJson<Record<string, unknown>>(`/api/affiliates/${id}`),
    enabled: !!id,
  });

  const { data: estados } = useQuery({
    queryKey: ["catalog", "estados"],
    queryFn: () => apiJson<{ items: { id: string; codigo: string; etiqueta: string }[] }>("/api/catalog/estados"),
  });

  const form = useForm<InteractionForm>({
    resolver: zodResolver(interactionSchema),
    defaultValues: {
      visitado: true,
      contactado: true,
      resultadoCodigo: "visitado_con_contacto",
      seguimientoRequerido: false,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: InteractionForm) =>
      apiJson("/api/interactions", {
        method: "POST",
        body: JSON.stringify({
          affiliateId: id,
          ocurridoEn: new Date().toISOString(),
          ...values,
        }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["affiliate", id] });
    },
  });

  if (isLoading || !data) return <p className="text-sm text-on-surface-variant">Cargando ficha…</p>;

  const interactions = (data.interactions as Record<string, unknown>[] | undefined) ?? [];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-2xl font-bold text-primary">
          {(data.nombres as string) ?? ""} {(data.apellidos as string) ?? ""}
        </h1>
        <p className="text-sm text-on-surface-variant">
          Documento: <span className="font-mono">{String(data.documento)}</span>
        </p>
        <div className="bg-surface-container-lowest p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Línea de tiempo</h2>
          <ul className="mt-4 space-y-4">
            {interactions.map((it) => (
              <li key={String(it.id)} className="border-l-2 border-primary-container pl-4">
                <p className="text-xs text-slate-500">
                  {format(new Date(String(it.ocurridoEn)), "dd/MM/yyyy HH:mm", { locale: es })}
                </p>
                <p className="text-sm font-semibold">
                  {(it.resultado as { etiqueta?: string })?.etiqueta ?? "Evento"}
                </p>
                {it.observaciones ? <p className="text-sm text-on-surface-variant">{String(it.observaciones)}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-surface-container-lowest p-6 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Registrar visita / contacto</h2>
        <form
          className="mt-4 space-y-3"
          onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
        >
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.watch("visitado")}
              onChange={(e) => form.setValue("visitado", e.target.checked)}
            />{" "}
            Visitado
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.watch("contactado")}
              onChange={(e) => form.setValue("contactado", e.target.checked)}
            />{" "}
            Contactado
          </label>
          <label className="block text-xs font-bold uppercase text-on-surface-variant">Resultado</label>
          <select className="w-full bg-surface px-3 py-2 text-sm" {...form.register("resultadoCodigo")}>
            {estados?.items.map((s) => (
              <option key={s.id} value={s.codigo}>
                {s.etiqueta}
              </option>
            ))}
          </select>
          <textarea
            className="w-full bg-surface px-3 py-2 text-sm"
            placeholder="Observaciones"
            rows={3}
            {...form.register("observaciones")}
          />
          <textarea
            className="w-full bg-surface px-3 py-2 text-sm"
            placeholder="Próximo paso"
            rows={2}
            {...form.register("proximoPaso")}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.watch("seguimientoRequerido")}
              onChange={(e) => form.setValue("seguimientoRequerido", e.target.checked)}
            />{" "}
            Seguimiento requerido
          </label>
          <button
            type="submit"
            className="w-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-white"
            disabled={mutation.isPending}
          >
            Guardar registro
          </button>
        </form>
      </div>
    </div>
  );
}
