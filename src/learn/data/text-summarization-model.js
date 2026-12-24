// TextRank, MMR and ROUGE as they run in the page. The programs in public/learn-code/text-summarization
// compute the same numbers in Python.

export const notice = [
  'The Tarn Island ferry will stop running on Monday for nine days of engine repairs.',
  'Engineers found a cracked engine mount on the ferry during a safety check on Thursday.',
  'The cracked mount must be replaced before the ferry can run again, the council said.',
  'A smaller boat, the Skerrawick, will carry passengers but no cars.',
  'Island residents who need hospital visits can book free seats on the smaller boat.',
  'The ferry has served the island since 1987.',
];
export const secondNotice = 'Engine repairs will stop the Tarn Island ferry for nine days, the council said.';
export const stopWords = 'the a an will on for of during before can who has since but no must be'.split(' ');

export const words = text => text.normalize('NFC').toLowerCase().match(/\d+(?:\.\d+)?|\p{L}+/gu) ?? [];
const content = text => new Set(words(text).filter(w => !stopWords.includes(w)));

/** Link weights between sentences: shared content words, plain ("count") or corrected for length. */
export function linkWeights(sentences, kind = 'count') {
  const sets = sentences.map(content);
  return sets.map((a, i) => sets.map((b, j) => {
    const shared = [...a].filter(w => b.has(w)).length;
    if (i === j || !shared) return 0;
    if (kind === 'cosine') return shared / Math.sqrt(a.size * b.size);
    if (kind === 'log') return shared / Math.max(Math.log(a.size) + Math.log(b.size), 1e-9);
    return shared;
  }));
}

/** One round of voting. A sentence without links passes nothing on. */
export function vote(w, r, d) {
  const out = w.map(row => row.reduce((a, b) => a + b, 0));
  return r.map((_, i) => 1 - d + d * r.reduce((sum, rj, j) => sum + (out[j] ? rj * w[j][i] / out[j] : 0), 0));
}
export function rounds(w, d, n, start) {
  let r = start ?? w.map(() => 1);
  for (let k = 0; k < n; k++) r = vote(w, r, d);
  return r;
}
export const ranked = scores => scores.map((v, i) => [i, v]).sort((a, b) => (Math.abs(a[1] - b[1]) < 1e-9 ? a[0] - b[0] : b[1] - a[1])).map(([i]) => i);

/** Picks k sentences. Each step records every remaining candidate: gain, penalty and their difference. */
export function mmr(relevance, closeness, lambda, k) {
  const chosen = [], steps = [];
  while (chosen.length < k) {
    const table = relevance.map((v, i) => ({ i, gain: lambda * v, cost: (1 - lambda) * Math.max(0, ...chosen.map(j => closeness[i][j])) })).filter(row => !chosen.includes(row.i));
    const best = table.reduce((a, b) => (b.gain - b.cost > a.gain - a.cost + 1e-12 ? b : a));
    steps.push({ before: [...chosen], table, pick: best.i });
    chosen.push(best.i);
  }
  return { chosen, steps };
}

const prf = (matched, c, r) => { const p = c ? matched / c : 0, q = r ? matched / r : 0; return { matched, c, r, p, q, f: p + q ? 2 * p * q / (p + q) : 0 }; };

/** Clipped overlap of runs of n words, with the matched starting places on both sides. */
export function rougeN(candidate, reference, n) {
  const runs = list => list.slice(0, Math.max(0, list.length - n + 1)).map((_, i) => list.slice(i, i + n).join(' '));
  const a = runs(candidate), b = runs(reference), free = b.map(() => true), left = [], right = [];
  a.forEach((run, i) => { const j = b.findIndex((other, m) => free[m] && other === run); if (j >= 0) { free[j] = false; left.push(i); right.push(j); } });
  return { ...prf(left.length, a.length, b.length), left, right };
}
/** Longest common subsequence, with the matched places on both sides. */
export function rougeL(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const left = [], right = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { left.push(i++); right.push(j++); } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  }
  return { ...prf(left.length, a.length, b.length), left, right };
}
export const rouge = (kind, a, b) => (kind === 'L' ? rougeL(a, b) : rougeN(a, b, Number(kind)));

export const reference = 'The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers but no cars.';
export const starters = [
  ['pair', 'S1 and S4, copied', `${notice[0]} ${notice[3]}`],
  ['lead', 'S1 and S2, copied', `${notice[0]} ${notice[1]}`],
  ['cars', 'one word wrong', 'The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers and cars.'],
  ['swap', 'boat and ferry swapped', 'The smaller boat stops on Monday for nine days. The Tarn Island ferry will carry passengers but no cars.'],
  ['own', 'true, in other words', 'Tarn Island loses its car ferry for just over a week from Monday, though foot travellers can still cross on a replacement vessel.'],
];

/** One step of a pointer model; every input number is set by hand. */
export const pointer = {
  gen: 0.3,
  source: ['a', 'smaller', 'boat', 'the', 'skerrawick', 'will', 'carry', 'passengers', 'but', 'no', 'cars'],
  attention: [0.02, 0.05, 0.12, 0.05, 0.68, 0.03, 0.02, 0.01, 0.01, 0, 0.01],
  vocabulary: { the: 0.4, called: 0.25, boat: 0.15, will: 0.1, a: 0.06, ferry: 0.04 },
};
export const pointerMix = word => pointer.gen * (pointer.vocabulary[word] ?? 0) + (1 - pointer.gen) * pointer.source.reduce((s, w, i) => s + (w === word ? pointer.attention[i] : 0), 0);
