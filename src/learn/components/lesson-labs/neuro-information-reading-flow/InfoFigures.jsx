import { Box, C, Canvas, Figure, fixed, ink, Key, L, Mark, R, Ring, T, Tc } from './InfoShared.jsx';
import { MEANS, N_S, entropy, exactTable, formulaBits, miOfTable, poissonPmf, posterior, rng } from '../../../data/neuro-information-model.js';
import { results } from '../../../data/neuro-information-results.js';

/* Drawings of the lesson Neural Information Measures and Communication Metrics.
 * D0-D14 draw the things the page explains (the experiment, the partition, one count's effect, the table,
 * why counting inflates, the repairs, the decoder, words, the bin model, the fly experiment, the speller,
 * the backspace walk, two confusion tables, a calibration block). Every simulated illustration uses the
 * page's model (neuro-information-model.js, the same rules as world.py) and a fixed seed. */

const f = (v, d = 2) => fixed(v, d);
const SIGNALS = Array.from({ length: N_S }, (_, i) => i + 1);

/** Bars over the eight signals in a panel [left, right] x [top, bottom]; heights v / vmax. */
function SignalBars({ out, k, left, right, top, bottom, v, vmax, c, labels = true }) {
  const w = (right - left) / N_S;
  out.push(<L key={`${k}ax`} plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
  v.forEach((x, i) => {
    const h = ((bottom - top) * x) / vmax;
    out.push(<R key={`${k}b${i}`} x={left + i * w + w * 0.18} y={bottom - h} w={w * 0.64} h={h} r={0} c={c} fill={c} o={0.55} sw={1} />);
    if (labels) out.push(<T key={`${k}l${i}`} x={left + (i + 0.5) * w} y={bottom + 12} c={ink.axis}>{`${i + 1}`}</T>);
  });
}

/* ------------------------------------------------------------------ D0 before and after one count */
export const ONE_COUNT = 7;
export function OneCountFigure() {
  const { like, post } = posterior(ONE_COUNT);
  const hBefore = Math.log2(N_S), hAfter = entropy(post);
  return <Figure id="one-count">
    <Canvas label={`Before the count: eight equal chances, ${f(hBefore, 0)} bits. The chance of hearing ${ONE_COUNT} knocks under each signal. After hearing ${ONE_COUNT}: the posterior over the signals, ${f(hAfter)} bits left.`} max={300} height={286}>
      {E => {
        const out = [], left = 16, right = E - 4;
        const panel = (k, top, title, right2, v, vmax, c) => {
          out.push(<T key={`${k}t`} x={2} y={top - 6} a="start" c={ink.neutral}>{title}</T>);
          out.push(<T key={`${k}r`} x={E - 2} y={top - 6} a="end" c={c}>{right2}</T>);
          SignalBars({ out, k, left, right, top: top + 2, bottom: top + 48, v, vmax, c });
        };
        panel('a', 18, 'before: 8 equal signals', `${f(hBefore, 0)} bits`, Array(N_S).fill(1 / N_S), 0.5, ink.neutral);
        panel('b', 112, `chance of ${ONE_COUNT} knocks, per signal`, '', like, Math.max(...like) * 1.05, ink.rule);
        panel('c', 206, `after hearing ${ONE_COUNT}`, `${f(hAfter)} bits left`, post, 0.5, ink.line);
        out.push(<T key="xl" x={E - 2} y={282} a="end" c={ink.muted}>signal (1 slowest … 8 fastest)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D1 the experiment */
export function ExperimentFigure() {
  const r = rng(5), mu = MEANS[4] / 0.25; // the cell's rate under stimulus 5 (knocks per s in the stand-in)
  const spikes = []; let s = 0;
  for (;;) { s += -Math.log(Math.max(r.next(), 1e-12)) / (mu * 0.9); if (s > 0.4) break; spikes.push(s); }
  const inWin = spikes.filter(t => t >= 0.05 && t < 0.3).length;
  return <Figure id="experiment">
    <Canvas label={`Schematic experiment: one of eight stimuli is shown, an electrode records one cell, and its spikes are counted in a window; here ${inWin} spikes fall in the window. The same is repeated for many trials of every stimulus.`} max={300} height={252}>
      {E => {
        const out = [];
        out.push(<T key="st" x={2} y={10} a="start" c={ink.muted}>stimulus set (8)</T>);
        SIGNALS.forEach((n, i) => {
          const x = 4 + i * 15;
          out.push(<R key={`s${i}`} x={x} y={16} w={12} h={12} r={2} c={i === 4 ? ink.line : ink.rule} fill={i === 4 ? ink.line : 'none'} o={0.35} />);
          out.push(<T key={`sn${i}`} x={x + 6} y={40} c={ink.axis}>{`${n}`}</T>);
        });
        out.push(<T key="sh" x={4} y={54} a="start" c={ink.line}>shown: stimulus 5</T>);
        // cell and electrode
        const cx = Math.max(170, E - 52), cy = 40;
        out.push(<L key="ar" c={ink.rule} sw={1.4} p={[[128, 22], [cx - 22, cy - 4]]} />);
        out.push(<C key="soma" x={cx} y={cy} r={9} c={ink.neutral} fill={ink.fill} />);
        [[-1, -1], [1, -1.2], [-1.3, 0.6]].forEach(([a, b], i) => out.push(<L key={`dn${i}`} plain c={ink.neutral} sw={1.3} p={[[cx + 7 * a, cy + 7 * b], [cx + 18 * a, cy + 16 * b]]} />));
        out.push(<L key="axon" plain c={ink.neutral} sw={1.3} p={[[cx + 6, cy + 7], [cx + 16, cy + 26]]} />);
        out.push(<L key="el" plain c={ink.text} sw={1.6} p={[[cx + 30, 16], [cx + 12, cy - 3]]} />);
        out.push(<T key="ell" x={cx + 20} y={10} a="end" c={ink.neutral}>electrode</T>);
        out.push(<T key="cel" x={cx} y={cy + 40} c={ink.muted}>one cell</T>);
        out.push(<T key="sch" x={E - 2} y={cy + 52} a="end" c={ink.muted}>schematic</T>);
        // one trial
        const top = 118, left = 8, right = E - 8, px = t => left + ((right - left) * t) / 0.4;
        out.push(<T key="tr" x={2} y={top - 12} a="start" c={ink.neutral}>one trial: the recorded spikes</T>);
        out.push(<R key="win" x={px(0.05)} y={top} w={px(0.3) - px(0.05)} h={30} r={0} c={ink.line} fill={ink.line} o={0.1} dash="3 3" />);
        out.push(<L key="base" plain c={ink.axis} sw={1.2} p={[[left, top + 15], [right, top + 15]]} />);
        spikes.forEach((t, i) => out.push(<L key={`sp${i}`} plain c={ink.text} sw={1.6} p={[[px(t), top + 3], [px(t), top + 27]]} />));
        [0, 0.1, 0.2, 0.3, 0.4].forEach(t => out.push(<Tc key={`tt${t}`} x={px(t)} y={top + 44} c={ink.axis} lo={1} hi={E - 1}>{`${t}`}</Tc>));
        out.push(<T key="tl" x={E - 2} y={top + 58} a="end" c={ink.muted}>time after the stimulus (s)</T>);
        out.push(<T key="wl" x={px(0.05)} y={top + 74} a="start" c={ink.line}>{`window Δt: count K = ${inWin}`}</T>);
        // repeats
        out.push(<T key="rp" x={2} y={top + 100} a="start" c={ink.neutral}>repeated: N_tr trials of each of</T>);
        out.push(<T key="rp2" x={2} y={top + 112} a="start" c={ink.neutral}>the 8 stimuli, in random order</T>);
        out.push(<T key="rp3" x={2} y={top + 128} a="start" c={ink.muted}>→ one count per trial, one table</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D2 the partition */
export function PartitionFigure() {
  // one try of signal 5: knocks made, some drowned, rattle knocks added
  const made = [0.12, 0.42, 0.70, 0.98, 1.27, 1.55, 1.83], drowned = [1, 4], rattle = [0.58, 1.66];
  const heard = made.length - drowned.length + rattle.length;
  return <Figure id="partition">
    <Canvas label={`Two sleeper compartments and the partition between them. The sender knocks signal 5, ${made.length} knocks in the window; ${drowned.length} are drowned by the wheels, and the rattle adds ${rattle.length}. The listener hears ${heard}.`} max={300} height={232}>
      {E => {
        const out = [], mid = E / 2, top = 22, bottom = 118;
        out.push(<Box key="lc" x={2} y={top} w={mid - 6} h={bottom - top} c={ink.rule} />);
        out.push(<Box key="rc" x={mid + 4} y={top} w={E - mid - 6} h={bottom - top} c={ink.rule} />);
        out.push(<R key="wall" x={mid - 4} y={top - 6} w={8} h={bottom - top + 12} r={1} c={ink.neutral} fill={ink.neutral} o={0.5} />);
        out.push(<T key="lt" x={6} y={top - 8} a="start" c={ink.neutral}>sender</T>);
        out.push(<T key="rt" x={E - 4} y={top - 8} a="end" c={ink.neutral}>listener</T>);
        out.push(<T key="sg" x={8} y={top + 18} a="start" c={ink.line}>signal 5:</T>);
        out.push(<T key="sg2" x={8} y={top + 30} a="start" c={ink.line}>a set speed</T>);
        // knocks as arrows hitting the wall
        made.forEach((t, i) => {
          const y = top + 40 + (i % 4) * 14;
          const lost = drowned.includes(i);
          out.push(<L key={`k${i}`} c={lost ? ink.warn : ink.line} sw={1.4} p={[[mid - 34, y], [mid - 6, y]]} />);
          if (lost) out.push(<T key={`x${i}`} x={mid - 40} y={y + 3.4} a="end" c={ink.warn}>×</T>);
        });
        out.push(<T key="dr" x={8} y={bottom - 6} a="start" c={ink.warn}>× drowned</T>);
        // wheels
        out.push(<L key="rail" plain c={ink.axis} sw={1.3} p={[[2, bottom + 16], [E - 2, bottom + 16]]} />);
        [0.2, 0.4, 0.6, 0.8].forEach((u, i) => out.push(<C key={`w${i}`} x={u * E} y={bottom + 9} r={6} c={ink.axis} fill={ink.ground} />));
        out.push(<T key="rat" x={E / 2} y={bottom + 32} c={ink.muted}>wheels: rattle adds knocks</T>);
        // the listener's window
        const wl = mid + 12, wr = E - 10, wy = top + 58, px = t => wl + ((wr - wl) * t) / 2;
        out.push(<Box key="win" x={wl} y={wy - 14} w={wr - wl} h={28} c={ink.line} dash="3 3" fill={ink.line} o={0.07} />);
        made.forEach((t, i) => { if (!drowned.includes(i)) out.push(<L key={`h${i}`} plain c={ink.text} sw={1.6} p={[[px(t), wy - 10], [px(t), wy + 10]]} />); });
        rattle.forEach((t, i) => out.push(<L key={`r${i}`} plain c={ink.muted} sw={1.6} dash="2 2" p={[[px(t), wy - 10], [px(t), wy + 10]]} />));
        out.push(<T key="w2" x={wl} y={wy - 20} a="start" c={ink.line}>2 s window</T>);
        out.push(<T key="hd" x={E - 6} y={bottom - 6} a="end" c={ink.text}>{`heard: ${heard}`}</T>);
        // mapping
        const y0 = bottom + 56;
        [['signal', 'stimulus'], ['knocks heard', 'spike count K'], ['practice tries', 'trials'], ['rattle', 'trial-to-trial noise']].forEach(([a, b], i) => {
          out.push(<T key={`m${i}`} x={2} y={y0 + i * 14} a="start" c={ink.neutral}>{a}</T>);
          out.push(<T key={`n${i}`} x={E - 2} y={y0 + i * 14} a="end" c={ink.muted}>{b}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D3 the channel and the two circles */
export function ChannelFigure() {
  const T21 = exactTable();
  const P = T21.map(r => r.map(x => x / N_S));
  const hS = 3, hK = entropy(P[0].map((_, j) => P.reduce((a, r) => a + r[j], 0))), mi = miOfTable(P);
  return <Figure id="channel">
    <Canvas label={`The channel from signal to count to guess. Two circles: the uncertainty of the signal, ${f(hS, 0)} bits, and of the count, ${f(hK)} bits; their overlap is the mutual information, ${f(mi)} bits; ${f(hS - mi)} bits of the signal stay unknown after a count.`} max={300} height={236}>
      {E => {
        const out = [], y = 26, step = (E - 8) / 4;
        ['S', 'noise', 'K', 'reader', 'Ŝ'].forEach((name, i) => {
          const x = 4 + i * step;
          out.push(<T key={`n${i}`} x={x} y={y + 4} c={i === 1 ? ink.warn : i === 3 ? ink.own : ink.text} a={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}>{name}</T>);
          if (i < 4) out.push(<L key={`a${i}`} c={ink.rule} sw={1.3} p={[[x + (i === 0 ? 12 : 22), y], [x + step - 22, y]]} />);
        });
        out.push(<T key="s1" x={4} y={y + 20} a="start" c={ink.muted}>signal</T>);
        out.push(<T key="s2" x={4 + 2 * step} y={y + 20} c={ink.muted}>count</T>);
        out.push(<T key="s3" x={E - 4} y={y + 20} a="end" c={ink.muted}>guess</T>);
        const cy = 128, r = 52, cx1 = E / 2 - 30, cx2 = E / 2 + 30;
        out.push(<Ring key="c1" x={cx1} y={cy} r={r} c={ink.neutral} />);
        out.push(<Ring key="c2" x={cx2} y={cy} r={r} c={ink.rule} />);
        out.push(<T key="l1" x={cx1 - 26} y={cy - 4} c={ink.neutral}>H(S|K)</T>);
        out.push(<T key="l1b" x={cx1 - 26} y={cy + 10} c={ink.neutral}>{f(hS - mi)}</T>);
        out.push(<T key="lm" x={E / 2} y={cy - 4} c={ink.line} b>MI</T>);
        out.push(<T key="lmb" x={E / 2} y={cy + 10} c={ink.line} b>{f(mi)}</T>);
        out.push(<T key="l2" x={cx2 + 26} y={cy - 4} c={ink.rule}>H(K|S)</T>);
        out.push(<T key="l2b" x={cx2 + 26} y={cy + 10} c={ink.rule}>{f(hK - mi)}</T>);
        out.push(<T key="hs" x={cx1 - r + 4} y={cy + r + 16} a="start" c={ink.neutral}>{`H(S) = ${f(hS, 0)} bits`}</T>);
        out.push(<T key="hk" x={cx2 + r - 4} y={cy + r + 30} a="end" c={ink.rule}>{`H(K) = ${f(hK)} bits`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D4 the table */
export function TableFigure() {
  const T21 = exactTable();
  const P = T21.map(r => r.map(x => x / N_S));
  const col = P[0].map((_, j) => P.reduce((a, r) => a + r[j], 0));
  const vmax = Math.max(...P.flat());
  return <Figure id="table">
    <Canvas label="The exact table of the knocks: eight signals in rows, counts 0 to 20 and above in columns, darker for more probable; the column sums at the bottom and the row sums, one eighth each, at the right." max={320} height={206}>
      {E => {
        const out = [], left = 22, right = E - 30, top = 18, cw = (right - left) / 21, ch = 13;
        out.push(<T key="rt" x={2} y={10} a="start" c={ink.muted}>signal</T>);
        P.forEach((row, i) => {
          out.push(<T key={`r${i}`} x={left - 6} y={top + i * ch + 10} a="end" c={ink.axis}>{`${i + 1}`}</T>);
          row.forEach((p, j) => out.push(<R key={`c${i}-${j}`} x={left + j * cw} y={top + i * ch} w={cw - 0.6} h={ch - 0.6} r={0} c="none" fill={ink.line} o={Math.min(1, p / vmax)} sw={0} />));
          out.push(<T key={`m${i}`} x={E - 2} y={top + i * ch + 10} a="end" c={ink.neutral}>1/8</T>);
        });
        const yb = top + 8 * ch + 6;
        col.forEach((p, j) => out.push(<R key={`b${j}`} x={left + j * cw} y={yb + 30 - 300 * p} w={cw - 0.6} h={300 * p} r={0} c="none" fill={ink.neutral} o={0.6} sw={0} />));
        [0, 5, 10, 15, 20].forEach(k => out.push(<Tc key={`k${k}`} x={left + (k + 0.5) * cw} y={yb + 44} c={ink.axis} lo={1} hi={E - 1}>{k === 20 ? '20+' : `${k}`}</Tc>));
        out.push(<T key="kl" x={right} y={yb + 58} a="end" c={ink.muted}>knocks heard K</T>);
        out.push(<T key="ml" x={E - 2} y={yb + 26} a="end" c={ink.neutral}>P(K)</T>);
        out.push(<T key="pl" x={E - 2} y={10} a="end" c={ink.neutral}>P(S)</T>);
        // trace one cell: signal 3, count 4
        out.push(<R key="hi" x={left + 4 * cw - 1} y={top + 2 * ch - 1} w={cw + 1.4} h={ch + 1.4} r={0} c={ink.text} sw={1.6} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D5 why counting inflates */
export function InflateFigure() {
  const r = rng(29), top = 20;
  const row = mu => { const c = Array(21).fill(0); for (let i = 0; i < 20; i += 1) c[Math.min(20, r.poisson(mu))] += 1; return c; };
  const a = row(6.5), b1 = row(6), b2 = row(6);
  const occ = a.filter(x => x > 0).length;
  const pa = exactTable([6.5])[0], p6 = exactTable([6])[0];
  return <Figure id="inflate">
    <Key items={[{ name: 'true chances', line: true, c: ink.line }, { name: 'counted from 20 tries', shape: 'square', c: ink.neutral }, { name: 'second signal, counted', shape: 'square', c: ink.warn }]} />
    <Canvas label={`Top: one signal's true chances of each count and the shares counted from 20 tries; ${occ} of 21 values were seen. Bottom: two signals whose true chances are equal; counted from 20 tries each, their rows differ by chance.`} max={320} height={250}>
      {E => {
        const out = [], left = 8, right = E - 8, cw = (right - left) / 21;
        const panel = (k, y0, rows) => {
          const bottom = y0 + 70;
          out.push(<L key={`${k}ax`} plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
          rows.forEach(({ counts, truth, c, off }, ri) => {
            counts.forEach((n, j) => { if (n) out.push(<R key={`${k}${ri}b${j}`} x={left + j * cw + off * cw} y={bottom - 10 * n} w={cw * 0.42} h={10 * n} r={0} c={c} fill={c} o={0.55} sw={1} />); });
            out.push(<L key={`${k}${ri}t`} plain c={ink.line} sw={1.6} p={truth.map((p, j) => [left + (j + 0.5) * cw, bottom - 200 * p])} />);
          });
          [0, 5, 10, 15, 20].forEach(kk => out.push(<Tc key={`${k}k${kk}`} x={left + (kk + 0.5) * cw} y={bottom + 13} c={ink.axis} lo={1} hi={E - 1}>{kk === 20 ? '20+' : `${kk}`}</Tc>));
        };
        out.push(<T key="ta" x={2} y={top - 6} a="start" c={ink.neutral}>{`one signal: ${occ} of 21 values seen`}</T>);
        panel('a', top, [{ counts: a, truth: pa, c: ink.neutral, off: 0.29 }]);
        out.push(<T key="tb" x={2} y={top + 112} a="start" c={ink.neutral}>two signals with equal true rows</T>);
        panel('b', top + 118, [{ counts: b1, truth: p6, c: ink.neutral, off: 0.06 }, { counts: b2, truth: p6, c: ink.warn, off: 0.52 }]);
        out.push(<T key="xl" x={E - 2} y={top + 226} a="end" c={ink.muted}>knocks heard K</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D6 the three repairs */
function plugin(T) { return miOfTable(T); }
export function extrapolationExample() {
  const r = rng(41), nTr = 20;
  const tries = MEANS.map(mu => Array.from({ length: nTr }, () => Math.min(20, r.poisson(mu))));
  const tab = parts => tries.map(row => { const c = Array(21).fill(0); parts.forEach(i => { c[row[i]] += 1; }); return c; });
  const all = Array.from({ length: nTr }, (_, i) => i);
  const full = plugin(tab(all));
  const half = (plugin(tab(all.filter(i => i % 2 === 0))) + plugin(tab(all.filter(i => i % 2 === 1)))) / 2;
  const quarter = [0, 1, 2, 3].map(q => plugin(tab(all.filter(i => i % 4 === q)))).reduce((a, b) => a + b, 0) / 4;
  const N = nTr * N_S, x = [1 / N, 2 / N, 4 / N], y = [full, half, quarter];
  // parabola through three points, read at 0
  const den = (x[0] - x[1]) * (x[0] - x[2]) * (x[1] - x[2]);
  const A = (x[2] * (y[1] - y[0]) + x[1] * (y[0] - y[2]) + x[0] * (y[2] - y[1])) / den;
  const B = (x[2] ** 2 * (y[0] - y[1]) + x[1] ** 2 * (y[2] - y[0]) + x[0] ** 2 * (y[1] - y[2])) / den;
  const Cc = (x[1] * x[2] * (x[1] - x[2]) * y[0] + x[2] * x[0] * (x[2] - x[0]) * y[1] + x[0] * x[1] * (x[0] - x[1]) * y[2]) / den;
  return { N, x, y, A, B, C: Cc, exact: miOfTable(exactTable().map(rr => rr.map(p => p / N_S))) };
}
export function RepairsFigure() {
  const ex = extrapolationExample();
  return <Figure id="repairs">
    <Canvas label={`Three repairs drawn as procedures. Relabelling: the signal labels are given out again at random, so every row becomes a draw from the column totals. Extrapolation: the plug-in at all ${ex.N} tries (${f(ex.y[0])} bits), at half (${f(ex.y[1])}) and a quarter (${f(ex.y[2])}), a parabola through them read at no shortage of tries (${f(ex.C)}; the exact value is ${f(ex.exact)}). Occupied values: each row's seen values are counted for the first-order correction.`} max={320} height={398}>
      {E => {
        const out = [];
        // (a) relabelling
        out.push(<T key="ta" x={2} y={10} a="start" c={ink.neutral}>(a) relabel: labels dealt again</T>);
        const rows = [[0, 1, 3, 5, 3, 1, 0, 0], [0, 0, 1, 2, 4, 3, 1, 0], [0, 0, 0, 1, 2, 4, 3, 1]];
        const mixed = [[0, 1, 2, 3, 3, 2, 1, 0], [0, 0, 1, 3, 3, 3, 1, 0], [0, 0, 1, 2, 3, 3, 2, 0]];
        const grid = (k, x0, data, cols) => data.forEach((row, i) => {
          out.push(<T key={`${k}l${i}`} x={x0 - 4} y={30 + i * 14 + 9} a="end" c={cols[i]}>{'ABC'[i]}</T>);
          row.forEach((v, j) => out.push(<R key={`${k}${i}-${j}`} x={x0 + j * 9} y={30 + i * 14} w={8.2} h={12} r={0} c="none" fill={cols[i]} o={v / 5} sw={0} />));
        });
        const cols = [ink.line, ink.own, ink.warn];
        grid('ra', 14, rows, cols);
        out.push(<L key="arr" c={ink.rule} sw={1.4} p={[[90, 50], [E - 92, 50]]} />);
        grid('rb', E - 74, mixed, [ink.neutral, ink.neutral, ink.neutral]);
        out.push(<T key="ra2" x={2} y={86} a="start" c={ink.muted}>rows become alike: the excess</T>);
        out.push(<T key="ra3" x={2} y={98} a="start" c={ink.muted}>with nothing to find, subtracted</T>);
        // (b) extrapolation
        const top = 132, left = 34, right = E - 10, bottom = top + 128;
        out.push(<T key="tb" x={2} y={top - 6} a="start" c={ink.neutral}>(b) extrapolate in 1/N</T>);
        const ymin = Math.min(ex.exact, ex.C, ...ex.y) - 0.25, ymax = Math.max(...ex.y) + 0.1;
        const px = v => left + ((right - left) * v) / (4.4 / ex.N), py = v => bottom - ((bottom - top - 6) * (v - ymin)) / (ymax - ymin);
        out.push(<L key="bx" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        out.push(<L key="by" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom]]} />);
        out.push(<L key="par" plain c={ink.own} sw={1.6} dash="4 3" p={Array.from({ length: 41 }, (_, i) => { const v = (i / 40) * (4.2 / ex.N); return [px(v), py(ex.C + ex.B * v + ex.A * v * v)]; })} />);
        ex.x.forEach((v, i) => { out.push(<Mark key={`p${i}`} x={px(v)} y={py(ex.y[i])} shape="circle" size={3.4} c={ink.neutral} />); });
        [['all', 0], ['half', 1], ['quarter', 2]].forEach(([n, i]) => out.push(<T key={`pl${i}`} x={px(ex.x[i])} y={bottom + 14} c={ink.axis}>{n}</T>));
        out.push(<Mark key="int" x={px(0)} y={py(ex.C)} shape="diamond" size={3.4} c={ink.own} />);
        out.push(<L key="exl" plain c={ink.line} sw={1.3} p={[[left, py(ex.exact)], [right, py(ex.exact)]]} />);
        out.push(<T key="exl2" x={right} y={py(ex.exact) + 15} a="end" c={ink.line}>{`exact ${f(ex.exact)}`}</T>);
        out.push(<T key="intl" x={left + 8} y={bottom - 6} a="start" c={ink.own}>{`◆ read at 0: ${f(ex.C)}`}</T>);
        out.push(<T key="yl" x={left + 4} y={top + 18} a="start" c={ink.muted}>plug-in (bits)</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>1/N: fewer tries →</T>);
        // (c) occupied values
        const y3 = bottom + 60;
        out.push(<T key="tc" x={2} y={y3 - 6} a="start" c={ink.neutral}>(c) count the values each row used</T>);
        const seen = [0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        const cw = (E - 12) / 21;
        seen.forEach((v, j) => out.push(<Box key={`o${j}`} x={6 + j * cw} y={y3} w={cw - 1} h={12} c={ink.rule} fill={v ? ink.neutral : 'none'} o={0.6} sw={1} />));
        out.push(<T key="oc" x={2} y={y3 + 28} a="start" c={ink.neutral}>{`N_occ(s) = ${seen.filter(Boolean).length} of 21 values`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D7 the decoder and its confusion table */
export function decoderExact() {
  const T = exactTable();
  const choice = Array.from({ length: 21 }, (_, k) => { let best = 0; T.forEach((r, s) => { if (r[k] > T[best][k]) best = s; }); return best; });
  const conf = T.map(r => { const c = Array(N_S).fill(0); r.forEach((p, k) => { c[choice[k]] += p; }); return c; });
  const acc = conf.reduce((a, r, i) => a + r[i], 0) / N_S;
  return { choice, conf, acc, mi: miOfTable(conf.map(r => r.map(x => x / N_S))), miCounts: miOfTable(T.map(r => r.map(x => x / N_S))) };
}
export function DecoderFigure() {
  const d = decoderExact(), k0 = ONE_COUNT, TT = exactTable();
  return <Figure id="decoder">
    <Canvas label={`The decoder: at a count of ${k0} it compares the eight Poisson curves and picks the highest, signal ${d.choice[k0] + 1}. Doing so for every count fills the 8 by 8 confusion table; its exact accuracy is ${f(d.acc)}, and its MI is ${f(d.mi)} bits against ${f(d.miCounts)} in the counts.`} max={320} height={E => Math.round(208 + 8 * Math.min(15, (E - 60) / 8) + 34)}>
      {E => {
        const out = [], left = 22, right = E - 8, top = 18, bottom = 138;
        const px = k => left + ((right - left) * k) / 20, vmax = 0.4, py = p => bottom - ((bottom - top) * p) / vmax;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        TT.forEach((r, s) => out.push(<L key={`c${s}`} plain c={s === d.choice[k0] ? ink.own : ink.rule} sw={s === d.choice[k0] ? 2.2 : 1.1} p={r.slice(0, 20).map((p, k) => [px(k), py(p)])} />));
        out.push(<L key="k0" plain c={ink.text} sw={1.2} dash="3 3" p={[[px(k0), top], [px(k0), bottom]]} />);
        out.push(<T key="k0l" x={px(k0) + 4} y={top + 6} a="start" c={ink.text}>{`heard ${k0}`}</T>);
        [0, 5, 10, 15].forEach(k => out.push(<Tc key={`kt${k}`} x={px(k)} y={bottom + 13} c={ink.axis} lo={1} hi={E - 1}>{`${k}`}</Tc>));
        out.push(<T key="kl" x={right} y={bottom + 27} a="end" c={ink.muted}>knocks heard</T>);
        out.push(<T key="yl" x={2} y={10} a="start" c={ink.muted}>chance of the count, per signal</T>);
        out.push(<T key="ch" x={right} y={bottom + 41} a="end" c={ink.own}>{`highest at ${k0}: signal ${d.choice[k0] + 1} → Ŝ`}</T>);
        // confusion grid
        const g0 = bottom + 70, cell = Math.min(15, (E - 60) / 8), gx = 40;
        out.push(<T key="gt" x={2} y={g0 - 10} a="start" c={ink.neutral}>confusion table (exact)</T>);
        d.conf.forEach((r, i) => {
          out.push(<T key={`gr${i}`} x={gx - 5} y={g0 + i * cell + cell * 0.72} a="end" c={ink.axis}>{`${i + 1}`}</T>);
          r.forEach((p, j) => out.push(<R key={`g${i}-${j}`} x={gx + j * cell} y={g0 + i * cell} w={cell - 0.8} h={cell - 0.8} r={0} c="none" fill={i === j ? ink.line : ink.own} o={Math.min(1, p * 1.6)} sw={0} />));
        });
        out.push(<T key="gx" x={gx + 4 * cell} y={g0 + 8 * cell + 14} c={ink.muted}>decoded Ŝ</T>);
        out.push(<T key="gy" x={2} y={g0 + 4 * cell} a="start" c={ink.muted}>S</T>);
        const tx = gx + 8 * cell + 10;
        if (E - tx > 80) {
          out.push(<T key="r1" x={tx} y={g0 + 14} a="start" c={ink.line}>{`accuracy ${f(d.acc)}`}</T>);
          out.push(<T key="r2" x={tx} y={g0 + 30} a="start" c={ink.own}>{`table MI ${f(d.mi)}`}</T>);
          out.push(<T key="r3" x={tx} y={g0 + 46} a="start" c={ink.neutral}>{`counts ${f(d.miCounts)}`}</T>);
          out.push(<T key="r4" x={tx} y={g0 + 62} a="start" c={ink.muted}>errors fall on</T>);
          out.push(<T key="r5" x={tx} y={g0 + 74} a="start" c={ink.muted}>neighbours</T>);
        } else {
          out.push(<T key="r1" x={2} y={g0 + 8 * cell + 30} a="start" c={ink.line}>{`accuracy ${f(d.acc)}; table MI ${f(d.mi)}`}</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D8 words */
export const WORD_TIMES = [0.3, 0.55, 0.92];
export const WORD = Array.from({ length: 8 }, (_, b) => (WORD_TIMES.some(t => t >= b / 8 && t < (b + 1) / 8) ? 1 : 0)).join('');
export function WordsFigure() {
  const times = WORD_TIMES, bins = 8;
  const word = Array.from({ length: bins }, (_, b) => (times.some(t => t >= b / bins && t < (b + 1) / bins) ? 1 : 0));
  return <Figure id="words">
    <Canvas label={`A spike train in the window cut into ${bins} bins becomes the word ${word.join('')}; its count is ${times.length}. With at most one spike per bin there are 9 possible counts but 256 possible words, drawn as blocks of squares.`} max={300} height={E => 106 + 16 * (Math.min(6.4, (E - 120) / 16) + 1) + 8}>
      {E => {
        const out = [], left = 8, right = E - 8, y = 34, px = t => left + (right - left) * t, bw = (right - left) / bins;
        out.push(<T key="t" x={2} y={10} a="start" c={ink.neutral}>one window, cut into 8 bins</T>);
        out.push(<L key="b" plain c={ink.axis} sw={1.2} p={[[left, y], [right, y]]} />);
        for (let b = 0; b <= bins; b += 1) out.push(<L key={`g${b}`} plain c={ink.axis} sw={1} dash="2 2" p={[[left + b * bw, y - 14], [left + b * bw, y + 8]]} />);
        times.forEach((t, i) => out.push(<L key={`s${i}`} plain c={ink.text} sw={1.8} p={[[px(t), y - 12], [px(t), y + 6]]} />));
        word.forEach((v, b) => out.push(<T key={`w${b}`} x={left + (b + 0.5) * bw} y={y + 24} c={v ? ink.line : ink.axis} b={!!v}>{`${v}`}</T>));
        out.push(<T key="wl" x={2} y={y + 42} a="start" c={ink.line}>{`word ${word.join('')}`}</T>);
        out.push(<T key="cl" x={E - 2} y={y + 42} a="end" c={ink.neutral}>{`count ${times.length}`}</T>);
        const g = 106, sq = Math.min(6.4, (E - 120) / 16);
        out.push(<T key="ct" x={2} y={g - 8} a="start" c={ink.neutral}>9 counts</T>);
        for (let i = 0; i < 9; i += 1) out.push(<R key={`c${i}`} x={4 + (i % 3) * (sq + 1)} y={g + Math.floor(i / 3) * (sq + 1)} w={sq} h={sq} r={0} c="none" fill={ink.neutral} o={0.7} sw={0} />);
        const wx = E - 16 * (sq + 1) - 4;
        out.push(<T key="wt" x={E - 2} y={g - 8} a="end" c={ink.warn}>256 words</T>);
        for (let i = 0; i < 256; i += 1) out.push(<R key={`q${i}`} x={wx + (i % 16) * (sq + 1)} y={g + Math.floor(i / 16) * (sq + 1)} w={sq} h={sq} r={0} c="none" fill={ink.warn} o={0.55} sw={0} />);
        out.push(<T key="n1" x={2} y={g + 3 * (sq + 1) + 16} a="start" c={ink.muted}>a square:</T>);
        out.push(<T key="n2" x={2} y={g + 3 * (sq + 1) + 28} a="start" c={ink.muted}>one column</T>);
        out.push(<T key="n3" x={2} y={g + 3 * (sq + 1) + 40} a="start" c={ink.muted}>of the table</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D9 the bin model */
export function BinModelFigure() {
  const tot = 2.2, ramp = Array.from({ length: 8 }, (_, b) => 0.4 + (1.2 * b) / 7), sum = ramp.reduce((a, b) => a + b, 0);
  const up = ramp.map(v => 1 - Math.exp(-tot * v / sum)), down = [...up].reverse(), even = Array(8).fill(1 - Math.exp(-tot / 8));
  const word = [0, 0, 1, 0, 0, 1, 1, 0];
  const score = p => p.reduce((a, q, b) => a * (word[b] ? q : 1 - q), 1);
  return <Figure id="bin-model">
    <Canvas label={`The bin model keeps one spike probability per bin and signal. Two signals with the same total: one ramps up, one down. The word ${word.join('')} scores ${score(up).toFixed(4)} under the rising signal and ${score(down).toFixed(4)} under the falling one: the late spikes favour the rising one. A third signal with even bins is what the rate world uses.`} max={300} height={268}>
      {E => {
        const out = [], left = 64, right = E - 6, bw = (right - left) / 8;
        const panel = (k, y0, p, name, c) => {
          out.push(<T key={`${k}n`} x={2} y={y0 + 50} a="start" c={c}>{name}:</T>);
          p.forEach((q, b) => {
            const h = 100 * q;
            out.push(<R key={`${k}${b}`} x={left + b * bw + bw * 0.15} y={y0 + 60 - h} w={bw * 0.7} h={h} r={0} c={c} fill={c} o={word[b] ? 0.85 : 0.3} sw={1} />);
          });
          out.push(<L key={`${k}ax`} plain c={ink.axis} sw={1.1} p={[[left, y0 + 60], [right, y0 + 60]]} />);
          out.push(<T key={`${k}s`} x={2} y={y0 + 64} a="start" c={c}>{`${score(p).toFixed(4)}`}</T>);
        };
        panel('u', 14, up, 'rising', ink.line);
        panel('d', 96, down, 'falling', ink.own);
        panel('e', 178, even, 'even', ink.neutral);
        word.forEach((v, b) => out.push(<T key={`w${b}`} x={left + (b + 0.5) * bw} y={256} c={v ? ink.text : ink.axis}>{`${v}`}</T>));
        out.push(<T key="wl" x={2} y={256} a="start" c={ink.muted}>word</T>);
        return out;
      }}
    </Canvas>
    <p className="ninfo-caption-note">Bars: the chance of a spike in each bin; full colour where the word has a spike, pale where it has none. A word's score is the product along the bins of the bar (spike) or one minus the bar (no spike); it is printed under each signal’s name.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D10 Strong et al.'s experiment, schematic */
export function FlyFigure() {
  const r = rng(77), rows = 6, base = [0.08, 0.21, 0.27, 0.52, 0.66, 0.81, 0.9];
  const raster = Array.from({ length: rows }, () => base.filter(() => r.next() > 0.12).map(t => t + (r.next() - 0.5) * 0.02));
  return <Figure id="fly">
    <Canvas label="Schematic after the description in Strong and colleagues' paper, not their figure: a fly held still before a screen of vertical stripes that moves on a random walk, an electrode at the motion-sensitive cell H1, and the spikes on repeats of the same movie. Words read down one moment across repeats measure the noise entropy; words read along the record measure the total entropy." max={300} height={262}>
      {E => {
        const out = [];
        // screen
        out.push(<R key="scr" x={4} y={14} w={60} h={70} r={2} c={ink.rule} />);
        for (let i = 0; i < 8; i += 1) out.push(<R key={`st${i}`} x={6 + i * 7.2} y={16} w={3.6} h={66} r={0} c="none" fill={ink.neutral} o={0.15 + 0.1 * (i % 3)} sw={0} />);
        out.push(<L key="mv" c={ink.line} sw={1.4} p={[[14, 94], [54, 94]]} />);
        out.push(<L key="mv2" c={ink.line} sw={1.4} p={[[54, 94], [14, 94]]} />);
        out.push(<T key="sl" x={4} y={110} a="start" c={ink.line}>random walk</T>);
        // fly
        const fx = 116, fy = 50;
        out.push(<C key="head" x={fx - 14} y={fy} r={7} c={ink.neutral} fill={ink.fill} />);
        out.push(<R key="body" x={fx - 7} y={fy - 6} w={34} h={12} r={6} c={ink.neutral} />);
        out.push(<L key="wing" plain c={ink.rule} sw={1.2} p={[[fx, fy - 6], [fx + 16, fy - 22], [fx + 22, fy - 8]]} />);
        out.push(<L key="el" plain c={ink.text} sw={1.5} p={[[fx - 14, fy - 30], [fx - 14, fy - 6]]} />);
        out.push(<T key="h1" x={fx - 10} y={fy - 32} a="start" c={ink.neutral}>electrode at H1</T>);
        out.push(<T key="hs" x={fx - 22} y={fy + 24} a="start" c={ink.muted}>fly held still</T>);
        out.push(<T key="sch" x={E - 2} y={fy + 38} a="end" c={ink.muted}>schematic</T>);
        // raster
        const top = 132, left = 54, right = E - 6, px = t => left + (right - left) * t, rh = 12;
        out.push(<T key="rt" x={2} y={top - 6} a="start" c={ink.neutral}>repeats of one movie</T>);
        raster.forEach((ts, i) => {
          out.push(<T key={`rn${i}`} x={left - 6} y={top + i * rh + 9} a="end" c={ink.axis}>{`${i + 1}`}</T>);
          ts.forEach((t, j) => out.push(<L key={`s${i}-${j}`} plain c={ink.text} sw={1.4} p={[[px(t), top + i * rh + 1], [px(t), top + i * rh + 10]]} />));
        });
        out.push(<R key="col" x={px(0.18)} y={top - 2} w={px(0.3) - px(0.18)} h={rows * rh + 3} r={0} c={ink.line} sw={1.6} />);
        out.push(<R key="row" x={left - 2} y={top + 2 * rh - 1} w={right - left + 4} h={rh} r={0} c={ink.own} sw={1.4} dash="4 3" />);
        const yb = top + rows * rh + 16;
        out.push(<T key="cl" x={2} y={yb} a="start" c={ink.line}>down one moment: noise entropy</T>);
        out.push(<T key="rl" x={2} y={yb + 14} a="start" c={ink.own}>along the record: total entropy</T>);
        out.push(<T key="dl" x={2} y={yb + 28} a="start" c={ink.neutral}>information = total − noise</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D11 the speller and one selection */
export const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ_⌫'.split('');
export function SpellerFigure() {
  const target = 9, nRep = 4; // key J
  const r = rng(3);
  const others = Array.from({ length: nRep }, () => Array.from({ length: 5 }, () => r.next() * 2 - 1));
  return <Figure id="speller">
    <Canvas label={`The speller: a 4 by 7 grid of 27 letters and space and a backspace key. One selection: a pause of 2.0 s, then ${nRep} repetitions of 1.2 s; after each repetition the intended key's mean score rises above the others, and the highest key is chosen at the end. Keys in the intended key's row and column light up with it in the neighbour-error world.`} max={300} height={340}>
      {E => {
        const out = [], cw = Math.min(26, (E - 8) / 7), gx = (E - 7 * cw) / 2;
        KEYS.forEach((k, i) => {
          const rr = Math.floor(i / 7), cc = i % 7, sameLine = rr === Math.floor(target / 7) || cc === target % 7;
          out.push(<Box key={`k${i}`} x={gx + cc * cw} y={6 + rr * 22} w={cw - 3} h={19} c={i === target ? ink.line : sameLine ? ink.own : ink.rule} fill={i === target ? ink.line : 'none'} o={0.3} sw={i === target ? 2 : 1.2} />);
          out.push(<T key={`t${i}`} x={gx + cc * cw + (cw - 3) / 2} y={6 + rr * 22 + 14} c={i === target ? ink.text : ink.neutral}>{k}</T>);
        });
        out.push(<T key="n1" x={2} y={108} a="start" c={ink.line}>amber: intended (J)</T>);
        out.push(<T key="n2" x={2} y={122} a="start" c={ink.own}>blue: its row and column</T>);
        out.push(<T key="n3" x={E - 2} y={108} a="end" c={ink.neutral}>⌫ backspace</T>);
        out.push(<T key="n4" x={E - 2} y={122} a="end" c={ink.neutral}>_ space</T>);
        // timeline
        const top = 160, left = 8, right = E - 8, total = 2 + 1.2 * nRep, px = t => left + ((right - left) * t) / total;
        out.push(<T key="tl" x={2} y={top - 8} a="start" c={ink.neutral}>one selection</T>);
        out.push(<Box key="pause" x={px(0)} y={top} w={px(2) - px(0)} h={16} c={ink.rule} />);
        out.push(<T key="pl" x={(px(0) + px(2)) / 2} y={top + 12} c={ink.muted}>pause</T>);
        for (let i = 0; i < nRep; i += 1) {
          out.push(<Box key={`rp${i}`} x={px(2 + 1.2 * i)} y={top} w={px(1.2) - px(0) - 1} h={16} c={ink.line} fill={ink.line} o={0.15} />);
          out.push(<T key={`rl${i}`} x={px(2 + 1.2 * i + 0.6)} y={top + 12} c={ink.line}>{`${i + 1}`}</T>);
        }
        out.push(<T key="ts" x={right} y={top + 30} a="end" c={ink.muted}>{`t_sel = 2.0 + 1.2 × ${nRep} = ${f(total, 1)} s`}</T>);
        // scores
        const sy0 = top + 62, sy1 = top + 140, py = v => sy1 - ((sy1 - sy0) * (v + 1.2)) / 3.4;
        out.push(<T key="sl" x={2} y={sy0 - 16} a="start" c={ink.neutral}>mean score (noise SDs)</T>);
        [0, 1.5].forEach(v => { out.push(<L key={`sg${v}`} plain c={ink.axis} sw={1} dash="2 3" p={[[px(2), py(v)], [right, py(v)]]} />); out.push(<T key={`sv${v}`} x={px(2) - 5} y={py(v) + 3.4} a="end" c={ink.axis}>{`${v}`}</T>); });
        const tgt = [], oth = Array.from({ length: 5 }, () => []);
        let ts = 0; const os = Array(5).fill(0);
        for (let i = 0; i < nRep; i += 1) {
          ts += 1.5 + (others[i][0] * 0.3); tgt.push([px(2 + 1.2 * (i + 1)), py(ts / (i + 1))]);
          for (let j = 0; j < 5; j += 1) { os[j] += others[i][j] * 1.3; oth[j].push([px(2 + 1.2 * (i + 1)), py(os[j] / (i + 1))]); }
        }
        oth.forEach((p, j) => out.push(<L key={`o${j}`} plain c={ink.rule} sw={1.1} p={p} />));
        out.push(<L key="tg" plain c={ink.line} sw={2.2} p={tgt} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[px(2), sy1], [right, sy1]]} />);
        out.push(<T key="tgl" x={right} y={tgt[tgt.length - 1][1] - 8} a="end" c={ink.line}>J</T>);
        out.push(<T key="ol" x={2} y={sy1 + 16} a="start" c={ink.rule}>grey: other keys</T>);
        out.push(<T key="ch" x={2} y={sy1 + 30} a="start" c={ink.line}>highest at the end: chosen</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D12 the backspace walk, and the correction cost */
const WALK1 = [ // [intended, chosen, right?, text after, progress]
  ['T', 'T', 1, 'T', 1], ['R', 'R', 1, 'TR', 2], ['A', 'E', 0, 'TRE', 1], ['⌫', '⌫', 1, 'TR', 2],
  ['A', 'A', 1, 'TRA', 3], ['I', '⌫', 0, 'TR', 2], ['A', 'A', 1, 'TRA', 3], ['I', 'I', 1, 'TRAI', 4]];
const WALK2 = [
  ['T', 'T', 1, 'T', 1], ['R', 'R', 1, 'TR', 2], ['A', 'E', 0, 'TRE', 0], ['⌫', '⌫', 1, 'TR·', 1],
  ['✓', '✓', 1, 'TR', 2], ['A', 'A', 1, 'TRA', 3], ['I', 'I', 1, 'TRAI', 4], ['N', 'N', 1, 'TRAIN', 5]];
export function WalkFigure() {
  return <Figure id="walk">
    <Canvas label="Copy-typing TRAIN, eight selections in two strips. Top, cost 1: a wrong selection moves progress down by one, whatever was intended, and a right one moves it up by one. Bottom, cost 2: a wrong letter takes two right selections to clear, backspace and confirm, so a wrong selection costs two steps of progress." max={320} height={E => (E >= 310 ? 336 : 562)}>
      {E => {
        const out = [], left = 54, per = E >= 310 ? 8 : 4, cw = (E - left - 4) / per, block = 98;
        const strip = (k, y0, rows, title) => {
          out.push(<T key={`${k}t`} x={2} y={y0 - 8} a="start" c={ink.neutral}>{title}</T>);
          for (let part = 0; part < 8 / per; part += 1) {
            const yb = y0 + part * block;
            ['meant', 'chosen', 'text', 'progress'].forEach((h, i) => out.push(<T key={`${k}h${part}${i}`} x={2} y={yb + 12 + i * 22} a="start" c={ink.muted}>{h}</T>));
            rows.slice(part * per, (part + 1) * per).forEach(([want, got, ok, text, prog], jj) => {
              const j = part * per + jj, x = left + (jj + 0.5) * cw;
              out.push(<T key={`${k}w${j}`} x={x} y={yb + 12} c={ink.neutral}>{want}</T>);
              out.push(<Box key={`${k}gb${j}`} x={x - cw / 2 + 2} y={yb + 22} w={cw - 4} h={18} c={ok ? ink.line : ink.warn} fill={ok ? ink.line : ink.warn} o={0.2} />);
              out.push(<T key={`${k}g${j}`} x={x} y={yb + 35} c={ok ? ink.line : ink.warn}>{got}</T>);
              out.push(<T key={`${k}tx${j}`} x={x} y={yb + 56} c={ink.text}>{text}</T>);
              out.push(<T key={`${k}p${j}`} x={x} y={yb + 78} c={ok ? ink.line : ink.warn} b>{`${prog}`}</T>);
            });
          }
        };
        const h = (8 / per) * block;
        strip('a', 22, WALK1, 'cost 1: backspace only');
        strip('b', 22 + h + 32, WALK2, 'cost 2: backspace, then confirm');
        const yf = 22 + 2 * h + 52;
        out.push(<T key="f1" x={2} y={yf} a="start" c={ink.line}>per selection, on average:</T>);
        out.push(<T key="f2" x={2} y={yf + 16} a="start" c={ink.text}>cost 1: +p − (1 − p) = 2p − 1</T>);
        out.push(<T key="f3" x={2} y={yf + 32} a="start" c={ink.text}>cost k: +p − k(1 − p)</T>);
        out.push(<T key="f4" x={2} y={yf + 48} a="start" c={ink.text}>        = 1 − (k + 1)(1 − p)</T>);
        return out;
      }}
    </Canvas>
    <p className="ninfo-caption-note">Amber: a right selection; coral: a wrong one. In the second strip the dot after TR marks a deletion waiting for its confirm; progress counts a wrong letter as two steps still to undo.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D13 two confusion tables at equal accuracy */
export function ConfusionPairFigure() {
  const pick = (errors, nRep) => results.E3.find(r => r.errors === errors && r.n_rep === nRep);
  const a = pick('even', 3), b = pick('neighbour', 8);
  const bits = r => { const C = r.confusion_counts; return { mi: miOfTable(C), acc: C.reduce((s, row, i) => s + row[i], 0) / C.flat().reduce((x, y) => x + y, 0) }; };
  const A = bits(a), B = bits(b);
  return <Figure id="confusion-pair">
    <Canvas label={`Two confusion tables of the speller with nearly the same accuracy. Even errors, 3 repetitions: accuracy ${f(A.acc, 3)}, the formula gives ${f(formulaBits(A.acc, 28))} bits per selection and the table holds ${f(A.mi)}. Neighbour errors, 8 repetitions: accuracy ${f(B.acc, 3)}, the formula gives ${f(formulaBits(B.acc, 28))} and the table holds ${f(B.mi)}; its errors lie in the intended key's row and column.`} max={320} height={(E => (E >= 300 ? 220 : 36 + 2 * Math.min(E - 8, 180) + 78))}>
      {E => {
        const out = [], side = E >= 300, size = side ? (E - 24) / 2 : Math.min(E - 8, 180), cell = size / 28;
        const grid = (k, x0, y0, r, title, s) => {
          out.push(<T key={`${k}t`} x={x0} y={y0 - 22} a="start" c={ink.neutral}>{title}</T>);
          out.push(<T key={`${k}s`} x={x0} y={y0 - 8} a="start" c={ink.muted}>{s}</T>);
          const CC = r.confusion_counts, tot = CC.map(row => row.reduce((p, q) => p + q, 0));
          CC.forEach((row, i) => row.forEach((v, j) => { if (v) out.push(<R key={`${k}${i}-${j}`} x={x0 + j * cell} y={y0 + i * cell} w={cell} h={cell} r={0} c="none" fill={i === j ? ink.line : ink.warn} o={Math.min(1, i === j ? v / tot[i] : 6 * v / tot[i])} sw={0} />); }));
          out.push(<R key={`${k}f`} x={x0} y={y0} w={size} h={size} r={0} c={ink.axis} sw={1} />);
          out.push(<T key={`${k}b`} x={x0} y={y0 + size + 14} a="start" c={ink.text}>{`formula ${f(formulaBits(bitsOf(r).acc, 28))}, table ${f(bitsOf(r).mi)}`}</T>);
        };
        const bitsOf = r => (r === a ? A : B);
        grid('a', 4, 36, a, 'even errors', `accuracy ${f(A.acc, 3)}`);
        if (side) grid('b', size + 20, 36, b, 'neighbour errors', `accuracy ${f(B.acc, 3)}`);
        else grid('b', 4, 36 + size + 56, b, 'neighbour errors', `accuracy ${f(B.acc, 3)}`);
        return out;
      }}
    </Canvas>
    <p className="ninfo-caption-note">Rows: intended key; columns: chosen key; amber diagonal: right selections; coral: errors (drawn six times stronger so that they show). Bits per selection; from 40,000 simulated selections of one final run.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D14 a calibration block */
export function CalibrationFigure() {
  const r = rng(19), p = results.E3.find(x => x.errors === 'even' && x.n_rep === 4).p_acc.mean;
  const ticks = Array.from({ length: 30 }, () => (r.next() < p ? 1 : 0));
  const k = ticks.reduce((a, b) => a + b, 0), n = 30, z = 1.96, ph = k / n;
  const centre = (ph + z * z / (2 * n)) / (1 + z * z / n), half = (z / (1 + z * z / n)) * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n));
  const lo = centre - half, hi = Math.min(1, centre + half), rate = q => formulaBits(q, 28) * 60 / (2 + 1.2 * 4);
  return <Figure id="calibration">
    <Canvas label={`One block of 30 calibration selections at 4 repetitions: ${k} right. Accuracy ${f(ph)}, Wilson 95 % interval ${f(lo)} to ${f(hi)}; the formula's rate ${f(rate(ph), 1)} bits per minute, from ${f(rate(lo), 1)} to ${f(rate(hi), 1)} over that interval.`} max={300} height={150}>
      {E => {
        const out = [], cw = (E - 8) / 30;
        out.push(<T key="t" x={2} y={10} a="start" c={ink.neutral}>30 calibration selections</T>);
        ticks.forEach((v, i) => out.push(<R key={`b${i}`} x={4 + i * cw} y={18} w={cw - 1.2} h={16} r={1} c={v ? ink.line : ink.warn} fill={v ? ink.line : ink.warn} o={0.6} sw={0} />));
        out.push(<T key="a" x={2} y={56} a="start" c={ink.text}>{`${k} right → accuracy ${f(ph)}`}</T>);
        out.push(<T key="b" x={2} y={72} a="start" c={ink.muted}>{`95 % interval ${f(lo)} to ${f(hi)}`}</T>);
        out.push(<T key="c" x={2} y={96} a="start" c={ink.line}>{`formula's rate ${f(rate(ph), 1)} bits/min`}</T>);
        out.push(<T key="d" x={2} y={112} a="start" c={ink.muted}>{`interval: ${f(rate(lo), 1)} to ${f(rate(hi), 1)} bits/min`}</T>);
        out.push(<T key="e" x={2} y={136} a="start" c={ink.muted}>{`true accuracy ${f(p, 3)}: ${f(rate(p), 1)} bits/min`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { SIGNALS, poissonPmf };
