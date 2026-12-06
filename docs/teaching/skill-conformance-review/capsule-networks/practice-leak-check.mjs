// Practice-leak and answer check for the Capsule Networks lesson.
// Run from the repository root: node docs/teaching/skill-conformance-review/capsule-networks/practice-leak-check.mjs
// 1. Recomputes every practice answer that has a number.
// 2. Enumerates every reachable state of the labs that compute the same kind of quantity as a
//    practice (every slider step and every choice), formats every printed quantity as the page
//    does, and reports any printed value equal to a practice answer at the printed precision
//    (five or more decimals; exact short answers are compared exactly).
// 3. Scans the lesson source outside section 9 for practice setup and answer strings.
import { readFileSync } from 'node:fs';
import { capsuleVotes, emVotes, routeCapsules, squash, norm, diagonalCapsuleEM, loadCapsuleWeights, encodeCapsuleImage, decodeCapsules } from '../../../../src/learn/data/capsule-models.js';

const n = (value, digits = 6) => Number(value.toFixed(digits)).toString();
const assets = 'public/learn-assets/capsule-networks/';
const softmax = values => { const m = Math.max(...values), e = values.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); };
const range = (min, max, step) => { const out = []; for (let i = 0; min + i * step <= max + 1e-9; i++) out.push(Number((min + i * step).toFixed(6))); return out; };
const vec = values => `(${values.map(v => n(v, 5)).join(', ')})`;

// ---------- 1. practice answers ----------
const answers = {};
{ // P1: three children, the same vote to each of three parents; then a fourth child.
  const votes = [[1, 0], [2, 0], [0, 2]];
  const three = routeCapsules(votes.map(v => [v, v, v]), 3);
  const four = routeCapsules([...votes, [-3, -2]].map(v => [v, v, v]), 3);
  answers.p1 = { lengthThree: three[0].lengths[0], sharesStep3: three[2].coupling[0], lengthFour: four[0].lengths[0], fourStep3Length: four[2].lengths[0], fourStep3Shares: four[2].coupling[0] };
}
answers.p2 = { before: 1 / 3, after: softmax([1, 2, .5]) };
const p3 = { side: 12, trueLength: .78, wrong: [.24, .46] };
answers.p3 = { coefficient: .0005 * p3.side ** 2, terms: [(.9 - p3.trueLength) ** 2, ...p3.wrong.map(w => .5 * (w - .1) ** 2)] };
answers.p3.total = answers.p3.terms.reduce((a, b) => a + b, 0);
{ // P7: votes 1 and 4, responsibilities .5, activations .6 and .2; in-place weights R*a^k.
  const a = [.6, .2], x = [1, 4], R = [.5, .5];
  const stats = k => { const q = R.map((r, i) => r * a[i] ** k), m = q[0] + q[1], mean = (q[0] * x[0] + q[1] * x[1]) / m; return { q, mass: m, mean, variance: (q[0] * (x[0] - mean) ** 2 + q[1] * (x[1] - mean) ** 2) / m }; };
  answers.p7 = { correct: stats(1), inPlaceRound2: stats(2), inPlaceRound3: stats(3) };
}
// P8 runs the frozen seed-1 three-step model on source 251.
const bytes = readFileSync(assets + 'frozen-model.f32'), metadata = JSON.parse(readFileSync(assets + 'frozen-model.json'));
const state = loadCapsuleWeights(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), metadata);
{
  const sample = metadata.examples[0], encoded = encodeCapsuleImage(sample.image, state), selected = encoded.predicted;
  const edit = (label, pairs) => encoded.capsules.map((row, c) => row.map((v, i) => v + (c === label ? pairs.filter(([k]) => k === i).reduce((s, [, d]) => s + d, 0) : 0)));
  const maxAbs = values => Math.max(...values.map(Math.abs));
  const base = decodeCapsules(encoded.capsules, selected, state);
  const joint = decodeCapsules(edit(selected, [[2, .15], [5, -.15]]), selected, state);
  const only2 = decodeCapsules(edit(selected, [[2, .15]]), selected, state);
  const only5 = decodeCapsules(edit(selected, [[5, -.15]]), selected, state);
  const masked = decodeCapsules(edit((selected + 1) % 10, [[2, .15], [5, -.15]]), selected, state);
  answers.p8 = { source: sample.source_id, label: sample.label, selected, jointMax: maxAbs(joint.map((v, i) => v - base[i])), only2Max: maxAbs(only2.map((v, i) => v - base[i])), only5Max: maxAbs(only5.map((v, i) => v - base[i])), sumOfSinglesMax: maxAbs(only2.map((v, i) => v + only5[i] - 2 * base[i])), nonAdditivity: maxAbs(joint.map((v, i) => v - base[i] - (only2[i] - base[i]) - (only5[i] - base[i]))), maskedMax: maxAbs(masked.map((v, i) => v - base[i])) };
  const twice = edit(selected, [[2, .3], [5, -.3]]), doubled = decodeCapsules(twice, selected, state);
  Object.assign(answers.p8, { doubledMax: maxAbs(doubled.map((v, i) => v - base[i])), doubledDeparture: maxAbs(doubled.map((v, i) => v + base[i] - 2 * joint[i])), editedLength: norm(edit(selected, [[2, .15], [5, -.15]])[selected]), lengths: encoded.lengths.map(v => Number(v.toFixed(4))) });
}
console.log(JSON.stringify(answers, null, 1));

