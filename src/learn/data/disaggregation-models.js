// Models run by the Disaggregated Prefill & Decode lesson. Each function mirrors a
// programme in public/learn-code/disaggregation/ (dg_common.py, disagg_sim.py) with the
// same order of operations, so the page and a local run print the same numbers.

// ---------- model shape and replica (dg_common.py) ----------
export const LAYERS = 80;
export const D_MODEL = 8192;
export const D_FF = 28672;
export const KV_HEADS = 8;
export const HEAD_DIM = 128;
export const VOCAB = 128000;
export const BYTES = 2;

const ATTN_WEIGHTS = 2 * D_MODEL * D_MODEL + 2 * D_MODEL * KV_HEADS * HEAD_DIM;
const MLP_WEIGHTS = 3 * D_MODEL * D_FF;
const LAYER_WEIGHTS = ATTN_WEIGHTS + MLP_WEIGHTS;
const HEAD_WEIGHTS = VOCAB * D_MODEL;
const EMBED_WEIGHTS = VOCAB * D_MODEL;
export const MATMUL_WEIGHTS = LAYERS * LAYER_WEIGHTS + HEAD_WEIGHTS;
export const PARAMS = MATMUL_WEIGHTS + EMBED_WEIGHTS;
export const KV_PER_TOKEN = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES;

export const GPUS = 4;
export const FLOPS = GPUS * 989.5e12;
export const HBM = GPUS * 3.35e12;
const HBM_BYTES = GPUS * 80e9;
export const KV_BUDGET = 0.9 * HBM_BYTES - PARAMS * BYTES;

export function prefillFlops(n, done = 0) {
  const linear = 2 * MATMUL_WEIGHTS * n;
  const attention = LAYERS * (4 * D_MODEL * done * n + 2 * D_MODEL * n * n);
  return linear + attention;
}

export function stepTime(prefillTokens = 0, prefillDone = 0, contexts = []) {
  let flops = prefillTokens ? prefillFlops(prefillTokens, prefillDone) : 0;
  let traffic = MATMUL_WEIGHTS * BYTES;
  if (prefillTokens) traffic += KV_PER_TOKEN * (prefillDone + prefillTokens);
  for (const c of contexts) {
    flops += 2 * MATMUL_WEIGHTS + 4 * LAYERS * D_MODEL * c;
    traffic += KV_PER_TOKEN * c;
  }
  return Math.max(flops / FLOPS, traffic / HBM);
}

export const prefillTime = n => stepTime(n, 0, []);

/** Layer-by-layer transfer: [total, perLayer, exposed] in seconds. */
export function transfer(n, gbit, kvBytesPerToken = KV_PER_TOKEN, layers = LAYERS) {
  const total = n * kvBytesPerToken / (gbit * 1e9 / 8);
  const perLayer = total / layers;
  const computeLayer = prefillTime(n) / layers;
  const exposed = Math.max(perLayer, layers * perLayer - (layers - 1) * computeLayer);
  return [total, perLayer, exposed];
}

/** Arithmetic intensity (FLOP per byte) and time of a prefill or a decode step. */
export function intensity({ prompt = 0, batch = 0, context = 2000 }) {
  if (prompt) {
    const flops = prefillFlops(prompt);
    const traffic = MATMUL_WEIGHTS * BYTES + KV_PER_TOKEN * prompt;
    return { flops, traffic, ai: flops / traffic, time: prefillTime(prompt) };
  }
  const flops = batch * (2 * MATMUL_WEIGHTS + 4 * LAYERS * D_MODEL * context);
  const traffic = MATMUL_WEIGHTS * BYTES + batch * KV_PER_TOKEN * context;
  return { flops, traffic, ai: flops / traffic, time: stepTime(0, 0, Array(batch).fill(context)) };
}

// ---------- seeded randomness (dg_common.py) ----------
const imul = (a, b) => Math.imul(a, b) >>> 0;
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = imul(t ^ (t >>> 15), (t | 1) >>> 0);
    t = (((t + imul(t ^ (t >>> 7), (t | 61) >>> 0)) >>> 0) ^ t) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Nearest-rank percentiles; sorts once for several q. */
export function percentiles(values, qs) {
  const ordered = (values instanceof Float64Array ? values : Float64Array.from(values)).sort();
  return qs.map(q => ordered[Math.max(1, Math.ceil(Math.round(q * 1000) * ordered.length / 1000)) - 1]);
}
const exponential = (random, mean) => -Math.log(1.0 - random()) * mean;
// Python's round(): halves go to the even neighbour.
const pyRound = x => {
  const f = Math.floor(x), d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
};

