// Readout check for the Conditioning labs: no displayed number may round a nonzero quantity to 0.
// Covers every reachable state of CS05 (k = 1..60) and the formatter used by the labs.
// Run from the application root: node docs/teaching/math-foundations-reading-flow/conditioning-stability-numerical-analysis/lab-readouts-r3.mjs
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const models = await import(pathToFileURL(join(process.cwd(), 'src/learn/data/conditioning-reading-models.js')).href);
const { cancellationPaths, formatSignificant } = models;
const failures = [];
for (let k = 1; k <= 60; k += 1) {
  const p = cancellationPaths(k);
  const shown = formatSignificant(p.directError);
  if (p.directError !== 0 && /^[−-]?0(\.0*)?$/.test(shown)) failures.push(`k=${k}: error ${p.directError} shown as ${shown}`);
  if (p.directError === 0 && shown !== '0') failures.push(`k=${k}: zero error shown as ${shown}`);
}
for (const value of [4.9e-16, 3.7e-9, 2.3e-10, 1e-300, -5e-7, 0.5, 1]) {
  const shown = formatSignificant(value);
  if (/^[−-]?0(\.0*)?$/.test(shown)) failures.push(`formatter rounds ${value} to ${shown}`);
}
const spot = [1, 26, 30, 52, 54].map(k => `k=${k}: ${formatSignificant(cancellationPaths(k).directError)}`);
console.log(spot.join('; '));
console.log(`${60} CS05 states and 7 formatter cases checked; ${failures.length} failures`);
failures.forEach(f => console.log('FAIL', f));
process.exit(failures.length ? 1 : 0);
