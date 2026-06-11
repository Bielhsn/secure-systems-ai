from celery import Celery

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery("shell_sentinel", broker=settings.celery_broker_url)
celery_app.conf.task_default_queue = "sentinel"
# Sem broker real (dev/testes), as tasks executam inline.
celery_app.conf.task_always_eager = settings.celery_broker_url.startswith("memory")
celery_app.autodiscover_tasks(["app.workers"])
