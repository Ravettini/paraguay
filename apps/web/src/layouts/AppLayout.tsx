import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth, canCoordinate } from "@/lib/auth";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard", roles: ["ADMIN", "COORDINADOR", "REFERENTE"] },
  {
    to: "/dashboard/territorial",
    label: "Dashboard territorial",
    icon: "map",
    roles: ["ADMIN", "COORDINADOR"],
  },
  { to: "/territorios", label: "Territorios", icon: "map", roles: ["ADMIN", "COORDINADOR", "REFERENTE"] },
  { to: "/referentes", label: "Referentes", icon: "groups", roles: ["ADMIN", "COORDINADOR"] },
  { to: "/afiliados", label: "Padrón", icon: "contacts", roles: ["ADMIN", "COORDINADOR", "REFERENTE"] },
  { to: "/asignaciones", label: "Asignaciones", icon: "swap_horiz", roles: ["ADMIN", "COORDINADOR"] },
  { to: "/operativo", label: "Bandeja operativa", icon: "inbox", roles: ["ADMIN", "COORDINADOR", "REFERENTE"] },
  { to: "/planificacion", label: "Planificación", icon: "calendar_month", roles: ["ADMIN", "COORDINADOR", "REFERENTE"] },
  { to: "/reportes", label: "Reportes", icon: "analytics", roles: ["ADMIN", "COORDINADOR"] },
  { to: "/incidencias", label: "Incidencias", icon: "warning", roles: ["ADMIN", "COORDINADOR"] },
  { to: "/auditoria", label: "Auditoría", icon: "history", roles: ["ADMIN"] },
  { to: "/configuracion", label: "Gestión administrativa", icon: "settings", roles: ["ADMIN"] },
];

export function AppLayout(): React.ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-surface text-on-surface">
      <aside className="fixed left-0 top-0 z-40 flex h-full w-72 flex-col bg-[#f2f4f6]/90 p-6 backdrop-blur-md">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
            <span className="material-symbols-outlined text-primary text-[22px]">account_balance</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-primary">Archivo Soberano</h1>
            <p className="text-[0.65rem] uppercase tracking-[0.15em] text-slate-500">Gestión Territorial</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          {nav
            .filter((n) => user && n.roles.includes(user.role))
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 px-4 py-3 font-inter text-[0.875rem] uppercase tracking-wider transition-all",
                    isActive
                      ? "bg-white font-bold text-primary shadow-sm"
                      : "text-slate-600 hover:bg-white/50",
                  ].join(" ")
                }
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
        </nav>
        <div className="mt-auto border-t border-outline-variant/20 pt-6">
          <button
            type="button"
            className="flex w-full items-center gap-3 px-4 py-3 text-left font-inter text-[0.875rem] uppercase tracking-wider text-slate-600 hover:bg-white/50"
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="ml-72 min-h-screen flex-1">
        <header className="sticky top-0 z-30 flex w-full items-center justify-between border-b border-surface-container-high bg-[#f8f9fb] px-8 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              República del Paraguay
            </p>
            <h2 className="text-xl font-bold tracking-tighter text-primary">
              {user?.nombres} {user?.apellidos}
            </h2>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{user?.roleNombre}</p>
          </div>
          {canCoordinate(user!.role) && (
            <div className="flex items-center gap-2 rounded-sm bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-slate-700">
              <span className="material-symbols-outlined text-sm text-slate-500">calendar_today</span>
              {new Date().toLocaleDateString("es-PY", { month: "long", year: "numeric" })}
            </div>
          )}
        </header>
        <div className="p-8">
          <Outlet />
        </div>
        {canCoordinate(user!.role) && (
          <button
            type="button"
            className="sovereign-gradient fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-sm text-white shadow-cloud hover:scale-105"
            title="Nueva gestión de campo"
          >
            <span className="material-symbols-outlined text-[28px]">add</span>
          </button>
        )}
      </main>
    </div>
  );
}
