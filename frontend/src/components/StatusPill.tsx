const styles: Record<string, { label: string; classes: string; dot: string }> = {
  open: { label: "Aberto", classes: "bg-red-500/15 text-red-300 ring-red-500/30", dot: "bg-red-400" },
  diagnosing: { label: "Diagnosticando", classes: "bg-amber-500/15 text-amber-300 ring-amber-500/30", dot: "bg-amber-400 animate-pulse-dot" },
  awaiting_approval: { label: "Aguardando aprovação", classes: "bg-vivo-magenta/15 text-vivo-magenta ring-vivo-magenta/30", dot: "bg-vivo-magenta animate-pulse-dot" },
  healing: { label: "Corrigindo", classes: "bg-blue-500/15 text-blue-300 ring-blue-500/30", dot: "bg-blue-400 animate-pulse-dot" },
  resolved: { label: "Resolvido", classes: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30", dot: "bg-emerald-400" },
  closed: { label: "Fechado", classes: "bg-slate-500/15 text-slate-300 ring-slate-500/30", dot: "bg-slate-400" },
  proposed: { label: "Proposta", classes: "bg-vivo-magenta/15 text-vivo-magenta ring-vivo-magenta/30", dot: "bg-vivo-magenta animate-pulse-dot" },
  executed: { label: "Executada", classes: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30", dot: "bg-emerald-400" },
  rejected: { label: "Rejeitada", classes: "bg-slate-500/15 text-slate-300 ring-slate-500/30", dot: "bg-slate-400" },
  failed: { label: "Falhou", classes: "bg-red-500/15 text-red-300 ring-red-500/30", dot: "bg-red-400" },
};

export default function StatusPill({ status }: { status: string }) {
  const style = styles[status] ?? {
    label: status,
    classes: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
    dot: "bg-slate-400",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${style.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
