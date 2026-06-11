import { useEffect, useState } from "react";
import StatusPill from "../components/StatusPill";
import { CheckIcon, SparkIcon } from "../components/icons";
import { api, Incident } from "../lib/api";

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    const load = () => api.incidents().then(setIncidents).catch(() => {});
    load();
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight">Incidentes</h2>
      <p className="mt-1 text-sm text-slate-400">
        Falhas detectadas automaticamente, com diagnóstico de causa raiz por IA
      </p>

      <div className="mt-7 space-y-4">
        {incidents.length === 0 && (
          <div className="card flex flex-col items-center gap-3 p-12 text-center">
            <div className="rounded-2xl bg-emerald-500/10 p-4 text-emerald-400">
              <CheckIcon className="h-8 w-8" />
            </div>
            <p className="font-semibold text-slate-200">Nenhum incidente registrado</p>
            <p className="max-w-sm text-sm text-slate-500">
              Quando um script instrumentado falhar, o incidente aparece aqui com o diagnóstico
              completo em segundos.
            </p>
          </div>
        )}

        {incidents.map((incident) => (
          <article key={incident.id} className="card card-hover overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-500">#{incident.id}</span>
                <h3 className="font-semibold">{incident.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  {new Date(incident.created_at).toLocaleString("pt-BR")}
                </span>
                <StatusPill status={incident.status} />
              </div>
            </div>

            <div className="space-y-4 px-6 py-5">
              {incident.root_cause && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-vivo-purple/25 p-1.5 text-vivo-purple-light">
                    <SparkIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-vivo-purple-light">
                      Causa raiz identificada pela IA
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-100">{incident.root_cause}</p>
                    {incident.diagnosis && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                        {incident.diagnosis}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {incident.culprit_snippet && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Evidência nos logs
                  </p>
                  <pre className="overflow-auto rounded-xl border border-red-500/20 bg-black/50 p-4 font-mono text-xs leading-relaxed text-red-300">
                    {incident.culprit_snippet}
                  </pre>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
