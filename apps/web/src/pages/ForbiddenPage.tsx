import { Link } from "react-router-dom";

export function ForbiddenPage(): React.ReactElement {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center">
      <h1 className="text-2xl font-bold text-primary">Acceso restringido</h1>
      <p className="mt-4 max-w-md text-sm text-on-surface-variant">
        No dispone de permisos para visualizar esta sección del Archivo Soberano.
      </p>
      <Link className="mt-8 text-sm font-bold uppercase tracking-widest text-primary underline" to="/dashboard">
        Volver al panel
      </Link>
    </div>
  );
}
