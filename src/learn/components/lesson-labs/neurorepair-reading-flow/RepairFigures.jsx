import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './RepairShared.jsx';
import { ellipse, tube, Microwire, MuscleBelly, MyelinatedAxon, Neuron, smooth, StriatedFibre, tone } from '../anatomy/index.js';
import { cordPoint, rootPath, SpinalCordCross } from '../anatomy/SpinalCordCross.jsx';
import { HookElectrode, PeripheralNerve } from '../anatomy/NerveCuff.jsx';
import { Astrocyte, Microglia } from '../anatomy/Glia.jsx';
import { calendar, calendarAxis } from '../../../data/neurorepair-sources.js';

/* Drawings for Neural Development, Injury and Repair as Engineering Constraints.
 * Colours mean the same thing in every drawing: amber for regrowth, blue for take-over by
 * surviving motor units, salmon for compensation, neutral for the muscle, the nerve and every
 * figure from a paper. Each colour is also named in words.
 * Every label has a line of its own or is clamped inside the drawing; no line or bar is drawn
 * at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));

/* ------------------------------------------------- shared pieces of the drawings */

/** A line through points, in units, with the page's stroke widths. */
const Stroke = ({ pts, c, w = 1.6, dash }) => <path d={smooth(pts)} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
/** An end plate: a few swellings of an axon's last branches pressed onto a muscle fibre. */
const EndPlate = ({ x, y, c, n = 3, hollow = false, k = 1 }) => <path d={Array.from({ length: n }, (_, i) => { const u = x + (i - (n - 1) / 2) * 2.4 * k; return `M${u + 1.3 * k} ${y}a${1.3 * k} ${k} 0 1 0 ${-2.6 * k} 0a${1.3 * k} ${k} 0 1 0 ${2.6 * k} 0`; }).join('')} fill={hollow ? 'none' : tone.tissue} stroke={c} strokeWidth={0.9} strokeDasharray={hollow ? '1.2 1' : undefined} vectorEffect="non-scaling-stroke" />;
/** A growth cone: the regrowing tip, a flattened fan with fine spikes, pointing along +x at (x, y). */
const GrowthCone = ({ x, y, c, size = 1 }) => {
  const k = size, body = smooth([[x - 3 * k, y - 1 * k], [x, y - 2.6 * k], [x + 2.6 * k, y - 3 * k], [x + 3.6 * k, y - 1.2 * k], [x + 3.8 * k, y + 1 * k], [x + 2.4 * k, y + 3 * k], [x, y + 2.4 * k], [x - 3 * k, y + 1 * k]], true);
  const spikes = [[-60, 4.2], [-28, 5.4], [0, 5.8], [26, 5], [58, 4]].map(([a, l]) => { const r = a * Math.PI / 180, s = [x + 2.6 * k + Math.cos(r) * 1.4 * k, y + Math.sin(r) * 1.8 * k]; return `M${s[0]} ${s[1]}L${s[0] + Math.cos(r) * l * k} ${s[1] + Math.sin(r) * l * k}`; }).join('');
  return <g><path d={spikes} fill="none" stroke={c} strokeWidth={0.8} vectorEffect="non-scaling-stroke" /><path d={body} fill={c} fillOpacity={0.35} stroke={c} strokeWidth={1} vectorEffect="non-scaling-stroke" /></g>;
};

/* ------------------------------------------------- 1. three routes back */

