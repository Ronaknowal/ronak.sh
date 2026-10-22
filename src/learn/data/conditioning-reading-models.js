// Models for Conditioning, Stability & Numerical Analysis (reading-flow revision 3).
// Drawings and labs read every number from these functions; the topic's check script
// recomputes them independently in Python. JavaScript numbers are IEEE binary64, so the
// binary64 arithmetic below matches Python floats operation for operation.

// Significant-digit formatting for values that may be tiny: never rounds a nonzero value to 0.
const SUPERSCRIPT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function formatSignificant(value, digits = 3) {
  if (value === 0) return '0';
  if (!Number.isFinite(value)) return String(value);
  const magnitude = Math.abs(value);
  if (magnitude >= 1e-3 && magnitude < 1e4) return String(Number(value.toPrecision(digits)));
  const [mantissa, exponent] = value.toExponential(digits - 1).split('e');
  const power = String(Number(exponent)).replace(/[-0-9]/g, c => SUPERSCRIPT[c]);
  return `${mantissa.replace('-', '−')}×10${power}`;
}

// ---------- Section 2: a toy binary format with four significant bits ----------

// Round a positive value to `bits` significant bits, ties to even. With `minExponent`
// set, values below 2^minExponent keep the gap of that binade (subnormal behaviour).
export function roundToy(value, bits = 4, minExponent = null) {
  if (!(value > 0) || !Number.isFinite(value)) throw new Error('Use a positive finite value');
  let exponent = Math.floor(Math.log2(value));
  if (minExponent !== null) exponent = Math.max(exponent, minExponent);
  const gap = 2 ** (exponent - (bits - 1));
  const lowerCount = Math.floor(value / gap);
  const lower = lowerCount * gap;
  const upper = lower + gap;
  const remainder = value - lower;
  const tie = remainder * 2 === gap;
  const roundUp = remainder * 2 > gap || (tie && lowerCount % 2 === 1);
  return { value, lower, upper, gap, tie, stored: roundUp ? upper : lower, evenCount: roundUp ? lowerCount + 1 : lowerCount };
}

// Every stored value of the toy format in [from, to).
export function toyLattice(from = 1, to = 4, bits = 4) {
  const values = [];
  for (let binade = Math.floor(Math.log2(from)); 2 ** binade < to; binade += 1) {
    const gap = 2 ** (binade - (bits - 1));
    for (let k = 2 ** (bits - 1); k < 2 ** bits; k += 1) values.push(k * gap);
  }
  return values.filter(v => v >= from && v < to);
}

// Lab L1: the input is n/64 for n = 64..255, i.e. [1, 4) in steps of 1/64. The presets are
// the inputs section 2's prose discusses. Practice 1 works in the [4, 8) binade, which the
// slider cannot reach.
export const roundingRange = Object.freeze({ min: 64, max: 255, denominator: 64 });
export const roundingInputs = Object.freeze([
  { label: '17/16', n: 68 },
  { label: '19/16', n: 76 },
  { label: '41/32', n: 82 },
  { label: '23/16', n: 92 },
]);
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
// Exact fraction text for a multiple of 1/64 given as its numerator.
export function sixtyFourths(n) {
  const g = gcd(Math.abs(n), 64);
  return 64 / g === 1 ? String(n / g) : `${n / g}/${64 / g}`;
}
// Binary significand and exponent of a positive multiple of 1/64 below 8 (four bits kept).
export function toySignificand(value) {
  const exponent = Math.floor(Math.log2(value));
  const m = value / 2 ** exponent;
  return { exponent, bits: binaryDigits(m, 3), lastBit: binaryDigits(m, 3).slice(-1) };
}
// Everything the rounding lab draws for input n/64.
export function roundingState(n) {
  if (!Number.isInteger(n) || n < roundingRange.min || n > roundingRange.max) throw new Error('Use n = 64..255');
  const value = n / 64;
  const r = roundToy(value);
  const toN = v => Math.round(v * 64);
  return {
    ...r,
    n,
    exact: r.lower === value,
    midpoint: (r.lower + r.upper) / 2,
    text: { value: sixtyFourths(n), lower: sixtyFourths(toN(r.lower)), upper: sixtyFourths(toN(r.upper)), midpoint: sixtyFourths(toN((r.lower + r.upper) / 2)), gap: sixtyFourths(toN(r.gap)), error: sixtyFourths(toN(Math.abs(r.stored - value))) },
    lowerBits: toySignificand(r.lower),
    upperBits: toySignificand(r.upper),
  };
}

