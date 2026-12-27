// node check_labs.mjs : prints lab C's readings (spectral-model.js) for fixed settings as JSON,
// so that check_claims.py can compare them with world.readings on the same exact density.
import { cFreqs, readings, target } from '../../../../src/learn/data/spectral-model.js';

const settings = [[2.0, 0, 0.5], [1.7, 0, 0.5], [2.3, 0, 0.5], [2.0, 3, 0.5], [2.0, 0, 0.8], [1.4, -3, 0], [2.6, 3, 1]];
const out = settings.map(([chi, off, h]) => ({ chi, off, h, r: readings(cFreqs.map(f => target(f, chi, off, h))) }));
console.log(JSON.stringify(out));
