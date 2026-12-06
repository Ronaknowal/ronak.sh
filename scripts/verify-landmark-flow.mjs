// Author checks for the Landmark Architectures reading-flow revision.
// Recomputes the numbers the rebuilt live figures report, checks figure-before-walk-through
// order and the reading-flow opt-in, and runs the torchvision count verifier
// (scripts/verify-landmark-beginner.py). Writes only its own receipt:
//   LANDMARK_FLOW_RECEIPT (default docs/teaching/deep-learning-beginner/<id>/author-checks-flow.json)
// Usage: LANDMARK_PYTHON=scratch/dl-library-tools/Scripts/python.exe node scripts/verify-landmark-flow.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import { channelContext, headBudget, signedScoreMap } from '../src/learn/data/landmark-architecture-models.js';

const id = 'landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet';
const receipt = process.env.LANDMARK_FLOW_RECEIPT || `docs/teaching/deep-learning-beginner/${id}/author-checks-flow.json`;
const python = process.env.LANDMARK_PYTHON || 'scratch/dl-library-tools/Scripts/python.exe';
const lessonPath = `src/learn/data/topics/${id}.jsx`;
const files = [lessonPath, 'src/learn/components/lesson-labs/LandmarkAnatomyFigures.jsx', 'src/learn/components/lesson-labs/LandmarkArchitectureLabs.jsx',
  'src/learn/components/lesson-labs/LandmarkFamilyIntuition.jsx', 'src/learn/components/lesson-labs/landmark-anatomy.css',
  'src/learn/components/lesson-labs/landmark-architectures.css', 'src/learn/components/lesson-labs/landmark-family-intuition.css'];
const source = Object.fromEntries(files.map(f => [f, readFileSync(f, 'utf8')]));
const lesson = source[lessonPath];
const checks = [];
const check = (name, fn) => { fn(); checks.push(name); };
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

check('Changed JS/JSX parses', () => files.filter(f => f.endsWith('.jsx')).forEach(f => parse(source[f], { sourceType: 'module', plugins: ['jsx'] })));

check('SE figure: default gates, B raised to 3, and same-mean rearrangement', () => {
  const base = channelContext([[2, 2, 2, 2], [1, 1, 1, 1]]);
  close(base.hidden, 1); close(base.gates[0], 1 / (1 + Math.exp(-1))); close(base.gates[1], 1 / (1 + Math.exp(1)));
  assert.equal(base.gates[0].toFixed(4), '0.7311'); assert.equal(base.gates[1].toFixed(4), '0.2689');
  const raised = channelContext([[2, 2, 2, 2], [3, 3, 3, 3]]);
  close(raised.hidden, 0); close(raised.gates[0], .5); close(raised.gates[1], .5);
  const uneven = channelContext([[0, 4, 2, 2], [1, 1, 1, 1]]);
  close(uneven.means[0], 2); close(uneven.gates[0], base.gates[0]); close(uneven.gates[1], base.gates[1]);
});

check('Score figure: two routes agree; raising B bottom-left 2 → 6 lowers 2.5 → 1.5; positive weight raises it', () => {
  const at = (cell, wB) => signedScoreMap([[1, 2, 0, 3], [0, 1, cell, 1]], [2, wB], .5);
  const base = at(2, -1), raised = at(6, -1);
  close(base.viaFeatures, 2.5); close(base.viaMap, 2.5); assert.deepEqual(base.totalMap, [2, 3, -2, 5]);
  close(raised.viaMap, 1.5); close(raised.totalMap[2], -6);
  assert.ok(at(6, 1).viaMap > at(2, 1).viaMap, 'positive weight: increase raises score');
  for (const cell of [0, 3, 8]) for (const w of [-3, -0.5, 0, 2.5]) { const r = at(cell, w); close(r.viaFeatures, r.viaMap); }
});

