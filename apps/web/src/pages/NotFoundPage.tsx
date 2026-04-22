import { Link } from "react-router-dom";

export function NotFoundPage(): React.ReactElement {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center">
      <h1 className="text-2xl font-bold text-primary">Página no encontrada</h1>
      <Link className="mt-8 text-sm font-bold uppercase tracking-widest text-primary underline" to="/dashboard">
        Ir al inicio
      </Link>
    </div>
  );
}
