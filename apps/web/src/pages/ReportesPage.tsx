import { useState } from "react";

export function ReportesPage(): React.ReactElement {
  const [loading, setLoading] = useState(false);

  async function exportCsv(): Promise<void> {
    setLoading(true);
    try {
      const desde = new Date(Date.now() - 30 * 86400000).toISOString();
      const hasta = new Date().toISOString();
      const res = await fetch(
        `/api/reports/gestiones?${new URLSearchParams({ desde, hasta, formato: "csv" }).toString()}`,
        { credentials: "include" }
      );
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gestiones.csv";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Reportes</h1>
      <p className="text-sm text-on-surface-variant">
        Exportación de gestiones del último mes en formato CSV para análisis institucional.
      </p>
      <button
        type="button"
        disabled={loading}
        className="bg-primary px-6 py-3 text-sm font-bold uppercase tracking-widest text-white"
        onClick={() => void exportCsv()}
      >
        Descargar CSV
      </button>
    </div>
  );
}
