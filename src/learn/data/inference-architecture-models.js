// Models behind the Inference System Architecture drawings and labs.
// Each function mirrors a downloadable program in /learn-code/inference-architecture/
// (latency_budget.py, availability.py, retry_storm.py, warmup.py) and returns the same numbers.
// All parameters are declared planning values, not measurements of a real service.

export const STACK = {
  networkOneWayMs: 30,
  gatewayMs: 10,
  routerMs: 2,
  relayMs: 1,
  prefillTokensPerS: 8000,
  stepBaseMs: 20,
  stepPerSeqMs: 0.5,
  slots: 32,
  outputTokens: 150,
};

export const fixedPathMs = (s = STACK) => 2 * s.networkOneWayMs + s.gatewayMs + s.routerMs + s.relayMs;
export const stepMs = (b, s = STACK) => s.stepBaseMs + s.stepPerSeqMs * b;

// One request with nothing else running: the parts of its timeline in milliseconds.
export function unloaded(promptTokens, s = STACK) {
  const prefill = (1000 * promptTokens) / s.prefillTokensPerS;
  const ttft = fixedPathMs(s) + prefill;
  const tpot = stepMs(1, s);
  return { prefill, ttft, tpot, e2e: ttft + (s.outputTokens - 1) * tpot, wait: 0 };
}

// Probability that an arrival waits in M/M/c, through the Erlang B recurrence.
export function erlangC(lambda, mu, servers) {
  const offered = lambda / mu;
  let b = 1;
  for (let n = 1; n <= servers; n++) b = (offered * b) / (n + offered * b);
  const rho = offered / servers;
  return b / (1 - rho + rho * b);
}

// Mean-field occupancy per worker (Little's law), then Erlang C waiting for one of
// workers × slots batch slots. Returns { stable: false } when the slots cannot keep up.
export function loaded(promptTokens, rate, workers, s = STACK) {
  const prefillS = promptTokens / s.prefillTokensPerS;
  const steps = s.outputTokens - 1;
  const denominator = workers - (rate * steps * s.stepPerSeqMs) / 1000;
  if (denominator <= 0) return { stable: false, occupancy: s.slots };
  const occupancy = (rate * (prefillS + (steps * s.stepBaseMs) / 1000)) / denominator;
  if (occupancy >= s.slots) return { stable: false, occupancy };
  const serviceS = prefillS + (steps * stepMs(occupancy, s)) / 1000;
  const servers = workers * s.slots;
  const pWait = erlangC(rate, 1 / serviceS, servers);
  const drain = servers / serviceS - rate;
  const meanWait = pWait / drain;
  const wait99 = Math.max(0, Math.log(pWait / 0.01) / drain);
  const fixed = fixedPathMs(s) + 1000 * prefillS;
  return {
    stable: true,
    occupancy,
    utilisation: occupancy / s.slots,
    tpot: stepMs(occupancy, s),
    pWait,
    meanWait: 1000 * meanWait,
    wait99: 1000 * wait99,
    meanTtft: fixed + 1000 * meanWait,
    p99Ttft: fixed + 1000 * wait99,
    queueLength: rate * meanWait,
    prefill: 1000 * prefillS,
  };
}

// Availability: tiers in series, one tier built from independent replicas.
export const SERIES_TIERS = [
  { key: 'edge', label: 'edge', a: 0.9999 },
  { key: 'gateway', label: 'gateway', a: 0.9995 },
  { key: 'router', label: 'router', a: 0.9995 },
  { key: 'output', label: 'output path', a: 0.9999 },
];
export const HOURS_PER_YEAR = 365 * 24;
export const parallel = (replica, n) => 1 - (1 - replica) ** n;
export function composite(workerA, replicas) {
  const pool = parallel(workerA, replicas);
  const total = SERIES_TIERS.reduce((p, t) => p * t.a, 1) * pool;
  return { pool, total, downtimeHours: (1 - total) * HOURS_PER_YEAR };
}

