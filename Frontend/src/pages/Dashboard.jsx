import { Gauge, Layers, Timer, TriangleAlert, Boxes } from "lucide-react";
import MetricCard from "../components/MetricCard.jsx";
import {
  RequestsChart,
  LatencyChart,
  ErrorRateChart
} from "../components/Charts.jsx";
import RequestTable from "../components/RequestTable.jsx";
import { motion } from "framer-motion";

function GaugeRing({ value }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  const dash = c * pct;
  const color = pct > 0.72 ? "#fb7185" : pct > 0.42 ? "#facc15" : "#34d399";
  return (
    <div className="grid place-items-center">
      <svg width="54" height="54" viewBox="0 0 54 54">
        <circle
          cx="27"
          cy="27"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="6"
        />
        <motion.circle
          cx="27"
          cy="27"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform="rotate(-90 27 27)"
          initial={false}
          animate={{ strokeDasharray: `${dash} ${c - dash}` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 10px rgba(34,211,238,0.25))" }}
        />
        <text
          x="27"
          y="30"
          textAnchor="middle"
          fontSize="11"
          fill="rgba(255,255,255,0.75)"
          fontWeight="700"
        >
          {Math.round(pct * 100)}
        </text>
      </svg>
      <div className="text-[11px] text-white/55">Ensemble</div>
    </div>
  );
}

export default function Dashboard({ sim }) {
  const m = sim.metrics;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          title="Requests/sec"
          value={m.rps}
          format="int"
          subtitle="Ingest + edge sampled"
          icon={Layers}
          accent="from-cyan-500/30 to-blue-500/10"
        />
        <MetricCard
          title="Average Latency"
          value={m.latency}
          format="ms"
          subtitle="p50 steady · tails volatile"
          icon={Timer}
          accent="from-violet-500/30 to-indigo-500/10"
        />
        <MetricCard
          title="Error Rate"
          value={m.errorRate}
          format="pct"
          subtitle="Transport + application"
          icon={TriangleAlert}
          accent="from-rose-500/30 to-orange-500/10"
        />
        <MetricCard
          title="Active Services"
          value={m.activeServices}
          format="int"
          subtitle="OTel instrumented"
          icon={Boxes}
          accent="from-emerald-500/25 to-teal-500/10"
        />
        <MetricCard
          title="Ensemble Score"
          value={m.ensembleScore}
          format="float2"
          subtitle="Multi-model anomaly index"
          icon={Gauge}
          accent="from-fuchsia-500/25 to-cyan-500/10"
          rightSlot={<GaugeRing value={m.ensembleScore} />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RequestsChart data={sim.charts.rps} />
        </div>
        <div className="grid grid-cols-1 gap-4">
          <LatencyChart data={sim.charts.latency} />
          <ErrorRateChart data={sim.charts.errorRate} />
        </div>
      </div>

      {sim.incident ? (
        <motion.div
          className="glass rounded-2xl p-4 ring-1 ring-rose-500/20"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-rose-200/80">
                Incident in progress
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                {sim.incident.type}
              </div>
              <div className="mt-1 text-xs text-white/55">
                Anomaly engine correlating traces, metrics and dependency graph.
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                Severity
              </div>
              <div className="mt-1 inline-flex items-center rounded-full bg-rose-500/15 px-2 py-0.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/25">
                {sim.incident.severity}
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}

      <RequestTable rows={sim.requestStream} />
    </div>
  );
}

