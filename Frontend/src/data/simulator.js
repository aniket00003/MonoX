const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad2 = (n) => String(n).padStart(2, "0");

function nowTime() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function idHex(len = 16) {
  const chars = "abcdef0123456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

const services = [
  "API Gateway",
  "Auth Service",
  "Quote Service",
  "Payment Service",
  "Recommendation Service",
  "Redis",
  "RabbitMQ",
  "Postgres",
  "OTel Collector",
  "Bytewax"
];

const endpoints = [
  "GET /v1/quotes",
  "POST /v1/payments",
  "GET /v1/recommendations",
  "POST /v1/auth/login",
  "GET /v1/users/me",
  "GET /v1/health",
  "GET /v1/traces/search"
];

const backgroundAnomalies = [
  "N+1 Query",
  "Bimodal Latency",
  "Dependency Break",
  "PII Density"
];

const incidentTypes = [
  "N+1 Query Explosion",
  "Bimodal Latency Spike",
  "Dependency Failure",
  "RabbitMQ Saturation",
  "PII Density Attack"
];

const dependencyNodes = [
  "Gateway",
  "Auth",
  "Quote",
  "Redis",
  "Postgres",
  "RabbitMQ",
  "OTel Collector",
  "Bytewax"
];

const baseEdges = [
  ["Gateway", "Auth"],
  ["Gateway", "Quote"],
  ["Gateway", "RabbitMQ"],
  ["Auth", "Redis"],
  ["Quote", "Postgres"],
  ["Quote", "Redis"],
  ["RabbitMQ", "Bytewax"],
  ["Gateway", "OTel Collector"],
  ["OTel Collector", "Bytewax"]
];

const listeners = new Set();
let started = false;
let interval1s = null;
let interval500ms = null;

const state = {
  env: "Prod",
  clock: nowTime(),
  live: true,
  notifications: [],
  incident: null,
  metrics: {
    rps: 520,
    latency: 160,
    errorRate: 0.6,
    activeServices: 11,
    ensembleScore: 0.18
  },
  charts: {
    rps: [],
    latency: [],
    errorRate: []
  },
  requestStream: [],
  serviceHealth: {},
  dependencies: {
    nodes: dependencyNodes.map((n) => ({ id: n })),
    edges: baseEdges.map(([a, b]) => ({ from: a, to: b, status: "Healthy" }))
  },
  anomalyEngine: {
    models: [
      { name: "Isolation Forest", score: 0.14, status: "Stable", spark: [] },
      { name: "One-Class SVM", score: 0.1, status: "Stable", spark: [] },
      { name: "Autoencoder", score: 0.18, status: "Stable", spark: [] },
      { name: "HS-Trees", score: 0.12, status: "Stable", spark: [] },
      { name: "Local Outlier Factor", score: 0.16, status: "Stable", spark: [] }
    ],
    ensemble: {
      score: 0.18,
      confidence: 71,
      risk: "Low"
    }
  },
  structuralDetectors: [
    { name: "N+1 Query Detector", status: "Idle", count: 0, last: null, spark: [] },
    { name: "Bimodal Latency Detector", status: "Idle", count: 0, last: null, spark: [] },
    { name: "Dependency Chain Break", status: "Idle", count: 0, last: null, spark: [] },
    { name: "PII Density Detector", status: "Idle", count: 0, last: null, spark: [] }
  ],
  rca: [],
  security: {
    piiDensity: 0.08,
    threatScore: 0.17,
    topIps: [
      { ip: "45.13.9.21", rpm: 820, pii: 0.05, threat: 0.18 },
      { ip: "103.22.4.16", rpm: 640, pii: 0.1, threat: 0.24 },
      { ip: "172.19.3.8", rpm: 510, pii: 0.02, threat: 0.12 },
      { ip: "201.44.78.90", rpm: 430, pii: 0.06, threat: 0.2 },
      { ip: "8.8.8.8", rpm: 380, pii: 0.01, threat: 0.09 }
    ]
  }
};

function pushNotif(n) {
  state.notifications.unshift(n);
  state.notifications = state.notifications.slice(0, 8);
}

function emit() {
  state.clock = nowTime();
  for (const cb of listeners) cb(getSnapshot());
}

function initServiceHealth() {
  const out = {};
  for (const s of services) {
    out[s] = {
      name: s,
      cpu: rand(12, 55),
      mem: rand(18, 68),
      latency: rand(80, 420),
      rps: rand(25, 140),
      err: rand(0.1, 1.1),
      status: "Healthy"
    };
  }
  state.serviceHealth = out;
}

function initCharts() {
  const ts = Date.now();
  for (let i = 59; i >= 0; i--) {
    const t = new Date(ts - i * 1000);
    const label = `${pad2(t.getMinutes())}:${pad2(t.getSeconds())}`;
    state.charts.rps.push({ t: label, v: clamp(520 + rand(-80, 110), 300, 900) });
    state.charts.latency.push({ t: label, v: clamp(160 + rand(-40, 90), 80, 900) });
    state.charts.errorRate.push({ t: label, v: clamp(0.6 + rand(-0.2, 0.5), 0.2, 2.6) });
  }
}

function deriveStatus({ cpu, mem, latency, err }) {
  if (err > 3.5 || latency > 1600 || cpu > 92 || mem > 92) return "Critical";
  if (err > 1.8 || latency > 900 || cpu > 78 || mem > 80) return "Warning";
  return "Healthy";
}

let nextIncidentAt = Date.now() + rand(20000, 30000);

function buildRcaFromIncident(type) {
  const base = {
    id: `rca_${Date.now()}_${idHex(6)}`,
    createdAt: nowTime(),
    rootCause: "",
    confidence: 0,
    affected: [],
    fixes: [],
    risk: "",
    mttr: ""
  };
  const conf = (baseMin, baseMax) =>
    Math.round(clamp(rand(baseMin, baseMax), 80, 92));
  if (type === "N+1 Query Explosion") {
    return {
      ...base,
      rootCause: "Quote Service DB query explosion causing N+1 pattern (burst fan-out over Postgres).",
      confidence: conf(86, 92),
      affected: ["Gateway", "Quote Service", "Postgres"],
      fixes: ["Batch queries", "Add caching", "Enable pagination"],
      risk: "Potential cascading timeout in 4 minutes.",
      mttr: "2 min 12 sec"
    };
  }
  if (type === "Bimodal Latency Spike") {
    return {
      ...base,
      rootCause: "Recommendation Service exhibiting bimodal latency (cold cache + expensive feature fetch).",
      confidence: conf(82, 90),
      affected: ["Gateway", "Recommendation Service", "Redis"],
      fixes: ["Warm critical caches", "Tune TTL + eviction", "Add per-endpoint timeouts"],
      risk: "User-facing tail latency may breach SLO in 6 minutes.",
      mttr: "3 min 05 sec"
    };
  }
  if (type === "Dependency Failure") {
    return {
      ...base,
      rootCause: "Auth ↔ Redis dependency break (connection pool exhaustion causing auth failures).",
      confidence: conf(85, 92),
      affected: ["Gateway", "Auth Service", "Redis"],
      fixes: ["Increase pool size", "Enable circuit breaker", "Add retry w/ jitter"],
      risk: "Authentication outage likely to spread via retries within 2 minutes.",
      mttr: "1 min 40 sec"
    };
  }
  if (type === "RabbitMQ Saturation") {
    return {
      ...base,
      rootCause: "RabbitMQ saturation: consumer lag increased, leading to queue depth explosion and timeouts.",
      confidence: conf(83, 91),
      affected: ["Gateway", "RabbitMQ", "Bytewax"],
      fixes: ["Scale consumers", "Increase prefetch", "Backpressure producers"],
      risk: "Eventual API timeouts likely in ~5 minutes without backpressure.",
      mttr: "2 min 55 sec"
    };
  }
  return {
    ...base,
    rootCause: "PII density attack: elevated PII patterns in payloads with correlated threat score increase.",
    confidence: conf(84, 92),
    affected: ["Gateway", "OTel Collector", "Bytewax"],
    fixes: ["Enable request body scrubbing", "Add WAF rules", "Quarantine suspicious IPs"],
    risk: "Compliance exposure increasing; recommend immediate mitigation within 3 minutes.",
    mttr: "4 min 10 sec"
  };
}

function startIncident(type) {
  const id = `inc_${Date.now()}_${idHex(6)}`;
  const startedAt = Date.now();
  const durationMs = rand(9000, 14000);
  state.incident = {
    id,
    type,
    startedAt,
    endsAt: startedAt + durationMs,
    severity: type === "Dependency Failure" ? "Critical" : "High"
  };

  pushNotif({
    id: `n_${id}`,
    kind: "incident",
    ts: nowTime(),
    title: type,
    detail: "Anomaly engine detected correlated degradation across microservices."
  });

  const detectorMap = {
    "N+1 Query Explosion": "N+1 Query Detector",
    "Bimodal Latency Spike": "Bimodal Latency Detector",
    "Dependency Failure": "Dependency Chain Break",
    "RabbitMQ Saturation": "Dependency Chain Break",
    "PII Density Attack": "PII Density Detector"
  };
  const detectorName = detectorMap[type];
  state.structuralDetectors = state.structuralDetectors.map((d) =>
    d.name !== detectorName
      ? d
      : { ...d, status: "Firing", count: d.count + 1, last: nowTime() }
  );

  state.rca.unshift(buildRcaFromIncident(type));
  state.rca = state.rca.slice(0, 10);
}

function endIncident() {
  if (!state.incident) return;
  const ended = state.incident;
  state.incident = null;
  pushNotif({
    id: `n_res_${ended.id}`,
    kind: "resolved",
    ts: nowTime(),
    title: `${ended.type} resolved`,
    detail: "Signals returned to baseline. Continuing enhanced sampling for 2 minutes."
  });
  state.structuralDetectors = state.structuralDetectors.map((d) => ({ ...d, status: "Idle" }));
}

function updateSecurity(incidentBoost) {
  const jitter = (v, j = 0.03) => clamp(v + rand(-j, j), 0, 1);
  let piiDensity = jitter(state.security.piiDensity, 0.02);
  let threatScore = jitter(state.security.threatScore, 0.03);

  if (state.incident?.type === "PII Density Attack") {
    piiDensity = clamp(piiDensity + incidentBoost * 0.2, 0, 1);
    threatScore = clamp(threatScore + incidentBoost * 0.24, 0, 1);
  }

  const ips = state.security.topIps
    .map((x) => ({
      ...x,
      rpm: clamp(x.rpm + rand(-55, 65), 120, 1400),
      pii: clamp(x.pii + rand(-0.02, 0.03), 0, 1),
      threat: clamp(x.threat + rand(-0.03, 0.05), 0, 1)
    }))
    .sort((a, b) => b.threat - a.threat)
    .slice(0, 5);

  state.security = { ...state.security, piiDensity, threatScore, topIps: ips };
}

function tick1s() {
  const t = Date.now();
  if (!state.charts.rps.length) initCharts();
  if (!Object.keys(state.serviceHealth).length) initServiceHealth();

  if (!state.incident && t >= nextIncidentAt) {
    startIncident(pick(incidentTypes));
    nextIncidentAt = Date.now() + rand(20000, 30000);
  }
  if (state.incident && t >= state.incident.endsAt) endIncident();

  const incidentBoost = state.incident ? 1 : 0;

  let rps = clamp(state.metrics.rps + rand(-60, 70), 300, 900);
  let latency = clamp(state.metrics.latency + rand(-45, 65), 80, 900);
  let errorRate = clamp(state.metrics.errorRate + rand(-0.18, 0.3), 0.2, 2.6);

  if (state.incident) {
    const type = state.incident.type;
    if (type === "N+1 Query Explosion") {
      latency = clamp(latency + rand(750, 1500), 80, 2200);
      errorRate = clamp(errorRate + rand(0.8, 2.8), 0.2, 6);
      rps = clamp(rps - rand(60, 140), 300, 900);
    } else if (type === "Bimodal Latency Spike") {
      latency = clamp(latency + (Math.random() < 0.6 ? rand(900, 1500) : rand(0, 240)), 80, 2200);
      errorRate = clamp(errorRate + rand(0.2, 1.2), 0.2, 6);
    } else if (type === "Dependency Failure") {
      latency = clamp(latency + rand(500, 1200), 80, 2200);
      errorRate = clamp(errorRate + rand(1.8, 3.6), 0.2, 6);
      rps = clamp(rps - rand(80, 180), 300, 900);
    } else if (type === "RabbitMQ Saturation") {
      latency = clamp(latency + rand(280, 900), 80, 2200);
      errorRate = clamp(errorRate + rand(0.6, 2.0), 0.2, 6);
    } else if (type === "PII Density Attack") {
      errorRate = clamp(errorRate + rand(0.2, 1.0), 0.2, 6);
      rps = clamp(rps + rand(60, 160), 300, 900);
    }
  } else {
    if (Math.random() < 0.06) latency = clamp(latency + rand(1050, 1650), 80, 2200);
  }

  const stress =
    clamp((latency - 120) / 1800, 0, 1) * 0.55 +
    clamp((errorRate - 0.2) / 5.8, 0, 1) * 0.45;
  const ensembleScore = clamp(stress + incidentBoost * 0.12 + rand(-0.05, 0.05), 0, 1);
  const confidence = clamp(
    82 + ensembleScore * 10 + (incidentBoost ? 3 : 0) + rand(-3, 3),
    80,
    92
  );
  const risk = ensembleScore > 0.72 ? "High" : ensembleScore > 0.42 ? "Medium" : "Low";

  state.metrics = {
    rps: Math.round(rps),
    latency: Math.round(latency),
    errorRate: Math.round(errorRate * 10) / 10,
    activeServices: clamp(Math.round(11 + rand(-1, 1)), 10, 12),
    ensembleScore
  };

  state.anomalyEngine.models = state.anomalyEngine.models.map((m) => {
    const drift = rand(-0.06, 0.08) + (incidentBoost ? rand(0.05, 0.16) : 0);
    const score = clamp(m.score + drift, 0, 1);
    const spark = [...m.spark, score].slice(-24);
    const status = score > 0.72 ? "Alert" : score > 0.42 ? "Watch" : "Stable";
    return { ...m, score, spark, status };
  });

  state.anomalyEngine.ensemble = {
    score: ensembleScore,
    confidence: Math.round(confidence),
    risk
  };

  state.structuralDetectors = state.structuralDetectors.map((d) => {
    const v = clamp(
      (d.status === "Firing" ? rand(0.55, 1) : rand(0.04, 0.22)) + incidentBoost * rand(0, 0.2),
      0,
      1
    );
    return { ...d, spark: [...d.spark, v].slice(-24) };
  });

  const sh = { ...state.serviceHealth };
  for (const name of Object.keys(sh)) {
    const svc = sh[name];
    const baseLat = clamp(svc.latency + rand(-35, 55), 40, 1600);
    const baseErr = clamp(svc.err + rand(-0.15, 0.25), 0, 6);
    const baseCpu = clamp(svc.cpu + rand(-3.5, 4.5), 5, 99);
    const baseMem = clamp(svc.mem + rand(-3.0, 4.2), 5, 99);
    const baseRps = clamp(svc.rps + rand(-12, 15), 0, 320);

    let cpu = baseCpu;
    let mem = baseMem;
    let latency2 = baseLat;
    let err = baseErr;
    let rps2 = baseRps;

    if (state.incident) {
      const type = state.incident.type;
      const isQuote = name === "Quote Service" || name === "Postgres";
      const isAuth = name === "Auth Service" || name === "Redis";
      const isMq = name === "RabbitMQ" || name === "Bytewax";

      if (type === "N+1 Query Explosion" && isQuote) {
        latency2 = clamp(latency2 + rand(600, 1400), 40, 2200);
        err = clamp(err + rand(0.8, 2.8), 0, 6);
        cpu = clamp(cpu + rand(12, 24), 5, 99);
      }
      if (type === "Bimodal Latency Spike" && name === "Recommendation Service") {
        latency2 = clamp(latency2 + (Math.random() < 0.55 ? rand(900, 1500) : rand(0, 240)), 40, 2200);
        cpu = clamp(cpu + rand(7, 18), 5, 99);
      }
      if (type === "Dependency Failure" && isAuth) {
        err = clamp(err + rand(2.0, 3.8), 0, 6);
        latency2 = clamp(latency2 + rand(500, 1200), 40, 2200);
        cpu = clamp(cpu + rand(10, 20), 5, 99);
      }
      if (type === "RabbitMQ Saturation" && isMq) {
        latency2 = clamp(latency2 + rand(300, 900), 40, 2200);
        cpu = clamp(cpu + rand(8, 18), 5, 99);
        mem = clamp(mem + rand(6, 14), 5, 99);
      }
      if (type === "PII Density Attack" && name === "API Gateway") {
        rps2 = clamp(rps2 + rand(30, 90), 0, 320);
        err = clamp(err + rand(0.3, 1.4), 0, 6);
      }
    }

    const status = deriveStatus({ cpu, mem, latency: latency2, err });
    sh[name] = { ...svc, cpu, mem, latency: latency2, err, rps: rps2, status };
  }
  state.serviceHealth = sh;

  state.dependencies.edges = baseEdges.map(([from, to]) => {
    let status = "Healthy";
    if (state.incident) {
      const t2 = state.incident.type;
      if (t2 === "Dependency Failure" && ((from === "Auth" && to === "Redis") || (from === "Gateway" && to === "Auth"))) {
        status = "Broken";
      } else if (t2 === "N+1 Query Explosion" && ((from === "Quote" && to === "Postgres") || (from === "Gateway" && to === "Quote"))) {
        status = Math.random() < 0.5 ? "Slow" : "Broken";
      } else if (t2 === "RabbitMQ Saturation" && from === "Gateway" && to === "RabbitMQ") {
        status = "Slow";
      } else if (t2 === "Bimodal Latency Spike" && from === "Gateway" && to === "Quote") {
        status = "Slow";
      } else if (Math.random() < 0.05) {
        status = "Slow";
      }
    } else if (Math.random() < 0.04) {
      status = "Slow";
    }
    return { from, to, status };
  });

  const d = new Date();
  const label = `${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  state.charts.rps = [...state.charts.rps.slice(-59), { t: label, v: state.metrics.rps }];
  state.charts.latency = [...state.charts.latency.slice(-59), { t: label, v: state.metrics.latency }];
  state.charts.errorRate = [...state.charts.errorRate.slice(-59), { t: label, v: state.metrics.errorRate }];

  updateSecurity(incidentBoost);

  if (state.metrics.ensembleScore > 0.78 && Math.random() < 0.35) {
    pushNotif({
      id: `n_${Date.now()}_${idHex(6)}`,
      kind: "anomaly",
      ts: nowTime(),
      title: "Ensemble anomaly escalation",
      detail: "Correlated spikes across latency/error and dependency graph."
    });
  }

  emit();
}

function mkRequestRow() {
  const svc = pick(services);
  const endpoint = pick(endpoints);
  const traceId = idHex(24);
  const spanCount = Math.floor(rand(6, 42));

  let latency = rand(60, 460);
  let status = Math.random() < 0.92 ? 200 : pick([400, 401, 403, 404, 429, 500, 502, 503]);
  let ml = clamp(rand(0.05, 0.35), 0, 1);
  let anomaly = "None";

  const inc = state.incident?.type;
  if (inc) {
    if (inc === "N+1 Query Explosion" && (svc === "Quote Service" || svc === "Postgres")) {
      latency = rand(800, 2200);
      status = pick([200, 200, 500, 503]);
      anomaly = "N+1 Query";
      ml = clamp(rand(0.62, 0.98), 0, 1);
    } else if (inc === "Bimodal Latency Spike" && svc === "Recommendation Service") {
      latency = Math.random() < 0.55 ? rand(900, 2200) : rand(80, 280);
      anomaly = "Bimodal Latency";
      ml = clamp(rand(0.55, 0.94), 0, 1);
    } else if (inc === "Dependency Failure" && (svc === "Auth Service" || svc === "Redis")) {
      latency = rand(700, 2100);
      status = pick([401, 403, 500, 503]);
      anomaly = "Dependency Break";
      ml = clamp(rand(0.62, 0.99), 0, 1);
    } else if (inc === "RabbitMQ Saturation" && (svc === "RabbitMQ" || svc === "Bytewax")) {
      latency = rand(520, 1800);
      status = pick([200, 200, 429, 503]);
      anomaly = "Dependency Break";
      ml = clamp(rand(0.52, 0.92), 0, 1);
    } else if (inc === "PII Density Attack" && svc === "API Gateway") {
      latency = rand(120, 700);
      status = pick([200, 200, 200, 429, 403]);
      anomaly = "PII Density";
      ml = clamp(rand(0.5, 0.95), 0, 1);
    } else {
      if (Math.random() < 0.12) latency = rand(600, 1400);
      if (Math.random() < 0.06) status = pick([500, 503]);
      ml = clamp(ml + rand(0, 0.25), 0, 1);
    }
  } else {
    if (Math.random() < 0.03) latency = rand(800, 1600);
    const backgroundRate = 0.18;
    if (Math.random() < backgroundRate) {
      anomaly = pick(backgroundAnomalies);
      ml = clamp(rand(0.28, 0.78), 0, 1);
      if (anomaly === "Bimodal Latency" && Math.random() < 0.55) latency = rand(650, 1500);
      if (anomaly === "Dependency Break" && Math.random() < 0.35) status = pick([429, 500, 503]);
      if (anomaly === "N+1 Query" && (svc === "Quote Service" || svc === "Postgres")) latency = rand(700, 1600);
    }
  }

  return {
    ts: nowTime(),
    traceId,
    service: svc,
    endpoint,
    latency: Math.round(latency),
    status,
    spanCount,
    mlScore: Math.round(ml * 100) / 100,
    anomaly
  };
}

function tick500ms() {
  state.requestStream.unshift(mkRequestRow());
  state.requestStream = state.requestStream.slice(0, 80);
  emit();
}

export function subscribe(cb) {
  listeners.add(cb);
  cb(getSnapshot());
  return () => listeners.delete(cb);
}

export function getSnapshot() {
  return JSON.parse(JSON.stringify(state));
}

export function setEnvironment(env) {
  state.env = env;
  pushNotif({
    id: `n_env_${Date.now()}_${idHex(4)}`,
    kind: "env",
    ts: nowTime(),
    title: `Environment changed: ${env}`,
    detail: "Simulation now reflects environment-specific traffic profiles."
  });
  emit();
}

export function startSimulator() {
  if (started) return;
  started = true;
  initServiceHealth();
  initCharts();
  interval1s = setInterval(tick1s, 1000);
  interval500ms = setInterval(tick500ms, 500);
  emit();
}

export function stopSimulator() {
  started = false;
  if (interval1s) clearInterval(interval1s);
  if (interval500ms) clearInterval(interval500ms);
  interval1s = null;
  interval500ms = null;
}

