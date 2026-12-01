import { AnimatePresence, motion } from "framer-motion";

function latencyColor(ms) {
  if (ms < 150) return "text-emerald-300";
  if (ms < 500) return "text-yellow-300";
  if (ms < 1000) return "text-orange-300";
  return "text-rose-300";
}

function badge(status) {
  if (status >= 500)
    return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25";
  if (status >= 400)
    return "bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-500/25";
  return "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25";
}

function anomalyBadge(a) {
  if (a === "None") return "bg-white/5 text-white/60 ring-1 ring-white/10";
  if (a === "PII Density")
    return "bg-fuchsia-500/15 text-fuchsia-200 ring-1 ring-fuchsia-500/25";
  if (a === "Dependency Break")
    return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25";
  return "bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/25";
}

export default function RequestTable({ rows }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">
            Live Request Stream
          </div>
          <div className="mt-0.5 text-xs text-white/55">
            New row every 500ms · smooth insertion at top
          </div>
        </div>
        <div className="text-xs text-white/50">
          Showing latest {Math.min(rows.length, 18)}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
        <table className="w-full table-fixed">
          <thead className="bg-white/5">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-white/60">
              <th className="px-3 py-2 w-[84px]">Time</th>
              <th className="px-3 py-2 w-[160px]">Trace ID</th>
              <th className="px-3 py-2 w-[140px]">Service</th>
              <th className="px-3 py-2">Endpoint</th>
              <th className="px-3 py-2 w-[86px]">Latency</th>
              <th className="px-3 py-2 w-[72px]">Status</th>
              <th className="px-3 py-2 w-[86px]">Spans</th>
              <th className="px-3 py-2 w-[80px]">ML</th>
              <th className="px-3 py-2 w-[130px]">Anomaly</th>
            </tr>
          </thead>

          <motion.tbody layout className="divide-y divide-white/10">
            <AnimatePresence initial={false}>
              {rows.slice(0, 18).map((r) => (
                <motion.tr
                  key={r.traceId}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.18 }}
                  className="text-xs text-white/70 hover:bg-white/5"
                >
                  <td className="px-3 py-2 font-medium text-white/60">
                    {r.ts}
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-cyan-200/80 truncate">
                    {r.traceId}
                  </td>
                  <td className="px-3 py-2 truncate">{r.service}</td>
                  <td className="px-3 py-2 truncate text-white/60">
                    {r.endpoint}
                  </td>
                  <td
                    className={`px-3 py-2 font-semibold ${latencyColor(
                      r.latency
                    )}`}
                  >
                    {r.latency}ms
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-white/60">{r.spanCount}</td>
                  <td className="px-3 py-2 text-white/60">
                    {r.mlScore.toFixed(2)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${anomalyBadge(
                        r.anomaly
                      )}`}
                    >
                      {r.anomaly}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </motion.tbody>
        </table>
      </div>
    </div>
  );
}

