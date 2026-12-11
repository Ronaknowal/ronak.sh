// Browser copy of public/learn-code/autoscaling-gpu/fleet_model.py. Same constants, same
// operations in the same order, so every number equals the Python run exactly
// (checked against fleet-results.json by docs/teaching/skill-conformance-review/
// autoscaling-gpu-resource-management/check-model.mjs).

export const MU = 1.5;
export const RHO = 0.75;
export const MIN_REPLICAS = 2;
export const MAX_REPLICAS = 40;
export const DAY = 1440;
const KNOTS = [[0, 3.0], [240, 2.0], [420, 3.0], [530, 5.0], [540, 5.5], [552, 12.0],
  [660, 12.2], [720, 11.0], [780, 10.6], [840, 11.8], [960, 11.6],
  [1080, 8.0], [1200, 5.6], [1320, 4.0], [1440, 3.0]];
const GROWTH = [1.0, 1.04, 1.08];
export const BURST_START = 860;
export const BURST_END = 920;
const BURST_SIZE = 9.0;

function uniforms(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function demandTrace(days = 3, seed = 7) {
  const draw = uniforms(seed);
  const trace = [];
  for (let t = 0; t < days * DAY; t += 1) {
    const day = Math.floor(t / DAY);
    const minute = t % DAY;
    let k = 0;
    while (KNOTS[k + 1][0] <= minute) k += 1;
    const [m0, v0] = KNOTS[k];
    const [m1, v1] = KNOTS[k + 1];
    const shape = v0 + (v1 - v0) * ((minute - m0) / (m1 - m0));
    const noise = 1 + 0.06 * (draw() + draw() + draw() + draw() - 2);
    let burst = 0.0;
    if (day === 2 && minute >= BURST_START && minute < BURST_END) {
      burst = BURST_SIZE * Math.min(2, minute - BURST_START + 1) / 2;
    }
    trace.push(shape * GROWTH[day] * noise + burst);
  }
  return trace;
}

class HoltWinters {
  constructor(firstDay, alpha = 0.2, beta = 0.001, gamma = 0.25) {
    this.alpha = alpha; this.beta = beta; this.gamma = gamma;
    let total = 0;
    for (const y of firstDay) total += y;
    this.level = total / firstDay.length;
    this.trend = 0.0;
    this.season = firstDay.map(y => y - this.level);
  }
  update(t, y) {
    const s = this.season[t % DAY];
    const level = this.alpha * (y - s) + (1 - this.alpha) * (this.level + this.trend);
    this.season[t % DAY] = this.gamma * (y - this.level - this.trend) + (1 - this.gamma) * s;
    this.trend = this.beta * (level - this.level) + (1 - this.beta) * this.trend;
    this.level = level;
  }
  forecast(t, h) {
    return this.level + h * this.trend + this.season[(t + h) % DAY];
  }
}

export function replicasFor(load) {
  return Math.min(MAX_REPLICAS, Math.max(MIN_REPLICAS, Math.ceil(load / (MU * RHO))));
}

export function simulate(trace, policy = 'reactive', loadMinutes = 5, window = 30, initial = MIN_REPLICAS) {
  const model = policy === 'predictive' ? new HoltWinters(trace.slice(0, DAY)) : null;
  let ready = initial;
  let loading = [];
  const history = [];
  const out = { ready: [], loading: [], desired: [], forecast: [] };
  for (let t = 0; t < trace.length; t += 1) {
    ready += loading.filter(r => r <= t).length;
    loading = loading.filter(r => r > t);
    const observed = t > 0 ? trace[t - 1] : trace[0];
    let desired = replicasFor(observed);
    let ahead = null;
    if (model && t > DAY) {
      model.update(t - 1, observed);
      ahead = model.forecast(t - 1, loadMinutes + 1);
      desired = Math.max(desired, replicasFor(ahead));
    }
    history.push(desired);
    const total = ready + loading.length;
    if (desired > total) for (let i = 0; i < desired - total; i += 1) loading.push(t + loadMinutes);
    let keep = 0;
    for (let i = Math.max(0, history.length - 1 - window); i < history.length; i += 1) keep = Math.max(keep, history[i]);
    while (ready + loading.length > keep) {
      if (loading.length) loading.pop(); else ready -= 1;
    }
    out.ready.push(ready);
    out.loading.push(loading.length);
    out.desired.push(desired);
    out.forecast.push(ahead);
  }
  return out;
}

export function summarise(trace, run, start, end) {
  let gpuMinutes = 0; let unserved = 0; let short = 0; let starts = 0;
  let previous = run.ready[start - 1] + run.loading[start - 1];
  for (let t = start; t < end; t += 1) {
    gpuMinutes += run.ready[t] + run.loading[t];
    const gap = trace[t] - run.ready[t] * MU;
    if (gap > 0) { unserved += gap * 60 / 1000; short += 1; }
    const total = run.ready[t] + run.loading[t];
    starts += Math.max(0, total - previous);
    previous = total;
  }
  return { gpu_hours: gpuMinutes / 60, unserved_million_tokens: unserved, short_minutes: short, replica_starts: starts };
}
