import { Canvas, C, etaSub, Figure, ink, Key, L, Mark, R, T, Tc } from './PlasticityShared.jsx';
import { bill, cliff, oneDay, rates, world } from '../../../data/plasticity-results.js';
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

export function EndsFigure() {
  const names = ['skin, eye', 'nerve', 'brain', 'nerve', 'muscle'];
  return <Figure id="ends">
    <Canvas label="A pathway drawn from left to right: skin or eye, nerve, brain, nerve, muscle. The first two form the sensing end, the last two the acting end. The sensing end asks a device for many channels, for a delay that the sense has partly spent already, and for a signal that keeps changing. The acting end asks for a slow, graded command into a muscle whose response moves." height={150}>
      {E => {
        const left = 30, right = E - 30, step = (right - left) / 4, x = i => left + i * step, y = 40, out = [];
        for (let i = 0; i < 4; i += 1) out.push(<L key={`ar${i}`} c={ink.line} sw={1.5} p={[[x(i) + 7, y], [x(i + 1) - 7, y]]} />);
        names.forEach((name, i) => {
          out.push(<C key={`n${i}`} x={x(i)} y={y} r={4.6} c={ink.neutral} fill={ink.fill} sw={2} />);
          out.push(<Tc key={`l${i}`} x={x(i)} y={y - (i % 2 ? 23 : 11)} c={ink.muted} lo={1} hi={E - 1}>{name}</Tc>);
        });
        out.push(<L key="b1" plain c={ink.neutral} sw={1.4} p={[[x(0) - 6, y + 12], [x(0) - 6, y + 17], [x(1) + 6, y + 17], [x(1) + 6, y + 12]]} />);
        out.push(<L key="b2" plain c={ink.neutral} sw={1.4} p={[[x(3) - 6, y + 12], [x(3) - 6, y + 17], [x(4) + 6, y + 17], [x(4) + 6, y + 12]]} />);
        out.push(<Tc key="e1" x={(x(0) + x(1)) / 2} y={y + 31} c={ink.text} b lo={1} hi={E - 1}>the sensing end</Tc>);
        out.push(<Tc key="e2" x={(x(3) + x(4)) / 2} y={y + 31} c={ink.text} b lo={1} hi={E - 1}>the acting end</Tc>);
        out.push(<T key="s1" x={4} y={y + 52} a="start" c={ink.neutral}>sensing asks: many channels, a delay</T>);
        out.push(<T key="s2" x={4} y={y + 64} a="start" c={ink.neutral}>partly spent, a signal that changes</T>);
        out.push(<T key="a1" x={4} y={y + 84} a="start" c={ink.neutral}>acting asks: a slow, graded command</T>);
        out.push(<T key="a2" x={4} y={y + 96} a="start" c={ink.neutral}>into a muscle whose response moves</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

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
    <Canvas label={`Two squares of one square centimetre each. The fingertip's square holds ${tip} dots and the palm's ${palm}: the estimated number of touch-sensitive nerve fibres ending in each.`} height={150}>
      {E => {
        const side = Math.min(100, (E - 28) / 2), gap = E - 2 * side - 16, x1 = 8, x2 = 8 + side + gap, top = 30, out = [];
        [[x1, tip, 'fingertip', 11], [x2, palm, 'palm', 29]].forEach(([x, n, name, seed]) => {
          out.push(<Tc key={`n${name}`} x={x + side / 2} y={12} c={ink.text} b lo={1} hi={E - 1}>{name}</Tc>);
          out.push(<Tc key={`c${name}`} x={x + side / 2} y={24} c={ink.muted} lo={1} hi={E - 1}>{`${n} per cm²`}</Tc>);
          out.push(<R key={`r${name}`} x={x} y={top} w={side} h={side} c={ink.axis} sw={1.2} r={1} />);
          dots(n, seed).forEach(([a, b], i) => out.push(<C key={`d${name}${i}`} x={x + 3 + a * (side - 6)} y={top + 3 + b * (side - 6)} r={1.15} c={ink.neutral} fill={ink.neutral} sw={0.5} />));
        });
        out.push(<T key="side" x={E - 4} y={top + side + 14} a="end" c={ink.muted}>each square: 1 cm by 1 cm</T>);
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
