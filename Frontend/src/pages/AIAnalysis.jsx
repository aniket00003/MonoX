import { AnimatePresence } from "framer-motion";
import RCACard from "../components/RCACard.jsx";
import { motion } from "framer-motion";
import { Bot, CornerDownRight } from "lucide-react";

function AssistantPanel({ incident }) {
  const status = incident
    ? "Incident detected — generating RCA…"
    : "Standing by. Monitoring traces + metrics.";
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10">
            <Bot className="h-5 w-5 text-cyan-200" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">ObserveX Assistant</div>
            <div className="mt-1 text-xs text-white/55">
              ChatGPT-like panel · auto RCA cards on incidents
            </div>
          </div>
        </div>
        <div className="text-xs text-white/55">
          {incident ? incident.type : "No active incident"}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.55)]" />
          <div className="min-w-0">
            <div className="text-sm text-white/80">{status}</div>
            <div className="mt-2 text-xs text-white/55">
              I correlate: latency drift, error bursts, dependency edge health, and structural detectors.
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <div className="text-xs font-semibold uppercase tracking-wide text-white/45">
          Ask (demo)
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-black/25 px-3 py-2 ring-1 ring-white/10">
          <CornerDownRight className="h-4 w-4 text-white/45" />
          <input
            disabled
            placeholder="Type a question… (disabled in demo)"
            className="w-full bg-transparent text-sm text-white/70 placeholder:text-white/40 outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export default function AIAnalysis({ sim }) {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <div className="xl:col-span-1">
        <AssistantPanel incident={sim.incident} />
      </div>
      <div className="xl:col-span-2">
        <div className="glass rounded-2xl p-4">
          <div className="text-sm font-semibold text-white">RCA Feed</div>
          <div className="mt-1 text-xs text-white/55">
            Cards slide in from the right when incidents occur.
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <AnimatePresence initial={false}>
            {sim.rca.map((rca) => (
              <RCACard key={rca.id} rca={rca} />
            ))}
          </AnimatePresence>
          {!sim.rca.length ? (
            <motion.div
              className="glass rounded-2xl p-6 text-center text-sm text-white/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              No RCA cards yet. An incident will be injected every 20–30 seconds.
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