// ---------- serving simulation (disagg_sim.py) ----------
export const SIM = { replicas: 8, requests: 1500, warmup: 150, meanOutput: 200, chunk: 512, seed: 5 };

function makeTrace(rate, meanPrompt) {
  const random = mulberry32(SIM.seed);
  let t = 0;
  const trace = [];
  for (let i = 0; i < SIM.requests; i += 1) {
    t += exponential(random, 1.0 / rate);
    const prompt = Math.max(1, pyRound(meanPrompt * (0.5 + random())));
    const output = Math.max(1, pyRound(exponential(random, SIM.meanOutput)));
    trace.push({ i, arrival: t, prompt, output, reserve: (prompt + output) * KV_PER_TOKEN, made: 0, first: null, last: null, done: 0, exposed: 0, dest: null });
  }
  return trace;
}

const replica = index => ({ index, waiting: [], running: [], ready: [], reserved: 0, end: Infinity, plan: null, busy: 0, batchTime: 0, decodeTime: 0, prefilling: null, linkFree: 0 });
const removeFrom = (list, item) => list.splice(list.indexOf(item), 1);

/**
 * mode: 'colocated' | 'chunked' | 'disaggregated'. traceWindow: [indices, from, to] records
 * the iterations of those replicas that overlap the window.
 */
