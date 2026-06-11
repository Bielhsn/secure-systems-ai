from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Execution, ExecutionStatus, Incident, IncidentStatus, MonitoredScript
from app.schemas.schemas import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def summary(db: Session = Depends(get_db)) -> DashboardSummary:
    since = datetime.now(timezone.utc) - timedelta(hours=24)

    scripts_total = db.scalar(select(func.count(MonitoredScript.id))) or 0
    executions_24h = db.scalar(
        select(func.count(Execution.id)).where(Execution.started_at >= since)
    ) or 0
    failures_24h = db.scalar(
        select(func.count(Execution.id)).where(
            Execution.started_at >= since,
            Execution.status.in_([ExecutionStatus.FAILED, ExecutionStatus.TIMEOUT]),
        )
    ) or 0
    incidents_open = db.scalar(
        select(func.count(Incident.id)).where(
            Incident.status.notin_([IncidentStatus.RESOLVED, IncidentStatus.CLOSED])
        )
    ) or 0

    resolved = db.execute(
        select(Incident.created_at, Incident.resolved_at).where(Incident.resolved_at.is_not(None))
    ).all()
    mttr_minutes = (
        sum((r.resolved_at - r.created_at).total_seconds() for r in resolved) / len(resolved) / 60
        if resolved
        else None
    )

    availability_pct = (
        round(100 * (executions_24h - failures_24h) / executions_24h, 2)
        if executions_24h
        else None
    )

    return DashboardSummary(
        scripts_total=scripts_total,
        executions_24h=executions_24h,
        failures_24h=failures_24h,
        incidents_open=incidents_open,
        mttr_minutes=round(mttr_minutes, 1) if mttr_minutes is not None else None,
        availability_pct=availability_pct,
    )
