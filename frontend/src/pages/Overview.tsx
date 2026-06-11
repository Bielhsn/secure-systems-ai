import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  PulseIcon,
  SparkIcon,
  TerminalIcon,
} from "../components/icons";
import { api, DashboardSummary } from "../lib/api";

export default function Overview() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  useEffect(() => {
    const load = () =>
      api
        .summary()
        .then((data) => {
          setSummary(data);
          setError("");
          setUpdatedAt(new Date());
        })
        .catch((e) => setError(String(e)));
    load();
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  if (error)
    return (
      <div className="card border-red-500/30 p-6 text-sm text-red-300">
        <p className="font-semibold">Não foi possível falar com a API.</p>
        <p className="mt-1 text-red-300/70">
          Verifique se o backend está rodando em http://localhost:8000 — {error}
        </p>
      </div>
    );
  if (!summary) return <p className="text-slate-400">Carregando…</p>;

  const healthy = summary.incidents_open === 0 && summary.failures_24h === 0;

  return (
    <div>
      <header className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Saúde da operação</h2>
          <p className="mt-1 text-sm text-slate-400">
            Janela de 24 horas · atualização automática a cada 15s
            {updatedAt && (
              <span className="text-slate-500"> · às {updatedAt.toLocaleTimeString("pt-BR")}</span>
            )}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ring-1 ${
            healthy
              ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
              : "bg-vivo-magenta/10 text-vivo-magenta ring-vivo-magenta/30"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full animate-pulse-dot ${healthy ? "bg-emerald-400" : "bg-vivo-magenta"}`}
          />
          {healthy ? "Operação saudável" : "Atenção necessária"}
        </span>
      </header>

      <div className="mt-7 grid grid-cols-2 gap-4 xl:grid-cols-3">
        <StatCard
          label="Scripts monitorados"
          value={summary.scripts_total}
          icon={<TerminalIcon />}
          hint="instrumentados com sentinel-wrap"
        />
        <StatCard
          label="Execuções (24h)"
          value={summary.executions_24h}
          icon={<PulseIcon />}
          hint="jobs reportados pelos agentes"
        />
        <StatCard
          label="Falhas (24h)"
          value={summary.failures_24h}
          icon={<AlertIcon />}
          accent={summary.failures_24h > 0 ? "red" : "green"}
          hint={summary.failures_24h > 0 ? "incidentes abertos automaticamente" : "nenhuma falha detectada"}
        />
        <StatCard
          label="Incidentes abertos"
          value={summary.incidents_open}
          icon={<SparkIcon />}
          accent={summary.incidents_open > 0 ? "magenta" : "green"}
          hint={summary.incidents_open > 0 ? "diagnóstico por IA em andamento" : "fila limpa"}
        />
        <StatCard
          label="MTTR"
          value={summary.mttr_minutes != null ? `${summary.mttr_minutes} min` : "—"}
          icon={<ClockIcon />}
          hint="tempo médio de recuperação"
        />
        <StatCard
          label="Disponibilidade"
          value={summary.availability_pct != null ? `${summary.availability_pct}%` : "—"}
          icon={<CheckIcon />}
          accent="green"
          hint="execuções com sucesso nas últimas 24h"
        />
      </div>

      <div className="card mt-6 flex items-center gap-4 p-5">
        <div className="rounded-xl bg-gradient-to-br from-vivo-purple to-vivo-magenta p-2.5 text-white shadow-glow-magenta">
          <SparkIcon />
        </div>
        <div className="text-sm leading-relaxed text-slate-300">
          <span className="font-semibold text-white">Como funciona:</span> cada falha detectada
          pelos agentes vira um incidente, a IA aponta a causa raiz e propõe a correção — que só
          executa depois da sua aprovação na aba <span className="text-vivo-magenta">Auto-Healing</span>.
        </div>
      </div>
    </div>
  );
}
