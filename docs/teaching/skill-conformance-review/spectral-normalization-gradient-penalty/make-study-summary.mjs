// Collects the small numbers that the study drawings need from the published result file.
// Run from the repository root: node docs/teaching/skill-conformance-review/spectral-normalization-gradient-penalty/make-study-summary.mjs
import fs from 'node:fs';
const study = JSON.parse(fs.readFileSync('public/learn-code/spectral-normalization-gradient-penalty/calculated-inputs.json', 'utf8'));
const six = value => Number(value.toPrecision(6));
const summary = {
  steps: study.fits[0].history.map(row => row.step),
  resampling: six(study.bootstrap.metrics.development),
  runs: study.fits.map(fit => ({
    method: fit.method, seed: fit.seed,
    development: fit.history.map(row => six(row.development_projected_w1)),
    slopes: fit.assessment_gradient_norm.map(six), gridSlope: six(fit.grid_max_gradient), bound: six(fit.matrix_product_bound),
  })),
};
fs.writeFileSync('src/learn/data/spectral-study-summary.json', `${JSON.stringify(summary)}\n`);
