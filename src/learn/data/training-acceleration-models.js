/* Exact models behind the Training Acceleration drawings and labs. */

export const ACCUMULATION_ROWS = { x: [1, 2, 3, 4], y: [2, 0, 1, 3], learningRate: 0.1 };

/** One SGD update of the scalar model ŷ = wx with mean half-squared error, computed
 * as a full batch and as microbatches of `microbatch` rows. Each backward pass adds
 * into one gradient buffer; `buffer` lists that buffer after every microbatch for the
 * correct route (every row divided by the total count) and for the mean of
 * microbatch means (each microbatch divided by its own count, then by the number of
 * microbatches). */
export function accumulationComparison(weight, microbatch) {
  const { x, y, learningRate } = ACCUMULATION_ROWS;
  const contributions = x.map((value, index) => (weight * value - y[index]) * value);
  const groups = [];
  for (let start = 0; start < x.length; start += microbatch) {
    const values = contributions.slice(start, start + microbatch);
    groups.push({ start, count: values.length, sum: values.reduce((sum, value) => sum + value, 0) });
  }
  const correctSteps = [], wrongSteps = [];
  let correctBuffer = 0, wrongBuffer = 0;
  for (const group of groups) {
    const correctAdd = group.sum / x.length;
    const wrongAdd = group.sum / group.count / groups.length;
    correctSteps.push({ from: correctBuffer, add: correctAdd, to: correctBuffer + correctAdd });
    wrongSteps.push({ from: wrongBuffer, add: wrongAdd, to: wrongBuffer + wrongAdd });
    correctBuffer += correctAdd;
    wrongBuffer += wrongAdd;
  }
  const correct = contributions.reduce((sum, value) => sum + value, 0) / x.length;
  const meanOfMeans = groups.reduce((sum, group) => sum + group.sum / group.count, 0) / groups.length;
  const rowGroup = x.map((_, index) => groups.findIndex(group => index >= group.start && index < group.start + group.count));
  const wrongRowWeight = rowGroup.map(g => ({ numerator: 1, denominator: groups[g].count * groups.length }));
  return {
    x, y, learningRate, contributions, groups, rowGroup, wrongRowWeight, correctSteps, wrongSteps,
    correct, meanOfMeans, correctWeight: weight - learningRate * correct, wrongWeight: weight - learningRate * meanOfMeans,
  };
}

/* ------------------------------------------------------------ memory accounting */

/** Decimal GB per worker for FP32 weights, FP32 gradients and two FP32 Adam moments
 * (4 + 4 + 8 bytes per parameter), plus a local activation estimate. ZeRO stage 1
 * partitions the moments, stage 2 also the gradients, stage 3 also the weights. */
export const MEMORY_LAB = { parameters: 1, activations: 8, capacity: 16 };

export function workerMemory(workers, stage, recompute, model = MEMORY_LAB) {
  const p = model.parameters;
  const weights = (4 * p) / (stage >= 3 ? workers : 1);
  const gradients = (4 * p) / (stage >= 2 ? workers : 1);
  const moments = (8 * p) / (stage >= 1 ? workers : 1);
  const activations = model.activations * (recompute ? 0.5 : 1);
  const parts = [weights, gradients, moments, activations];
  const total = parts.reduce((a, b) => a + b, 0);
  return { parts, total, headroom: model.capacity - total, fits: total <= model.capacity };
}

/* ------------------------------------------------------------ one step's memory over time */

/** Sizes assumed for the step drawing: a 1-billion-parameter FP32 model with Adam,
 * 12 GB of saved activations at the end of forward, and 0.5 GB each for the input
 * batch and the communication buckets so they stay visible. Times are fractions of
 * one step: load, forward, backward, optimizer step. */
export const STEP_TIMELINE = {
  phases: [['load', 0, 0.14], ['forward', 0.14, 0.46], ['backward', 0.46, 0.84], ['step', 0.84, 1]],
  // Each kind of memory as (time, GB) breakpoints; linear between them.
  kinds: [
    { key: 'weights', name: 'weights', points: [[0, 4], [1, 4]] },
    { key: 'moments', name: 'Adam moments', points: [[0, 8], [1, 8]] },
    { key: 'gradients', name: 'gradient buffer', points: [[0, 0], [0.46, 0], [0.84, 4], [0.98, 4], [1, 0]] },
    { key: 'activations', name: 'saved activations', points: [[0, 0], [0.14, 0], [0.46, 12], [0.84, 0], [1, 0]] },
    { key: 'input', name: 'input batch', points: [[0, 0], [0.02, 0.5], [0.84, 0.5], [0.86, 0], [1, 0]] },
    { key: 'comm', name: 'communication buckets', points: [[0, 0], [0.62, 0], [0.63, 0.5], [0.84, 0.5], [0.85, 0], [1, 0]] },
  ],
};

export function valueAt(points, t) {
  for (let i = 1; i < points.length; i += 1) {
    const [t0, v0] = points[i - 1], [t1, v1] = points[i];
    if (t <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return points[points.length - 1][1];
}

/** Every breakpoint time of the timeline, sorted. */
export function timelineTimes(timeline = STEP_TIMELINE) {
  const times = new Set();
  timeline.kinds.forEach(kind => kind.points.forEach(([t]) => times.add(t)));
  return [...times].sort((a, b) => a - b);
}

export function timelinePeak(timeline = STEP_TIMELINE) {
  let best = { t: 0, total: 0 };
  for (const t of timelineTimes(timeline)) {
    const total = timeline.kinds.reduce((sum, kind) => sum + valueAt(kind.points, t), 0);
    if (total > best.total + 1e-12) best = { t, total };
  }
  return best;
}
