// Models run by the Request Routing & Load Balancing lesson. Each function mirrors a
// programme in public/learn-code/request-routing/ with the same integer recipes, so the
// page and a local run print the same numbers for the same seed.

const imul = (a, b) => Math.imul(a, b) >>> 0;

export function mulberry32(seed) {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = imul(t ^ (t >>> 15), (t | 1) >>> 0);
    t = (((t + imul(t ^ (t >>> 7), (t | 61) >>> 0)) >>> 0) ^ t) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { random, below: n => Math.floor(random() * n) };
}

const encoder = new TextEncoder();
export function hash32(text) {
  let h = 0x811c9dc5;
  for (const byte of encoder.encode(text)) h = imul((h ^ byte) >>> 0, 0x01000193);
  h = (h ^ (h >>> 16)) >>> 0;
  h = imul(h, 0x85ebca6b);
  h = (h ^ (h >>> 13)) >>> 0;
  h = imul(h, 0xc2b2ae35);
  h = (h ^ (h >>> 16)) >>> 0;
  return h >>> 0;
}

export function percentile(values, q) {
  const ordered = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil(Math.round(q * 1000) * ordered.length / 1000));
  return ordered[rank - 1];
}

// ---------- hash ring (hash_ring.py) ----------

export const RING_KEYS = Array.from({ length: 10000 }, (_, i) => `prefix-${String(i).padStart(5, '0')}`);
const keyPoints = new Map();
const pointOf = key => {
  let p = keyPoints.get(key);
  if (p === undefined) { p = hash32(key); keyPoints.set(key, p); }
  return p;
};

export function moduloOwner(key, instances) {
  return instances[pointOf(key) % instances.length];
}

export function buildRing(instances, vnodes) {
  const points = [];
  for (const name of instances) for (let v = 0; v < vnodes; v += 1) points.push([hash32(`${name}#${v}`), name]);
  points.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return { positions: points.map(p => p[0]), names: points.map(p => p[1]), instances: [...instances] };
}

function firstAtOrAfter(positions, point) {
  let lo = 0, hi = positions.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (positions[mid] < point) lo = mid + 1; else hi = mid; }
  return lo % positions.length;
}

export function ringWalk(ring, key) {
  const start = firstAtOrAfter(ring.positions, pointOf(key));
  const seen = [];
  for (let step = 0; step < ring.positions.length; step += 1) {
    const name = ring.names[(start + step) % ring.positions.length];
    if (!seen.includes(name)) {
      seen.push(name);
      if (seen.length === ring.instances.length) break;
    }
  }
  return seen;
}

export const ringOwner = (ring, key) => ring.names[firstAtOrAfter(ring.positions, pointOf(key))];

export function boundedAssign(ring, keys, c) {
  const capacity = Math.ceil(Math.round(c * 100) * keys.length / (100 * ring.instances.length));
  const load = Object.fromEntries(ring.instances.map(n => [n, 0]));
  const owner = {};
  for (const key of keys) {
    for (const name of ringWalk(ring, key)) {
      if (load[name] < capacity) { load[name] += 1; owner[key] = name; break; }
    }
  }
  return owner;
}

export function ringStudy(vnodes, keys = RING_KEYS) {
  const four = ['A', 'B', 'C', 'D'], five = [...four, 'E'];
  const r4 = buildRing(four, vnodes), r5 = buildRing(five, vnodes);
  let moved = 0, modMoved = 0, toE = 0;
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  for (const key of keys) {
    const a = ringOwner(r4, key), b = ringOwner(r5, key);
    counts[a] += 1;
    if (a !== b) moved += 1;
    if (b === 'E') toE += 1;
    if (moduloOwner(key, four) !== moduloOwner(key, five)) modMoved += 1;
  }
  const peak = Math.max(...Object.values(counts)) / (keys.length / 4);
  return { moved: moved / keys.length, share: toE / keys.length, modMoved: modMoved / keys.length, peak, counts, r4, r5 };
}

// ---------- supermarket model (choices_sim.py) ----------

