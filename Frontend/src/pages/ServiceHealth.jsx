import ServiceCard from "../components/ServiceCard.jsx";
import DependencyGraph from "../components/DependencyGraph.jsx";

export default function ServiceHealth({ sim }) {
  const list = Object.values(sim.serviceHealth || {});
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="glass rounded-2xl p-4">
            <div className="text-sm font-semibold text-white">Service Health</div>
            <div className="mt-1 text-xs text-white/55">
              CPU/Mem/Latency/RPS/Error values update every second.
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {list.map((svc) => (
              <ServiceCard key={svc.name} svc={svc} />
            ))}
          </div>
        </div>
        <div>
          <DependencyGraph
            nodes={sim.dependencies.nodes}
            edges={sim.dependencies.edges}
          />
        </div>
      </div>
    </div>
  );
}