// The same toy format with a limited exponent range (exponents −2..1): CS03.
export const limitedToy = Object.freeze({ bits: 4, minExponent: -2, maxExponent: 1, minNormal: 1 / 4, subnormalGap: 1 / 32, max: 15 / 4, u: 1 / 16 });
export function limitedToyValues() {
  const values = [];
  for (let k = 1; k < 8; k += 1) values.push(k / 32); // subnormals
  for (let e = -2; e <= 1; e += 1) for (let k = 8; k < 16; k += 1) values.push(k * 2 ** (e - 3));
  return values;
}

// ---------- Section 2: binary64 and machine-learning formats ----------
// Values from ml_dtypes/torch.finfo, rechecked by the topic's Python check script.
export const formatTable = Object.freeze([
  { name: 'float64', sign: 1, exponent: 11, fraction: 52, gap: 2 ** -52, max: 1.7976931348623157e308, minNormal: 2 ** -1022, minSubnormal: 2 ** -1074, expOverflow: 709.7827, note: 'IEEE' },
  { name: 'float32', sign: 1, exponent: 8, fraction: 23, gap: 2 ** -23, max: 3.4028234663852886e38, minNormal: 2 ** -126, minSubnormal: 2 ** -149, expOverflow: 88.7228, note: 'IEEE' },
  { name: 'bfloat16', sign: 1, exponent: 8, fraction: 7, gap: 2 ** -7, max: 3.3895313892515355e38, minNormal: 2 ** -126, minSubnormal: 2 ** -133, expOverflow: 88.7189, note: 'float32 range' },
  { name: 'float16', sign: 1, exponent: 5, fraction: 10, gap: 2 ** -10, max: 65504, minNormal: 2 ** -14, minSubnormal: 2 ** -24, expOverflow: 11.0899, note: 'IEEE' },
  { name: 'float8 E5M2', sign: 1, exponent: 5, fraction: 2, gap: 2 ** -2, max: 57344, minNormal: 2 ** -14, minSubnormal: 2 ** -16, expOverflow: 10.9568, note: 'IEEE-style; overflow → inf' },
  { name: 'float8 E4M3', sign: 1, exponent: 4, fraction: 3, gap: 2 ** -3, max: 448, minNormal: 2 ** -6, minSubnormal: 2 ** -9, expOverflow: 6.1048, note: 'no infinity; overflow → NaN' },
]);

// ---------- Section 3: cancellation ----------

// The aligned-bit strip for x = 3/32 in the four-bit toy format with no exponent limits.
export function toyCancellationTrace(x = 3 / 32) {
  const onePlus = roundToy(1 + x);
  const root = roundToy(Math.sqrt(onePlus.stored));
  const direct = root.stored - 1;
  const denominator = roundToy(root.stored + 1);
  const rationalized = roundToy(x / denominator.stored);
  return { x, exactOnePlus: 1 + x, storedOnePlus: onePlus.stored, exactRoot: Math.sqrt(onePlus.stored), storedRoot: root.stored, direct, denominator: denominator.stored, rationalized: rationalized.stored, exact: Math.sqrt(1 + x) - 1 };
}

// Binary expansion of a value in [1, 2) as a string of `places` bits after the point.
export function binaryDigits(value, places = 8) {
  let fraction = value - Math.floor(value);
  let out = `${Math.floor(value)}.`;
  for (let i = 0; i < places; i += 1) {
    fraction *= 2;
    out += fraction >= 1 ? '1' : '0';
    if (fraction >= 1) fraction -= 1;
  }
  return out;
}

// Binary64 evaluation of both paths at x = 2^-k (lab L2). The reference uses the
// rationalized form, which the complete programme checks against an exact enclosure.
export function cancellationPaths(k = 54) {
  if (!Number.isInteger(k) || k < 1 || k > 60) throw new Error('Use 1 ≤ k ≤ 60');
  const x = 2 ** -k;
  const onePlus = 1 + x;
  const root = Math.sqrt(onePlus);
  const direct = root - 1;
  const denominator = root + 1;
  const rationalized = x / denominator;
  const relative = value => Math.abs(value - rationalized) / rationalized;
  return { k, x, onePlus, root, direct, denominator, rationalized, directError: relative(direct), lostAtOnePlus: onePlus === 1 };
}

// Log-sum-exp with Entropy's symbols m = max z and s = Σ exp(z − m).
export function logSumExp(z) {
  const m = Math.max(...z);
  const terms = z.map(v => Math.exp(v - m));
  const s = terms.reduce((a, b) => a + b, 0);
  return { m, terms, s, value: m + Math.log(s), softmax: terms.map(t => t / s), naiveOverflow: z.some(v => !Number.isFinite(Math.exp(v))) };
}

