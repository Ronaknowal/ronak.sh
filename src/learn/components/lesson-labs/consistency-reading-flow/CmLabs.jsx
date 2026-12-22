import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Dot, L, Pixels, R, T, Waiting, ink, num, useSaved } from './CmShared.jsx';
import { COUNT, dataDensity, evenStarts, histogram, multistep, nearestMean, oneStepError, student, wasserstein } from '../../../data/consistency-models.js';

/* Labs of the consistency-models lesson. Every lab keeps its own state. The one-dimensional lab
 * runs the students saved by cd_1d.py in the browser; the spiral and digit labs draw samples
 * saved by cd_2d.py and cd_digits.py. */

const fmt = (v, d = 3) => num(v, d);
const DRAWN = 2; // the histogram shows samples between −2 and 2

/* ------------------------------------------------------------ sections 4–6: students on the two bumps */

const methods = [['Euler', 'CD, Euler teacher'], ['Heun', 'CD, Heun teacher'], ['exact', 'CD, exact teacher'], ['CT', 'CT, no teacher']];
const grids = [6, 18, 60];
const stepChoices = [1, 2, 4];

/** The one-step map: output against the start's quantile, student (amber) and exact (white dashed). */
function MapPanel({ E, out, exact, u }) {
  /* The value range grows with the student's outputs, so that no part of the map is cut off. */
  const hi = Math.max(1.6, Math.ceil(Math.max(...out.map(Math.abs)) * 5) / 5 + 0.1), lo = -hi;
  const left = 30, right = E - 8, top = 24, bottom = 122;
  const px = v => left + v * (right - left), py = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bottom - top);
  const every = 20;
  const pick = rows => rows.filter((_, i) => i % every === 0 || i === rows.length - 1);
  return <g>
    <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom]]} />
    {(hi > 2.2 ? [-2, 0, 2] : [-1, 0, 1]).map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
    {[0, 0.5, 1].map(v => <T key={v} x={px(v)} y={bottom + 13} c={ink.muted}>{num(v)}</T>)}
    <L plain c={ink.exact} sw={1.5} dash="5 4" p={pick(exact.map((v, i) => [px(u[i]), py(v)]))} />
    <L plain c={ink.param} sw={2} p={pick(out.map((v, i) => [px(u[i]), py(v)]))} />
    <T x={(left + right) / 2} y={bottom + 27} c={ink.muted}>share of the noise below the start</T>
    <T x={left} y={12} a="start" c={ink.param}>one-step map; white: exact</T>
  </g>;
}

