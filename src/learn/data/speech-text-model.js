import { clip, melFilters, applyBands, picture, scaled, spectrogram, table, FS } from './audio-sampling-model.js';

/* The model behind the drawings and labs of the speech recognition and text-to-speech lesson. */

export { FS, clip };
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const once = make => { let kept; return () => (kept ??= make()); };

/* ------------------------------------------------------------ the clip "see two" */

/** Sounds with their first and last hundredth of a second. The t of the clip is a gap of 8 frames and a burst of 5. */
export const spoken = [['s', 20, 37], ['ee', 37, 62], ['t', 62, 75], ['oo', 75, 102]];
const bands = once(() => melFilters());
export const melOf = x => spectrogram(x).map(column => applyBands(bands(), column));
export const clipMel = once(() => picture(scaled(table().map(column => applyBands(bands(), column)), 60)));
/** Frames 20 to 101: the spoken part. */
export const cutMel = once(() => picture(scaled(table().map(column => applyBands(bands(), column)), 60).slice(20, 102)));
export const melPicture = x => picture(scaled(melOf(x), 60));

/* ------------------------------------------------------------ the transducer grid of section 2 */

/** [go on, write t, write oo] for 0, 1, 2 sounds written, in columns 1 to 3. The same numbers as by_hand.py. */
export const state = [
  [[0.3, 0.6, 0.1], [0.4, 0.5, 0.1], [0.6, 0.3, 0.1]],
  [[0.8, 0.1, 0.1], [0.5, 0.1, 0.4], [0.2, 0.1, 0.7]],
  [[0.9, 0.05, 0.05], [0.9, 0.05, 0.05], [0.9, 0.05, 0.05]],
];
export const alpha = (() => {
  const a = list(3, () => [0, 0, 0]);
  a[0][0] = 1;
  for (let j = 0; j < 3; j++) for (let u = 0; u < 3; u++) {
    if (j) a[j][u] += a[j - 1][u] * state[u][j - 1][0];
    if (u) a[j][u] += a[j][u - 1] * state[u - 1][j][u];
  }
  return a;
})();

/* ------------------------------------------------------------ counting words */

/** Rows of the edit table's best path: [true word or '', said word or '']. Fewest changes; a wrong word is preferred to missing + extra. */
export function align(a, b) {
  const D = list(a.length + 1, i => list(b.length + 1, j => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (a[i - 1] !== b[j - 1]), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const rows = [];
  for (let i = a.length, j = b.length; i || j;) {
    if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) rows.push([a[--i], b[--j]]);
    else if (i && D[i][j] === D[i - 1][j] + 1) rows.push([a[--i], '']);
    else rows.push(['', b[--j]]);
  }
  return { rows: rows.reverse(), wrong: D[a.length][b.length], words: a.length };
}
export const words = text => text.split(/\s+/).filter(Boolean);
/** Small letters; every sign goes except the apostrophe and the colon. As in count_words.py. */
export const smallLetters = text => words(text.toLowerCase().replace(/[^\p{L}\p{N}_\s:']/gu, ' ')).join(' ');

/* ------------------------------------------------------------ saying "see two" */

function random(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** A resonance of two past outputs, height 1 at frequency 0. */
function ring(x, hertz, width) {
  const r = Math.exp(-Math.PI * width / FS), a = 2 * r * Math.cos(2 * Math.PI * hertz / FS), b = -r * r, g = 1 - a - b, y = new Float64Array(x.length);
  for (let n = 0; n < x.length; n++) y[n] = g * x[n] + a * (y[n - 1] || 0) + b * (y[n - 2] || 0);
  return y;
}
const toPeak = (x, top) => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); return x.map(v => v * top / m); };
function vowel(pitch, places) {
  const n = pitch.length, x = new Float64Array(n);
  let turn = 0;
  for (let i = 0; i < n; i++) { const before = Math.floor(turn); turn += pitch[i] / FS; x[i] = Math.floor(turn) > before ? 1 : 0; }
  let y = ring(x, 0, 100);
  y = y.map((v, i) => v - (y[i - 1] || 0));
  places.forEach((f, i) => { y = ring(y, f, [60, 90, 150][i]); });
  return toPeak(y, 0.45);
}
function hiss(n, next, hertz, width, top) { let x = Float64Array.from({ length: n }, () => next() - 0.5); x = ring(ring(x, hertz, width), hertz, width); return toPeak(x, top); }
function edges(x, seconds = 0.008) { const n = Math.min(Math.round(seconds * FS), x.length >> 1); return x.map((v, i) => v * Math.min(1, i / n, (x.length - 1 - i) / n)); }

const lines = { falls: u => 150 - 50 * u, rises: u => 100 + 50 * u, mean: () => 125 };
/** Frames per sound for a speed and a length of the last sound. */
export function plan(speed, last) {
  const usual = { s: 17, ee: 25, t: 13, oo: 27 };
  return ['s', 'ee', 't', 'oo'].map(name => [name, Math.round((name === 'oo' ? last : usual[name]) / speed)]);
}
/** Pitch in hertz at the share u (0 to 1) of the time between the first voiced frame and the end. */
export const pitchAt = (melody, u) => lines[melody](u);
export function say(speed, last, melody) {
  const sounds = plan(speed, last), next = random(7), total = sounds.reduce((s, [, n]) => s + n, 0), out = [];
  let at = 0;
  for (const [name, frames] of sounds) {
    const n = frames * 160, from = at, voiced = total - sounds[0][1];
    const pitch = Float64Array.from({ length: n }, (_, i) => pitchAt(melody, (from - sounds[0][1] + i / 160) / voiced));
    if (name === 's') out.push(edges(hiss(n, next, 6000, 900, 0.18)));
    else if (name === 'ee') out.push(edges(vowel(pitch, [270, 2290, 3010])));
    else if (name === 'oo') out.push(edges(vowel(pitch, [300, 870, 2240])));
    else { const gap = Math.round(n * 8 / 13), burst = hiss(n - gap, next, 4500, 1500, 0.3); out.push(new Float64Array(gap), burst.map((v, i) => v * Math.exp(-i / (0.012 * FS)))); }
    at += frames;
  }
  const x = new Float64Array(out.reduce((s, p) => s + p.length, 0));
  let k = 0;
  for (const p of out) { x.set(p, k); k += p.length; }
  return { sounds, total, x };
}
/** 16-bit WAV file as a Blob, for an audio element. */
export function wav(x) {
  const bytes = new ArrayBuffer(44 + 2 * x.length), v = new DataView(bytes), text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, 36 + 2 * x.length, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, FS, true); v.setUint32(28, 2 * FS, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, 2 * x.length, true);
  x.forEach((s, i) => v.setInt16(44 + 2 * i, Math.round(32767 * Math.max(-1, Math.min(1, s))), true));
  return new Blob([bytes], { type: 'audio/wav' });
}
