import { useEffect, useState } from "react";
import { ServerIcon, TerminalIcon } from "../components/icons";
import { api, Script } from "../lib/api";

export default function Scripts() {
  const [scripts, setScripts] = useState<Script[]>([]);

  useEffect(() => {
    api.scripts().then(setScripts).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight">Scripts monitorados</h2>
      <p className="mt-1 text-sm text-slate-400">
        Jobs instrumentados pelo agente sentinel-wrap nos servidores da operação
      </p>

      <div className="mt-7">
        {scripts.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 p-12 text-center">
            <div className="rounded-2xl bg-vivo-purple/20 p-4 text-vivo-purple-light">
              <TerminalIcon className="h-8 w-8" />
            </div>
            <p className="font-semibold text-slate-200">Nenhum script registrado ainda</p>
            <p className="max-w-md text-sm text-slate-500">
              Instrumente um job trocando a chamada no crontab por:
            </p>
            <code className="mt-1 rounded-xl bg-black/50 px-4 py-2.5 font-mono text-xs text-vivo-magenta">
              sentinel-wrap.sh --name meu_job -- /opt/jobs/meu_job.sh
            </code>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/[0.06] bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Nome</th>
                  <th className="px-6 py-3.5 font-semibold">Caminho</th>
                  <th className="px-6 py-3.5 font-semibold">Host</th>
                </tr>
              </thead>
              <tbody>
                {scripts.map((script) => (
                  <tr
                    key={script.id}
                    className="border-t border-white/[0.04] transition hover:bg-white/[0.04]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5 font-medium">
                        <span className="rounded-lg bg-vivo-purple/20 p-1.5 text-vivo-purple-light">
                          <TerminalIcon className="h-3.5 w-3.5" />
                        </span>
                        {script.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">{script.path}</td>
                    <td className="px-6 py-4">
                      {script.host && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1 text-xs text-slate-300 ring-1 ring-white/10">
                          <ServerIcon className="h-3 w-3" />
                          {script.host}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
