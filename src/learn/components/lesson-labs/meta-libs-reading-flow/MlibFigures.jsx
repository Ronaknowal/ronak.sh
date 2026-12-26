import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MlibShared.jsx';
import { kitchen } from '../../../data/mlib-model.js';

/* Drawings of the Meta-Learning Libraries lesson. */

const farmInk = { sour: ink.sour, sweet: ink.sweet };

/** A pot with two handles; (x, y) is the middle of its bottom. */
const Pot = ({ x, y, kilos, c }) => { const w = 15 + 7 * kilos, h = 9 + 5 * kilos; return <g>
  <R x={x - w / 2} y={y - h} w={w} h={h} c={c} fill={c} o={0.22} sw={1.8} r={3} />
  <L plain c={c} sw={1.8} p={[[x - w / 2 - 4, y - h], [x + w / 2 + 4, y - h]]} />
</g>; };

export function WallFigure() {
  const { rows, slope } = kitchen(6);
  return <Figure id="wall">
    <Canvas label="The number 6 hangs on the wall. The sour farm’s trial pot of 2 kilos has slope minus 8, the corrected number is 6.8, the big pot has slope minus 4.8, and 0.6 of it, minus 2.88, is felt at the wall. The sweet farm’s trial pot of 1 kilo has slope 1, the corrected number is 5.9, the big pot has slope 3.6, and 0.9 of it, 3.24, is felt at the wall. The mean is plus 0.18." height={262} max={300}>
      {E => <g>
        <R x={E / 2 - 21} y={4} w={42} h={24} c={ink.truth} sw={2} /><T x={E / 2} y={20} c={ink.text} b>6</T>
        <T x={E / 2 - 27} y={20} a="end" c={ink.muted}>on the wall</T>
        {rows.map((r, i) => { const x = E * (0.25 + 0.5 * i), c = farmInk[r.name]; return <g key={r.name}>
          <L c={ink.line} p={[[E / 2 + (i ? 12 : -12), 30], [x, 44]]} />
          <T x={x} y={56} c={c} b>{r.name} farm</T>
          <Pot x={x - 28} y={84} kilos={r.trial} c={c} /><T x={x - 6} y={74} a="start">trial {r.trial} kg</T><T x={x - 6} y={87} a="start" c={ink.text}>slope {fixed(r.slope, 0)}</T>
          <L c={ink.line} p={[[x, 94], [x, 108]]} />
          <T x={x} y={121} c={ink.muted}>corrected</T><T x={x} y={135} c={ink.text} b>{fixed(r.phi, 1)}</T>
          <L c={ink.line} p={[[x, 140], [x, 153]]} />
          <Pot x={x - 28} y={180} kilos={r.big} c={c} /><T x={x - 6} y={170} a="start">big {r.big} kg</T><T x={x - 6} y={183} a="start" c={ink.text}>slope {fixed(r.v, 1)}</T>
          <L c={c} sw={2} dash="4 3" p={[[x, 191], [x, 205]]} />
          <T x={x} y={218} c={c}>{fixed(r.v, 1)} × {fixed(r.factor, 1)}</T><T x={x} y={232} c={c} b>= {fixed(r.felt, 2)}</T>
        </g>; })}
        <T x={E / 2} y={255} c={ink.text} b>mean +{fixed(slope, 2)}: lower it</T>
      </g>}
    </Canvas>
  </Figure>;
}

export function ShiftFigure() {
  const miss = 0.6, bowl = d => (miss - d) ** 2, flat = 1.5;
  return <Figure id="shift">
    <Canvas label="Loss against a shift of the judged answers from minus 1 to plus 1. For a sound program the loss is a bowl: 2.56, 0.36 and 0.16. The middle of the straight line between the two ends lies exactly 1 above the bowl. For a program that is scored on the trial examples the loss is a flat line." height={176} max={290}>
      {E => { const x0 = 24, xs = d => x0 + 14 + (d + 1) / 2 * (E - x0 - 34), ys = v => 146 - 46 * v, ends = [[-1, bowl(-1)], [1, bowl(1)]].map(([d, v]) => [xs(d), ys(v)]); return <g>
        <L plain c={ink.axis} p={[[x0, 12], [x0, 146], [E - 6, 146]]} /><T x={2} y={10} a="start" c={ink.muted}>loss</T>
        <L plain c={ink.program} sw={2.2} dash="6 4" p={[[xs(-1), ys(flat)], [xs(1), ys(flat)]]} />
        <L plain c={ink.truth} sw={2.4} p={Array.from({ length: 41 }, (_, i) => { const d = -1 + i / 20; return [xs(d), ys(bowl(d))]; })} />
        <L plain c={ink.muted} sw={1.4} dash="2 3" p={ends} />
        <L plain c={ink.truth} sw={3} p={[[xs(0), ys(bowl(0))], [xs(0), ys(bowl(0) + 1)]]} /><T x={xs(0) + 6} y={ys(0.62)} a="start" c={ink.text} b>1</T>
        {[...ends, [xs(0), ys(bowl(0))]].map(([x, y]) => <C key={x} x={x} y={y} r={3.6} c={ink.truth} fill={ink.ground} />)}
        <T x={xs(-1)} y={160} c={ink.muted}>−1</T><T x={xs(0)} y={160} c={ink.muted}>0</T><T x={xs(1)} y={160} c={ink.muted}>+1</T><T x={E - 4} y={173} a="end" c={ink.muted}>shift of the judged answers</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'judged on the big pots', line: true, c: ink.truth }, { name: 'judged on the trial pots by mistake', line: true, dash: '6 4', c: ink.program }, { name: 'straight line between the two shifted losses', line: true, dash: '2 3', c: ink.muted }]} />
  </Figure>;
}

