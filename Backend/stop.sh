#!/bin/bash

# ObserverAI Stop Script
# Cleanly shuts down all services

echo "Stopping ObserverAI Stack..."

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PIDS_DIR="$PROJECT_DIR/.pids"

if [ -f "$PROJECT_DIR/venv/Scripts/python.exe" ]; then
    PY="$PROJECT_DIR/venv/Scripts/python.exe"
else
    PY="$PROJECT_DIR/venv/bin/python"
fi

kill_pid() {
    # $1 = pid, $2 = friendly name. Uses taskkill /T on Windows since a PID
    # captured via `$!` in Git Bash can be an MSYS-internal id that doesn't
    # resolve through plain `kill`, especially after an exec chain.
    local pid="$1" name="$2"
    if [ -z "$pid" ]; then
        echo "  $name not running."
        return
    fi
    if command -v taskkill >/dev/null 2>&1 && taskkill //PID "$pid" //T //F >/dev/null 2>&1; then
        echo "  $name stopped (pid $pid)."
    elif kill -9 "$pid" 2>/dev/null; then
        echo "  $name stopped (pid $pid)."
    else
        echo "  $name not running."
    fi
}

# Find the real PID listening on a TCP port (authoritative on Windows,
# unlike the PID recorded by `$!` at start time).
pid_on_port() {
    if command -v netstat >/dev/null 2>&1; then
        netstat -ano 2>/dev/null | grep -E ":$1[[:space:]]" | grep LISTENING | awk '{print $NF}' | head -1
    elif command -v lsof >/dev/null 2>&1; then
        lsof -ti:"$1" 2>/dev/null | head -1
    fi
}

stop_by_port() {
    # $1 = port, $2 = friendly name
    kill_pid "$(pid_on_port "$1")" "$2"
}

stop_by_pidfile() {
    # $1 = pid file, $2 = friendly name (used for services with no fixed port, e.g. bytewax)
    local pid=""
    [ -f "$PIDS_DIR/$1" ] && pid=$(cat "$PIDS_DIR/$1")
    kill_pid "$pid" "$2"
    rm -f "$PIDS_DIR/$1"
}

echo "[1/6] Stopping Microservices..."
stop_by_port 3001 "API Gateway"
stop_by_port 5000 "Quote Service"
stop_by_port 4000 "Web Storefront"
rm -f "$PIDS_DIR/gateway.pid" "$PIDS_DIR/quote.pid" "$PIDS_DIR/storefront.pid"

echo "[2/6] Stopping Bytewax Stream Processor..."
stop_by_pidfile "bytewax.pid" "Bytewax"

echo "[3/6] Stopping Dashboard Backend..."
stop_by_port 8000 "Backend"
rm -f "$PIDS_DIR/backend.pid"

echo "[4/6] Stopping Dashboard Frontend..."
stop_by_port 5173 "Frontend"
rm -f "$PIDS_DIR/frontend.pid"

echo "[5/6] Stopping OTel Collector..."
cd "$PROJECT_DIR/infra/otel-collector"
docker compose down 2>/dev/null && echo "  OTel Collector stopped." || echo "  OTel Collector not running."
# Note: RabbitMQ runs as a local/native service and is left running.

echo "[6/6] Cleaning up stale log files & telemetry DB..."
rm -f "$PROJECT_DIR/dashboard/backend/backend_p5.log"
rm -f "$PROJECT_DIR/stream-processor/bytewax_p5.log"
rm -f "$PROJECT_DIR/microservices/api-gateway/gateway.log"
rm -f "$PROJECT_DIR/microservices/quote-service/quote_service.log"
rm -f "$PROJECT_DIR/microservices/web-storefront/storefront.log"
rm -f "$PROJECT_DIR/dashboard/frontend/frontend.log"
rm -f "$PROJECT_DIR/dashboard/backend/telemetry.db"
echo "  telemetry.db cleared."

echo "--------------------------------------------------"
echo "All services stopped."
echo "--------------------------------------------------"
