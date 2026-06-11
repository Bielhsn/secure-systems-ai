# Shell Sentinel

**Plataforma de Observabilidade Inteligente com IA para Scripts Shell**

Monitoramento contínuo de scripts Shell, jobs agendados e processos Linux, com
diagnóstico automático de causa raiz por IA Generativa (Google Gemini) e
Auto-Healing com aprovação humana.

> Transforma a sustentação de processos críticos de **reativa** em **proativa**:
> detecta, diagnostica e propõe a correção antes que outros times percebam o incidente.

---

## Como funciona

```
┌─────────────────┐   eventos    ┌──────────────┐   falha    ┌─────────────────┐
│  sentinel-wrap  │ ───────────► │   API (Fast  │ ─────────► │  Worker Celery  │
│  (agente shell) │  exec/logs   │     API)     │  incidente │  + IA (Gemini)  │
└─────────────────┘              └──────┬───────┘            └────────┬────────┘
                                        │                             │
                                        ▼                             ▼
                                 ┌──────────────┐            ┌─────────────────┐
                                 │  PostgreSQL  │            │  Diagnóstico +  │
                                 │  (histórico) │            │  Plano de ação  │
                                 └──────────────┘            └────────┬────────┘
                                                                      │ aprovação
                                                                      ▼
                                                             ┌─────────────────┐
                                                             │  Auto-Healing   │
                                                             │  (auditado)     │
                                                             └─────────────────┘
```

1. **Instrumentação sem alterar os scripts existentes**: o agente
   [`agent/sentinel-wrap.sh`](agent/sentinel-wrap.sh) envolve qualquer script
   Shell, captura stdout/stderr, código de saída, duração e consumo de recursos,
   e envia tudo para a API.
2. **Detecção**: a API registra cada execução. Falha (exit ≠ 0), timeout ou
   anomalia gera um **Incidente** automaticamente.
3. **Diagnóstico por IA**: um worker Celery analisa os logs com o Google Gemini
   (via LangChain), consulta incidentes semelhantes já resolvidos (RAG com
   ChromaDB) e explica a causa raiz em linguagem natural, apontando o trecho do
   script ou query SQL responsável.
4. **Auto-Healing**: a IA gera uma proposta de correção (reiniciar processo,
   reexecutar job, restabelecer conexão, etc.). A execução **só ocorre após
   aprovação humana**, e toda a trilha fica auditada.
5. **Dashboard**: saúde geral, MTTR, disponibilidade, incidentes por período e
   histórico de correções, com identidade visual Vivo.

## Stack

| Camada          | Tecnologias                                                       |
|-----------------|-------------------------------------------------------------------|
| Backend         | Python 3.13, FastAPI, SQLAlchemy, PostgreSQL, Celery, RabbitMQ    |
| IA              | Google Gemini, LangChain, RAG com ChromaDB                        |
| Observabilidade | OpenTelemetry, Prometheus, Grafana, Loki                          |
| Frontend        | React, TypeScript, Vite, Tailwind CSS (tema Vivo)                 |
| Agente          | Shell Script puro (sem dependências além de `curl`)               |

## Subindo o ambiente

```bash
cp .env.example .env          # configure GEMINI_API_KEY para habilitar a IA
docker compose up -d --build
```

| Serviço    | URL                          |
|------------|------------------------------|
| API + docs | http://localhost:8000/docs   |
| Frontend   | http://localhost:5173        |
| Grafana    | http://localhost:3000        |
| Prometheus | http://localhost:9090        |
| RabbitMQ   | http://localhost:15672       |

## Instrumentando um script existente

Não é preciso alterar o script. No crontab ou scheduler, troque:

```bash
/opt/jobs/carga_clientes.sh
```

por:

```bash
sentinel-wrap.sh --name carga_clientes -- /opt/jobs/carga_clientes.sh
```

Veja [agent/README.md](agent/README.md) para instalação e opções.

## Desenvolvimento local (sem Docker)

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Worker
celery -A app.workers.celery_app worker -l info

# Frontend
cd frontend
npm install
npm run dev
```

Testes:

```bash
cd backend && pytest
```

## Estrutura do repositório

```
backend/    API FastAPI, modelos, serviços de IA, workers Celery
agent/      Agente shell (sentinel-wrap.sh) instalado nos servidores
frontend/   Dashboard React/TypeScript com tema Vivo
infra/      Prometheus, Grafana, Loki e Promtail
```

## Roadmap

- [x] Ingestão de execuções e criação automática de incidentes
- [x] Diagnóstico de causa raiz com Gemini + fallback heurístico
- [x] Fluxo de Auto-Healing com aprovação humana e auditoria
- [x] Dashboard executivo (saúde, MTTR, incidentes)
- [ ] RAG: indexação automática de incidentes resolvidos no ChromaDB
- [ ] Detecção de anomalias por baseline estatístico (duração/recursos)
- [ ] Simulação de correção em ambiente seguro antes da aprovação
- [ ] Alertas (e-mail / Teams / webhook)
- [ ] Autenticação e RBAC
