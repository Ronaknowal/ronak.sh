import { useMemo } from 'react';
import { useSaved } from './HvaeShared.jsx';
import { pixelsOf } from '../../../data/hvae-models.js';

/* Saved results of the lesson's programmes, parsed once for the drawings that read them. */

/** Median code of each digit among the training images: [[c1, c2], ...] for digits 0-9. */
export function digitMedians(codes, labels) {
  return Array.from({ length: 10 }, (_, digit) => {
    const own = codes.filter((_, i) => labels[i] === digit);
    const mid = axis => { const v = own.map(c => c[axis]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    return [mid(0), mid(1)];
  });
}

/** Where to write each digit's numeral: in the densest group of that digit's codes. For each code, count
 *  the digit's codes within `r`; take the code with most neighbours and return the median of that group.
 *  A digit whose codes split into several groups is marked on its densest group, not between them. */
export function digitModes(codes, labels, r = 0.35) {
  return Array.from({ length: 10 }, (_, digit) => {
    const own = codes.filter((_, i) => labels[i] === digit);
    const near = c => own.filter(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < r);
    let best = own[0], count = -1;
    for (const c of own) { const n = near(c).length; if (n > count) { count = n; best = c; } }
    const group = near(best);
    const mid = axis => { const v = group.map(c => c[axis]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    return [mid(0), mid(1)];
  });
}

/** VAE and conditional VAEs, seed 0 weights and all seeds' results (cvae_digits.py). */
export function useCvae() {
  return useSaved('cvae-models.json');
}

/** Conditional audit, importance-sampled estimates and the digit images (cvae_audit.py). */
export function useAudit() {
  const { data, error } = useSaved('cvae-audit.json');
  const parsed = useMemo(() => (data ? { ...data, train: data.train_pixels.map(pixelsOf), test: data.test_pixels.map(pixelsOf) } : null), [data]);
  return { data: parsed, error };
}

/** Two-layer models, seed 0 weights and all seeds' results (hvae_digits.py). */
export function useHvae() {
  return useSaved('hvae-models.json');
}