export const meanFieldTail = (lam, d, i) => d === 1 ? lam ** i : lam ** ((d ** i - 1) / (d - 1));

export function simulateChoices(policy, n, lam, arrivals = 40000, seed = 7, depth = 6) {
  const rng = mulberry32(seed);
  const queue = new Array(n).fill(0);
  const busy = [], where = new Array(n).fill(-1);
  const atLeast = new Array(depth + 2).fill(0), area = new Array(depth + 2).fill(0);
  let jobs = 0, jobsArea = 0, clock = 0, counted = 0, longest = 0, startTime = null, rotate = 0;
  const warmup = Math.floor(arrivals / 10);
  while (counted < arrivals) {
    const rate = lam * n + busy.length;
    const dt = -Math.log(1 - rng.random()) / rate;
    if (startTime !== null) {
      for (let i = 1; i <= depth; i += 1) area[i] += atLeast[i] * dt;
      jobsArea += jobs * dt;
    }
    clock += dt;
    if (rng.random() * rate < lam * n) {
      let k;
      if (policy === 'random') k = rng.below(n);
      else if (policy === 'two') { const a = rng.below(n), b = rng.below(n); k = queue[b] < queue[a] ? b : a; }
      else {
        k = rotate;
        for (let step = 0; step < n; step += 1) { const j = (rotate + step) % n; if (queue[j] < queue[k]) k = j; }
        rotate = (rotate + 1) % n;
      }
      queue[k] += 1; jobs += 1;
      if (queue[k] <= depth + 1) atLeast[queue[k]] += 1;
      if (queue[k] === 1) { where[k] = busy.length; busy.push(k); }
      if (startTime !== null) longest = Math.max(longest, queue[k]);
      counted += 1;
      if (counted === warmup) startTime = clock;
    } else {
      const k = busy[rng.below(busy.length)];
      if (queue[k] <= depth + 1) atLeast[queue[k]] -= 1;
      queue[k] -= 1; jobs -= 1;
      if (queue[k] === 0) {
        const last = busy.pop();
        if (last !== k) { busy[where[k]] = last; where[last] = where[k]; }
        where[k] = -1;
      }
    }
  }
  const span = clock - startTime;
  const tails = [];
  for (let i = 1; i <= depth; i += 1) tails.push(area[i] / span / n);
  return { tails, meanTime: (jobsArea / span) / (lam * n), longest };
}

// ---------- LLM pool (routing_sim.py) ----------

export const POOL = {
  instances: 4, prefixes: 12, cacheSlots: 3, prefixTokens: 3000, suffixTokens: 200,
  meanOutput: 120, prefillS: 0.0005, decodeS: 0.005, vnodes: 64, requests: 6000, warmup: 500,
};
export const POOL_POLICIES = ['round_robin', 'least_requests', 'consistent_hash', 'bounded_hash', 'cost_aware'];

function makeTrace(rate, hotShare, seed) {
  const rng = mulberry32(seed);
  let t = 0;
  const trace = [];
  for (let i = 0; i < POOL.requests; i += 1) {
    t += -Math.log(1 - rng.random()) / rate;
    const prefix = rng.random() < hotShare ? 0 : 1 + rng.below(POOL.prefixes - 1);
    const output = 1 + Math.floor(-Math.log(1 - rng.random()) * (POOL.meanOutput - 1));
    trace.push([t, prefix, output]);
  }
  return trace;
}

export const serviceTime = (hit, output) =>
  (POOL.suffixTokens + (hit ? 0 : POOL.prefixTokens)) * POOL.prefillS + output * POOL.decodeS;

let orderCache = null;
export function prefixRingOrders() {
  if (orderCache) return orderCache;
  const points = [];
  for (let i = 0; i < POOL.instances; i += 1) for (let v = 0; v < POOL.vnodes; v += 1) points.push([hash32(`instance-${i}#${v}`), i]);
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  orderCache = Array.from({ length: POOL.prefixes }, (_, prefix) => {
    const key = hash32(`prefix-${prefix}`);
    let start = points.findIndex(([p]) => p >= key);
    if (start < 0) start = 0;
    const order = [];
    for (let step = 0; step < points.length; step += 1) {
      const i = points[(start + step) % points.length][1];
      if (!order.includes(i)) order.push(i);
    }
    return order;
  });
  return orderCache;
}

