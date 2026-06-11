import { useEffect, useState } from "react";
import { api, HealingAction } from "../lib/api";

export default function Healing() {
  const [actions, setActions] = useState<HealingAction[]>([]);
  const [message, setMessage] = useState("");

  const load = () => {
    api.pendingActions().then(setActions).catch(() => {});
  };
  useEffect(load, []);

  const decide = async (id: number, approve: boolean) => {
    const operator = window.prompt("Seu nome (registro de auditoria):");
    if (!operator) return;
    try {
      const result = approve ? await api.approve(id, operator) : await api.reject(id, operator);
      setMessage(approve ? `Ação #${id} executada: ${result.result}` : `Ação #${id} rejeitada.`);
      load();
    } catch (e) {
      setMessage(String(e));
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold">Auto-Healing — aprovações pendentes</h2>
      <p className="mt-1 text-sm text-slate-400">
        Nenhuma correção é executada sem aprovação humana. Tudo fica auditado.
      </p>
      {message && (
        <p className="mt-4 rounded-lg bg-vivo-purple/30 p-3 text-sm">{message}</p>
      )}
      <div className="mt-6 space-y-4">
        {actions.length === 0 && <p className="text-slate-400">Nenhuma aprovação pendente.</p>}
        {actions.map((action) => (
          <div key={action.id} className="rounded-xl bg-vivo-card p-5 shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold">
                Ação #{action.id} · incidente #{action.incident_id} ·{" "}
                <span className="text-vivo-magenta">{action.action_type}</span>
              </h3>
            </div>
            <p className="mt-2 text-sm text-slate-300">{action.description}</p>
            {action.plan && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-black/40 p-3 text-xs text-slate-300">
                {action.plan}
              </pre>
            )}
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => decide(action.id, true)}
                className="rounded-lg bg-vivo-purple px-4 py-2 text-sm font-semibold hover:bg-vivo-purple-light"
              >
                Aprovar e executar
              </button>
              <button
                onClick={() => decide(action.id, false)}
                className="rounded-lg border border-slate-500 px-4 py-2 text-sm hover:bg-slate-700"
              >
                Rejeitar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
