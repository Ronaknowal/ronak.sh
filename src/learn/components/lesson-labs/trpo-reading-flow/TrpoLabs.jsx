import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, ink, num } from './TrpoShared.jsx';
import { J, averageOutline, bestPair, chance, exact, fullStep, kl, logit, reach, search, surrogateGain } from '../../../data/trpo-model.js';

/** The same number of decimals in every state of a readout. */
const fix = (v, digits = 2) => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace('-', '−');
const signed = (v, digits = 2) => (v >= 0.5 * 10 ** -digits ? '+' : '') + fix(v, digits);
const niceStep = range => [1, 2, 5, 10, 20].find(s => range / s <= 5) ?? 50;

/* ------------------------------------------------------------ section 3 */

const HILL = Array.from({ length: 101 }, (_, i) => [i / 100, J(i / 100)]);
export function SeeLab() {
  const [old, setOld] = useState(0.2), [next, setNext] = useState(0.4);
  const start = J(old), guess = surrogateGain(old, next), truth = J(next) - start, ends = [0, 1].map(p => start + surrogateGain(old, p));
  const high = Math.max(16.5, ...ends) + 0.5, low = Math.min(-2.6, ...ends) - 0.5, tick = niceStep(high - low);
  const ticks = []; for (let v = Math.ceil(low / tick) * tick; v <= high; v += tick) ticks.push(v);
  const counted = exact(old).d[1], real = exact(next).d[1];
  return <FlowLab id="trp-see-lab" label="How far can the old data see?">
    <Canvas label={`True return over the chance of riding fast, and the straight surrogate line that touches it at ${num(old, 2)}. At ${num(next, 2)} the surrogate says ${num(start + guess, 2)} and the truth is ${num(start + truth, 2)}.`} max={400} height={184}>
      {E => { const left = 34, right = E - 10, X = p => left + p * (right - left), Y = v => 8 + (high - v) / (high - low) * 138;
        return <g>{ticks.map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 9} y={Y(v) + 3.5} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.text} sw={1} dash="1 3" p={[[X(next), Y(start + guess)], [X(next), Y(start + truth)]]} />
          <L plain c={ink.truth} sw={2.6} p={HILL.map(([p, v]) => [X(p), Y(v)])} /><L plain c={ink.guess} sw={2} dash="6 4" p={[[X(0), Y(ends[0])], [X(1), Y(ends[1])]]} />
          <Mark x={X(next)} y={Y(start + guess)} size={4.4} shape="diamond" c={ink.guess} /><Mark x={X(next)} y={Y(start + truth)} size={4.2} shape="square" c={ink.truth} /><Mark x={X(old)} y={Y(start)} size={4.4} c={ink.text} />
          {[0, 0.5, 1].map(p => <T key={p} x={X(p)} y={160} c={ink.muted}>{p}</T>)}<T x={(left + right) / 2} y={176} c={ink.muted}>chance of riding fast</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'true return', shape: 'square', c: ink.truth }, { name: 'surrogate', shape: 'diamond', c: ink.guess }, { name: 'old skier', shape: 'circle', c: ink.text }]} />
    <FlowControls>
      <FlowSlider name="Old chance" value={old} min={0.1} max={0.7} step={0.05} onChange={setOld} format={v => fix(v, 2)} />
      <FlowSlider name="New chance" value={next} min={0} max={1} step={0.01} onChange={setNext} format={v => fix(v, 2)} />
    </FlowControls>
    <FlowReadout>The surrogate promises <strong>{signed(guess)}</strong>, the truth is <strong>{signed(truth)}</strong>. It counts {fix(counted, 2)} visits to ice; there are really {fix(real, 2)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export const LIMITS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1];
