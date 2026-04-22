import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/auth";
import { LoginPage } from "./pages/LoginPage";
import { AppLayout } from "./layouts/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { DashboardTerritorialPage } from "./pages/DashboardTerritorialPage";
import { TerritoriesPage } from "./pages/TerritoriesPage";
import { TerritoryDetailPage } from "./pages/TerritoryDetailPage";
import { ReferentesPage } from "./pages/ReferentesPage";
import { ReferenteDetailPage } from "./pages/ReferenteDetailPage";
import { AfiliadosPage } from "./pages/AfiliadosPage";
import { AfiliadoDetailPage } from "./pages/AfiliadoDetailPage";
import { AsignacionesPage } from "./pages/AsignacionesPage";
import { OperativoPage } from "./pages/OperativoPage";
import { PlanificacionPage } from "./pages/PlanificacionPage";
import { ReportesPage } from "./pages/ReportesPage";
import { IncidenciasPage } from "./pages/IncidenciasPage";
import { AuditoriaPage } from "./pages/AuditoriaPage";
import { ConfiguracionPage } from "./pages/ConfiguracionPage";
import { ForbiddenPage } from "./pages/ForbiddenPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function Protected({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: Array<"ADMIN" | "COORDINADOR" | "REFERENTE">;
}): React.ReactElement {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface-variant text-sm uppercase tracking-widest">
        Cargando archivo soberano…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/sin-permiso" replace />;
  return <>{children}</>;
}

export default function App(): React.ReactElement {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/sin-permiso" element={<ForbiddenPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <DashboardPage />
            </Protected>
          }
        />
        <Route
          path="dashboard/territorial"
          element={
            <Protected roles={["ADMIN", "COORDINADOR"]}>
              <DashboardTerritorialPage />
            </Protected>
          }
        />
        <Route
          path="territorios"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <TerritoriesPage />
            </Protected>
          }
        />
        <Route
          path="territorios/:id"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <TerritoryDetailPage />
            </Protected>
          }
        />
        <Route
          path="referentes"
          element={
            <Protected roles={["ADMIN", "COORDINADOR"]}>
              <ReferentesPage />
            </Protected>
          }
        />
        <Route
          path="referentes/:id"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <ReferenteDetailPage />
            </Protected>
          }
        />
        <Route
          path="afiliados"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <AfiliadosPage />
            </Protected>
          }
        />
        <Route
          path="afiliados/:id"
          element={
            <Protected roles={["ADMIN", "COORDINADOR", "REFERENTE"]}>
              <AfiliadoDetailPage />
            </Protected>
          }
        />
        <Route
          path="asignaciones"
          element={
            <Protected roles={["ADMIN", "COORDINADOR"]}>
              <AsignacionesPage />
            </Protected>
          }
        />
        <Route
          path="operativo"
          element={
            <Protected roles={["REFERENTE", "ADMIN", "COORDINADOR"]}>
              <OperativoPage />
            </Protected>
          }
        />
        <Route
          path="planificacion"
          element={
            <Protected roles={["REFERENTE", "COORDINADOR", "ADMIN"]}>
              <PlanificacionPage />
            </Protected>
          }
        />
        <Route
          path="reportes"
          element={
            <Protected roles={["ADMIN", "COORDINADOR"]}>
              <ReportesPage />
            </Protected>
          }
        />
        <Route
          path="incidencias"
          element={
            <Protected roles={["ADMIN", "COORDINADOR"]}>
              <IncidenciasPage />
            </Protected>
          }
        />
        <Route
          path="auditoria"
          element={
            <Protected roles={["ADMIN"]}>
              <AuditoriaPage />
            </Protected>
          }
        />
        <Route
          path="configuracion"
          element={
            <Protected roles={["ADMIN"]}>
              <ConfiguracionPage />
            </Protected>
          }
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
