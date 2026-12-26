import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, Tc } from './NspShared.jsx';
import { averaged, errorHistogram, FS, fromAbove, resample, seen, slowSine, spike, troughToPeak } from '../../../data/neuro-sampling-model.js';
import { f2, f3 } from './NspFigures.jsx';

/* Labs of the lesson Sampling, Aliasing and Quantization in Neural Recordings. Each runs the
 * arithmetic of the programs (neuro-sampling-model.js); check_labs.mjs compares the model with
 * the programs' saved results. */

const khz = v => (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1);

/* ---------------------------------------------------------------- A: folding */

export function FoldLab() {
  const [tone, setTone] = useState(31000);
  const [rate, setRate] = useState(30000);
  const fa = seen(tone, rate), back = fromAbove(tone, rate), phase = 0.6;
  return <FlowLab id="nsp-fold-lab" label="A tone and its samples: which slower tone passes through the same samples?">
    <Canvas fit label={`A tone at ${khz(tone)} kHz sampled ${khz(rate)} thousand times a second, over twelve sample intervals. The samples lie on the tone and also on a tone at ${khz(fa)} kHz${back ? ' running backwards' : ''}.`} height={150} max={320}>
      {E => {
        const left = 6, right = E - 6, span = 12 / rate, x = t => left + (right - left) * t / span, top = 8, h = 70, y = v => top + h / 2 - h / 2 * v;
        const out = [];
        out.push(<L key="z" plain c={ink.axis} sw={1} p={[[left, y(0)], [right, y(0)]]} />);
        const cycles = tone * span, n = Math.max(400, Math.min(6000, Math.round(cycles * 24)));
        out.push(<L key="tone" plain c={ink.shared} sw={cycles > 40 ? 0.6 : 1.5} so={cycles > 40 ? 0.35 : undefined} p={Array.from({ length: n + 1 }, (_, k) => { const t = span * k / n; return [x(t), y(Math.sin(2 * Math.PI * tone * t + phase))]; })} />);
        const s = back ? -1 : 1;
        out.push(<L key="alias" plain c={ink.warn} sw={1.8} dash="5 3" p={Array.from({ length: 401 }, (_, k) => { const t = span * k / 400; return [x(t), y(Math.sin(s * 2 * Math.PI * fa * t + phase))]; })} />);
        for (let l = 0; l <= 12; l += 1) out.push(<Mark key={`s${l}`} x={x(l / rate)} y={y(Math.sin(2 * Math.PI * tone * l / rate + phase))} c={ink.adapted} size={3} />);
        out.push(<T key="tl" x={right} y={top + h + 14} a="end" c={ink.muted}>{`12 sample intervals = ${(12 / rate * 1000).toFixed(2)} ms`}</T>);
        const sy = top + h + 34, X = f => left + (right - left) * f / 60000;
        out.push(<L key="sx" plain c={ink.axis} sw={1.2} p={[[left, sy], [right, sy]]} />);
        for (let m = rate / 2; m <= 60000; m += rate / 2) out.push(<L key={`m${m}`} plain c={ink.axis} sw={1} dash="2 2" p={[[X(m), sy - 7], [X(m), sy + 3]]} />);
        out.push(<Mark key="ft" x={X(tone)} y={sy} c={ink.shared} size={3.2} />);
        out.push(<Mark key="fa" x={X(fa)} y={sy} c={ink.warn} size={3.2} shape="square" />);
        [0, 20, 40, 60].forEach(k => out.push(<Tc key={`k${k}`} x={X(k * 1000)} y={sy + 14} c={ink.axis} lo={1} hi={E - 1}>{String(k)}</Tc>));
        out.push(<T key="sl" x={right} y={sy + 28} a="end" c={ink.muted}>kHz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the tone', c: ink.shared, line: true }, { name: 'its samples', c: ink.adapted, shape: 'circle' }, { name: 'the slowest tone through the same samples', c: ink.warn, line: true, dash: '5 3' }, { name: 'below: the tone and where it is seen, on 0 to 60 kHz; dashes at multiples of half the rate', c: ink.axis, line: true, dash: '2 2' }]} />
    <FlowControls>
      <FlowSlider name="Tone (kHz)" value={tone} min={0} max={60000} step={500} onChange={setTone} format={khz} />
      <FlowSlider name="Samples per second (thousands)" value={rate} min={5000} max={40000} step={500} onChange={setRate} format={khz} />
    </FlowControls>
    <FlowReadout>
      Half the rate is {khz(rate / 2)} kHz. The tone is seen at <strong>{khz(fa)} kHz</strong>{tone === fa ? (2 * fa === rate ? ': exactly at half the rate, it stays there.' : ': below half the rate, it keeps its place.') : back ? ', folded from above: in the samples it even runs backwards.' : ', folded from below.'}
      {tone * 2 === rate || (tone > 0 && fa === rate / 2) ? ' Exactly at half the rate the samples cannot even tell the size: they depend on where in the cycle they fall.' : ''}
      {2 * fa === rate ? ' Here the tone and the slowest tone through its samples are the same tone.' : ' Nothing in the twelve numbers tells which of the two tones made them.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- B: one spike */

const RATES = [[5000, '5'], [7500, '7.5'], [10000, '10'], [12000, '12'], [15000, '15'], [20000, '20'], [30000, '30']];
const CORNERS = [['q', 'a quarter of the rate'], ['f', '0.4 of the rate'], ['n', 'no filter']];
const CORNER = { q: 0.25, f: 0.4, n: null };
const RULE = { q: 4.3, f: 2.8 };

export function SpikeLab() {
  const [width, setWidth] = useState(0.35);
  const [rate, setRate] = useState(10000);
  const [corner, setCorner] = useState('q');
  const r = useMemo(() => spike(width, rate, CORNER[corner]), [width, rate, corner]);
  const ttp = useMemo(() => troughToPeak(width), [width]);
  const curve = useMemo(() => {
    const s = r.worst.s, k = r.k, i = s.indexOf(Math.min(...s)), lo = Math.max(i - 32, 0);
    const up = resample(s.slice(lo, lo + 64), 64 * k);
    return { start: r.worst.ph + lo * k, up };
  }, [r]);
  const centre = r.pad + 192, from = centre - Math.round(0.6e-3 * FS), to = centre + Math.round(1.2e-3 * FS);
  const need = corner === 'n' ? null : RULE[corner] / ttp;
  return <FlowLab id="nsp-spike-lab" label="One spike of the module's shape through the filter and the samples, and what interpolation recovers">
    <Canvas fit label={`A spike with trough-to-peak ${f2(ttp)} ms, filtered ${corner === 'n' ? 'by nothing' : `with the corner at ${CORNERS.find(c => c[0] === corner)[1]}`} and sampled ${rate / 1000} thousand times a second. ${corner === 'n' ? 'With no filter the trough is whole' : `The filter keeps ${f3(r.kept)} of the trough`}; the worst sampling phase shows ${f3(r.raw)} of the ${corner === 'n' ? 'unfiltered' : 'filtered'} trough; interpolation shows ${f3(r.interp)}.`} height={128} max={320}>
      {E => {
        const left = 6, right = E - 6, x = i => left + (right - left) * (i - from) / (to - from), top = 6, h = 96, y = v => top + h * (0.55 - v) / 1.6;
        const out = [];
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<L key="deep" plain c={ink.axis} sw={0.8} dash="1 3" p={[[left, y(-1)], [right, y(-1)]]} />);
        const line = (arr, key, c, sw, dash, offset = 0) => {
          const pts = [];
          for (let i = from; i <= to; i += 3) { const j = i - offset; if (j >= 0 && j < arr.length) pts.push([x(i), y(arr[j])]); }
          return <L key={key} plain c={c} sw={sw} dash={dash} p={pts} />;
        };
        out.push(line(r.y0, 'y0', ink.shared, 1.4, '4 3'));
        out.push(line(r.y, 'y', ink.adapted, 2));
        out.push(line(curve.up, 'up', ink.warn, 1.6, '2 2', curve.start));
        for (let i = r.worst.ph; i < r.y.length; i += r.k) if (i >= from && i <= to) out.push(<Mark key={`m${i}`} x={x(i)} y={y(r.y[i])} c={ink.adapted} size={2.6} />);
        out.push(<T key="ms" x={right} y={top + h + 16} a="end" c={ink.muted}>1.8 ms shown</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the spike in the tissue', c: ink.shared, line: true, dash: '4 3' }, { name: 'after the filter', c: ink.adapted, line: true }, { name: 'samples, worst phase', c: ink.adapted, shape: 'circle' }, { name: 'interpolated from those samples', c: ink.warn, line: true, dash: '2 2' }]} />
    <FlowControls>
      <FlowSlider name="Width parameter" value={width} min={0.2} max={0.9} step={0.01} onChange={v => setWidth(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
      <FlowChoice label="Thousand samples per second" value={rate} onChange={setRate} options={RATES} />
      <FlowChoice label="Filter corner" value={corner} onChange={setCorner} options={CORNERS} />
    </FlowControls>
    <FlowReadout>
      Trough-to-peak <strong>{f2(ttp)} ms</strong>{width < 0.35 ? ', narrower than the module’s world' : ''}. {corner === 'n' ? <>With no filter the trough reaches the converter whole.</> : <>The filter keeps <strong>{f3(r.kept)}</strong> of the trough.</>}
      {' '}Over every sampling phase the deepest sample can be as shallow as {f3(r.raw)} of the {corner === 'n' ? 'unfiltered' : 'filtered'} trough and {r.rawUs.toFixed(1)} µs early or late; interpolated, {f3(r.interp)} and {r.interpUs.toFixed(1)} µs.
      {need ? <> The width rule asks for at least <strong>{(need).toFixed(1)} thousand per second</strong> with this corner{rate >= need * 1000 ? ', and this rate meets it.' : ', and this rate does not.'}</> : <> With no filter the width rule does not apply: folded parts come in unattenuated.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- C: the step */

const TRIALS = [1, 3, 10, 30, 100, 300, 1000, 3000, 10000];

export function StepLab() {
  const [sigma, setSigma] = useState(0.5);
  const [ti, setTi] = useState(6);
  const trials = TRIALS[ti];
  const hist = useMemo(() => errorHistogram(sigma), [sigma]);
  const sine = useMemo(() => slowSine(sigma), [sigma]);
  const avg = useMemo(() => averaged(sigma, trials), [sigma, trials]);
  const bias = useMemo(() => averaged(sigma, Infinity).error, [sigma]);
  return <FlowLab id="nsp-step-lab" label="Rounding error against the noise in front of the converter, and averaging below one step">
    <Canvas fit label={`Noise of ${sigma.toFixed(2)} steps in front of the converter. Top: how the rounding error of a slow sine of 3 steps spreads between minus and plus half a step. Bottom: a bump 0.3 steps high, rounded in each of ${trials} trials and averaged; one average is typically off by ${f3(avg.error)} of the bump's size (r.m.s.).`} height={210} max={320}>
      {E => {
        const left = 30, right = E - 6, out = [], top = 18, h = 62, peak = Math.max(0.12, ...hist);
        out.push(<T key="t1" x={left - 26} y={11} a="start" c={ink.text}>share of samples per error bin</T>);
        const bw = (right - left) / hist.length;
        hist.forEach((v, i) => out.push(<R key={`b${i}`} x={left + i * bw + 0.6} y={top + h - h * v / peak} w={bw - 1.2} h={h * v / peak} c={ink.adapted} fill={ink.adapted} o={0.55} sw={0.8} r={0} />));
        const even = top + h - h * (1 / hist.length) / peak;
        out.push(<L key="even" plain c={ink.text} sw={1.3} dash="4 3" p={[[left, even], [right, even]]} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top + h], [right, top + h]]} />);
        [['−½', left], ['0', (left + right) / 2], ['+½', right]].forEach(([s, xx]) => out.push(<Tc key={s} x={xx} y={top + h + 12} c={ink.axis} lo={1} hi={E - 1}>{s}</Tc>));
        const top2 = top + h + 40, h2 = 64, y = v => top2 + h2 - h2 * (v + 0.1) / 0.5, x = t => left + (right - left) * t / 199;
        out.push(<T key="t2" x={left - 26} y={top2 - 10} a="start" c={ink.text}>{`the bump, averaged over ${trials} trial${trials > 1 ? 's' : ''}`}</T>);
        const band = [...avg.mean.map((m, t) => [x(t), y(Math.min(0.4, m + 2 * avg.spread[t]))]), ...avg.mean.map((m, t) => [x(t), y(Math.max(-0.1, m - 2 * avg.spread[t]))]).reverse()];
        out.push(<L key="band" plain close c="none" fill={ink.adapted} o={0.25} sw={0} p={band} />);
        out.push(<L key="mean" plain c={ink.adapted} sw={1.8} p={avg.mean.map((m, t) => [x(t), y(Math.max(-0.1, Math.min(0.4, m)))])} />);
        out.push(<L key="true" plain c={ink.shared} sw={1.6} dash="4 3" p={avg.bump.map((g, t) => [x(t), y(g)])} />);
        out.push(<L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<T key="z" x={left - 3} y={y(0) + 3.5} a="end" c={ink.axis}>0</T>);
        out.push(<T key="p3" x={left - 3} y={y(0.3) + 3.5} a="end" c={ink.axis}>0.3</T>);
        out.push(<L key="p3l" plain c={ink.axis} sw={0.8} dash="1 3" p={[[left, y(0.3)], [right, y(0.3)]]} />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rounding error, share per bin', c: ink.adapted, shape: 'square' }, { name: 'an even spread, 1/20 per bin', c: ink.text, line: true, dash: '4 3' }, { name: 'the bump, 0.3 steps high', c: ink.shared, line: true, dash: '4 3' }, { name: 'expected average, with two standard errors', c: ink.adapted, line: true }]} />
    <FlowControls>
      <FlowSlider name="Noise in front of the converter (steps)" value={sigma} min={0} max={1.5} step={0.05} onChange={v => setSigma(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
      <FlowSlider name="Trials averaged" value={ti} min={0} max={TRIALS.length - 1} step={1} onChange={setTi} format={i => String(TRIALS[i])} />
    </FlowControls>
    <FlowReadout>
      The rounding error’s r.m.s. is <strong>{f3(sine[0])}</strong> times step ÷ √12, and its correlation with the sine is {Math.abs(sine[1]) < 0.0005 ? '0.000' : `${sine[1] > 0 ? '+' : '−'}${f3(Math.abs(sine[1]))}`}.
      {' '}One average of {trials} trial{trials > 1 ? 's' : ''} is typically off by <strong>{f3(avg.error)}</strong> of the bump’s size (r.m.s.){sigma === 0 ? ': with no noise every trial rounds to 0, and so does every average.' : <>; the expected average itself is off by {f3(bias)}.</>}
    </FlowReadout>
  </FlowLab>;
}
