import logging

from app.db.session import SessionLocal
from app.models import HealingAction, Incident, IncidentStatus
from app.services.ai import diagnostics, rag
from app.workers.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(name="sentinel.diagnose_incident")
def diagnose_incident(incident_id: int) -> None:
    """Analisa um incidente com IA e gera a proposta de Auto-Healing."""
    db = SessionLocal()
    try:
        incident = db.get(Incident, incident_id)
        if incident is None or incident.status != IncidentStatus.OPEN:
            return

        incident.status = IncidentStatus.DIAGNOSING
        db.commit()

        execution = incident.execution
        script = execution.script
        similar = rag.find_similar_incidents(execution.stderr_tail or execution.stdout_tail)

        result = diagnostics.diagnose(
            script_name=script.name,
            script_path=script.path,
            host=script.host,
            exit_code=execution.exit_code,
            duration=execution.duration_seconds,
            stdout=execution.stdout_tail,
            stderr=execution.stderr_tail,
            similar_incidents=similar,
        )

        incident.root_cause = result.root_cause
        incident.diagnosis = result.diagnosis
        incident.culprit_snippet = result.culprit_snippet
        incident.status = IncidentStatus.AWAITING_APPROVAL
        db.add(
            HealingAction(
                incident_id=incident.id,
                action_type=result.action_type,
                description=result.action_description,
                plan=result.action_plan,
            )
        )
        db.commit()
        logger.info("Incidente %s diagnosticado: %s", incident_id, result.root_cause)
    finally:
        db.close()


@celery_app.task(name="sentinel.index_resolved_incident")
def index_resolved_incident(incident_id: int) -> None:
    """Alimenta a base de conhecimento (RAG) com um incidente resolvido."""
    db = SessionLocal()
    try:
        incident = db.get(Incident, incident_id)
        if incident is None:
            return
        resolution = "\n".join(a.result for a in incident.healing_actions if a.result)
        rag.index_resolved_incident(
            incident.id,
            summary=f"{incident.title}: {incident.root_cause}",
            resolution=resolution or incident.diagnosis,
        )
    finally:
        db.close()
