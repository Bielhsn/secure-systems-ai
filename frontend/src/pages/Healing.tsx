import { useEffect, useState } from "react";
import StatusPill from "../components/StatusPill";
import { HealIcon } from "../components/icons";
import { api, HealingAction } from "../lib/api";

export default function Healing() {
  const [actions, setActions] = useState<HealingAction[]>([]);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const load = () => {
    api.pendingActions().then(setActions).catch(() => {});
  };
  useEffect(() => {
    load();
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  const decide = async (id: number, approve: boolean) => {
    const operator = window.prompt("Seu nome (fica registrado na trilha de auditoria):");
    if (!operator) return;
    try {
      const result = approve ? await api.approve(id, operator) : await api.reject(id, operator);
      setMessage({
        text: approve ? `Ação #${id} executada — ${result.result}` : `Ação #${id} rejeitada.`,
        ok: true,
      });
      load();
    } catch (e) {
      setMessage({ text: String(e), ok: false });
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight">Auto-Healing</h2>
      <p className="mt-1 text-sm text-slate-400">
        Correções propostas pela IA. Nada executa sem aprovação humana — tudo fica auditado.
      </p>

      {message && (
        <div
          className={`card mt-5 px-5 py-3.5 text-sm ${
            message.ok ? "border-emerald-500/30 text-emerald-300" : "border-red-500/30 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mt-7 space-y-4">
        {actions.length === 0 && (
          <div className="card flex flex-col items-center gap-3 p-12 text-center">
            <div className="rounded-2xl bg-vivo-purple/20 p-4 text-vivo-purple-light">
              <HealIcon className="h-8 w-8" />
            </div>
            <p className="font-semibold text-slate-200">Nenhuma aprovação pendente</p>
            <p className="max-w-sm text-sm text-slate-500">
              Quando a IA diagnosticar uma falha, a proposta de correção aparece aqui aguardando o
              seu aval.
            </p>
          </div>
        )}

        {actions.map((action) => (
          <article key={action.id} className="card card-hover overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-500">
                  #{action.id} · incidente #{action.incident_id}
                </span>
                <code className="rounded-lg bg-vivo-magenta/15 px-2.5 py-1 font-mono text-xs font-semibold text-vivo-magenta">
                  {action.action_type}
                </code>
              </div>
              <StatusPill status={action.status} />
            </div>

            <div className="px-6 py-5">
              <p className="text-sm leading-relaxed text-slate-200">{action.description}</p>
              {action.plan && (
                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Plano de execução
                  </p>
                  <pre className="whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-black/40 p-4 font-mono text-xs leading-relaxed text-slate-300">
                    {action.plan}
                  </pre>
                </div>
              )}

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => decide(action.id, true)}
                  className="rounded-xl bg-gradient-to-r from-vivo-purple to-vivo-purple-light px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
                >
                  Aprovar e executar
                </button>
                <button
                  onClick={() => decide(action.id, false)}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:border-white/25 hover:bg-white/[0.06]"
                >
                  Rejeitar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
