/* The numbers behind the multimodal alignment lesson, computed in the page.
 * The same rules are in public/learn-code/multimodal-alignment/ (Python): slide, evidence, chance, four_states. */

/** Sum of products when the sound is read `lag` steps later. A positive lag means that the sound is late. */
export const slide = (camera, sound, lag) => camera.reduce((sum, x, n) => sum + x * (sound[n + lag] ?? 0), 0);
export const row = (places, length) => Array.from({ length }, (_, n) => (places.includes(n) ? 1 : 0));

export const HAND = { camera: [0, 1, 0, 0, 1, 1, 0, 0, 0, 0], sound: [0, 0, 0, 1, 0, 0, 1, 1, 0, 0] };

/** Two recordings of 4 seconds in steps of 0.1 s. The sound is really 4 steps late in both.
 *  Each signal misses one event; the sound of the single noises also holds one of its own. */
export const RECORDINGS = {
  noises: { camera: row([3, 9, 11, 18, 23, 31], 40), sound: row([7, 13, 20, 22, 27, 35], 40) },
  beat: { camera: row([13, 23, 33], 40), sound: row([7, 17, 27], 40) },
};

export const GOOD = 0.35, BAD = 1;
export const evidence = (reading, noise) => (reading - 0.5) / noise ** 2;
export const chance = total => 1 / (1 + Math.exp(-total));

/** Chance of each state, keyed by handle then water, when faults have a known share. */
export function fourStates(picture, sound, pictureNoise, soundNoise, faults = 0.02) {
  const weight = {}; let total = 0;
  for (const handle of [0, 1]) for (const water of [0, 1]) {
    const usual = (handle === water ? 1 - faults : faults) / 2;
    const w = usual * Math.exp(-(((picture - handle) / pictureNoise) ** 2 + ((sound - water) / soundNoise) ** 2) / 2);
    weight[`${handle}${water}`] = w; total += w;
  }
  for (const key of Object.keys(weight)) weight[key] /= total;
  return weight;
}
