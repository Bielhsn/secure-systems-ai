#!/usr/bin/env bash
#
# sentinel-wrap.sh — agente do Shell Sentinel
#
# Envolve qualquer script Shell sem alterá-lo, captura saída/erros/duração e
# reporta a execução à plataforma. Se a API estiver fora, o evento é salvo em
# disco (spool) e nada quebra: o exit code do script original é preservado.
#
# Uso:
#   sentinel-wrap.sh --name <nome-do-job> [--timeout <segundos>] -- <comando...>
#
# Exemplo (crontab):
#   0 3 * * * /opt/sentinel/sentinel-wrap.sh --name carga_clientes -- /opt/jobs/carga_clientes.sh
#
# Configuração via variáveis de ambiente:
#   SENTINEL_API_URL    (padrão: http://localhost:8000)
#   SENTINEL_API_TOKEN  (padrão: dev-token)
#   SENTINEL_SPOOL_DIR  (padrão: /var/spool/sentinel)
#   SENTINEL_TAIL_LINES (padrão: 200 — linhas de stdout/stderr enviadas)

set -u

API_URL="${SENTINEL_API_URL:-http://localhost:8000}"
API_TOKEN="${SENTINEL_API_TOKEN:-dev-token}"
SPOOL_DIR="${SENTINEL_SPOOL_DIR:-/var/spool/sentinel}"
TAIL_LINES="${SENTINEL_TAIL_LINES:-200}"

NAME=""
TIMEOUT=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --name)    NAME="$2"; shift 2 ;;
    --timeout) TIMEOUT="$2"; shift 2 ;;
    --)        shift; break ;;
    *) echo "sentinel-wrap: opção desconhecida: $1" >&2; exit 2 ;;
  esac
done

if [[ -z "$NAME" || $# -eq 0 ]]; then
  echo "Uso: sentinel-wrap.sh --name <nome> [--timeout <segundos>] -- <comando...>" >&2
  exit 2
fi

SCRIPT_PATH="$1"
TMP_OUT="$(mktemp)" || exit 1
TMP_ERR="$(mktemp)" || exit 1
trap 'rm -f "$TMP_OUT" "$TMP_ERR"' EXIT

STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
START_EPOCH="$(date +%s.%N)"

if [[ "$TIMEOUT" -gt 0 ]] && command -v timeout >/dev/null; then
  timeout "$TIMEOUT" "$@" >"$TMP_OUT" 2>"$TMP_ERR"
  EXIT_CODE=$?
else
  "$@" >"$TMP_OUT" 2>"$TMP_ERR"
  EXIT_CODE=$?
fi

FINISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
DURATION="$(awk -v s="$START_EPOCH" -v e="$(date +%s.%N)" 'BEGIN{printf "%.2f", e-s}')"

# Repassa a saída original para manter o comportamento do cron/scheduler.
cat "$TMP_OUT"
cat "$TMP_ERR" >&2

STATUS="success"
if [[ "$TIMEOUT" -gt 0 && $EXIT_CODE -eq 124 ]]; then
  STATUS="timeout"
elif [[ $EXIT_CODE -ne 0 ]]; then
  STATUS="failed"
fi

json_escape() {
  python3 -c 'import json,sys; print(json.dumps(sys.stdin.read()))' 2>/dev/null \
    || sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' | awk 'BEGIN{printf "\""} {printf "%s\\n", $0} END{printf "\""}'
}

STDOUT_JSON="$(tail -n "$TAIL_LINES" "$TMP_OUT" | json_escape)"
STDERR_JSON="$(tail -n "$TAIL_LINES" "$TMP_ERR" | json_escape)"

PAYLOAD=$(cat <<EOF
{
  "script_name": "$NAME",
  "script_path": "$SCRIPT_PATH",
  "host": "$(hostname)",
  "status": "$STATUS",
  "exit_code": $EXIT_CODE,
  "started_at": "$STARTED_AT",
  "finished_at": "$FINISHED_AT",
  "duration_seconds": $DURATION,
  "stdout_tail": $STDOUT_JSON,
  "stderr_tail": $STDERR_JSON
}
EOF
)

if ! curl -sS --fail --max-time 10 \
     -H "Content-Type: application/json" \
     -H "X-Agent-Token: $API_TOKEN" \
     -d "$PAYLOAD" \
     "$API_URL/executions/report" >/dev/null 2>&1; then
  # API indisponível: guarda no spool para reenvio posterior.
  mkdir -p "$SPOOL_DIR" 2>/dev/null && \
    printf '%s' "$PAYLOAD" > "$SPOOL_DIR/$(date +%s%N)-$NAME.json" 2>/dev/null
fi

exit $EXIT_CODE
