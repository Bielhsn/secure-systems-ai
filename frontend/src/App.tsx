import { useState } from "react";
import Healing from "./pages/Healing";
import Incidents from "./pages/Incidents";
import Overview from "./pages/Overview";
import Scripts from "./pages/Scripts";

const pages = {
  overview: { label: "Visão Geral", component: Overview },
  incidents: { label: "Incidentes", component: Incidents },
  healing: { label: "Auto-Healing", component: Healing },
  scripts: { label: "Scripts", component: Scripts },
} as const;

type PageKey = keyof typeof pages;

export default function App() {
  const [page, setPage] = useState<PageKey>("overview");
  const Current = pages[page].component;

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 shrink-0 bg-gradient-to-b from-vivo-purple-dark to-vivo-surface p-5">
        <h1 className="text-xl font-bold">
          Shell <span className="text-vivo-magenta">Sentinel</span>
        </h1>
        <p className="mt-1 text-xs text-purple-200/70">Observabilidade Inteligente</p>
        <nav className="mt-8 space-y-1">
          {(Object.keys(pages) as PageKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                page === key
                  ? "bg-vivo-purple text-white font-semibold"
                  : "text-purple-100/80 hover:bg-vivo-purple/40"
              }`}
            >
              {pages[key].label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Current />
      </main>
    </div>
  );
}