class Instance {
  constructor() { this.waiting = []; this.head = 0; this.end = 0; this.estEnd = 0; this.cache = []; this.busy = 0; }
  queued() { return this.waiting.length - this.head; }
  start(request, at) {
    const hit = this.cache.includes(request.prefix);
    if (hit) this.cache.splice(this.cache.indexOf(request.prefix), 1);
    this.cache.push(request.prefix);
    if (this.cache.length > POOL.cacheSlots) this.cache.shift();
    const duration = serviceTime(hit, request.output);
    request.hit = hit; request.finish = at + duration;
    this.end = at + duration; this.estEnd = at + request.estimate;
    this.busy += duration;
  }
  advance(now) {
    while (this.queued() > 0 && this.end <= now) { const r = this.waiting[this.head]; this.head += 1; this.start(r, this.end); }
  }
  outstanding(now) { return this.queued() + (this.end > now ? 1 : 0); }
  backlog(now) {
    let total = Math.max(0, this.estEnd - now);
    for (let j = this.head; j < this.waiting.length; j += 1) total += this.waiting[j].estimate;
    return total;
  }
  expects(prefix) {
    if (this.cache.includes(prefix)) return true;
    for (let j = this.head; j < this.waiting.length; j += 1) if (this.waiting[j].prefix === prefix) return true;
    return false;
  }
}

export function runPool(policy, { rate = 3.0, hotShare = 0.5, factor = 125, seed = 11 } = {}) {
  const N = POOL.instances;
  const pool = Array.from({ length: N }, () => new Instance());
  const orders = prefixRingOrders();
  const done = [];
  let turn = 0;
  for (const [t, prefix, output] of makeTrace(rate, hotShare, seed)) {
    for (const inst of pool) inst.advance(t);
    const counts = pool.map(inst => inst.outstanding(t));
    let k;
    if (policy === 'round_robin') k = turn % N;
    else if (policy === 'least_requests') {
      let best = 0;
      for (let i = 1; i < N; i += 1) if (counts[(turn + i) % N] < counts[(turn + best) % N]) best = i;
      k = (turn + best) % N;
    } else if (policy === 'consistent_hash') k = orders[prefix][0];
    else if (policy === 'bounded_hash') {
      const limit = Math.ceil(factor * (counts.reduce((a, b) => a + b, 0) + 1) / (100 * N));
      k = orders[prefix].find(i => counts[i] + 1 <= limit);
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < N; i += 1) {
        const score = pool[i].backlog(t) + serviceTime(pool[i].expects(prefix), POOL.meanOutput);
        if (score < bestScore) { bestScore = score; k = i; }
      }
    }
    turn += 1;
    const inst = pool[k];
    const request = { arrival: t, prefix, output, instance: k, estimate: serviceTime(inst.expects(prefix), POOL.meanOutput) };
    if (inst.end <= t && inst.queued() === 0) inst.start(request, t);
    else inst.waiting.push(request);
    done.push(request);
  }
  for (const inst of pool) inst.advance(Infinity);
  const measured = done.slice(POOL.warmup);
  const times = measured.map(r => r.finish - r.arrival);
  const span = Math.max(...done.map(r => r.finish));
  const share = Array.from({ length: N }, (_, i) => measured.filter(r => r.instance === i).length / measured.length);
  const hot = Array.from({ length: N }, (_, i) => measured.filter(r => r.instance === i && r.prefix === 0).length);
  return {
    hitRate: measured.filter(r => r.hit).length / measured.length,
    p50: percentile(times, 0.5),
    p99: percentile(times, 0.99),
    busiestShare: Math.max(...share),
    share,
    hotServed: hot,
    utilisation: pool.map(inst => inst.busy / span),
    cached: pool.map(inst => [...inst.cache]),
  };
}
