#!/bin/bash

# Default Collector Endpoint (Switch to HTTP for better reliability)
COLLECTOR_ENDPOINT=${OTEL_EXPORTER_OTLP_ENDPOINT:-"http://localhost:4318"}
SERVICE_NAME=${OTEL_SERVICE_NAME:-"python-service"}

echo "Starting Python Service with OTel Instrumentation..."
echo "Service Name: $SERVICE_NAME"
echo "Collector: $COLLECTOR_ENDPOINT"

# Enable Log Auto-Instrumentation & Correlation
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
export OTEL_PYTHON_LOG_CORRELATION=true

# Export standard OTel vars
export OTEL_SERVICE_NAME=$SERVICE_NAME
export OTEL_EXPORTER_OTLP_ENDPOINT=$COLLECTOR_ENDPOINT
export OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"

# Run the application with auto-instrumentation
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

if [ -f "$PROJECT_DIR/venv/Scripts/python.exe" ]; then
    VENV_PYTHON="$PROJECT_DIR/venv/Scripts/python.exe"
else
    VENV_PYTHON="$PROJECT_DIR/venv/bin/python"
fi

# Invoke via the launcher script (calls the same opentelemetry-instrument
# entry point) instead of the generated venv/Scripts/*.exe shim, which
# some Windows environments (e.g. Device Guard / WDAC) refuse to execute.
exec "$VENV_PYTHON" "$SCRIPT_DIR/otel_launch.py" "$@"
