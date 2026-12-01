import AnomalyCard from "../components/AnomalyCard.jsx";
import { motion } from "framer-motion";

function riskTone(risk) {
  if (risk === "High") return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25";
  if (risk === "Medium") return "bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-500/25";
  return "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25";
}

function MiniSpark({ values }) {
  const pts = (values || []).slice(-24);
  const w = 160;
  const h = 40;
  const path = pts
    .map((v, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * w;
      const y = h - v * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-10 w-full">
      <path d={path} fill="none" stroke="rgba(34,211,238,0.9)" strokeWidth="2" />
    </svg>
  );
}

function DetectorCard({ d }) {
  return (
    <motion.div
      layout
      className="glass rounded-2xl p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">{d.name}</div>
          <div className="mt-1 text-xs text-white/55">
            Last detection: <span className="text-white/75">{d.last || "—"}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
            Count
          </div>
          <div className="mt-1 text-lg font-semibold text-white">{d.count}</div>
          <div className="mt-1 text-[11px] text-white/55">{d.status}</div>
        </div>
      </div>
      <div className="mt-3 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 p-2">
        <MiniSpark values={d.spark} />
      </div>
    </motion.div>
  );
}

export default function AnomalyEngine({ sim }) {
  const models = sim.anomalyEngine.models;
  const ensemble = sim.anomalyEngine.ensemble;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          {models.map((m) => (
            <AnomalyCard
              key={m.name}
              name={m.name}
              score={m.score}
              status={m.status}
              spark={m.spark}
            />
          ))}
        </div>

        <div className="glass rounded-2xl p-4">
          <div className="text-sm font-semibold text-white">Ensemble Score</div>
          <div className="mt-1 text-xs text-white/55">
            Weighted blend of model scores + structural detectors
          </div>

          <div className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                  Score
                </div>
                <div className="mt-1 text-3xl font-semibold text-white">
                  {ensemble.score.toFixed(2)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                  Confidence
                </div>
                <div className="mt-1 text-xl font-semibold text-white">
                  {ensemble.confidence}%
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-white/55">Risk level</div>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${riskTone(
                  ensemble.risk
                )}`}
              >
                {ensemble.risk}
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8 ring-1 ring-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-400 via-yellow-300 to-rose-400"
                initial={false}
                animate={{ width: `${Math.round(ensemble.score * 100)}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          </div>

          <div className="mt-4 text-xs text-white/55">
            During incidents, ensemble score rises and model statuses flip to Watch/Alert.
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="text-sm font-semibold text-white">Structural Detectors</div>
        <div className="mt-1 text-xs text-white/55">
          Pattern-based detectors that explain “why” a metric drift is anomalous.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {sim.structuralDetectors.map((d) => (
          <DetectorCard key={d.name} d={d} />
        ))}
      </div>
    </div>
  );
}