check('Head figure: original 123,642,856; global average 513,000; 1×1 flattened equals global average', () => {
  const base = { channels: 512, dense: 4096, classes: 1000 };
  assert.equal(headBudget({ ...base, height: 7, width: 7, mode: 'dense' }).parameters, 123642856);
  assert.equal(headBudget({ ...base, height: 7, width: 7, mode: 'gap' }).parameters, 513000);
  assert.equal(headBudget({ ...base, height: 7, width: 7, mode: 'dense' }).gapParameters, 513000);
  assert.equal(headBudget({ ...base, height: 1, width: 1, mode: 'flat' }).parameters, 513000);
  assert.equal(headBudget({ ...base, height: 7, width: 7, mode: 'flat' }).parameters, (512 * 49 + 1) * 1000);
});

check('Saved maps: specimen 0 is source 251 (4, correct), specimen 1 is source 379 (8 chosen as 5)', () => {
  const data = JSON.parse(readFileSync(`public/learn-assets/${id}/saved-feature-maps.json`, 'utf8'));
  const fit = data.find(row => row.kind === 'parallel');
  const chosen = o => o.logits.indexOf(Math.max(...o.logits));
  assert.deepEqual([fit.observations[0].source_id, fit.observations[0].actual, chosen(fit.observations[0])], [251, 4, 4]);
  assert.deepEqual([fit.observations[1].source_id, fit.observations[1].actual, chosen(fit.observations[1])], [379, 8, 5]);
  for (const o of fit.observations) for (const k of [chosen(o), o.actual]) {
    const r = signedScoreMap(o.feature_maps.map(m => m.flat()), fit.head_weight[k], fit.head_bias[k]);
    assert.ok(Math.abs(r.viaMap - o.logits[k]) < 1e-5, 'class map mean + bias reconstructs the logit');
  }
});

check('Inception figure draws the naive and the reduced module, naive first as the prose walks through it', () => {
  assert.match(source['src/learn/components/lesson-labs/LandmarkAnatomyFigures.jsx'], /<InceptionModule mode="naive" \/><InceptionModule mode="reduced" \/>/);
  assert.match(lesson, /It is drawn twice\. First the /);
});

check('Reading flow: lesson opts in; no NeuralLab panels, eyebrows or figure titles remain', () => {
  assert.match(lesson, /className="neural-lesson landmark-lesson lesson-flow"/);
  for (const f of files.filter(f => f.endsWith('.jsx'))) {
    assert.ok(!/<NeuralLab\b|NeuralNumber|NeuralSelect|neural-eyebrow|<figcaption>[^<]{0,80}<\/figcaption>\s*<(?:Choice|div className="la-bridge")/.test(source[f]), `${f} still uses panel chrome`);
  }
  assert.ok(!/<h4>/.test(source['src/learn/components/lesson-labs/LandmarkFamilyIntuition.jsx']), 'family figures carry no titles');
  for (const f of files.filter(f => f.endsWith('.css'))) assert.ok(!/la-figure \{[^}]*border:/.test(source[f]) && !/landmark-family-intuition \{[^}]*border:/.test(source[f]), `${f} frames figures`);
  for (const component of ['LandmarkContextLab', 'LandmarkScalingLab', 'LandmarkKernelFigure', 'AlexNetVggFigure']) assert.ok(!lesson.includes(component), `${component} removed`);
});

