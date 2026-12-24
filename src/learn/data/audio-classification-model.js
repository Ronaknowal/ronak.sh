/* The rules of the audio classification lesson, as in rules.py and pooling_by_hand.py.
 * An event is [kind, onset, offset] in seconds; a run is [first step, step after the last]. */

export const KINDS = ['knock', 'alarm', 'timer', 'rising', 'falling', 'motor'];

const sum = row => row.reduce((a, b) => a + b, 0);

/** Clip score and the slope of the clip score at every step. `share` is used by attention only. */
export function pool(p, rule, share) {
  if (rule === 'max') { const at = p.indexOf(Math.max(...p)); return { score: p[at], slope: p.map((_, j) => (j === at ? 1 : 0)) }; }
  if (rule === 'average') return { score: sum(p) / p.length, slope: p.map(() => 1 / p.length) };
  if (rule === 'attention') return { score: sum(p.map((v, j) => v * share[j])), slope: share };
  const all = sum(p), score = sum(p.map(v => v * v)) / all;
  return { score, slope: p.map(v => (2 * v - score) / all) };
}

export function runs(on) {
  const out = [];
  let start = null;
  for (let j = 0; j <= on.length; j++) {
    if (on[j] && start === null) start = j;
    if (!on[j] && start !== null) { out.push([start, j]); start = null; }
  }
  return out;
}
export function smooth(on, width) {
  const half = (width - 1) / 2;
  return on.map((_, j) => { let n = 0; for (let i = j - half; i <= j + half; i++) n += on[i] ? 1 : 0; return n > half; });
}
export function closeGaps(found, longest) {
  const out = [];
  for (const [a, b] of found) {
    if (out.length && a - out.at(-1)[1] <= longest) out[out.length - 1] = [out.at(-1)[0], b]; else out.push([a, b]);
  }
  return out;
}
export const dropShort = (found, shortest) => found.filter(([a, b]) => b - a >= shortest);

/** Outer edges of a run of output steps, five centred frames of 320 samples each, in seconds. */
export const toSeconds = ([a, b]) => [Math.max(0, (5 * a - 0.5) * 0.02), (5 * b - 0.5) * 0.02];

export function segmentCounts(truth, found, seconds = 10) {
  const cells = events => new Set(events.flatMap(([kind, a, b]) => Array.from({ length: seconds }, (_, j) => j).filter(j => a < j + 1 - 1e-9 && b > j + 1e-9).map(j => `${kind}:${j}`)));
  const t = cells(truth), f = cells(found);
  let substitutions = 0, deletions = 0, insertions = 0;
  for (let j = 0; j < seconds; j++) {
    const extra = [...f].filter(c => c.endsWith(`:${j}`) && !t.has(c)).length, missed = [...t].filter(c => c.endsWith(`:${j}`) && !f.has(c)).length;
    substitutions += Math.min(extra, missed); deletions += Math.max(0, missed - extra); insertions += Math.max(0, extra - missed);
  }
  const correct = [...f].filter(c => t.has(c)).length;
  return { correct, false: f.size - correct, missed: t.size - correct, substitutions, deletions, insertions, cells: { truth: t, found: f } };
}
export const fits = ([kind, a, b], [other, c, d], tolerance = 0.2) => kind === other && Math.abs(c - a) <= tolerance + 1e-9 && Math.abs(d - b) <= Math.max(tolerance, 0.5 * (b - a)) + 1e-9;
export function eventCounts(truth, found, tolerance = 0.2) {
  const partner = new Map();
  const place = (i, seen) => {
    for (let j = 0; j < found.length; j++) {
      if (seen.has(j) || !fits(truth[i], found[j], tolerance)) continue;
      seen.add(j);
      if (!partner.has(j) || place(partner.get(j), seen)) { partner.set(j, i); return true; }
    }
    return false;
  };
  const correct = truth.filter((_, i) => place(i, new Set())).length;
  return { correct, false: found.length - correct, missed: truth.length - correct, partner };
}
/** Precision, recall and F1; null where a score is not defined. */
export function rates({ correct, false: wrong, missed }) {
  return { precision: correct + wrong ? correct / (correct + wrong) : null, recall: correct + missed ? correct / (correct + missed) : null, f1: correct + wrong + missed ? 2 * correct / (2 * correct + wrong + missed) : null };
}

/** A table packed as base64, one byte per cell, column after column. Returns columns of numbers from 0 to 1. */
export function unpack(text, rows) {
  const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
  return Array.from({ length: bytes.length / rows }, (_, m) => Array.from(bytes.subarray(m * rows, (m + 1) * rows), v => v / 255));
}

/* The colour scale and picture format of the Audio Sampling lesson. */
const stops = [[0, [10, 10, 10]], [0.3, [52, 34, 58]], [0.6, [160, 78, 56]], [0.82, [232, 170, 74]], [1, [255, 240, 205]]];
/** The power scale: 0 is near black, 1 is pale amber. */
export function shade(v) {
  const u = Math.max(0, Math.min(1, v)), i = Math.max(1, stops.findIndex(([s]) => u <= s)), [a, from] = stops[i - 1], [b, to] = stops[i];
  return from.map((c, j) => Math.round(c + (to[j] - c) * (u - a) / (b - a)));
}
const palette = Array.from({ length: 256 }, (_, i) => shade(i / 255));
/** A table (columns of values from 0 to 1, low rows first) as an 8-bit BMP data address, row 0 at the bottom. */
export function picture(columns, rows = columns[0].length) {
  const W = columns.length, stride = Math.ceil(W / 4) * 4, offset = 54 + 1024, bytes = new Uint8Array(offset + stride * rows), view = new DataView(bytes.buffer);
  bytes[0] = 66; bytes[1] = 77; view.setUint32(2, bytes.length, true); view.setUint32(10, offset, true); view.setUint32(14, 40, true);
  view.setInt32(18, W, true); view.setInt32(22, rows, true); view.setUint16(26, 1, true); view.setUint16(28, 8, true); view.setUint32(34, stride * rows, true); view.setUint32(46, 256, true);
  palette.forEach(([r, g, b], i) => bytes.set([b, g, r, 0], 54 + 4 * i));
  for (let c = 0; c < W; c++) for (let r = 0; r < rows; r++) bytes[offset + r * stride + c] = Math.round(255 * Math.max(0, Math.min(1, columns[c][r])));
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:image/bmp;base64,${btoa(text)}`;
}
