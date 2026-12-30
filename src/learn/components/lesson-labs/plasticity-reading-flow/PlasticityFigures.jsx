import { Canvas, C, etaSub, Figure, ink, Key, L, Mark, R, Shift, T, Tc, Units } from './PlasticityShared.jsx';
import { BrainLateral, ellipse, Hand, handPoints, Micropipette, MuscleBelly, NerveTerminal, Neuron, place, SkinLayers, smooth, StriatedFibre, tone } from '../anatomy/index.js';
import { cordPoint, rootPath, SpinalCordCross } from '../anatomy/SpinalCordCross.jsx';
import { NerveCuff, PeripheralNerve } from '../anatomy/NerveCuff.jsx';
import { bill, cliff, oneDay, policies, rates, world } from '../../../data/plasticity-results.js';
import { clock, clockAxis, seen, sources } from '../../../data/plasticity-sources.js';

/* Drawings for Plasticity, Sensory Systems & Motor Systems.
 * Colours mean the same thing in every drawing: amber for the user, blue for the device,
 * salmon for a mismatch that passes the tolerance, neutral for the standing offset and for
 * every figure taken from a paper. A setting (dish, animal, person) is always a word.
 *
 * Every label has a line of its own or is clamped inside the drawing. No line, bar or
 * axis is drawn at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));

/* ------------------------------------------------------------ rows of bands */

/** Rows of labelled bands on one axis: a name, the kind of figure it is, then its bar. */
function bandRows({ E, rows, px, top = 12, pitch = 38, dim = () => false }) {
  const out = [];
  rows.forEach((row, i) => {
    const y = top + i * pitch, off = dim(row), c = off ? ink.axis : ink.neutral;
    out.push(<T key={`a${row.id}`} x={4} y={y} a="start" c={off ? ink.axis : ink.text}>{row.what}</T>);
    out.push(<T key={`b${row.id}`} x={4} y={y + 13} a="start" c={off ? ink.axis : ink.muted}>{`${row.kind} · ${row.setting}`}</T>);
    row.spans.forEach(([lo, hi], n) => {
      const x1 = px(lo), x2 = px(hi);
      if (x2 - x1 < 3) out.push(<Mark key={`m${row.id}${n}`} x={x1} y={y + 23} shape="diamond" size={3.2} c={c} />);
      else out.push(<R key={`r${row.id}${n}`} x={x1} y={y + 20.5} w={x2 - x1} h={5} c={c} fill={c} o={0.55} sw={1} r={1} />);
    });
  });
  return out;
}

/* ------------------------------------------------- 1. the clock: four kinds of time */

const clockPx = E => {
  const left = 8, right = E - 14, span = Math.log10(clockAxis.hi / clockAxis.lo);
  return v => left + (right - left) * Math.log10(Math.max(clockAxis.lo, v) / clockAxis.lo) / span;
};
export const clockLabel = until => `Seven changes on one logarithmic time axis from 10 milliseconds to one month. ${clock.filter(b => b.spans[0][0] <= until).map(b => `${b.what}, ${b.kind}, ${b.setting}`).join('. ')}.${clock.some(b => b.spans[0][0] > until) ? ' The others have not begun by the chosen time.' : ''}`;

/** `until` in seconds: bands that begin later are greyed. */
export function ClockCanvas({ until = Infinity, fit = false }) {
  const pitch = 38, axisY = 12 + clock.length * pitch + 4;
  return <Canvas label={clockLabel(until)} height={axisY + 30} fit={fit} max={330}>
    {E => {
      const px = clockPx(E);
      const out = bandRows({ E, rows: clock, px, pitch, dim: row => row.spans[0][0] > until });
      out.push(<L key="axis" plain c={ink.axis} sw={1.4} p={[[px(clockAxis.lo), axisY], [px(clockAxis.hi), axisY]]} />);
      clockAxis.ticks.forEach(([v, name]) => {
        out.push(<L key={`k${name}`} plain c={ink.axis} sw={1.2} p={[[px(v), axisY], [px(v), axisY + 3.4]]} />);
        out.push(<Tc key={`t${name}`} x={px(v)} y={axisY + 14} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
      });
      if (Number.isFinite(until)) {
        // the chosen time: a tick in every bar's lane and a mark on the axis, never through a label
        clock.forEach((row, i) => out.push(<L key={`now${row.id}`} plain c={ink.shared} sw={1.6} p={[[px(until), 12 + i * pitch + 18], [px(until), 12 + i * pitch + 28]]} />));
        out.push(<Mark key="now" x={px(until)} y={axisY - 5} shape="triangle" size={3} c={ink.shared} />);
      }
      out.push(<T key="xl" x={E - 4} y={axisY + 27} a="end" c={ink.muted}>time, each step ten times longer</T>);
      return out;
    }}
  </Canvas>;
}

export function ClockFigure() {
  return <Figure id="clock"><ClockCanvas /></Figure>;
}

/* ------------------------------------------------- 2. the two ends */

/* ------------------------------------------------- 3. what there is to match */

/** Dots at fixed pseudo-random places: the same picture on every visit. */
function dots(count, seed) {
  let s = seed >>> 0;
  const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: count }, () => [next(), next()]);
}

