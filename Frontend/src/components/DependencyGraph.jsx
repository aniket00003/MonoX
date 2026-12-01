import { motion } from "framer-motion";

const nodePos = {
  Gateway: { x: 70, y: 90 },
  Auth: { x: 210, y: 40 },
  Quote: { x: 210, y: 140 },
  Redis: { x: 360, y: 40 },
  Postgres: { x: 360, y: 140 },
  RabbitMQ: { x: 210, y: 240 },
  "OTel Collector": { x: 70, y: 210 },
  Bytewax: { x: 360, y: 240 }
};

function edgeColor(status) {
  if (status === "Broken") return "#fb7185";
  if (status === "Slow") return "#facc15";
  return "#34d399";
}

function nodeTone(id, edges) {
  const touching = edges.filter((e) => e.from === id || e.to === id);
  if (touching.some((e) => e.status === "Broken"))
    return "ring-rose-500/25 bg-rose-500/10";
  if (touching.some((e) => e.status === "Slow"))
    return "ring-yellow-500/25 bg-yellow-500/10";
  return "ring-emerald-500/20 bg-emerald-500/10";
}

export default function DependencyGraph({ nodes, edges }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">Dependency Graph</div>
          <div className="mt-0.5 text-xs text-white/55">
            Pulsing connections · auto-recolor on incidents
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/55">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Healthy
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-yellow-300" />
            Slow
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            Broken
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-white/10 bg-black/20">
        <svg viewBox="0 0 430 290" className="h-[290px] w-full">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.8" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {edges.map((e, idx) => {
            const a = nodePos[e.from];
            const b = nodePos[e.to];
            if (!a || !b) return null;
            const c = edgeColor(e.status);
            return (
              <g key={`${e.from}-${e.to}-${idx}`}>
                <motion.line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={c}
                  strokeWidth="2.2"
                  strokeOpacity="0.55"
                  filter="url(#glow)"
                  animate={{ strokeOpacity: [0.35, 0.85, 0.35] }}
                  transition={{
                    duration: e.status === "Broken" ? 0.7 : 1.2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <motion.circle
                  cx={(a.x + b.x) / 2}
                  cy={(a.y + b.y) / 2}
                  r="2.8"
                  fill={c}
                  animate={{ opacity: [0.15, 1, 0.15], r: [2.2, 3.4, 2.2] }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (idx % 4) * 0.08
                  }}
                />
              </g>
            );
          })}

          {nodes.map((n) => {
            const p = nodePos[n.id];
            if (!p) return null;
            return (
              <g key={n.id}>
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r="20"
                  fill="rgba(255,255,255,0.06)"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                  animate={{ r: [19, 20.5, 19] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <foreignObject x={p.x - 64} y={p.y - 14} width="128" height="28">
                  <div
                    xmlns="http://www.w3.org/1999/xhtml"
                    className={[
                      "mx-auto w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold text-white/85",
                      "ring-1",
                      nodeTone(n.id, edges)
                    ].join(" ")}
                    style={{ textAlign: "center" }}
                  >
                    {n.id}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

