import { useState } from "react";
import { AlertIcon, HealIcon, PulseIcon, TerminalIcon } from "./components/icons";
import Healing from "./pages/Healing";
import Incidents from "./pages/Incidents";
import Overview from "./pages/Overview";
import Scripts from "./pages/Scripts";

const pages = {
  overview: { label: "Visão Geral", icon: PulseIcon, component: Overview },
  incidents: { label: "Incidentes", icon: AlertIcon, component: Incidents },
  healing: { label: "Auto-Healing", icon: HealIcon, component: Healing },
  scripts: { label: "Scripts", icon: TerminalIcon, component: Scripts },
} as const;

type PageKey = keyof typeof pages;

export default function App() {
  const [page, setPage] = useState<PageKey>("overview");
  const Current = pages[page].component;

  return (
    <div className="min-h-screen flex">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-white/[0.06] bg-black/30 p-5 backdrop-blur-md">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-vivo-purple to-vivo-magenta shadow-glow-magenta">
            <HealIcon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Shell Sentinel</h1>
            <p className="text-[11px] text-slate-400">Observabilidade Inteligente</p>
          </div>
        </div>

        <nav className="mt-8 space-y-1.5">
          {(Object.keys(pages) as PageKey[]).map((key) => {
            const { label, icon: Icon } = pages[key];
            const active = page === key;
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
                  active
                    ? "bg-gradient-to-r from-vivo-purple to-vivo-purple-light font-semibold text-white shadow-glow"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto card p-3.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
            <span className="font-medium text-slate-300">Plataforma online</span>
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-500">
            Detecção · Diagnóstico IA · Correção aprovada
          </p>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-6xl p-8">
          <Current />
        </div>
      </main>
    </div>
  );
}
