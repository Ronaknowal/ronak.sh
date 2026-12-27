import { C, Canvas, Figure, ink, Key, L, R, T, Tc } from './GliaShared.jsx';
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
    {flow === 'middle' && <SphereSketch />}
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
    {flow === 'middle' && <Caption>Above, the picture behind the formula, not to scale: a sphere of radius <em>a</em> gives off the power <em>P</em>; heat conducts outwards through the tissue (blue, like the conduction-only curve) and the blood in the capillaries around it carries heat off (red, like the blood-only curve). The dashed ring marks the blood length ℓ<sub>b</sub>, {fx(budget.heat.fast.blood_length_mm, 1)} to {fx(budget.heat.slow.blood_length_mm, 1)} mm at the page’s flows [ours]; it is drawn for a source smaller than ℓ<sub>b</sub>. Below, the computed rise for each size of sphere.</Caption>}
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

/* ------------------------------------------------------------------ drawings of the objects
 * Schematic drawings of the cells, the wrapped axon, the vessel wall and the electrode in tissue.
 * Containers that hold a label are drawn as paths, not as rect or circle elements. */

const oval = (cx, cy, rx, ry = rx, a0 = 0, a1 = 360, n = 48) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
});
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** A band between two radii, from angle a0 to a1 (degrees, clockwise from the right). */
const band = (cx, cy, r0, r1, a0, a1) => [...oval(cx, cy, r1, r1, a0, a1, 24), ...oval(cx, cy, r0, r0, a1, a0, 24)];
const Shape = ({ p, c = ink.line, fill = ink.fill, o, sw = 1.3, dash }) => <L plain close p={p} c={c} fill={fill} o={o} sw={sw} dash={dash} />;
const Caption = ({ children }) => <figcaption className="glia-caption-note">{children}</figcaption>;

