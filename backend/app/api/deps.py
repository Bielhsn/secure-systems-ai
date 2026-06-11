from fastapi import Header, HTTPException, status

from app.core.config import get_settings


def require_agent_token(x_agent_token: str = Header(default="")) -> None:
    """Autentica os agentes sentinel-wrap na API de ingestão."""
    if x_agent_token != get_settings().agent_api_token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token de agente inválido")
