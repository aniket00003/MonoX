import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

function GlassPanel({ title, subtitle, children, rightSlot }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">{title}</div>
          {subtitle ? (
            <div className="mt-0.5 text-xs text-white/55">{subtitle}</div>
          ) : null}
        </div>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
      <div className="h-[260px]">{children}</div>
    </div>
  );
}

function tooltipStyle() {
  return {
    background: "rgba(2,6,23,0.85)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 12
  };
}

export function RequestsChart({ data }) {
  return (
    <GlassPanel
      title="Requests/sec"
      subtitle="60s sliding window · real-time ingest"
      rightSlot={<span className="text-xs text-cyan-200/90">Area</span>}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="rpsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="t"
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={42}
          />
          <Tooltip
            contentStyle={tooltipStyle()}
            labelStyle={{ color: "rgba(255,255,255,0.7)" }}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="url(#rpsFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </GlassPanel>
  );
}

export function LatencyChart({ data }) {
  return (
    <GlassPanel
      title="Average Latency (ms)"
      subtitle="Spikes indicate tail amplification"
      rightSlot={<span className="text-xs text-violet-200/90">Line</span>}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="t"
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={42}
          />
          <Tooltip
            contentStyle={tooltipStyle()}
            labelStyle={{ color: "rgba(255,255,255,0.7)" }}
          />
          <Line
            type="monotone"
            dataKey="v"
            stroke="#a78bfa"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </GlassPanel>
  );
}

export function ErrorRateChart({ data }) {
  return (
    <GlassPanel
      title="Error Rate (%)"
      subtitle="Red peaks correlate with incident windows"
      rightSlot={<span className="text-xs text-rose-200/90">Line</span>}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="t"
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={42}
          />
          <Tooltip
            contentStyle={tooltipStyle()}
            labelStyle={{ color: "rgba(255,255,255,0.7)" }}
          />
          <Line
            type="monotone"
            dataKey="v"
            stroke="#fb7185"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </GlassPanel>
  );
}

