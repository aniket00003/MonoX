import { motion } from "framer-motion";
import { Download, Eye } from "lucide-react";

export default function RCACard({ rca }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="glass rounded-2xl p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-white/45">
            AI Root Cause Analysis
          </div>
          <div className="mt-1 text-sm font-semibold text-white">Root Cause</div>
          <div className="mt-1 text-sm text-white/70">{rca.rootCause}</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
            Confidence
          </div>
          <div className="mt-1 text-xl font-semibold text-white">
            {rca.confidence}%
          </div>
          <div className="mt-1 text-[11px] text-white/55">{rca.createdAt}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
            Affected Services
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {rca.affected.map((a) => (
              <span
                key={a}
                className="inline-flex items-center rounded-full bg-white/6 px-2 py-1 text-xs font-semibold text-white/70 ring-1 ring-white/10"
              >
                {a}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
            Suggested Fixes
          </div>
          <ul className="mt-2 space-y-1 text-sm text-white/70">
            {rca.fixes.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-300" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
              Predicted Risk
            </div>
            <div className="mt-1 text-white/70">{rca.risk}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
              Estimated MTTR
            </div>
            <div className="mt-1 text-white/70">{rca.mttr}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className="inline-flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 hover:bg-white/12">
          <Eye className="h-4 w-4" />
          View Trace
        </button>
        <button className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-500/25 hover:bg-cyan-500/20">
          <Download className="h-4 w-4" />
          Download Report
        </button>
      </div>
    </motion.div>
  );
}

