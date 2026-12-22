/* Exact models behind the discrete-diffusion lesson's drawings and labs: the 432-sentence toy
 * language of toy_language.py, its best possible denoiser, and small seeded runs of corruption
 * and unmasking. verify-models.mjs compares every number with the programmes' output. */

const ANIMALS = ['cat', 'dog', 'bird'], ADJECTIVES = ['small', 'old', 'red'];
export const WORDS = ['one', 'two', ...ADJECTIVES, 'cat', 'dog', 'bird', 'cats', 'dogs', 'birds', 'sees', 'hears', 'see', 'hear'];
export const K = WORDS.length, LENGTH = 7, MASK = K;
export const SLOTS = ['number', 'adjective', 'noun', 'verb', 'number', 'adjective', 'noun'];
const P_ANIMAL = [0.5, 0.3, 0.2], P_ADJ = [[0.6, 0.3, 0.1], [0.3, 0.6, 0.1], [0.3, 0.1, 0.6]], P_VERB = [0.6, 0.4];
const id = word => WORDS.indexOf(word);

export const SENTENCES = [], P = [];
for (const n1 of [0, 1]) for (const a1 of [0, 1, 2]) for (const s1 of [0, 1, 2]) for (const v of [0, 1])
  for (const n2 of [0, 1]) for (const a2 of [0, 1, 2]) for (const s2 of [0, 1, 2]) {
    if (s1 === s2) continue;
    const plural = n => (n ? 's' : '');
    SENTENCES.push([n1 ? 'two' : 'one', ADJECTIVES[a1], ANIMALS[s1] + plural(n1), n1 ? ['see', 'hear'][v] : ['sees', 'hears'][v],
      n2 ? 'two' : 'one', ADJECTIVES[a2], ANIMALS[s2] + plural(n2)].map(id));
    P.push(0.5 * P_ANIMAL[s1] * P_ADJ[s1][a1] * P_VERB[v] * 0.5 * P_ANIMAL[s2] / (1 - P_ANIMAL[s1]) * P_ADJ[s2][a2]);
  }
export const ENTROPY = -P.reduce((sum, p) => sum + p * Math.log2(p), 0);

export const words = ids => ids.map(i => (i === MASK ? '____' : WORDS[i])).join(' ');

/** For each slot the probability of every word given the visible ones: LENGTH arrays of K numbers.
 *  If the visible words already break a rule, no sentence fits and the unconditional shares are used. */
export function denoise(ids) {
  const table = Array.from({ length: LENGTH }, () => new Array(K).fill(0));
  let total = 0;
  const add = fits => SENTENCES.forEach((s, n) => {
    if (fits && !s.every((w, i) => ids[i] === MASK || ids[i] === w)) return;
    total += P[n];
    s.forEach((w, i) => { table[i][w] += P[n]; });
  });
  add(true);
  const stuck = total === 0;
  if (stuck) add(false);
  return { table: table.map(row => row.map(p => p / total)), stuck };
}

export function rulesBroken(ids) {
  const w = ids.map(i => WORDS[i]), broken = [];
  const many = noun => noun.endsWith('s');
  if ((w[0] === 'two') !== many(w[2])) broken.push(`“${w[0]} … ${w[2]}”`);
  if ((w[4] === 'two') !== many(w[6])) broken.push(`“${w[4]} … ${w[6]}”`);
  if ((w[0] === 'two') !== ['see', 'hear'].includes(w[3])) broken.push(`“${w[0]} … ${w[3]}”`);
  if (w[2].replace(/s$/, '') === w[6].replace(/s$/, '')) broken.push(`${w[2].replace(/s$/, '')} named twice`);
  return broken;
}

/** A small seeded generator (mulberry32). */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const draw = (probs, u) => {
  let sum = 0;
  for (let i = 0; i < probs.length; i++) { sum += probs[i]; if (u < sum) return i; }
  return probs.lastIndexOf(Math.max(...probs));
};

