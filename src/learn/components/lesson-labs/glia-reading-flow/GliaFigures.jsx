import { Canvas, Figure, ink, Key, L, R, T, Tc } from './GliaShared.jsx';
import { audible, budget, fibre } from '../../../data/glia-results.js';

/* Drawings of the lesson Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain
 * Barrier.  Every plotted value is read from glia-results.js; nothing is typed in here. */

export const fx = (v, digits = 1) => v.toFixed(digits);
export const pc = (v, digits = 1) => (100 * v).toFixed(digits);
/** A number with as many digits as its size needs: 0.0112, 1.23, 67.5. */
export const sig = (v, digits = 3) => Number(v.toPrecision(digits)).toString();
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** 1.1e-6 as "1.1 × 10⁻⁶", 1e-8 as "10⁻⁸". */
export const power10 = v => {
  const e = Math.floor(Math.log10(v) + 1e-9), m = v / 10 ** e;
  const tail = `10⁻${String(-e).split('').map(d => SUPER[d]).join('')}`;
  return Math.abs(m - 1) < 1e-6 ? tail : `${Number(m.toPrecision(2))} × ${tail}`;
};

/** Horizontal bars, each with its name on a line of its own above it.
 *  rows: {name, value, marks, c, text}.  The axis runs from `min` to `max`, on a logarithmic
 *  scale if `log`; bars start at `base`, and a rule is drawn there if `rule`. */
/** Greedy word wrap to at most `chars` characters a line (a label advances 6.2 units a character). */
const wrap = (text, chars) => String(text).split(' ').reduce((lines, word) => {
  const last = lines[lines.length - 1];
  if (last && (last + ' ' + word).length <= chars) lines[lines.length - 1] = last + ' ' + word; else lines.push(word);
  return lines;
}, []);

export function Bars({ rows, min = 0, max, base = min, log = false, rule = false, ticks, tickText = String, axis, label, fit = false }) {
  const pitch = 26, line = 13, top = 4;
  const layout = E => {
    const chars = Math.floor((E - 8) / 6.2), names = rows.map(row => wrap(row.name, chars)), axisLines = wrap(axis, chars);
    const ys = []; let y = top;
    names.forEach(n => { ys.push(y + (n.length - 1) * line); y += pitch + (n.length - 1) * line; });
    return { names, axisLines, ys, end: y };
  };
  return <Canvas label={label} height={E => { const { end, axisLines } = layout(E); return end + 35 + (axisLines.length - 1) * line; }} fit={fit} max={320}>
    {E => {
      const left = 6, right = E - 74, f = v => (log ? Math.log10(v) : v);
      const x = v => left + (right - left) * Math.max(0, Math.min(1, (f(v) - f(min)) / (f(max) - f(min)))), out = [];
      const { names, axisLines, ys, end } = layout(E), ay = end + 4;
      // Ticks whose labels would touch are thinned to every other one.
      const widest = Math.max(...ticks.map(t => String(tickText(t)).length * 6.2));
      const gap = ticks.length > 1 ? x(ticks[1]) - x(ticks[0]) : Infinity, shownTicks = gap < widest + 6 ? ticks.filter((_, i) => i % 2 === 0) : ticks;
      rows.forEach((row, i) => {
        const y = ys[i], a = Math.min(x(base), x(row.value)), b = Math.max(x(base), x(row.value));
        names[i].forEach((text, n) => out.push(<T key={`n${i}-${n}`} x={left} y={y + 10 - (names[i].length - 1 - n) * line} a="start" c={ink.neutral}>{text}</T>));
        out.push(<R key={`b${i}`} x={a} y={y + 14} w={Math.max(1.5, b - a)} h={8} c={row.c} fill={row.c} o={0.55} sw={1} r={1} />);
        // The rule at `base` runs down the whole plot, broken only where a row's name stands.
        if (rule) out.push(<L key={`r${i}`} plain c={ink.axis} sw={1.6} dash="3 3" p={[[x(base), y + 12], [x(base), i === rows.length - 1 ? ay : y + 27]]} />);
        (row.marks || []).forEach((s, n) => out.push(<L key={`s${i}-${n}`} plain c={ink.text} sw={1.4} p={[[x(s), y + 13], [x(s), y + 23]]} />));
        const end = Math.max(b, ...(row.marks || []).map(x));
        out.push(<T key={`v${i}`} x={end + 5} y={y + 22} a="start" c={ink.text}>{row.text}</T>);
      });
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      shownTicks.forEach(t => {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 13} c={ink.axis} lo={1} hi={E - 1}>{tickText(t)}</Tc>);
      });
      axisLines.forEach((text, n) => out.push(<T key={`al${n}`} x={E - 2} y={ay + 28 + n * line} a="end" c={ink.muted}>{text}</T>));
      return out;
    }}
  </Canvas>;
}