/** A histogram of samples against the data density. */
function Spread({ E, values, y0 = 0, height = 112 }) {
  const left = 6, right = E - 6, base = y0 + height - 18, top = y0 + 8, lo = -DRAWN, hi = DRAWN, bin = 0.08;
  const px = x => left + (x - lo) / (hi - lo) * (right - left);
  const bars = histogram(values, lo, hi, bin);
  const grid = Array.from({ length: 201 }, (_, i) => lo + (hi - lo) * i / 200);
  const peak = 2.4, py = d => base - Math.min(1, d / peak) * (base - top);
  return <g>
    {bars.map(([x, d]) => (d > 0 ? <R key={x} x={px(x)} y={py(d)} w={px(x + bin) - px(x)} h={base - py(d)} c={ink.computed} fill={ink.computed} o={0.45} r={0} sw={0.6} /> : null))}
    <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
    {[-1, 0, 1].map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
    <L plain c={ink.input} sw={1.6} p={grid.map(x => [px(x), py(dataDensity(x))])} />
  </g>;
}

export function CdLab() {
  const { data, error } = useSaved('cd-1d-students.json');
  const [method, setMethod] = useState('Euler');
  const [N, setN] = useState(18);
  const [steps, setSteps] = useState(1);
  const saved = data && data.students[`${method}-${N}`];
  const f = useMemo(() => (saved ? student(saved, data.n_freq) : null), [saved, data]);
  const one = useMemo(() => (f ? evenStarts().x.map(v => f(v, 80)) : null), [f]);
  const err = useMemo(() => (f ? oneStepError(f) : null), [f]);
  const taus = saved ? (steps === 1 ? [] : steps === 2 ? saved.taus2 : saved.taus4) : [];
  const samples = useMemo(() => (f ? multistep(f, taus) : null), [f, taus]);
  if (!f) return <Waiting error={error} what="trained students" />;
  const outside = samples.filter(v => Math.abs(v) > DRAWN).length;
  const w1 = wasserstein(samples), name = methods.find(m => m[0] === method)[1];
  const { u, exact } = evenStarts();
  return <FlowLab id="cm-cd" label="How close does each student get to the exact map, and how many steps does it need?">
    <Canvas label={`Upper panel: the one-step map of the student trained by ${name} on a grid of ${N} noise levels, in amber, against the exact consistency function at σ = 80, white and dashed. Across the page, the share of the starting noise below the start; up the page, the output. The exact map climbs through the left bump, jumps at 35%, and climbs through the right bump. Lower panel: ${COUNT.toLocaleString('en-GB')} samples from ${steps} step${steps > 1 ? 's' : ''} of the student as a violet histogram against the data density in cyan.`}
      height={284} max={340}>
      {E => <g><MapPanel E={E} out={one} exact={exact} u={u} /><T x={6} y={170} a="start" c={ink.computed}>samples; cyan: data</T><Spread E={E} y0={172} values={samples} /></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Training" options={methods} value={method} onChange={setMethod} />
      <FlowChoice label="Grid of noise levels N" options={grids.map(k => [k, String(k)])} value={N} onChange={setN} />
      <FlowChoice label="Sampling steps" options={stepChoices.map(k => [k, String(k)])} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>One step from σ = 80 lands on average <strong>{fmt(err, 3)}</strong> from the exact end point. With <strong>{steps}</strong> step{steps > 1 ? 's' : ''}{taus.length ? <> (re-noised to σ = {taus.map(t => String(Number(t.toPrecision(2)))).join(', then ')})</> : ''}, the samples are W<sub>1</sub> = <strong>{fmt(w1, 3)}</strong> from the data; the exact consistency function, in one step from the same starts, is 0.002 away.{outside ? <> <strong>{outside}</strong> of the 4,000 samples lie outside the drawn range, −2 to 2.</> : ''} The lab draws its own random numbers for re-noising, so its two- and four-step distances differ a little from the program’s.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the spiral */

const spiralRuns = [['ddim', 'teacher, DDIM'], ['cd', 'CD student'], ['ct', 'CT student']];

export function SpiralLab() {
  const { data, error } = useSaved('cd-2d-samples.json');
  const [run, setRun] = useState('cd');
  const [steps, setSteps] = useState(1);
  const key = `${run}-${steps}`;
  const pts = data ? data[key] : null;
  const dist = useMemo(() => (pts ? nearestMean(pts, data.data) : null), [pts, data]);
  if (!data) return <Waiting error={error} what="saved spiral samples" />;
  const name = spiralRuns.find(r => r[0] === run)[1];
  return <FlowLab id="cm-spiral" label="What do the teacher and its students draw with one, two and four network calls?">
    <Canvas label={`600 samples from the ${name} with ${steps} network call${steps > 1 ? 's' : ''}, violet, over 600 held-out spiral points, cyan. Mean distance from a sample to the nearest of those points: ${fmt(dist, 3)}.`}
      height={E => Math.min(E, 300) + 8} max={320}>
      {E => { const size = Math.min(E, 300) - 4, x0 = (E - size) / 2, reach = 1.6;
        const px = v => x0 + (v + reach) / (2 * reach) * size, py = v => 4 + (reach - v) / (2 * reach) * size;
        const inside = ([a, b]) => Math.abs(a) <= reach && Math.abs(b) <= reach;
        return <g>
          <R x={x0} y={4} w={size} h={size} c={ink.axis} />
          {data.data.filter(inside).map(([a, b], i) => <Dot key={`d${i}`} x={px(a)} y={py(b)} r={1.3} c={ink.input} o={0.5} />)}
          {pts.filter(inside).map(([a, b], i) => <Dot key={`s${i}`} x={px(a)} y={py(b)} r={1.6} c={ink.computed} o={0.85} />)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampler" options={spiralRuns} value={run} onChange={setRun} />
      <FlowChoice label="Network calls" options={stepChoices.map(k => [k, String(k)])} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>Saved run of <code>cd_2d.py</code>. For the 600 points drawn, a sample lies on average <strong>{fmt(dist, 3)}</strong> from the nearest held-out spiral point; {pts.filter(([a, b]) => Math.abs(a) > 1.6 || Math.abs(b) > 1.6).length} of the 600 fall outside the square.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: digits */

const digitRuns = [['ddim', 'teacher, DDIM'], ['cd', 'CD student'], ['ct', 'CT student']];

export function DigitsLab() {
  const { data, error } = useSaved('cd-digits.json');
  const [run, setRun] = useState('cd');
  const [steps, setSteps] = useState(1);
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const { samples, labels, sure } = data[`${run}-${steps}`];
  const confident = sure.filter(p => p > 0.9).length, name = digitRuns.find(r => r[0] === run)[1];
  return <FlowLab id="cm-digits" label="What do the teacher and its students draw from the same starts?">
    <Canvas label={`The first 24 of 500 digits from the ${name} with ${steps} network call${steps > 1 ? 's' : ''}, each with the digit a classifier assigns to it below; bright labels mark samples the classifier is more than 90% sure about. Labels in order: ${labels.join(', ')}.`}
      height={E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4); return Math.ceil(24 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={ink.computed} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampler" options={digitRuns} value={run} onChange={setRun} />
      <FlowChoice label="Network calls" options={stepChoices.map(k => [k, String(k)])} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>Saved run of <code>cd_digits.py</code>; every sampler starts from the same 500 noise images. Of these 24 samples, the classifier is more than 90% sure about <strong>{confident}</strong>.</FlowReadout>
  </FlowLab>;
}

