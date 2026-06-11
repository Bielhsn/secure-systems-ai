import { useEffect, useState } from "react";
import { api, Incident } from "../lib/api";

const statusStyle: Record<string, string> = {
  open: "bg-red-500/20 text-red-300",
  diagnosing: "bg-amber-500/20 text-amber-300",
  awaiting_approval: "bg-vivo-magenta/20 text-vivo-magenta",
  healing: "bg-blue-500/20 text-blue-300",
  resolved: "bg-emerald-500/20 text-emerald-300",
  closed: "bg-slate-500/20 text-slate-300",
};

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    api.incidents().then(setIncidents).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold">Incidentes</h2>
      <div className="mt-6 space-y-4">
        {incidents.length === 0 && (
          <p className="text-slate-400">Nenhum incidente registrado. 🎉</p>
        )}
        {incidents.map((incident) => (
          <div key={incident.id} className="rounded-xl bg-vivo-card p-5 shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold">#{incident.id} — {incident.title}</h3>
              <span className={`rounded-full px-3 py-1 text-xs ${statusStyle[incident.status] ?? ""}`}>
                {incident.status}
              </span>
            </div>
            {incident.root_cause && (
              <p className="mt-3 text-sm">
                <span className="text-vivo-purple-light font-semibold">Causa raiz (IA): </span>
                {incident.root_cause}
              </p>
            )}
            {incident.diagnosis && (
              <p className="mt-1 text-sm text-slate-300">{incident.diagnosis}</p>
            )}
            {incident.culprit_snippet && (
              <pre className="mt-3 overflow-auto rounded-lg bg-black/40 p-3 text-xs text-red-300">
                {incident.culprit_snippet}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