export function RoutesFigure() {
  const label = 'A schematic, not to scale: the spinal cord cut across at the left, with four motor neurons in its ventral horn, sends four axons out through the ventral root and down a nerve to a muscle at the right; the nerve is cut at one place. A regrown axon in amber '
    + 'crosses the cut with closely spaced nodes and reaches its own fibres of the muscle; a surviving axon in blue sprouts '
    + 'and adopts orphaned fibres; a misdirected regrown axon in grey leaves into a wrong branch; an orphaned group of '
    + 'fibres waits. Below, compensation in salmon: the task done another way, which adds score and no force.';
  return <Figure id="routes">
    <Canvas label={label} max={330} height={250}>
      {E => {
        const x0 = 8, cutX = Math.max(0.42 * E, 166), mx = Math.max(0.72 * E, cutX + 28), mw = E - mx - 6;
        const rows = [86, 110, 134, 158], cord = { x: 30, y: 36, scale: 0.5 }, nerve = 4;
        const fan = 72, out = [];
        const route = (i, row) => [...rootPath('ventral', cord, { index: i, nerve }), [fan - 4, Math.min(row, 44 + i * 6)], [fan, row]];
        const cols = [ink.regrowth, ink.takeover, ink.axis, ink.neutral];
        const mid = mx + mw / 2, top = 20, bot = 226, MW = mw * 1.15;
        // the belly's left edge at height y (MuscleBelly's outline), so that junctions sit on the muscle
        const edge = y => { const ts = [0, 0.12, 0.2, 0.3, 0.42, 0.55, 0.68, 0.79, 0.88, 1], ws = [0.35, 0.5, 0.16 * MW, 0.36 * MW, 0.48 * MW, 0.5 * MW, 0.42 * MW, 0.24 * MW, 0.5, 0.35], t = (y - top) / (bot - top); let i = 0; while (i < ts.length - 2 && t > ts[i + 1]) i += 1; return mid - (ws[i] + (ws[i + 1] - ws[i]) * (t - ts[i]) / (ts[i + 1] - ts[i])); };
        const plate = (row, k) => [edge(row) + 5 + k * 6, row];
        const sheathY = 122, sheathR = 40, sheath = pts => { const w = pts.map(() => sheathR); return <path d={tube(pts, w, w, { capEnd: false })} fill={tone.tissue} fillOpacity={0.5} stroke={tone.faint} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />; };
        out.push(<Units key="anatomy">
          {/* the nerve's sheath, faint, cut through at the injury */}
          {sheath([[fan + 2, sheathY], [cutX - 9, sheathY]])}
          {sheath([[cutX + 10, sheathY], [edge(sheathY) + 2, sheathY]])}
          <MuscleBelly from={[mid, top]} to={[mid, bot]} width={MW} />
          <SpinalCordCross at={cord} roots="right" nerve={nerve} motorNeurons={4} />
          {rows.map((row, i) => <Stroke key={`r${i}`} pts={route(i, row)} c={cols[i]} w={i === 2 ? 1.4 : 1.8} dash={i === 2 ? '3 3' : undefined} />)}
          {/* row 0: regrowth, past the cut, to its own fibres */}
          <Stroke pts={[[fan, rows[0]], [plate(rows[0], 0)[0] - 1, rows[0]]]} c={ink.regrowth} w={2} />
          {[0, 1, 2].map(k => <EndPlate key={`p0${k}`} x={plate(rows[0], k)[0]} y={rows[0] + 1.6} c={ink.regrowth} />)}
          {/* row 1: a surviving axon, and its sprout down to the orphaned fibres of row 2 */}
          <Stroke pts={[[fan, rows[1]], [plate(rows[1], 0)[0] - 1, rows[1]]]} c={ink.takeover} w={2} />
          {[0, 1, 2].map(k => <EndPlate key={`p1${k}`} x={plate(rows[1], k)[0]} y={rows[1] + 1.6} c={ink.takeover} />)}
          <Stroke pts={[[plate(rows[1], 2)[0], rows[1] + 1], [plate(rows[1], 2)[0] + 4, (rows[1] + rows[2]) / 2], [plate(rows[2], 2)[0], rows[2] - 1.5]]} c={ink.takeover} w={1.4} />
          {/* row 2: cut and not back; its fibres orphaned (one now adopted) */}
          <Stroke pts={[[fan, rows[2]], [cutX - 6, rows[2]]]} c={ink.axis} w={1.4} dash="3 3" />
          {[0, 1].map(k => <EndPlate key={`p2${k}`} x={plate(rows[2], k)[0]} y={rows[2] + 1.6} c={ink.axis} hollow />)}
          <EndPlate x={plate(rows[2], 2)[0]} y={rows[2] + 1.6} c={ink.takeover} />
          {/* row 3: misdirected, into a wrong branch */}
          <Stroke pts={[[fan, rows[3]], [cutX + 12, rows[3]], [cutX + 24, rows[3] + 28]]} c={ink.neutral} w={1.6} />
        </Units>);
        // node ticks of the regrown axon: dense past the cut
        const y0 = rows[0];
        for (let x = cutX + 14; x < edge(y0) - 2; x += 7) out.push(<L key={`n${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        for (let x = fan + 10; x < cutX - 8; x += 18) out.push(<L key={`m${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        out.push(<L key="arr3" c={ink.neutral} sw={1.4} head={4} p={[[cutX + 21, rows[3] + 22], [cutX + 24.5, rows[3] + 29]]} />);
        // the cut: two strokes, broken where the surviving axon passes, which the cut did not reach
        const gap = [rows[1] - 6, rows[1] + 6], at = (x1, y) => [x1 + 6 * (y - 34) / 142, y];
        [[-4, 'cut1'], [3, 'cut2']].forEach(([dx, k]) => {
          out.push(<L key={`${k}a`} plain c={ink.warn} sw={2} p={[at(cutX + dx, 36), at(cutX + dx, gap[0])]} />);
          out.push(<L key={`${k}b`} plain c={ink.warn} sw={2} p={[at(cutX + dx, gap[1]), at(cutX + dx, 178)]} />);
        });
        out.push(<T key="cord1" x={x0 - 6} y={14} a="start" c={ink.text}>motor neurons</T>);
        out.push(<L key="dcord" plain c={ink.axis} sw={1} p={[[24, 18], [cordPoint('ventralHorn', cord)[0], cordPoint('ventralHorn', cord)[1] - 2]]} />);
        out.push(<T key="mus" x={E - 2} y={14} a="end" c={ink.text}>muscle</T>);
        out.push(<T key="cutl" x={cutX + 3} y={24} c={ink.text}>the injury</T>);
        out.push(<T key="l0" x={fan + 4} y={y0 - 9} a="start" c={ink.regrowth}>regrowth</T>);
        out.push(<T key="l1" x={fan + 4} y={rows[1] - 9} a="start" c={ink.takeover}>take-over</T>);
        out.push(<T key="l2" x={fan + 4} y={rows[2] - 9} a="start" c={ink.muted}>cut, not back</T>);
        out.push(<T key="l3" x={fan + 4} y={rows[3] - 9} a="start" c={ink.neutral}>misdirected</T>);
        out.push(<Tc key="l3b" x={cutX + 28} y={rows[3] + 46} a="end" lo={2} hi={E - 2} c={ink.muted}>wrong branch</Tc>);
        out.push(<R key="comp" x={x0} y={228} w={10} h={10} c={ink.comp} fill={ink.comp} o={0.7} />);
        out.push(<T key="lc" x={x0 + 16} y={237} a="start" c={ink.comp}>compensation: score, no force</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Schematic, not to scale: the spinal cord is drawn cut across, and the nerve’s four axons are drawn spread apart so that each route can be followed; in a real nerve thousands of axons run packed together. Each axon ends in junctions (small swellings) on the muscle; a dotted junction is an orphaned one.</p>
  </Figure>;
}

/* ------------------------------------------------- 2. built by overproducing, then pruning */

export function PruneFigure() {
  const label = 'One muscle fibre, striated, drawn three times, with the junction in its middle. At birth several axons end on that one junction; by day 6 to 7 about half of '
    + 'the fibres have one; by day 15 every fibre has one. Newborn mice and rats.';
  const panels = [['at birth', 3], ['day 6 to 7', 2], ['day 15', 1]];
  return <Figure id="prune">
    <Canvas label={label} max={330} height={122}>
      {E => {
        const out = [], w = (E - 8) / 3;
        out.push(<Units key="fibres">{panels.map(([, n], i) => {
          const x = 4 + i * w, fx = x + 6, fw = w - 12, fy = 78, cx = fx + fw / 2;
          return <g key={i}>
            <StriatedFibre x0={fx} x1={fx + fw} y={fy} r={6} pitch={2.4} />
            {Array.from({ length: n }, (_, k) => {
              const top = [cx + (k - (n - 1) / 2) * 16, 12], end = [cx + (k - (n - 1) / 2) * 10.5, fy - 7.2];
              return <g key={k}><Stroke pts={[top, [top[0] * 0.6 + end[0] * 0.4, 40], [end[0], fy - 12], end]} c={ink.neutral} w={1.6} />
                <EndPlate x={end[0]} y={fy - 5.9} c={ink.neutral} n={2} k={2.1} /></g>;
            })}
          </g>;
        })}</Units>);
        panels.forEach(([name, n], i) => {
          const x = 4 + i * w;
          out.push(<Tc key={`n${i}`} x={x + w / 2} y={104} lo={x + 1} hi={x + w - 1} c={ink.text}>{name}</Tc>);
          out.push(<Tc key={`k${i}`} x={x + w / 2} y={117} lo={x + 1} hi={x + w - 1} c={ink.muted}>{`${n === 2 ? 'fewer' : n === 1 ? 'one axon' : 'several'}`}</Tc>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/** Section 2 (Petanjek and colleagues 2011): the same stretch of a pyramidal neuron's dendrite in a
 *  child and in an adult, spines drawn at two and a half times the density.  Schematic. */
export function SpinesFigure() {
  const rows = [{ name: 'childhood', sub: 'spines at their densest', step: 4.2, y: 34 }, { name: 'adult', sub: 'pruned through the twenties', step: 10.5, y: 104 }];
  const jitter = i => ((i * 7919) % 13) / 13 - 0.5;
  return <Figure id="spines">
    <Canvas label="The same stretch of a pyramidal neuron's dendrite drawn twice, schematic. Above, in childhood: densely covered with spines, small bumps each ending in a head where a synapse sits. Below, in an adult: the same stretch with about two and a half times fewer spines, after pruning that runs into the third decade of life. Human prefrontal cortex." max={330} height={140}>
      {E => {
        const out = [], x0 = 8, x1 = E - 8, r = 3;
        rows.forEach((row, k) => {
          const art = [<path key="d" d={`M${x0} ${row.y - r}L${x1} ${row.y - r - 0.6}L${x1} ${row.y + r - 0.6}L${x0} ${row.y + r}Z`} fill={tone.tissue} stroke={tone.outline} strokeWidth={1} vectorEffect="non-scaling-stroke" />];
          for (let i = 0, x = x0 + 3; x < x1 - 3; i += 1, x += row.step * (1 + 0.35 * jitter(i + 3 * k))) {
            const up = i % 2 === 0 ? -1 : 1, len = 4 + 1.6 * jitter(i * 5 + k), lean = 1.6 * jitter(i * 11 + k), base = [x, row.y + up * (r - 0.3)], head = [x + lean, row.y + up * (r + len)];
            art.push(<path key={`s${i}`} d={`M${base[0]} ${base[1]}L${head[0]} ${head[1]}`} fill="none" stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />);
            art.push(<path key={`h${i}`} d={`M${head[0] + 1.8} ${head[1] + up * 0.8}a1.8 1.8 0 1 0 -3.6 0a1.8 1.8 0 1 0 3.6 0`} fill={tone.tissue} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />);
          }
          out.push(<Units key={`r${k}`}>{art}</Units>);
          out.push(<T key={`n${k}`} x={x0} y={row.y - 18} a="start" c={ink.text} b>{row.name}</T>);
          out.push(<T key={`m${k}`} x={x0 + 8.4 * row.name.length} y={row.y - 18} a="start" c={ink.muted}>{row.sub}</T>);
        });
        out.push(<T key="w" x={E / 2} y={136} c={ink.muted}>the same stretch of dendrite, twice</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Schematic: the spine density is drawn about two and a half times higher in childhood, inside the two- to threefold range reported for pyramidal neurons of human prefrontal cortex, counted in Golgi-stained tissue after death [source: <a href="#ref-petanjek">Petanjek and colleagues 2011</a>]. Spines are drawn larger and simpler than they are.</p>
  </Figure>;
}

/* ------------------------------------------------- 3. the injury calendar */

const calPx = E => {
  const left = 8, right = E - 14, span = Math.log10(calendarAxis.hi / calendarAxis.lo);
  return v => left + (right - left) * Math.log10(Math.max(calendarAxis.lo, v) / calendarAxis.lo) / span;
};

export function CalendarFigure() {
  const pitch = 38, axisY = 12 + calendar.length * pitch + 4;
  const label = `Five times on one logarithmic axis from one hour to fifty years, each with its kind of time and setting: ${calendar.map(b => b.long).join('; ')}.`;
  return <Figure id="calendar">
    <Canvas label={label} height={axisY + 30} max={330}>
      {E => {
        const px = calPx(E), out = [];
        calendar.forEach((row, i) => {
          const y = 12 + i * pitch;
          out.push(<T key={`a${row.id}`} x={4} y={y} a="start" c={ink.text}>{row.what}</T>);
          out.push(<T key={`b${row.id}`} x={4} y={y + 13} a="start" c={ink.muted}>{`${row.kind} · ${row.setting}`}</T>);
          row.spans.forEach(([lo, hi], n) => {
            const x1 = px(lo), x2 = px(hi);
            if (x2 - x1 < 3) out.push(<Mark key={`m${row.id}${n}`} x={x1} y={y + 23} shape="diamond" size={3.2} c={ink.neutral} />);
            else out.push(<R key={`r${row.id}${n}`} x={x1} y={y + 20.5} w={x2 - x1} h={5} c={ink.neutral} fill={ink.neutral} o={0.55} sw={1} r={1} />);
          });
        });
        out.push(<L key="axis" plain c={ink.axis} sw={1.4} p={[[px(calendarAxis.lo), axisY], [px(calendarAxis.hi), axisY]]} />);
        calendarAxis.ticks.forEach(([v, name]) => {
          out.push(<L key={`k${name}`} plain c={ink.axis} sw={1.2} p={[[px(v), axisY], [px(v), axisY + 3.4]]} />);
          out.push(<Tc key={`t${name}`} x={px(v)} y={axisY + 14} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
        });
        out.push(<T key="xl" x={E - 4} y={axisY + 27} a="end" c={ink.muted}>time, each step ten times longer</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 4. the readings, day by day */

const DAYS = ['30', '60', '120', '240'];
export const READING_STYLE = [
  ['score gain', 'score gain', 'square'],
  ['constrained score gain', 'constrained score gain', 'diamond'],
  ['amplitude ratio', 'amplitude', 'triangle'],
  ['motor-unit count ratio', 'motor-unit count', 'cross'],
  ['late motor units', 'late motor units (of 20 sampled)', 'circle'],
];

/** detect: { day: { arm: {mean} } } for one setting. */
export function ReadingsCanvas({ detect, label, fit = false }) {
  return <Canvas label={label} max={330} height={170} fit={fit}>
    {E => {
      const left = 34, right = E - 14, top = 10, bottom = 140;
      const x = i => left + (right - left) * i / (DAYS.length - 1);
      const y = v => bottom - (bottom - top) * (v - 0.45) / 0.5;
      const out = [];
      [0.5, 0.6, 0.7, 0.8, 0.9].forEach(v => {
        out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
        out.push(<T key={`gy${v}`} x={left - 5} y={y(v) + 4} a="end" c={ink.axis}>{acc(v).slice(0, 2)}</T>);
      });
      out.push(<L key="xa" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
      DAYS.forEach((d, i) => out.push(<Tc key={`d${d}`} x={x(i)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{d}</Tc>));
      out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>days after the injury</T>);
      READING_STYLE.forEach(([key, , shape]) => {
        const pts = DAYS.map((d, i) => [x(i), y(detect[d][key].mean)]);
        const c = ink.neutral;
        out.push(<L key={`l${key}`} plain c={c} sw={1.6} p={pts} />);
        pts.forEach(([px, py], i) => out.push(<Mark key={`p${key}${i}`} x={px} y={py} shape={shape} size={3.4} c={c} />));
      });
      return out;
    }}
  </Canvas>;
}

export const readingsKey = READING_STYLE.map(([key, name, shape]) => ({ name, shape, c: ink.neutral }));

export function ReadingsKey() {
  return <Key items={readingsKey} />;
}

/* ------------------------------------------------- shared parts of the added drawings (outlines as paths) */

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const ring = (x, y, r, n = 36) => Array.from({ length: n + 1 }, (_, k) => [x + r * Math.cos(2 * Math.PI * k / n), y + r * Math.sin(2 * Math.PI * k / n)]);
const zigzag = (x, y1, y2, w = 3, n = 6) => Array.from({ length: n + 1 }, (_, k) => [x + (k % 2 ? w : -w), y1 + (y2 - y1) * k / n]);

/* ------------------------------------------------- 5. the race at a cut nerve */

/** Motor neuron, proximal stump, injury, growth cone, distal stump with empty tubes and debris, the muscle and its closing window. */
export function RaceFigure() {
  return <Figure id="race">
    <Canvas label="A schematic cut nerve in a limb, not to scale. Left: the spinal cord cut across, with a motor neuron in its ventral horn sending its axon out through the ventral root and down the nerve. At the injury the nerve is cut through. Past the injury the axon's regrowing tip, the growth cone, advances at about 1 to 3 millimetres a day into the far stump, whose empty tubes still hold debris. The muscle is d millimetres from the injury, and while the axon travels, the chance that the muscle accepts it falls like a clock running down, towards a floor rather than to zero. The axon arrives on day t zero plus d over its growth rate, and reconnects with the acceptance chance of its arrival day." max={330} height={190}>
      {E => {
        const out = [], cy = 56, xc = Math.max(0.36 * E, 84), xg = xc + 40, xm = E - 56;
        const cord = { x: 22, y: cy - 1, scale: 0.36 }, nerve = 4, nEnd = cordPoint('nerveEnd', cord, { nerve });
        const axon = [...rootPath('ventral', cord, { index: 0, nerve }), [nEnd[0] + 8, cy], [xc - 2, cy]];
        out.push(<Units key="anatomy">
          <PeripheralNerve at={{}} points={[[nEnd[0] - 1, nEnd[1]], [nEnd[0] + 10, cy], [xc, cy]]} r={6} fascicles={2} cut="end" vessel={false} />
          <PeripheralNerve at={{}} points={[[xc + 14, cy], [xm + 4, cy]]} r={6} fascicles={2} cut="start" vessel={false} />
          <SpinalCordCross at={cord} roots="right" nerve={nerve} motorNeurons={3} active={0} motorColour={ink.regrowth} />
          <MuscleBelly from={[xm, cy]} to={[E - 3, cy]} width={44} />
          <Stroke pts={axon} c={ink.regrowth} w={2.2} />
          <Stroke pts={[[xc + 14, cy], [xg + 2, cy]]} c={ink.regrowth} w={2.2} />
          <GrowthCone x={xg + 2} y={cy} c={ink.regrowth} size={1.1} />
          {[0, 1, 2, 3, 4, 5].map(k => <path key={`deb${k}`} d={smooth(ellipse(xg + 18 + (xm - xg - 26) * k / 5, cy + (k % 2 ? 2.5 : -2.5), 1.6, 1, 0, 360, 10, 30 * k), true)} fill={tone.white} stroke={ink.muted} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />)}
        </Units>);
        out.push(<T key="cordt" x={2} y={12} a="start" c={ink.text}>spinal cord</T>);
        out.push(<T key="must" x={E - 2} y={12} a="end" c={ink.text}>muscle</T>);
        out.push(<T key="mnt" x={2} y={92} a="start" c={ink.neutral}>motor neuron</T>);
        out.push(<L key="dmn" plain c={ink.axis} sw={1} p={[[16, 82], cordPoint('motorNeuron', cord, { index: 0 })]} />);
        out.push(<L key="cut" plain c={ink.warn} sw={2} p={zigzag(xc + 7, cy - 11, cy + 11)} />);
        out.push(<Tc key="cutt" x={xc + 7} y={cy + 25} c={ink.warn} lo={2} hi={E - 2}>injury</Tc>);
        out.push(<Tc key="rate" x={xg} y={34} c={ink.regrowth} lo={2} hi={E - 2}>grows ~1–3 mm/day</Tc>);
        [cy - 3.4, cy + 3.4].forEach((y, i) => out.push(<L key={`tube${i}`} plain c={ink.line} sw={1.1} dash="3 3" p={[[xg + 10, y], [xm, y]]} />));
        // distance d, injury to muscle
        const dy = 96;
        out.push(<L key="dim" plain c={ink.muted} sw={1.2} p={[[xc + 7, dy], [xm, dy]]} />);
        [xc + 7, xm].forEach((x, i) => out.push(<L key={`tk${i}`} plain c={ink.muted} sw={1.2} p={[[x, dy - 5], [x, dy + 5]]} />));
        out.push(<Tc key="dimt" x={(xc + 7 + xm) / 2} y={dy + 15} c={ink.muted} lo={2} hi={E - 2}>d mm to the muscle</Tc>);
        // the muscle's clock
        const kx = E - 26, ky = 132;
        out.push(<L key="clock" plain c={ink.neutral} sw={1.4} p={ring(kx, ky, 9)} />);
        out.push(<L key="hand" plain c={ink.neutral} sw={1.6} p={[[kx, ky], [kx + 5, ky - 5]]} />);
        out.push(<T key="clockt" x={kx - 14} y={ky + 4} a="end" c={ink.neutral}>acceptance falls (to a floor)</T>);
        out.push(<T key="arr" x={2} y={160} a="start" c={ink.regrowth}>arrives on day t0 + d / v grow</T>);
        out.push(<T key="if" x={2} y={173} a="start" c={ink.muted}>reconnects with chance a(arrival day)</T>);
        out.push(<T key="sch" x={2} y={186} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice the two clocks: the growth cone’s distance to go, and the muscle’s acceptance, which falls while the axon travels, though not to zero. The growth rate is the sources’ figure [source: Gordon and colleagues]; how fast acceptance falls is set below from a count in rats, with a window of 47 days [choice]. The spinal cord is drawn cut across and far smaller than the limb.</p>
  </Figure>;
}

/* ------------------------------------------------- 6. a limb nerve beside the spinal cord */

/** In a limb nerve the debris is cleared and the axon regrows down its tube; in the spinal cord it stalls behind debris and a scar. */
export function NervesFigure() {
  return <Figure id="nerves">
    <Canvas label="Two schematics, not to scale. Top, a nerve of a limb: the regrowing axon, led by its growth cone, advances down its tube, a column of Schwann cells inside the old basal lamina; ahead of it macrophages engulf the debris, which is cleared faster. Bottom, the brain and spinal cord: the cut axon ends in a swollen retraction bulb, fragments of myelin linger around it, and a scar of interlocking reactive astrocytes stands across the path. Below it, the review's three kinds of reason: the neurons themselves, molecules of the brain's myelin that stop regrowth, and the scar." max={330} height={216}>
      {E => {
        const out = [], tip = E * 0.56, bx = E * 0.34, sx = E * 0.65;
        const schwann = Array.from({ length: Math.ceil((E - 8) / 30) }, (_, k) => 6 + k * 30);
        out.push(<Units key="anatomy">
          {/* the tube: Schwann cells lined up end to end inside the basal lamina */}
          <path d={`M4 ${35 - 8.4}L${E - 4} ${35 - 8.4}M4 ${35 + 8.4}L${E - 4} ${35 + 8.4}`} fill="none" stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
          {schwann.map((x, k) => <g key={`s${k}`}>
            <path d={smooth(ellipse(x + 14, 35, 14, 7.2, 0, 360, 24), true)} fill={tone.tissue} stroke={tone.outline} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
            <path d={smooth(ellipse(x + 14 + (k % 2 ? 4 : -4), k % 2 ? 38.4 : 31.6, 4.6, 1.8, 0, 360, 14), true)} fill={tone.dim} stroke={tone.faint} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
          </g>)}
          <Stroke pts={[[4, 35], [tip, 35]]} c={ink.regrowth} w={2.2} />
          <GrowthCone x={tip} y={35} c={ink.regrowth} size={1.3} />
          <Microglia at={{ x: E * 0.8, y: 35, scale: 0.95 }} state="amoeboid" debris seed={3} stroke={ink.neutral} />
          <Microglia at={{ x: E * 0.93, y: 35, scale: 0.9 }} state="amoeboid" debris seed={7} stroke={ink.neutral} />
          {/* the central nervous system: a myelinated axon ending in a bulb, myelin debris, the scar */}
          <MyelinatedAxon at={{ x: -2, y: 126, scale: 1.1 }} internodes={2} internode={(bx - 14) / 2.2} node={2} cell="none" r={2} />
          <Stroke pts={[[2, 126], [bx - 2, 126]]} c={ink.regrowth} w={2.2} />
          <path d={smooth([[bx - 3, 124], [bx + 1, 120.4], [bx + 6, 120.6], [bx + 9, 124], [bx + 9, 128], [bx + 6, 131.4], [bx + 1, 131.6], [bx - 3, 128]], true)} fill={ink.regrowth} fillOpacity={0.4} stroke={ink.regrowth} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          {[[0.44, 116], [0.47, 135], [0.5, 110], [0.53, 128]].map(([f, y], k) => <g key={`my${k}`}>
            <path d={smooth(ellipse(E * f, y, 3.2, 2, 0, 360, 14, 40 * k), true)} fill={tone.white} stroke={tone.outline} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
            <path d={smooth(ellipse(E * f, y, 1.8, 1, 0, 360, 12, 40 * k), true)} fill="none" stroke={tone.faint} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
          </g>)}
          {[106, 118, 130, 142].map((y, k) => <Astrocyte key={`a${k}`} at={{ x: sx + (k % 2 ? 12 : 0), y, scale: 0.62 }} reactive seed={k + 3} toward={k % 2 ? 160 : 200} stroke={ink.neutral} />)}
        </Units>);
        out.push(<T key="h1" x={2} y={12} a="start" c={ink.text} b>a nerve of a limb</T>);
        out.push(<T key="n1" x={2} y={66} a="start" c={ink.neutral}>debris cleared faster</T>);
        out.push(<T key="n2" x={2} y={79} a="start" c={ink.neutral}>the axon regrows down its tube</T>);
        out.push(<Tc key="mac" x={E * 0.86} y={64} c={ink.muted} lo={2} hi={E - 2}>macrophages</Tc>);
        out.push(<L key="dmac" plain c={ink.axis} sw={1} p={[[E * 0.82, 53], [E * 0.8, 44]]} />);
        out.push(<T key="h2" x={2} y={100} a="start" c={ink.text} b>brain and spinal cord</T>);
        out.push(<Tc key="bt" x={bx + 4} y={160} c={ink.regrowth} lo={2} hi={sx - 8}>bulb</Tc>);
        out.push(<L key="dbt" plain c={ink.axis} sw={1} p={[[bx + 4, 149], [bx + 4, 134]]} />);
        out.push(<Tc key="st" x={sx + 30} y={128} a="start" c={ink.neutral} lo={sx - 4} hi={E - 2}>scar</Tc>);
        out.push(<T key="r1" x={2} y={178} a="start" c={ink.neutral}>1. the neurons themselves</T>);
        out.push(<T key="r2" x={2} y={191} a="start" c={ink.neutral}>2. myelin: MAG, NOGO, OMgp</T>);
        out.push(<T key="r3" x={2} y={204} a="start" c={ink.neutral}>3. the astrocyte scar</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice what differs between the two drawings: the same kind of cut axon advances in one and stalls in the other. The three numbered reasons are the review’s [source: Kvistad and colleagues 2024]; the drawings are schematic and show no outcome. Cells are drawn far larger than the axon, and few: macrophages (top) and reactive astrocytes (bottom) come in large numbers.</p>
  </Figure>;
}

/* ------------------------------------------------- 7. the latency reading */

/** A shock 20 mm above the injury, the regrown stretch d at the speed share ψ, the response read at the muscle. */
export function LatencyFigure() {
  return <Figure id="latency">
    <Canvas label="A schematic of the latency reading, not to scale. A shock is given to the nerve through a pair of hook electrodes 20 millimetres above the injury. From the injury to the muscle, d millimetres, a regrown fibre conducts at the share psi of normal speed v. The response of each motor unit is recorded by a needle electrode in the muscle. A regrown unit's response comes later than a normal unit's by delta L equals d over v times one over psi minus one: at 30 millimetres, 40 metres a second and psi 0.8, 0.19 milliseconds." max={330} height={172}>
      {E => {
        const out = [], cy = 42, x0 = 22, xm = E - 50, xi = x0 + (xm - x0) * 0.4;
        out.push(<Units key="anatomy">
          <HookElectrode at={{ x: x0, y: cy }} r={4} spacing={8} height={22} size={4.2} layer="back" />
          <PeripheralNerve at={{}} points={[[2, cy], [xm + 6, cy]]} r={4} fascicles={2} vessel={false} />
          <HookElectrode at={{ x: x0, y: cy }} r={4} spacing={8} height={22} size={4.2} layer="front" />
          <MuscleBelly from={[xm, cy]} to={[E - 2, cy]} width={30} />
          <Microwire at={{ x: E - 24, y: cy + 4 }} length={30} bare={6} width={2.4} />
          <Stroke pts={[[xi, cy], [xm, cy]]} c={ink.regrowth} w={2.6} />
        </Units>);
        out.push(<T key="sh" x={x0 + 1} y={14} c={ink.text}>shock</T>);
        for (let x = xi + 5; x < xm - 2; x += 6) out.push(<L key={`nd${x}`} plain c={ink.regrowth} sw={1.2} p={[[x, cy - 3], [x, cy + 3]]} />);
        out.push(<L key="cut" plain c={ink.warn} sw={1.6} p={zigzag(xi, cy - 9, cy + 9, 2.5, 4)} />);
        out.push(<T key="rect" x={E - 32} y={14} a="end" c={ink.text}>record</T>);
        const by = 64;
        [[x0, xi, '20 mm'], [xi, xm, 'd, at ψ·v']].forEach(([a, b, t], i) => {
          out.push(<L key={`br${i}`} plain c={ink.muted} sw={1.2} p={[[a, by - 4], [a, by], [b, by], [b, by - 4]]} />);
          out.push(<Tc key={`brt${i}`} x={(a + b) / 2} y={by + 13} c={i ? ink.regrowth : ink.muted} lo={2} hi={E - 2}>{t}</Tc>);
        });
        const tx = 70, t1 = tx + (E - tx - 10) * 0.35, dt = 22;
        const spike = (key, y, at, c) => out.push(<L key={key} plain c={c} sw={1.6} p={[[tx, y], [at - 3, y], [at, y - 9], [at + 3, y + 4], [at + 6, y], [E - 6, y]]} />);
        out.push(<T key="nl" x={2} y={100} a="start" c={ink.neutral}>normal</T>);
        spike('s1', 98, t1, ink.neutral);
        out.push(<T key="rl" x={2} y={122} a="start" c={ink.regrowth}>regrown</T>);
        spike('s2', 120, t1 + dt, ink.regrowth);
        out.push(<L key="dtl" plain c={ink.muted} sw={1} dash="2 2" p={[[t1, 102], [t1, 126]]} />);
        out.push(<Tc key="dtt" x={t1 + dt / 2} y={140} c={ink.text} lo={2} hi={E - 2}>ΔL</Tc>);
        out.push(<L key="dtb" plain c={ink.muted} sw={1.2} p={[[t1, 130], [t1 + dt, 130]]} />);
        out.push(<T key="f1" x={2} y={154} a="start" c={ink.text}>ΔL = d/v × (1/ψ − 1)</T>);
        out.push(<T key="f2" x={2} y={167} a="start" c={ink.muted}>30 mm, 40 m/s, ψ 0.8: 0.19 ms</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice that only the amber stretch is slower, so only it adds to the latency: the 20 mm above the injury cost both units the same. The worked case is the page’s arithmetic [ours]; the gap between the two traces is drawn larger than it would be, and the nerve, hooks and needle are not to scale.</p>
  </Figure>;
}

/* ------------------------------------------------- 8. count against size under take-over */

const UNIT_DENDRITES = [[-150, 9, 2.4, 0], [-90, 8, 2.2, 0], [-30, 9, 2.4, 0]];

/** Six motor units of four fibres, then three survivors that adopted the orphans: the same fibres, half the count. */
export function CountFigure() {
  const fibres = 24, panel = (out, k, y0, E, title, owners, cut) => {
    const fx = i => 10 + (E - 20) * (i + 0.5) / fibres, ox = u => 10 + (E - 20) * (u + 0.5) / 6, fr = Math.min(3, (E - 20) / fibres * 0.36), fy = y0 + 46;
    out.push(<T key={`${k}h`} x={2} y={y0 + 10} a="start" c={ink.text} b>{title}</T>);
    const art = [];
    // a strip of one fascicle cut across: fibres packed side by side as rounded polygons, a thin
    // endomysium between them, the perimysium (a double line) round the strip
    const cw = (E - 20) / fibres, hw = cw / 2 - 0.3, hh = Math.min(4.2, cw * 0.62), wob = i => ((i * 7919) % 11) / 11 - 0.5;
    const pts = (x, i) => [[x - hw, fy - hh * 0.45 + 0.4 * wob(i)], [x - hw * 0.55, fy - hh + 0.3 * wob(i + 1)], [x + hw * 0.5, fy - hh - 0.3 * wob(i + 2)], [x + hw, fy - hh * 0.35], [x + hw, fy + hh * 0.4 + 0.4 * wob(i + 3)], [x + hw * 0.45, fy + hh], [x - hw * 0.5, fy + hh - 0.3 * wob(i + 4)], [x - hw, fy + hh * 0.5]];
    const outer = m => smooth([[8 - m, fy - hh - m], [E / 2, fy - hh - m - 0.6], [E - 8 + m, fy - hh - m], [E - 6 + m, fy], [E - 8 + m, fy + hh + m], [E / 2, fy + hh + m + 0.6], [8 - m, fy + hh + m], [6 - m, fy]], true, 0.6);
    art.push(<path key="peri2" d={outer(2.6)} fill={tone.tissue} stroke={tone.muscleLine} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />);
    art.push(<path key="fasc" d={outer(1.4)} fill={tone.fat} stroke={tone.muscleLine} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />);
    for (let i = 0; i < fibres; i += 1) art.push(<path key={`f${i}`} d={smooth(pts(fx(i), i), true, 0.5)} fill={tone.muscle} stroke={tone.muscleLine} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />);
    for (let u = 0; u < 6; u += 1) {
      const alive = !cut.includes(u), c = cut.length ? (alive ? ink.takeover : ink.axis) : ink.neutral, sy = y0 + 24;
      if (!alive) { art.push(<Stroke key={`x${u}`} pts={[[ox(u), sy + 6], [ox(u), sy + 13]]} c={c} w={1.2} dash="3 3" />); art.push(<Neuron key={`xn${u}`} at={{ x: ox(u), y: sy, scale: 0.48 }} axon={90} length={3} myelin={false} terminals={false} dendrites={UNIT_DENDRITES} fill={tone.fluid} stroke={ink.axis} />); continue; }
      owners.forEach((o, i) => { if (o === u) art.push(<Stroke key={`b${u}-${i}`} pts={[[ox(u), sy + 6], [fx(i), fy - hh + 0.2]]} c={c} w={1.1} />); });
      owners.forEach((o, i) => { if (o === u) art.push(<path key={`e${u}-${i}`} d={`M${fx(i) + 1.2} ${fy - hh + 1.2}a1.2 0.8 0 1 0 -2.4 0a1.2 0.8 0 1 0 2.4 0`} fill={c} stroke="none" />); });
      art.push(<Neuron key={`n${u}`} at={{ x: ox(u), y: sy, scale: 0.48 }} axon={90} length={3} myelin={false} terminals={false} dendrites={UNIT_DENDRITES} stroke={c} />);
    }
    out.push(<Units key={`${k}art`}>{art}</Units>);
  };
  const before = Array.from({ length: 24 }, (_, i) => Math.floor(i / 4));
  const after = before.map(u => [0, 0, 2, 2, 4, 4][u]);
  return <Figure id="count">
    <Canvas label="Two drawings of one strip of muscle of 24 fibres, cut across so each fibre shows as a packed, rounded polygon inside the sheath of its fascicle. Before the injury: six motor units, each a motor neuron whose axon branches to four fibres. After take-over: three of the axons were cut and did not come back; each of the three survivors has sprouted and adopted the four orphaned fibres next to it, so it drives eight. All 24 fibres are driven both times, so the muscle's whole response is unchanged, while the count of motor units has halved." max={330} height={168}>
      {E => {
        const out = [];
        panel(out, 'b', 0, E, 'before: 6 units of 4 fibres', before, []);
        panel(out, 'a', 70, E, 'after take-over: 3 units of 8', after, [1, 3, 5]);
        out.push(<T key="r1" x={2} y={148} a="start" c={ink.neutral}>fibres driven: 24, then 24</T>);
        out.push(<T key="r2" x={2} y={162} a="start" c={ink.takeover}>motor units: 6, then 3</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice that the amplitude, which counts driven fibres, cannot see the change, while the motor-unit count halves. A drawing with numbers chosen for it: the motor neurons are drawn beside the muscle, though they lie in the spinal cord, a motor unit’s fibres are drawn side by side, though in a real muscle they are scattered, and the strip is one row of a fascicle that holds hundreds of fibres. The toy below has 100 motor units, and take-over there grows a unit to at most 5 times its size [choice].</p>
  </Figure>;
}
