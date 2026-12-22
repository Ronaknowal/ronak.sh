import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Dot, Hit, Key, L, R, T, Waiting, ink, num, useSaved } from './NfShared.jsx';
import { Axis, box, sample } from './NfFigures.jsx';
import { MAPS, logNormal2, middleSlope, normalCdf, normalPdf, solveIncreasing, toTwoPeaks, towardsData, towardsNoise, twoPeaks } from '../../../data/nf-models.js';

const fmt = (v, d = 3) => num(v, d);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ------------------------------------------------------------ section 1: one interval, stretched */

const WIDTH = 0.2;
const RANGES = { exp: [0, 6, [0, 1, 2, 3, 4, 5, 6]], line: [-5, 7, [-4, -2, 0, 2, 4, 6]], bend: [-4, 4, [-4, -2, 0, 2, 4]] };
export function StretchLab() {
  const [kind, setKind] = useState('exp'), [z, setZ] = useState(0.6);
  const map = MAPS[kind], [lo, hi, ticks] = RANGES[kind], a = map.g(z), b = map.g(z + WIDTH), wide = b - a;
  const mass = normalCdf(z + WIDTH) - normalCdf(z);
  const curve = useMemo(() => sample(q => q, -3.6, 3.6, 500).map(([q]) => [map.g(q), normalPdf(q) / map.slope(q)]).filter(([x]) => x >= lo && x <= hi), [map, lo, hi]);
  return <FlowLab id="nf-stretch-lab" label="What happens to the height of a density when an interval is stretched?">
    <Canvas label={`Above, the standard normal density of z with the interval from ${fmt(z, 2)} to ${fmt(z + WIDTH, 2)} shaded. Below, the density of x = g(z) with the image of that interval, from ${fmt(a, 3)} to ${fmt(b, 3)}, shaded. Both panels use the same height scale. Both shaded areas are ${fmt(mass, 4)}.`} max={360} height={284}>
      {E => { const p = box(-3, 3, 0, 0.44, 32, E - 8, 18, 84), q = box(lo, hi, 0, 0.7, 32, E - 8, 144, 249), Xc = v => clamp(q.X(v), q.left, q.right);
        const area = (B, pts, x0, x1, c) => <L plain close c={c} sw={0} fill={c} o={0.55} p={[[B.X(x0), B.bottom], ...pts, [B.X(x1), B.bottom]]} />;
        const inside = sample(v => v, z, z + WIDTH, 30).map(([v]) => v);
        return <g>
          {[[p, [0, 0.2, 0.4]], [q, [0, 0.2, 0.4, 0.6]]].map(([B, hs], n) => hs.map(h => <g key={`${n}-${h}`}>{h > 0 && <L plain c="#2b2824" sw={1} p={[[B.left, B.Y(h)], [B.right, B.Y(h)]]} />}<T x={27} y={B.Y(h) + (h > 0 ? 3.6 : 0)} a="end" c={ink.muted}>{num(h)}</T></g>))}
          <T x={32} y={11} a="start" c={ink.computed}>density of z</T><T x={32} y={136} a="start" c={ink.input}>density of x = g(z)</T>
          <L plain c={ink.line} sw={1.1} dash="3 3" p={[[p.X(z), 101], [Xc(a), 122]]} /><L plain c={ink.line} sw={1.1} dash="3 3" p={[[p.X(z + WIDTH), 101], [Xc(b), 122]]} />
          {area(p, inside.map(v => [p.X(v), p.Y(normalPdf(v))]), z, z + WIDTH, ink.computed)}
          <L plain c={ink.computed} sw={2} p={sample(v => normalPdf(v), -3, 3).map(([u, d]) => [p.X(u), p.Y(d)])} />
          <Clip x={q.left} y={q.top} w={q.right - q.left} h={q.bottom - q.top + 1}>
            {area(q, inside.map(v => [q.X(map.g(v)), q.Y(normalPdf(v) / map.slope(v))]), a, b, ink.input)}
            <L plain c={ink.input} sw={2} p={curve.map(([u, d]) => [q.X(u), q.Y(d)])} />
          </Clip>
          <Axis b={p} ticks={[-3, -2, -1, 0, 1, 2, 3]} /><Axis b={q} ticks={ticks} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Interval starts at z =" value={z} min={-1.6} max={1.4} step={0.05} onChange={setZ} format={v => fmt(v, 2)} />
      <FlowChoice label="Map g" options={[['exp', 'eᶻ'], ['line', '1 + 2z'], ['bend', 'z + 0.8 tanh 3z']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>Width {fmt(WIDTH, 2)} becomes <strong>{fmt(wide, 4)}</strong>, a stretch of <strong>{fmt(wide / WIDTH, 3)}</strong>. Both intervals hold a probability of {fmt(mass, 4)}, so the average height goes from {fmt(mass / WIDTH, 4)} to <strong>{fmt(mass / wide, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: the trained flow, layer by layer */

const REACH = 3;
const LINES = (() => { const lines = []; for (let v = -1.8; v <= 1.81; v += 0.3) { lines.push(sample(() => v, -1.8, 1.8, 61).map(([a, b]) => [a, b]), sample(() => v, -1.8, 1.8, 61).map(([a, b]) => [b, a])); } return lines; })();
export function LayersLab() {
  const { data, error } = useSaved('plane_flow.json');
  const [count, setCount] = useState(0), [probe, setProbe] = useState([-0.5, 0.75]);
  const grid = useMemo(() => (data ? LINES.map(line => line.map(p => towardsNoise(data.layers, p, count).v)) : []), [data, count]);
  const cloud = useMemo(() => (data ? data.test.map(p => towardsNoise(data.layers, p, count).v) : []), [data, count]);
  if (!data) return <Waiting error={error} what="trained flow" />;
  const layers = data.layers, now = towardsNoise(layers, probe, count), end = towardsNoise(layers, probe), out = Math.max(Math.abs(now.v[0]), Math.abs(now.v[1])) > REACH;
  const set = p => setProbe(p.map(v => clamp(Math.round(v * 100) / 100, -2, 2)));
  return <FlowLab id="nf-layers-lab" label="How does a stack of coupling layers turn two crescents into one round cloud?">
    <Canvas label={`The plane from −3 to 3 after ${count} of 8 coupling layers. 400 test points, a grid that started square, and one probe that started at (${fmt(probe[0], 2)}, ${fmt(probe[1], 2)}) and is now at (${fmt(now.v[0], 2)}, ${fmt(now.v[1], 2)}). ${count === 0 ? 'The points form two crescents and the grid is square.' : count === 8 ? 'The points form a round cloud and the grid is strongly bent.' : 'The points are part of the way from two crescents to a round cloud.'}`} max={300} height={E => E + 16}>
      {E => { const size = E - 24, x0 = 20, y0 = 4, b = box(-REACH, REACH, -REACH, REACH, x0, x0 + size, y0, y0 + size);
        const drag = event => { const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect(), k = rect.width / E; set([((event.clientX - rect.left) / k - x0) / size * 2 * REACH - REACH, REACH - ((event.clientY - rect.top) / k - y0) / size * 2 * REACH]); };
        return <g>
          <Clip x={x0} y={y0} w={size} h={size}>
            {grid.map((line, i) => <L key={i} plain c="#4a4640" sw={1} p={line.map(([u, v]) => [b.X(clamp(u, -20, 20)), b.Y(clamp(v, -20, 20))])} />)}
            {[1, 2].map(r => <L key={r} plain c={ink.computed} sw={1.3} dash="4 4" p={sample(t => t, 0, 2 * Math.PI, 80).map(([t]) => [b.X(r * Math.cos(t)), b.Y(r * Math.sin(t))])} />)}
            {cloud.map(([u, v], i) => <Dot key={i} x={b.X(u)} y={b.Y(v)} r={1.5} c={ink.input} o={0.8} />)}
            <Dot x={b.X(now.v[0])} y={b.Y(now.v[1])} r={5} c={ink.param} o={1} /><Dot x={b.X(now.v[0])} y={b.Y(now.v[1])} r={2.4} c={ink.ground} o={1} />
          </Clip>
          <R x={x0} y={y0} w={size} h={size} r={0} c={ink.axis} sw={1} />
          {[-2, 0, 2].map(v => <g key={v}><T x={b.X(v)} y={y0 + size + 11} c={ink.muted}>{num(v)}</T><T x={x0 - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {count === 0 && <Hit x={x0} y={y0} w={size} h={size} onDrag={drag} />}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'test points', shape: 'circle', c: ink.input }, { name: 'probe', shape: 'circle', c: ink.param, hollow: true }, { name: 'one and two standard deviations of the noise', line: true, c: ink.computed, dash: '4 4' }]} />
    <FlowControls>
      <FlowSlider name="Layers applied" value={count} min={0} max={8} step={1} onChange={setCount} format={v => String(v)} />
      <FlowSlider name="Probe x₁" value={probe[0]} min={-2} max={2} step={0.05} onChange={v => set([v, probe[1]])} format={v => fmt(v, 2)} />
      <FlowSlider name="Probe x₂" value={probe[1]} min={-2} max={2} step={0.05} onChange={v => set([probe[0], v])} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>After {count} layer{count === 1 ? '' : 's'} the probe is at ({fmt(now.v[0], 2)}, {fmt(now.v[1], 2)}){out ? ', outside the square' : ''} and the scales it met add to <strong>{fmt(now.logdet, 3)}</strong>. After all eight: noise log-density {fmt(logNormal2(end.v), 3)} plus {fmt(end.logdet, 3)} gives <strong>log p(x) = {fmt(logNormal2(end.v) + end.logdet, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: pulling one bell curve into two peaks */

const big = v => (v < 1000 ? fmt(v, v < 10 ? 2 : 0) : `${fmt(v / 10 ** Math.floor(Math.log10(v)), 1)} × 10${String(Math.floor(Math.log10(v))).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`);
export function GapLab() {
  const [m, setM] = useState(1);
  const curve = useMemo(() => sample(z => toTwoPeaks(z, m), -3, 3, 301), [m]);
  const slope = middleSlope(m), half = m / 2, edge = solveIncreasing(z => toTwoPeaks(z, m), half, 0, 3), between = 2 * normalCdf(edge) - 1;
  return <FlowLab id="nf-gap-lab" label="How steep must the map be to pull one bell curve into two peaks?">
    <Canvas label={`Above, the target density: two peaks at −${fmt(m, 2)} and ${fmt(m, 2)}. Below, the increasing map from noise z to x that produces it. Its slope at z = 0 is ${big(slope)}.`} max={330} height={292}>
      {E => { const p = box(-3, 3, 0, 1.4, 26, E - 8, 16, 70), q = box(-3, 3, -3, 3, 26, E - 8, 116, 262);
        return <g>
          <T x={26} y={11} a="start" c={ink.input}>density of x</T><T x={26} y={110} a="start" c={ink.param}>x as a function of the noise z</T>
          <L plain c={ink.input} sw={2} p={sample(x => twoPeaks(x, m), -3, 3, 300).map(([x, d]) => [p.X(x), p.Y(d)])} /><Axis b={p} ticks={[-3, -2, -1, 0, 1, 2, 3]} />
          <L plain c="#2b2824" sw={1} p={[[q.left, q.Y(0)], [q.right, q.Y(0)]]} /><L plain c={ink.param} sw={2.2} p={curve.map(([z, x]) => [q.X(z), q.Y(x)])} />
          <Axis b={q} ticks={[-3, -2, -1, 0, 1, 2, 3]} label="noise z →" />{[-2, 0, 2].map(v => <T key={v} x={22} y={q.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Peaks at ±m, m =" value={m} min={0} max={2} step={0.1} onChange={setM} format={v => fmt(v, 1)} /></FlowControls>
    <FlowReadout>The slope at the centre is <strong>{big(slope)}</strong>. {m > 0 ? <>The share of the noise sent to the middle half, between −{fmt(half, 2)} and {fmt(half, 2)}, is <strong>{between < 0.001 ? big2(between) : fmt(between, 3)}</strong>.</> : 'With m = 0 there is one peak, and the map is a straight line of slope 0.3.'}</FlowReadout>
  </FlowLab>;
}
const big2 = v => Number(v.toPrecision(2)).toString();
