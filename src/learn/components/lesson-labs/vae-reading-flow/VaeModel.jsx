import { useMemo } from 'react';
import { useSaved } from './VaeShared.jsx';

/* Saved results of the lesson's programmes, parsed once for the drawings that read them. */

/** The JSON key of a beta value, as Python writes it: 1 -> "1.0", 0.25 -> "0.25". */
export const keyOf = beta => (Number.isInteger(beta) ? `${beta}.0` : String(beta));
/** A training image saved as 64 letters, 'a' for grey level 0 to 'q' for 16. */
export const pixelsOf = letters => letters.split('').map(ch => (ch.charCodeAt(0) - 97) / 16);

/** Encoder curves of the traffic model (amortised_encoder.py). */
export function useAmortised() {
  return useSaved('amortised.json');
}

/** Ring models: data, and four training runs (vae_torch.py). */
export function useRing() {
  return useSaved('ring-models.json');
}

/** Digit models at several values of beta (vae_digits.py). */
export function useDigits() {
  const { data, error } = useSaved('digits-models.json');
  const parsed = useMemo(() => {
    if (!data) return null;
    const medians = beta => {
      const m = data.models[beta];
      return Array.from({ length: 10 }, (_, digit) => {
        const own = m.train_mu.filter((_, i) => data.train.labels[i] === digit);
        const mid = axis => { const v = own.map(c => c[axis]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
        return [mid(0), mid(1)];
      });
    };
    return { ...data, medians };
  }, [data]);
  return { data: parsed, error };
}

/** Prior samples, thresholds and holes for each beta (prior_audit.py). */
export function useAudit() {
  return useSaved('prior-audit.json');
}

/** Importance-sampling estimates of log p(x) (iwae_estimate.py). */
export function useIwae() {
  return useSaved('iwae.json');
}