// One-pass variance with a left-to-right float64 loop, versus two-pass and Welford.
export function varianceComparison(values = [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]) {
  const n = values.length;
  let sumSquares = 0;
  let sum = 0;
  for (const v of values) { sumSquares += v * v; sum += v; }
  const onePass = (sumSquares - (sum * sum) / n) / (n - 1);
  let total = 0;
  for (const v of values) total += v;
  const mean = total / n;
  let squaredDeviations = 0;
  for (const v of values) squaredDeviations += (v - mean) ** 2;
  const twoPass = squaredDeviations / (n - 1);
  const welford = [];
  let runningMean = 0;
  let m2 = 0;
  values.forEach((v, index) => {
    const delta = v - runningMean;
    runningMean += delta / (index + 1);
    m2 += delta * (v - runningMean);
    welford.push({ step: index + 1, mean: runningMean, m2 });
  });
  return { onePass, twoPass, welford, welfordVariance: m2 / (n - 1), squareGap: 128 };
}

// Each value's square as stored in binary64 against the exact square, computed with BigInt.
// The stored square is a multiple of the local gap; `offset` = stored − exact.
export function storedSquares(values = [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]) {
  return values.map(v => {
    const exact = BigInt(v) ** 2n;
    const stored = BigInt(v * v);
    const gap = 2 ** (Math.floor(Math.log2(v * v)) - 52);
    return { value: v, deviation: v - 1e9, offset: Number(stored - exact), gap };
  });
}

// ---------- Section 4: the two-channel measurement ----------

export const separations = Object.freeze([
  ['1/2', 1 / 2], ['1/4', 1 / 4], ['1/8', 1 / 8], ['1/16', 1 / 16], ['0', 0],
]);

// Exact amounts after changing only the second reading by `change` (Δb₂).
export function measurementState(epsilon = 1 / 16, change = 1 / 256) {
  if (epsilon === 0) {
    return { epsilon, change, singular: true, consistent: change === 0 };
  }
  const shift = change / epsilon;
  const x = [1 - shift, 1 + shift];
  const kappa = (2 + epsilon) ** 2 / epsilon;
  const relativeInput = Math.abs(change) / (2 + epsilon);
  return { epsilon, change, singular: false, x, relativeChange: Math.abs(shift), kappa, bound: kappa * relativeInput };
}

// ---------- Section 5: backward error ----------

// diag(1, scale) with b = (1, scale) and proposed x̂ = (1, 0).
export function backwardState(scale = 1e-6) {
  const r = [0, scale];
  const aNorm = 1;
  const bNorm = 1;
  const xNorm = 1;
  const normwise = Math.max(...r.map(Math.abs)) / (Math.max(aNorm, scale) * xNorm + Math.max(bNorm, scale));
  const rowDenominators = [1 + 1, 0 + scale];
  const componentwise = Math.max(...r.map((ri, i) => Math.abs(ri) / rowDenominators[i]));
  const kappa = Math.max(1, scale) / Math.min(1, scale);
  return { scale, r, normwise, componentwise, kappa, witnessA21: normwise, witnessB2: scale - normwise };
}

// ---------- Section 6: summation ----------

export const summationOrders = Object.freeze([
  { key: 'cancel', label: '1e16, 1, −1e16', values: [1e16, 1.0, -1e16], exact: 1 },
  { key: 'reorder', label: '1e16, −1e16, 1', values: [1e16, -1e16, 1.0], exact: 1 },
  { key: 'positive', label: '2⁵³, 1, 1, 1, 1', values: [2 ** 53, 1.0, 1.0, 1.0, 1.0], exact: 2 ** 53 + 4 },
]);

export function naiveSteps(values) {
  const steps = [];
  let total = 0;
  values.forEach((v, i) => {
    if (i === 0) total = v;
    else total += v;
    steps.push(total);
  });
  return steps;
}

export function balancedTree(values) {
  if (values.length === 1) return { value: values[0], leaf: true };
  const middle = Math.floor(values.length / 2);
  const left = balancedTree(values.slice(0, middle));
  const right = balancedTree(values.slice(middle));
  return { value: left.value + right.value, left, right };
}

export function kahanSum(values) {
  let s = 0;
  let c = 0;
  for (const v of values) {
    const y = v - c;
    const t = s + y;
    c = (t - s) - y;
    s = t;
  }
  return s;
}

// Neumaier: the low part of each addition goes to a separate correction channel.
export function neumaierSteps(values) {
  let s = 0;
  let c = 0;
  const steps = [];
  for (const v of values) {
    const t = s + v;
    c += Math.abs(s) >= Math.abs(v) ? (s - t) + v : (v - t) + s;
    s = t;
    steps.push({ total: s, correction: c });
  }
  return { steps, result: s + c };
}

