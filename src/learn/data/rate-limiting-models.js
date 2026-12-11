// Models behind the Rate Limiting lesson's drawings and labs. Each mirrors a Python
// programme in public/learn-code/rate-limiting/ step for step, so the page and the
// programmes print the same numbers (checked by verify-models.mjs in the review folder).

export function mulberry32(seed) {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t = ((t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const below = n => Math.floor(random() * n);
  const between = (lo, hi) => lo + below(hi - lo + 1);
  return { random, below, between };
}

export function percentile(values, q) {
  const ordered = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil(Math.round(q * 1000) * ordered.length / 1000));
  return ordered[rank - 1];
}

/* ---- token_bucket.py ------------------------------------------------------ */
export const BUCKET = { capacity: 20000, rate: 500 };
export const BUCKET_REQUESTS = [[2, 8000], [4, 9000], [6, 6000], [8, 4000], [20, 15000],
  [30, 25000], [36, 12000], [40, 3000], [52, 9000], [58, 2000]];

/** Decisions and the exact level path (piecewise linear) for one schedule. */
export function runBucket(capacity, rate, requests = BUCKET_REQUESTS, end = 60) {
  let level = capacity, last = 0;
  const path = [[0, capacity]];
  const refillTo = t => {
    const full = last + (capacity - level) / rate;           // when the bucket would be full
    if (full < t && level < capacity) path.push([full, capacity]);
    level = Math.min(capacity, level + (t - last) * rate);
    last = t;
    path.push([t, level]);
  };
  const decisions = requests.map(([t, cost]) => {
    if (cost > capacity) { refillTo(t); return { t, cost, decision: 'too large', level }; }
    refillTo(t);
    if (level >= cost) {
      const before = level;
      level -= cost;
      path.push([t, level]);
      return { t, cost, decision: 'admitted', before, level };
    }
    return { t, cost, decision: 'rejected', level, wait: (cost - level) / rate };
  });
  refillTo(end);
  return { decisions, path };
}

/** The leaky bucket used as a queue (token_bucket.py leaky_queue). */
export function leakyQueue(requests, capacity, rate) {
  let freeAt = 0;
  return requests.map(([t, cost]) => {
    const waiting = Math.max(0, freeAt - t) * rate;
    if (waiting + cost > capacity) return { t, cost, joined: false };
    const start = Math.max(freeAt, t);
    freeAt = start + cost / rate;
    return { t, cost, joined: true, start, leaves: freeAt };
  });
}

/* ---- windows.py: the seam pair, with the second request movable ------------ */
export const WINDOW_LIMIT = 10000, WINDOW_SECONDS = 60, FIRST = [59, 10000];

export function windowSeam(t2, size2) {
  const W = WINDOW_SECONDS, L = WINDOW_LIMIT;
  const [t1, s1] = FIRST;
  // fixed window: the second request is in a new window once t2 >= 60
  const fixedCount = Math.floor(t2 / W) === Math.floor(t1 / W) ? s1 : 0;
  const fixed = fixedCount + size2 <= L;
  // sliding log: the first request still counts while t1 > t2 - W
  const logUsed = t1 > t2 - W ? s1 : 0;
  const log = logUsed + size2 <= L;
  // sliding counter: previous window weighted by the share of it still inside the last W
  const index = Math.floor(t2 / W);
  const previous = index === Math.floor(t1 / W) + 1 ? s1 : 0;
  const current = index === Math.floor(t1 / W) ? s1 : 0;
  const elapsed = t2 - index * W;
  const estimate = previous * (W - elapsed) / W + current;
  const counter = estimate + size2 <= L;
  // what the last W seconds really contain if the request is admitted
  const trueTotal = s => logUsed + (s ? size2 : 0);
  return {
    fixed: { ok: fixed, counted: fixedCount, inWindow: trueTotal(fixed) },
    log: { ok: log, counted: logUsed, inWindow: trueTotal(log) },
    counter: { ok: counter, counted: estimate, inWindow: trueTotal(counter) },
  };
}

/* ---- reserve_refund.py ----------------------------------------------------- */
export const OUTPUT = { capacity: 6000, refill: 25, speed: 10, steps: 7200, seed: 21, step: 0.25, detailSteps: 1200 };
export const LOADS = { light: 31, heavy: 11 };

export function outputWorkload(load = 'light', seed = OUTPUT.seed, steps = OUTPUT.steps) {
  const rng = mulberry32(seed);
  let t = 0;
  const out = [];
  for (;;) {
    t += rng.between(1, LOADS[load]);
    if (t >= steps) return out;
    const a = rng.random();
    const b = rng.random();
    out.push([t, 20 + Math.floor(a * b * 1200)]);
  }
}

export function simulateOutput(policy, maxTokens, requests, steps = OUTPUT.steps) {
  const { capacity, refill, speed } = OUTPUT;
  let level = capacity, active = [], nxt = 0;
  const out = { accepted: 0, rejected: 0, truncated: 0, generated: 0, lowest: capacity, mostUnused: 0, trace: [], rejectedAt: [], unusedTrace: [], detail: [], detailUnused: [] };
  const perStep = [];
  for (let step = 0; step < steps; step++) {
    level = Math.min(capacity, level + refill);
    let made = 0;
    for (const r of active) {
      const g = Math.min(speed, r[0]);
      r[0] -= g; r[1] += g; made += g;
    }
    if (policy === 'actual') level -= made;
    const still = [];
    for (const r of active) {
      if (r[0] === 0) { if (policy === 'reserve') level = Math.min(capacity, level + r[2] - r[1]); } else still.push(r);
    }
    active = still;
    while (nxt < requests.length && requests[nxt][0] === step) {
      const wanted = requests[nxt][1];
      const length = Math.min(wanted, maxTokens);
      const need = policy === 'reserve' ? maxTokens : 1;
      if (level >= need) {
        if (policy === 'reserve') level -= maxTokens;
        active.push([length, 0, maxTokens]);
        out.accepted += 1;
        if (wanted > maxTokens) out.truncated += 1;
      } else {
        out.rejected += 1;
        out.rejectedAt.push(step);
      }
      nxt += 1;
    }
    out.generated += made;
    perStep.push(made);
    out.lowest = Math.min(out.lowest, level);
    let unused = 0;
    if (policy === 'reserve') {
      for (const r of active) unused += r[2] - r[1];
      out.mostUnused = Math.max(out.mostUnused, unused);
    }
    if (step % 4 === 3) { out.trace.push(level); out.unusedTrace.push(unused); }
    if (step < OUTPUT.detailSteps) { out.detail.push(level); out.detailUnused.push(unused); }
  }
  let best = 0, total = 0;
  perStep.forEach((made, i) => { total += made - (i >= 240 ? perStep[i - 240] : 0); best = Math.max(best, total); });
  out.mostIn60s = best;
  return out;
}

/* ---- fair_queue.py --------------------------------------------------------- */
export const QUANTUM = 1000;
export const TRACE_QUEUES = { A: [800, 600, 900, 300], B: [1500, 400, 700], C: [1200, 900, 1100, 600, 500] };

/** Every visit of deficit round robin, with the queue contents before and after. */
export function drrTrace(weights, queuesIn = TRACE_QUEUES, quantum = QUANTUM) {
  const queues = Object.fromEntries(Object.entries(queuesIn).map(([k, v]) => [k, [...v]]));
  const deficit = Object.fromEntries(Object.keys(queues).map(k => [k, 0]));
  const visits = [];
  let round = 0;
  while (Object.values(queues).some(q => q.length)) {
    round += 1;
    for (const name of Object.keys(queues)) {
      const q = queues[name];
      if (!q.length) continue;
      deficit[name] += weights[name] * quantum;
      const credit = deficit[name], before = [...q], served = [];
      while (q.length && q[0] <= deficit[name]) { const c = q.shift(); deficit[name] -= c; served.push(c); }
      if (!q.length) deficit[name] = 0;
      visits.push({ round, queue: name, credit, served, left: deficit[name], before, after: [...q], deficits: { ...deficit } });
    }
  }
  return visits;
}

export function backloggedShares(weights, rounds = 2000, seed = 3) {
  const rng = mulberry32(seed);
  const names = Object.keys(weights);
  const deficit = {}, head = {}, served = {};
  for (const n of names) { deficit[n] = 0; head[n] = rng.between(200, 1800); served[n] = 0; }
  for (let r = 0; r < rounds; r++) {
    for (const n of names) {
      deficit[n] += weights[n] * QUANTUM;
      while (head[n] <= deficit[n]) { deficit[n] -= head[n]; served[n] += head[n]; head[n] = rng.between(200, 1800); }
    }
  }
  const total = names.reduce((s, n) => s + served[n], 0);
  return Object.fromEntries(names.map(n => [n, served[n] / total]));
}

/* Part 3: a batching server shared by three tenants. */
export const SERVE = { slots: 16, steps: 6000, wIn: 1, wOut: 2 };
export const TENANTS = {
  chat: { gap: 40, prompt: [100, 400], output: [20, 120], seed: 31 },
  docs: { gap: 60, prompt: [500, 1500], output: [100, 300], seed: 32 },
  batch: { gap: null, prompt: [1000, 3000], output: [200, 600], seed: 33 },
};
export const TENANT_NAMES = Object.keys(TENANTS);

function tenantArrivals(name, longestGap) {
  const spec = TENANTS[name];
  const rng = mulberry32(spec.seed);
  const gap = longestGap ?? spec.gap;
  let t = 0;
  const out = [];
  for (;;) {
    t += rng.between(1, gap);
    if (t >= SERVE.steps) return out;
    const prompt = rng.between(...spec.prompt);
    const output = rng.between(...spec.output);
    out.push([t, prompt, output]);
  }
}

export function serve(policy, batchGap, bins = 12) {
  const names = TENANT_NAMES;
  const incoming = {}, waiting = {}, counter = {}, service = {}, waits = {};
  for (const n of names) {
    incoming[n] = tenantArrivals(n, n === 'batch' ? batchGap : null); waiting[n] = [];
    counter[n] = 0; service[n] = new Array(bins).fill(0); waits[n] = [];
  }
  const inPtr = Object.fromEntries(names.map(n => [n, 0]));
  const waitPtr = Object.fromEntries(names.map(n => [n, 0]));
  const queued = n => waiting[n].length - waitPtr[n];
  let lastLeft = null, running = [], pointer = 0;
  const perBin = Math.floor(SERVE.steps / bins);
  for (let step = 0; step < SERVE.steps; step++) {
    const b = Math.floor(step / perBin);
    const still = [];
    for (const r of running) {
      r[1] -= 1; service[r[0]][b] += SERVE.wOut; counter[r[0]] += SERVE.wOut;
      if (r[1] > 0) still.push(r);
    }
    running = still;
    for (const n of names) {
      while (inPtr[n] < incoming[n].length && incoming[n][inPtr[n]][0] === step) {
        if (!queued(n)) {
          const q = names.filter(m => queued(m)).map(m => counter[m]);
          counter[n] = Math.max(counter[n], q.length ? Math.min(...q) : (lastLeft ? counter[lastLeft] : 0));
        }
        waiting[n].push(incoming[n][inPtr[n]]); inPtr[n] += 1;
      }
    }
    while (running.length < SERVE.slots && names.some(m => queued(m))) {
      const ready = names.filter(m => queued(m));
      let n;
      if (policy === 'fcfs') {
        n = ready.reduce((a, m) => (waiting[m][waitPtr[m]][0] < waiting[a][waitPtr[a]][0] ? m : a));
      } else if (policy === 'round robin') {
        while (!queued(names[pointer % names.length])) pointer += 1;
        n = names[pointer % names.length]; pointer += 1;
      } else {
        n = ready.reduce((a, m) => (counter[m] < counter[a] ? m : a));
      }
      const [arrived, prompt, out] = waiting[n][waitPtr[n]]; waitPtr[n] += 1;
      if (!queued(n)) lastLeft = n;
      counter[n] += SERVE.wIn * prompt; service[n][b] += SERVE.wIn * prompt;
      waits[n].push(step - arrived);
      running.push([n, out]);
    }
  }
  const left = Object.fromEntries(names.map(n => [n, queued(n) + incoming[n].length - inPtr[n]]));
  return { service, waits, left };
}