export function runSim(mode, rate, meanPrompt, prefillReplicas = 4, gbit = 400, traceWindow = null) {
  const reqs = makeTrace(rate, meanPrompt);
  let gapCount = 0;
  for (const r of reqs) gapCount += r.output;
  const gaps = new Float64Array(gapCount), events = [], transfers = [];
  gapCount = 0;
  const pool = Array.from({ length: SIM.replicas }, (_, k) => replica(k));
  const prefill = mode === 'disaggregated' ? pool.slice(0, prefillReplicas) : [];
  const decode = mode === 'disaggregated' ? pool.slice(prefillReplicas) : [];
  const queue = [];

  const account = (rep, dur, batch) => {
    rep.busy += dur;
    if (batch.length) { rep.batchTime += batch.length * dur; rep.decodeTime += dur; }
  };
  const note = (rep, kind, start, end, req = null) => {
    if (traceWindow && traceWindow[0].includes(rep.index) && end > traceWindow[1] && start < traceWindow[2]) events.push([rep.index, kind, start, end, req ? req.i : -1]);
  };
  const emit = (rep, t, batch) => {
    for (const r of batch) {
      if (r.made === 0) r.first = t;
      else if (r.i >= SIM.warmup) { gaps[gapCount] = t - r.last; gapCount += 1; }
      r.last = t;
      r.made += 1;
      if (r.made === r.output) { removeFrom(rep.running, r); rep.reserved -= r.reserve; }
    }
  };
  const join = (rep, p, t) => {
    p.made = 1; p.first = t; p.last = t;
    rep.running.push(p);
    if (p.output === 1) { removeFrom(rep.running, p); rep.reserved -= p.reserve; }
  };

  const startMixed = (rep, t) => {
    const head = rep.waiting.length ? rep.waiting[0] : null;
    const fits = head !== null && rep.reserved + head.reserve <= KV_BUDGET;
    const contexts = rep.running.map(r => r.prompt + r.made);
    let dur;
    if (mode === 'colocated') {
      if (fits) {
        rep.waiting.shift();
        rep.reserved += head.reserve;
        rep.prefilling = head;
        rep.plan = ['prefill', head, 0, head.prompt, []];
        dur = prefillTime(head.prompt);
      } else if (rep.running.length) {
        rep.plan = ['decode', null, 0, 0, [...rep.running]];
        dur = stepTime(0, 0, contexts);
      } else { rep.end = Infinity; rep.plan = null; return; }
    } else {
      if (rep.prefilling === null && fits) {
        rep.waiting.shift();
        rep.reserved += head.reserve;
        rep.prefilling = head;
      }
      const p = rep.prefilling;
      const k = p ? Math.min(SIM.chunk, p.prompt - p.done) : 0;
      if (k === 0 && !rep.running.length) { rep.end = Infinity; rep.plan = null; return; }
      rep.plan = ['mixed', p, p ? p.done : 0, k, [...rep.running]];
      dur = stepTime(k, p ? p.done : 0, contexts);
    }
    account(rep, dur, rep.plan[4]);
    note(rep, rep.plan[0], t, t + dur, rep.plan[1]);
    rep.end = t + dur;
  };
  const finishMixed = (rep, t) => {
    const [kind, p, , k, batch] = rep.plan;
    emit(rep, t, batch);
    if (kind === 'prefill') { rep.prefilling = null; join(rep, p, t); }
    else if (p !== null) {
      p.done += k;
      if (p.done === p.prompt) { rep.prefilling = null; join(rep, p, t); }
    }
    startMixed(rep, t);
  };

  const startPrefills = t => {
    for (const rep of prefill) {
      if (rep.end !== Infinity || !queue.length) continue;
      const head = queue[0];
      let best = null;
      for (const d of decode) if (d.reserved + head.reserve <= KV_BUDGET && (best === null || d.reserved < best.reserved)) best = d;
      if (best === null) return;
      queue.shift();
      best.reserved += head.reserve;
      head.dest = best;
      const dur = prefillTime(head.prompt);
      rep.plan = ['prefill', head, t, 0, []];
      account(rep, dur, []);
      note(rep, 'prefill', t, t + dur, head);
      rep.end = t + dur;
    }
  };
  const finishPrefill = (rep, t) => {
    const r = rep.plan[1], started = rep.plan[2];
    const total = r.prompt * KV_PER_TOKEN / (gbit * 1e9 / 8);
    const perLayer = total / LAYERS;
    const computeLayer = (t - started) / LAYERS;
    const begin = Math.max(rep.linkFree, started + computeLayer);
    const arrive = Math.max(begin + total, t + perLayer);
    rep.linkFree = arrive;
    r.exposed = arrive - t;
    note(rep, 'transfer', begin, arrive, r);
    transfers.push([arrive, r]);
    rep.end = Infinity; rep.plan = null;
    startPrefills(t);
  };
  const startDecode = (rep, t) => {
    rep.running.push(...rep.ready);
    rep.ready = [];
    if (!rep.running.length) { rep.end = Infinity; rep.plan = null; return; }
    const dur = stepTime(0, 0, rep.running.map(r => r.prompt + r.made));
    rep.plan = ['decode', null, 0, 0, [...rep.running]];
    account(rep, dur, rep.plan[4]);
    note(rep, 'decode', t, t + dur);
    rep.end = t + dur;
  };
  const finishDecode = (rep, t) => {
    const before = rep.running.length;
    emit(rep, t, rep.plan[4]);
    if (rep.running.length < before) startPrefills(t);
    startDecode(rep, t);
  };

  let next = 0, now = 0;
  for (;;) {
    let when = Infinity, kind = null, who = null;
    for (let j = 0; j < transfers.length; j += 1) if (transfers[j][0] < when) { when = transfers[j][0]; kind = 'transfer'; who = j; }
    for (const rep of pool) if (rep.end < when) { when = rep.end; kind = 'replica'; who = rep; }
    if (next < SIM.requests && reqs[next].arrival < when) { when = reqs[next].arrival; kind = 'arrival'; who = reqs[next]; }
    if (kind === null) break;
    now = when;
    if (kind === 'arrival') {
      next += 1;
      if (mode === 'disaggregated') { queue.push(who); startPrefills(now); }
      else {
        let best = null, bestLoad = Infinity;
        for (const rep of pool) {
          const load = rep.waiting.length + rep.running.length + (rep.prefilling !== null ? 1 : 0);
          if (load < bestLoad) { best = rep; bestLoad = load; }
        }
        best.waiting.push(who);
        if (best.end === Infinity) startMixed(best, now);
      }
    } else if (kind === 'transfer') {
      const [, r] = transfers.splice(who, 1)[0];
      const d = r.dest;
      d.ready.push(r);
      if (d.end === Infinity) startDecode(d, now);
    } else if (mode !== 'disaggregated') finishMixed(who, now);
    else if (prefill.includes(who)) finishPrefill(who, now);
    else finishDecode(who, now);
  }

  const measured = reqs.filter(r => r.i >= SIM.warmup);
  const ttft = measured.map(r => r.first - r.arrival);
  const workers = mode === 'disaggregated' ? prefill : pool;
  const deciders = mode === 'disaggregated' ? decode : pool;
  let exposedSum = 0;
  for (const r of measured) exposedSum += r.exposed;
  let busy = 0, batchTime = 0, decodeTime = 0;
  for (const p of workers) busy += p.busy;
  for (const d of deciders) { batchTime += d.batchTime; decodeTime += d.decodeTime; }
  const [ttft50, ttft99] = percentiles(ttft, [0.5, 0.99]);
  const [itl50, itl99] = percentiles(gaps.subarray(0, gapCount), [0.5, 0.99]);
  return {
    ttft_p50: ttft50, ttft_p99: ttft99, itl_p50: itl50, itl_p99: itl99,
    exposed_mean: exposedSum / measured.length,
    busy: busy / (workers.length * now),
    batch: batchTime / decodeTime,
    events,
  };
}
