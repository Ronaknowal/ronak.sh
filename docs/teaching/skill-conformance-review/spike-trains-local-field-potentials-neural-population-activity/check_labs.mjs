// node check_labs.mjs : prints the lab's estimates (spike-trains-model.js) on the saved spike times, as JSON,
// for check_labs.py to compare with the programs. Writes nothing.
import { kernelRate, barRate } from '../../../../src/learn/data/spike-trains-model.js';
import { results } from '../../../../src/learn/data/spike-trains-results.js';
const L = results.finals.lab, at = Array.from({ length: 241 }, (_, k) => 5 * k), out = {};
for (const key of Object.keys(L.sets)) out[key] = { k20: Array.from(kernelRate(L.sets[key].spikes_ms, 20, at)), k5: Array.from(kernelRate(L.sets[key].spikes_ms, 5, at)), b50: barRate(L.sets[key].spikes_ms, 50) };
console.log(JSON.stringify(out));
