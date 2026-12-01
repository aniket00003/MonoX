import {
  Activity,
  BrainCircuit,
  ChartNoAxesCombined,
  Network,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Waypoints
} from "lucide-react";
import { motion } from "framer-motion";

const nav = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "live", label: "Live Traffic", icon: Waypoints },
  { id: "traces", label: "Traces", icon: ScanEye },
  { id: "anomaly", label: "Anomaly Engine", icon: ChartNoAxesCombined },
  { id: "ai", label: "AI RCA", icon: BrainCircuit },
  { id: "health", label: "Service Health", icon: Network },
  { id: "security", label: "Security Signals", icon: ShieldAlert }
];

export default function Sidebar({ active, onChange }) {
  return (
    <div className="h-full w-[280px] shrink-0 border-r border-white/10 bg-black/20">
      <div className="flex h-full flex-col px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="relative grid h-10 w-10 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10">
            <Sparkles className="h-5 w-5 text-cyan-300" />
            <div className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.8)]" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-wide text-white">
              ObserveX
            </div>
            <div className="text-xs text-white/55">Cognitive Observability</div>
          </div>
        </div>

        <div className="mt-6 space-y-1">
          {nav.map((item) => {
            const isActive = active === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                className={[
                  "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition",
                  isActive
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                ].join(" ")}
              >
                {isActive ? (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/10"
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  />
                ) : null}
                <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10 group-hover:bg-white/8">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
          <div className="text-xs font-medium text-white/70">SRE Mode</div>
          <div className="mt-1 text-xs text-white/55">
            Live sampling enabled. Adaptive anomaly thresholds active.
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-white/60">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.8)]" />
            Ingesting traces (simulated)
          </div>
        </div>
      </div>
    </div>
  );
}

