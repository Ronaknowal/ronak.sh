// Results of probe.py, counting.py and scenes.py (public/learn-code/clip), read from their printed output.
/** mean and standard deviation over ten draws of the labelled digits */
export const shotCurve = [{"shots": 1, "clip": [0.544, 0.053], "pixels": [0.658, 0.036]}, {"shots": 2, "clip": [0.669, 0.037], "pixels": [0.762, 0.03]}, {"shots": 4, "clip": [0.799, 0.017], "pixels": [0.833, 0.02]}, {"shots": 8, "clip": [0.86, 0.024], "pixels": [0.89, 0.01]}, {"shots": 16, "clip": [0.921, 0.012], "pixels": [0.918, 0.007]}, {"shots": 32, "clip": [0.954, 0.004], "pixels": [0.942, 0.005]}, {"shots": 64, "clip": [0.969, 0.002], "pixels": [0.955, 0.004]}];
export const zeroShotDigits = 0.405;
/** countAnswers[true count - 1][answer - 1], the caption score on 720 pictures whose circle size ignores the count */
export const countAnswers = [[84, 36, 0, 0, 0, 0], [1, 50, 67, 0, 2, 0], [0, 10, 75, 0, 35, 0], [0, 0, 46, 0, 74, 0], [0, 0, 40, 0, 80, 0], [0, 0, 35, 0, 85, 0]];
/** the same for the probe on the vector */
export const probeAnswers = [[120, 0, 0, 0, 0, 0], [0, 119, 1, 0, 0, 0], [0, 1, 110, 9, 0, 0], [0, 0, 19, 97, 4, 0], [0, 0, 1, 29, 87, 3], [0, 0, 0, 1, 12, 107]];
/** share of 600 scenes in which the true caption wins, for each of three draws */
export const matchRates = [{"name": "one wrong colour", "score": [1.0, 1.0, 1.0]}, {"name": "one wrong shape", "score": [0.918, 0.895, 0.89]}, {"name": "colours exchanged", "score": [0.453, 0.478, 0.475], "learned": [1.0, 0.998, 1.0]}, {"name": "sides exchanged", "score": [0.493, 0.493, 0.473], "learned": [0.963, 0.972, 0.962]}];
