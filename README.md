# MonoX

MonoX helps developers investigate slow or failing API requests across microservices. It collects telemetry from instrumented services, flags unusual behavior, and surfaces incidents in a dashboard.

## How an investigation works

Suppose an API route slows down. An operator can start with the dashboard’s **P99 latency** to see how the slowest requests are behaving, then inspect the incident stream to see which detector fired. One detector looks for a rise in the number of database calls associated with a request. That gives the operator a specific lead to investigate in the trace.

## Explore the project

| Start here | What you’ll find |
|---|---|
| [Frontend demo](Frontend/) | A standalone React dashboard with simulated traffic. Use it to explore latency charts, dependency health, and incident cards. |
| [Backend and full-stack setup](Backend/) | Instructions for starting the telemetry pipeline, generating traffic, and following incidents through the live system. |
| [Project documentation](Documentation/) | The requirements specification, project report, research paper, and presentation. |

## How telemetry reaches the dashboard

1. **OpenTelemetry** collects traces, metrics, and logs from instrumented services.
2. **RabbitMQ** carries telemetry to a **Bytewax** stream processor.
3. The processor applies rules and anomaly-detection models to identify patterns such as unusual latency or downstream failures.
4. **FastAPI and WebSockets** deliver updates to the live dashboard. The backend also supports Gemini-assisted root-cause analysis.
