import { Canvas, Figure, fixed, ink, Key, L, Mark, R, T, Tc } from './InfoShared.jsx';
import { results } from '../../../data/neuro-information-results.js';

/* Result plots of the lesson Neural Information Measures and Communication Metrics: every point is a
 * mean over the ten final runs (seeds 2800-2809) read from neuro-information-results.js. */

const TRIES = [5, 10, 20, 40, 80, 160, 640];
export const ARM_STYLE = {
  'plug-in': { name: 'plug-in', shape: 'circle', c: ink.warn },
  'first-order': { name: 'first-order correction', shape: 'square', c: ink.neutral },
  relabelled: { name: 'relabelled subtraction', shape: 'triangle', c: ink.mist },
  extrapolated: { name: 'extrapolation', shape: 'diamond', c: ink.own },
  confusion: { name: 'confusion-table MI', shape: 'cross', c: ink.rule },
};
const logX = (left, right, lo, hi) => v => left + ((right - left) * Math.log(v / lo)) / Math.log(hi / lo);

function YTicks({ out, k, left, right, py, ticks, fmt = v => fixed(v, 1) }) {
  ticks.forEach(v => {
    out.push(<L key={`${k}g${v}`} plain c={v === 0 ? ink.rule : '#2a2724'} sw={v === 0 ? 1.3 : 1} p={[[left, py(v)], [right, py(v)]]} />);
    out.push(<T key={`${k}t${v}`} x={left - 5} y={py(v) + 3.4} a="end" c={ink.axis}>{fmt(v).replace('-', '−')}</T>);
  });
}
function TriesAxis({ out, k, left, right, y, px, ticks = TRIES }) {
  out.push(<L key={`${k}xa`} plain c={ink.axis} sw={1.2} p={[[left, y], [right, y]]} />);
  ticks.forEach(t => out.push(<Tc key={`${k}x${t}`} x={px(t)} y={y + 14} c={ink.axis} lo={left - 10} hi={right + 7}>{`${t}`}</Tc>));
  out.push(<T key={`${k}xl`} x={right} y={y + 28} a="end" c={ink.muted}>tries per signal (log scale)</T>);
}