check('Figures precede their walk-through: each figure follows its lead and is followed by the explanation', () => {
  const order = (...needles) => { let at = -1; for (const n of needles) { const i = lesson.indexOf(n, at + 1); assert.ok(i > at, `order: ${n}`); at = i; } };
  order('<LandmarkStrideFigure />', 'Counting how many starts fit gives the output size', 'frac{227-11}{4}');
  order('<LandmarkCompositionFigure />', 'Why do two 3×3 layers reach a 5×5 input region?', 'One 5×5 convolution has 25C² weights');
  order('<ResidualBlockFigure />', 'Follow x through it.', '{"y=x+F(x)."}');
  order('<MbConvFigure />', 'This is the "}<strong>{"inverted bottleneck"}');
  order('<LandmarkScoreLab />', 'Now write it generally.', 'z_k=b_k+');
  order('<DenseFeatureReuseFigure />', 'so the widths run 8, 11, 14, 17, 20');
  order('<LandmarkRecordedMaps />', 'For source 379, the class 5 and class 8 maps');
  // Review closure: VGG details follow the drawing; ResNet variants are walked through
  // before the equation; §5 teaches depthwise and SE before drawing MBConv (which contains
  // the SE gate); §9's slider instructions sit between the lab and the general formula.
  order('<VggFigure />', 'Read the stages from the top.', '"2, 2, 3, 3, 3"');
  order('<ResidualBlockFigure />', 'The second drawing is the block that changes shape.', 'The third drawing is the bottleneck.', '{"y=x+F(x)."}');
  order('<DepthwiseFigure />', '<SqueezeExciteFigure />', '<MbConvFigure />', '<CompoundScalingFigure />');
  order('<LandmarkScoreLab />', 'Raise feature B', 'Now write it generally.');
  assert.ok(!lesson.includes('explained next'), 'MBConv walk-through no longer forward-references SE');
  assert.ok(!lesson.includes('the skip on the right'), 'Residual lesson draws its skip on the left');
});

check('Diagram key: pool meaning true for LeNet S2/S4; no unused gate tag; rail sampled; 4 of 8 drawn', () => {
  const figures = source['src/learn/components/lesson-labs/LandmarkAnatomyFigures.jsx'];
  assert.ok(!figures.includes('no learned values'), 'pool tag must not deny LeNet S2/S4 parameters');
  assert.match(figures, /LeNet’s S layers also learn one scale and one bias per map/);
  assert.ok(!/gate: 'channel gate'/.test(figures), 'unused channel-gate tag removed');
  assert.ok(!/kind="gate"/.test(figures), 'no box uses a removed tag');
  assert.match(figures, /la-key-rail/);
  assert.match(figures, /4 of 8 channels drawn/);
  const anatomy = JSON.parse(readFileSync('src/learn/data/landmark-anatomy-data.json', 'utf8'));
  for (const id of ['S2', 'S4']) assert.ok(anatomy.lenet.find(l => l.id === id).params > 0, `${id} learns parameters`);
});

check('Head lab opens on the flattened head, distinct from the original and the global-average bars', () => {
  const labs = source['src/learn/components/lesson-labs/LandmarkArchitectureLabs.jsx'];
  assert.match(labs, /useState\('flat'\), \[side, setSide\] = useState\(7\)/);
  assert.ok(!/\['gap', 'Global average \+ linear'\]/.test(labs), 'global-average option duplicates the fixed third bar');
  const fixed = { channels: 512, dense: 4096, classes: 1000, height: 7, width: 7 };
  const flat = headBudget({ ...fixed, mode: 'flat' }), dense = headBudget({ ...fixed, mode: 'dense' });
  assert.equal(flat.parameters, 512 * 49 * 1000 + 1000);
  assert.equal(dense.parameters, 123642856);
  assert.equal(flat.gapParameters, 513000);
});

