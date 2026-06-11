from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models import ExecutionStatus, HealingStatus, IncidentStatus


class ExecutionReport(BaseModel):
    """Payload enviado pelo agente sentinel-wrap ao fim de cada execução."""

    script_name: str
    script_path: str = ""
    host: str = ""
    status: ExecutionStatus
    exit_code: int | None = None
    started_at: datetime
    finished_at: datetime | None = None
    duration_seconds: float | None = None
    stdout_tail: str = ""
    stderr_tail: str = ""
    cpu_percent: float | None = None
    memory_mb: float | None = None


class ExecutionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    script_id: int
    status: ExecutionStatus
    exit_code: int | None
    started_at: datetime
    finished_at: datetime | None
    duration_seconds: float | None
    stderr_tail: str


class ScriptOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    path: str
    host: str
    description: str


class HealingActionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    status: HealingStatus
    action_type: str
    description: str
    plan: str
    approved_by: str
    executed_at: datetime | None
    result: str


class IncidentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    execution_id: int
    status: IncidentStatus
    title: str
    root_cause: str
    diagnosis: str
    culprit_snippet: str
    created_at: datetime
    resolved_at: datetime | None
    healing_actions: list[HealingActionOut] = []


class ApprovalRequest(BaseModel):
    approved_by: str


class DashboardSummary(BaseModel):
    scripts_total: int
    executions_24h: int
    failures_24h: int
    incidents_open: int
    mttr_minutes: float | None
    availability_pct: float | None
