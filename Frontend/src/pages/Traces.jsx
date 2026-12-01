import RequestTable from "../components/RequestTable.jsx";

export default function Traces({ sim, query = "" }) {
  const q = (query || "").trim().toLowerCase();
  const rows = !q
    ? sim.requestStream
    : sim.requestStream.filter((r) => {
        return (
          r.traceId.toLowerCase().includes(q) ||
          r.service.toLowerCase().includes(q) ||
          r.endpoint.toLowerCase().includes(q) ||
          String(r.status).includes(q) ||
          (r.anomaly || "").toLowerCase().includes(q)
        );
      });
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="text-sm font-semibold text-white">Traces</div>
        <div className="mt-1 text-xs text-white/55">
          Use the navbar search to filter by trace ID, service, endpoint, status, or anomaly.
        </div>
      </div>
      <RequestTable rows={rows} />
    </div>
  );
}