/** Section 1: the four kinds of cell in one neighbourhood, each with the number it hands over. */
export function TissueFigure() {
  const axons = [28, 50, 72];
  return <Figure id="tissue">
    <Canvas max={236} height={400} label="Schematic of nervous tissue, not to scale. A neuron sends its axon to the right beside two other axons; an oligodendrocyte below them wraps a stretch of each in myelin, leaving bare nodes between stretches; it sets the speed, in metres per second. An astrocyte below them sends its end-foot down to a capillary, where it sits on the vessel wall; a pericyte lies on the wall. Blood flowing in the capillary carries heat away, which sets the power in watts per kilogram; the wall with the end-feet sets the share of a substance that gets through. Microglia gather beside an electrode shank pushed into the tissue, which sets the count of cells still heard. An inset shows a nerve of the arm or leg, where one Schwann cell wraps each stretch of axon.">
      {() => {
        const out = [];
        // band 1: axons, myelin and the oligodendrocyte
        out.push(<L key="d1" plain c={ink.neutral} sw={1.3} p={[[14, 45], [4, 35]]} />, <L key="d2" plain c={ink.neutral} sw={1.3} p={[[14, 56], [4, 66]]} />);
        axons.forEach((y, i) => out.push(<L key={`ax${i}`} plain c={ink.neutral} sw={1.6} p={[[i === 1 ? 28 : 54, y], [232, y]]} />));
        out.push(<Shape key="soma" p={oval(20, 50, 9, 8)} c={ink.neutral} fill={ink.fill} sw={1.5} />);
        [[100, 77], [118, 55], [190, 33]].forEach((end, i) => out.push(<L key={`op${i}`} plain c={ink.muted} sw={1.3} p={[[110, 100], end]} />));
        axons.forEach((y, i) => [[70, 78], [156, 76]].forEach(([x, w], j) => out.push(<Shape key={`my${i}${j}`} p={box(x, y - 5, w, 10)} c={ink.walk} fill={ink.walk} o={0.22} sw={1.2} />)));
        out.push(<Shape key="oligo" p={oval(110, 100, 8, 7)} c={ink.neutral} fill="#2a2721" sw={1.5} />);
        out.push(<T key="lneuron" x={2} y={92} a="start">neuron</T>);
        out.push(<T key="lmyelin" x={109} y={17}>myelin</T>, <T key="lnode" x={152} y={17}>node</T>);
        out.push(<T key="loligo" x={110} y={122}>oligodendrocyte</T>);
        out.push(<T key="tspeed" x={110} y={134} c={ink.shared} b>→ speed (m/s)</T>);
        // band 2: astrocyte, capillary, pericyte
        out.push(<L key="as1" plain c={ink.muted} sw={1.3} p={[[56, 161], [40, 142]]} />, <L key="as2" plain c={ink.muted} sw={1.3} p={[[64, 160], [78, 145]]} />);
        out.push(<L key="as3" plain c={ink.muted} sw={1.5} p={[[60, 171], [60, 194]]} />);
        out.push(<Shape key="foot" p={box(49, 193, 22, 4)} c={ink.neutral} fill={ink.neutral} o={0.7} sw={1} />);
        out.push(<Shape key="astro" p={oval(60, 165, 7, 6)} c={ink.neutral} fill="#2a2721" sw={1.5} />);
        out.push(<L key="w1" plain c={ink.neutral} sw={1.6} p={[[6, 198], [150, 198]]} />, <L key="w2" plain c={ink.neutral} sw={1.6} p={[[6, 220], [150, 220]]} />);
        out.push(<L key="bf1" c={ink.shared} sw={1.6} p={[[12, 209], [58, 209]]} />, <L key="bf2" c={ink.shared} sw={1.6} p={[[100, 209], [144, 209]]} />);
        out.push(<Shape key="peri" p={oval(116, 223, 14, 3.5)} c={ink.neutral} fill={ink.muted} o={0.6} sw={1} />);
        out.push(<T key="lastro" x={74} y={168} a="start">astrocyte</T>, <T key="lfoot" x={74} y={190} a="start">end-foot</T>);
        out.push(<T key="tshare" x={132} y={190} a="start" c={ink.shared} b>→ share (%)</T>);
        out.push(<T key="lblood" x={64} y={213} a="start">blood</T>);
        out.push(<T key="lcap" x={6} y={237} a="start">capillary</T>, <T key="lperi" x={116} y={238}>pericyte</T>);
        out.push(<T key="theat" x={6} y={250} a="start" c={ink.shared} b>→ heat (W/kg)</T>);
        // band 3: electrode and microglia
        out.push(<Shape key="shank" p={[[150, 258], [160, 258], [160, 318], [155, 328], [150, 318]]} c={ink.neutral} fill={ink.muted} o={0.35} sw={1.3} />);
        [[[131, 298], [146, 291]], [[131, 302], [146, 309]], [[121, 297], [113, 288]], [[121, 303], [113, 312]], [[126, 296], [127, 285]]].forEach((p, i) => out.push(<L key={`mg${i}`} plain c={ink.muted} sw={1.2} p={p} />));
        out.push(<Shape key="micro" p={oval(126, 300, 5.5, 4.5)} c={ink.neutral} fill="#2a2721" sw={1.4} />);
        out.push(<T key="lel" x={166} y={274} a="start">electrode</T>, <T key="lmg" x={107} y={298} a="end">microglia</T>);
        out.push(<T key="tcount" x={107} y={311} a="end" c={ink.shared} b>→ count</T>);
        // band 4: inset, a nerve of the arm or leg
        out.push(<L key="sep" plain c={ink.axis} sw={1} dash="3 3" p={[[2, 336], [234, 336]]} />);
        out.push(<T key="lnerve" x={2} y={349} a="start" c={ink.muted}>a nerve of the arm or leg</T>);
        out.push(<L key="sax" plain c={ink.neutral} sw={1.6} p={[[6, 374], [232, 374]]} />);
        [[20, 92], [120, 92]].forEach(([x, w], i) => {
          out.push(<Shape key={`sc${i}`} p={box(x, 368, w, 12)} c={ink.walk} fill={ink.walk} o={0.22} sw={1.2} />);
          out.push(<Shape key={`sn${i}`} p={oval(x + w / 2, 366.5, 8, 3.2)} c={ink.neutral} fill={ink.neutral} o={0.55} sw={1} />);
        });
        out.push(<T key="lsnode" x={116} y={364}>node</T>);
        out.push(<T key="lschwann" x={118} y={395}>one Schwann cell per stretch</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, not to scale. In amber, the number each job hands an engineer. Oligodendrocytes in the brain and spinal cord, and Schwann cells in the nerves of the arm and leg (the strip below the dashed line), wrap axons in myelin and set the speed. Astrocytes and the vessels supply the tissue’s power, and the blood carries its heat away. The vessel wall, with the pericytes and the astrocytes’ end-feet, decides what share of a substance in the blood gets through. Microglia gather around an electrode, and what the tissue does there affects how many cells a recording still hears.</Caption>
  </Figure>;
}

/** Section 2: one wrapped axon from the side, and the same fibre cut across. */
export function MyelinFigure() {
  const spacings = budget.hop.map(h => h.spacing_um), lo = Math.min(...spacings), hi = Math.max(...spacings), ratioModel = 0.62;
  return <Figure id="myelin">
    <Canvas max={236} height={282} label={`Schematic of a myelinated axon. Schwann cells each wrap one internode; the middle one is cut away to show the turns of membrane. The signal is rebuilt at node n, spreads passively under the sheath to node n plus 1, and is rebuilt there. The distance between the nodes is the spacing L, ${lo} to ${hi} micrometres in the table, and the time per hop is L divided by v. Below, the fibre in cross-section: axon diameter D a inside the sheath, fibre diameter D outside it, sheath ratio D a divided by D drawn at the fibre model's 0.62. Internode length is not to scale against diameter.`}>
      {() => {
        const out = [], y0 = 60, nodes = [56, 176];
        out.push(<Shape key="core" p={box(4, y0 - 3, 228, 6)} c={ink.neutral} fill={ink.fill} sw={1.3} />);
        [[4, 48], [60, 112], [180, 52]].forEach(([x, w], i) => {
          out.push(<Shape key={`seg${i}`} p={box(x, y0 - 16, w, 32)} c={ink.walk} fill={ink.walk} o={0.18} sw={1.3} />);
        });
        out.push(<Shape key="nuc" p={oval(120, y0 - 17, 10, 4)} c={ink.neutral} fill={ink.neutral} o={0.55} sw={1} />);
        [y0 - 13, y0 - 10, y0 + 10, y0 + 13].forEach((y, i) => out.push(<L key={`turn${i}`} plain c={ink.walk} sw={0.9} p={[[61, y], [78, y]]} />));
        out.push(<L key="spread" c={ink.shared} sw={1.8} dash="5 3" p={[[63, y0], [170, y0]]} />);
        out.push(<T key="lspread" x={128} y={y0 + 13.5} c={ink.shared}>passive spread</T>);
        nodes.forEach((x, i) => {
          out.push(<L key={`tick${i}`} plain c={ink.shared} sw={2} p={[[x, 30], [x, 44]]} />);
          out.push(<T key={`reb${i}`} x={x} y={26} c={ink.shared} b>rebuilt</T>);
          out.push(<T key={`node${i}`} x={x} y={90}>{i ? 'node n+1' : 'node n'}</T>);
          out.push(<L key={`dt${i}`} plain c={ink.axis} sw={1.2} p={[[x, 104], [x, 116]]} />);
        });
        out.push(<L key="dim1" c={ink.text} sw={1.3} head={4.5} p={[[116, 110], [nodes[0], 110]]} />, <L key="dim2" c={ink.text} sw={1.3} head={4.5} p={[[116, 110], [nodes[1], 110]]} />);
        out.push(<T key="lL" x={116} y={130}>{`spacing L: ${lo} to ${hi} µm`}</T>);
        out.push(<T key="lhop" x={116} y={144} c={ink.shared} b>time per hop = L ÷ v</T>);
        // cross-section
        const cx = 56, cy = 214, R = 40, r = ratioModel * R;
        out.push(<Shape key="sheath" p={oval(cx, cy, R)} c={ink.walk} fill={ink.walk} o={0.18} sw={1.4} />);
        [0.7, 0.78, 0.86, 0.93].forEach((f, i) => out.push(<L key={`ring${i}`} plain c={ink.walk} sw={0.8} p={oval(cx, cy, f * R)} />));
        out.push(<Shape key="axon" p={oval(cx, cy, r)} c={ink.neutral} fill={ink.fill} sw={1.4} />);
        out.push(<L key="da1" c={ink.text} sw={1.2} head={4} p={[[cx, cy + 4], [cx - r + 1, cy + 4]]} />, <L key="da2" c={ink.text} sw={1.2} head={4} p={[[cx, cy + 4], [cx + r - 1, cy + 4]]} />);
        out.push(<T key="lDa" x={cx} y={cy - 2}>Dₐ</T>);
        out.push(<L key="dD1" c={ink.text} sw={1.2} head={4} p={[[104, cy], [104, cy - R]]} />, <L key="dD2" c={ink.text} sw={1.2} head={4} p={[[104, cy], [104, cy + R]]} />);
        out.push(<L key="dDt" plain c={ink.axis} sw={1} dash="2 2" p={[[cx, cy - R], [100, cy - R]]} />, <L key="dDb" plain c={ink.axis} sw={1} dash="2 2" p={[[cx, cy + R], [100, cy + R]]} />);
        out.push(<T key="lD" x={110} y={cy + 3.5} a="start">D</T>);
        out.push(<T key="lsr" x={122} y={196} a="start">sheath ratio</T>);
        out.push(<T key="lsrv" x={122} y={209} a="start" c={ink.shared} b>{`Dₐ ÷ D = ${ratioModel}`}</T>);
        out.push(<T key="lsrm" x={122} y={222} a="start" c={ink.muted}>fibre model</T>);
        out.push(<T key="lsrr" x={122} y={239} a="start" c={ink.muted}>review: 0.6 to 0.7</T>);
        out.push(<T key="lcs" x={cx} y={274}>cut across</T>);
        return out;
      }}
    </Canvas>
    <Caption>{`Schematic. Above, one wrapped axon from the side: each Schwann cell is one internode, and the middle one is cut away at its left end to show the turns of membrane. The event is rebuilt at each bare node and spreads passively under the sheath to the next, so one hop covers the spacing L in the time L ÷ v. The spacings ${lo} to ${hi} µm are those of the table below [source: measured]. Below, the same fibre cut across, with the sheath ratio drawn at the fibre model’s 0.62 [choice]; the review gives 0.6 to 0.7 [source]. Internode length is not drawn to scale against diameter: drawn to scale, an internode of 479 µm around an axon of 2.6 µm (the fibre model’s size) would be about 180 times as long as the axon is wide [ours].`}</Caption>
  </Figure>;
}

/** Section 4: the brain's capillary wall, the three routes across it, and a leaky wall for contrast. */
export function BarrierFigure() {
  return <Figure id="barrier">
    <Canvas max={236} height={398} label="Schematic, not to scale. Top: a brain capillary cut across. Blood in the middle; a ring of endothelial cells joined by tight junctions; the basement membrane around them, with a pericyte inside it; astrocyte end-feet outside it, covering almost all of it. Middle: the wall of a brain capillary from the side, blood on the left and brain on the right. A small fat-soluble molecule passes through the cells; a molecule going between the cells is blocked at the tight junction; glucose crosses through a carrier protein. Bottom: a capillary elsewhere in the body, where a molecule passes through a gap between the cells.">
      {() => {
        const out = [], cx = 62, cy = 72;
        // cross-section
        [[-175, -105], [-100, -30], [-25, 40], [45, 115], [120, 180]].forEach(([a0, a1], i) => out.push(<Shape key={`foot${i}`} p={band(cx, cy, 43, 49, a0, a1)} c={ink.neutral} fill={ink.neutral} o={0.28} sw={1} />));
        out.push(<L key="bm" plain c={ink.muted} sw={1.1} p={oval(cx, cy, 35.5)} />, <L key="bm2" plain c={ink.muted} sw={1.1} p={oval(cx, cy, 41.5)} />);
        out.push(<Shape key="peri" p={band(cx, cy, 36.5, 40.5, 50, 100)} c={ink.neutral} fill={ink.muted} o={0.7} sw={1} />);
        out.push(<Shape key="cellT" p={band(cx, cy, 26, 34, 181, 359)} c={ink.walk} fill={ink.walk} o={0.2} sw={1.2} />);
        out.push(<Shape key="cellB" p={band(cx, cy, 26, 34, 1, 179)} c={ink.walk} fill={ink.walk} o={0.2} sw={1.2} />);
        [0, 180].forEach(a => out.push(<L key={`tj${a}`} plain c={ink.text} sw={2.6} p={[[cx + 26 * Math.cos(a * Math.PI / 180), cy], [cx + 34 * Math.cos(a * Math.PI / 180), cy]]} />));
        out.push(<T key="lblood" x={cx} y={cy + 4}>blood</T>);
        const label = (key, text, from, y) => {
          out.push(<L key={`ld${key}`} plain c={ink.axis} sw={1} p={[from, [117, y - 3.5]]} />);
          out.push(<T key={`l${key}`} x={120} y={y} a="start">{text}</T>);
        };
        label('foot', 'end-foot', [cx + 46 * Math.cos(-0.95), cy + 46 * Math.sin(-0.95)], 22);
        label('bm', 'basement membrane', [cx + 41.5 * Math.cos(-0.42), cy + 41.5 * Math.sin(-0.42)], 44);
        label('tj', 'tight junction', [cx + 35, cy], 75.5);
        label('cell', 'endothelial cell', [cx + 30 * Math.cos(0.6), cy + 30 * Math.sin(0.6)], 100);
        label('peri', 'pericyte', [cx + 38.5 * Math.cos(1.22), cy + 38.5 * Math.sin(1.22)], 124);
        out.push(<T key="hx" x={2} y={142} a="start" c={ink.muted}>brain capillary, cut across</T>);
        // the wall from the side: three routes
        const wall = (cells, key) => cells.forEach(([y, h], i) => out.push(<Shape key={`${key}${i}`} p={box(70, y, 20, h)} c={ink.walk} fill={ink.walk} o={0.2} sw={1.2} />));
        out.push(<L key="sep1" plain c={ink.axis} sw={1} dash="3 3" p={[[2, 152], [234, 152]]} />);
        out.push(<T key="hb" x={4} y={168} a="start" c={ink.muted}>blood</T>, <T key="hw" x={80} y={168} c={ink.muted}>wall</T>, <T key="hr" x={120} y={168} a="start" c={ink.muted}>brain</T>);
        wall([[174, 52], [230, 52]], 'bw');
        out.push(<L key="tj2" plain c={ink.text} sw={3} p={[[70, 228], [90, 228]]} />);
        out.push(<L key="r1" c={ink.shared} sw={1.8} p={[[18, 196], [112, 196]]} />);
        out.push(<L key="r2" c={ink.muted} sw={1.8} p={[[18, 228], [62, 228]]} />, <L key="r2bar" plain c={ink.muted} sw={2.2} p={[[65, 221], [65, 235]]} />);
        [70, 90].forEach(x => out.push(<Shape key={`car${x}`} p={oval(x, 262, 3.6)} c={ink.shared} fill={ink.ground} sw={1.6} />));
        out.push(<L key="r3" c={ink.shared} sw={1.8} p={[[18, 262], [112, 262]]} />);
        [['small fat-soluble:', 'through the cells', 194], ['between cells:', 'blocked at seam', 226], ['glucose:', 'by a carrier', 260]].forEach(([a, b, y], i) => {
          out.push(<T key={`ra${i}`} x={118} y={y} a="start" c={i === 1 ? ink.muted : ink.shared} b>{a}</T>);
          out.push(<T key={`rb${i}`} x={118} y={y + 12} a="start">{b}</T>);
        });
        // a leaky wall elsewhere in the body
        out.push(<L key="sep2" plain c={ink.axis} sw={1} dash="3 3" p={[[2, 298], [234, 298]]} />);
        out.push(<T key="hc" x={2} y={314} a="start" c={ink.muted}>elsewhere in the body</T>);
        wall([[322, 26], [356, 26]], 'lw');
        out.push(<L key="r4" c={ink.shared} sw={1.8} p={[[18, 352], [112, 352]]} />);
        out.push(<T key="rc" x={118} y={350} a="start" c={ink.shared} b>between cells:</T>, <T key="rd" x={118} y={362} a="start">through the gap</T>);
        out.push(<T key="hcb" x={4} y={390} a="start" c={ink.muted}>blood</T>, <T key="hct" x={120} y={390} a="start" c={ink.muted}>tissue</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, not to scale. Above, a capillary of the brain cut across: the endothelial cells meet at tight junctions (the white seams), the pericyte lies within the basement membrane, and the astrocytes’ end-feet sit outside it. Middle, the brain’s wall from the side, with the three routes of the text: a small fat-soluble molecule dissolves through the cells, the seam between cells blocks a water-loving one, and glucose is carried through by a transport protein. Below, a capillary elsewhere in the body, whose wall leaks between the cells.</Caption>
  </Figure>;
}

/** Section 4: blood along one vessel, giving up a molecule through the wall as it goes. */
export function VesselFigure() {
  const row = budget.barrier.rows[4], S = 200, E = row.share[1], k = -Math.log(1 - E);
  const left = 30, right = 206, c = x => Math.exp(-k * (x - left) / (right - left));
  return <Figure id="vessel">
    <Canvas max={236} height={220} label={`Schematic of blood flowing along one capillary at flow F. The molecule leaves through the wall, of area S per gram, as the blood goes, so its concentration in the blood falls along the vessel: drawn for a small fat-soluble molecule with permeability ${power10(row.permeability_cm_s)} centimetres per second and a wall area of ${S} square centimetres per gram, the concentration falls from 1 at the inlet to ${sig(1 - E, 2)} at the outlet, so the share taken up in one pass is ${sig(100 * E, 2)} per cent. The share is E equals 1 minus e to the minus Pi S over F.`}>
      {() => {
        const out = [], top = 30, bot = 54, n = 16, w = (right - left) / n;
        for (let i = 0; i < n; i += 1) out.push(<Shape key={`f${i}`} p={box(left + i * w, top, w, bot - top)} c="none" fill={ink.shared} o={0.08 + 0.5 * c(left + (i + 0.5) * w)} sw={0} />);
        out.push(<L key="wt" plain c={ink.neutral} sw={1.6} p={[[left, top], [right, top]]} />, <L key="wb" plain c={ink.neutral} sw={1.6} p={[[left, bot], [right, bot]]} />);
        out.push(<L key="in" c={ink.shared} sw={1.8} p={[[4, 42], [27, 42]]} />, <L key="outA" c={ink.shared} sw={1.8} p={[[209, 42], [232, 42]]} />);
        [50, 90, 130, 170].forEach((x, i) => {
          const len = 3 + 13 * c(x);
          out.push(<L key={`u${i}`} c={ink.shared} sw={1.4} head={4} p={[[x, top - 1], [x, top - 1 - len]]} />, <L key={`d${i}`} c={ink.shared} sw={1.4} head={4} p={[[x, bot + 1], [x, bot + 1 + len]]} />);
        });
        out.push(<T key="lF" x={2} y={11} a="start">F: blood flow</T>);
        out.push(<T key="lS" x={118} y={83}>through the wall, area S</T>);
        // concentration along the vessel
        const ptop = 104, pbot = 152, y = v => pbot - (pbot - ptop) * v;
        out.push(<T key="lc" x={left} y={98} a="start" c={ink.muted}>concentration in the blood</T>);
        out.push(<L key="pax" plain c={ink.axis} sw={1.2} p={[[left, ptop], [left, pbot], [right, pbot]]} />);
        out.push(<L key="curve" plain c={ink.shared} sw={2.2} p={Array.from({ length: 41 }, (_, i) => { const x = left + (right - left) * i / 40; return [x, y(c(x))]; })} />);
        out.push(<T key="l1" x={left - 4} y={y(1) + 3.5} a="end" c={ink.axis}>1</T>, <T key="l0" x={left - 4} y={pbot + 3.5} a="end" c={ink.axis}>0</T>);
        out.push(<T key="lend" x={right + 4} y={y(1 - E) + 3.5} a="start" c={ink.shared}>{sig(1 - E, 2)}</T>);
        out.push(<T key="lx" x={right} y={166} a="end" c={ink.muted}>along the vessel →</T>);
        out.push(<T key="leq" x={2} y={186} a="start" c={ink.shared} b>share E = 1 − e^(−ΠS/F)</T>);
        out.push(<T key="lnum" x={2} y={200} a="start">{`here Π = ${power10(row.permeability_cm_s)} cm/s, S = ${S}`}</T>);
        out.push(<T key="lnum2" x={2} y={212} a="start">{`cm²/g: E = ${sig(100 * E, 2)} %`}</T>);
        return out;
      }}
    </Canvas>
    <Caption>{`Schematic. Blood enters at the flow F, ${fx(budget.barrier.flow_ml_g_min, 3)} mL per gram per minute [ours, from the review’s figures]. All along the vessel the molecule leaves through the wall, whose area per gram is S, 100 to 200 cm² [source]; the shading and the arrows through the wall fall with the concentration left in the blood. Drawn for the small fat-soluble molecule at the top of its range, ${power10(row.permeability_cm_s)} cm/s, at ${S} cm² per gram: one pass gives up ${sig(100 * E, 2)}% [ours on source]. For sucrose the curve would stay almost flat at 1.`}</Caption>
  </Figure>;
}

/* Section 5: five ways to lose the same share, seen from above.  Cells are drawn at random in
 * a thin slice, so the counts in the panels are not the simulation's. */
const rand = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SLICE = (() => {
  const r = rand(5100), cells = [];
  while (cells.length < 70) {
    const a = 2 * Math.PI * r(), d = 60 * Math.sqrt(r()), z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
    if (d >= 5) cells.push({ x: d * Math.cos(a), y: d * Math.sin(a), d, loud: Math.exp(0.3 * z), u: r(), v: r() });
  }
  return cells;
})();

export function LossPanelsFigure() {
  const dial = audible.worlds.alpha2.dial, reach = (spike, floor) => 50 * Math.sqrt(60 * spike / (120 * floor));
  const panels = [
    { name: 'day one', note: 'threshold 120 µV', lost: () => false, spike: 1, floor: 1 },
    { name: 'dead zone', note: `all lost < ${fx(1000 * dial['dead zone'], 1)} µm`, lost: c => c.d < 1000 * dial['dead zone'], spike: 1, floor: 1, ring: 1000 * dial['dead zone'] },
    { name: 'thinned zone', note: `${pc(dial['thinned zone'], 0)}% lost in 50 µm`, lost: c => c.d < 50 && c.u < dial['thinned zone'], spike: 1, floor: 1, ring: 50 },
    { name: 'weaker spikes', note: `every spike × ${fx(dial['weaker spikes'], 2)}`, lost: () => false, spike: dial['weaker spikes'], floor: 1 },
    { name: 'higher floor', note: `threshold × ${fx(dial['higher floor'], 2)}`, lost: () => false, spike: 1, floor: dial['higher floor'] },
    { name: 'random loss', note: `each kept: ${fx(dial['random loss'], 3)}`, lost: c => c.v > dial['random loss'], spike: 1, floor: 1 },
  ];
  return <Figure id="loss-panels">
    <Canvas max={236} height={354} label={`Six top-down views of the tissue around one electrode, cells drawn at random in a slice 60 micrometres in radius. Filled dots are cells whose spike reaches the threshold, hollow dots cells too quiet to be heard, small crosses cells that are lost. ${panels.map(p => `${p.name}: ${p.note}`).join('; ')}. The dashed amber ring is how far out a cell of average loudness is heard: ${fx(reach(1, 1), 1)} micrometres on day one, ${fx(reach(dial['weaker spikes'], 1), 1)} with weaker spikes and with a higher floor.`}>
      {() => {
        const out = [], s = 40 / 60;
        panels.forEach((p, i) => {
          const cx = 59 + (i % 2) * 118, cy = 46 + Math.floor(i / 2) * 118;
          out.push(<L key={`edge${i}`} plain c={ink.axis} sw={1} dash="4 3" p={oval(cx, cy, 60 * s)} />);
          if (p.ring) out.push(<Shape key={`zone${i}`} p={oval(cx, cy, p.ring * s)} c={ink.muted} fill={ink.muted} o={0.12} sw={1.2} dash="2 2" />);
          out.push(<L key={`reach${i}`} plain c={ink.shared} sw={1.2} dash="3 2" p={oval(cx, cy, reach(p.spike, p.floor) * s)} />);
          SLICE.forEach((c, j) => {
            const x = cx + s * c.x, y = cy + s * c.y;
            if (p.lost(c)) out.push(<g key={`c${i}-${j}`}><L plain c={ink.muted} sw={1} p={[[x - 1.5, y - 1.5], [x + 1.5, y + 1.5]]} /><L plain c={ink.muted} sw={1} p={[[x - 1.5, y + 1.5], [x + 1.5, y - 1.5]]} /></g>);
            else if (60 * (50 / c.d) ** 2 * c.loud * p.spike >= 120 * p.floor) out.push(<C key={`c${i}-${j}`} x={x} y={y} r={2.3} c={ink.shared} fill={ink.shared} sw={1} />);
            else out.push(<C key={`c${i}-${j}`} x={x} y={y} r={1.5} c={ink.line} fill={ink.ground} sw={1} />);
          });
          out.push(<g key={`el${i}`}><L plain c={ink.text} sw={1.8} p={[[cx - 3, cy - 3], [cx + 3, cy + 3]]} /><L plain c={ink.text} sw={1.8} p={[[cx - 3, cy + 3], [cx + 3, cy - 3]]} /></g>);
          out.push(<T key={`n${i}`} x={cx} y={cy + 55} b c={ink.text}>{p.name}</T>);
          out.push(<T key={`d${i}`} x={cx} y={cy + 67} c={ink.muted}>{p.note}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the electrode', shape: 'cross', c: ink.text },
      { name: 'a cell whose spike reaches the threshold', shape: 'circle', c: ink.shared },
      { name: 'a cell too quiet to be heard', shape: 'circle', c: ink.line, hollow: true },
      { name: 'a lost cell', shape: 'cross', c: ink.muted },
      { name: `how far a cell of average loudness is heard: ${fx(reach(1, 1), 1)} µm on day one, ${fx(reach(dial['weaker spikes'], 1), 1)} µm with weaker spikes or a higher floor`, line: true, c: ink.shared, dash: '3 2' },
    ]} />
    <Caption>Seen from above, not a picture of tissue: 70 cells drawn at random in a slice 60 µm in radius, each with its own loudness, and the five dials of the text [ours]. A dead zone empties the middle, so only farther, quieter cells are left; a thinned zone leaves a few near ones; weaker spikes and a higher floor shrink the same ring and lose no cell; random loss takes cells near and far alike. In the full simulation each dial was set so that the same share of the audible set is left; the panels of this one slice need not agree in their counts.</Caption>
  </Figure>;
}

/** Section 3: the picture behind the size scale. */
export function SphereSketch() {
  const fast = budget.heat.fast.blood_length_mm, slow = budget.heat.slow.blood_length_mm;
  return <Canvas max={236} height={124} label={`Schematic of a sphere of radius a giving off power P. Heat conducts outwards from it through the tissue; blood in the capillaries around it carries the heat away. A dashed ring marks the blood length, how far heat conducts before blood has carried it off: ${fx(fast, 1)} to ${fx(slow, 1)} millimetres at the page's flows. Not to scale.`}>
    {() => {
      const out = [], cx = 60, cy = 62;
      out.push(<L key="lb" plain c={ink.axis} sw={1.2} dash="3 3" p={oval(cx, cy, 50)} />);
      for (let i = 0; i < 8; i += 1) { const t = i * Math.PI / 4 + Math.PI / 8; out.push(<L key={`k${i}`} c={ink.adapted} sw={1.5} head={4} p={[[cx + 18 * Math.cos(t), cy + 18 * Math.sin(t)], [cx + 32 * Math.cos(t), cy + 32 * Math.sin(t)]]} />); }
      for (let i = 0; i < 6; i += 1) {
        const t = i * Math.PI / 3, r = 40, x = cx + r * Math.cos(t), y = cy + r * Math.sin(t), tx = -Math.sin(t), ty = Math.cos(t);
        out.push(<L key={`b${i}`} c={ink.warn} sw={1.5} head={4} p={[[x - 7 * tx, y - 7 * ty], [x + 7 * tx, y + 7 * ty]]} />);
      }
      out.push(<Shape key="src" p={oval(cx, cy, 14)} c={ink.shared} fill={ink.shared} o={0.35} sw={1.5} />);
      out.push(<L key="ra" plain c={ink.text} sw={1.2} p={[[cx, cy + 2], [cx + 14, cy + 2]]} />);
      out.push(<T key="la" x={cx + 7} y={cy - 1} c={ink.text}>a</T>);
      out.push(<T key="t1" x={122} y={30} a="start" c={ink.shared}>source P, radius a</T>);
      out.push(<T key="t2" x={122} y={50} a="start" c={ink.adapted}>conduction (κ)</T>);
      out.push(<T key="t3" x={122} y={70} a="start" c={ink.warn}>blood carries heat</T>);
      out.push(<T key="t4" x={122} y={90} a="start" c={ink.muted}>dashed ring: ℓb</T>);
      return out;
    }}
  </Canvas>;
}

/** Section 2: our fibre model, drawn as what it is. */
export function FibreModelFigure() {
  return <Figure id="fibre-model">
    <Canvas max={236} height={150} label="Schematic of our fibre model. A row of nodes along an axon, each node a switch that opens when the voltage reaches it, joined by wrapped stretches each cut into four compartments, eight in a check. A capacitor at a node stands for its load: the bare node, or its capacitance multiplied by 10 or by 40. The event travels from node to node. The spacing L between nodes is 329 micrometres against 479 to 1,000 micrometres; the axon is 2.6 micrometres thick with a sheath ratio of 0.62.">
      {() => {
        const out = [], y0 = 50, nodes = [20, 85, 150, 215];
        out.push(<L key="ax" plain c={ink.neutral} sw={1.4} p={[[6, y0], [230, y0]]} />);
        nodes.slice(0, 3).forEach((x, i) => {
          out.push(<Shape key={`st${i}`} p={box(x + 6, y0 - 8, 53, 16)} c={ink.walk} fill={ink.walk} o={0.18} sw={1.2} />);
          [1, 2, 3].forEach(k => out.push(<L key={`cp${i}${k}`} plain c={ink.walk} sw={0.8} p={[[x + 6 + 53 * k / 4, y0 - 8], [x + 6 + 53 * k / 4, y0 + 8]]} />));
        });
        nodes.forEach((x, i) => out.push(<Shape key={`n${i}`} p={box(x - 2, y0 - 6, 4, 12)} c={ink.neutral} fill={ink.neutral} o={0.8} sw={1} />));
        out.push(<T key="lsw" x={20} y={16}>switch</T>, <L key="tsw" plain c={ink.axis} sw={1} p={[[20, 21], [20, 40]]} />);
        out.push(<L key="cw1" plain c={ink.neutral} sw={1.2} p={[[150, 22], [150, 28]]} />, <L key="cp1" plain c={ink.neutral} sw={1.8} p={[[143, 28], [157, 28]]} />, <L key="cp2" plain c={ink.neutral} sw={1.8} p={[[143, 32], [157, 32]]} />, <L key="cw2" plain c={ink.neutral} sw={1.2} p={[[150, 32], [150, 43]]} />);
        out.push(<T key="lload" x={176} y={16}>load × 1, 10, 40</T>);
        out.push(<L key="ev" c={ink.shared} sw={1.8} dash="5 3" p={[[24, 66], [212, 66]]} />);
        out.push(<T key="lev" x={118} y={80} c={ink.shared}>the event, node to node</T>);
        out.push(<L key="br" plain c={ink.axis} sw={1.1} p={[[91, 86], [91, 90], [144, 90], [144, 86]]} />);
        out.push(<T key="lcp" x={117.5} y={102}>4 compartments (8 in a check)</T>);
        out.push(<L key="d1" c={ink.text} sw={1.2} head={4} p={[[117.5, 112], [85, 112]]} />, <L key="d2" c={ink.text} sw={1.2} head={4} p={[[117.5, 112], [150, 112]]} />);
        out.push(<T key="lL" x={117.5} y={126}>L: 329 against 479 to 1,000 µm</T>);
        out.push(<T key="lax" x={117.5} y={142} c={ink.muted}>axon 2.6 µm, sheath ratio 0.62</T>);
        return out;
      }}
    </Canvas>
    <Caption>Our fibre model [ours], drawn as a circuit along the axon. Each node is a switch that opens when the voltage reaches it (its time, 2.125 µs, is a [choice]); between nodes the wrapped stretch only conducts and charges. The capacitor at a node is the one number nobody measured for us: bare, or loaded 10 or 40 times [choice]. The model compares speeds at L = 329 µm with longer spacings.</Caption>
  </Figure>;
}

/** Section 4: a shank's broad face, and the vessels that cross it. */
export function ShankFigure() {
  const v = budget.vessels, r = rand(217), lines = Array.from({ length: 26 }, () => {
    const x = 14 + 208 * r(), y = 30 + 60 * r(), t = Math.PI * r(), h = 8 + 10 * r();
    return [[x - h * Math.cos(t), y - h * Math.sin(t)], [x + h * Math.cos(t), y + h * Math.sin(t)]];
  });
  const top = 52, bot = 68;
  return <Figure id="shank">
    <Canvas max={236} height={152} label={`Schematic, not to scale: the broad face of a shank 100 micrometres wide and 8 millimetres long, 0.8 square millimetres, with short vessels lying in every direction around it. Vessels that cross the face are marked. ${v.mm_per_mm3} millimetres of vessel in each cubic millimetre cross a flat surface ${v.per_mm2_of_plane} times per square millimetre, so about ${fx(v.broad_face, 0)} cross the broad face; counting the whole surface of ${fx(v.surface_mm2, 2)} square millimetres the other way gives about ${fx(v.whole_surface, 0)}.`}>
      {() => {
        const out = [];
        lines.forEach((p, i) => out.push(<L key={`v${i}`} plain c={ink.muted} sw={1.1} p={p} />));
        out.push(<Shape key="face" p={box(14, top, 208, bot - top)} c={ink.neutral} fill={ink.neutral} o={0.14} sw={1.4} />);
        lines.forEach(([[x0, y0], [x1, y1]], i) => {
          if ((y0 - top) * (y1 - top) < 0 || (y0 - bot) * (y1 - bot) < 0 || (y0 > top && y0 < bot) || (y1 > top && y1 < bot)) {
            const yc = Math.min(Math.max((y0 + y1) / 2, top + 3), bot - 3), xc = x0 + (x1 - x0) * (yc - y0) / ((y1 - y0) || 1e-9);
            if (xc > 16 && xc < 220) out.push(<C key={`x${i}`} x={xc} y={yc} r={2.2} c={ink.shared} fill={ink.shared} sw={1} />);
          }
        });
        out.push(<T key="l1" x={118} y={12}>broad face: 100 µm × 8 mm = 0.8 mm²</T>);
        out.push(<T key="l2" x={118} y={122} c={ink.muted}>{`${v.mm_per_mm3} mm of vessel per mm³:`}</T>);
        out.push(<T key="l3" x={118} y={134} c={ink.muted}>{`${v.per_mm2_of_plane} crossings per mm² of plane`}</T>);
        out.push(<T key="l4" x={118} y={148} c={ink.shared} b>{`about ${fx(v.broad_face, 0)} on the face, ${fx(v.whole_surface, 0)} in all`}</T>);
        return out;
      }}
    </Canvas>
    <Caption>Schematic, not to scale (the real face is 80 times longer than it is wide, and the vessels far denser). Amber dots mark the vessels the face meets: each is one the shank ruptures, severs or pulls on its way in. The two counts are our arithmetic on the review’s vessel length [ours on source], an order of magnitude.</Caption>
  </Figure>;
}

/** Section 5: what the tissue does around an electrode over time, beside one study's unit counts. */
export function TissueResponseFigure() {
  const panels = [
    ['at once', 'microglia active', 0],
    ['about 12 hours', 'microglia move in', 1],
    ['two weeks', 'astrocyte shell', 2],
    ['6 and 12 weeks', 'more compact', 3],
  ];
  const r = rand(4242), cells = Array.from({ length: 22 }, () => { const a = 2 * Math.PI * r(), d = 20 + 130 * Math.sqrt(r()); return [a, d]; });
  const glia = Array.from({ length: 12 }, () => [2 * Math.PI * r(), r()]);
  const counts = [[1, 72], [3, 39], [6, 11]];
  return <Figure id="tissue-response">
    <Canvas max={236} height={342} label="Schematic, not to scale, from the review's order of events around an implanted electrode, seen from above. At once, microglia near the probe become activated. After about 12 hours they begin to migrate towards it. At two weeks a shell of astrocytes occupies the space 50 to 150 micrometres from the electrode, and fewer neuron cell bodies lie within 50 micrometres. At six and twelve weeks the layers are more compact. Beside it, one study's units per session: 72 at 1 month, 39 at 3 months, 11 at 6 months.">
      {() => {
        const out = [], s = 0.27;
        panels.forEach(([when, what, k], i) => {
          const cx = 59 + (i % 2) * 118, cy = 46 + Math.floor(i / 2) * 118;
          out.push(<L key={`e${i}`} plain c={ink.axis} sw={1} dash="3 3" p={oval(cx, cy, 150 * s)} />);
          if (k >= 2) out.push(<L key={`r50${i}`} plain c={ink.axis} sw={1} dash="2 2" p={oval(cx, cy, 50 * s)} />);
          if (k >= 2) out.push(<Shape key={`sh${i}`} p={[...oval(cx, cy, (k === 3 ? 110 : 150) * s, (k === 3 ? 110 : 150) * s, 0, 360, 36), ...oval(cx, cy, 50 * s, 50 * s, 360, 0, 36)]} c="none" fill={ink.walk} o={k === 3 ? 0.3 : 0.18} sw={0} />);
          cells.forEach(([a, d], j) => { if (k >= 2 && d < 50 && j % 2) return; out.push(<C key={`n${i}-${j}`} x={cx + s * d * Math.cos(a)} y={cy + s * d * Math.sin(a)} r={1.6} c={ink.neutral} fill={ink.fill} sw={1} />); });
          glia.forEach(([a, u], j) => {
            const d = k === 0 ? 30 + 60 * u : k === 1 ? 20 + 35 * u : k === 2 ? 12 + 25 * u : 10 + 14 * u;
            const x = cx + s * d * Math.cos(a), y = cy + s * d * Math.sin(a);
            out.push(<L key={`g${i}-${j}`} plain close c={ink.shared} fill={ink.shared} o={k === 0 ? 0.4 : 0.85} sw={1} p={[[x - 1.8, y], [x, y - 1.8], [x + 1.8, y], [x, y + 1.8]]} />);
          });
          out.push(<g key={`x${i}`}><L plain c={ink.text} sw={1.6} p={[[cx - 2.5, cy - 2.5], [cx + 2.5, cy + 2.5]]} /><L plain c={ink.text} sw={1.6} p={[[cx - 2.5, cy + 2.5], [cx + 2.5, cy - 2.5]]} /></g>);
          out.push(<T key={`w${i}`} x={cx} y={cy + 55} c={ink.text} b>{when}</T>, <T key={`t${i}`} x={cx} y={cy + 67} c={ink.muted}>{what}</T>);
        });
        // the counts
        const top = 248, left = 70, right = 226, x = n => left + (right - left) * n / 80;
        out.push(<T key="ch" x={2} y={top} a="start" c={ink.muted}>units per session, one study</T>);
        counts.forEach(([mo, n], i) => {
          const y = top + 12 + i * 22;
          out.push(<T key={`cm${i}`} x={2} y={y + 9} a="start">{`${mo} month${mo > 1 ? 's' : ''}`}</T>);
          out.push(<R key={`cb${i}`} x={left} y={y} w={x(n) - left} h={10} c={ink.shared} fill={ink.shared} o={0.55} sw={1} r={1} />);
          out.push(<T key={`cv${i}`} x={x(n) + 4} y={y + 9} a="start" c={ink.text}>{String(n)}</T>);
        });
        out.push(<T key="cs" x={2} y={338} a="start" c={ink.muted}>dashed rings: 50 and 150 µm</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'microglia (amber), gathering towards the electrode', shape: 'diamond', c: ink.shared },
      { name: 'a neuron cell body', shape: 'circle', c: ink.neutral, hollow: true },
      { name: 'the electrode, at the centre of each panel', shape: 'cross', c: ink.text },
    ]} />
    <Caption>Schematic, not to scale, drawn from the review’s words [source: Campbell and Wu 2018]; the positions are ours. The pale band from 50 µm out is the astrocyte shell the review reports at two weeks, drawn narrower when the layers become “more compact and localized”. Fewer neuron cell bodies are drawn inside 50 µm from two weeks on. The bars are the study’s units per session [source: Freire and colleagues 2011, mean]; the study found the tissue largely preserved, so the drawing does not say the response caused the fall.</Caption>
  </Figure>;
}
