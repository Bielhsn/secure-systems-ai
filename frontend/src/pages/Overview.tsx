import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import { api, DashboardSummary } from "../lib/api";

export default function Overview() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => api.summary().then(setSummary).catch((e) => setError(String(e)));
    load();
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  if (error) return <p className="text-red-400">Erro ao carregar: {error}</p>;
  if (!summary) return <p className="text-slate-400">Carregando…</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold">Saúde da operação</h2>
      <p className="mt-1 text-sm text-slate-400">Últimas 24 horas · atualiza a cada 15s</p>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Scripts monitorados" value={summary.scripts_total} />
        <StatCard label="Execuções (24h)" value={summary.executions_24h} />
        <StatCard
          label="Falhas (24h)"
          value={summary.failures_24h}
          accent={summary.failures_24h > 0 ? "red" : "green"}
        />
        <StatCard
          label="Incidentes abertos"
          value={summary.incidents_open}
          accent={summary.incidents_open > 0 ? "magenta" : "green"}
        />
        <StatCard
          label="MTTR"
          value={summary.mttr_minutes != null ? `${summary.mttr_minutes} min` : "—"}
        />
        <StatCard
          label="Disponibilidade"
          value={summary.availability_pct != null ? `${summary.availability_pct}%` : "—"}
          accent="green"
        />
      </div>
    </div>
  );
}
