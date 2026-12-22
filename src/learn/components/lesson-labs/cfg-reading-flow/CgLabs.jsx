import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Clip, Dot, Key, L, Mark, Pick, Pixels, R, T, Waiting, classHue, ink, num, useSaved } from './CgShared.jsx';
import { CLASS_NAMES, CENTRES, SD, drawData, guidedSample, height, judge, mean, starts, tiltedHeight } from '../../../data/cfg-models.js';

/* Labs of the classifier-free guidance lesson. Every lab keeps its own state. The plane
 * labs compute everything live from the three labelled blobs of mixture_2d.py with the
 * exact noise predictions; the digit lab reads samples saved by cfg_digits.py. */

const pct = v => `${(100 * v).toFixed(1)}%`;
const classChoices = CLASS_NAMES.map((name, i) => [i, name]);

/** The exact classifier's boundaries: three rays from the origin, halfway between the centres,
 *  each ending where it leaves the square [-reach, reach]². */
export function boundaryRays(reach) {
  return [30, 150, 270].map(deg => {
    const dx = Math.cos(deg * Math.PI / 180), dy = Math.sin(deg * Math.PI / 180), k = reach / Math.max(Math.abs(dx), Math.abs(dy));
    return [dx * k, dy * k];
  });
}

/** A square frame of the plane with axes ticks, the class boundaries and the class centres. */
export function PlaneFrame({ x0, y0, size, reach, step = 1, children }) {
  const px = v => x0 + (v + reach) / (2 * reach) * size, py = v => y0 + (reach - v) / (2 * reach) * size;
  const ticks = [];
  for (let v = -Math.floor(reach / step) * step; v <= reach + 1e-9; v += step) ticks.push(Number(v.toFixed(6)));
  return <g>
    <L plain close c={ink.axis} sw={1} p={[[x0, y0], [x0 + size, y0], [x0 + size, y0 + size], [x0, y0 + size]]} />
    {ticks.filter(v => Math.abs(v) < reach - 1e-9).map(v => <g key={v}>
      <T x={px(v)} y={y0 + size + 14} c={ink.muted}>{num(v)}</T>
      <T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>
    </g>)}
    <Clip x={x0} y={y0} w={size} h={size}>
      {boundaryRays(reach).map(([a, b], i) => <L key={i} plain c={ink.line} sw={1.2} dash="5 4" p={[[px(0), py(0)], [px(a), py(b)]]} />)}
      {children(px, py)}
    </Clip>
  </g>;
}

/* ------------------------------------------------------------ section 5: what guidance does to samples */

const PLANE_REACH = 3.5;

