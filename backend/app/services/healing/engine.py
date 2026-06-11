"""Motor de Auto-Healing.

Executa apenas ações de um catálogo homologado e somente após a aprovação
humana registrada no HealingAction. Toda execução gera trilha de auditoria.
"""

import logging
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import AuditLog, HealingAction, HealingStatus, Incident, IncidentStatus

logger = logging.getLogger(__name__)

# Catálogo de ações homologadas. Em produção, cada handler dispara o runbook
# correspondente (via agente no host, Rundeck, AWX, etc.).
SAFE_ACTIONS = {
    "restart_process": "Reinicia o processo travado no host de origem",
    "rerun_job": "Reexecuta o job que falhou",
    "fix_parameters": "Reaplica parâmetros homologados e reexecuta",
    "restore_db_connection": "Reestabelece o pool de conexões com o banco",
    "fix_permissions": "Reaplica permissões homologadas nos artefatos do job",
    "run_contingency": "Executa o script de contingência homologado",
}


def approve_and_execute(db: Session, action: HealingAction, approved_by: str) -> HealingAction:
    if action.status != HealingStatus.PROPOSED:
        raise ValueError(f"Ação {action.id} não está pendente de aprovação (status={action.status})")

    action.status = HealingStatus.APPROVED
    action.approved_by = approved_by
    db.add(AuditLog(actor=approved_by, action="healing.approved",
                    detail=f"action={action.id} incident={action.incident_id}"))
    db.commit()

    return _execute(db, action)


def reject(db: Session, action: HealingAction, rejected_by: str) -> HealingAction:
    if action.status != HealingStatus.PROPOSED:
        raise ValueError(f"Ação {action.id} não está pendente de aprovação (status={action.status})")
    action.status = HealingStatus.REJECTED
    db.add(AuditLog(actor=rejected_by, action="healing.rejected",
                    detail=f"action={action.id} incident={action.incident_id}"))
    db.commit()
    return action


def _execute(db: Session, action: HealingAction) -> HealingAction:
    incident = db.get(Incident, action.incident_id)
    if action.action_type not in SAFE_ACTIONS:
        action.status = HealingStatus.FAILED
        action.result = f"Ação '{action.action_type}' não está no catálogo homologado; execução bloqueada."
    else:
        # Ponto de integração com o executor real (agente/orquestrador).
        action.status = HealingStatus.EXECUTED
        action.executed_at = datetime.now(timezone.utc)
        action.result = f"Ação '{action.action_type}' despachada: {SAFE_ACTIONS[action.action_type]}"
        if incident:
            incident.status = IncidentStatus.RESOLVED
            incident.resolved_at = action.executed_at

    db.add(AuditLog(actor="sentinel", action=f"healing.{action.status.value}",
                    detail=f"action={action.id}: {action.result}"))
    db.commit()
    return action
