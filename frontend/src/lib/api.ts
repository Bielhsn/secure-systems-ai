const BASE = "/api";

export interface DashboardSummary {
  scripts_total: number;
  executions_24h: number;
  failures_24h: number;
  incidents_open: number;
  mttr_minutes: number | null;
  availability_pct: number | null;
}

export interface HealingAction {
  id: number;
  incident_id: number;
  status: string;
  action_type: string;
  description: string;
  plan: string;
  approved_by: string;
  executed_at: string | null;
  result: string;
}

export interface Incident {
  id: number;
  execution_id: number;
  status: string;
  title: string;
  root_cause: string;
  diagnosis: string;
  culprit_snippet: string;
  created_at: string;
  resolved_at: string | null;
  healing_actions: HealingAction[];
}

export interface Script {
  id: number;
  name: string;
  path: string;
  host: string;
  description: string;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} em ${path}`);
  return res.json();
}

export const api = {
  summary: () => get<DashboardSummary>("/dashboard/summary"),
  incidents: () => get<Incident[]>("/incidents"),
  scripts: () => get<Script[]>("/scripts"),
  pendingActions: () => get<HealingAction[]>("/healing/pending"),
  approve: (id: number, approvedBy: string) =>
    fetch(`${BASE}/healing/${id}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved_by: approvedBy }),
    }).then((r) => {
      if (!r.ok) throw new Error(`Falha ao aprovar (${r.status})`);
      return r.json() as Promise<HealingAction>;
    }),
  reject: (id: number, rejectedBy: string) =>
    fetch(`${BASE}/healing/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved_by: rejectedBy }),
    }).then((r) => {
      if (!r.ok) throw new Error(`Falha ao rejeitar (${r.status})`);
      return r.json() as Promise<HealingAction>;
    }),
};