export function DensityFigure() {
  const tip = sources.johansson.fingertip, palm = sources.johansson.palm;
  return <Figure id="density">
    <Canvas label={`A right hand seen from the side, fingers to the left and palm down, with two leaders: from the pad of the index fingertip to a square of one square centimetre holding ${tip} dots, and from the palm to a square holding ${palm}: the estimated number of touch-sensitive nerve fibres ending in each.`} height={226}>
      {E => {
        const side = Math.min(100, (E - 28) / 2), gap = E - 2 * side - 16, x1 = 8, x2 = 8 + side + gap, top = 80, out = [];
        const hand = { x: E / 2 + 40, y: 36, scale: 1.9, rotate: -90, flip: true }, hp = handPoints(hand, { pose: 'relaxed' });
        const palmPt = place([6.4, -6], hand);
        out.push(<Units key="hand"><Hand at={hand} pose="relaxed" /></Units>);
        out.push(<L key="lt" plain c={ink.axis} sw={1} p={[[hp.indexPad[0], hp.indexPad[1] + 2], [x1 + side / 2, top - 2]]} />);
        out.push(<L key="lp" plain c={ink.axis} sw={1} p={[[palmPt[0], palmPt[1] + 2], [x2 + side / 2, top - 2]]} />);
        [[x1, tip, 'fingertip', 11], [x2, palm, 'palm', 29]].forEach(([x, n, name, seed]) => {
          out.push(<R key={`r${name}`} x={x} y={top} w={side} h={side} c={ink.axis} sw={1.2} r={1} />);
          dots(n, seed).forEach(([a, b], i) => out.push(<C key={`d${name}${i}`} x={x + 3 + a * (side - 6)} y={top + 3 + b * (side - 6)} r={1.15} c={ink.neutral} fill={ink.neutral} sw={0.5} />));
          out.push(<Tc key={`n${name}`} x={x + side / 2} y={top + side + 14} c={ink.text} b lo={1} hi={E - 1}>{name}</Tc>);
          out.push(<Tc key={`c${name}`} x={x + side / 2} y={top + side + 26} c={ink.muted} lo={1} hi={E - 1}>{`${n} per cm²`}</Tc>);
        });
        out.push(<T key="side" x={E - 4} y={top + side + 42} a="end" c={ink.muted}>each square: 1 cm by 1 cm</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 4. seen: figures of different kinds */

export function SeenFigure() {
  const rows = seen.map(s => ({ ...s, spans: [[s.lo, s.hi]] })), pitch = 38, axisY = 12 + rows.length * pitch + 4, top = 260;
  return <Figure id="seen">
    <Canvas label={`Six published figures about seeing, on one axis from 0 to ${top} milliseconds. ${seen.map(s => `${s.what}: ${s.kind}, ${s.setting}`).join('. ')}. They are different kinds of figure and no line joins them.`} height={axisY + 30}>
      {E => {
        const left = 8, right = E - 14, px = v => left + (right - left) * v / top;
        const out = bandRows({ E, rows, px, pitch });
        out.push(<L key="axis" plain c={ink.axis} sw={1.4} p={[[left, axisY], [right, axisY]]} />);
        for (let v = 0; v <= top; v += 50) {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), axisY], [px(v), axisY + 3.4]]} />);
          out.push(<Tc key={`t${v}`} x={px(v)} y={axisY + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>);
        }
        out.push(<T key="xl" x={E - 4} y={axisY + 27} a="end" c={ink.muted}>milliseconds after the event</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 5. the loop */

export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="One trial of the toy loop. The error e equals the standing offset p, minus the user's correction u, minus the device's correction w, plus noise. Both the user and the device see that same error. The user sets u to rho times u plus eta-u times e. The device sets w to w plus eta-w times e." height={150}>
      {E => {
        const mid = E / 2, w = Math.min(112, (E - 16) / 2), xl = mid - w - 2, xr = mid + 2, out = [];
        out.push(<L key="top" plain close c={ink.neutral} sw={1.4} p={[[mid - 104, 6], [mid - 104 + 208, 6], [mid - 104 + 208, 6 + 32], [mid - 104, 6 + 32]]} />);
        out.push(<Tc key="t1" x={mid} y={19} c={ink.muted} lo={1} hi={E - 1}>one trial, one error</Tc>);
        out.push(<Tc key="t2" x={mid} y={32} c={ink.text} b lo={1} hi={E - 1}>e = p − u − w + noise</Tc>);
        out.push(<L key="d1" c={ink.shared} sw={1.6} p={[[xl + w / 2 - 26, 40], [xl + w / 2 - 26, 76]]} />);
        out.push(<L key="u1" c={ink.shared} sw={1.6} dash="3 3" p={[[xl + w / 2 + 26, 76], [xl + w / 2 + 26, 40]]} />);
        out.push(<L key="d2" c={ink.adapted} sw={1.6} p={[[xr + w / 2 - 26, 40], [xr + w / 2 - 26, 76]]} />);
        out.push(<L key="u2" c={ink.adapted} sw={1.6} dash="3 3" p={[[xr + w / 2 + 26, 76], [xr + w / 2 + 26, 40]]} />);
        out.push(<Tc key="s1" x={xl + w / 2} y={60} c={ink.muted} lo={1} hi={mid - 2}>sees e</Tc>);
        out.push(<Tc key="s2" x={xr + w / 2} y={60} c={ink.muted} lo={mid + 2} hi={E - 1}>sees e</Tc>);
        out.push(<L key="bu" plain close c={ink.shared} sw={1.4} p={[[xl, 78], [xl + w, 78], [xl + w, 78 + 34], [xl, 78 + 34]]} />);
        out.push(<L key="bw" plain close c={ink.adapted} sw={1.4} p={[[xr, 78], [xr + w, 78], [xr + w, 78 + 34], [xr, 78 + 34]]} />);
        out.push(<Tc key="un" x={xl + w / 2} y={91} c={ink.shared} b lo={xl + 1} hi={xl + w - 1}>the user</Tc>);
        out.push(<Tc key="ue" x={xl + w / 2} y={104} c={ink.text} lo={xl + 1} hi={xl + w - 1} chars={14}>u ← ρ·u + {etaSub('u', '·e')}</Tc>);
        out.push(<Tc key="wn" x={xr + w / 2} y={91} c={ink.adapted} b lo={xr + 1} hi={xr + w - 1}>the device</Tc>);
        out.push(<Tc key="we" x={xr + w / 2} y={104} c={ink.text} lo={xr + 1} hi={xr + w - 1} chars={12}>w ← w + {etaSub('w', '·e')}</Tc>);
        out.push(<Tc key="m1" x={mid} y={130} c={ink.muted} lo={1} hi={E - 1}>what is left over is the mismatch</Tc>);
        out.push(<Tc key="m2" x={mid} y={143} c={ink.text} b lo={1} hi={E - 1}>m = p − u − w</Tc>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- shared axes for the plots */

function frame({ E, top, height, x, y, xticks, yticks, xfmt = String, yfmt = acc, left = 34 }) {
  const right = E - 12, bottom = top + height;
  const px = v => left + (right - left) * (x.log ? Math.log(v / x.lo) / Math.log(x.hi / x.lo) : (v - x.lo) / (x.hi - x.lo));
  const py = v => bottom - height * (v - y.lo) / (y.hi - y.lo);
  const out = [<L key="fx" plain c={ink.axis} sw={1.4} p={[[left, bottom], [right, bottom]]} />, <L key="fy" plain c={ink.axis} sw={1.4} p={[[left, top], [left, bottom]]} />];
  xticks.forEach(v => {
    out.push(<L key={`xk${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom], [px(v), bottom + 3.4]]} />);
    out.push(<Tc key={`xt${v}`} x={px(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{xfmt(v)}</Tc>);
  });
  yticks.forEach(v => {
    out.push(<L key={`yk${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />);
    out.push(<T key={`yt${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{yfmt(v)}</T>);
  });
  return { px, py, out, left, right, bottom };
}

/* ------------------------------------------------- 6. the rates add */

export function RatesFigure() {
  const shared = rates.shared.filter(r => r.eta >= 0.1), ind = rates.independent, forget = rates.forgetting.find(r => r.rho < 1), ceil = rates.ceiling[0];
  return <Figure id="rates">
    <Canvas label={`A square with the user's rate across and the device's rate up, each from 0 to 2.2. Two slanted lines mark where the two rates sum to 1 and to 2. Points mark the pairs that were run: ${shared.length} pairs with a shared error and nothing forgotten, all below the sum of 2; ${ind.length} pairs with independent readings; the pair ${forget.eta_u} and ${forget.eta_w}, which sums to less than 2 and still passes one million when the user forgets a tenth each trial; and the pair ${ceil.eta_u} and ${ceil.eta_w}, which sums to more than 2 and swings at a size the allowance sets.`} height={200}>
      {E => {
        const size = Math.min(150, E - 60), f = frame({ E: 34 + size + 12, top: 20, height: size, x: { lo: 0, hi: 2.2 }, y: { lo: 0, hi: 2.2 }, xticks: [0, 1, 2], yticks: [0, 1, 2], yfmt: String });
        const out = [...f.out];
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.adapted}>device’s rate {etaSub('w', ' (up)')}</T>);
        out.push(<L key="one" plain c={ink.neutral} sw={1.4} dash="2 3" p={[[f.px(0), f.py(1)], [f.px(1), f.py(0)]]} />);
        out.push(<L key="two" plain c={ink.warn} sw={1.8} p={[[f.px(0), f.py(2)], [f.px(2), f.py(0)]]} />);
        shared.forEach((r, i) => out.push(<Mark key={`s${i}`} x={f.px(r.eta_u)} y={f.py(r.eta_w)} shape="circle" size={2.6} c={ink.neutral} />));
        ind.forEach((r, i) => out.push(<Mark key={`i${i}`} x={f.px(r.eta_u)} y={f.py(r.eta_w)} shape="square" size={3} c={ink.neutral} hollow />));
        out.push(<Mark key="fg" x={f.px(forget.eta_u)} y={f.py(forget.eta_w)} shape="cross" size={3.6} c={ink.warn} />);
        out.push(<Mark key="cl" x={f.px(ceil.eta_u)} y={f.py(ceil.eta_w)} shape="diamond" size={3.6} c={ink.shared} />);
        out.push(<T key="xl" x={f.right} y={f.bottom + 27} a="end" c={ink.shared}>user’s rate {etaSub('u')}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the rates sum to 1: above it the mismatch changes sign every trial', line: true, c: ink.neutral, dash: '2 3' },
      { name: 'the rates sum to 2: no settling above it, if both see one error and nothing is forgotten', line: true, c: ink.warn },
      { name: 'shared error, nothing forgotten: settles as the formula says', shape: 'circle', c: ink.neutral },
      { name: 'independent readings: settles with less noise', shape: 'square', c: ink.neutral, hollow: true },
      { name: `user forgets a tenth each trial: ${forget.eta_u} + ${forget.eta_w} runs away below the line`, shape: 'cross', c: ink.warn },
      { name: `ceiling on the user: ${ceil.eta_u} + ${ceil.eta_w} swings, bounded`, shape: 'diamond', c: ink.shared },
    ]} />
  </Figure>;
}

/* ------------------------------------------------- 7. one day */

export function OneDayFigure() {
  return <Figure id="one-day">
    <Canvas label={`Share of wrong letters against the standing offset of a device that was never fitted, on day 1 and on day 2 of the toy loop. ${oneDay.map(r => `Offset ${r.offset}: ${acc(r.day1.mean)} on day 1, ${acc(r.day2)} on day 2`).join('. ')}.`} height={176}>
      {E => {
        const f = frame({ E, top: 20, height: 112, x: { lo: -0.1, hi: 1.7 }, y: { lo: 0.08, hi: 0.24 }, xticks: [0, 0.4, 0.8, 1.2, 1.6], yticks: [0.1, 0.15, 0.2], xfmt: v => v.toFixed(1) });
        const out = [...f.out];
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>share of wrong letters</T>);
        out.push(<L key="l1" plain c={ink.warn} sw={1.8} p={oneDay.map(r => [f.px(r.offset), f.py(r.day1.mean)])} />);
        out.push(<L key="l2" plain c={ink.shared} sw={1.8} p={oneDay.map(r => [f.px(r.offset), f.py(r.day2)])} />);
        oneDay.forEach((r, i) => {
          out.push(<Mark key={`a${i}`} x={f.px(r.offset)} y={f.py(r.day1.mean)} shape="circle" size={3.2} c={ink.warn} />);
          out.push(<Mark key={`b${i}`} x={f.px(r.offset)} y={f.py(r.day2)} shape="square" size={3} c={ink.shared} />);
        });
        out.push(<T key="xl" x={f.right} y={f.bottom + 27} a="end" c={ink.muted}>standing offset (key-widths)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'day 1: the offset is paid for', shape: 'circle', c: ink.warn }, { name: 'day 2: the user carries most of it', shape: 'square', c: ink.shared }]} />
  </Figure>;
}

/* ------------------------------------------------- 8. the cliff */

export function CliffFigure() {
  const rows = cliff.filter(r => r.allowance === world.allowance);
  const at = rows.find(r => r.change === world.allowance), past = rows.find(r => r.change === 3);
  return <Figure id="cliff">
    <Canvas label={`Share of wrong letters over days 11 to 20 against the size of one change, with the user's allowance set to ${world.allowance} key-widths. The frozen device rises slowly to ${acc(at.frozen.mean)} at a change of ${world.allowance}, then steeply to ${acc(past.frozen.mean)} at a change of 3. Daily top-up stays near ${acc(at.topup.mean)}, the slow nudge between ${acc(rows[0].slow.mean)} and ${acc(rows[rows.length - 1].slow.mean)}, and the detector with a refit near ${acc(at.detect_refit.mean)}.`} height={186}>
      {E => {
        const f = frame({ E, top: 20, height: 122, x: { lo: 0.3, hi: 3.7 }, y: { lo: 0, hi: 1.02 }, xticks: [0.5, 1.5, 2.5, 3.5], yticks: [0, 0.5, 1], xfmt: v => v.toFixed(1), yfmt: v => (v === 0 ? '0' : v === 1 ? '1' : '.5') });
        const out = [...f.out], line = key => rows.map(r => [f.px(r.change), f.py(r[key].mean)]);
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>wrong letters, days 11 to 20</T>);
        out.push(<L key="al" plain c={ink.shared} sw={1.5} dash="3 3" p={[[f.px(world.allowance), 20], [f.px(world.allowance), f.bottom]]} />);
        out.push(<L key="fr" plain c={ink.warn} sw={2} p={line('frozen')} />);
        out.push(<L key="tp" plain c={ink.adapted} sw={1.8} p={line('topup')} />);
        out.push(<L key="sl" plain c={ink.adapted} sw={1.6} dash="5 3" p={line('slow')} />);
        rows.forEach((r, i) => {
          out.push(<Mark key={`f${i}`} x={f.px(r.change)} y={f.py(r.frozen.mean)} shape="circle" size={2.6} c={ink.warn} />);
          out.push(<Mark key={`d${i}`} x={f.px(r.change)} y={f.py(r.detect_refit.mean)} shape="diamond" size={2.4} c={ink.adapted} hollow />);
        });
        out.push(<T key="xl" x={f.right} y={f.bottom + 27} a="end" c={ink.muted}>size of the change (key-widths)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'frozen: fitted once on day 1', shape: 'circle', c: ink.warn },
      { name: 'top-up every day', line: true, c: ink.adapted },
      { name: 'slow nudge', line: true, c: ink.adapted, dash: '5 3' },
      { name: 'detector, then a 20-trial refit', shape: 'diamond', c: ink.adapted, hollow: true },
      { name: `the user's allowance, ${world.allowance} key-widths [choice]`, line: true, c: ink.shared, dash: '3 3' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------- 9. the bill */

export function BillFigure() {
  const at = offset => bill.filter(b => b.offset === offset);
  const a = at(0.8), b = at(1.6), top = 0.19, b20 = a.find(r => r.block === 20);
  return <Figure id="bill">
    <Canvas label={`What a refit at the start of every day costs, in wrong letters above a top-up with the same block, against the length of the block from 1 to 40 trials. With the user not learning during the block the cost follows the formula of the bill: at a device carrying 0.8 key-widths and a block of 20 it is ${acc(b20.refitMinusTopup.mean)} against the formula's ${acc(b20.s6)}. With the user learning during the block, the refit minus the frozen device is ${acc(b20.learnMinusFrozen.mean)}.`} height={186}>
      {E => {
        const f = frame({ E, top: 20, height: 122, x: { lo: 0.8, hi: 50, log: true }, y: { lo: 0, hi: top }, xticks: [1, 2, 5, 10, 20, 40], yticks: [0, 0.05, 0.1, 0.15] });
        const out = [...f.out];
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>extra wrong letters a day</T>);
        [[a, ink.adapted], [b, ink.neutral]].forEach(([rows, c], n) => {
          out.push(<L key={`s${n}`} plain c={c} sw={1.4} dash="2 3" p={rows.map(r => [f.px(r.block), f.py(Math.min(top, r.s6))])} />);
          rows.forEach((r, i) => {
            out.push(<Mark key={`p${n}${i}`} x={f.px(r.block)} y={f.py(Math.min(top, r.refitMinusTopup.mean))} shape="circle" size={3} c={c} />);
            out.push(<Mark key={`q${n}${i}`} x={f.px(r.block)} y={f.py(r.learnMinusFrozen.mean)} shape="square" size={2.8} c={c} hollow />);
          });
        });
        out.push(<T key="xl" x={f.right} y={f.bottom + 27} a="end" c={ink.muted}>block length (trials of 200)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'device carrying 0.8; the user does not learn in the block', shape: 'circle', c: ink.adapted },
      { name: 'device carrying 1.6; the user does not learn in the block', shape: 'circle', c: ink.neutral },
      { name: 'the same two, with the user learning in the block: refit minus the frozen device', shape: 'square', c: ink.neutral, hollow: true },
      { name: 'the bill by the formula, for each', line: true, c: ink.neutral, dash: '2 3' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------------ drawings of the objects
 * Schematic drawings of the experiment, the pathway, the motor unit, the keyboard and the
 * loops the page explains.  Neutral is biology and every paper's figure, blue the device,
 * amber the user, as on the rest of the page.  Containers holding a label are paths. */

const oval = (cx, cy, rx, ry = rx, n = 40) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / n), cy + ry * Math.sin(2 * Math.PI * i / n)]);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const Shape = ({ p, c = ink.line, fill = ink.fill, o, sw = 1.3, dash }) => <L plain close p={p} c={c} fill={fill} o={o} sw={sw} dash={dash} />;
const Caption = ({ children }) => <figcaption className="plast-caption-note">{children}</figcaption>;
/** A small postsynaptic response: a quick rise and a slower fall. */
const bump = (x0, w, base, h) => Array.from({ length: 31 }, (_, i) => { const t = i / 30, v = t < 0.15 ? 0 : (t - 0.15) / 0.85; return [x0 + w * t, base - h * (v === 0 ? 0 : 3.4 * v * Math.exp(1 - 3.4 * v) / 1)]; });

/** Section 1: what a measurement of plasticity is, drawn for the first row of the table. */
export function MeasurementFigure() {
  const b = sources.biPoo, grow = 1 + b.up / 100;
  const RECEIVER = [[-150, 26, 2.2, 2], [-100, 30, 2.4, 2], [-50, 24, 2.1, 1], [150, 22, 2.0, 1], [105, 25, 2.1, 2], [60, 18, 1.8, 1]];
  return <Figure id="measurement">
    <Canvas max={236} height={266} label={`Schematic of the first row of the table. Two neurons in a dish, each with a glass pipette sealed on its cell body: one pipette stimulates the sending cell; its axon ends in a swelling on the receiving cell's body, where the second pipette records. During pairing the receiving cell fires just after the sending one, within ${b.windowMs} milliseconds. The response recorded in the receiving cell is compared before the pairing and 20 to 30 minutes after it: it is larger by ${b.up} plus or minus ${b.upSem} per cent. The setting is cells in a dish.`}>
      {() => {
        const out = [];
        out.push(<Units key="cells">
          <Neuron at={{ x: 32, y: 46, scale: 0.8 }} axon={0} length={127} myelin={false} terminals={false} />
          <Neuron at={{ x: 152, y: 46, scale: 0.8 }} axon={10} length={34} myelin={false} terminals={false} dendrites={RECEIVER} />
          <path d={smooth(ellipse(143.2, 46, 2.4, 2.9, 0, 360, 16), true)} fill={tone.tissue} stroke={ink.text} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          <Micropipette at={{ x: 32, y: 40.4, rotate: -20 }} length={32} width={5} kind="patch" seal />
          <Micropipette at={{ x: 152, y: 40.4, rotate: 20 }} length={32} width={5} kind="patch" seal />
        </Units>);
        out.push(<T key="ls" x={38} y={14} a="start" c={ink.muted}>stimulate</T>, <T key="lr" x={138} y={14} a="end" c={ink.muted}>record</T>);
        out.push(<L key="dls" plain c={ink.axis} sw={1} p={[[36, 10], [26, 12]]} />, <L key="dlr" plain c={ink.axis} sw={1} p={[[140, 10], [158, 12]]} />);
        out.push(<T key="lpre" x={2} y={86} a="start">sending cell</T>, <T key="lpost" x={234} y={86} a="end">receiving cell</T>);
        out.push(<L key="dsyn" plain c={ink.axis} sw={1} p={[[134, 90], [142, 51]]} />);
        out.push(<T key="lsyn" x={118} y={102} c={ink.text} b>what changed: this connection</T>);
        out.push(<Shift key="rest" dy={16}>{[
          <T key="lp" x={2} y={100} a="start" c={ink.muted}>pairing</T>,
          ...[['sending', 114, 120], ['receiving', 134, 138]].flatMap(([name, y, x], i) => [
            <T key={`pn${i}`} x={62} y={y + 3} a="end">{name}</T>,
            <L key={`pl${i}`} plain c={ink.axis} sw={1.1} p={[[68, y], [230, y]]} />,
            <L key={`pk${i}`} plain c={ink.neutral} sw={2.2} p={[[x, y], [x, y - 11]]} />,
          ]),
          <L key="w1" plain c={ink.text} sw={1.2} p={[[120, 141], [120, 145], [138, 145], [138, 141]]} />,
          <T key="lw" x={129} y={158} c={ink.text} b>{`spikes within ${b.windowMs} ms`}</T>,
          <L key="bb" plain c={ink.axis} sw={1.1} p={[[20, 226], [100, 226]]} />, <L key="ba" plain c={ink.axis} sw={1.1} p={[[136, 226], [216, 226]]} />,
          <L key="r0" plain c={ink.neutral} sw={2} p={bump(20, 80, 226, 20)} />, <L key="r1" plain c={ink.neutral} sw={2} p={bump(136, 80, 226, 20 * grow)} />,
          <L key="ref" plain c={ink.axis} sw={1} dash="3 3" p={[[136, 206], [216, 206]]} />,
          <T key="lup" x={176} y={188} c={ink.text} b>{`+${b.up} ± ${b.upSem}%`}</T>,
          <T key="lb" x={60} y={240}>before</T>, <T key="la" x={176} y={240}>20 to 30 min later</T>,
        ]}</Shift>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic of the first row of the table [source: <a href="#ref-bipoo">Bi and Poo 1998</a>, in a dish], with two neurons drawn smaller than the pipettes would make them look. Each of the five parts has its place: what changed is the connection where the sending cell’s axon ends on the receiving cell; by how much is the growth of the recorded response (+{b.up} ± {b.upSem}%, standard error, {b.upN} pairs); the {b.windowMs} ms is how close the two spikes of the pairing had to be; the change was still there when read 20 to 30 min later; and the whole drawing is a dish, not a brain. The response is drawn to that ratio; its shape is ours.</Caption>
  </Figure>;
}

/** Section 3: the pathway from a sense to a muscle, with a device at each end. */
export function PathwayFigure() {
  const cord = { x: 196, y: 120, scale: 0.6, flip: true }, nerveLen = 10;
  const nEnd = cordPoint('nerveEnd', cord, { nerve: nerveLen });
  const motor = rootPath('ventral', cord, { index: 0, nerve: nerveLen }), sensory = rootPath('dorsal', cord, { nerve: nerveLen });
  // the mixed nerve divides: a sensory branch up to the skin, a motor branch down to the muscle
  const sBranch = [[nEnd[0] + 1, nEnd[1] - 1], [nEnd[0] - 14, nEnd[1] - 22], [104, 60], [60, 56], [40, 50]];
  const mBranch = [[nEnd[0] + 1, nEnd[1] + 1], [nEnd[0] - 16, nEnd[1] + 20], [112, 156], [84, 160]];
  const receptors = [10, 20, 30, 40];
  const toLine = pts => pts.map(([x, y]) => [x, y]);
  return <Figure id="pathway">
    <Canvas max={236} height={248} label="Schematic, not to scale. A pathway: touch receptors in the skin (or the eye) send many sensory fibres along a nerve into the dorsal root of the spinal cord, cut across, and on up to the brain; a motor neuron in the cord's ventral horn sends its motor axon out through the ventral root and down the nerve to a junction on a muscle. A device can stand at the sensing end, a cuff electrode round the sensory branch, or at the acting end, a cuff round the motor branch. The sensing end asks for many channels, a delay partly spent, and a signal that changes. The acting end asks for a slow, graded command.">
      {() => {
        const out = [];
        out.push(<Units key="body">
          <SkinLayers x0={2} x1={48} top={24} epidermis={2} dermis={8} fat={7} />
          <BrainLateral at={{ x: 172, y: 2, scale: 0.5 }} />
          <path d={smooth([[196, 101], [204, 80], [208, 54]])} fill="none" stroke={tone.outline} strokeWidth={1.1} strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
          <PeripheralNerve at={{}} points={sBranch} r={3.2} fascicles={2} vessel={false} />
          <PeripheralNerve at={{}} points={mBranch} r={3.2} fascicles={2} vessel={false} />
          <SpinalCordCross at={cord} roots="right" nerve={nerveLen} motorColour={ink.neutral} active={0} />
          <MuscleBelly from={[6, 178]} to={[106, 182]} width={30} />
          <NerveTerminal from={[84, 160]} bare={[74, 164]} surface={168.2} x0={62} x1={78} boutons={4} />
          {/* receptor endings in the dermis, each with its fibre down into the nerve */}
          {receptors.map((x, i) => <g key={i}>
            <path d={smooth([[x, 31], [x + 2, 40], [36 + i * 0.8, 47 + i * 1.2], [44, 50 + (i - 1.5) * 1.1]])} fill="none" stroke={ink.neutral} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <path d={smooth(ellipse(x, 29.5, 1.4, 2.2, 0, 360, 12), true)} fill={tone.white} stroke={ink.neutral} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
          </g>)}
          <path d={smooth([...toLine(sBranch).reverse(), ...sensory.slice(1)])} fill="none" stroke={ink.neutral} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
          <path d={smooth([...motor, ...toLine(mBranch).slice(1)])} fill="none" stroke={ink.neutral} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
          <NerveCuff at={{ x: 82, y: 58.2, rotate: -5 }} r={3.2} length={14} contacts={2} lead={8} contactColour={ink.adapted} silicone={ink.adapted} />
          <NerveCuff at={{ x: 110, y: 156.5, rotate: -8 }} r={3.2} length={14} contacts={2} lead={8} contactColour={ink.adapted} silicone={ink.adapted} />
        </Units>);
        out.push(<T key="lskin" x={2} y={14} a="start" c={ink.muted}>skin (or eye)</T>, <T key="lfib" x={2} y={70} a="start">many sensory</T>, <T key="lfib2" x={2} y={82} a="start">fibres</T>);
        out.push(<T key="lbr" x={166} y={20} a="end">brain</T>);
        out.push(<T key="lcord" x={234} y={182} a="end" c={ink.muted}>spinal cord</T>);
        out.push(<T key="lmn" x={234} y={160} a="end">motor neuron</T>);
        out.push(<L key="dmn" plain c={ink.axis} sw={1} p={[[192, 148], [cordPoint('motorNeuron', cord)[0] + 0.5, cordPoint('motorNeuron', cord)[1] + 1.5]]} />);
        out.push(<T key="lax" x={150} y={200} a="start">motor axon</T>);
        out.push(<L key="dax" plain c={ink.axis} sw={1} p={[[156, 190], [128, 154]]} />);
        out.push(<T key="lmus" x={2} y={206} a="start" c={ink.muted}>muscle</T>, <T key="lj" x={20} y={158} a="start">junction</T>);
        out.push(<L key="dj" plain c={ink.axis} sw={1} p={[[62, 160], [68, 165]]} />);
        out.push(<T key="ld1" x={92} y={40} a="start" c={ink.adapted} b>device</T>);
        out.push(<T key="ld2" x={98} y={146} a="end" c={ink.adapted} b>device</T>);
        out.push(<T key="s0" x={2} y={98} a="start" c={ink.text} b>the sensing end asks:</T>);
        ['many channels,', 'a delay partly spent,', 'a signal that changes'].forEach((t, i) => out.push(<T key={`s${i + 1}`} x={2} y={110 + 12 * i} a="start">{t}</T>));
        out.push(<T key="a0" x={2} y={230} a="start" c={ink.text} b>the acting end asks:</T>, <T key="a1" x={2} y={242} a="start">a slow, graded command</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, not to scale; the spinal cord is drawn cut across, with the nerve’s roots in the plane of the cut. Signals run clockwise: from the receptors in the skin along many sensory fibres into the spinal cord and up to the brain, then from a motor neuron in the cord’s ventral horn along its motor axon to the junction with the muscle. A device (blue, drawn as a cuff electrode) meets the pathway at one of two places: round the sensory fibres, the sensing end, or round the motor axon, the acting end.</Caption>
  </Figure>;
}

/** Section 4: two motor units, and force built in steps as they join. */
export function MotorUnitFigure() {
  const fibres = [16, 28, 40, 52, 64, 76, 88, 100], unit1 = [1, 4, 6], unit2 = [0, 2, 3, 5, 7], fx0 = 140, fx1 = 232;
  return <Figure id="motor-unit">
    <Canvas max={236} height={236} label="Schematic, no values. Two motor units: a small motor neuron whose axon branches to three muscle fibres scattered through the muscle, each branch ending in a junction on its fibre, and a larger motor neuron whose axon branches to five others. Below, force against time: nothing, then a step when the small unit joins, then a larger step when the large unit joins, then a further rise when the same units are driven faster.">
      {() => {
        const out = [];
        const unit = (key, sy, list, scale, dash) => {
          const bx = 126, ends = list.map((k, j) => [(fx0 + fx1) / 2 + (j - (list.length - 1) / 2) * 12 + (k % 2) * 3, fibres[k] - 3]);
          return <g key={key}>
            <Neuron at={{ x: 102, y: sy, scale }} axon={0} length={(bx - 102) / scale - 9} myelin={false} terminals={false} />
            {ends.map(([x, y], j) => <g key={j}>
              <path d={smooth([[bx, sy], [bx + (x - bx) * 0.5, sy + (y - sy) * 0.7], [x, y - 1.4]])} fill="none" stroke={ink.neutral} strokeWidth={1.2} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
              <path d={[-2.2, 0, 2.2].map(u => `M${x + u + 1.3} ${y}a1.3 1 0 1 0 -2.6 0a1.3 1 0 1 0 2.6 0`).join('')} fill={tone.tissue} stroke={ink.neutral} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
            </g>)}
          </g>;
        };
        out.push(<Units key="units">
          {fibres.map((y, i) => <StriatedFibre key={`f${i}`} x0={fx0} x1={fx1} y={y} r={3.2} pitch={2.6} nuclei={false} />)}
          {unit('u1', 32, unit1, 0.5)}
          {unit('u2', 84, unit2, 0.78, '4 2')}
        </Units>);
        out.push(<T key="l1" x={4} y={30} a="start" c={ink.text} b>unit 1</T>, <T key="l1b" x={4} y={42} a="start" c={ink.muted}>small cell</T>);
        out.push(<T key="l2" x={4} y={82} a="start" c={ink.text} b>unit 2</T>, <T key="l2b" x={4} y={94} a="start" c={ink.muted}>larger cell</T>);
        out.push(<T key="lm" x={186} y={120}>muscle fibres</T>);
        // force in steps
        const left = 24, right = 226, base = 214, s1 = 3, s2 = 8, unitH = 7.5, y = n => base - unitH * n;
        const t1 = 70, t2 = 130, t3 = 180;
        out.push(<L key="axes" plain c={ink.axis} sw={1.2} p={[[left, 140], [left, base], [right, base]]} />);
        out.push(<L key="F" plain c={ink.neutral} sw={2.2} p={[[left, base], [t1, base], [t1, y(s1)], [t2, y(s1)], [t2, y(s2)], [t3, y(s2)], [t3 + 30, y(s2 + 2)], [right, y(s2 + 2)]]} />);
        out.push(<T key="lf" x={left + 4} y={146} a="start" c={ink.muted}>force</T>);
        out.push(<T key="lj1" x={t1 + 30} y={y(s1) - 5}>unit 1</T>);
        out.push(<T key="lj2" x={t2 + 25} y={y(s2) - 5}>+ unit 2</T>);
        out.push(<T key="lt" x={right} y={base + 14} a="end" c={ink.muted}>time →</T>);
        out.push(<T key="lfast" x={(left + t1) / 2 + 6} y={base + 14} c={ink.muted}>none</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, no values. Each motor unit is one motor neuron and the striated muscle fibres its axon reaches, each through one junction (a cluster of terminal swellings on the fibre), scattered among other units’ fibres; real units have hundreds of fibres, and the fibres are drawn short. Force comes in steps as units join (drawn in proportion to the three and five fibres here; the small unit joins first, the order measured in people and drawn in the next figure), and rises further when the same units are driven faster (the last rise).</Caption>
  </Figure>;
}

/** Section 4 (Milner-Brown and colleagues; De Luca and Hostage): units join smallest first, and the
 *  earliest fire fastest.  Schematic: the force trace and the spike times are drawn, not data. */
export function RecruitmentFigure() {
  const left = 20, right = 228, t0 = 0.08, t1 = 0.55, top = 22, bottom = 62;
  const force = t => (t < t0 ? 0 : t > t1 ? 1 : (t - t0) / (t1 - t0)), x = t => left + (right - left) * t, fy = f => bottom - (bottom - top) * f;
  const units = [{ name: 'unit 1: small, joins first', thr: 0.12, r0: 11, r1: 30 }, { name: 'unit 2: larger, joins later', thr: 0.45, r0: 6, r1: 15 }, { name: 'unit 3: largest, joins last', thr: 0.82, r0: 4, r1: 8 }];
  // spike times: integrate the rate, which rises with force above the unit's threshold
  const spikes = u => { const out = []; let phase = 0.999; for (let i = 0; i <= 2000; i += 1) { const t = i / 2000, f = force(t); if (f < u.thr) continue; phase += (u.r0 + (u.r1 - u.r0) * (f - u.thr) / (1 - u.thr)) / 2000 * 2.2; if (phase >= 1) { out.push(t); phase -= 1; } } return out; };
  const joinAt = u => t0 + u.thr * (t1 - t0);
  return <Figure id="recruitment">
    <Canvas max={236} height={176} label="Schematic, no values. Above: force against time, rising steadily and then held. Three triangles on the force trace mark where three motor units join: unit 1, a small one, at the lowest force; unit 2 later; unit 3, the largest, near the top. Below, each unit's spikes as ticks: unit 1 starts first and fires fastest, unit 3 starts last and fires slowest; at every moment the units that joined earlier fire faster.">
      {() => {
        const out = [];
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 6], [left, bottom], [right, bottom]]} />);
        out.push(<L key="F" plain c={ink.neutral} sw={2.2} p={Array.from({ length: 61 }, (_, i) => { const t = i / 60; return [x(t), fy(force(t))]; })} />);
        out.push(<T key="lf" x={left + 4} y={12} a="start" c={ink.muted}>force, rising and then held</T>);
        units.forEach((u, i) => {
          const tx = x(joinAt(u)), ty = fy(u.thr);
          out.push(<Mark key={`m${i}`} x={tx} y={ty + 5} shape="triangle" size={2.6} c={ink.neutral} />);
          out.push(<T key={`n${i}`} x={tx - 6} y={ty - 6} a="end" c={ink.text}>{String(i + 1)}</T>);
          const y = 84 + 30 * i;
          out.push(<T key={`u${i}`} x={4} y={y} a="start" c={i === 0 ? ink.text : ink.muted}>{u.name}</T>);
          spikes(u).forEach((t, k) => out.push(<L key={`s${i}-${k}`} plain c={ink.neutral} sw={1.3} p={[[x(t), y + 5], [x(t), y + 16]]} />));
        });
        out.push(<T key="lt" x={right} y={172} a="end" c={ink.muted}>time →</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, no values: the force trace and the spike times are drawn, not recorded. It shows the two findings of the text: units join in order of size, smallest first, as Milner-Brown and colleagues found in one hand muscle of three men [source: <a href="#ref-milnerbrown">Milner-Brown, Stein and Yemm 1973</a>], and a unit that joined earlier fires faster than a later one at every force, as De Luca and Hostage found in three muscles of six people [source: <a href="#ref-deluca">De Luca and Hostage 2010</a>]. Real muscles have tens to hundreds of units, and the rates rise less evenly.</Caption>
  </Figure>;
}

/** Section 5 (Smith, Ghazizadeh and Shadmehr 2006): two processes in one learner.  Computed here
 *  from the paper's illustrative values: learn, unlearn briefly, then hold the error at zero. */
export function TwoProcessFigure() {
  const Af = 0.92, Bf = 0.03, As = 0.996, Bs = 0.004, learn = 200, clamp = 150, rows = [];
  let xf = 0, xs = 0, unlearn = 0;
  for (let t = 0; t < learn; t += 1) { const e = 1 - xf - xs; xf = Af * xf + Bf * e; xs = As * xs + Bs * e; rows.push([xf, xs]); }
  while (xf + xs > 0) { const e = -1 - xf - xs; xf = Af * xf + Bf * e; xs = As * xs + Bs * e; rows.push([xf, xs]); unlearn += 1; }
  for (let t = 0; t < clamp; t += 1) { xf *= Af; xs *= As; rows.push([xf, xs]); }
  const n = rows.length, left = 8, right = 228, top = 34, bottom = 132, lo = -0.35, hi = 0.6;
  const x = i => left + (right - left) * i / (n - 1), y = v => bottom - (bottom - top) * (v - lo) / (hi - lo);
  const peak = Math.max(...rows.slice(learn + unlearn).map(([a, b]) => a + b));
  return <Figure id="two-process">
    <Canvas max={236} height={150} label={`One learner made of two processes, computed from the illustrative values of Smith, Ghazizadeh and Shadmehr 2006. ${learn} trials of learning, then ${unlearn} trials of unlearning until the net correction is back at zero, then ${clamp} trials with the error held at zero. The fast process learns and forgets quickly, the slow one learns and forgets slowly. At the end of unlearning the fast process is negative and the slow one positive; with the error held at zero the fast one fades first, so the net correction comes back by itself, to about ${peak.toFixed(2)} of the disturbance.`}>
      {() => {
        const out = [], xu = x(learn), xc = x(learn + unlearn);
        out.push(<L key="b1" plain c={ink.axis} sw={1} dash="2 3" p={[[xu, top - 4], [xu, bottom]]} />, <L key="b2" plain c={ink.axis} sw={1} dash="2 3" p={[[xc, top - 4], [xc, bottom]]} />);
        out.push(<T key="p1" x={(left + xu) / 2} y={12} c={ink.muted}>learn</T>);
        out.push(<T key="p3" x={(xc + right) / 2} y={12} c={ink.muted}>error held at 0</T>);
        out.push(<T key="p2" x={xu - 2} y={25} a="end" c={ink.muted}>unlearn ↘</T>);
        out.push(<L key="zero" plain c={ink.axis} sw={1.2} p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<L key="fast" plain c={ink.muted} sw={1.6} dash="5 3" p={rows.map(([a], i) => [x(i), y(a)])} />);
        out.push(<L key="slow" plain c={ink.neutral} sw={1.6} dash="1.5 2.5" p={rows.map(([, b], i) => [x(i), y(b)])} />);
        out.push(<L key="net" plain c={ink.shared} sw={2.4} p={rows.map(([a, b], i) => [x(i), y(a + b)])} />);
        out.push(<T key="reb" x={(xc + right) / 2 + 6} y={y(0.42)} c={ink.shared} b>it comes back</T>);
        out.push(<T key="lt" x={right} y={146} a="end" c={ink.muted}>trials →</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the net correction, what the movement shows', line: true, c: ink.shared },
      { name: 'the fast process: learns much from each error, forgets quickly', line: true, c: ink.muted, dash: '5 3' },
      { name: 'the slow process: learns little, keeps it', line: true, c: ink.neutral, dash: '1.5 2.5' },
    ]} />
    <Caption>Computed here [ours] from the two-process model with the values the paper uses to illustrate it (fast: keeps 0.92 of its state per trial and learns 0.03 of each error; slow: keeps 0.996 and learns 0.004), which it calls arbitrary [source: <a href="#ref-smith">Smith, Ghazizadeh and Shadmehr 2006</a>]. The disturbance is 1 while learning and −1 while unlearning. The rebound needs only that the fast process learn more and forget faster than the slow one. The paper’s volunteers, reaching in a force field, showed it.</Caption>
  </Figure>;
}

/** Section 4 (Mannard and Stein): random pulses in, smooth force out. */
export function SmoothingFigure() {
  const r = dots(14, 73).map(([a]) => a).sort((a, b) => a - b);
  return <Figure id="smoothing">
    <Canvas max={236} height={120} label="Schematic, no values. Pulses at random times are given to the nerve of a cat's calf muscle; the force the muscle makes is a smooth curve that rises and falls slowly, without the sharp edges of the pulses.">
      {E => {
        const out = [], left = 8, right = 228, x = t => left + (right - left) * t, tau = 0.035;
        out.push(<T key="l1" x={2} y={12} a="start" c={ink.muted}>pulses at random times, to the nerve</T>);
        r.forEach((t, i) => out.push(<L key={`p${i}`} plain c={ink.neutral} sw={1.6} p={[[x(t), 34], [x(t), 20]]} />));
        out.push(<L key="b1" plain c={ink.axis} sw={1} p={[[left, 34], [right, 34]]} />);
        out.push(<T key="l2" x={2} y={52} a="start" c={ink.muted}>force of the muscle, smoothed</T>);
        const f = t => r.reduce((s, ti) => { const d = (t - ti) / tau; return s + (d > 0 ? d * Math.exp(1 - d) : 0); }, 0);
        const pts = Array.from({ length: 121 }, (_, i) => i / 120), peak = Math.max(...pts.map(f));
        out.push(<L key="b2" plain c={ink.axis} sw={1} p={[[left, 104], [right, 104]]} />);
        out.push(<L key="F" plain c={ink.neutral} sw={2} p={pts.map(t => [x(t), 104 - 42 * f(t) / peak])} />);
        out.push(<T key="lt" x={right} y={117} a="end" c={ink.muted}>time →</T>);
        return out;
      }}
    </Canvas>
    <Caption>Drawn, not measured: the curve’s time scale is ours [choice]; the paper’s own chart puts the muscle’s natural frequency at roughly 2 to 8 Hz, according to the drive (see the text). It shows only the kind of response the abstract reports, a second-order system near critical damping that is “much less responsive” to the fast parts of single spikes.</Caption>
  </Figure>;
}

/** Section 4 (Krasoulis and colleagues): the same decoder scored off line and in the loop. */
export function TwoScoresFigure() {
  const k = sources.krasoulis;
  return <Figure id="two-scores">
    <Canvas max={236} height={150} label={`Schematic of two ways to score one decoder. Off line: recorded muscle signals go into the decoder and its predicted finger positions are compared with recorded ones, giving a fit score. In the loop: a person's muscle signals go into the decoder, which drives a prosthetic hand; the person sees the hand and changes how they use their muscles; the score is how well postures are matched. Across ${k.n} people the two scores showed no clear relation, p = ${k.p}.`}>
      {() => {
        const out = [], bx = (key, x, y, text, c) => { out.push(<Shape key={key} p={box(x, y, 66, 20)} c={c} fill={c} o={0.12} sw={1.3} />); out.push(<T key={`${key}t`} x={x + 33} y={y + 14} c={c === ink.line ? ink.neutral : c}>{text}</T>); };
        out.push(<T key="ha" x={2} y={10} a="start" c={ink.text} b>off line</T>);
        bx('a1', 2, 16, 'recorded', ink.line); bx('a2', 85, 16, 'decoder', ink.adapted); bx('a3', 168, 16, 'fit score', ink.line);
        out.push(<L key="aa1" c={ink.line} sw={1.3} p={[[69, 26], [84, 26]]} />, <L key="aa2" c={ink.line} sw={1.3} p={[[152, 26], [167, 26]]} />);
        out.push(<T key="hb" x={2} y={58} a="start" c={ink.text} b>in the loop</T>);
        bx('b1', 2, 64, 'person', ink.shared); bx('b2', 85, 64, 'decoder', ink.adapted); bx('b3', 168, 64, 'hand', ink.line);
        out.push(<L key="ba1" c={ink.line} sw={1.3} p={[[69, 74], [84, 74]]} />, <L key="ba2" c={ink.line} sw={1.3} p={[[152, 74], [167, 74]]} />);
        out.push(<L key="loop" c={ink.shared} sw={1.4} p={[[201, 85], [201, 98], [35, 98], [35, 86]]} />);
        out.push(<T key="ll" x={118} y={112} c={ink.shared}>sees the hand, adapts</T>);
        out.push(<L key="lmA" c={ink.line} sw={1.2} head={4} p={[[201, 98], [201, 118]]} />);
        out.push(<T key="lm" x={201} y={130} c={ink.muted}>match score</T>);
        out.push(<T key="lr" x={2} y={146} a="start" c={ink.text} b>{`the two scores: p = ${k.p}, ${k.n} people`}</T>);
        return out;
      }}
    </Canvas>
    <Caption>The decoder (blue) is the same in both rows and was trained once. Off line it is judged against recordings; in the loop the person (amber) is part of the system and changes with use. The paper found “a very weak, non-significant” relation between the two scores (p = {k.p}, n = {k.n}) [source: <a href="#ref-krasoulis">Krasoulis and colleagues 2019</a>; person].</Caption>
  </Figure>;
}

/** Section 5: the keyboard toy as lengths along one row of keys. */
export function KeyGeometryFigure() {
  const p = 0.8, u = 0.35, w = 0.2, m = p - u - w, tol = world.tolerance;
  return <Figure id="key-geometry">
    <Canvas max={236} height={186} label={`The keyboard toy as lengths. Three keys, each one key-width wide. The thumb aims off the key's centre by the user's correction u, lands the standing offset p away from where it aimed, and the device has moved its idea of the centre by w. The mismatch m is the distance from the device's centre to where the thumb lands, p minus u minus w. A letter is wrong when m is more than the tolerance, plus or minus ${tol} key-width. Drawn with p = ${p}, u = ${u}, w = ${w}, so m = ${m.toFixed(2)}.`}>
      {() => {
        const out = [], kw = 60, c0 = 118, X = v => c0 + kw * v, aim = -u, land = -u + p;
        ['R', 'T', 'Y'].forEach((ch, i) => { out.push(<Shape key={`k${i}`} p={box(28 + kw * i + 2, 12, kw - 4, 28)} c={ink.line} fill={ink.neutral} o={i === 1 ? 0.16 : 0.06} sw={1.3} />); out.push(<T key={`kc${i}`} x={58 + kw * i} y={30} c={ink.muted}>{ch}</T>); });
        out.push(<L key="vc" plain c={ink.neutral} sw={1} dash="2 2" p={[[X(0), 42], [X(0), 160]]} />);
        out.push(<L key="vw" plain c={ink.adapted} sw={1} dash="2 2" p={[[X(w), 104], [X(w), 160]]} />);
        out.push(<L key="vl" plain c={ink.shared} sw={1} dash="1 2" p={[[X(land), 88], [X(land), 160]]} />);
        out.push(<L key="au" c={ink.shared} sw={1.8} head={4.5} p={[[X(0), 60], [X(aim), 60]]} />);
        out.push(<L key="ap" c={ink.neutral} sw={1.8} head={4.5} p={[[X(aim), 80], [X(land), 80]]} />);
        out.push(<L key="aw" c={ink.adapted} sw={1.8} head={4.5} p={[[X(0), 100], [X(w), 100]]} />);
        out.push(<L key="am" c={ink.text} sw={1.8} head={4.5} p={[[X(w), 120], [X(land), 120]]} />);
        out.push(<T key="lu" x={92} y={64} a="end" c={ink.shared}>aim shift u</T>);
        out.push(<T key="lp" x={92} y={84} a="end">offset p</T>);
        out.push(<T key="lw" x={92} y={104} a="end" c={ink.adapted}>device shift w</T>);
        out.push(<T key="lm" x={92} y={124} a="end" c={ink.text} b>mismatch m</T>);
        out.push(<C key="thumb" x={X(land)} y={160} r={3} c={ink.shared} fill={ink.shared} sw={1} />);
        out.push(<L key="tb" plain c={ink.adapted} sw={1.3} p={[[X(w - tol), 140], [X(w - tol), 146], [X(w + tol), 146], [X(w + tol), 140]]} />);
        out.push(<T key="lt" x={X(w)} y={176} c={ink.adapted}>{`tolerance ±${tol} key-width`}</T>);
        out.push(<T key="lkc" x={X(0) - 4} y={52} a="end" c={ink.muted}>key centre</T>);
        return out;
      }}
    </Canvas>
    <Caption>{`Lengths in key-widths, drawn with p = ${p}, u = ${u} and w = ${w} [choice], so m = p − u − w = ${m.toFixed(2)}: the thumb (amber dot) lands inside the tolerance around the device’s centre (blue bracket), and the letter is right. The user shortens m by moving the aim (u), the device by moving its centre (w); both read the same m.`}</Caption>
  </Figure>;
}

/** Section 6: what each policy does to the device, day by day. */
export function ScheduleFigure() {
  const rows = [['frozen', [1]], ['refit', [1, 2, 3, 4]], ['top-up', [1, 2, 3, 4]], ['detector', [3]], ['slow nudge', []]];
  return <Figure id="schedule">
    <Canvas max={236} height={150} label={`The policies over four days. Each day is ${world.trials} trials, and a block is ${world.block} of them. The frozen device has one block with the device off on day 1 and nothing after. The refit on a schedule has a block with the device off at the start of every day. The top-up has the same daily block with the device left on. The detector refits, with the device off, whenever the mean of its recent errors passes a threshold, at any point in a day; drawn once, on day 3. The slow nudge has no block and moves the device a little on every trial.`}>
      {() => {
        const out = [], x0 = 72, dw = 40, bw = dw * world.block / world.trials;
        [1, 2, 3, 4].forEach(d => out.push(<T key={`d${d}`} x={x0 + dw * (d - 0.5)} y={10} c={ink.muted}>{`day ${d}`}</T>));
        rows.forEach(([name, days], i) => {
          const y = 28 + 22 * i;
          out.push(<T key={`n${i}`} x={2} y={y + 4} a="start">{name}</T>);
          [1, 2, 3, 4].forEach(d => {
            const a = x0 + dw * (d - 1) + 1, z = a + dw - 3, at = name === 'detector' ? a + 0.4 * dw : a;
            out.push(<L key={`t${i}${d}`} plain c={ink.line} sw={1.2} p={[[a, y], [z, y]]} />);
            if (days.includes(d) && name !== 'top-up') out.push(<Shape key={`b${i}${d}`} p={box(at, y - 6, bw, 12)} c={ink.warn} fill={ink.warn} o={0.35} sw={1} />);
            if (days.includes(d) && name === 'top-up') out.push(<Shape key={`b${i}${d}`} p={box(a, y - 6, bw, 12)} c={ink.adapted} fill={ink.adapted} o={0.35} sw={1} />);
            if (name === 'slow nudge') for (let k = 0; k < 8; k += 1) out.push(<L key={`s${i}${d}${k}`} plain c={ink.adapted} sw={1.1} p={[[a + 2 + 4.5 * k, y - 4], [a + 2 + 4.5 * k, y + 4]]} />);
          });
        });
        out.push(<T key="f" x={2} y={146} a="start" c={ink.muted}>{`a day: ${world.trials} trials; a block: ${world.block}`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a calibration block with the device off: the user meets the whole mismatch', shape: 'square', c: ink.warn },
      { name: 'a block with the device left on: the block’s mean error is added', shape: 'square', c: ink.adapted },
      { name: 'the slow nudge: a small move on every trial (ticks)', line: true, c: ink.adapted },
    ]} />
    <Caption>{`When the detector fires is decided by the errors of each run; the one block on day 3 is only an example. In the worked case it fired ${policies.detectRefit20.fires.toFixed(1)} times in 20 days on average [ours].`}</Caption>
  </Figure>;
}

/** Section 4: what the user has learned stays in the user. */
export function KeptFigure() {
  const g = sources.ganguly, a = sources.avraham;
  return <Figure id="kept">
    <Canvas max={236} height={232} label={`Two findings. Above, a timeline of a monkey's cursor control, no values: with the learned decoder, performance stable after day ${g.stableDay}; a newly trained decoder swapped in, performance drops; the old decoder put back, control resumes rapidly. Below, volunteers' reaches after the disturbance was taken away: the after-effect was ${a.ratio1} of the late learning in the first block, interval ${a.ratio1Lo.toFixed(2)} to ${a.ratio1Hi.toFixed(2)}, and ${a.ratio2} in the second, ${a.ratio2Lo.toFixed(2)} to ${a.ratio2Hi.toFixed(2)}.`}>
      {() => {
        const out = [];
        // the decoder swap
        out.push(<T key="h1" x={2} y={10} a="start" c={ink.text} b>a decoder swapped (monkeys)</T>);
        const left = 8, right = 228, base = 92, top = 24, x1 = 100, x2 = 160;
        [[left, x1, 'learned'], [x1, x2, 'new'], [x2, right, 'learned']].forEach(([a0, a1, n], i) => {
          out.push(<L key={`p${i}`} plain c={ink.adapted} sw={1} p={[[a0 + 2, 100], [a1 - 2, 100]]} />);
          out.push(<T key={`pn${i}`} x={(a0 + a1) / 2} y={112} c={ink.adapted}>{n}</T>);
        });
        out.push(<L key="b" plain c={ink.axis} sw={1.1} p={[[left, base], [right, base]]} />);
        out.push(<L key="perf" plain c={ink.shared} sw={2.2} p={[[left, base - 10], [40, base - 40], [70, top + 14], [x1, top + 14], [x1 + 8, base - 16], [x2, base - 20], [x2 + 8, top + 16], [right, top + 14]]} />);
        out.push(<T key="ls" x={58} y={top + 8} c={ink.muted}>{`stable after day ${g.stableDay}`}</T>);
        out.push(<T key="ld" x={130} y={base - 24} c={ink.muted}>drops</T>);
        out.push(<T key="lr" x={196} y={top + 8} c={ink.muted}>resumes</T>);
        out.push(<T key="ly" x={2} y={128} a="start" c={ink.muted}>amber: control; blue: decoder in use</T>);
        // Avraham's after-effect
        out.push(<T key="h2" x={2} y={150} a="start" c={ink.text} b>after the disturbance (people)</T>);
        const l = 96, r = 224, X = v => l + (r - l) * v;
        out.push(<T key="ll" x={2} y={169} a="start">late learning</T>);
        out.push(<R key="bl" x={l} y={161} w={X(1) - l} h={10} c={ink.shared} fill={ink.shared} o={0.25} sw={1} r={1} />);
        [[a.ratio1, a.ratio1Lo, a.ratio1Hi, 'block 1', 189], [a.ratio2, a.ratio2Lo, a.ratio2Hi, 'block 2', 209]].forEach(([v, lo, hi, n, y], i) => {
          out.push(<T key={`al${i}`} x={2} y={y} a="start">{`after, ${n}`}</T>);
          out.push(<R key={`ab${i}`} x={l} y={y - 8} w={X(v) - l} h={10} c={ink.shared} fill={ink.shared} o={0.6} sw={1} r={1} />);
          out.push(<L key={`ai${i}`} plain c={ink.text} sw={1.4} p={[[X(lo), y - 3], [X(hi), y - 3]]} />);
        });
        out.push(<T key="lv" x={r} y={228} a="end" c={ink.muted}>{`${a.ratio1} and ${a.ratio2} of late learning`}</T>);
        return out;
      }}
    </Canvas>
    <Caption>Above, Ganguly and Carmena’s finding as a timeline, no values: the decoder (blue) is the device, the control (amber) the user’s [source: <a href="#ref-ganguly">Ganguly and Carmena 2009</a>; animal, two monkeys]. Below, Avraham and colleagues’ after-effect as a share of the late learning, with the intervals as printed (the line on each bar) [source: <a href="#ref-avraham">Avraham and colleagues 2021</a>; person, 16 volunteers].</Caption>
  </Figure>;
}
