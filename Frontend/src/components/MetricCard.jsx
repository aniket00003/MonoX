import { motion } from "framer-motion";

function formatValue(value, format) {
  if (format === "ms") return `${Math.round(value)}ms`;
  if (format === "pct") return `${value.toFixed(1)}%`;
  if (format === "int") return `${Math.round(value)}`;
  if (format === "float2") return `${Math.round(value * 100) / 100}`;
  return `${value}`;
}

export default function MetricCard({
  title,
  value,
  format,
  subtitle,
  icon: Icon,
  accent = "from-cyan-500/30 to-indigo-500/10",
  rightSlot
}) {
  return (
    <motion.div
      layout
      className="glass relative overflow-hidden rounded-2xl p-4"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-white/70">
            {Icon ? (
              <span className="rounded-xl bg-white/8 p-1.5 ring-1 ring-white/10">
                <Icon className="h-4 w-4 text-white/80" />
              </span>
            ) : null}
            <span className="truncate">{title}</span>
          </div>

          <motion.div
            key={String(value)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="mt-2 text-2xl font-semibold tracking-tight text-white"
          >
            {formatValue(value, format)}
          </motion.div>

          {subtitle ? (
            <div className="mt-1 text-xs text-white/55">{subtitle}</div>
          ) : null}
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      <div className="pointer-events-none absolute -left-10 top-0 h-full w-40 rotate-12 bg-gradient-to-r from-transparent via-white/8 to-transparent opacity-70 blur-sm animate-shimmer" />
    </motion.div>
  );
}