check('Vocabulary: operation boxes neutral; computed chips violet; input chip cyan; amber only for learned counts and positive values', () => {
  const css = source['src/learn/components/lesson-labs/landmark-anatomy.css'];
  assert.ok(!/--la-conv|--la-mix|--la-gate|--la-current/.test(css), 'no per-kind operation hues');
  assert.match(css, /\.la-tensor \{[^}]*border: 1px solid var\(--la-computed\)/);
  assert.match(css, /\.la-tensor\[data-supplied\] \{ border-color: var\(--la-input\)/);
  // Module vocabulary: whatever enters a drawn block from outside (the image, or the previous
  // layer's output when one block is drawn on its own) is supplied data, so its chip is cyan.
  const figs = source['src/learn/components/lesson-labs/LandmarkAnatomyFigures.jsx'];
  for (const note of ['the previous layer’s output', 'x, the block input', 'narrow input x', 'wide input x']) assert.ok(figs.includes(`note="${note}" supplied`), `block input chip is supplied (cyan): ${note}`);
  assert.match(figs, /A cyan chip enters the drawing from outside/);
  assert.match(css, /\.la-op-button\[aria-pressed=true\] \{ outline: 3px solid var\(--la-select\)/);
});

// Skill-conformance correction (2026-12-03): practices 1, 2, 5 and 8 were rewritten so the body
// no longer prints their answers, so the practice section is pinned by its own hash instead of the old copy.
check('Lesson keeps every H2 anchor title and eight numbered practice tasks', () => {
  const before = readFileSync(`docs/teaching/deep-learning-beginner/original/before-reading-flow/${id}/${lessonPath}`, 'utf8');
  const h2 = text => [...text.matchAll(/<H2>\{"([^"]+)"\}<\/H2>/g)].map(m => m[1]);
  assert.deepEqual(h2(lesson), h2(before));
  const tail = lesson.slice(lesson.indexOf('<section className="lesson-ending lesson-ending--practice"'));
  assert.deepEqual([...tail.matchAll(/<H3>\{"(\d)\. /g)].map(m => m[1]), ['1', '2', '3', '4', '5', '6', '7', '8']);
  assert.equal(createHash('sha256').update(tail.replace(/\r\n/g, '\n')).digest('hex'), '5227696ac81cdaaed3820a819f0ffb850b041bbe7cd12ed2829b0a7c64944786', 'practice section and endings');
});

// Skill-conformance correction (2026-12-03): the experiment was rerun locally, so the compact
// measurements and saved maps are checked against the published run instead of pinned hashes,
// and the anatomy data may differ from the protected copy only in the Inception pool-branch label.
check('Models unchanged; measurements and saved maps derive exactly from the published run; anatomy data differs only in one label', () => {
  const manifest = JSON.parse(readFileSync('docs/teaching/deep-learning-beginner/original/before-reading-flow/sources.json', 'utf8')).topics[id];
  const models = 'src/learn/data/landmark-architecture-models.js';
  assert.equal(createHash('sha256').update(readFileSync(models)).digest('hex'), manifest[models], models);
  const run = JSON.parse(readFileSync(`public/learn-assets/${id}/calculated-inputs.json`, 'utf8'));
  const compact = { exact: run.exact, fits: run.fits.map(({ observations, head_weight, head_bias, ...rest }) => rest) };
  assert.equal(readFileSync('src/learn/data/landmark-architecture-measurements.json', 'utf8'), JSON.stringify(compact) + '\n');
  const saved = run.fits.filter(row => row.seed === 1).map(({ kind, observations, head_weight, head_bias }) => ({ kind, observations, head_weight, head_bias }));
  assert.equal(readFileSync(`public/learn-assets/${id}/saved-feature-maps.json`, 'utf8'), JSON.stringify(saved) + '\n');
  const anatomy = readFileSync('src/learn/data/landmark-anatomy-data.json').toString('utf8').replace('"1 × 1 conv, 192 → 32, + ReLU"', '"1 × 1 projection, 192 → 32, + ReLU"');
  assert.equal(createHash('sha256').update(anatomy).digest('hex'), manifest['src/learn/data/landmark-anatomy-data.json'], 'anatomy data');
});

let countVerifier;
check('Torchvision count verifier (verify-landmark-beginner.py) passes', () => {
  const out = execFileSync(python, ['-B', 'scripts/verify-landmark-beginner.py'], { encoding: 'utf8' });
  countVerifier = JSON.parse(out.slice(out.indexOf('{')));
  assert.equal(countVerifier.passed, true);
});

const result = { topicId: id, passed: true, checks, countVerifier: { checks: countVerifier.checks, environment: countVerifier.environment },
  sources: Object.fromEntries(files.map(f => [f, createHash('sha256').update(readFileSync(f)).digest('hex')])) };
writeFileSync(receipt, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ passed: true, checks: checks.length, countVerifierChecks: countVerifier.checks }));
