// node practice-check.mjs [lab-texts.json]
// Recomputes the practice answers, then looks for them outside the practice section:
// page text, drawings, labs, programmes, result files, and (if given) the text of swept lab states.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../../../../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), 'utf8');
const m = await import(new URL('src/learn/data/hopfield-memory-models.js', root));
const near = (a, b, tolerance = 5e-4) => assert.ok(Math.abs(a - b) < tolerance, `${a} is not ${b}`);

// 1. Six switches, two wrong.
const pattern = [1, -1, 1, 1, -1, -1], cue = pattern.map((v, i) => (i === 1 || i === 4 ? -v : v));
const r1 = m.binaryRecall([pattern], cue, [0, 1, 2, 3, 4, 5]), flips = r1.trace.map((t, i) => ({ ...t, change: i ? t.energy - r1.trace[i - 1].energy : 0 })).filter(t => t.changed);
assert.deepEqual(flips.map(t => t.coordinate + 1), [2, 5]);
near(flips[0].change, -1); near(flips[1].change, -5 / 3);
assert.deepEqual(r1.final, pattern);
// 2. A tie that does not last.
const bank = [[3, 0], [0, 2]], first = m.continuousRead(bank, [0.4, 0.6], 1), second = m.continuousRead(bank, first.read, 1);
near(first.weights[0], 0.5); near(first.read[0], 1.5); near(first.read[1], 1); near(second.weights[0], 0.924); near(second.read[0], 2.772); near(second.read[1], 0.152);
// 3. Copies of a weaker match.
assert.equal([1, 2, 3, 4, 5, 6].find(n => n * 1.4 > 6), 5);
// 4. Two-part values.
for (const [weights, out] of [[[0.4, 0.3, 0.3], [2, 2.6]], [[0.9, 0.05, 0.05], [2, 4.6]]]) m.weightedRows([[2, 5], [2, -1], [2, 3]], weights).forEach((v, i) => near(v, out[i]));
// 6. The largest β with the right answer.
near(Math.log(3) / 0.1, 10.99, 0.005);
// 7. The average stored image, on the test images.
const rows = read('public/learn-code/modern-hopfield-networks/optdigits.tes').trim().split(/\r?\n/).map(l => l.split(',').slice(0, 64).map(v => v / 16));
const stored = JSON.parse(read('public/learn-code/modern-hopfield-networks/digit-bank.json')).memory.map(r => r.pixels.map(v => v / 16));
const mean = stored[0].map((_, j) => stored.reduce((s, r) => s + r[j], 0) / stored.length), average = f => rows.reduce((s, r) => s + m.digitMse(f(r), r), 0) / rows.length;
const damaged = average(r => m.occludeDigit(r)), constant = average(() => mean), learned = JSON.parse(read('public/learn-code/modern-hopfield-networks/digit-results.json')).learned[0].test_occluded.reconstruction_mse_to_clean;
near(damaged, 0.1247, 6e-5); near(constant, 0.0737, 6e-5); near(learned, 0.0512, 6e-5); near(damaged - constant, 0.0510, 6e-5); near(constant - learned, 0.0225, 6e-5);
// 8. The margin bound.
const bound = m.marginBound(11, 1.5, 2, 1); near(bound.targetMass, 0.667614, 1e-6); near(bound.errorBound, 0.664771, 1e-6);
// 9. A part of the way: the energy never rises for 0 ≤ α ≤ 2 on random banks.
let seed = 1; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 4 - 2; };
for (let i = 0; i < 20000; i++) {
  const x = Array.from({ length: 3 }, () => [random(), random()]), q = [random(), random()], beta = 0.1 + Math.abs(random()) * 4, alpha = Math.abs(random()), r = m.continuousRead(x, q, beta);
  assert.ok(m.continuousEnergy(x, q.map((v, j) => v + alpha * (r.read[j] - v)), beta) <= r.energy + 1e-12);
}

// Where else could an answer be read off?
const topic = read('src/learn/data/topics/modern-hopfield-networks.jsx'), body = topic.slice(0, topic.indexOf('data-lesson-ending="practice"')) + topic.slice(topic.indexOf('data-lesson-ending="resources"'));
const places = { body };
for (const name of ['Labs', 'DigitLab', 'FlowFigures']) places[name] = read(`src/learn/components/lesson-labs/Hopfield${name}.jsx`);
for (const name of ['associative_memory.py', 'digit_memory.py', 'data-provenance.md', 'mechanism-results.json', 'digit-results.json']) places[name] = read(`public/learn-code/modern-hopfield-networks/${name}`);
if (process.argv[2]) for (const [lab, texts] of Object.entries(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))) places[lab] = texts.join('\n');
const answers = {
  1: ['5/6', '1.667', '1.6667'], 2: ['2.772', '2.7724', '0.1517'], 3: ['five spam', 'many weaker'], 4: ['[2, 2.6]', '[2, 4.6]'],
  5: ['near cop', 'shifted version'], 6: ['10.99', '10.986', 'ln 3'], 7: ['0.0737', '0.0510', 'ignores the cue'], 8: ['0.6676', '0.6648', '0.49787'], 9: ['α ≤ 2', 'part of the way'],
  10: ['missing-cell masks', 'mask-augmented'],
};
const found = [];
for (const [task, strings] of Object.entries(answers)) for (const text of strings) for (const [place, source] of Object.entries(places)) if (new RegExp(`(?<![\\d.])${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\d)`).test(source)) found.push(`practice ${task}: "${text}" in ${place}`);
console.log(found.length ? found.join('\n') : `All answers recomputed. None found in ${Object.keys(places).length} places.`);