// ---------- 2. lab states that compute the same kind of quantity ----------
const targets = {
  length: [['P1 length, three children', answers.p1.lengthThree]],
  share: answers.p2.after.map((value, i) => [`P2 parent ${i + 1} share`, value]),
  editedLength: [['P8 edited length', answers.p8.editedLength]],
  margin: [['P3 coefficient', answers.p3.coefficient], ['P3 total', answers.p3.total], ...answers.p3.terms.map((value, i) => [`P3 term ${i + 1}`, value])],
  emMass: [['P7 mass', answers.p7.correct.mass], ['P7 in-place round-3 mass', answers.p7.inPlaceRound3.mass]],
  emMean: [['P7 mean', answers.p7.correct.mean], ['P7 in-place round-3 mean', answers.p7.inPlaceRound3.mean]],
  emVariance: [['P7 variance', answers.p7.correct.variance]],
  latent: [['P8 joint max', answers.p8.jointMax], ['P8 only coordinate 2', answers.p8.only2Max], ['P8 only coordinate 5', answers.p8.only5Max], ['P8 non-additivity', answers.p8.nonAdditivity], ['P8 doubled max', answers.p8.doubledMax], ['P8 doubled departure', answers.p8.doubledDeparture]],
};
const hits = [];
let states = 0;
function inspect(lab, stateName, kind, printed) {
  for (const text of printed) for (const token of String(text).match(/-?\d*\.\d+|-?\d+/g) || []) {
    const decimals = (token.split('.')[1] || '').length, value = Number(token);
    for (const [name, target] of targets[kind]) {
      const exactShort = Math.abs(target - Number(target.toFixed(4))) < 1e-12;
      if (exactShort ? Math.abs(value - target) < 1e-12 && decimals > 0 : decimals >= 5 && Math.abs(value - target) < 0.5 * 10 ** -decimals + 1e-12) hits.push({ lab, state: stateName, name, token });
    }
  }
}
for (const x of range(-3, 3, .1)) for (const y of range(-3, 3, .1)) {
  const votes = structuredClone(capsuleVotes); votes[1][0] = [x, y];
  routeCapsules(votes, 8).forEach(s => { states++; const where = `vote ${x},${y} step ${s.step}`;
    inspect('routing', where, 'length', [n(s.lengths[0]), n(s.lengths[1]), ...s.lengths.map(v => n(v, 4))]);
    inspect('routing', where, 'share', [...s.coupling.map(vec), ...s.coupling.flat().map(v => n(v, 3)), ...s.coupling.flat().map(v => n(v, 4))]); });
}
for (const t of range(.25, 2, .05)) for (let k = 1; k <= 8; k++) { const s = routeCapsules(capsuleVotes, k, t).at(-1); states++;
  inspect('temperature', `${t},${k}`, 'length', [n(s.lengths[0]), n(s.lengths[1]), ...s.lengths.map(v => n(v, 4))]);
  inspect('temperature', `${t},${k}`, 'share', s.coupling.flat().map(v => n(v, 3))); }
