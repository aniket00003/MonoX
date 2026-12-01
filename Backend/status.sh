#!/bin/bash

# ObserverAI Status Script
# Quick health check of all components

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m'

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PIDS_DIR="$PROJECT_DIR/.pids"

if [ -f "$PROJECT_DIR/venv/Scripts/python.exe" ]; then
    PY="$PROJECT_DIR/venv/Scripts/python.exe"
else
    PY="$PROJECT_DIR/venv/bin/python"
fi

check_bytewax() {
    # Bytewax has no HTTP port, and a PID captured via `$!` in Git Bash can
    # be an MSYS-internal id that a plain PID check won't recognize, so look
    # it up by command line via PowerShell instead.
    if command -v powershell >/dev/null 2>&1; then
        MATCH=$(powershell -NoProfile -Command "(Get-CimInstance Win32_Process -Filter \"CommandLine LIKE '%bytewax.run%'\" -ErrorAction SilentlyContinue | Select-Object -First 1).ProcessId" 2>/dev/null | tr -d '[:space:]')
        if [ -n "$MATCH" ]; then
            echo -e "  ${GREEN}RUNNING${NC}  Bytewax Stream Processor (pid $MATCH)"
        else
            echo -e "  ${RED}DOWN${NC}     Bytewax Stream Processor"
        fi
    elif [ -f "$PIDS_DIR/bytewax.pid" ] && kill -0 "$(cat "$PIDS_DIR/bytewax.pid")" 2>/dev/null; then
        echo -e "  ${GREEN}RUNNING${NC}  Bytewax Stream Processor"
    else
        echo -e "  ${RED}DOWN${NC}     Bytewax Stream Processor"
    fi
}

check_http() {
    if curl -s --max-time 2 "$1" > /dev/null 2>&1; then
        echo -e "  ${GREEN}HEALTHY${NC}  $2 ($1)"
    else
        echo -e "  ${RED}UNREACHABLE${NC} $2 ($1)"
    fi
}

echo "=========================================="
echo "  ObserverAI Stack Status"
echo "=========================================="

echo ""
echo "PROCESSES:"
check_bytewax

echo ""
echo "DOCKER:"
if docker ps --filter name=otel-collector --format '{{.Status}}' 2>/dev/null | grep -q "Up"; then
    echo -e "  ${GREEN}RUNNING${NC}  OTel Collector"
else
    echo -e "  ${RED}DOWN${NC}     OTel Collector"
fi

echo ""
echo "ENDPOINTS:"
check_http "http://localhost:3001/api/health" "API Gateway"
check_http "http://localhost:5000/api/health" "Quote Service"
check_http "http://localhost:4000/api/health" "Web Storefront"
check_http "http://localhost:8000/docs" "Dashboard Backend"
check_http "http://localhost:5173" "Frontend"

echo ""
echo "RABBITMQ:"
if curl -s --max-time 2 -u telemetry:telemetry_password "http://localhost:15672/api/overview" > /dev/null 2>&1; then
    echo -e "  ${GREEN}RUNNING${NC}  RabbitMQ Management (http://localhost:15672)"
    QUEUE_INFO=$(curl -s -u telemetry:telemetry_password "http://localhost:15672/api/queues/%2F/otel-telemetry" 2>/dev/null)
    if echo "$QUEUE_INFO" | "$PY" -c "import sys,json; d=json.load(sys.stdin); print(f'  Messages: {d[\"messages\"]}, Consumers: {d[\"consumers\"]}')" 2>/dev/null; then
        true
    else
        echo -e "  ${YELLOW}WARN${NC}     otel-telemetry queue not found"
    fi
else
    echo -e "  ${RED}DOWN${NC}     RabbitMQ Management"
fi

echo ""
echo "=========================================="
