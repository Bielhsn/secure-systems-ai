import { ReactNode } from "react";

interface Props {
  label: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  accent?: "purple" | "magenta" | "green" | "red";
}

const accents = {
  purple: { icon: "bg-vivo-purple/25 text-vivo-purple-light", value: "text-white" },
  magenta: { icon: "bg-vivo-magenta/20 text-vivo-magenta", value: "text-vivo-magenta" },
  green: { icon: "bg-emerald-500/15 text-emerald-400", value: "text-emerald-300" },
  red: { icon: "bg-red-500/15 text-red-400", value: "text-red-300" },
};

export default function StatCard({ label, value, icon, hint, accent = "purple" }: Props) {
  const style = accents[accent];
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-400">{label}</p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${style.value}`}>{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {icon && <div className={`rounded-xl p-2.5 ${style.icon}`}>{icon}</div>}
      </div>
    </div>
  );
}