export function PlaneLab() {
  const [c, setC] = useState(0);
  const [s, setS] = useState(1);
  const points = useMemo(() => starts(600, 21), []);
  const data = useMemo(() => drawData(450, 3), []);
  const samples = useMemo(() => guidedSample(points, c, s, 50, 0), [points, c, s]);
  const verdict = judge(samples, c);
  const outside = samples.filter(([x, y]) => Math.abs(x) > PLANE_REACH || Math.abs(y) > PLANE_REACH).length;
  return <FlowLab id="cg-plane" label="What does the guidance scale do to the samples of one class?">
    <Canvas label={`The plane from −3.5 to 3.5 on both axes. Faint dots: 450 data points, blue for the top class, magenta for the left class and coral for the right class; dashed rays: the boundaries of the exact classifier. Bright ${CLASS_NAMES[c]}-class dots: 600 samples asked for the ${CLASS_NAMES[c]} class with guidance scale s = ${num(s, 1)}, deterministic sampler with 50 steps. Their centre is ${num(verdict.offset, 2)} from the class centre and their spread is ${num(verdict.spread, 2)}.`}
      height={E => Math.min(E - 24, 280) + 24} max={340}>
      {E => { const size = Math.min(E - 24, 280), x0 = 22 + (E - 24 - size) / 2, y0 = 4;
        return <PlaneFrame x0={x0} y0={y0} size={size} reach={PLANE_REACH}>
          {(px, py) => <g>
            {data.map(([x, y, k], i) => <Dot key={`d${i}`} x={px(x)} y={py(y)} r={1.1} c={classHue[k]} o={0.32} />)}
            {samples.map(([x, y], i) => <Dot key={`s${i}`} x={px(x)} y={py(y)} r={1.5} c={classHue[c]} o={0.95} />)}
            {CENTRES.map(([x, y], k) => <Mark key={`m${k}`} x={px(x)} y={py(y)} shape="cross" c={k === c ? ink.text : ink.muted} size={3.4} />)}
            <Mark x={px(verdict.centre[0])} y={py(verdict.centre[1])} shape="diamond" c={ink.param} size={3.6} />
          </g>}
        </PlaneFrame>; }}
    </Canvas>
    <Key items={[
      { name: 'data, three classes (faint)', shape: 'circle', c: classHue[0] },
      { name: `samples asked for ${CLASS_NAMES[c]}`, shape: 'circle', c: classHue[c] },
      { name: 'class centres', shape: 'cross', c: ink.text },
      { name: 'centre of the samples', shape: 'diamond', c: ink.param },
      { name: 'classifier boundary', line: true, c: ink.line, dash: '5 4' },
    ]} />
    <FlowControls>
      <FlowSlider name="Guidance scale s" value={s} min={0} max={6} step={0.5} onChange={setS} format={v => num(v, 1)} />
      <FlowChoice label="Class asked for" options={classChoices} value={c} onChange={setC} />
    </FlowControls>
    <FlowReadout>With s = <strong>{num(s, 1)}</strong>, the exact classifier puts <strong>{pct(verdict.inClass)}</strong> of the 600 samples in the {CLASS_NAMES[c]} class and is on average <strong>{pct(verdict.confidence)}</strong> sure of that class (for the class’s own data: 90.0% and 85.5%). The samples spread <strong>{verdict.spread.toFixed(3)}</strong> around their centre (the data of one class: 0.779), and their centre lies <strong>{verdict.offset.toFixed(3)}</strong> from the class centre{outside ? `; ${outside} samples lie outside the frame` : ''}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: guidance is not the tilted distribution */

const LO = -1.5, HI = 4.4, BIN = 0.1;

function histogram(values) {
  const n = Math.round((HI - LO) / BIN), counts = new Array(n).fill(0);
  values.forEach(v => { const i = Math.floor((v - LO) / BIN); if (i >= 0 && i < n) counts[i] += 1; });
  return counts.map((k, i) => [LO + i * BIN, k / values.length / BIN]);
}
const gaussian = (x, m, sd) => Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

export function TiltLab() {
  const [s, setS] = useState(3);
  const [eta, setEta] = useState(0);
  const points = useMemo(() => starts(1500, 33), []);
  const heights = useMemo(() => guidedSample(points, 0, s, 1000, eta, 34).map(p => height(p, 0)), [points, s, eta]);
  const tilt = useMemo(() => tiltedHeight(0, s, LO, HI, Math.round((HI - LO) / BIN)), [s]);
  const tiltMean = tilt.reduce((sum, [h, d]) => sum + h * d * BIN, 0);
  const sampleMean = mean(heights), sampleSd = Math.sqrt(mean(heights.map(h => (h - sampleMean) ** 2)));
  const tiltSd = Math.sqrt(tilt.reduce((sum, [h, d]) => sum + (h - tiltMean) ** 2 * d * BIN, 0));
  const colour = eta ? ink.computed : ink.param;
  return <FlowLab id="cg-tilt" label="Does guidance sample the tilted distribution p(x) p(c | x) to the power s?">
    <Canvas label={`Height y of samples of the top class, from −1.5 to 4.4 across. ${eta ? 'Violet' : 'Amber'} bars: 1,500 samples with guidance scale s = ${num(s, 1)} and the ${eta ? 'DDPM sampler (fresh noise, η = 1)' : 'deterministic sampler (η = 0)'}, 1,000 steps; mean ${num(sampleMean, 2)}. White dashed curve: the tilted distribution p(x) p(top | x) to the power s, mean ${num(tiltMean, 2)}. Cyan curve: the top class's own data.`}
      height={160} max={340}>
      {E => { const left = 10, right = E - 8, base = 124, high = 104, peak = 1.8;
        const px = v => left + (v - LO) / (HI - LO) * (right - left), hy = d => base - Math.min(1, d / peak) * high;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
          {[-1, 0, 1, 2, 3, 4].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), base], [px(v), base + 3]]} /><T x={px(v)} y={base + 15} c={ink.muted}>{num(v)}</T></g>)}
          {histogram(heights).map(([x, d]) => (d > 0 ? <R key={x} x={px(x)} y={hy(d)} w={px(x + BIN) - px(x)} h={base - hy(d)} c={colour} fill={colour} o={0.45} r={0} sw={0.6} /> : null))}
          <L plain c={ink.input} sw={1.5} p={Array.from({ length: 119 }, (_, i) => { const x = LO + (HI - LO) * i / 118; return [px(x), hy(gaussian(x, 1, SD))]; })} />
          <L plain c={ink.exact} sw={1.8} dash="5 4" p={tilt.map(([h, d]) => [px(h), hy(d)])} />
          <L plain c={ink.exact} sw={1} dash="2 3" p={[[px(tiltMean), base], [px(tiltMean), base - high - 4]]} />
          <L plain c={ink.text} sw={1.6} p={[[px(sampleMean), base], [px(sampleMean), base - high - 4]]} />
          <T x={right} y={base + 30} a="end" c={ink.muted}>height y</T>
        </g>; }}
    </Canvas>
    <Key items={[
      { name: `samples, ${eta ? 'DDPM (η = 1)' : 'DDIM (η = 0)'}`, line: true, c: colour },
      { name: 'tilted p(x) p(top | x)ˢ', line: true, c: ink.exact, dash: '5 4' },
      { name: 'top-class data', line: true, c: ink.input },
      { name: 'means: samples solid white, tilted dotted', line: true, c: ink.text, dash: '2 3' },
    ]} />
    <FlowControls>
      <FlowSlider name="Guidance scale s" value={s} min={1} max={6} step={0.5} onChange={setS} format={v => num(v, 1)} />
      <FlowChoice label="Sampler (1,000 steps)" options={[[0, 'DDIM, η = 0'], [1, 'DDPM, η = 1']]} value={eta} onChange={setEta} />
    </FlowControls>
    <FlowReadout>With s = <strong>{num(s, 1)}</strong> the samples’ height has mean <strong>{sampleMean.toFixed(3)}</strong> and standard deviation <strong>{sampleSd.toFixed(3)}</strong>; the tilted distribution has mean <strong>{tiltMean.toFixed(3)}</strong> and standard deviation <strong>{tiltSd.toFixed(3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: digits */

const digitRuns = [['0', 's = 0'], ['1', 's = 1'], ['2', 's = 2'], ['3', 's = 3'], ['8', 's = 8'], ['8-clip', 's = 8, clipped'], ['8-dynamic', 's = 8, dynamic']];

export function DigitsLab() {
  const { data, error } = useSaved('cfg-digits.json');
  const [run, setRun] = useState('1');
  const [digit, setDigit] = useState(3);
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const all = data[run], pick = Array.from({ length: 12 }, (_, i) => digit * 12 + i);
  const samples = pick.map(i => all.samples[i]), labels = pick.map(i => all.labels[i]), sure = pick.map(i => all.sure[i]);
  const agree = labels.filter(l => l === digit).length, confident = sure.filter(p => p > 0.9).length;
  const outside = mean(pick.map(i => all.outside[i]));
  const colour = run === '0' ? ink.exact : run === '1' ? ink.computed : ink.param;
  const name = digitRuns.find(r => r[0] === run)[1];
  return <FlowLab id="cg-digits" label="What does guidance do to the digits?">
    <Canvas label={`Twelve samples asked for the digit ${digit} with ${name}${run === '0' ? ' (the label is ignored at s = 0)' : ''}, each with the digit a classifier assigns to it below; bright labels mark samples it is more than 90% sure about. Labels in order: ${labels.join(', ')}. Pixels outside the range from −1 to 1 are drawn as black or white.`}
      height={E => { const cols = E >= 300 ? 6 : 4, cell = Math.min(6, (E - 4) / cols / 9.6); return Math.ceil(12 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 6 : 4, cell = Math.min(6, (E - 4) / cols / 9.6), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={colour} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Guidance" options={digitRuns} value={run} onChange={setRun} />
      <Pick label="Digit asked for" value={String(digit)} options={Array.from({ length: 10 }, (_, k) => [String(k), `digit ${k}`])} onChange={v => setDigit(Number(v))} />
    </FlowControls>
    <FlowReadout>Saved run of <code>cfg_digits.py</code>, the same 12 starting noises for every setting. The classifier names the asked digit for <strong>{agree}</strong> of these 12 and is more than 90% sure about <strong>{confident}</strong>; before drawing, <strong>{pct(outside)}</strong> of their pixels lay beyond ±1.1.</FlowReadout>
  </FlowLab>;
}

