/* Figures from papers used by the lesson "Neural Development, Injury and Repair as Engineering
 * Constraints". Each carries its setting and source; times are in days. Quoted fragments are
 * the papers' words as read on 27 December 2026. */

export const calendar = [
  { id: 'sprout', what: 'first sprouts after a cut', kind: 'first seen by', setting: 'limb nerve, review', spans: [[3 / 24, 1]],
    long: 'first sprouts after a cut appear "within 24 h, and usually within 3 h" (a review)' },
  { id: 'cross', what: 'axons cross the repair', kind: 'spread of starts', setting: 'species not named', spans: [[2, 28]],
    long: 'axons crossed the repair site between about day 2 and day 28 (a review\'s figure legend)' },
  { id: 'prune', what: 'one axon per muscle fibre', kind: 'complete by', setting: 'newborn mice and rats', spans: [[1, 15]],
    long: 'muscle fibres go from several axons each to one, complete by day 15 after birth (newborn mice and rats)' },
  { id: 'window', what: 'the closing window', kind: 'time constant', setting: 'rats', spans: [[45, 49]],
    long: 'the number of motor neurons that regenerate after a delayed repair falls with a time constant of 45 to 49 days (rats)' },
  { id: 'bulbs', what: 'ends of cut axons still seen', kind: 'at least', setting: 'human spinal cord, review', spans: [[40 * 365.25, 40 * 365.25]],
    long: 'the swollen ends of cut axons have been found more than four decades after an injury to the spinal cord (people, a review)' },
];

export const calendarAxis = {
  lo: 1 / 24, hi: 50 * 365.25,
  ticks: [[1 / 24, '1 h'], [1, '1 day'], [365.25, '1 year'], [40 * 365.25, '40 years']],
};

export const sources = {
  gordon2011: { immediate: 99, immediateSe: 15, axotomy: 35, axotomySe: 1, graft: 41, graftSe: 10, stump: 13, stumpSe: 5,
    tauAxotomy: 323, tauGraft: 45, tauLegend: [49, 45], longest: 521 },
  gordon2020: { humanRate: 1, crossedBy: 28, latent: [2, 3], cap: [5, 8], capLegend: 5, refill: 80 },
  gordon2019: { rate: [1, 3] },
  tomas2017: { monoBy: 15, halfAt: [6, 7] },
  scurfield: { normal: 40.44, third: 10, fullSmall: 4.99, fullSmallPct: 11, smallNormal: 5.61 },
};