export const GRID = [
  ['right', 0, 0, 0, 0, 0], ['slope not recorded', 1, 0, 0, 0, 0], ['detached copy', 1, 0, 0, 0, 0], ['start overwritten', 1, 1, 1, 0, 0], ['inner .backward()', 1, 0, 1, 0, 0],
  ['judged on trial pot', 0, 0, 0, 0, 1], ['adapts on both pots', 0, 0, 0, 1, 1], ['sum, not mean', 0, 0, 0, 0, 1], ['memory carried over', 0, 0, 1, 0, 0], ['memory kept for ever', 0, 1, 1, 0, 0],
  ['dropout, right', 1, 1, 1, 1, 1], ['dropout, fixed seed', 0, 0, 1, 0, 0], ['batch norm, right', 0, 0, 0, 1, 0], ['averages shared', 0, 1, 0, 1, 0], ['judged in eval mode', 1, 0, 0, 0, 0], ['eval mode, shared', 1, 1, 1, 0, 0]];
export const CHECKS = ['push the start', 'ask twice (same answer, net untouched)', 'turn the order round', 'exchange the company', 'shift the judged answers'];

export function GridFigure() {
  return <Figure id="grid">
    <Canvas label={`Which check notices which program. ${GRID.map(([name, ...marks]) => `${name}: ${marks.some(Boolean) ? marks.map((m, i) => (m ? CHECKS[i].split(' (')[0] : null)).filter(Boolean).join(', ') : 'none'}`).join('. ')}.`} height={24 + 17 * GRID.length + 22} max={280}>
      {E => { const xs = i => E - 100 + 22 * i; return <g>
        {CHECKS.map((check, i) => <T key={check} x={xs(i)} y={12} c={ink.text} b>{i + 1}</T>)}
        {GRID.map(([name, ...marks], k) => { const y = 31 + 17 * k + (k > 9 ? 9 : 0) + (k > 11 ? 9 : 0); return <g key={name}>
          <T x={2} y={y} a="start" c={k === 0 ? ink.text : ink.neutral}>{name}</T>
          {marks.map((m, i) => (m ? <Mark key={i} x={xs(i)} y={y - 3.5} shape="cross" c={ink.program} size={3.8} /> : <C key={i} x={xs(i)} y={y - 3.5} r={1.4} c={ink.line} fill={ink.line} />))}
        </g>; })}
        {[193.5, 236.5].map(y => <L key={y} plain c={ink.axis} sw={1} p={[[2, y], [E - 2, y]]} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'noticed in 10 of 10 starts; a dot: in none', shape: 'cross', c: ink.program }]} />
    <ol className="mlib-checks">{CHECKS.map(check => <li key={check}>{check}</li>)}</ol>
  </Figure>;
}

const COST = [['loop, .backward() at the end', '41 MiB', [558, 547, 575], [2040, 1805, 2616]], ['loop, .backward() per task', '2.6 MiB', [550, 519, 584], [2725, 2166, 2878]], ['batched with vmap', '100 MiB', [247, 241, 251], [141, 92, 184]]];
export function CostFigure() {
  return <Figure id="cost">
    <Canvas label="Time of one outer step with 32 tasks and 5 inner steps, median and range. Loop with backward at the end: processor 547 to 575 milliseconds, card 1805 to 2616, extra card memory 41 mebibytes. Loop with backward after each task: 519 to 584, 2166 to 2878, 2.6 mebibytes. Batched with vmap: 241 to 251, 92 to 184, 100 mebibytes." height={213} max={300}>
      {E => { const xs = v => 14 + (Math.log10(v) - Math.log10(80)) / (Math.log10(3200) - Math.log10(80)) * (E - 24); return <g>
        {[100, 300, 1000, 3000].map(v => <g key={v}>{[0, 1, 2].map(k => <L key={k} plain c={ink.axis} sw={1} p={[[xs(v), 20 + 58 * k], [xs(v), 42 + 58 * k]]} />)}<T x={xs(v)} y={191} c={ink.muted}>{v}</T></g>)}
        <T x={E - 2} y={204} a="end" c={ink.muted}>milliseconds</T>
        {COST.map(([name, memory, cpu, card], k) => { const y = 14 + 58 * k; return <g key={name}>
          <T x={2} y={y} a="start" c={ink.text}>{name}</T>
          {[[cpu, 'square', ink.truth], [card, 'circle', ink.neutral]].map(([[mid, lo, hi], shape, c], i) => <g key={shape}><L plain c={c} sw={3} p={[[xs(lo), y + 11 + 12 * i], [xs(hi), y + 11 + 12 * i]]} /><Mark x={xs(mid)} y={y + 11 + 12 * i} shape={shape} c={c} size={3.6} /></g>)}
          <T x={2} y={y + 38} a="start" c={ink.neutral}>card memory {memory}</T>
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'processor, one thread', shape: 'square', c: ink.truth }, { name: 'graphics card, shared with other work', shape: 'circle', c: ink.neutral }]} />
  </Figure>;
}

