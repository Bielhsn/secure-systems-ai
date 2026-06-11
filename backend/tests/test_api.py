from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app

AGENT_HEADERS = {"X-Agent-Token": get_settings().agent_api_token}


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def _report(status: str, exit_code: int, stderr: str = "") -> dict:
    return {
        "script_name": "carga_clientes",
        "script_path": "/opt/jobs/carga_clientes.sh",
        "host": "srv-batch-01",
        "status": status,
        "exit_code": exit_code,
        "started_at": datetime.now(timezone.utc).isoformat(),
        "finished_at": datetime.now(timezone.utc).isoformat(),
        "duration_seconds": 12.5,
        "stderr_tail": stderr,
    }


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_report_requires_token(client):
    response = client.post("/executions/report", json=_report("success", 0))
    assert response.status_code == 401


def test_successful_execution_does_not_open_incident(client):
    response = client.post("/executions/report", json=_report("success", 0), headers=AGENT_HEADERS)
    assert response.status_code == 200
    assert client.get("/incidents").json() == []


def test_failure_opens_incident_with_diagnosis_and_proposal(client):
    report = _report("failed", 1, stderr="psql: FATAL: connection refused")
    response = client.post("/executions/report", json=report, headers=AGENT_HEADERS)
    assert response.status_code == 200

    incidents = client.get("/incidents").json()
    assert len(incidents) == 1
    incident = incidents[0]
    assert incident["status"] == "awaiting_approval"
    assert incident["root_cause"]
    assert len(incident["healing_actions"]) == 1

    action = incident["healing_actions"][0]
    assert action["status"] == "proposed"
    assert action["action_type"] == "restore_db_connection"


def test_healing_approval_flow(client):
    report = _report("failed", 1, stderr="rm: cannot remove '/data/out': Permission denied")
    client.post("/executions/report", json=report, headers=AGENT_HEADERS)

    pending = client.get("/healing/pending").json()
    assert len(pending) == 1
    action_id = pending[0]["id"]

    approved = client.post(
        f"/healing/{action_id}/approve", json={"approved_by": "gabriel"}
    ).json()
    assert approved["status"] == "executed"
    assert approved["approved_by"] == "gabriel"

    # Aprovar duas vezes não é permitido.
    again = client.post(f"/healing/{action_id}/approve", json={"approved_by": "gabriel"})
    assert again.status_code == 409

    incident = client.get(f"/incidents/{pending[0]['incident_id']}").json()
    assert incident["status"] == "resolved"


def test_dashboard_summary(client):
    client.post("/executions/report", json=_report("success", 0), headers=AGENT_HEADERS)
    client.post("/executions/report", json=_report("failed", 1, "erro"), headers=AGENT_HEADERS)

    summary = client.get("/dashboard/summary").json()
    assert summary["scripts_total"] == 1
    assert summary["executions_24h"] == 2
    assert summary["failures_24h"] == 1
    assert summary["availability_pct"] == 50.0
