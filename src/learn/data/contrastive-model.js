/* Exact models of the lesson on contrastive learning. The same numbers come from public/learn-code/contrastive/lineup.py. */

export const DESIGNS = 24, OTHER = 0.1;

/** Softmax over one line-up; the partner stands first. */
export function shares(similarity, tau) {
  const top = Math.max(...similarity), e = similarity.map(s => Math.exp((s - top) / tau)), sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / sum);
}
/** How the strangers divide the push among themselves. */
export function pushes(p) {
  const all = p.slice(1).reduce((a, b) => a + b, 0);
  return p.slice(1).map(v => v / all);
}
/** 1 / sum of squared shares of the push. */
export const effectiveStrangers = p => 1 / pushes(p).reduce((a, q) => a + q * q, 0);

/* ------------------------------------------------ what a score can prove (bits) */
export const truth = Math.log2(DESIGNS) + (1 - OTHER) * Math.log2(1 - OTHER) + OTHER * Math.log2(OTHER / (DESIGNS - 1));
export const RATIOS = { best: (1 - OTHER) * (DESIGNS - 1) / OTHER, timid: 5, sure: 2000 };
export const CANDIDATES = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
/** log2(candidates) minus the expected loss, when a matching sock is scored `ratio` times one that does not match. */
export function proves(candidates, ratio, lookalikes = true) {
  const strangers = candidates - 1, q = 1 / DESIGNS;
  const cost = n => { const others = n * ratio + strangers - n; return (1 - OTHER) * Math.log2((ratio + others) / ratio) + OTHER * Math.log2(1 + others); };
  if (!lookalikes) return Math.log2(candidates) - cost(0);
  let loss = 0, logp = strangers * Math.log(1 - q);
  for (let n = 0; n <= strangers; n += 1) {
    loss += Math.exp(logp) * cost(n);
    logp += Math.log((strangers - n) / (n + 1)) + Math.log(q / (1 - q));
  }
  return Math.log2(candidates) - loss;
}

/* ------------------------------------------------ a list of keys and an encoder that wanders (a picture, not a training) */
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const STEPS = 700;
const walk = (() => { const r = random(11), out = [0]; for (let i = 1; i < STEPS; i += 1) out.push(out[i - 1] + (r() < 0.5 ? -9 : 9)); return out; })();
/** Angles of the encoder and of its slow copy over the last `show` steps. */
export function wander(m, show) {
  let slow = walk[0];
  const slowly = walk.map(v => { slow = m * slow + (1 - m) * v; return slow; });
  return { fast: walk.slice(-show), slow: slowly.slice(-show) };
}
/** How far (in degrees) the stored keys of a list are from what the slow copy says today. */
export function stale(m, steps) {
  const { slow } = wander(m, steps), now = slow[slow.length - 1];
  return Math.max(...slow.map(v => Math.abs(v - now)));
}
