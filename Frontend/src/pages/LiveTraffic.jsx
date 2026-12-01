import {
  RequestsChart,
  LatencyChart,
  ErrorRateChart
} from "../components/Charts.jsx";
import RequestTable from "../components/RequestTable.jsx";

export default function LiveTraffic({ sim }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RequestsChart data={sim.charts.rps} />
        </div>
        <div className="grid grid-cols-1 gap-4">
          <LatencyChart data={sim.charts.latency} />
          <ErrorRateChart data={sim.charts.errorRate} />
        </div>
      </div>
      <RequestTable rows={sim.requestStream} />
    </div>
  );
}