/** Time per hop of the three rows a paper measured. */
export function HopFigure() {
  const rows = budget.hop.map(h => ({ name: `${h.who}: ${h.spacing_um}\u00a0µm, ${h.speed_m_s}\u00a0m/s`, value: h.hop_us, c: ink.shared, text: `${fx(h.hop_us)} µs` }));
  return <Figure id="hop">
    <Bars rows={rows} max={45} ticks={[0, 10, 20, 30, 40]} axis="time per hop (µs)"
      label={`Time per hop, spacing divided by speed, for three kinds of mouse nerve. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
  </Figure>;
}

export const VERSIONS = [['load1', 'bare node', ink.adapted], ['load10', 'node loaded × 10', ink.neutral], ['load40', 'node loaded × 40', ink.warn]];

/** Where our description stops: one model, three loads at the node, opposite answers. */
export function RatioFigure() {
  const rows = VERSIONS.flatMap(([key, name, c]) => fibre.spacings.map((spacing, i) => ({
    name: `${name}: 329 against ${spacing.toLocaleString('en-US')}\u00a0µm`, value: fibre.ratios[key][i], c, text: fx(fibre.ratios[key][i], 2),
  })));
  return <Figure id="ratio">
    <Bars rows={rows} min={0.8} max={1.7} base={1} rule ticks={[0.8, 1, 1.2, 1.4, 1.6]} axis="speed at 329 µm ÷ speed at the longer spacing"
      label={`The fibre model's speed at a spacing of 329 micrometres divided by its speed at a longer spacing. Above 1 the shorter spacing is the faster one. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
    <Key items={[
      { name: 'dashed line at 1: equal speeds; a bar to its right means the model makes the shorter spacing faster, to its left slower', line: true, c: ink.axis, dash: '3 3' },
    ]} />
  </Figure>;
}

/** The size scale: temperature rise per milliwatt against the radius of the sphere, on two logarithmic axes. */
export function SizeScaleFigure({ flow = 'middle' }) {
  const rows = budget.size_scale, xs = [0.05, 50], ys = [1e-5, 10];
  return <Figure id="size-scale">
    <Canvas max={320} height={200}
      label={`Computed temperature rise per milliwatt against the radius of a sphere, at the ${flow} blood flow. ${rows.map(r => `Radius ${r.radius_mm} millimetres: conduction only ${sig(r.conduction_only)} kelvin, conduction and blood ${sig(r.both[flow])} kelvin, blood only ${sig(r.blood_only[flow])} kelvin`).join('. ')}.`}>
      {E => {
        const left = 46, right = E - 8, top = 8, bottom = 160, out = [];
        const x = v => left + (right - left) * (Math.log10(v) - Math.log10(xs[0])) / (Math.log10(xs[1]) - Math.log10(xs[0]));
        const y = v => bottom - (bottom - top) * (Math.log10(v) - Math.log10(ys[0])) / (Math.log10(ys[1]) - Math.log10(ys[0]));
        const lengthMm = budget.heat[flow].blood_length_mm;
        out.push(<L key="bl" plain c={ink.axis} sw={1.2} dash="3 3" p={[[x(lengthMm), top], [x(lengthMm), bottom]]} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [0.1, 1, 10].forEach(t => {
          out.push(<L key={`xt${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), bottom], [x(t), bottom + 3]]} />);
          out.push(<T key={`xl${t}`} x={x(t)} y={bottom + 13} c={ink.axis}>{String(t)}</T>);
        });
        [1e-5, 1e-3, 0.1, 10].forEach(t => {
          out.push(<L key={`yt${t}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(t)], [left, y(t)]]} />);
          out.push(<T key={`yl${t}`} x={left - 5} y={y(t) + 3.5} a="end" c={ink.axis}>{({ 1e-5: '10⁻⁵', 1e-3: '10⁻³', 0.1: '0.1', 10: '10' })[t]}</T>);
        });
        out.push(<T key="xn" x={right} y={bottom + 25} a="end" c={ink.muted}>radius of the sphere (mm)</T>);
        out.push(<T key="yn" x={2} y={bottom + 37} a="start" c={ink.muted}>upwards: rise for 1 mW (K)</T>);
        const curve = (key, get, c, dash) => {
          // Cut at the frame: where a segment leaves it, the point on the frame is found on the
          // straight log-log segment, so nothing is clamped and no slope changes.
          const lg = rows.map(r => [Math.log10(r.radius_mm), Math.log10(get(r))]), lo = Math.log10(ys[0]), hi = Math.log10(ys[1]), inside = v => v >= lo && v <= hi, pts = [];
          lg.forEach(([a, v], i) => {
            if (i > 0) {
              const [a0, v0] = lg[i - 1];
              [lo, hi].forEach(edge => { if ((v0 - edge) * (v - edge) < 0) pts.push([a0 + (a - a0) * (edge - v0) / (v - v0), edge]); });
            }
            if (inside(v)) pts.push([a, v]);
          });
          pts.sort((p, q) => p[0] - q[0]);
          return <L key={key} plain c={c} sw={2.4} dash={dash} p={pts.map(([a, v]) => [x(10 ** a), y(10 ** v)])} />;
          return <L key={key} plain c={c} sw={2.4} dash={dash} p={pts} />;
        };
        out.push(curve('c', r => r.conduction_only, ink.adapted, '6 3'));
        out.push(curve('b', r => r.blood_only[flow], ink.warn, '2 3'));
        out.push(curve('t', r => r.both[flow], ink.shared));
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'conduction and blood together', line: true, c: ink.shared },
      { name: 'conduction only', line: true, c: ink.adapted, dash: '6 3' },
      { name: 'blood only', line: true, c: ink.warn, dash: '2 3' },
      { name: `the blood length at this flow, ${fx(budget.heat[flow].blood_length_mm, 2)} mm`, line: true, c: ink.axis, dash: '3 3' },
    ]} />
  </Figure>;
}

/** One pass of blood: the share of each molecule that is taken up. */
export function OnePassFigure() {
  const rows = budget.barrier.rows.map(r => ({
    name: `${r.name}, ${power10(r.permeability_cm_s)}\u00a0cm/s`,
    value: 100 * r.share[1], marks: [100 * r.share[0]], c: ink.shared, text: `${sig(100 * r.share[0], 2)} to ${sig(100 * r.share[1], 2)} %`,
  }));
  return <Figure id="one-pass">
    <Bars rows={rows} log min={0.001} max={100} ticks={[0.001, 0.01, 0.1, 1, 10, 100]} axis="share taken up in one pass (%), logarithmic"
      label={`Share of a molecule taken up from blood in one pass. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}. The bar ends at a wall area of 200 square centimetres per gram, the mark stands at 100.`} />
  </Figure>;
}

export const MECHANISM_NAMES = { 'day one': 'day one', 'dead zone': 'a dead zone', 'thinned zone': 'a thinned zone inside 50 µm', 'weaker spikes': 'weaker spikes', 'higher floor': 'a higher floor', 'random loss': 'random loss' };

export const mechanismRows = (world = 'alpha2', electrodes = 'e32', only) => ['day one', ...audible.mechanisms].filter(m => !only || only.includes(m)).map(m => {
  const s = audible.worlds[world][electrodes][m].medianOverT;
  return { name: MECHANISM_NAMES[m], value: s.median, marks: [s.min, s.max], c: m === 'dead zone' ? ink.warn : m === 'day one' ? ink.neutral : ink.shared, text: fx(s.median, 2) };
});

/** Median spike size divided by the threshold, for day one and the five mechanisms. */
export function MechanismBars({ world = 'alpha2', electrodes = 'e32', only, fit = false }) {
  const rows = mechanismRows(world, electrodes, only);
  return <Bars rows={rows} min={1} max={2.8} ticks={[1, 1.4, 1.8, 2.2, 2.6]} axis="median spike ÷ threshold" fit={fit}
    label={`Median spike size of the audible set divided by the threshold; marks show the smallest and largest of 20 arrays. ${rows.map(r => `${r.name}: ${r.text}, from ${fx(r.marks[0], 2)} to ${fx(r.marks[1], 2)}`).join('; ')}.`} />;
}
export function MechanismFigure() {
  return <Figure id="mechanisms"><MechanismBars /></Figure>;
}
