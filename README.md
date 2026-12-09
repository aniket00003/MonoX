# MonoX

MonoX helps developers investigate slow or failing API requests across microservices. It collects telemetry from instrumented services, flags unusual behavior, and surfaces incidents in a dashboard.

[Run the frontend demo](Frontend/#run-locally) · [Set up the full stack](Backend/#setup)

[![ObserveX demo dashboard showing requests per second, a latency spike, and error rate](Documentation/dashboard-demo.png)](Documentation/dashboard-demo.png)

*Simulated traffic in the standalone frontend. Select the image for a full-size view.*

<details>
<summary>What happens when an API slows down?</summary>

1. In the full stack, check **P99 latency** to see whether the slowest requests are taking longer.
2. Check the incident stream for the same time window. A database fan-out alert indicates that a request made more downstream calls than expected.
3. Inspect the trace for repeated database calls and their durations to see whether they explain the delay.

</details>

## Explore the project

| Start here | What you’ll find |
|---|---|
| [Frontend demo](Frontend/) | A standalone React dashboard with simulated traffic. Use it to explore latency charts, dependency health, and incident cards. |
| [Backend and full-stack setup](Backend/) | Instructions for starting the telemetry pipeline, generating traffic, and following incidents through the live system. |
| [Project documentation](Documentation/) | The requirements specification, project report, research paper, and presentation. |

## How telemetry reaches the dashboard

```mermaid
flowchart TD
    A[Instrumented services] -->|Telemetry| B[OpenTelemetry Collector]
    B --> C[RabbitMQ]
    C --> D[Bytewax stream processor]
    D -->|Scored traces and anomalies| E[FastAPI backend]
    E -->|Store| F[(SQLite)]
    E -->|WebSocket updates| G[Live dashboard]
```

1. **OpenTelemetry** collects traces, metrics, and logs from instrumented services.
2. **RabbitMQ** carries telemetry to a **Bytewax** stream processor.
3. The processor applies rules and anomaly-detection models to identify patterns such as unusual latency or downstream failures.
4. **FastAPI and WebSockets** deliver updates to the live dashboard. The backend also supports Gemini-assisted root-cause analysis.
