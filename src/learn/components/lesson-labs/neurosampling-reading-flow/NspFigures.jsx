import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './NspShared.jsx';
import { results } from '../../../data/neuro-sampling-results.js';
import { seen, template, troughToPeak } from '../../../data/neuro-sampling-model.js';

/* Drawings of the lesson Sampling, Aliasing and Quantization in Neural Recordings.
 * Plotted values come from neuro-sampling-results.js (the programs' saved results) or from
 * neuro-sampling-model.js (the same arithmetic as the programs); nothing is typed in here. */

export const f1 = v => v.toFixed(1);
export const f2 = v => v.toFixed(2);
export const f3 = v => v.toFixed(3);
export const sg = (v, d = 3) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(d)}`;

/* ---------------------------------------------------------------- section 1: the clock */

function Clock({ x, y, r, t, blur = false }) {
  const a = 2 * Math.PI * t / 60, hx = x + 0.82 * r * Math.sin(a), hy = y - 0.82 * r * Math.cos(a);
  return <g>
    <C x={x} y={y} r={r} c={ink.neutral} fill={ink.fill} sw={1.4} />
    <L plain c={ink.muted} sw={1.4} p={[[x, y - r], [x, y - r + 3.5]]} />
    {blur ? <C x={x} y={y} r={0.82 * r} c={ink.adapted} fill={ink.adapted} sw={0} />
      : <L plain c={ink.shared} sw={2.2} p={[[x, y], [hx, hy]]} />}
    <C x={x} y={y} r={1.6} c={ink.text} fill={ink.text} sw={0.5} />
  </g>;
}

export function ClockFigure() {
  const rows = [
    { every: 55, name: 'a still every 55 s', seen: results.fold.clock['55'] },
    { every: 20, name: 'a still every 20 s', seen: results.fold.clock['20'] },
  ];
  return <Figure id="clock">
    <Canvas label="The second hand photographed every 55 seconds: in five stills it stands at 0, 55, 50, 45 and 40 seconds past, so it seems to creep backwards, one turn in 11 minutes. Photographed every 20 seconds it stands at 0, 20, 40, 0 and 20 seconds past and seems to move forwards, as it does. A long exposure turns the hand into a grey disc." height={248} max={300}>
      {E => {
        const out = [], r = 13, gap = Math.min(52, (E - 8) / 5);
        rows.forEach((row, i) => {
          const y0 = 4 + i * 86;
          out.push(<T key={`n${i}`} x={2} y={y0 + 10} a="start" c={ink.text}>{row.name}</T>);
          for (let n = 0; n < 5; n += 1) {
            const cx = 4 + gap * (n + 0.5);
            out.push(<Clock key={`c${i}${n}`} x={cx} y={y0 + 32} r={r} t={n * row.every} />);
            out.push(<T key={`t${i}${n}`} x={cx} y={y0 + 58} c={ink.muted}>{`${n * row.every} s`}</T>);
          }
          const [way, per] = row.seen;
          out.push(<T key={`s${i}`} x={2} y={y0 + 74} a="start" c={way === 'backward' ? ink.warn : ink.shared}>{way === 'backward' ? `seen: backwards, a turn in ${Math.round(per / 60)} min` : 'seen: forwards, as it moves'}</T>);
        });
        const y3 = 4 + 2 * 86;
        out.push(<T key="b" x={2} y={y3 + 10} a="start" c={ink.text}>a long exposure</T>);
        out.push(<Clock key="bc" x={4 + gap * 0.5} y={y3 + 32} r={r} t={0} blur />);
        out.push(<T key="bt" x={4 + gap + 4} y={y3 + 30} a="start" c={ink.adapted}>the hand is a grey disc:</T>);
        out.push(<T key="bt2" x={4 + gap + 4} y={y3 + 43} a="start" c={ink.adapted}>no false motion is left</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- section 2: the recording path */

const STAGES = [
  { name: 'tissue and electrode', lines: ['a voltage in microvolts,', 'defined at every instant'], c: ink.shared },
  { name: 'amplifier', lines: ['gain, its own noise,', 'its own filters'], c: ink.adapted },
  { name: 'low-pass before the converter', lines: ['loses: what lies above', 'its corner'], c: ink.adapted, lost: true },
  { name: 'sample clock, a fixed rate', lines: ['invents: every component', 'above half the rate, folded'], c: ink.adapted, lost: true },
  { name: 'rounding to steps, in a span', lines: ['loses: detail below a step,', 'everything beyond the span'], c: ink.adapted, lost: true },
  { name: 'numbers', lines: ['nothing done to them later', 'returns the three losses'], c: ink.neutral },
];

function Icon({ i, x, y }) {
  if (i === 0) return <L plain c={ink.shared} sw={1.8} p={Array.from({ length: 25 }, (_, k) => [x + k, y + 9 - 7 * Math.sin(k * 0.7) * Math.exp(-(((k - 12) / 9) ** 2))])} />;
  if (i === 1) return <L plain close c={ink.adapted} fill={ink.fill} sw={1.6} p={[[x + 3, y], [x + 22, y + 9], [x + 3, y + 18]]} />;
  if (i === 2) return <L plain c={ink.adapted} sw={1.8} p={[[x, y + 4], [x + 12, y + 4], [x + 18, y + 12], [x + 24, y + 17]]} />;
  if (i === 3) return <g>{[0, 1, 2, 3, 4].map(k => <L key={k} plain c={ink.adapted} sw={1.6} p={[[x + 2 + 5 * k, y + 18], [x + 2 + 5 * k, y + 8]]} />)}</g>;
  if (i === 4) return <L plain c={ink.adapted} sw={1.8} p={[[x, y + 18], [x + 6, y + 18], [x + 6, y + 12], [x + 12, y + 12], [x + 12, y + 6], [x + 18, y + 6], [x + 18, y], [x + 24, y]]} />;
  return <g>{[0, 1, 2].map(k => <R key={k} x={x + 2 + 8 * k} y={y + 4} w={6} h={10} c={ink.neutral} sw={1.2} r={1} />)}</g>;
}

export function PathFigure() {
  const pitch = 56;
  return <Figure id="path">
    <Canvas label="The recording path from top to bottom: tissue and electrode, a voltage defined at every instant; the amplifier, with gain, its own noise and its own filters; a low-pass filter before the converter, which loses what lies above its corner; the sample clock, which folds every component above half the rate; rounding to steps within a span, which loses detail below a step and everything beyond the span; and the numbers, from which nothing returns the three losses." height={STAGES.length * pitch + 2} max={320}>
      {E => STAGES.flatMap((s, i) => {
        const y = 2 + i * pitch, x0 = 2, tx = 40;
        const parts = [
          <R key={`b${i}`} x={x0} y={y} w={30} h={24} c={s.c} fill={ink.fill} sw={1.4} r={2} />,
          <Icon key={`i${i}`} i={i} x={x0 + 3} y={y + 3} />,
          <T key={`n${i}`} x={tx} y={y + 10} a="start" c={ink.text} b>{s.name}</T>,
          ...s.lines.map((line, j) => <T key={`l${i}${j}`} x={tx} y={y + 24 + 13 * j} a="start" c={s.lost ? ink.warn : ink.neutral}>{line}</T>),
        ];
        if (i < STAGES.length - 1) parts.push(<L key={`a${i}`} c={ink.line} sw={1.4} p={[[x0 + 15, y + 25], [x0 + 15, y + pitch - 1]]} />);
        return parts;
      })}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- section 4: the folded strip */

export function FoldFigure() {
  const fs = 30000, tone = 31000, corners = [[0.25, ink.adapted, undefined], [0.4, ink.adapted, '5 3']];
  const gains = results.fold.gains;
  return <Figure id="fold">
    <Canvas label={`Top: where a component is seen, against its true frequency, at 30,000 samples per second: a zigzag between 0 and 15 kHz that turns at every multiple of 15 kHz. A tone at 31 kHz is seen at ${seen(tone, fs) / 1000} kHz, inside the spike band. Bottom: the gain of a third-order low-pass filter with its corner at 7.5 kHz (a quarter of the rate) and at 12 kHz (0.4 of the rate). At the frequencies that fold onto the corner, 22.5 and 18 kHz, the gains are ${f3(gains['f_s/4'].fold)} and ${f3(gains['0.4 f_s'].fold)}.`} height={240} max={320}>
      {E => {
        const left = 20, right = E - 8, x = f => left + (right - left) * f / 60000, out = [];
        const top = 24, h1 = 70, y1 = f => top + h1 - h1 * f / 15000;
        out.push(<T key="t1" x={2} y={10} a="start" c={ink.text}>seen at (kHz), sampled 30,000 per s</T>);
        out.push(<R key="band" x={x(300)} y={top} w={x(6000) - x(300)} h={h1} c="none" fill={ink.shared} o={0.18} sw={0} r={0} />);
        [15000, 30000, 45000].forEach(f => out.push(<L key={`v${f}`} plain c={ink.axis} sw={1} dash="2 3" p={[[x(f), top], [x(f), top + h1]]} />));
        out.push(<L key="zig" plain c={ink.adapted} sw={2} p={[0, 15000, 30000, 45000, 60000].map(f => [x(f), y1(seen(f, fs))])} />);
        out.push(<L key="drop" plain c={ink.warn} sw={1.3} dash="3 2" p={[[x(tone), y1(seen(tone, fs))], [x(tone), top + h1]]} />);
        out.push(<L key="across" c={ink.warn} sw={1.3} dash="3 2" p={[[x(tone), y1(seen(tone, fs))], [x(seen(tone, fs)) + 3, y1(seen(tone, fs))]]} />);
        out.push(<Mark key="tone" x={x(tone)} y={y1(seen(tone, fs))} c={ink.warn} size={3.4} />);
        out.push(<L key="ax1" plain c={ink.axis} sw={1.2} p={[[left, top + h1], [right, top + h1]]} />);
        out.push(<L key="ay1" plain c={ink.axis} sw={1.2} p={[[left, top], [left, top + h1]]} />);
        out.push(<T key="y15" x={left - 3} y={top + 4} a="end" c={ink.axis}>15</T>);
        const top2 = top + h1 + 34, h2 = 62, y2 = g => top2 + h2 - h2 * g;
        out.push(<T key="t2" x={2} y={top2 - 8} a="start" c={ink.text}>gain of the filter before the converter</T>);
        corners.forEach(([c, colour, dash]) => {
          const pts = Array.from({ length: 241 }, (_, k) => { const f = k * 250; return [x(f), y2(1 / Math.sqrt(1 + (f / (c * fs)) ** 6))]; });
          out.push(<L key={`g${c}`} plain c={colour} sw={1.8} dash={dash} p={pts} />);
          const ff = (1 - c) * fs;
          out.push(<Mark key={`m${c}`} x={x(ff)} y={y2(1 / Math.sqrt(1 + ((1 - c) / c) ** 6))} c={ink.warn} size={2.6} />);
        });
        out.push(<L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, top2 + h2], [right, top2 + h2]]} />);
        out.push(<L key="ay2" plain c={ink.axis} sw={1.2} p={[[left, top2], [left, top2 + h2]]} />);
        out.push(<T key="g1" x={left - 3} y={top2 + 4} a="end" c={ink.axis}>1</T>);
        [0, 15, 30, 45, 60].forEach(k => {
          out.push(<L key={`k${k}`} plain c={ink.axis} sw={1.2} p={[[x(k * 1000), top2 + h2], [x(k * 1000), top2 + h2 + 3]]} />);
          out.push(<Tc key={`kt${k}`} x={x(k * 1000)} y={top2 + h2 + 14} c={ink.axis} lo={1} hi={E - 1}>{String(k)}</Tc>);
        });
        out.push(<T key="xl" x={right} y={top2 + h2 + 28} a="end" c={ink.muted}>true frequency, kHz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'where a component is seen', c: ink.adapted, line: true },
      { name: 'the spike band, 0.3 to 6 kHz', c: ink.shared, shape: 'square' },
      { name: `a 31 kHz tone, seen at ${seen(31000, 30000) / 1000} kHz`, c: ink.warn, shape: 'circle' },
      { name: 'corner at 7.5 kHz (a quarter of the rate)', c: ink.adapted, line: true },
      { name: 'corner at 12 kHz (0.4 of the rate)', c: ink.adapted, line: true, dash: '5 3' },
      { name: `gain at the frequency that folds onto the corner: ${f3(gains['f_s/4'].fold)} and ${f3(gains['0.4 f_s'].fold)}`, c: ink.warn, shape: 'circle' },
    ]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 5: the module's spike */

const SHAPES = [[0.9, ink.shared, undefined], [0.6, ink.shared, '6 3'], [0.35, ink.shared, '2 2'], [0.2, ink.neutral, '1 3']];

export function ShapesFigure() {
  const shapes = SHAPES.map(([w, c, dash]) => ({ w, c, dash, y: template(w), ttp: troughToPeak(w) }));
  return <Figure id="shapes">
    <Canvas label={`Four spikes of the module's shape, scaled to a trough of depth 1, from 0.8 ms before the trough to 1.4 ms after it. Width parameters 0.9, 0.6 and 0.35 lie in the module's range; their trough-to-peak times are ${shapes.slice(0, 3).map(s => f2(s.ttp)).join(', ')} ms. Width 0.2, narrower than the module's world, has ${f2(shapes[3].ttp)} ms.`} height={128} max={320}>
      {E => {
        const left = 8, right = E - 6, x = i => left + (right - left) * i / 527, top = 6, h = 96, y = v => top + h * (0.5 - v) / 1.5;
        const out = [];
        out.push(<L key="zero" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(0)], [right, y(0)]]} />);
        shapes.forEach(s => {
          const pts = []; for (let i = 0; i < s.y.length; i += 2) pts.push([x(i), y(s.y[i])]);
          out.push(<L key={`s${s.w}`} plain c={s.c} sw={1.9} dash={s.dash} p={pts} />);
        });
        const trough = 192;
        out.push(<L key="tr" plain c={ink.axis} sw={1} p={[[x(trough), top + h + 2], [x(trough), top + h + 6]]} />);
        out.push(<T key="trl" x={x(trough)} y={top + h + 18} c={ink.muted}>trough</T>);
        out.push(<T key="ms" x={right} y={top + h + 18} a="end" c={ink.muted}>2.2 ms shown</T>);
        return out;
      }}
    </Canvas>
    <Key items={shapes.map(s => ({ name: `width ${s.w}: trough-to-peak ${f2(s.ttp)} ms${s.w < 0.35 ? ' (narrower than the module’s world)' : ''}`, c: s.c, line: true, dash: s.dash }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 6: hits against the rate */

const GROUP_STYLE = [['module\u2019s range, 0.33 ms or more', ink.shared, 'circle'], ['0.25 to 0.33 ms', ink.text, 'diamond'], ['narrower than 0.25 ms', ink.neutral, 'square']];
const GROUP_KEYS = ["module's range, 0.33 ms or more", '0.25 to 0.33 ms', 'narrower than 0.25 ms'];

export function RateFigure() {
  const rates = [['10k', 10], ['12k', 12], ['15k', 15], ['20k', 20]];
  const G = results.finals.groups, counts = results.finals.counts;
  const lo = Math.min(...GROUP_KEYS.flatMap(g => rates.map(([a]) => G[g][a].common_shared.diff.low)));
  const yMin = Math.floor(lo * 20 - 1e-9) / 20;
  return <Figure id="rate">
    <Canvas label={`Change in the share of spikes found, against the 30,000 per second reference, for rates of 10, 12, 15 and 20 thousand per second, with the filter's corner at a quarter of the rate, a common band of 300 to 4500 Hz and the reference's threshold. Each mark is the mean over ten worlds, with its 95 % interval; the vertical axis is the change in the share found. Cells in the module's range lose on average ${f3(-G[GROUP_KEYS[0]]['10k'].common_shared.diff.mean)} at 10,000 per second; cells narrower than 0.25 ms lose ${f3(-G[GROUP_KEYS[2]]['10k'].common_shared.diff.mean)}.`} height={208} max={320}>
      {E => {
        const left = 34, right = E - 10, x = r => left + 10 + (right - left - 20) * (r - 10) / 10, top = 26, h = 140, y = v => top + h * (v / yMin);
        const out = [<T key="yt" x={4} y={12} a="start" c={ink.muted}>change in share of spikes found</T>];
        for (let v = 0; v >= yMin - 1e-9; v -= 0.05) {
          out.push(<L key={`h${v}`} plain c={ink.axis} sw={v === 0 ? 1.3 : 0.7} dash={v === 0 ? undefined : '2 4'} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`hl${v}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.axis}>{v === 0 ? '0' : `−${Math.abs(v).toFixed(2)}`}</T>);
        }
        GROUP_KEYS.forEach((g, gi) => {
          const [, c, shape] = GROUP_STYLE[gi], off = (gi - 1) * 7;
          const pts = rates.map(([a, r]) => [x(r) + off, y(G[g][a].common_shared.diff.mean)]);
          out.push(<L key={`l${gi}`} plain c={c} sw={1.4} p={pts} />);
          rates.forEach(([a, r]) => {
            const d = G[g][a].common_shared.diff;
            out.push(<L key={`e${gi}${a}`} plain c={c} sw={1.4} p={[[x(r) + off, y(d.high)], [x(r) + off, y(d.low)]]} />);
            out.push(<Mark key={`m${gi}${a}`} x={x(r) + off} y={y(d.mean)} shape={shape} c={c} size={3} />);
          });
        });
        rates.forEach(([, r]) => out.push(<T key={`x${r}`} x={x(r)} y={top + h + 16} c={ink.axis}>{String(r)}</T>));
        out.push(<T key="xl" x={right} y={top + h + 30} a="end" c={ink.muted}>rate, thousand per second</T>);
        return out;
      }}
    </Canvas>
    <Key items={GROUP_KEYS.map((g, gi) => ({ name: `${GROUP_STYLE[gi][0]} (${Math.min(...counts[g])}–${Math.max(...counts[g])} cells per world)`, c: GROUP_STYLE[gi][1], shape: GROUP_STYLE[gi][2] }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 7: the staircase */

export function StaircaseFigure() {
  return <Figure id="staircase">
    <Canvas label="Top: a converter with steps of 1 and a span from minus 3 to plus 3 steps. The input runs from minus 4 to plus 4 steps; the output is the nearest step, a staircase around the diagonal, and beyond the span it stays at the last step: clipped. Bottom: the error, output minus input, a sawtooth between minus and plus half a step inside the span, growing without limit beyond it." height={264} max={300}>
      {E => {
        const left = 30, right = E - 8, x = v => left + (right - left) * (v + 4) / 8, top = 20, h = 120, y = v => top + h / 2 - h / 2 * v / 4;
        const out = [], q = u => Math.max(-3, Math.min(3, Math.round(u)));
        out.push(<R key="cl" x={left} y={top} w={x(-3.5) - left} h={h} c="none" fill={ink.warn} o={0.14} sw={0} r={0} />);
        out.push(<R key="cr" x={x(3.5)} y={top} w={right - x(3.5)} h={h} c="none" fill={ink.warn} o={0.14} sw={0} r={0} />);
        out.push(<L key="diag" plain c={ink.neutral} sw={1.2} dash="3 3" p={[[x(-4), y(-4)], [x(4), y(4)]]} />);
        const st = []; for (let k = 0; k <= 800; k += 1) { const u = -4 + k / 100; st.push([x(u), y(q(u))]); }
        out.push(<L key="st" plain c={ink.adapted} sw={2} p={st} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<L key="ay" plain c={ink.axis} sw={1.2} p={[[x(0), top], [x(0), top + h]]} />);
        out.push(<T key="o" x={x(0) - 4} y={top + 9} a="end" c={ink.muted}>output</T>);
        out.push(<T key="cliplab" x={left} y={top - 6} a="start" c={ink.warn}>clipped</T>,
        <T key="cliplab2" x={right} y={top - 6} a="end" c={ink.warn}>clipped</T>);
        const top2 = top + h + 22, h2 = 64, y2 = v => top2 + h2 / 2 - h2 / 2 * v / 1.2;
        out.push(<T key="et" x={left - 26} y={top2 - 6} a="start" c={ink.text}>error, in steps</T>);
        const er = []; for (let k = 0; k <= 800; k += 1) { const u = -4 + k / 100, e = q(u) - u; er.push([x(u), y2(Math.max(-1.2, Math.min(1.2, e)))]); }
        out.push(<L key="er" plain c={ink.warn} sw={1.6} p={er} />);
        out.push(<L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, y2(0)], [right, y2(0)]]} />);
        [0.5, -0.5].forEach(v => {
          out.push(<L key={`hb${v}`} plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, y2(v)], [right, y2(v)]]} />);
          out.push(<T key={`hl${v}`} x={left - 3} y={y2(v) + 3.5} a="end" c={ink.axis}>{v > 0 ? '+½' : '−½'}</T>);
        });
        [-3, 0, 3].forEach(v => out.push(<T key={`xt${v}`} x={x(v)} y={top2 + h2 + 13} c={ink.axis}>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'}</T>));
        out.push(<T key="xl" x={right} y={top2 + h2 + 27} a="end" c={ink.muted}>input, in steps</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- section 8: thresholds against bits */

export function Bars({ rows, max, ticks, axis, label }) {
  const pitch = 38, top = 4;
  return <Canvas label={label} height={top + rows.length * pitch + 40} max={320}>
    {E => {
      const left = 6, right = E - 10, x = v => left + (right - left) * Math.max(0, Math.min(1, v / max)), out = [];
      rows.forEach((row, i) => {
        const y = top + i * pitch;
        out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{row.name}</T>);
        out.push(<R key={`b${i}`} x={left} y={y + 14} w={x(row.value) - left} h={8} c={row.c} fill={row.c} o={0.55} sw={1.2} r={1} />);
        out.push(<T key={`v${i}`} x={left} y={y + 35} a="start" c={ink.text}>{row.text}</T>);
      });
      const ay = top + rows.length * pitch + 4;
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      ticks.forEach(t => {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 13} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
      });
      out.push(<T key="al" x={E - 2} y={ay + 28} a="end" c={ink.muted}>{axis}</T>);
      return out;
    }}
  </Canvas>;
}

export function ThresholdFigure() {
  const T0 = results.finals.thresholds, ref = T0.reference_own.mean, oth = results.finals.reference_other_own.mean;
  const rows = [{ name: '16 bits, step 0.20 µV', value: ref, c: ink.adapted, text: `${f1(ref)} µV; ${f2(oth)} false per s` }];
  [['12 bits', '3.1'], ['10 bits', '12.5'], ['9 bits', '25'], ['8 bits', '50']].forEach(([n, step]) => {
    const t = T0[n];
    rows.push({ name: `${n}, step ${step} µV`, value: t.own.mean, c: t.relative.mean < -0.05 ? ink.warn : ink.adapted, text: `${f1(t.own.mean)} µV (${sg(100 * t.relative.mean, 1)} %); ${t.other.mean < 10 ? f2(t.other.mean) : f1(t.other.mean)} false per s` });
  });
  return <Figure id="thresholds">
    <Bars rows={rows} max={90} ticks={[0, 30, 60, 90]} axis="the detector's own threshold, µV" label={`The detector's own threshold at 30,000 samples per second over plus or minus 6.4 millivolts, mean over ten worlds: ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
  </Figure>;
}