export function summationState(key = 'cancel') {
  const order = summationOrders.find(item => item.key === key) || summationOrders[0];
  const steps = naiveSteps(order.values);
  const tree = balancedTree(order.values);
  const neumaier = neumaierSteps(order.values);
  return {
    ...order,
    naiveSteps: steps,
    naive: steps[steps.length - 1],
    tree,
    balanced: tree.value,
    kahan: kahanSum(order.values),
    neumaier: neumaier.result,
    neumaierSteps: neumaier.steps,
    // Python 3.12+ built-in sum over floats is Neumaier-compensated; for these three
    // orders it equals the correctly rounded fsum value (checked in Python).
    builtin: neumaier.result,
    fsum: order.exact,
  };
}

// Constants from the seeded 10⁶-term float32 experiment (Python check script, seed 20261018).
export const summationGrowth = Object.freeze({
  n: 1e6,
  deterministic: 0.0596,
  probabilistic99: 3.685e-4,
  observedNaive: 1.268e-6,
  observedPairwise: 1.704e-8,
});

// ---------- Section 7: precision roles ----------
export const trainingFixtures = Object.freeze({
  adamEpsilon: 1e-8,
  adamEpsilonFloat16: 0,
  adamEpsilonBfloat16: 1.00117e-8,
  secondMoment: 1e-11,
  secondMomentFloat16: 0,
  gradient: 1e-8,
  scaledFloat16: 0.000655174,
  unscaled: 9.99717e-9,
  unscaledRelativeError: 2.83e-4,
});

// ---------- Section 8: error propagation ----------
export const propagationPatterns = Object.freeze([
  ['pulse', 'one pulse'],
  ['constant', '+1/100 every step'],
  ['alternating', 'alternating ±1/100'],
]);

// eₖ₊₁ = q eₖ + dₖ with q = 1/2 and |dₖ| ≤ 1/100.
export function propagationState(pattern = 'constant', steps = 12, q = 0.5) {
  const disturbance = k => {
    if (pattern === 'pulse') return k === 1 ? 0.01 : 0;
    if (pattern === 'alternating') return (k % 2 === 1 ? -1 : 1) * 0.01;
    return 0.01;
  };
  const errors = [0];
  const envelope = [0];
  for (let k = 1; k <= steps; k += 1) {
    errors.push(q * errors[k - 1] + disturbance(k));
    envelope.push(Math.abs(q) * envelope[k - 1] + 0.01);
  }
  return { pattern, q, errors, envelope, plateau: 0.01 / (1 - Math.abs(q)) };
}

export function nonnormalTrace(steps = 8) {
  const points = [];
  for (let n = 0; n <= steps; n += 1) points.push({ n, first: n === 0 ? 0 : 10 * n * 0.5 ** (n - 1), second: 0.5 ** n });
  return points;
}

// ---------- Added drawings: κ of the function, refinement errors, consistency without stability ----------

// Relative condition number of f(x) = √(1 + x) − 1 (its limit 1 at x = 0).
export function kappaF(x) {
  if (!(x > -1)) throw new Error('Use x > −1');
  const s = Math.sqrt(1 + x);
  return (s + 1) / (2 * s);
}

// Exact forward errors printed by the refinement programme at separation 2⁻²⁰
// (src/learn/data/conditioning-stability-examples.js, id "refinement", expected output).
export const refinementErrors = Object.freeze([
  { step: 0, error: 4.16667e-2, text: '4.2×10⁻²', label: 'first solve' },
  { step: 1, error: 1.39698e-9, text: '1.4×10⁻⁹', label: 'after 1' },
  { step: 2, error: 0, text: 'exact', label: 'after 2' },
]);

// yₙ₊₂ = 3yₙ₊₁ − 2yₙ − h f on y′ = 0 from y₀ = 1, y₁ = 1 + h², T = 1, h = 1/N: final error
// (2ᴺ − 1)/N². Forward Euler from the same y₁ keeps the error h² = 1/N². The inset is the
// N = 8 run: eₙ = (2ⁿ − 1)/64 = 2ⁿ/64 (root 2) − 1/64 (root 1).
export const consistencySeries = Object.freeze({
  finals: [2, 4, 8, 16].map(n => ({ n, unstable: (2 ** n - 1) / n ** 2, euler: 1 / n ** 2 })),
  inset: Array.from({ length: 9 }, (_, n) => ({ n, error: (2 ** n - 1) / 64, growing: 2 ** n / 64, constant: -1 / 64 })),
});
