/* Everything the question answering lesson computes in the page: scoring answers, choosing spans,
 * and the invented archive text it quotes. The archive is also in public/learn-code/question-answering/archive.py. */

export const lighthouse = 'Tern Point Lighthouse was designed by Ada Morcom and built by the Pellow Company between 1871 and 1874. Its lamp was first lit by keeper Josiah Venn on 3 March 1875. The tower is 31 metres tall and stands on the northern tip of Sallow Island. The Harbour Trust bought the building in 1962, and volunteers led by Ruth Okafor reopened it to visitors in 1988.';

/* ------------------------------------------------------------ scoring */

export const tokensOf = text => text.toLowerCase().replace(/[!-/:-@[-`{-~]/g, '').replace(/\b(a|an|the)\b/g, ' ').split(/\s+/).filter(Boolean);

export function score(accepted, given) {
  const a = tokensOf(accepted), g = tokensOf(given), left = [...a];
  const hit = g.map(word => { const i = left.indexOf(word); if (i < 0) return false; left[i] = null; return true; });
  const back = [...g], hitA = a.map(word => { const i = back.indexOf(word); if (i < 0) return false; back[i] = null; return true; });
  const shared = hit.filter(Boolean).length, exact = a.join(' ') === g.join(' ');
  const f1 = !a.length || !g.length ? (exact ? 1 : 0) : 2 * shared / (a.length + g.length);
  return { a, g, hit, hitA, shared, exact, f1 };
}

/* ------------------------------------------------------------ spans */

/** Best span of at most `longest` tokens, and the best start and end taken separately. */
export function decode(s, e, longest) {
  let best = { score: -Infinity, i: 0, j: 0 };
  for (let i = 0; i < s.length; i++) for (let j = i; j < Math.min(s.length, i + longest); j++) if (s[i] + e[j] > best.score) best = { score: s[i] + e[j], i, j };
  const top = list => list.indexOf(Math.max(...list));
  return { ...best, start: top(s), end: top(e) };
}

/** Joins word pieces back into text: a piece that starts with # continues the word before it. */
export const joinPieces = pieces => pieces.reduce((out, p) => (p.startsWith('#') ? out + p.slice(1) : /^[.,]$/.test(p) || !out ? out + p : `${out} ${p}`), '');

/* Scores the trained reader (seed 0) gave on one sentence of the archive. Position 0 is [CLS]. */
export const sentence = "Haddad left for Port Sable in 1981, and Lisle directed the company until 1999.";
export const pieces = ["Had", "#dad", "left", "for", "Port", "Sable", "in", "1981", "#,", "and", "Li", "#sle", "directed", "the", "company", "until", "1999", "#."];
export const read = [
  { q: "Who left for Port Sable?", s: [-0.64, 5.6, 1.43, -5.54, -5.42, -3.63, -3.29, -6.29, -3.66, -6.29, -5.92, 4.93, 3.03, -4.53, -6.48, -4.76, -5.96, -5.74, -4.83], e: [-0.6, -0.02, 6.56, -5.05, -4.86, -4.43, -3.28, -5.3, -1.65, -5.13, -4.5, -0.86, 6.25, -3.42, -5.34, -4.09, -5.61, -5.04, -4.45] },
  { q: "Where did Haddad go in 1981?", s: [-0.26, -3.18, -5.33, -5.17, -4.8, 3.3, 4.45, -6.67, -5.33, -6.6, -6.45, 1.52, -0.24, -6.16, -6.7, -5.49, -6.56, -6.23, -5.57], e: [-0.16, -5.46, -3.49, -4.45, -3.11, 2.66, 5.48, -5.72, -4.37, -5.43, -5.32, -3.67, 3.1, -5.26, -5.32, -4.21, -6.07, -5.41, -4.77] },
  { q: "Who directed the company until 1999?", s: [-0.63, 3.92, -1.33, -5.77, -5.33, 0.63, 0.89, -6.74, -5.21, -6.34, -5.59, 5.49, 2.42, -5.37, -6.39, -4.9, -4.93, -4.84, -4.6], e: [-0.65, -2.46, 3.73, -5.56, -4.78, -1.37, 1.42, -6.21, -4.12, -5.45, -3.99, -0.51, 6.43, -4.8, -5.33, -4.5, -4.98, -4.76, -4.21] },
  { q: "Who left in 1981?", s: [-0.05, 4.37, -1.0, -5.87, -5.08, 2.46, 2.12, -6.69, -5.39, -6.72, -6.13, 4.48, 2.22, -5.26, -6.66, -4.97, -6.45, -6.12, -5.65], e: [-0.01, -1.91, 4.29, -5.73, -4.35, 0.18, 2.82, -6.05, -4.57, -5.61, -4.91, -1.93, 5.39, -4.47, -5.45, -4.21, -6.25, -5.47, -4.94] },
];

/* Five words with scores made up by hand, where the best start and the best end do not fit together. */
export const handmade = { words: ['designed', 'by', 'Ada', 'Morcom', 'and'], s: [0.5, 1, 4, 2, -1], e: [0, 4.5, 1, 3.5, 0.5] };
