import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, box, dark, hue, num } from './OffPolicyShared.jsx';
import { LOG_AVERAGE, TRUTH, repeatedLogs, ruleAt, secondMomentSum, secondMomentTerm, secondMomentUpTo, squaredRatio, weightedExact } from '../../../data/off-policy-models.js';

/* ------------------------------------------------------------ section 4: how do the two averages behave as the log grows? */

const SIZES = [1, 2, 5, 10, 20, 50, 100, 200];
const LOW = -3, HIGH = 20, BIN = 0.5, BINS = (HIGH - LOW) / BIN;
const two = value => value.toFixed(2);
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const spread = values => { const m = mean(values); return Math.sqrt(mean(values.map(v => (v - m) ** 2))); };
const share = values => { const bins = Array(BINS).fill(0); let beyond = 0; for (const v of values) { if (v >= HIGH) beyond += 1; else bins[Math.max(0, Math.floor((v - LOW) / BIN + 1e-9))] += 1; } return { bins, beyond }; };

export function AveragesLab() {
  const [size, setSize] = useState(2), [seed, setSeed] = useState(1);
  const N = SIZES[size], logs = useMemo(() => repeatedLogs(N, seed), [N, seed]), exact = useMemo(() => weightedExact(N).mean, [N]);
  const parts = ['ordinary', 'weighted'].map(name => ({ name, ...share(logs[name]), mean: mean(logs[name]), spread: spread(logs[name]) }));
  const tallest = Math.max(...parts.flatMap(p => p.bins));
  return <FlowLab id="ofp-averages-lab" label="How do the two averages behave as the log grows?">
    <Canvas label={`Estimates from 1,000 separate logs of ${N} episodes, as two histograms. Ordinary: average ${num(parts[0].mean, 2)}, spread ${num(parts[0].spread, 2)}, ${parts[0].beyond} logs beyond 20. Weighted: average ${num(parts[1].mean, 2)}, spread ${num(parts[1].spread, 2)}.`} max={360} height={226}>
      {E => parts.map((p, i) => { const b = box(LOW, HIGH, 0, tallest, 4, E - 6, 26 + i * 100, 94 + i * 100), w = (b.right - b.left) / BINS;
        return <g key={p.name}>
          <T x={0} y={b.top - 12} a="start" c={hue[p.name]}>{p.name}</T>{p.beyond > 0 && <T x={E} y={b.top - 12} a="end" c={hue[p.name]}>{p.beyond} logs beyond 20 →</T>}
          {p.bins.map((count, k) => count > 0 && <R key={k} x={b.left + k * w + 0.3} y={b.Y(count)} w={w - 0.8} h={b.bottom - b.Y(count)} r={0} c={hue[p.name]} sw={0.6} fill={dark[p.name]} />)}
          <L plain c={hue.muted} sw={1.4} dash="2 3" p={[[b.X(LOG_AVERAGE), b.top - 4], [b.X(LOG_AVERAGE), b.bottom]]} /><L plain c={hue.truth} sw={1.4} dash="6 4" p={[[b.X(TRUTH), b.top - 4], [b.X(TRUTH), b.bottom]]} />
          <L plain c={hue.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          {i === 1 && <g>{[0, 5, 10, 15, 20].map(t => <g key={t}><L plain c={hue.axis} sw={1} p={[[b.X(t), b.bottom], [b.X(t), b.bottom + 3]]} /><T x={t === 20 ? E : b.X(t)} y={b.bottom + 14} a={t === 20 ? 'end' : 'middle'} c={hue.muted}>{t}</T></g>)}<T x={E} y={b.bottom + 28} a="end" c={hue.muted}>estimate</T></g>}
        </g>; })}
    </Canvas>
    <Key items={[{ name: 'bar height: number of logs', shape: 'square', hollow: true, c: hue.text }, { name: 'true value 6.41', line: true, dash: '6 4', c: hue.truth }, { name: 'plain average of all episodes, 3.875', line: true, dash: '2 3', c: hue.muted }]} />
    <FlowControls>
      <FlowSlider name="Episodes in each log" value={size} min={0} max={SIZES.length - 1} step={1} onChange={setSize} format={v => String(SIZES[v])} />
      <button type="button" onClick={() => setSeed(seed + 1)}>Draw 1,000 other logs</button>
    </FlowControls>
    <FlowReadout>Ordinary: average <strong>{two(parts[0].mean)}</strong>, spread <strong>{two(parts[0].spread)}</strong>. Weighted: average <strong>{two(parts[1].mean)}</strong> (exactly {exact.toFixed(3)} over endless logs), spread <strong>{two(parts[1].spread)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: how fast does a log lose its worth? */

const percent = v => (v >= 0.995 && v < 1 ? `${num(100 * v, 1)}%` : v >= 0.1 ? `${num(100 * v, 0)}%` : v >= 0.01 ? `${num(100 * v, 1)}%` : `${num(100 * v, 3)}%`);
export function WorthLab() {
  const [distance, setDistance] = useState(1), [mornings, setMornings] = useState(3);
  const shares = squaredRatio(distance, 12).map(v => 1 / v), now = shares[mornings - 1], run = ruleAt(distance);
  return <FlowLab id="ofp-worth-lab" label="How fast does a log lose its worth?">
    <Canvas label={`Share of a very long log that remains, for episodes of 1 to 12 mornings: ${shares.map(percent).join(', ')}. Chosen: ${mornings} mornings, ${percent(now)}.`} max={360} height={148}>
      {E => { const b = box(0, 12, 0, 1, 34, E - 2, 8, 116), w = (b.right - b.left) / 12;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><T x={b.left - 4} y={b.Y(v) + 3.5} a="end" c={hue.muted}>{100 * v}%</T><L plain c={hue.axis} sw={0.8} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /></g>)}
          {shares.map((v, i) => <R key={i} x={b.left + i * w + 2} y={b.Y(v)} w={w - 4} h={b.bottom - b.Y(v)} r={0} c={hue.weighted} sw={1.2} fill={i === mornings - 1 ? hue.weighted : dark.weighted} />)}
          {[1, 3, 6, 9, 12].map(m => <T key={m} x={b.left + (m - 0.5) * w} y={b.bottom + 14} c={hue.muted}>{m}</T>)}<T x={b.right} y={b.bottom + 28} a="end" c={hue.muted}>mornings</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Distance from the log’s policy" value={distance} min={0} max={1.5} step={0.1} onChange={setDistance} format={v => (v === 0 ? 'same policy' : num(v, 1))} />
      <FlowSlider name="Mornings per episode" value={mornings} min={1} max={12} step={1} onChange={setMornings} format={String} />
    </FlowControls>
    <FlowReadout>A policy that runs a good pump with chance {num(run.good, 2)} and a worn one with chance {num(run.worn, 2)}: <strong>1,000 logged episodes</strong> of {mornings} {mornings === 1 ? 'morning' : 'mornings'} are worth about <strong>{now * 1000 >= 10 ? num(now * 1000, 0) : num(now * 1000, 2)}</strong> ({percent(now)}). This counts uneven ratios only. It does not look at the rewards, and it cannot notice an action that is missing from the log.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: when does the sum stop being finite? */

const DAYS = 40, power = v => Math.log10(v);
const whole = v => Math.round(v).toLocaleString('en-US');
const big = v => (v === Infinity ? 'without limit' : v < 1e5 ? whole(v) : `about ${num(v / 10 ** Math.floor(power(v)), 1)} × 10`);
const Sup = ({ v }) => (v >= 1e5 && v < Infinity ? <sup>{Math.floor(power(v))}</sup> : null);
export function SumLab() {
  const [pRun, setPRun] = useState(0.9);
  const terms = Array.from({ length: DAYS }, (_, i) => secondMomentTerm(pRun, i + 1)), total = secondMomentSum(pRun), sofar = secondMomentUpTo(pRun, DAYS), factor = 0.8 / pRun;
  return <FlowLab id="ofp-sum-lab" label="When does the average squared term stop being finite?">
    <Canvas label={`Contribution of episodes that last 1 to 40 days, on a scale where each line is 100,000 times the one below. With chance ${num(pRun, 2)} the contributions ${total === Infinity ? 'keep growing' : 'shrink in the end'}. The first 40 days add up to ${sofar.toPrecision(3)}.`} max={360} height={172}>
      {E => { const b = box(1, DAYS, -2, 11, 34, E - 6, 10, 138);
        return <g>{[0, 5, 10].map(v => <g key={v}><T x={b.left - 5} y={b.Y(v) + 3.5} a="end" c={hue.muted}>{['1', '1e5', '1e10'][v / 5]}</T><L plain c={hue.axis} sw={0.8} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /></g>)}
          {terms.map((v, i) => { const y = b.Y(power(v)), x = b.X(i + 1); return <L key={i} plain c={total === Infinity ? hue.ordinary : hue.weighted} sw={2.6} p={[[x, b.bottom], [x, y]]} />; })}
          <L plain c={hue.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          {[1, 10, 20, 30, 40].map(d => <T key={d} x={d === 40 ? E : b.X(d)} y={b.bottom + 14} a={d === 40 ? 'end' : 'middle'} c={hue.muted}>{d}</T>)}<T x={E} y={b.bottom + 29} a="end" c={hue.muted}>days the episode lasts</T></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name={<span>Chance that the crew runs, p<sub>run</sub></span>} value={pRun} min={0.5} max={1} step={0.05} onChange={v => setPRun(Math.round(v * 100) / 100)} format={v => num(v, 2)} /></FlowControls>
    <FlowReadout>Each further day multiplies the chance and the squared ratio by 0.8/{num(pRun, 2)} = <strong>{num(factor, 3)}</strong>. The first 40 days add up to <strong>{big(sofar)}<Sup v={sofar} /></strong>, and {total === Infinity ? <>all days together grow <strong>without limit</strong>: the variance is infinite.</> : <>all days together to <strong>{whole(total)}</strong>: the variance is finite.</>}</FlowReadout>
  </FlowLab>;
}
