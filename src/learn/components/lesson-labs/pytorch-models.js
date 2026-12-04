// Small deterministic models behind the PyTorch lesson's drawings and labs.
// The Python programmes in public/learn-code/pytorch run the same cases in PyTorch.

/** A 2 × 3 tensor, its transpose and an assignment t[1, 0] = value through either
 * a transposed view (shared storage) or a contiguous copy (its own storage). */
export function tensorStorage(mode = 'view', value = 9) {
  const source = [1, 2, 3, 4, 5, 6];
  // Transposed cell (i, j) reads slot i + 3j of the shared storage.
  const viewSlots = [0, 3, 1, 4, 2, 5];
  const copy = viewSlots.map(slot => source[slot]);
  if (mode === 'view') source[1] = value;
  else copy[2] = value;
  return {
    source,
    logical: mode === 'view' ? viewSlots.map(slot => source[slot]) : copy,
    copy: mode === 'view' ? null : copy,
    viewSlots: mode === 'view' ? viewSlots : [0, 1, 2, 3, 4, 5],
    strides: mode === 'view' ? [1, 3] : [2, 1],
    editedSlot: mode === 'view' ? 1 : 2,
  };
}

/** The fixture x = [1, 2], y = [2, 4], L(w) = mean of ½(wx − y)². */
export const gradientFixture = { x: [1, 2], y: [2, 4] };
export const lossAt = w => gradientFixture.x.reduce((sum, x, index) => sum + 0.5 * (w * x - gradientFixture.y[index]) ** 2, 0) / gradientFixture.x.length;
export const slopeAt = w => gradientFixture.x.reduce((sum, x, index) => sum + (w * x - gradientFixture.y[index]) * x, 0) / gradientFixture.x.length;

/** Every forward value and every backward value of the tiny graph at weight w. */
export function autogradGraph({ weight = 1, passes = 1, detached = false } = {}) {
  const { x, y } = gradientFixture;
  const B = x.length;
  const product = x.map(value => weight * value);
  const residual = product.map((value, index) => value - y[index]);
  const squared = residual.map(value => value ** 2);
  const loss = 0.5 * squared.reduce((sum, value) => sum + value, 0) / B;
  // Reverse pass: L = (1 / 2B) Σ s, s = r², r = wx − y.
  const gradSquared = squared.map(() => 0.5 / B);
  const gradResidual = residual.map((value, index) => 2 * value * gradSquared[index]);
  const gradProduct = gradResidual.slice();
  const contributions = gradProduct.map((value, index) => value * x[index]);
  const gradWeight = contributions.reduce((sum, value) => sum + value, 0);
  return {
    x, y, product, residual, squared, loss, gradSquared, gradResidual, gradProduct, contributions, gradWeight,
    passes, detached,
    accumulated: detached ? null : gradWeight * passes,
  };
}

/** One plain SGD step on the fixture. */
export function sgdStep({ weight = 1, rate = 0.1 } = {}) {
  const loss = lossAt(weight);
  const slope = slopeAt(weight);
  const next = weight - rate * slope;
  return { weight, rate, loss, slope, next, nextLoss: lossAt(next), step: next - weight };
}

/** Dropout on four activations with fixed uniforms, in one train/eval mode and grad mode. */
export const dropoutUniforms = [0.1, 0.4, 0.7, 0.9];
export function dropoutMode({ probability = 0.5, training = true, recording = true } = {}) {
  return {
    recording,
    training,
    rows: [1, 2, 3, 4].map((input, index) => {
      const kept = !training || dropoutUniforms[index] >= probability;
      return { input, uniform: dropoutUniforms[index], kept, output: kept ? input / (training ? 1 - probability : 1) : 0 };
    }),
  };
}

/** Four Wine training rows (row_id 56, 114, 139, 84; cultivars 0, 1, 2, 1) through the
 * classifier with the programme's starting weights (NumPy seed 23) and the
 * training-row center and scale. Recomputed by
 * docs/teaching/skill-conformance-review/pytorch/forward-trace-check.py. */
export const forwardTrace = {
  rowIds: [56, 114, 139, 84],
  labels: [0, 1, 2, 1],
  traced: 1,
  tracedUnit: 1,
  reluOn: [
    [1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1],
    [0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0],
    [0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0],
    [0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1],
  ],
  logits: [
    [-0.246, -0.013, 0.506],
    [-0.377, -1.877, -0.606],
    [-0.071, -2.008, -0.754],
    [0.103, -2.247, 0.029],
  ],
  rowLosses: [1.478, 2.202, 1.184, 3.056],
  loss: 1.98,
};

