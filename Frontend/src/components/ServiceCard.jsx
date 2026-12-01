import { motion } from "framer-motion";

function barColor(status) {
  if (status === "Critical") return "bg-rose-400";
  if (status === "Warning") return "bg-yellow-300";
  return "bg-emerald-300";
}

function pill(status) {
  if (status === "Critical")
    return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25";
  if (status === "Warning")
    return "bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-500/25";
  return "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25";
}

function Metric({ label, value, suffix, status }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="text-sm font-semibold text-white">
          {value}
          {suffix}
        </div>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8 ring-1 ring-white/10">
          <motion.div
            className={`h-full ${barColor(status)}`}
            initial={false}
            animate={{ width: `${Math.max(2, Math.min(100, value))}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ServiceCard({ svc }) {
  return (
    <motion.div
      layout
      className="glass rounded-2xl p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">{svc.name}</div>
          <div className="mt-1">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${pill(
                svc.status
              )}`}
            >
              {svc.status}
            </span>
          </div>
        </div>
        <div className="text-[11px] text-white/45">
          <span className="text-white/60">err</span>{" "}
          <span className="font-semibold text-white">{svc.err.toFixed(1)}%</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Metric label="CPU" value={Math.round(svc.cpu)} suffix="%" status={svc.status} />
        <Metric label="Mem" value={Math.round(svc.mem)} suffix="%" status={svc.status} />
        <Metric label="Latency" value={Math.round(svc.latency)} suffix="ms" status={svc.status} />
        <Metric label="RPS" value={Math.round(svc.rps)} suffix="" status={svc.status} />
      </div>
    </motion.div>
  );
}

