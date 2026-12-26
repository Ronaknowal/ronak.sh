/* The ladder of the felt catch: constants and arithmetic for the lesson "Functional
 * Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways".  The same numbers and formulas
 * as public/learn-code/neuroanatomy/ladder.py; check_claims.py compares the two.
 * [source] a paper's number, [choice] ours.  Times in ms, heights in cm, distances in mm. */

/* [source] Dziadkowiak et al. 2021, Table 3, 50 healthy controls: arrival times after an
 * electrical stimulus on the median nerve.  The paper does not say where on the arm. */
export const wayIn = { plexus: 9.77, cord: 13.14, cortex: 19.27, cortexSd: 1.08, controls: 50 };

/* [source] Cantone et al. 2023, Table 1, 587 people: intercept, male, per cm, per year, SD. */
export const hand = {
  rootsToMuscle: [2.145, 0.794, 0.059, 0.028, 0.954],
  cortexToRoots: [4.707, 0.000, 0.009, -0.005, 0.873],
  cortexToMuscle: [6.217, 0.682, 0.072, 0.024, 1.115],
};
export const foot = {
  rootsToMuscle: [0.206, 0.000, 0.067, 0.027, 1.278],
  cortexToRoots: [7.363, 0.358, 0.036, 0.011, 1.598],
  cortexToMuscle: [7.748, 0.390, 0.102, 0.037, 1.905],
};
export const people = 587, heightRange = [145, 197], ageRange = [18, 87];

/* [choice] */
export const choice = {
  g: 9.80665,            // m/s^2: standard gravity, exact by definition
  height: 170, age: 30,  // the reference person, coded female
  exampleMm: 175,        // an example catch; nobody was timed by us
  muscle: [10, 20, 30, 60, 120],   // example values of the leg no source of ours times
  nerveSpeed: [50, 70],  // m/s, for one comparison
  ribbon: 2.5,           // mm
  catchSd: Math.hypot(15, 10),     // ms: day-to-day 15, reading 10
};

export const model = (c, h = choice.height, a = choice.age, male = 0) => c[0] + c[1] * male + c[2] * h + c[3] * a;
export const fallMs = mm => Math.sqrt(2 * mm / 1000 / choice.g) * 1000;
export const fallMm = ms => 0.5 * choice.g * (ms / 1000) ** 2 * 1000;
/** mm of ruler per ms of loop, at a catch of `ms`. */
export const rulerSpeed = ms => choice.g * ms / 1000;

/** The three timed legs of one person, in ms. */
export function legs(h = choice.height, a = choice.age, male = 0) {
  const out = model(hand.cortexToRoots, h, a, male), down = model(hand.rootsToMuscle, h, a, male);
  return { wayIn: wayIn.cortex, cortexToRoots: out, rootsToMuscle: down, three: wayIn.cortex + out + down };
}

/** Exchange rates and tolerances. */
export function rates() {
  const slope = hand.rootsToMuscle[2] + hand.cortexToRoots[2], footSlope = foot.rootsToMuscle[2] + foot.cortexToRoots[2];
  const t = fallMs(choice.exampleMm), v = rulerSpeed(t);
  return {
    slope, footSlope, belowRootsHand: hand.rootsToMuscle[2] / slope, belowRootsFoot: foot.rootsToMuscle[2] / footSlope,
    usPerMmHeight: slope * 100, usPerMmNerve: choice.nerveSpeed.map(s => 1000 / s),
    exampleMs: t, rulerMmPerMs: v, msPerRulerMm: 1 / v, heightMmPerMs: 10 / slope, ratio: 10 / slope / v,
    cmHeightPerRulerMm: 1 / v / slope,
    timingToleranceMm: hand.cortexToMuscle[4] / hand.cortexToMuscle[2] * 10,
    ribbonTolerance: choice.ribbon / 6, readingTolerance: choice.ribbon / 3,
  };
}

/** Catches in each of two groups to see a difference of d ms (95 %, power 80 %). */
export const catchesFor = d => Math.ceil(2 * (1.959964 + 0.841621) ** 2 * choice.catchSd ** 2 / d ** 2);
