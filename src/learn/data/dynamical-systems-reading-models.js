// Exact or explicitly bounded teaching models for the Dynamical Systems reading flow.
// They supplement dynamical-systems-models.js; nothing here certifies an observed system.

// Continuous value of expm1(z)/z, including a product that rounds to zero.
function relativeGrowth(z) {
  return Math.abs(z) < 1e-7 ? 1 + z / 2 + z * z / 6 : Math.expm1(z) / z;
}

// Solved radius of r′ = a r − r³ (the Hopf normal form's radial equation).
export function hopfRadius(a, r0, t) {
  const z = 2 * a * t;
  return r0 * Math.sqrt(Math.exp(z) / (1 + 2 * r0 * r0 * t * relativeGrowth(z)));
}

// Reference orbit of the Hopf normal form with θ′ = 1, starting at angle `phase`.
export function hopfOrbit({ a = 0.25, r0 = 0.3, phase = 0, duration = 4 * Math.PI, intervals = 320 } = {}) {
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const time = duration * index / intervals;
    const radius = hopfRadius(a, r0, time);
    return { time, radius, q: radius * Math.cos(time + phase), p: radius * Math.sin(time + phase) };
  });
}

// Exact solution of q′ = −q + 6p, p′ = −2p, split into its direct and transferred parts.
export function transientState(q0, p0, t) {
  const decay = Math.exp(-t);
  const direct = q0 * decay;
  const transferred = 6 * p0 * decay * (-Math.expm1(-t));
  const p = p0 * decay * decay;
  return { time: t, direct, transferred, q: direct + transferred, p, norm: Math.hypot(direct + transferred, p) };
}

export function logisticTwoCycle(r) {
  const radical = Math.sqrt((r - 3) * (r + 1));
  const points = [(r + 1 - radical) / (2 * r), (r + 1 + radical) / (2 * r)];
  const factors = points.map(x => r * (1 - 2 * x));
  return { points, factors, multiplier: factors[0] * factors[1] };
}

// Inverse-branch composition for a tent itinerary, in exact dyadic arithmetic.
// Fractions are kept as [numerator, denominator] with a power-of-two denominator.
export function tentWord(word) {
  if (!/^[LR]{1,10}$/.test(word)) throw new RangeError('Use one to ten L/R letters.');
  // Compose the inverse branches L(u) = u/2 and R(u) = 1 − u/2 so that the word's first
  // letter is the outermost inverse; every value is an exact dyadic rational in binary64.
  let slope = 1, intercept = 0;
  for (const letter of word) {
    if (letter === 'R') intercept += slope;
    slope *= letter === 'L' ? 0.5 : -0.5;
  }
  const interval = [intercept, intercept + slope].sort((left, right) => left - right);
  const fixed = intercept / (1 - slope);
  const scale = 2 ** word.length;
  return {
    word, slope, intercept, interval, fixed, width: Math.abs(slope),
    exactInterval: interval.map(value => fraction(Math.round(value * scale), scale)),
    exactFixed: fraction(Math.round(intercept * scale), scale - Math.round(slope * scale)),
    orbit: Array.from(word, (_, index) => {
      let value = fixed;
      for (let step = 0; step < index; step += 1) value = value <= 0.5 ? 2 * value : 2 * (1 - value);
      return value;
    }),
  };
}

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
export function fraction(numerator, denominator) {
  if (denominator < 0) { numerator = -numerator; denominator = -denominator; }
  const divisor = gcd(numerator, denominator);
  const n = numerator / divisor, d = denominator / divisor;
  return d === 1 ? String(n) : `${n}/${d}`;
}

// The conjugacy coordinate ψ(y) = sin²(πy/2) and the invariant CDF H(x) = ψ⁻¹(x).
export const conjugacyCoordinate = y => Math.sin(Math.PI * y / 2) ** 2;
export const invariantCdf = x => 2 / Math.PI * Math.asin(Math.sqrt(x));
export const invariantDensity = x => 1 / (Math.PI * Math.sqrt(x * (1 - x)));

// The four RK4 probes for Lorenz from (1,1,1) with h = 1/200, ρ = 28 (exact rationals, displayed as decimals).
export const lorenzProbeFixture = {
  h: 1 / 200,
  times: [0, 1 / 400, 1 / 400, 1 / 200],
  trials: [
    { state: [1, 1, 1], slope: [0, 26, -5 / 3] },
    { state: [1, 213 / 200, 239 / 240], slope: [13 / 20, 31127 / 1200, -2863 / 1800] },
    { state: [8013 / 8000, 511127 / 480000, 717137 / 720000], slope: [30347 / 48000, 49887379073 / 1920000000, -54932590141 / 34560000000] },
    { state: [9630347 / 9600000, 433887379073 / 384000000000, 6857067409859 / 6912000000000],
      slope: [16224499691 / 12800000000, 1722807159328852208927 / 66355200000000000000, -50164088671653445021 / 33177600000000000000] },
  ],
  accepted: [46227148699073 / 46080000000000, 89964895184854612208927 / 79626240000000000000000, 39496647706257626554979 / 39813120000000000000000],
};
