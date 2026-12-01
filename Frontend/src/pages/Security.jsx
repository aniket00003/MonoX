import { motion } from "framer-motion";
import { Shield, Siren, UserX } from "lucide-react";

function RiskMeter({ value }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  const dash = c * pct;
  const color = pct > 0.72 ? "#fb7185" : pct > 0.42 ? "#facc15" : "#34d399";
  return (
    <div className="grid place-items-center">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle
          cx="45"
          cy="45"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="10"
        />
        <motion.circle
          cx="45"
          cy="45"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform="rotate(-90 45 45)"
          initial={false}
          animate={{ strokeDasharray: `${dash} ${c - dash}` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 14px rgba(244,63,94,0.25))" }}
        />
        <text
          x="45"
          y="50"
          textAnchor="middle"
          fontSize="14"
          fill="rgba(255,255,255,0.80)"
          fontWeight="800"
        >
          {Math.round(pct * 100)}
        </text>
      </svg>
      <div className="text-[11px] text-white/55">Threat</div>
    </div>
  );
}

export default function Security({ sim }) {
  const sec = sim.security;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="glass rounded-2xl p-4 xl:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">Security Signals</div>
              <div className="mt-1 text-xs text-white/55">
                Offending IPs, PII density, animated risk meter.
              </div>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10">
              <Shield className="h-5 w-5 text-cyan-200" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                Requests/min
              </div>
              <div className="mt-1 text-2xl font-semibold text-white">
                {Math.round(sec.topIps.reduce((a, b) => a + b.rpm, 0))}
              </div>
              <div className="mt-1 text-xs text-white/55">top 5 combined</div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                PII density
              </div>
              <div className="mt-1 text-2xl font-semibold text-white">
                {Math.round(sec.piiDensity * 100)}%
              </div>
              <div className="mt-1 text-xs text-white/55">payload patterns</div>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-white">Risk Meter</div>
              <div className="mt-1 text-xs text-white/55">
                Threat score correlates with PII attack incidents.
              </div>
            </div>
            <RiskMeter value={sec.threatScore} />
          </div>

          <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-white/10">
            <table className="w-full table-fixed">
              <thead className="bg-white/5">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  <th className="px-3 py-2 w-[160px]">IP</th>
                  <th className="px-3 py-2 w-[140px]">Requests/min</th>
                  <th className="px-3 py-2 w-[140px]">PII density</th>
                  <th className="px-3 py-2">Threat score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {sec.topIps.map((r) => (
                  <tr key={r.ip} className="text-xs text-white/70 hover:bg-white/5">
                    <td className="px-3 py-2 font-mono text-[12px] text-white/75">
                      {r.ip}
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-2">
                        <Siren className="h-4 w-4 text-rose-300/70" />
                        <span className="font-semibold text-white">{Math.round(r.rpm)}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-2">
                        <UserX className="h-4 w-4 text-fuchsia-300/70" />
                        <span className="font-semibold text-white">
                          {Math.round(r.pii * 100)}%
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/8 ring-1 ring-white/10">
                          <motion.div
                            className="h-full bg-gradient-to-r from-emerald-400 via-yellow-300 to-rose-400"
                            initial={false}
                            animate={{ width: `${Math.round(r.threat * 100)}%` }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                          />
                        </div>
                        <div className="w-12 text-right font-semibold text-white">
                          {Math.round(r.threat * 100)}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

