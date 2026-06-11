from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import HealingAction, HealingStatus
from app.schemas.schemas import ApprovalRequest, HealingActionOut
from app.services.healing import engine

router = APIRouter(prefix="/healing", tags=["healing"])


@router.get("/pending", response_model=list[HealingActionOut])
def list_pending(db: Session = Depends(get_db)) -> list[HealingAction]:
    query = select(HealingAction).where(HealingAction.status == HealingStatus.PROPOSED)
    return list(db.scalars(query.order_by(HealingAction.id.desc())))


@router.post("/{action_id}/approve", response_model=HealingActionOut)
def approve(action_id: int, payload: ApprovalRequest, db: Session = Depends(get_db)) -> HealingAction:
    action = db.get(HealingAction, action_id)
    if action is None:
        raise HTTPException(404, "Ação não encontrada")
    try:
        return engine.approve_and_execute(db, action, approved_by=payload.approved_by)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc


@router.post("/{action_id}/reject", response_model=HealingActionOut)
def reject(action_id: int, payload: ApprovalRequest, db: Session = Depends(get_db)) -> HealingAction:
    action = db.get(HealingAction, action_id)
    if action is None:
        raise HTTPException(404, "Ação não encontrada")
    try:
        return engine.reject(db, action, rejected_by=payload.approved_by)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc
