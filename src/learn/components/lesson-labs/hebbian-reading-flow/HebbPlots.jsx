import { Canvas, Figure, ink, Key, L, Mark, R, Sub, T, Tc } from './HebbShared.jsx';
import { e1, e2, e3, e4 } from '../../../data/hebbian-results.js';

/* Drawings of the lesson Hebbian Learning & Synaptic Plasticity that carry numbers.  Every plotted
 * value is read from hebbian-results.js (the saved program outputs); series are named in a key
 * under each plot, never on the plot, so that no label can sit on a line. */

const fx = (v, d = 1) => v.toFixed(d).replace('-', '−');
const median = a => { const s = a.filter(v => v !== null && Number.isFinite(v)).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
export const VOICE_INK = [ink.alto, ink.alto, ink.alto, ink.alto, ink.tenor, ink.tenor, ink.tenor, ink.tenor, ink.solo, ink.drone, ink.drone, ink.drone];
export const supTen = e => `10${String(e).replace('-', '⁻').split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789⁻'.indexOf(ch)] ?? ch).join('')}`;

/** A plot frame. x and y: {lo, hi, log, ticks, name, fmt}. series: [{pts, c, dash, marks, shape, sw}]. */
export function Plot({ label, x, y, series, height = 170, extra, max = 300, fit = false, left: L0 = 40 }) {
  return <Canvas label={label} height={height} max={max} fit={fit}>
    {E => {
      const out = [], left = L0, right = E - 10, top = 22, bot = height - 36;
      const map = (a, v, lo, hi) => (a.log ? (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) : (v - lo) / (hi - lo));
      const X = v => left + (right - left) * map(x, Math.min(x.hi, Math.max(x.lo, v)), x.lo, x.hi);
      const Y = v => bot - (bot - top) * map(y, Math.min(y.hi, Math.max(y.lo, v)), y.lo, y.hi);
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
      x.ticks.forEach((t, i) => { out.push(<L key={`xt${i}`} plain c={ink.axis} sw={1} p={[[X(t), bot], [X(t), bot + 4]]} />); out.push(<Tc key={`xl${i}`} x={X(t)} y={bot + 15} c={ink.muted} lo={left - 20} hi={E - 2}>{x.fmt ? x.fmt(t) : String(t)}</Tc>); });
      y.ticks.forEach((t, i) => { out.push(<L key={`yt${i}`} plain c={ink.axis} sw={1} p={[[left - 4, Y(t)], [left, Y(t)]]} />); out.push(<T key={`yl${i}`} x={left - 6} y={Y(t) + 4} a="end" c={ink.muted}>{y.fmt ? y.fmt(t) : String(t)}</T>); });
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 30} c={ink.muted}>{x.name}</T>);
      out.push(<T key="yn" x={4} y={10} a="start" c={ink.muted}>{y.name}</T>);
      if (extra) out.push(...extra({ X, Y, left, right, top, bot, E }));
      series.forEach((s, i) => {
        const pts = s.pts.filter(([a, b]) => a !== null && b !== null && b !== undefined && a >= x.lo && a <= x.hi && b >= y.lo && b <= y.hi);
        if (pts.length > 1 && !s.marksOnly) out.push(<L key={`s${i}`} plain c={s.c} sw={s.sw ?? 2} dash={s.dash} p={pts.map(([a, b]) => [X(a), Y(b)])} />);
        if (s.marks) pts.forEach(([a, b], j) => out.push(<Mark key={`m${i}-${j}`} x={X(a)} y={Y(b)} c={s.c} shape={s.shape || 'circle'} size={s.size || 3} hollow={s.hollow} />));
      });
      return out;
    }}
  </Canvas>;
}

/* ---------------------------------------------------------------- |w| against bars */

const BAR_AXIS = { lo: 0, hi: 20000, ticks: [0, 10000, 20000], name: 'bars heard', fmt: t => t.toLocaleString('en-GB') };
const NORM_AXIS = { lo: 1e-4, hi: 1e12, log: true, ticks: [1e-4, 1, 1e4, 1e8, 1e12], name: 'weight length |w|', fmt: t => supTen(Math.round(Math.log10(t))) };
const barsOf = n => Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 500 * i));

export const NORM_SERIES = [
  ['hebb', 'plain Hebb', ink.warn, undefined],
  ['cov', 'covariance rule', ink.warn, '5 3'],
  ['leak0.98', 'fixed leak at 0.98 λ₁(Qₓ)', ink.solo, undefined],
  ['leak1.02', 'fixed leak at 1.02 λ₁(Qₓ)', ink.solo, '5 3'],
  ['clip', 'hard bounds', ink.neutral, '2 3'],
  ['oja_c', "Oja's rule, centred", ink.alto, undefined],
];

export function NormFigure() {
  const R = e1.apart.rules;
  const series = NORM_SERIES.map(([k, , c, dash]) => {
    const m = R[k].norm_median, b = barsOf(m.length);
    return { pts: m.map((v, i) => [b[i], v === null ? 1e12 : v]).filter(([, v]) => v !== null), c, dash };
  });
  return <Figure id="norms">
    <Plot label="Weight length against bars heard, median of twenty choirs, logarithmic axis. Plain Hebb and the covariance rule climb in straight lines on the logarithmic axis and leave the top of the plot; the fixed leak at 0.98 of the top eigenvalue of the second-moment matrix Q x climbs slowly, at 1.02 it falls; hard bounds level off; Oja's rule settles at a length of 1."
      x={BAR_AXIS} y={NORM_AXIS} series={series} height={200} left={46} />
    <Key items={NORM_SERIES.map(([, name, c, dash]) => ({ name, c, line: true, dash }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- weights per voice */

export function WeightBars({ w, label, scale = null, height = 120, note }) {
  return <Canvas label={label} height={height} max={300}>
    {E => {
      const out = [], left = 34, right = E - 6, top = note ? 24 : 10, bot = height - 30, n = 12;
      const finite = w.filter(v => v !== null && Number.isFinite(v));
      const hi = scale ?? Math.max(1e-9, ...finite.map(Math.abs));
      const lo = Math.min(0, ...finite) < -0.02 * hi ? -hi : 0;
      const Y = v => bot - (bot - top) * (v - lo) / (hi - lo);
      const bw = (right - left) / n;
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
      if (lo < 0) out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, Y(0)], [right, Y(0)]]} />);
      out.push(<T key="hi" x={left - 4} y={top + 8} a="end" c={ink.muted}>{fx(hi, 2)}</T>);
      out.push(<T key="lo" x={left - 4} y={bot} a="end" c={ink.muted}>{lo < 0 ? fx(lo, 2) : '0'}</T>);
      w.forEach((v, i) => {
        if (v === null || !Number.isFinite(v)) return;
        const a = Y(Math.max(lo, Math.min(hi, v))), b = Y(0);
        out.push(<R key={`b${i}`} x={left + i * bw + 2} y={Math.min(a, b)} w={bw - 4} h={Math.max(1, Math.abs(b - a))} c={VOICE_INK[i]} fill={VOICE_INK[i]} o={0.6} r={1} />);
      });
      [['altos', 0, 4], ['tenors', 4, 8], ['solo', 8, 9], ['drone', 9, 12]].forEach(([nm, a, b]) => out.push(<T key={nm} x={left + bw * (a + b) / 2} y={bot + 16} c={VOICE_INK[a]}>{nm}</T>));
      if (note) out.push(<T key="note" x={right} y={12} a="end" c={ink.muted}>{note}</T>);
      return out;
    }}
  </Canvas>;
}

export function GradedFigure({ seedIndex = 1 }) {
  const c = e1.cross;
  return <Figure id="graded">
    <WeightBars w={c.pc1} scale={0.6} label={`The first axis of the input covariance, PC1, for the choir whose sections sing a little together: altos ${fx(c.pc1_groups.altos, 3)} each, tenors ${fx(c.pc1_groups.tenors, 3)}, soloist and drone near 0.`} note="PC1 (computed)" />
    <WeightBars w={c.oja_w[seedIndex]} scale={0.6} label={`Oja's rule, centred, after 20,000 bars in choir ${2901 + seedIndex}: graded weights close to PC1.`} note="Oja: graded" />
    <WeightBars w={c.subtr_w[seedIndex]} scale={0.75} label={`Subtractive normalisation after 20,000 bars in choir ${2901 + seedIndex}: four weights at the upper bound 0.75, the others near 0.`} note="subtractive: sharpened" />
  </Figure>;
}

/* ---------------------------------------------------------------- the counted rule against Oja */

export function AngleFigure() {
  const rows = e1.counted;
  const ns = rows.map(r => r.n);
  return <Figure id="angles">
    <Plot label={`Angle to PC1 in degrees against the number of bars, logarithmic axis, median of twenty choirs. The counted rule: ${rows.map(r => fx(median(r.counted), 1)).join(', ')} degrees at ${ns.join(', ')} bars. Oja's rule in its better tuned form: ${rows.map(r => fx(median(r.oja), 1)).join(', ')}.`}
      x={{ lo: 40, hi: 6500, log: true, ticks: ns, name: 'bars heard (n)' }}
      y={{ lo: 0, hi: 24, ticks: [0, 6, 12, 18, 24], name: 'angle to PC1 (°)' }}
      series={[{ pts: rows.map(r => [r.n, median(r.counted)]), c: ink.alto, marks: true, size: 3.4 },
        { pts: rows.map(r => [r.n, median(r.oja)]), c: ink.warn, marks: true, shape: 'square', size: 3, dash: '5 3' }]} height={190} />
    <Key items={[{ name: 'the counted rule (store, covariance, eigenvector)', c: ink.alto }, { name: "Oja's rule, one pass, its better tuned step", c: ink.warn, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- selectivity strips */

export function SelectivityFigure() {
  const rows = [['sliding threshold (BCM)', e2.bcm.sel, ink.alto], ['subtractive', e2.subtr.sel, ink.tenor], ['the imprint', e2.imprint.sel, ink.neutral], ["Oja's rule, raw", e2.oja.sel, ink.warn]];
  return <Figure id="selectivity">
    <Canvas label={`Selectivity of the singer after 40,000 bars of songs, one dot per choir, twenty choirs per row. Sliding threshold: median ${fx(median(e2.bcm.sel), 3)}. Subtractive normalisation: ${fx(median(e2.subtr.sel), 3)}. The imprint: ${fx(median(e2.imprint.sel), 3)}. Oja's rule on raw notes: ${fx(median(e2.oja.sel), 3)}.`} height={176} max={300}>
      {E => {
        const out = [], left = 12, right = E - 10, X = v => left + (right - left) * v;
        rows.forEach(([name, vals, c], k) => {
          const y = 30 + 34 * k;
          out.push(<T key={`n${k}`} x={left} y={y - 8} a="start" c={c}>{name}</T>);
          out.push(<L key={`l${k}`} plain c={ink.axis} sw={1} p={[[left, y + 6], [right, y + 6]]} />);
          vals.forEach((v, i) => v !== null && out.push(<Mark key={`d${k}${i}`} x={X(v)} y={y + 6} c={c} size={2.6} />));
        });
        [0, 0.5, 1].forEach(t => out.push(<T key={`t${t}`} x={X(t)} y={168} a={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'} c={ink.muted}>{String(t)}</T>));
        return out;
      }}
    </Canvas>
    <p className="hebb-caption-note">Selectivity: 1 − (mean response to the other three songs ÷ response to the best song); 1 answers one song only, 0 answers all four alike.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- STDP: weight histograms */

function Hist({ groups, label, height = 140 }) {
  return <Canvas label={label} height={height} max={300}>
    {E => {
      const out = [], left = 34, right = E - 8, top = 12, bot = height - 30, nb = 10;
      const hs = groups.map(([, vals]) => { const h = new Array(nb).fill(0); vals.forEach(v => { h[Math.min(nb - 1, Math.floor(v * nb))] += 1; }); return h.map(x => x / vals.length); });
      const bw = (right - left) / nb, sub = bw / groups.length;
      const Y = v => bot - (bot - top) * v;
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
      hs.forEach((h, g) => h.forEach((v, i) => v > 0 && out.push(<R key={`b${g}${i}`} x={left + i * bw + g * sub + 1} y={Y(v)} w={sub - 2} h={bot - Y(v)} c={groups[g][2]} fill={groups[g][2]} o={0.6} r={1} />)));
      out.push(<T key="y1" x={left - 4} y={top + 8} a="end" c={ink.muted}>100%</T>);
      out.push(<T key="y0" x={left - 4} y={bot} a="end" c={ink.muted}>0</T>);
      out.push(<T key="x0" x={left} y={bot + 14} a="start" c={ink.muted}>0</T>);
      out.push(<T key="x1" x={right} y={bot + 14} a="end" c={ink.muted}><Sub b="w" s="max" /></T>);
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 26} c={ink.muted}>final weight (10 bins)</T>);
      return out;
    }}
  </Canvas>;
}

export function SectionHistFigure() {
  const wm = 0.15, runs = e3.section.runs;
  const sec = runs.flatMap(r => r.w.slice(0, 50).map(v => v / wm)), rest = runs.flatMap(r => r.w.slice(50).map(v => v / wm));
  return <Figure id="section-hist">
    <Hist groups={[['section', sec, ink.alto], ['alone', rest, ink.neutral]]} label="Final weights after 900 s, ten choirs pooled, as shares of voices in ten bins from 0 to the upper bound. The section's weights pile up in the top bin; the voices singing alone split between the bottom bin and the top bin." />
    <Key items={[{ name: 'the section (50 voices sharing entries)', c: ink.alto, shape: 'square' }, { name: 'voices alone (150)', c: ink.neutral, shape: 'square' }]} />
  </Figure>;
}

export function EchoHistFigure() {
  const wm = 0.15, runs = e3.echoes.runs;
  const pick = (a, b) => runs.flatMap(r => r.w.slice(a, b).map(v => v / wm));
  return <Figure id="echo-hist">
    <Hist groups={[['leaders', pick(0, 50), ink.alto], ['echoes', pick(50, 100), ink.warn], ['alone', pick(100, 200), ink.neutral]]} label="Final weights after 900 s with leaders, echoes and voices alone, ten choirs pooled. Leaders end in the top bin, echoes in the bottom bin, voices alone in both." />
    <Key items={[{ name: 'leaders', c: ink.alto, shape: 'square' }, { name: 'echoes (10 ms after the singer)', c: ink.warn, shape: 'square' }, { name: 'alone', c: ink.neutral, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- STDP: output rate over time */

export function RateFigure() {
  const r = e3.rate, h = r.hist;
  const mean = (row, idx) => idx.reduce((s, i) => s + row[i], 0) / idx.length;
  const s10 = h.map(x => [x.t_s, mean(x.rate_hz, [0, 1, 2, 3, 4])]), s20 = h.map(x => [x.t_s, mean(x.rate_hz, [5, 6, 7, 8, 9])]);
  const f10 = mean(r.runs.map(x => x.frozen_out_hz), [0, 1, 2, 3, 4]), f20 = mean(r.runs.map(x => x.frozen_out_hz), [5, 6, 7, 8, 9]);
  const top = Math.ceil(Math.max(f20, ...s20.map(p => p[1]), ...s10.map(p => p[1])) / 20) * 20;
  return <Figure id="rate">
    <Plot label={`The singer's rate in 50 second steps over 900 s, mean of five choirs, with the rule on. Voices at 10 Hz: from ${fx(s10[0][1], 1)} to ${fx(s10[s10.length - 1][1], 1)} Hz. Voices at 20 Hz: from ${fx(s20[0][1], 1)} to ${fx(s20[s20.length - 1][1], 1)} Hz. With the weights held at their start the singer fires ${fx(f10, 1)} and ${fx(f20, 1)} Hz, drawn as short marks at the left.`}
      x={{ lo: 0, hi: 900, ticks: [0, 300, 600, 900], name: 'time (s)' }}
      y={{ lo: 0, hi: top, ticks: [0, top / 2, top], name: 'singer (Hz)' }}
      series={[{ pts: s10, c: ink.tenor }, { pts: s20, c: ink.alto, dash: '5 3' }, { pts: [[0, f10]], c: ink.tenor, marks: true, marksOnly: true, shape: 'diamond', size: 3.6 }, { pts: [[0, f20]], c: ink.alto, marks: true, marksOnly: true, shape: 'diamond', size: 3.6, hollow: true }]} height={180} />
    <Key items={[{ name: 'voices at 10 Hz', c: ink.tenor, line: true }, { name: 'voices at 20 Hz', c: ink.alto, line: true, dash: '5 3' }, { name: 'weights held at start (10 Hz)', c: ink.tenor, shape: 'diamond' }, { name: 'weights held at start (20 Hz)', c: ink.alto, shape: 'diamond', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- STDP: the correlogram times the window */

export const WIN = lag => (lag > 0 ? Math.exp(-lag / 20) : -1.05 * Math.exp(lag / 20));

export function CorrelogramFigure() {
  const d = e3.drift.delays.find(x => x.delay_ms === 10).correlogram;
  const centres = d.edges_ms.slice(0, -1).map((a, i) => (a + d.edges_ms[i + 1]) / 2);
  const groups = [['leaders', ink.alto], ['echoes', ink.warn], ['alone', ink.neutral]];
  return <Figure id="correlogram">
    {groups.map(([g, c]) => {
      const h = d.pairs_per_s_per_ms[g], sum = h.reduce((s, v, i) => s + v * WIN(centres[i]), 0);
      const hmax = Math.max(...Object.values(d.pairs_per_s_per_ms).flat());
      const pmax = Math.max(...Object.values(d.pairs_per_s_per_ms).flatMap(v => v.map((x, i) => Math.abs(x * WIN(centres[i])))));
      return <Canvas key={g} label={`${g}: pairs of a ${g === 'alone' ? 'lone voice' : g === 'echoes' ? 'echo' : 'leader'} spike and a singer spike per second per voice, in 1 millisecond bins of the lag from minus 50 to plus 50 ms, laid over the window. The coloured scale at the left runs from 0 to ${fx(hmax, 1)} pairs per second per voice per millisecond, the same in all three panels. The products are shaded amber where they strengthen and blue where they weaken; their sum is ${fx(sum, 3)} A plus per voice per second.`} height={130} max={300}>
        {E => {
          const out = [], left = 30, right = E - 8, top = 22, zero = 70, X = t => left + (right - left) * (t + 50) / 100;
          const Hs = v => zero - 44 * v / hmax, Ws = v => zero - 24 * v;
          out.push(<T key="t" x={4} y={12} a="start" c={c}>{`${g}: sum ${sum > 0 ? '+' : ''}${fx(sum, 3)} A₊/voice/s`}</T>);
          out.push(<L key="z" plain c={ink.axis} sw={1} p={[[left, zero], [right, zero]]} />);
          out.push(<L key="ys" plain c={c} sw={1} p={[[left, zero], [left, Hs(hmax)]]} />);
          out.push(<T key="yt" x={left - 3} y={Hs(hmax) + 4} a="end" c={c}>{fx(hmax, 1)}</T>);
          out.push(<T key="y0" x={left - 3} y={zero + 4} a="end" c={c}>0</T>);
          out.push(<L key="m" plain c={ink.axis} sw={1} dash="2 3" p={[[X(0), top], [X(0), 112]]} />);
          centres.forEach((t, i) => {
            const p = h[i] * WIN(t), hh = 40 * p / pmax;
            if (Math.abs(hh) > 0.05) out.push(<R key={`p${i}`} x={X(t - 0.5)} y={Math.min(zero, zero - hh)} w={X(1) - X(0)} h={Math.abs(hh)} c="none" fill={p > 0 ? ink.up : ink.down} o={0.45} r={0} sw={0} />);
          });
          out.push(<L key="w" plain c={ink.muted} sw={1.2} dash="4 3" p={centres.map(t => [X(t), Ws(WIN(t))])} />);
          out.push(<L key="h" plain c={c} sw={1.6} p={centres.map((t, i) => [X(t), Hs(h[i])])} />);
          out.push(<T key="x1" x={left} y={126} a="start" c={ink.muted}>−50</T>);
          out.push(<T key="x2" x={X(0)} y={126} c={ink.muted}>0</T>);
          out.push(<T key="x3" x={right} y={126} a="end" c={ink.muted}>+50 ms</T>);
          return out;
        }}
      </Canvas>;
    })}
    <Key items={[{ name: 'pairs per s per voice per ms (the cross-correlogram; scale at left)', c: ink.neutral, line: true }, { name: 'the window (shape only)', c: ink.muted, line: true, dash: '4 3' }, { name: 'product: strengthens', c: ink.up, shape: 'square' }, { name: 'product: weakens', c: ink.down, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the late nod */

export function NodPlotFigure() {
  const taus = [0.1, 0.3, 1, 3, 10];
  const ser = [[0.5, ink.alto, undefined, 'circle'], [1, ink.tenor, '5 3', 'square'], [2, ink.warn, '2 3', 'triangle']].map(([d, c, dash, shape], j) => ({ pts: taus.map(t => [t * [0.9, 1, 1.11][j], e4.find(r => r.delay_s === d && r.rule === 'trace' && r.tau_elig_s === t).first]), c, dash, marks: true, shape, size: 3.2 }));
  return <Figure id="nod-plot">
    <Plot label="Choirs out of twenty in which voice 3 ends with the largest weight, against the trace's time constant on a logarithmic axis, for nods 0.5, 1 and 2 seconds after the bar. Each curve rises from a few choirs to all twenty once the time constant reaches about the delay. The three curves are nudged a little sideways so that their markers do not hide each other where they meet, at 0.1 seconds and from 1 second on."
      x={{ lo: 0.08, hi: 12, log: true, ticks: taus, name: 'trace time constant (s)' }}
      y={{ lo: 0, hi: 20, ticks: [0, 10, 20], name: 'voice 3 first (of 20)' }} series={ser} height={180} />
    <Key items={[{ name: 'nod after 0.5 s', c: ink.alto }, { name: 'nod after 1 s', c: ink.tenor, shape: 'square' }, { name: 'nod after 2 s', c: ink.warn, shape: 'triangle' }]} />
  </Figure>;
}

export { median };
