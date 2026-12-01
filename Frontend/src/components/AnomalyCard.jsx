import { ResponsiveContainer, Line, LineChart } from "recharts";
import { motion } from "framer-motion";

function statusTone(status) {
  if (status === "Alert")
    return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25";
  if (status === "Watch")
    return "bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-500/25";
  return "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25";
}

export default function AnomalyCard({ name, score, status, spark }) {
  const data = (spark || []).map((v, i) => ({ i, v }));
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
          <div className="truncate text-sm font-semibold text-white">{name}</div>
          <div className="mt-1">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusTone(
                status
              )}`}
            >
              {status}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
            Score
          </div>
          <div className="mt-1 text-lg font-semibold text-white">
            {(Math.round(score * 100) / 100).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="mt-3 h-12 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <Line
              type="monotone"
              dataKey="v"
              stroke="#22d3ee"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