// Seeded generator shared with retry_storm.py (mulberry32).
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t = (t ^ ((t + (Math.imul(t ^ (t >>> 7), t | 61) >>> 0)) >>> 0)) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STORM = {
  newPerSecond: 80,
  capacity: 100,
  outageCapacity: 40,
  outageStart: 10,
  horizon: 90,
  baseS: 1,
  capS: 30,
  budget: 0.1,
};

// One-second steps: retries due this second go first, then the new requests.
export function retryStorm(policy, outageS, maxAttempts, seed = 7, c = STORM) {
  const draw = mulberry32(seed);
  const due = new Map();
  const rows = [];
  for (let t = 0; t < c.horizon; t++) {
    const capacity = t >= c.outageStart && t < c.outageStart + outageS ? c.outageCapacity : c.capacity;
    let retries = due.get(t) || [];
    due.delete(t);
    let dropped = 0;
    if (policy === 'budget') {
      const allowed = Math.trunc(c.budget * c.newPerSecond);
      dropped = Math.max(0, retries.length - allowed);
      retries = retries.slice(0, allowed);
    }
    const line = retries.concat(new Array(c.newPerSecond).fill(0));
    const served = Math.min(capacity, line.length);
    let gaveUp = dropped;
    for (const used of line.slice(capacity)) {
      const k = used + 1;
      if (k >= maxAttempts) {
        gaveUp += 1;
        continue;
      }
      const wait = policy === 'at once' ? 1 : 1 + Math.trunc(draw() * Math.min(c.capS, c.baseS * 2 ** (k - 1)));
      if (!due.has(t + wait)) due.set(t + wait, []);
      due.get(t + wait).push(k);
    }
    rows.push({ t, capacity, offered: line.length, served, gaveUp });
  }
  const end = c.outageStart + outageS;
  const back = rows.find(r => r.t >= end && r.offered <= r.capacity);
  return {
    rows,
    peak: Math.max(...rows.map(r => r.offered)),
    attempts: rows.reduce((sum, r) => sum + r.offered, 0),
    gaveUp: rows.reduce((sum, r) => sum + r.gaveUp, 0),
    recovered: back ? back.t : null,
  };
}

export const WARM = { workers: 4, slots: 32, arrivals: 20, warmS: 4, coldS: 12, coldPeriodS: 30, horizon: 60 };

// A restarted worker 4 joins a busy pool; the balancer picks the fewest in flight below each cap.
export function warmup(rampS, c = WARM) {
  const flight = [];
  for (let w = 0; w < c.workers - 1; w++) {
    const list = [];
    for (let f = 1; f <= c.warmS; f++) for (let i = 0; i < c.arrivals / c.warmS; i++) list.push(f);
    flight.push(list);
  }
  flight.push([]);
  const snapshots = [];
  let coldStarts = 0;
  let overflow = 0;
  for (let second = 0; second < c.horizon; second++) {
    for (let w = 0; w < c.workers; w++) flight[w] = flight[w].filter(f => f > second);
    const cap4 = rampS === 0 ? c.slots : Math.trunc(c.slots * Math.min(1, second / rampS));
    const caps = [...new Array(c.workers - 1).fill(c.slots), cap4];
    for (let i = 0; i < c.arrivals; i++) {
      let best = -1;
      for (let w = 0; w < c.workers; w++) {
        if (flight[w].length >= caps[w]) continue;
        if (best < 0 || flight[w].length < flight[best].length) best = w;
      }
      if (best < 0) {
        overflow += 1;
        continue;
      }
      const cold = best === c.workers - 1 && second < c.coldPeriodS;
      if (cold) coldStarts += 1;
      flight[best].push(second + (cold ? c.coldS : c.warmS));
    }
    snapshots.push({ t: second, inFlight: flight.map(f => f.length), cap4 });
  }
  const warmPeak = Math.max(...snapshots.map(s => Math.max(...s.inFlight.slice(0, c.workers - 1))));
  return { snapshots, coldStarts, overflow, warmPeak };
}

// Slow-client relay arithmetic: a bounded buffer fills at (produce − read) chunks per second.
export function bufferFill(produceRate, readRate, capacity) {
  const growth = produceRate - readRate;
  return growth <= 0 ? null : capacity / growth;
}
