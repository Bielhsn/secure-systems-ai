"""Base de conhecimento de incidentes resolvidos (RAG com ChromaDB).

Incidentes resolvidos são indexados e consultados por similaridade para dar
contexto ao diagnóstico da IA — o sistema aprende com o histórico.
"""

import logging

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_COLLECTION = "resolved_incidents"


def _get_collection():
    import chromadb

    client = chromadb.PersistentClient(path=get_settings().chroma_persist_dir)
    return client.get_or_create_collection(_COLLECTION)


def index_resolved_incident(incident_id: int, summary: str, resolution: str) -> None:
    try:
        _get_collection().upsert(
            ids=[str(incident_id)],
            documents=[f"Incidente: {summary}\nResolução: {resolution}"],
        )
    except Exception:
        logger.exception("Falha ao indexar incidente %s no ChromaDB", incident_id)


def find_similar_incidents(error_text: str, limit: int = 3) -> str:
    """Retorna incidentes semelhantes formatados para o prompt da IA."""
    try:
        collection = _get_collection()
        if collection.count() == 0:
            return "nenhum"
        results = collection.query(query_texts=[error_text], n_results=limit)
        docs = results.get("documents") or [[]]
        return "\n---\n".join(docs[0]) or "nenhum"
    except Exception:
        logger.exception("Falha na consulta ao ChromaDB")
        return "nenhum"
