"""Diagnóstico de causa raiz por IA Generativa.

Usa o Google Gemini via LangChain quando GEMINI_API_KEY está configurada;
caso contrário cai num diagnóstico heurístico para que a plataforma continue
funcional em desenvolvimento e em ambientes sem acesso à IA.
"""

import json
import logging
import re
from dataclasses import dataclass

from app.core.config import get_settings

logger = logging.getLogger(__name__)

PROMPT = """\
Você é um especialista em sustentação de sistemas Linux da Vivo (Telefônica Brasil).
Um script Shell de produção falhou. Analise os dados abaixo e responda em português.

Script: {script_name} ({script_path}) no host {host}
Código de saída: {exit_code}
Duração: {duration}s

Últimas linhas de stderr:
{stderr}

Últimas linhas de stdout:
{stdout}

Incidentes semelhantes já resolvidos:
{similar_incidents}

Responda APENAS com um JSON válido neste formato:
{{
  "root_cause": "causa raiz em uma frase",
  "diagnosis": "explicação detalhada em linguagem natural",
  "culprit_snippet": "trecho do log/script/query que evidencia a falha",
  "action_type": "um de: restart_process | rerun_job | fix_parameters | restore_db_connection | fix_permissions | run_contingency | manual",
  "action_description": "o que a correção fará",
  "action_plan": "passos numerados que serão executados"
}}
"""

# Padrões de erro comuns usados pelo fallback heurístico (sem IA).
HEURISTICS: list[tuple[str, str, str]] = [
    (r"ORA-\d+|psql:.*(error|fatal)|connection (refused|reset|timed out)",
     "Falha de conexão ou erro no banco de dados",
     "restore_db_connection"),
    (r"permission denied|operação não permitida",
     "Permissão insuficiente para acessar arquivo ou recurso",
     "fix_permissions"),
    (r"no such file or directory|arquivo ou diretório inexistente",
     "Arquivo ou diretório esperado não encontrado",
     "fix_parameters"),
    (r"out of memory|cannot allocate|killed",
     "Esgotamento de memória durante a execução",
     "restart_process"),
    (r"no space left on device",
     "Disco cheio no servidor",
     "manual"),
    (r"command not found|comando não encontrado",
     "Comando ausente no PATH ou pacote não instalado",
     "fix_parameters"),
]


@dataclass
class Diagnosis:
    root_cause: str
    diagnosis: str
    culprit_snippet: str
    action_type: str
    action_description: str
    action_plan: str


def diagnose(
    *,
    script_name: str,
    script_path: str,
    host: str,
    exit_code: int | None,
    duration: float | None,
    stdout: str,
    stderr: str,
    similar_incidents: str = "nenhum",
) -> Diagnosis:
    settings = get_settings()
    if settings.gemini_api_key:
        try:
            return _diagnose_with_gemini(
                script_name=script_name,
                script_path=script_path,
                host=host,
                exit_code=exit_code,
                duration=duration,
                stdout=stdout,
                stderr=stderr,
                similar_incidents=similar_incidents,
            )
        except Exception:
            logger.exception("Falha no Gemini; usando diagnóstico heurístico")
    return _diagnose_heuristic(exit_code=exit_code, stdout=stdout, stderr=stderr)


def _diagnose_with_gemini(**kwargs) -> Diagnosis:
    from langchain_google_genai import ChatGoogleGenerativeAI

    settings = get_settings()
    llm = ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
        temperature=0.1,
    )
    response = llm.invoke(PROMPT.format(**kwargs))
    text = response.content if isinstance(response.content, str) else str(response.content)
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError(f"Resposta do modelo sem JSON: {text[:200]}")
    data = json.loads(match.group(0))
    return Diagnosis(
        root_cause=data.get("root_cause", ""),
        diagnosis=data.get("diagnosis", ""),
        culprit_snippet=data.get("culprit_snippet", ""),
        action_type=data.get("action_type", "manual"),
        action_description=data.get("action_description", ""),
        action_plan=data.get("action_plan", ""),
    )


def _diagnose_heuristic(*, exit_code: int | None, stdout: str, stderr: str) -> Diagnosis:
    log = f"{stderr}\n{stdout}".lower()
    for pattern, cause, action in HEURISTICS:
        match = re.search(pattern, log, re.IGNORECASE)
        if match:
            line = next(
                (l for l in f"{stderr}\n{stdout}".splitlines() if match.group(0).lower() in l.lower()),
                match.group(0),
            )
            return Diagnosis(
                root_cause=cause,
                diagnosis=(
                    f"{cause}. Padrão '{match.group(0)}' identificado nos logs "
                    f"(diagnóstico heurístico — configure GEMINI_API_KEY para análise completa por IA)."
                ),
                culprit_snippet=line.strip(),
                action_type=action,
                action_description=f"Ação sugerida automaticamente: {action}",
                action_plan="1. Validar diagnóstico\n2. Executar ação sugerida\n3. Reexecutar o script",
            )
    return Diagnosis(
        root_cause=f"Falha não classificada (exit code {exit_code})",
        diagnosis="Nenhum padrão conhecido encontrado nos logs. Análise manual necessária.",
        culprit_snippet=stderr.strip().splitlines()[-1] if stderr.strip() else "",
        action_type="manual",
        action_description="Investigação manual pela equipe de Sustentação",
        action_plan="1. Revisar logs completos\n2. Identificar causa\n3. Registrar resolução para alimentar a base de conhecimento",
    )
