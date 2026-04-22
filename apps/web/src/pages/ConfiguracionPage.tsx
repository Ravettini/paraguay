import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api";

export function ConfiguracionPage(): React.ReactElement {
  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () =>
      apiJson<{
        items: { id: string; nombres: string; apellidos: string; activo: boolean; role: { nombre: string } }[];
      }>("/api/users"),
  });

  if (isLoading) return <p className="text-sm text-on-surface-variant">Cargando usuarios…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Gestión administrativa</h1>
      <p className="text-sm text-on-surface-variant">Usuarios institucionales y roles.</p>
      <div className="overflow-hidden bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            <tr>
              <th className="px-6 py-3">Nombre</th>
              <th className="px-6 py-3">Rol</th>
              <th className="px-6 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((u, i) => (
              <tr key={u.id} className={i % 2 === 0 ? "bg-white" : "bg-surface-container-low"}>
                <td className="px-6 py-4">
                  {u.nombres} {u.apellidos}
                </td>
                <td className="px-6 py-4 text-xs">{u.role.nombre}</td>
                <td className="px-6 py-4 text-xs">{u.activo ? "Activo" : "Inactivo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