/* ------------------------------------------------------------------ E1: mean minus the exact value */
export function ExcessPlot() {
  const cells = ['informative', 'null'].map(w => results.E1.find(c => c.world === w && c.values === 21));
  const arms = Object.keys(ARM_STYLE);
  return <Figure id="excess-plot">
    <Key items={arms.map(a => ARM_STYLE[a])} />
    <Canvas label="Mean minus the exact value, in bits, against tries per signal, for five estimates; top the informative world, bottom the uninformative world (every signal 6 knocks, exact MI 0); 21 count values; means over ten final runs." max={320} height={360}>
      {E => {
        const out = [], left = 34, right = E - 8;
        const px = logX(left, right, 5, 640);
        cells.forEach((c, ci) => {
          const top = 22 + ci * 172, bottom = top + 118, lo = -0.7, hi = 1.2, py = v => bottom - ((bottom - top) * (Math.max(lo, Math.min(hi, v)) - lo)) / (hi - lo);
          out.push(<T key={`t${ci}`} x={2} y={top - 8} a="start" c={ink.neutral}>{`${c.world === 'null' ? 'uninformative' : c.world} world: exact ${fixed(c.exact, 3)} bits`}</T>);
          YTicks({ out, k: `y${ci}`, left, right, py, ticks: [-0.5, 0, 0.5, 1] });
          arms.forEach(a => {
            const pts = c.tries.filter(t => t.arms[a]).map(t => [px(t.n_tr), py(t.arms[a].mean - c.exact)]);
            out.push(<L key={`l${ci}${a}`} plain c={ARM_STYLE[a].c} sw={1.6} p={pts} />);
            pts.forEach(([x, y], i) => out.push(<Mark key={`m${ci}${a}${i}`} x={x} y={y} size={2.6} shape={ARM_STYLE[a].shape} c={ARM_STYLE[a].c} />));
          });
          TriesAxis({ out, k: `x${ci}`, left, right, y: bottom, px });
        });
        return out;
      }}
    </Canvas>
    <p className="ninfo-caption-note">Above the zero line: too much information; below: too little. The 95 % intervals over the ten runs are narrower than the marks (largest half-width {fixed(Math.max(...results.E1.filter(c => c.values === 21).flatMap(c => c.tries.flatMap(t => Object.values(t.arms).map(a => a.half)))), 3)} bits); the spread a single study sees is the SD over repeats, in the table below.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ E2: timing extra and the decoder comparison */
export function TimingPlot() {
  const W = name => results.E2.find(c => c.world === name);
  const tries = [10, 20, 40, 80, 160, 640];
  return <Figure id="timing-plot">
    <Key items={[{ name: 'plug-in, rate world', shape: 'circle', c: ink.warn }, { name: 'extrapolation, rate world', shape: 'diamond', c: ink.own }, { name: 'plug-in, timing world', shape: 'circle', c: ink.warn, hollow: true }, { name: 'exact extra', line: true, c: ink.line }]} />
    <Canvas label="Top: the timing extra (words minus count) by the plug-in and the extrapolation in the rate world, where the exact extra is zero, and by the plug-in in the timing world, where it is 0.232 bits. Bottom: share of studies in which the bin model decoded better than the count decoder, in the three worlds." max={320} height={390}>
      {E => {
        const out = [], left = 34, right = E - 8, px = logX(left, right, 10, 640);
        let top = 22, bottom = top + 120;
        const py = v => bottom - ((bottom - top) * (Math.max(-0.4, Math.min(1.8, v)) + 0.4)) / 2.2;
        out.push(<T key="t1" x={2} y={top - 8} a="start" c={ink.neutral}>timing extra (bits)</T>);
        YTicks({ out, k: 'a', left, right, py, ticks: [0, 0.5, 1, 1.5] });
        out.push(<L key="ex" plain c={ink.line} sw={1.3} dash="5 3" p={[[left, py(W('timing').exact_extra)], [right, py(W('timing').exact_extra)]]} />);
        out.push(<T key="exl" x={left + 4} y={py(W('timing').exact_extra) - 5} a="start" c={ink.line}>{`exact: ${fixed(W('timing').exact_extra, 3)}`}</T>);
        [['rate', 'plug-in', 'circle', false], ['rate', 'extrapolated', 'diamond', false], ['timing', 'plug-in', 'circle', true]].forEach(([w, a, shape, hollow], i) => {
          const pts = W(w).tries.map(t => [px(t.n_tr), py(t.arms[a].mean)]);
          const c = a === 'plug-in' ? ink.warn : ink.own;
          out.push(<L key={`l${i}`} plain c={c} sw={1.4} dash={hollow ? '3 3' : undefined} p={pts} />);
          pts.forEach(([x, y], j) => out.push(<Mark key={`m${i}${j}`} x={x} y={y} size={2.6} shape={shape} c={c} hollow={hollow} />));
        });
        TriesAxis({ out, k: 'xa', left, right, y: bottom, px, ticks: tries });
        top = 232; bottom = top + 110;
        const py2 = v => bottom - ((bottom - top) * (v + 0.08)) / 1.16;
        out.push(<T key="t2" x={2} y={top - 24} a="start" c={ink.neutral}>share of studies: bins decoded better</T>);
        YTicks({ out, k: 'b', left, right, py: py2, ticks: [0, 0.5, 1], fmt: v => fixed(v, 1) });
        [['timing', ink.line, 'timing'], ['rate', ink.warn, 'rate'], ['dead time', ink.rule, 'dead time']].forEach(([w, c, name], i) => {
          const pts = W(w).tries.map(t => [px(t.n_tr), py2(t.share_above_0)]);
          out.push(<L key={`s${i}`} plain c={c} sw={1.6} p={pts} />);
          pts.forEach(([x, y], j) => out.push(<Mark key={`sm${i}${j}`} x={x} y={y} size={2.6} shape="square" c={c} />));
          const [lx, ly] = pts[pts.length - 1];
          out.push(<T key={`sl${i}`} x={[left, left + 60, left + 110][i]} y={top - 8} a="start" c={c}>{name}</T>);
        });
        TriesAxis({ out, k: 'xb', left, right, y: bottom, px, ticks: tries });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ E3: rates against repetitions */
export const RATE_STYLE = {
  formula: { name: 'formula’s rate', shape: 'circle', c: ink.warn },
  confusion: { name: 'confusion-table MI', shape: 'cross', c: ink.rule },
  walk: { name: 'walk formula', line: true, c: ink.line },
  typed: { name: 'typed (simulated)', shape: 'diamond', c: ink.line },
};
export function RatesPlot() {
  const reps = [1, 2, 3, 4, 5, 6, 8, 10, 15];
  return <Figure id="rates-plot">
    <Key items={Object.values(RATE_STYLE)} />
    <Canvas label="Bits per minute against repetitions per selection, for the formula's rate, the confusion table's MI per minute, the backspace walk's formula and simulated copy-typing; top even errors, bottom neighbour errors; accuracy printed under each repetition count." max={320} height={404}>
      {E => {
        const out = [], left = 30, right = E - 8, px = n => left + ((right - left) * (n - 1)) / 14;
        ['even', 'neighbour'].forEach((errors, gi) => {
          const top = 22 + gi * 192, bottom = top + 120, py = v => bottom - ((bottom - top) * v) / 32;
          const rows = results.E3.filter(r => r.errors === errors);
          out.push(<T key={`t${gi}`} x={2} y={top - 8} a="start" c={ink.neutral}>{`${errors} errors (bits/min)`}</T>);
          YTicks({ out, k: `y${gi}`, left, right, py, ticks: [0, 10, 20, 30], fmt: v => `${v}` });
          ['formula', 'confusion', 'walk'].forEach(a => {
            const pts = rows.map(r => [px(r.n_rep), py(r[a].mean)]);
            out.push(<L key={`l${gi}${a}`} plain c={RATE_STYLE[a].c} sw={a === 'walk' ? 2 : 1.4} p={pts} />);
            if (a !== 'walk') pts.forEach(([x, y], i) => out.push(<Mark key={`m${gi}${a}${i}`} x={x} y={y} size={2.6} shape={RATE_STYLE[a].shape} c={RATE_STYLE[a].c} />));
          });
          rows.filter(r => r.typed).forEach((r, i) => out.push(<Mark key={`ty${gi}${i}`} x={px(r.n_rep)} y={py(r.typed.mean)} size={3} shape="diamond" c={ink.line} hollow />));
          out.push(<L key={`xa${gi}`} plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
          reps.forEach(n => { if (n !== 5 || E > 280) out.push(<Tc key={`x${gi}${n}`} x={px(n)} y={bottom + 14} c={ink.axis} lo={left - 10} hi={right + 6}>{`${n}`}</Tc>); });
          rows.filter(r => [1, 4, 8, 15].includes(r.n_rep)).forEach(r => out.push(<Tc key={`a${gi}${r.n_rep}`} x={px(r.n_rep)} y={bottom + 28} c={ink.muted} lo={left - 10} hi={right + 6}>{fixed(r.p_acc.mean, 2)}</Tc>));
          out.push(<T key={`al${gi}`} x={right} y={bottom + 42} a="end" c={ink.muted}>repetitions; accuracy below</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ E4: block estimates */
export function BlockPlot() {
  const e = results.E4[0], max = Math.max(...e.hist);
  return <Figure id="block-plot">
    <Canvas label={`Histogram of the formula's rate estimated from 20,000 blocks of 30 selections at 4 repetitions; the value at the true accuracy is ${fixed(e.true, 1)} bits per minute; the central 95 % of blocks lie from ${fixed(e.q[0], 1)} to ${fixed(e.q[4], 1)}.`} max={320} height={186}>
      {E => {
        const out = [], left = 10, right = E - 8, top = 30, bottom = 136, bw = (right - left) / 24, px = v => left + ((right - left) * v) / 48;
        e.hist.forEach((n, i) => { const h = ((bottom - top) * n) / max; out.push(<R key={`b${i}`} x={left + i * bw} y={bottom - h} w={bw - 1} h={h} r={0} c="none" fill={ink.neutral} o={0.55} sw={0} />); });
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        [0, 12, 24, 36, 48].forEach(v => out.push(<Tc key={`t${v}`} x={px(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{`${v}`}</Tc>));
        out.push(<L key="tr" plain c={ink.line} sw={2} p={[[px(e.true), top - 24], [px(e.true), bottom]]} />);
        out.push(<T key="trl" x={px(e.true) + 4} y={top - 12} a="start" c={ink.line}>true accuracy</T>);
        [0, 4].forEach(i => out.push(<L key={`q${i}`} plain c={ink.warn} sw={1.4} dash="3 3" p={[[px(e.q[i]), top + 2], [px(e.q[i]), bottom]]} />));
        out.push(<T key="ql" x={px(e.q[0]) - 3} y={top - 2} a="end" c={ink.warn}>2.5 %</T>);
        out.push(<T key="qh" x={px(e.q[4]) + 3} y={top + 12} a="start" c={ink.warn}>97.5 %</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>rate from one block (bits/min)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
