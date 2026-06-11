# Agente sentinel-wrap

Agente de instrumentação do Shell Sentinel. É um único script Bash, sem
dependências além de `curl` (e `python3` opcional para escape de JSON), feito
para rodar em qualquer servidor Linux/Unix da operação.

## O que ele garante

- **Zero alteração nos scripts existentes** — só muda a linha do crontab/scheduler.
- **Comportamento preservado** — stdout/stderr são repassados e o exit code
  original é mantido, então qualquer integração existente continua funcionando.
- **Resiliência** — se a API estiver fora do ar, o evento é gravado em
  `/var/spool/sentinel` e o script segue normalmente.
- **Timeout opcional** — detecta scripts travados (`--timeout`), reportados
  como `timeout` para abrir incidente de travamento.

## Instalação

```bash
sudo install -m 755 sentinel-wrap.sh /opt/sentinel/sentinel-wrap.sh
```

Configure em `/etc/profile.d/sentinel.sh` (ou no ambiente do cron):

```bash
export SENTINEL_API_URL="http://sentinel.suaempresa.local:8000"
export SENTINEL_API_TOKEN="<token>"
```

## Uso

```bash
# Antes
0 3 * * * /opt/jobs/carga_clientes.sh

# Depois
0 3 * * * /opt/sentinel/sentinel-wrap.sh --name carga_clientes --timeout 3600 -- /opt/jobs/carga_clientes.sh
```
