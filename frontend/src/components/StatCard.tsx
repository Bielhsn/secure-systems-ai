interface Props {
  label: string;
  value: string | number;
  accent?: "purple" | "magenta" | "green" | "red";
}

const accents = {
  purple: "border-vivo-purple-light text-vivo-purple-light",
  magenta: "border-vivo-magenta text-vivo-magenta",
  green: "border-emerald-400 text-emerald-400",
  red: "border-red-400 text-red-400",
};

export default function StatCard({ label, value, accent = "purple" }: Props) {
  return (
    <div className={`rounded-xl bg-vivo-card border-l-4 ${accents[accent]} p-5 shadow-lg`}>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
