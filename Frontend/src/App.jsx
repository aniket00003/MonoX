import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Traces from "./pages/Traces.jsx";
import AnomalyEngine from "./pages/AnomalyEngine.jsx";
import AIAnalysis from "./pages/AIAnalysis.jsx";
import ServiceHealth from "./pages/ServiceHealth.jsx";
import Security from "./pages/Security.jsx";
import LiveTraffic from "./pages/LiveTraffic.jsx";
import { setEnvironment, startSimulator, subscribe } from "./data/simulator.js";

function PageShell({ children }) {
  return (
    <div className="grid-bg min-h-full">
      <div className="mx-auto max-w-[1400px] px-5 py-5">{children}</div>
    </div>
  );
}

function NotificationFeed({ items }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="text-sm font-semibold text-white">Signals</div>
      <div className="mt-1 text-xs text-white/55">
        Notifications appear on incidents and anomaly escalation.
      </div>
      <div className="mt-3 space-y-2">
        {(items || []).slice(0, 6).map((n) => (
          <div
            key={n.id}
            className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white/80 truncate">
                  {n.title}
                </div>
                <div className="mt-1 text-xs text-white/55">{n.detail}</div>
              </div>
              <div className="text-[11px] text-white/45">{n.ts}</div>
            </div>
          </div>
        ))}
        {!items?.length ? (
          <div className="rounded-xl bg-white/5 p-3 text-xs text-white/55 ring-1 ring-white/10">
            No signals yet. Wait ~20–30s for the first incident injection.
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("overview");
  const [query, setQuery] = useState("");
  const [sim, setSim] = useState(null);

  useEffect(() => {
    startSimulator();
    const unsub = subscribe(setSim);
    return () => unsub();
  }, []);

  const page = useMemo(() => {
    if (!sim) return null;
    if (active === "overview") return <Dashboard sim={sim} />;
    if (active === "live") return <LiveTraffic sim={sim} />;
    if (active === "traces") return <Traces sim={sim} query={query} />;
    if (active === "anomaly") return <AnomalyEngine sim={sim} />;
    if (active === "ai") return <AIAnalysis sim={sim} />;
    if (active === "health") return <ServiceHealth sim={sim} />;
    if (active === "security") return <Security sim={sim} />;
    return <Dashboard sim={sim} />;
  }, [active, sim, query]);

  if (!sim) {
    return (
      <div className="grid min-h-screen place-items-center bg-obs-bg text-white">
        <div className="glass rounded-2xl p-6 text-center">
          <div className="text-sm font-semibold">ObserveX</div>
          <div className="mt-1 text-xs text-white/55">Starting simulation engine…</div>
          <div className="mt-4 h-2 w-72 overflow-hidden rounded-full bg-white/8 ring-1 ring-white/10">
            <div className="h-full w-1/2 animate-pulse bg-cyan-400/60" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obs-bg text-obs-text">
      <div className="flex h-screen overflow-hidden">
        <Sidebar active={active} onChange={setActive} />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Navbar
            env={sim.env}
            clock={sim.clock}
            notificationsCount={sim.notifications?.length || 0}
            onEnvChange={(e) => setEnvironment(e)}
            onSearch={(q) => setQuery(q)}
          />

          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div className="min-w-0 flex-1 overflow-y-auto">
              <PageShell>{page}</PageShell>
            </div>
            <div className="hidden w-[360px] shrink-0 border-l border-white/10 bg-black/20 p-4 xl:block overflow-y-auto">
              <NotificationFeed items={sim.notifications} />
              <div className="mt-4 glass rounded-2xl p-4">
                <div className="text-sm font-semibold text-white">Context</div>
                <div className="mt-2 text-xs text-white/55 space-y-1">
                  <div>
                    <span className="text-white/70 font-semibold">Environment:</span>{" "}
                    {sim.env}
                  </div>
                  <div>
                    <span className="text-white/70 font-semibold">Incident:</span>{" "}
                    {sim.incident ? sim.incident.type : "None"}
                  </div>
                  <div>
                    <span className="text-white/70 font-semibold">Ensemble:</span>{" "}
                    {sim.metrics.ensembleScore.toFixed(2)} · {sim.anomalyEngine.ensemble.risk}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