export function BudgetLab() {
  const [k, setK] = useState(5), [wrong, setWrong] = useState(false), [every, setEvery] = useState(false), limit = LIMITS[k];
  const { pair, outline, square } = useMemo(() => ({ pair: bestPair(limit, wrong, every), outline: averageOutline(limit), square: [-1, 1].map(s => reach(0.2, limit, s)) }), [limit, wrong, every]);
  const sizes = pair.map(p => kl(0.2, p)), share = exact(0.2).d.map(v => v / 10), top = Math.max(...sizes, limit) * 1.18, change = J(...pair) - J(0.2);
  return <FlowLab id="trp-budget-lab" label="Where does an average budget let the policy change?">
    <div className="trp-pair trp-pair--controls">
      <div><p className="trp-name">Policies inside the budget</p>
        <Canvas label={`Chance of riding fast on snow and on ice. The average limit allows a tall region, the limit in every state a small rectangle. Chosen: ${num(pair[0], 3)} on snow, ${num(pair[1], 3)} on ice.`} max={300} height={210}>
          {E => { const X = p => 28 + p / 0.42 * (E - 38), Y = p => 14 + (1 - p) * 158;
            const box = [[square[0], square[0]], [square[1], square[0]], [square[1], square[1]], [square[0], square[1]]];
            return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[28, Y(v)], [E - 8, Y(v)]]} /><T x={24} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
              {[0.1, 0.2, 0.3, 0.4].map(v => <T key={v} x={X(v)} y={186} c={ink.muted}>{v}</T>)}<T x={(E + 20) / 2} y={203} c={ink.muted}>fast on snow</T><T x={30} y={10} a="start" c={ink.muted}>fast on ice</T>
              <L plain close c={ink.guess} sw={every ? 1.2 : 2.4} fill={every ? 'none' : ink.guess} o={0.12} p={outline.map(([a, b]) => [X(a), Y(b)])} />
              <L plain close c={ink.floor} sw={every ? 2.4 : 1.2} dash="4 3" fill={every ? ink.floor : 'none'} o={0.12} p={box.map(([a, b]) => [X(a), Y(b)])} />
              <Mark x={X(0.2)} y={Y(0.2)} size={4} hollow c={ink.text} /><Mark x={X(pair[0])} y={Y(pair[1])} size={4.6} shape="diamond" c={change < 0 ? ink.bad : ink.text} /></g>; }}
        </Canvas></div>
      <div className="trp-between">
        <FlowControls>
          <FlowSlider name="KL limit" value={k} min={0} max={LIMITS.length - 1} step={1} onChange={setK} format={i => String(LIMITS[i])} />
          <FlowChoice label="Limit" options={[[false, 'on average'], [true, 'in every state']]} value={every} onChange={setEvery} />
          <FlowChoice label="Advantages on ice" options={[[false, 'right'], [true, 'wrong']]} value={wrong} onChange={setWrong} />
        </FlowControls>
        <FlowReadout>Chosen: fast with chance {fix(pair[0], 3)} on snow and {fix(pair[1], 3)} on ice. The true return changes by <strong>{signed(change)}</strong>.</FlowReadout>
      </div>
      <div><p className="trp-name">KL per state; width: share of visits</p>
        <Canvas label={`KL on snow ${num(sizes[0], 4)} with 96% of the visits, on ice ${num(sizes[1], 4)} with 4%. Limit ${limit}.`} max={300} height={210}>
          {E => { const left = 8, w = E - 16, cut = left + share[0] * w, base = 172, H = v => v / top * 150;
            return <g><R x={left} y={base - H(sizes[0])} w={cut - left} h={H(sizes[0])} r={0} c={ink.snow} fill={ink.snow} o={0.25} /><R x={cut} y={base - H(sizes[1])} w={left + w - cut} h={H(sizes[1])} r={0} c={ink.ice} dash="4 3" fill={ink.ice} o={0.25} />
              <L plain c={ink.line} p={[[left, base], [left + w, base]]} /><L plain c={ink.truth} sw={2} dash="6 4" p={[[left, base - H(limit)], [left + w, base - H(limit)]]} />
              <T x={left} y={187} a="start" c={ink.snow}>snow, 96%</T><T x={left + w} y={187} a="end" c={ink.ice}>ice, 4%</T><T x={left} y={201} a="start">{num(sizes[0], 4)}</T><T x={left + w} y={201} a="end">{num(sizes[1], 4)}</T></g>; }}
        </Canvas></div>
    </div>
    <Key items={[{ name: 'allowed on average', line: true, c: ink.guess }, { name: 'allowed in every state', line: true, c: ink.floor, dash: '4 3' }, { name: 'old skier', shape: 'circle', c: ink.text, hollow: true }, { name: 'chosen', shape: 'diamond', c: ink.text }, { name: 'the limit', line: true, c: ink.truth, dash: '6 4' }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export const CHECK_LIMITS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2];
export function CheckLab() {
  const [old, setOld] = useState(0.05), [k, setK] = useState(3), [up, setUp] = useState(true), limit = CHECK_LIMITS[k];
  const rows = search(old, limit, up ? 1 : -1), full = fullStep(old, limit), last = rows.at(-1), sign = up ? 1 : -1;
  const curve = Array.from({ length: 61 }, (_, i) => i / 60 * 1.06), actual = f => kl(old, chance(logit(old) + sign * f * full)), top = Math.max(actual(1.06), limit * 1.06 ** 2) * 1.05;
  return <FlowLab id="trp-check-lab" label="When does the parabola mislead, and what does the search do?">
    <Canvas label={`KL against the fraction of the full step. The parabola reaches the limit ${limit} exactly at the full step; the actual KL there is ${num(rows[0].kl, 4)}. Tries: ${rows.map(r => `${num(0.8 ** r.k, 2)} gives ${num(r.kl, 4)}, ${r.ok ? 'kept' : 'refused'}`).join('; ')}.`} max={400} height={176}>
      {E => { const left = 10, right = E - 10, X = f => left + f / 1.06 * (right - left), Y = v => 10 + (top - v) / top * 126;
        return <g><L plain c={ink.line} p={[[left, Y(0)], [right, Y(0)]]} />
          <L plain c={ink.floor} sw={1.4} dash="5 4" p={[[left, Y(limit)], [right, Y(limit)]]} />
          <L plain c={ink.guess} sw={2} dash="2 3" p={curve.map(f => [X(f), Y(limit * f * f)])} /><L plain c={ink.truth} sw={2.4} p={curve.map(f => [X(f), Y(actual(f))])} />
          {rows.map(r => <Mark key={r.k} x={X(0.8 ** r.k)} y={Y(r.kl)} size={4.6} shape={r.ok ? 'circle' : 'cross'} c={r.ok ? ink.text : ink.bad} />)}
          {[0, 0.5, 1].map(f => <T key={f} x={X(f)} y={151} c={ink.muted} a={f ? 'middle' : 'start'}>{f}</T>)}<T x={(left + right) / 2} y={168} c={ink.muted}>fraction of the full step</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'KL by the parabola', line: true, c: ink.guess, dash: '2 3' }, { name: 'actual KL', line: true, c: ink.truth }, { name: 'the limit', line: true, c: ink.floor, dash: '5 4' }, { name: 'refused', shape: 'cross', c: ink.bad }, { name: 'kept', shape: 'circle', c: ink.text }]} />
    <FlowControls>
      <FlowSlider name="Old chance" value={old} min={0.02} max={0.98} step={0.01} onChange={setOld} format={v => fix(v, 2)} />
      <FlowSlider name="KL limit" value={k} min={0} max={CHECK_LIMITS.length - 1} step={1} onChange={setK} format={i => String(CHECK_LIMITS[i])} />
      <FlowChoice label="The chance should" options={[[true, 'rise'], [false, 'fall']]} value={up} onChange={setUp} />
    </FlowControls>
    <FlowReadout>At the full step the actual KL is <strong>{fix(rows[0].kl / limit, 2)}</strong> times the limit. {rows.length === 1 ? 'The first try passes' : `Try ${rows.length} passes, at ${fix(0.8 ** last.k, 2)} of the step`}: the new chance is <strong>{fix(last.next, 3)}</strong>, with a KL of {fix(last.kl, 4)}.</FlowReadout>
  </FlowLab>;
}
