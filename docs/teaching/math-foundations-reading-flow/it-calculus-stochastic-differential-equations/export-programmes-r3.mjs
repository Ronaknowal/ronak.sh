// Export the thirteen retained inline programmes byte-exactly to public files with
// semantic names, plus their recorded expected output. Run from the application root:
//   node docs/teaching/math-foundations-reading-flow/it-calculus-stochastic-differential-equations/export-programmes-r3.mjs
// Re-execution and comparison happen in check-programmes-r3.py.
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { itoSdeExamples } from '../../../../src/learn/data/ito-sde-examples.js';

const names = {
  units: 'noise_units.py',
  integrals: 'adapted_sums.py',
  isometry: 'ito_isometry.py',
  growth: 'geometric_growth.py',
  ou: 'ou_weighted_noise.py',
  conventions: 'calculus_conventions.py',
  covariance: 'shared_noise_covariance.py',
  original: 'original_sde.py',
  coupling: 'coupled_solvers.py',
  errors: 'sde_error_moments.py',
  generator: 'ou_generator.py',
  tilt: 'gaussian_measure_tilt.py',
  time_transform: 'time_dependent_ito.py',
};
const out = 'public/learn-assets/ito-calculus/';
const record = {};
for (const [key, file] of Object.entries(names)) {
  const example = itoSdeExamples[key];
  writeFileSync(out + file, example.code);
  writeFileSync(out + file + '.stdout.txt', example.expected + '\n');
  record[file] = { key, sha256: createHash('sha256').update(example.code).digest('hex') };
}
console.log(JSON.stringify(record, null, 2));
