/* The decade chart of the lesson "Neural Engineering: From Biological Questions to
 * Engineered Systems": one ion to one spike, a pore to an arm.
 *
 * Every value says how it was arrived at, and the page never mixes the three in one
 * sentence:
 *   'source'  read from a paper, with its conditions
 *   'choice'  a number this page picks, and says it picks
 *   'ours'    arithmetic on those two
 *
 * This file is the twin of public/learn-code/neuroeng/ladder.py; check_claims.py runs
 * both and compares them.
 */

export const constants = {
  charge: { value: 1.602176634e-19, unit: 'C', kind: 'source' },          // NIST CODATA, exact
  conductance: { value: 20e-12, unit: 'S', kind: 'source' },              // Kunze et al. 1985: 20 pS at 20 °C, a heart cell
  openTime: { value: 1.0e-3, unit: 's', kind: 'source' },                 // the same heart cell, about 1.0 ms at −60 to −40 mV
  specificCapacitance: { value: 0.9e-6, unit: 'F/cm²', kind: 'source' },  // Gentet, Stuart & Clements 2000
  insideSpike: { value: 77.58e-3, half: 2.27e-3, cells: 17, unit: 'V', kind: 'source' }, // Kuang et al. 2022, Table 2, WT-RS, threshold to peak
  insideSpikeBursting: { value: 88.58e-3, half: 1.37e-3, cells: 21, unit: 'V', kind: 'source' }, // same table, WT-IB
  resting: { value: -60.35e-3, unit: 'V', kind: 'source' },               // same table, WT-RS
  threshold: { value: -39.76e-3, unit: 'V', kind: 'source' },             // same table, WT-RS
  outsideSpike: { value: 116e-6, spread: 26e-6, units: 64, mice: 2, unit: 'V', kind: 'source' }, // Okun et al. 2016
  conductionFloor: { value: 49, unit: 'm/s', kind: 'source' },            // Çetiner Şeker & Bayrak 2026, one laboratory's criterion
  reaction: { value: 185e-3, spread: 21e-3, adults: 18, foreperiod: 1.5, unit: 's', kind: 'source' }, // Kennefick et al. 2014; the paper prints 185 ms ± 21 ms without saying whether ± is an SD or an SE
};

export const choices = {
  drive: { value: 50e-3, unit: 'V' },      // the driving force across one open channel
  diameter: { value: 20e-6, unit: 'm' },   // the cell body, taken as a bare sphere
  swing: { value: 80e-3, unit: 'V' },      // the swing of a spike: the measured 77.58 mV to one digit
  armLength: { value: 0.8, unit: 'm' },    // shoulder to hand
  pore: { value: 1e-9, unit: 'm' },        // a channel pore, an order of magnitude only
};

/** The arithmetic, in one place, so that the page, the lab and the checker cannot drift apart. */
export function ladder({ drive = choices.drive.value, diameter = choices.diameter.value,
  swing = choices.swing.value } = {}) {
  const e = constants.charge.value;
  const current = constants.conductance.value * drive;               // A
  const perOpening = current * constants.openTime.value;             // C
  const areaCm2 = Math.PI * (diameter * 100) ** 2;                   // cm², a sphere
  const capacitance = constants.specificCapacitance.value * areaCm2; // F
  const spikeCharge = capacitance * swing;                           // C
  return { current, perOpening, ionsPerOpening: perOpening / e, areaCm2, capacitance, spikeCharge,
    ionsPerSpike: spikeCharge / e, openings: spikeCharge / perOpening };
}

/** Decades between two ends. Computed, never typed, so a sentence and the chart cannot differ. */
const span = (low, high) => Math.log10(high / low);

export const decades = {
  charge: span(constants.charge.value, ladder().spikeCharge),
  membraneVoltage: span(choices.drive.value, choices.swing.value),
  whereYouStand: span(constants.outsideSpike.value, choices.swing.value),
  whereYouStandExact: span(constants.outsideSpike.value, constants.insideSpike.value),
  time: span(constants.openTime.value, constants.reaction.value),
  distance: span(choices.pore.value, choices.armLength.value),
};

/** Rest to peak in the same cells: threshold + amplitude − rest. */
export const restToPeak = constants.threshold.value + constants.insideSpike.value - constants.resting.value;

/** Shoulder to hand at one laboratory's lowest normal speed. */
export const armTime = choices.armLength.value / constants.conductionFloor.value;

/** What the count of openings does when the assumed driving force changes. */
export const driveTable = [20, 50, 65, 110].map(mV => {
  const l = ladder({ drive: mV * 1e-3 });
  return { mV, femtocoulombs: l.perOpening * 1e15, openings: l.openings };
});
