import { useMemo } from 'react';
import { useSaved } from './AeShared.jsx';
import { decode2, encode2, oneLayer, pixelsOf } from '../../../data/autoencoder-models.js';

/* Saved results of the lesson's programmes, parsed once for the drawings that read them. */

/** The trained two-number autoencoder and the codes of every image (autoencoder_torch.py). */
export function useCodePlane() {
  const { data, error } = useSaved('code-plane-model.json');
  const model = useMemo(() => {
    if (!data) return null;
    const train = { codes: data.train.codes, labels: data.train.labels, pixels: data.train.pixels.map(pixelsOf) };
    const test = { codes: data.test.codes, labels: data.test.labels, pixels: data.test.pixels.map(pixelsOf), errors: data.test.errors };
    const net = { layers: data.layers };
    const medians = Array.from({ length: 10 }, (_, digit) => {
      const own = train.codes.filter((_, i) => train.labels[i] === digit);
      const mid = axis => { const v = own.map(c => c[axis]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
      return [mid(0), mid(1)];
    });
    return { train, test, net, medians, decode: h => decode2(net, h), encode: x => encode2(net, x) };
  }, [data]);
  return { model, error };
}

/** The sampling audit (sampling_audit.py): threshold and results for each way of picking codes. */
export function useAudit() {
  return useSaved('sampling-audit.json');
}

/** Twelve one-layer models: three objectives at four code widths (bottleneck_objectives.py). */
export function useObjectives() {
  const { data, error } = useSaved('objective-models.json');
  const parsed = useMemo(() => {
    if (!data) return null;
    const models = Object.fromEntries(Object.entries(data.models).map(([key, saved]) => [key, { ...oneLayer(saved), clean: saved.clean, masked: saved.masked, active: saved.active }]));
    return { ...data, models, test: { labels: data.test.labels, pixels: data.test.pixels.map(pixelsOf) } };
  }, [data]);
  return { data: parsed, error };
}

/** Three denoisers in the plane, one per training noise level (denoising_field_2d.py). */
export function useField() {
  return useSaved('field-models.json');
}
