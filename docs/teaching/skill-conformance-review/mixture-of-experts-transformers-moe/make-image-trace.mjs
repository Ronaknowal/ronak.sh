// Writes src/learn/data/moe-image-trace.json: one patch of one digit, followed through the saved model.
// Run from the repository root: node docs/teaching/skill-conformance-review/mixture-of-experts-transformers-moe/make-image-trace.mjs
import fs from 'node:fs';
import { modelTrace } from '../../../../src/learn/data/moe-reading-traces.js';
const weights = JSON.parse(fs.readFileSync('public/learn-assets/mixture-of-experts-transformers-moe/moe-001-17.json', 'utf8'));
const zero = JSON.parse(fs.readFileSync('src/learn/data/moe-examples.json', 'utf8')).examples.find(row => row.label === 0);
const p = 2, t = modelTrace(weights, zero.pixels), r = t.reference;
const round = (value, digits = 4) => Array.isArray(value) ? value.map(v => round(v, digits)) : Number(value.toFixed(digits));
const out = {
  patch: p, pixels: zero.pixels.map(v => Math.round(v * 16)), input: r.patches[p],
  projection: { weights: round(weights['project.weight'][0]), bias: round(weights['project.bias'][0]), output: round(t.projection[p].output[0]), position: round(weights.position[p][0]) },
  positioned: round(t.positioned[p]),
  norm: { mean: round(t.attentionNorm[p].mean), divisor: round(t.attentionNorm[p].divisor), standardized: round(t.attentionNorm[p].standardized), output: round(t.attentionNorm[p].output) },
  query: round(t.queries[0][p]), context: round(t.contexts[p].slice(0, 8)), update: round(t.attentionProjection[p].output),
  afterAttention: round(t.afterAttention[p]), expertInput: round(r.expertInputs[p]),
  scores: round(r.scores[p]), selected: r.selected[p], gates: round(r.weights[p]), probabilities: round(r.probabilities[p]),
  paths: r.selected[p].map(e => { const x = t.expertPaths[p][e]; return { gate: round(x.gatePath.output), activated: round(x.activated), value: round(x.upPath.output), product: round(x.product), output: round(x.output) }; }),
  combined: round(r.combined[p]), afterExperts: round(t.afterExperts[p]),
  final: round(t.finalNorm.map(row => row.output), 3), mean: round(t.mean, 3),
  logits: round(r.logits, 3), classProbabilities: round(r.classProbabilities),
};
fs.writeFileSync('src/learn/data/moe-image-trace.json', JSON.stringify(out) + '\n');
console.log(JSON.stringify({ ...out, final: undefined, pixels: undefined }));
