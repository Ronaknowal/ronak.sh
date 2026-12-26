/* Figures from papers used by the lesson "Plasticity, Sensory Systems & Motor Systems".
 * Written by hand from the passages listed in the lesson's references; each entry says
 * in what it was measured. Nothing here is a simulation. Times are in seconds.
 *
 * `kind` is the kind of time a figure is. The lesson never orders two figures of
 * different kinds: a window of a cause is not a time constant, and neither is the
 * moment at which somebody first looked. */

const MIN = 60, HOUR = 3600, DAY = 86400;

export const clockAxis = { lo: 0.01, hi: 30 * DAY, ticks: [[0.01, '10ms'], [1, '1s'], [MIN, '1min'], [HOUR, '1h'], [DAY, '1d'], [30 * DAY, '1mo']] };

/** Bands of the clock. `spans` are [from, to] in seconds; a single moment has from = to. */
export const clock = [
  { id: 'window', what: 'a synapse: spikes within 20 ms', kind: 'window of the cause', setting: 'dish', spans: [[0.02, 0.02]],
    long: 'Paired spikes changed the strength of a connection only when they fell within 20 ms of each other. Rat hippocampal cells in a dish, at room temperature (Bi and Poo 1998).' },
  { id: 'read', what: 'that synapse, read 20–30 min on', kind: 'lasted at least', setting: 'dish', spans: [[20 * MIN, 30 * MIN]],
    long: 'The same change was read 20 to 30 minutes after the pairing, so it had lasted at least that long. The same cultures (Bi and Poo 1998).' },
  { id: 'rabbit', what: 'rabbit synapses: 30 min to 10 h', kind: 'lasted', setting: 'animal, anaesthetised', spans: [[30 * MIN, 10 * HOUR]],
    long: 'After a conditioning train the response stayed raised for between 30 minutes and 10 hours. Rabbits under urethane anaesthesia (Bliss and Lømo 1973, abstract).' },
  { id: 'gain', what: 'retina gain resets: 0.1–1 s, 2–17 s', kind: 'happens within', setting: 'species not named', spans: [[0.1, 1], [2, 17]],
    long: 'After a change of contrast, retinal cells change their gain within 0.1 to 1 s and again within 2 to 17 s. From a review; its sentence does not name the species (Yedutenko and colleagues 2021).' },
  { id: 'fade', what: 'salamander cells fade: 2.6–17 s', kind: 'a time constant', setting: 'animal retina', spans: [[2.6, 17]],
    long: 'Under motion that does not change, the response of one kind of salamander retinal cell declines by 27 to 78% with a time constant of 2.6 to 17 s. From the same review, which cites Ölveczky and colleagues 2007.' },
  { id: 'person', what: 'a person in a device: ~20 min', kind: 'first seen by', setting: 'person', spans: [[20 * MIN, 20 * MIN]],
    long: 'Twelve people controlling a prosthetic hand from muscle signals did better in late blocks than in early ones; the authors put the change within about 20 minutes of use. That is when a difference was first looked for, not how fast it grew (Krasoulis and colleagues 2019).' },
  { id: 'monkey', what: "a monkey's map: day 8 to day 19", kind: 'stable after', setting: 'animal', spans: [[8 * DAY, 19 * DAY]],
    long: 'With the decoder held unchanged for up to 19 days, performance was stable after day 8. Two monkeys (Ganguly and Carmena 2009).' },
];

/** The seen route: figures of different kinds, none of them an arrival timed on one route. */
export const seen = [
  { id: 'whole', what: 'see it, press: 213 ms', kind: 'whole loop, a mean', setting: 'person', lo: 213, hi: 213 },
  { id: 'spread', what: 'one person, trial to trial: SD 40 ms', kind: 'a spread, not a time', setting: 'person', lo: 173, hi: 253 },
  { id: 'detect', what: '"detection": 131 ms, or 120', kind: 'a subtraction', setting: 'person', lo: 120, hi: 131.2 },
  { id: 'v1', what: 'first visual area: 89 ms', kind: "a model's quarter-point", setting: 'person', lo: 89, hi: 89 },
  { id: 'flash', what: 'a flash "to reach the brain": 30–100', kind: "a review's sentence", setting: 'not stated', lo: 30, hi: 100 },
  { id: 'rabbit', what: 'a retinal cell fires: ~60 ms', kind: 'a figure caption', setting: 'animal (rabbit)', lo: 60, hi: 60 },
];

export const sources = {
  biPoo: { up: 48.4, upSem: 9.9, upN: 14, down: -18.0, downSem: 3.2, downN: 12, windowMs: 20, transitionMs: 5 },
  woods: { recorded: 231, corrected: 213, hardware: 17.8, detection: 131.2, detectionCorrected: 120, sd: 40.0, people: 1469 },
  eickhoff: { v1: 89, later: 151, people: 5 },
  krasoulis: { p: 0.69, n: 12, pLate: 0.02, d: 0.612, improved: 9, minutes: 140 },
  avraham: { rotation: 45, unaware: 17.3, unawareErr: 2.23, attenuation: -3.28, attenuationErr: 0.91, ratio1: 0.94, ratio1Lo: 0.88, ratio1Hi: 1.00, ratio2: 0.85, ratio2Lo: 0.74, ratio2Hi: 0.96 },
  kitago: { rotation: 30, left: 7.4, leftSd: 3.6, trials: 80, people: 40 },
  johansson: { fingertip: 241, palm: 58, recorded: 334 },
  ganguly: { stableDay: 8, heldDays: 19, units: 15, unchanged: 14 },
  sadtler: { pJ: '< 10⁻³', pL: 0.088, trialsJ: 600, trialsL: 400 },
};

/** What p = .69 with twelve people leaves open, if the correlation is an ordinary (Pearson) one.
 *  Our arithmetic: the size of r from p and n, then Fisher's interval. The paper prints no r. */
export function correlationLeftOpen(p = sources.krasoulis.p, n = sources.krasoulis.n) {
  // two-sided p of a t with n - 2 degrees of freedom, inverted by bisection on t
  const df = n - 2;
  const pOfT = t => {
    // regularised incomplete beta by numerical integration of the t density (df is small)
    const steps = 20000, top = 60;
    const dens = x => Math.pow(1 + x * x / df, -(df + 1) / 2);
    let total = 0, tail = 0;
    for (let i = 0; i < steps; i += 1) {
      const x = (i + 0.5) * top / steps, d = dens(x) * top / steps;
      total += d; if (x > t) tail += d;
    }
    return tail / total;
  };
  let lo = 0, hi = 10;
  for (let i = 0; i < 50; i += 1) { const mid = (lo + hi) / 2; if (pOfT(mid) > p) lo = mid; else hi = mid; }
  const t = (lo + hi) / 2, r = t / Math.sqrt(t * t + df);
  const z = Math.atanh(r), half = 1.959964 / Math.sqrt(n - 3);
  return { r, low: Math.tanh(-z - half), high: Math.tanh(-z + half) };
}
