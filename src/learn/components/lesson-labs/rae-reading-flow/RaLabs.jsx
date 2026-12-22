import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Pixels, R, T, Waiting, fixed, ink, num, useSaved } from './RaShared.jsx';
import { latents, runNames } from './RaFigures.jsx';
import { paperRuns, rightBit, shiftLevel, widthFloor } from '../../../data/rae-models.js';

/* Labs of the RAE lesson. The noise lab computes in the browser; the width lab sums eigenvalues saved by
 * width_floor.py; the neighbour and comparison labs read results of encoders.py and stage_two.py; the
 * paper lab plots values printed in the paper. */

const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

/* ------------------------------------------------------------ section 1: neighbours */

export function NeighbourLab() {
  const [k, setK] = useState(1);
  const { data, error } = useSaved('encoders.json');
  if (!data) return <Waiting error={error} what="saved digits" />;
  const p = data.pictures, spaces = [['pixels', 'pixels, 64 numbers', ink.neutral], ...Object.entries(latents).map(([id, v]) => [id, v.name, v.c])];
  const same = id => p.label[id][k].filter(v => v === p.digit[k]).length;
  return <FlowLab id="ra-neighbours" label="Which training digits lie nearest?">
    <Canvas label={`Test digit ${k + 1}, a ${p.digit[k]}, and its four nearest training digits in four spaces. ${spaces.map(([id, name]) => `${name}: ${p.label[id][k].join(', ')}`).join('. ')}.`} height={4 * 47 + 2} max={320}>
      {E => { const cell = 3.7, w = 8 * cell, step = (E - w - 26) / 4, x0 = 4;
        return <g>
          <T x={x0} y={11} a="start" c={ink.input}>test</T>
          <Pixels x={x0} y={16} values={p.image[k].map(v => v / 16)} cell={cell} c={ink.input} />
          {spaces.map(([id, name, c], i) => <g key={id}>
            <T x={x0 + w + 14} y={11 + i * 47} a="start" c={c}>{name}</T>
            {p.near[id][k].map((v, j) => <g key={j}>
              <Pixels x={x0 + w + 14 + j * step} y={16 + i * 47} values={v.map(a => a / 16)} cell={cell} c={p.label[id][k][j] === p.digit[k] ? c : ink.bad} />
              {p.label[id][k][j] !== p.digit[k] && <T x={x0 + w + 16 + w + j * step} y={16 + i * 47 + 19} a="start" c={ink.bad}>{p.label[id][k][j]}</T>}
            </g>)}
          </g>)}
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Test digit" value={k} min={0} max={p.image.length - 1} step={1} onChange={setK} format={v => `${v + 1} of ${p.image.length}`} /></FlowControls>
    <FlowReadout>This test image shows a <strong>{p.digit[k]}</strong>. Of its four nearest training images, the same digit appears {spaces.map(([id, name], i) => <span key={id}>{i ? (i === 3 ? ' and ' : ', ') : ''}<strong>{same(id)}</strong> time{same(id) === 1 ? '' : 's'} in {name.split(',')[0]}</span>)}. A red frame with a number marks a different digit.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: noise and size */

const sizes = [[16, '16'], [64, '64'], [256, '256'], [1024, '1,024']];

export function NoiseLab() {
  const [t, setT] = useState(0.8);
  const [m, setM] = useState(256);
  const [on, setOn] = useState(false);
  const alpha = Math.sqrt(m / 16), u = on ? shiftLevel(t, alpha) : t, base = rightBit(t, 16), here = rightBit(u, m);
  const grid = Array.from({ length: 100 }, (_, i) => i / 100).concat(0.995);
  return <FlowLab id="ra-noise" label="How much noise hides one bit?">
    <Canvas label={`Chance of reading the bit against the noise level. With 16 numbers at t = ${num(t, 2)}: ${num(base, 3)}. With ${m} numbers at level ${num(u, 3)}: ${num(here, 3)}.`} height={188} max={360}>
      {E => { const left = 28, right = E - 8, top = 26, bottom = 150, px = v => left + v * (right - left), py = v => bottom - (v - 0.5) * 2 * (bottom - top);
        return <g>
          {[0.5, 0.75, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 3} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          {[0, 0.25, 0.5, 0.75, 1].map(v => <T key={v} x={px(v)} y={bottom + 14} a={v === 1 ? 'end' : 'middle'} c={ink.muted}>{num(v)}</T>)}
          <T x={(left + right) / 2} y={bottom + 30}>noise level</T><T x={2} y={11} a="start">chance of reading the bit</T>
          <L plain c={ink.input} sw={2} dash="6 4" p={grid.map(v => [px(v), py(rightBit(v, 16))])} />
          <L plain c={ink.computed} sw={2} p={grid.map(v => [px(v), py(rightBit(v, m))])} />
          {u !== t && <L c={ink.linear} p={[[px(t), py(rightBit(t, m)) + 0], [px(u) - 5, py(rightBit(t, m))]]} />}
          <Mark x={px(t)} y={py(base)} c={ink.input} shape="square" size={5} hollow />
          <Mark x={px(u)} y={py(here)} c={ink.computed} shape="circle" size={3.6} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: '16 numbers', line: true, dash: '6 4', c: ink.input }, { name: `${m.toLocaleString('en-US')} numbers`, line: true, c: ink.computed }]} />
    <FlowControls>
      <FlowSlider name="Noise level t" value={t} min={0.05} max={0.95} step={0.01} onChange={setT} format={v => num(v, 2)} />
      <FlowChoice label="Numbers in the larger latent" options={sizes} value={m} onChange={setM} />
      <FlowChoice label="Shift the larger latent’s level" options={[[false, 'No'], [true, 'Yes']]} value={on} onChange={setOn} />
    </FlowControls>
    <FlowReadout>With 16 numbers at level <strong>{num(t, 2)}</strong> the bit is read correctly with chance <strong>{fixed(base, 3)}</strong>; with <strong>{m.toLocaleString('en-US')}</strong> numbers at level <strong>{num(u, 3)}</strong>, with chance <strong>{fixed(here, 3)}</strong>.{on ? ` The shift uses α = ${num(alpha, 1)}.` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: width */

export function WidthLab() {
  const [latent, setLatent] = useState('features');
  const [target, setTarget] = useState('velocity');
  const [share, setShare] = useState(0.5);
  const { data, error } = useSaved('width-floor.json');
  if (!data) return <Waiting error={error} what="saved spreads" />;
  const clean = data.spectra[latent], n = clean.length, values = clean.map(v => v + (target === 'velocity' ? 1 : 0));
  const d = Math.max(1, Math.round(share * n)), floor = widthFloor(values, d), top = Math.max(...values);
  const high = [1, 2, 5, 10, 20, 50].find(v => v >= top) ?? 100;
  return <FlowLab id="ra-width" label="What can a narrow last layer not reach?">
    <Canvas label={`The spread of the ${target === 'velocity' ? 'velocity target' : 'clean tokens'} of the ${latent} latent along ${n} directions, from ${num(values[0], 2)} down to ${num(values[n - 1], 3)}. A width of ${d} reaches the first ${d}; the rest is ${num(floor, 3)} per number.`} height={172} max={360}>
      {E => { const left = 28, right = E - 8, ground = 138, w = (right - left) / n, h = v => v / high * 108;
        return <g>
          {[0, high / 2, high].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, ground - h(v)], [right, ground - h(v)]]} /><T x={left - 4} y={ground - h(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T></g>)}
          {values.map((v, i) => <R key={i} x={left + i * w + w * 0.1} y={ground - h(v)} w={w * 0.8} h={h(v)} r={0} sw={0} c="none" fill={i < d ? ink.computed : ink.bad} />)}
          <L plain c={ink.probe} dash="4 3" p={[[left + d * w, 24], [left + d * w, ground + 3]]} />
          <T x={left} y={ground + 14} a="start" c={ink.muted}>1</T><T x={right} y={ground + 14} a="end" c={ink.muted}>{n}</T>
          <T x={(left + right) / 2} y={ground + 27}>directions, largest first</T><T x={2} y={11} a="start">spread (variance) per direction</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'reached', shape: 'square', c: ink.computed }, { name: 'out of reach', shape: 'square', c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="Width of the last layer" value={share} min={0} max={1} step={1 / 32} onChange={setShare} format={() => `${d} of ${n}`} />
      <FlowChoice label="Latent" options={[['narrow', 'Narrow'], ['wide', 'Wide'], ['features', 'Features']]} value={latent} onChange={setLatent} />
      <FlowChoice label="The last layer predicts" options={[['velocity', 'Velocity'], ['clean', 'Clean tokens']]} value={target} onChange={setTarget} />
    </FlowControls>
    <FlowReadout>A last layer of width <strong>{d}</strong> cannot bring the mean squared error per number below <strong>{fixed(floor, 3)}</strong> for {target === 'velocity' ? 'the velocity' : 'the clean tokens'}. This is a floor: training can end well above it.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ rows of dots on one axis */

function DotRows({ label, rows, max, axis }) {
  const step = 31, h = rows.length * step + 34;
  return <Canvas label={label} height={h} max={360}>
    {E => { const left = 8, right = E - 10, px = v => left + v / max * (right - left), ticks = [0, max / 2, max];
      return <g>
        {ticks.map(v => <g key={v}><T x={px(v)} y={h - 17} a={v === 0 ? 'start' : v === max ? 'end' : 'middle'} c={ink.muted}>{num(v, 2)}</T></g>)}
        <T x={(left + right) / 2} y={h - 3}>{axis}</T>
        {rows.map((r, i) => { const y = i * step + 24;
          return <g key={r.name}>
            <T x={left} y={y - 11} a="start" c={r.c}>{r.name}</T>
            <L plain c="#3a3631" sw={1.2} p={[[left, y], [right, y]]} />
            {ticks.map(v => <L key={v} plain c={ink.axis} sw={1} p={[[px(v), y - 2.5], [px(v), y + 2.5]]} />)}
            {r.values.map(({ v, hollow }, j) => <Mark key={j} x={px(v)} y={y} c={r.c} shape={r.shape} size={3.4} hollow={hollow} />)}
          </g>; })}
      </g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 8: the comparison */

const questions = {
  latent: { name: 'Which latent', runs: ['narrow-w64-s1', 'wide-w64-s4', 'features-w64-s4'] },
  shift: { name: 'Shift', runs: ['wide-w64-s1', 'wide-w64-s4', 'features-w64-s1', 'features-w64-s4'] },
  width: { name: 'Width and head', runs: ['features-w32-s4', 'features-w64-s4', 'features-w32-s4-head', 'features-w64-s4-head', 'features-w32-s4-clean'] },
};
const shiftNames = { 'wide-w64-s4': 'wide, shift 4', 'features-w64-s4': 'features, shift 4' };
const measures = {
  reader: { name: 'Reader', axis: 'reader Fréchet, lower is better', digits: 2, say: 'reader Fréchet distance' },
  pixel: { name: 'Pixels', axis: 'pixel Fréchet, lower is better', digits: 3, say: 'pixel Fréchet distance' },
  right: { name: 'Wrong digit', axis: 'share of wrong digits', digits: 3, say: 'share of wrong digits' },
};
const ceilTo = v => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 3, 4, 5, 6, 8, 10].map(k => k * e).find(k => k >= v * 0.9999); };

export function CompareLab() {
  const [question, setQuestion] = useState('latent');
  const [measure, setMeasure] = useState('reader');
  const { data, error } = useSaved('stage-two.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const q = questions[question], s = measures[measure];
  const get = r => data.runs[r][measure].map(v => (measure === 'right' ? 1 - v : v));
  const rows = q.runs.map(r => { const id = r.split('-')[0]; return { id: r, name: (question === 'shift' && shiftNames[r]) || (r === 'features-w64-s4' && question === 'width' ? 'features, width 64' : runNames[r]), c: latents[id].c, shape: latents[id].shape, values: get(r).map(v => ({ v })) }; });
  const max = ceilTo(Math.max(...Object.values(questions).flatMap(a => a.runs).filter(r => q.runs.includes(r)).flatMap(get)));
  const averages = rows.map(r => mean(r.values.map(a => a.v))), best = averages.indexOf(Math.min(...averages));
  const worstOfBest = Math.max(...rows[best].values.map(a => a.v)), overlap = rows.filter((r, i) => i !== best && Math.min(...r.values.map(a => a.v)) <= worstOfBest);
  return <FlowLab id="ra-compare" label="Which change shows up in the samples?">
    <DotRows label={`${s.say} of three training seeds each. ${rows.map(r => `${r.name}: ${r.values.map(a => num(a.v, s.digits)).join(', ')}`).join('. ')}.`} rows={rows} max={max} axis={s.axis} />
    <FlowControls>
      <FlowChoice label="Compare" options={Object.entries(questions).map(([k, v]) => [k, v.name])} value={question} onChange={setQuestion} />
      <FlowChoice label="Measure" options={Object.entries(measures).map(([k, v]) => [k, v.name])} value={measure} onChange={setMeasure} />
    </FlowControls>
    <FlowReadout>Lowest mean: <strong>{rows[best].name}</strong>, <strong>{fixed(averages[best], s.digits)}</strong>. {overlap.length ? <>Its three seeds overlap with those of {overlap.map(r => r.name).join('; ')}.</> : <>Its three seeds are all below every seed of the others shown.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: the paper's table */

const kinds = { vae: { name: 'plain VAE latent', c: ink.backward, shape: 'square' }, aligned: { name: 'VAE latent, helped by a pretrained encoder', c: ink.linear, shape: 'diamond' }, rae: { name: 'RAE latent', c: ink.computed, shape: 'circle' } };

export function PaperLab() {
  const [guided, setGuided] = useState(false);
  const rows = paperRuns.map(r => ({ name: `${r.name}, ${r.points[r.points.length - 1][0]} epochs`, c: kinds[r.latent].c, shape: kinds[r.latent].shape,
    values: guided ? [{ v: r.guided }] : r.points.map(([epochs, v]) => ({ v, hollow: epochs <= 80 })) }));
  return <FlowLab id="ra-paper" label="What does guidance do to the gap?">
    <DotRows label={`FID on ImageNet at 256 by 256, ${guided ? 'with' : 'without'} guidance, as printed in the paper. ${paperRuns.map(r => `${r.name}: ${guided ? r.guided : r.points.map(([e, v]) => `${v} after ${e} epochs`).join(', ')}`).join('. ')}.`} rows={rows} max={guided ? 3 : 10} axis={`FID ${guided ? 'with' : 'without'} guidance`} />
    <Key items={[...Object.values(kinds).map(k => ({ name: k.name, shape: k.shape, c: k.c })), ...(guided ? [] : [{ name: 'hollow: at most 80 epochs', shape: 'circle', c: ink.neutral, hollow: true }])]} />
    <FlowControls><FlowChoice label="Guidance" options={[[false, 'Without'], [true, 'With']]} value={guided} onChange={setGuided} /></FlowControls>
    <FlowReadout>{guided ? <>With each method’s own guidance, the plain VAE rows stand at <strong>2.27</strong> and <strong>2.06</strong>, and the other six between <strong>1.13</strong> and <strong>1.41</strong>.</> : <>Without guidance, the plain VAE rows stand at <strong>9.62</strong> and <strong>8.61</strong> after 1,400 epochs; the wide-head RAE stands at <strong>1.51</strong> after 800.</>} Note that the axis changes from 10 to 3.</FlowReadout>
  </FlowLab>;
}
