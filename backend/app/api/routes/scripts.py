from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import MonitoredScript
from app.schemas.schemas import ScriptOut

router = APIRouter(prefix="/scripts", tags=["scripts"])


@router.get("", response_model=list[ScriptOut])
def list_scripts(db: Session = Depends(get_db)) -> list[MonitoredScript]:
    return list(db.scalars(select(MonitoredScript).order_by(MonitoredScript.name)))