for (const x of range(-4, 4, .05)) for (const y of range(-4, 4, .05)) { states++; inspect('squash', `${x},${y}`, 'length', [n(norm(squash([x, y])))]); }
for (const t of range(0, 1, .05)) for (const w of range(0, 1, .05)) { states++; inspect('margin', `${t},${w}`, 'margin', [n(Math.max(0, .9 - t) ** 2 + .5 * Math.max(0, w - .1) ** 2)]); }
const emInspect = (lab, where, s) => { inspect(lab, where, 'emMass', s.mass.map(m => n(m, 5))); inspect(lab, where, 'emMean', s.means.map(m => n(m[0], 5))); inspect(lab, where, 'emVariance', s.variance.map(v => n(v[0], 5))); };
for (const act of range(0, 1, .05)) for (const x of range(-1, 4, .1)) { const votes = structuredClone(emVotes); votes[2][0][0] = x; diagonalCapsuleEM(votes, [1, 1, act], 3).forEach((s, i) => { states++; emInspect('em', `${act},${x},round ${i + 1}`, s); }); }
for (const g of range(0, 1, .05)) diagonalCapsuleEM(emVotes, [1, 1, .5].map(v => v * g), 3).forEach((s, i) => { states++; emInspect('em-gain', `${g},round ${i + 1}`, s); });
for (const [index, sample] of metadata.examples.entries()) {
  const encoded = encodeCapsuleImage(sample.image, state), selected = encoded.predicted, maskedOut = (selected + 1) % 10, base = decodeCapsules(encoded.capsules, selected, state);
  for (let coordinate = 0; coordinate < 8; coordinate++) for (const delta of [-.1, 0, .1]) {
    const shift = label => encoded.capsules.map((row, c) => row.map((v, i) => v + (c === label && i === coordinate ? delta : 0)));
    const edited = decodeCapsules(shift(selected), selected, state), masked = decodeCapsules(shift(maskedOut), selected, state);
    states++;
    inspect('latent', `source ${index} length`, 'editedLength', [n(norm(shift(selected)[selected]), 5)]);
    inspect('latent', `source ${index}, coordinate ${coordinate}, delta ${delta}`, 'latent', [n(Math.max(...edited.map((v, i) => Math.abs(v - base[i]))), 8), n(Math.max(...masked.map((v, i) => Math.abs(v - base[i]))), 8), ...edited.map((v, i) => n(v - base[i], 7))]);
  }
}
// P6 (u=(1,0), W=diag(3,1), 90 degrees: WRu=(0,1), RWu=(0,3)) against every geometry-lab state.
for (let angle = -180; angle <= 180; angle += 5) for (const stretch of range(.5, 3, .1)) { states++;
  const r = angle * Math.PI / 180, rot = ([x, y]) => [Math.cos(r) * x - Math.sin(r) * y, Math.sin(r) * x + Math.cos(r) * y];
  const after = rot([stretch, 2]), other = rot([1, 2]).map((v, i) => v * (i ? 1 : stretch));
  for (const v of [after, other]) { const t = `(${v.map(z => n(z, 3)).join(', ')})`; if (t === '(0, 1)' || t === '(0, 3)') hits.push({ lab: 'geometry', state: `${angle},${stretch}`, name: 'P6 vector', token: t }); } }
// P4 and P5 ask for protocols, not numbers; no lab computes a best-of-ten mask or a left shift over all images.
console.log('lab states checked', states, '| same-kind hits', hits.length);
hits.slice(0, 20).forEach(h => console.log('  HIT', h.lab, '|', h.state, '|', h.name, h.token));

// ---------- 3. body text outside the practice section ----------
const source = readFileSync('src/learn/data/topics/capsule-networks.jsx', 'utf8');
const body = source.slice(0, source.lastIndexOf('9. Practice: implement')) + source.slice(source.lastIndexOf('10. Continue and learn'));
const phrases = ['(0,2), and', '(−3,−2)', '(-3,-2)', '.59091', '13/22', '(1,2,.5)', '1,2,.5', '.23122', '.2312', '.62853', '.14024', '12\\times12', '12×12', '=.072', '.072 times', '.0144', '.0098', '.0648', '.089"', '.24 and .46', '.24/.46', 'best-of-ten', 'smallest reconstruction error', 'lowest reconstruction error', 'q\\leftarrow', 'in place', '.6 and .2', '.6,.2', '1.75', '1.6875', '1.1071', '+.15', '−.15', '-.15', '0.15', 'coordinates 2 and 5', 'additiv', '0.2689', '.26894', '0.7311', 'inference reconstruction', 'again and again', '.8296', '.2286', '.0359', 'recomputed class 4', 'doubling both', '(a,0)', 'a=3', '-3y'];
const found = phrases.filter(p => body.includes(p));
console.log('practice phrases in body:', found.length ? found : 'none');
