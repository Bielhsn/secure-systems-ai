import { useEffect, useState } from "react";
import { api, Script } from "../lib/api";

export default function Scripts() {
  const [scripts, setScripts] = useState<Script[]>([]);

  useEffect(() => {
    api.scripts().then(setScripts).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold">Scripts monitorados</h2>
      <div className="mt-6 overflow-hidden rounded-xl bg-vivo-card shadow-lg">
        <table className="w-full text-left text-sm">
          <thead className="bg-vivo-purple-dark/60 text-purple-100">
            <tr>
              <th className="px-5 py-3">Nome</th>
              <th className="px-5 py-3">Caminho</th>
              <th className="px-5 py-3">Host</th>
            </tr>
          </thead>
          <tbody>
            {scripts.length === 0 && (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-slate-400">
                  Nenhum script registrado ainda. Instrumente um job com o sentinel-wrap.
                </td>
              </tr>
            )}
            {scripts.map((script) => (
              <tr key={script.id} className="border-t border-white/5">
                <td className="px-5 py-3 font-medium">{script.name}</td>
                <td className="px-5 py-3 text-slate-300">{script.path}</td>
                <td className="px-5 py-3 text-slate-300">{script.host}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
