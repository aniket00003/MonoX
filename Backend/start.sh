#!/bin/bash

# ObserverAI Master Startup Script
# This script starts the entire forensics-ready telemetry stack.
# Works on Linux/macOS (venv/bin) and Windows Git Bash (venv/Scripts).

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PIDS_DIR="$PROJECT_DIR/.pids"
mkdir -p "$PIDS_DIR"

if [ -f "$PROJECT_DIR/venv/Scripts/python.exe" ]; then
    PY="$PROJECT_DIR/venv/Scripts/python.exe"
else
    PY="$PROJECT_DIR/venv/bin/python"
fi
export PYTHONIOENCODING=utf-8

echo "🐇 [1/6] Checking local RabbitMQ (native service, port 5672/15672)..."
for i in $(seq 1 30); do
    if curl -s --max-time 2 -u telemetry:telemetry_password "http://localhost:15672/api/overview" > /dev/null 2>&1; then
        echo "✅ RabbitMQ is up."
        break
    fi
    if [ "$i" -eq 30 ]; then
        echo "❌ RabbitMQ not reachable on localhost:5672/15672. Start the local RabbitMQ service first."
    fi
    sleep 1
done

echo "🚀 [2/6] Starting OTel Collector..."
cd "$PROJECT_DIR/infra/otel-collector"
docker compose down
docker compose up -d

# Declare the telemetry stream queue via Python AMQP (idempotent; the
# stream processor would also declare it on first connect).
PYTHONIOENCODING=utf-8 "$PY" -c "
import pika
try:
    connection = pika.BlockingConnection(pika.ConnectionParameters(
        host='localhost',
        credentials=pika.PlainCredentials('telemetry', 'telemetry_password')
    ))
    channel = connection.channel()
    channel.queue_declare(queue='otel-telemetry', durable=True, arguments={'x-queue-type': 'stream'})
    print('✅ Queue otel-telemetry declared successfully.')
    connection.close()
except Exception as e:
    print(f'❌ Failed to declare queue: {e}')
"

echo "🧠 [3/6] Starting Dashboard Backend..."
cd "$PROJECT_DIR/dashboard/backend"
nohup "$PY" "$PROJECT_DIR/dashboard/backend/main.py" > backend_p5.log 2>&1 &
echo $! > "$PIDS_DIR/backend.pid"
echo "✅ Dashboard Backend started on port 8000 (pid $(cat "$PIDS_DIR/backend.pid"))."

echo "🌊 [4/6] Starting Bytewax Stream Processor..."
cd "$PROJECT_DIR/stream-processor"
nohup "$PY" -m bytewax.run dataflow:flow > bytewax_p5.log 2>&1 &
echo $! > "$PIDS_DIR/bytewax.pid"
echo "✅ Bytewax Stream Processor active (pid $(cat "$PIDS_DIR/bytewax.pid"))."

echo "🏭 [5/6] Starting Instrumented Microservices..."
# API Gateway
cd "$PROJECT_DIR/microservices/api-gateway"
OTEL_SERVICE_NAME=api-gateway nohup "$PROJECT_DIR/instrumentation/node-wrapper/run_instrumented.sh" node "$PROJECT_DIR/microservices/api-gateway/index.js" > gateway.log 2>&1 &
echo $! > "$PIDS_DIR/gateway.pid"

# Quote Service
cd "$PROJECT_DIR/microservices/quote-service"
OTEL_SERVICE_NAME=python-service nohup "$PROJECT_DIR/instrumentation/python-wrapper/run_instrumented.sh" "$PY" "$PROJECT_DIR/microservices/quote-service/main.py" > quote_service.log 2>&1 &
echo $! > "$PIDS_DIR/quote.pid"

# Web Storefront (example third-party site onboarded with zero code changes)
cd "$PROJECT_DIR/microservices/web-storefront"
if [ ! -d "node_modules" ]; then
  npm install
fi
OTEL_SERVICE_NAME=web-storefront nohup "$PROJECT_DIR/instrumentation/node-wrapper/run_instrumented.sh" node "$PROJECT_DIR/microservices/web-storefront/index.js" > storefront.log 2>&1 &
echo $! > "$PIDS_DIR/storefront.pid"
echo "✅ Microservices started with Auto-Instrumentation."

echo "🖥️  [6/6] Starting Dashboard Frontend..."
cd "$PROJECT_DIR/dashboard/frontend"
if [ ! -d "node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  npm install
fi
nohup npm run dev > frontend.log 2>&1 &
echo $! > "$PIDS_DIR/frontend.pid"
echo "✅ Dashboard Frontend starting on port 5173."

echo "--------------------------------------------------"
echo "✨ ObserverAI Premium Stack is LIVE!"
echo "Dashboard: http://localhost:5173"
echo "Backend API: http://localhost:8000/docs"
echo "RabbitMQ Mgmt: http://localhost:15672 (telemetry/telemetry_password)"
echo ""
echo "Generate traffic with: ./traffic.sh [duration] [mode] [rps]"
echo "  e.g., ./traffic.sh 60 mixed 3"
echo "--------------------------------------------------"
