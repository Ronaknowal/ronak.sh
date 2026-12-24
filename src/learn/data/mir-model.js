/* The lesson's models in the browser. Same rules as public/learn-code/mir (beat_path.py, chroma_chords.py). */
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const chordName = c => (c < 0 ? 'none' : names[c % 12] + (c >= 12 ? 'm' : ''));
export const major = [0, 4, 7], minor = [0, 3, 7];

export const stepCost = (step, period, w) => w * Math.log2(step / period) ** 2;
/** The best beat path over a curve: frames of its beats, and the two tables. */
export function bestPath(curve, period, w) {
  const best = [...curve], from = curve.map(() => -1), first = Math.max(1, Math.floor(period / 2 + (period / 2 % 1 === 0.5 && Math.floor(period / 2) % 2 === 1 ? 0.5 : 0)));
  for (let m = first; m < curve.length; m++) {
    let top = -Infinity, at = -1;
    for (let step = first; step <= 2 * period && step <= m; step++) { const total = best[m - step] - stepCost(step, period, w); if (total > top) { top = total; at = m - step; } }
    if (top > 0) { best[m] += top; from[m] = at; }
  }
  let m = 0;
  best.forEach((v, i) => { if (v > best[m]) m = i; });
  const beats = [];
  while (m >= 0) { beats.push(m); m = from[m]; }
  return { beats: beats.reverse(), best, from };
}

/** Overtones h = 1..count, strength 1 / h^fall; a pitch between two keys is shared by both, by nearness. */
export function fold(pitches, { fall = 1, cents = 0, count = 8 } = {}) {
  const v = list(12, () => 0);
  for (const p of pitches) for (let h = 1; h <= count; h++) {
    const pitch = p + cents / 100 + 12 * Math.log2(h), low = Math.floor(pitch), s = 1 / h ** fall;
    v[low % 12] += (1 - pitch + low) * s; v[(low + 1) % 12] += (pitch - low) * s;
  }
  return v;
}
export const members = c => (c >= 12 ? minor : major).map(s => (c + s) % 12);
export function closeness(v) {
  const size = Math.hypot(...v);
  return list(24, c => (size < 1e-9 ? 0 : members(c).reduce((sum, i) => sum + v[i], 0) / Math.sqrt(3) / size));
}
/** The four curves of the beat lab. */
export const curves = {
  traced: ['the traced curve', [5, 0, 0, 0, 4, 0, 3, 0, 0, 0, 0, 0, 5]],
  even: ['an equal hit every 4 frames', [4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 4]],
  late: ['one hit a frame late', [5, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 4, 0, 0, 0, 5]],
  slower: ['hits that slow down', [4, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4]],
};
