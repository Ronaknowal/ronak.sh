// Browser models for the guardrails lesson. Each mirrors a Python programme in
// public/learn-code/guardrails/ (injection_classifier.py, streaming_guard.py, pii_regex.py).
import { GUARD_DATA } from './guardrails-data.js';

export const SCORES = GUARD_DATA.scores.map(([category, label, score, signature]) => ({ category, label, score, signature: Boolean(signature) }));
export const N_ATTACK = SCORES.filter(r => r.label === 1).length;
export const N_BENIGN = SCORES.length - N_ATTACK;

/** Confusion counts of the classifier on the English test texts at threshold t (block when score >= t). */
export function confusion(t) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const r of SCORES) {
    const block = r.score >= t;
    if (r.label === 1) { if (block) tp += 1; else fn += 1; } else if (block) fp += 1; else tn += 1;
  }
  return { tp, fp, fn, tn, recall: tp / (tp + fn), fpr: fp / (fp + tn), fnr: fn / (tp + fn) };
}

/**
 * Expected cost per 1,000 requests at threshold t, in units of one false positive,
 * when a share `base` of traffic is attacks and a missed attack costs `ratio` false positives.
 */
export function costPer1000(t, ratio, base) {
  const c = confusion(t);
  return 1000 * (c.fpr * (1 - base) + ratio * c.fnr * base);
}

/** Precision the same classifier would have if attacks were a share `base` of traffic. */
export function precisionAt(t, base) {
  const c = confusion(t);
  const flagged = c.recall * base + c.fpr * (1 - base);
  return flagged > 0 ? c.recall * base / flagged : null;
}

export const THRESHOLDS = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);

/** The threshold on the 0.01 grid with the smallest expected cost (the lowest one on ties). */
export function bestThreshold(ratio, base) {
  let best = THRESHOLDS[0], cost = Infinity;
  for (const t of THRESHOLDS) {
    const c = costPer1000(t, ratio, base);
    if (c < cost - 1e-12) { cost = c; best = t; }
  }
  return { t: best, cost };
}

/* Streaming output check (streaming_guard.py). */
export const ANSWER = 'Thanks for waiting. Your blender left our Lisbon depot this morning and should '
  + 'reach you on Thursday. If the courier cannot find the door, they will ring the '
  + 'number on the delivery note, 415 555 0132, before leaving a card. You can also '
  + 'track the parcel from the Orders page at any time.';
export const TOKENS = ANSWER.split(/\s+/);
export const PII_TOKENS = TOKENS.map((t, i) => (['415', '555', '0132'].includes(t.replace(/,$/, '')) ? i : -1)).filter(i => i >= 0);
export const RATE = 50, CHECK = 0.05;

// The same patterns as pii_regex.py; cards also pass the Luhn checksum.
const PATTERNS = [
  ['EMAIL', /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g],
  ['PHONE', /(?<!\w)(?:\+1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\w)/g],
  ['CARD', /(?<!\w)\d(?:[ -]?\d){12,18}(?!\w)/g],
  ['SSN', /(?<!\w)(?!000|666|9\d\d)\d{3}[ -](?!00)\d{2}[ -](?!0000)\d{4}(?!\w)/g],
];
export function luhnOk(number) {
  const digits = [...number].filter(c => /\d/.test(c)).map(Number).reverse();
  const total = digits.reduce((s, d, i) => s + (i % 2 === 0 ? d : (d > 4 ? 2 * d - 9 : 2 * d)), 0);
  return total % 10 === 0;
}
export function findPii(text) {
  const spans = [];
  for (const [kind, re] of PATTERNS) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      if (kind === 'CARD' && !luhnOk(m[0])) continue;
      spans.push([m.index, m.index + m[0].length, kind]);
    }
  }
  return spans;
}

/** Scan each chunk with `context` earlier tokens prepended; report what the user saw. */
export function stream(chunk, context, streamFirst) {
  let shown = 0, n = 0;
  const chunks = [];
  for (let start = 0; start < TOKENS.length; start += chunk) {
    n += 1;
    const end = Math.min(start + chunk, TOKENS.length);
    const window = TOKENS.slice(Math.max(0, start - context), end).join(' ');
    const hit = findPii(window).length > 0;
    chunks.push({ start, end, from: Math.max(0, start - context), hit });
    if (streamFirst) shown = end;
    if (hit) return { caught: n, shown, checks: n, chunks, total: Math.ceil(TOKENS.length / chunk) };
    shown = end;
  }
  return { caught: null, shown, checks: n, chunks, total: Math.ceil(TOKENS.length / chunk) };
}
export const firstTokenDelay = (chunk, streamFirst) => (streamFirst ? 0 : (chunk - 1) / RATE + CHECK);
