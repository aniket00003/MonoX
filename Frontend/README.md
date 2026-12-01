# ObserveX – Cognitive Observability Dashboard (Frontend-only Demo)

Enterprise-style observability dashboard demo with simulated real-time metrics, anomaly detection, dependency graph health and AI-powered RCA cards.

## Tech

- React + Vite (JavaScript)
- TailwindCSS
- Recharts
- Framer Motion
- Lucide icons
- No backend / no auth / no DB / no state libs (hooks only)

## Run locally

```bash
npm install
npm run dev
```

## Simulation

The simulation engine lives in `src/data/simulator.js` and uses `setInterval()`:

- **Every 500ms**: pushes a new trace row into the live stream
- **Every 1s**: updates metrics, charts, service health, anomaly model scores, detectors, security signals
- **Every 20–30s**: injects an incident (N+1, bimodal latency, dependency failure, RabbitMQ saturation, PII attack)