/* ---------------------------------------------------------------- the forward chain */

export const STEPS = 8;
/** One corrupted history of a sentence: states[t][slot] for t = 0..STEPS, with keep-probability
 *  1 − t/STEPS through step t (so the step-t chance of a redraw is 1/(STEPS − t + 1)). */
export function corrupt(ids, kind, seed = 11) {
  const next = random(seed), states = [ids];
  for (let t = 1; t <= STEPS; t++) {
    const beta = 1 / (STEPS - t + 1), before = states[t - 1];
    states.push(before.map(w => {
      const redraw = next() < beta, pick = Math.min(K - 1, Math.floor(next() * K));
      if (!redraw || w === MASK) return w;
      return kind === 'mask' ? MASK : pick;
    }));
  }
  return states;
}

/* ---------------------------------------------------------------- unmasking */

export const commitCounts = (hidden, calls) => {
  const n = Math.min(calls, hidden);
  return Array.from({ length: n }, (_, i) => Math.floor(hidden / n) + (i < hidden % n ? 1 : 0));
};
/** One run with the best denoiser. Returns one record per call: the words before it, the
 *  predictions, the slots committed and the words after it. */
export function unmaskRun(calls, order, seed, start = new Array(LENGTH).fill(MASK)) {
  const next = random(seed * 977 + 13), record = [];
  let ids = start;
  for (const count of commitCounts(ids.filter(w => w === MASK).length, calls)) {
    const { table, stuck } = denoise(ids);
    const drawn = table.map(row => draw(row, next()));
    const noise = table.map(() => next());
    const score = i => (order === 'random' ? noise[i] : table[i][drawn[i]] + 1e-9 * noise[i]);
    const chosen = ids.map((w, i) => i).filter(i => ids[i] === MASK).sort((a, b) => score(b) - score(a)).slice(0, count);
    const after = ids.map((w, i) => (chosen.includes(i) ? drawn[i] : w));
    record.push({ before: ids, table, stuck, chosen, after });
    ids = after;
  }
  return record;
}

/** Mean bits per hidden word when k words are hidden, for the best denoiser (all sets, all sentences). */
export function idealByCount() {
  const out = new Array(LENGTH).fill(0), sets = new Array(LENGTH).fill(0);
  for (let b = 1; b < 2 ** LENGTH; b++) {
    const hidden = Array.from({ length: LENGTH }, (_, i) => Boolean((b >> i) & 1)), k = hidden.filter(Boolean).length;
    const groups = new Map();
    SENTENCES.forEach((s, n) => { const key = s.map((w, i) => (hidden[i] ? '' : w)).join(); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(n); });
    let bits = 0;
    for (const members of groups.values()) {
      const total = members.reduce((sum, n) => sum + P[n], 0);
      for (let i = 0; i < LENGTH; i++) if (hidden[i]) {
        const share = {};
        for (const n of members) share[SENTENCES[n][i]] = (share[SENTENCES[n][i]] || 0) + P[n];
        for (const p of Object.values(share)) bits -= p * Math.log2(p / total);
      }
    }
    out[k - 1] += bits / k; sets[k - 1] += 1;
  }
  return out.map((v, i) => v / sets[i]);
}

/* ---------------------------------------------------------------- the worked matrices */

export const HAND = ['small', 'old', 'red', 'MASK'];
/** One step for three words (and MASK when `kind` is 'mask'), keep-probability alpha. */
export const oneStep = (alpha, kind) => (kind === 'mask'
  ? [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (i === 3 ? Number(j === 3) : j === 3 ? 1 - alpha : alpha * (i === j))))
  : [0, 1, 2].map(i => [0, 1, 2].map(j => (1 - alpha) / 3 + alpha * (i === j))));
export const product = (A, B) => A.map(row => B[0].map((_, j) => row.reduce((sum, v, k) => sum + v * B[k][j], 0)));
