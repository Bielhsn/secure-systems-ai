import logging

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_agent_token
from app.db.session import get_db
from app.models import Execution, ExecutionStatus, Incident, MonitoredScript
from app.schemas.schemas import ExecutionOut, ExecutionReport

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/executions", tags=["executions"])


@router.post("/report", response_model=ExecutionOut, dependencies=[Depends(require_agent_token)])
def report_execution(payload: ExecutionReport, db: Session = Depends(get_db)) -> Execution:
    """Recebe o resultado de uma execução enviado pelo agente sentinel-wrap.

    Execuções com falha geram um incidente e disparam o diagnóstico por IA.
    """
    script = db.scalar(select(MonitoredScript).where(MonitoredScript.name == payload.script_name))
    if script is None:
        script = MonitoredScript(name=payload.script_name, path=payload.script_path, host=payload.host)
        db.add(script)
        db.flush()

    execution = Execution(
        script_id=script.id,
        status=payload.status,
        exit_code=payload.exit_code,
        started_at=payload.started_at,
        finished_at=payload.finished_at,
        duration_seconds=payload.duration_seconds,
        stdout_tail=payload.stdout_tail[-10_000:],
        stderr_tail=payload.stderr_tail[-10_000:],
        cpu_percent=payload.cpu_percent,
        memory_mb=payload.memory_mb,
    )
    db.add(execution)
    db.flush()

    if payload.status in (ExecutionStatus.FAILED, ExecutionStatus.TIMEOUT):
        incident = Incident(
            execution_id=execution.id,
            title=f"Falha em {script.name} (exit {payload.exit_code})",
        )
        db.add(incident)
        db.flush()
        db.commit()
        _enqueue_diagnosis(incident.id)
    else:
        db.commit()

    return execution


def _enqueue_diagnosis(incident_id: int) -> None:
    from app.workers.tasks import diagnose_incident

    try:
        diagnose_incident.delay(incident_id)
    except Exception:
        # Sem broker disponível (dev/testes): diagnostica de forma síncrona.
        logger.warning("Broker indisponível; diagnosticando incidente %s inline", incident_id)
        diagnose_incident.run(incident_id)


@router.get("", response_model=list[ExecutionOut])
def list_executions(limit: int = 50, db: Session = Depends(get_db)) -> list[Execution]:
    rows = db.scalars(select(Execution).order_by(Execution.id.desc()).limit(limit))
    return list(rows)
