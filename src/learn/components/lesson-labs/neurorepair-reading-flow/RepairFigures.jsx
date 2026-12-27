import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './RepairShared.jsx';
import { calendar, calendarAxis } from '../../../data/neurorepair-sources.js';

/* Drawings for Neural Development, Injury and Repair as Engineering Constraints.
 * Colours mean the same thing in every drawing: amber for regrowth, blue for take-over by
 * surviving motor units, salmon for compensation, neutral for the muscle, the nerve and every
 * figure from a paper. Each colour is also named in words.
 * Every label has a line of its own or is clamped inside the drawing; no line or bar is drawn
 * at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));

/* ------------------------------------------------- 1. three routes back */

export function RoutesFigure() {
  const label = 'A nerve from the spinal cord to a muscle, cut at one place. Four axons: a regrown axon in amber '
    + 'crosses the cut with closely spaced nodes and reaches its own muscle fibres; a surviving axon in blue sprouts '
    + 'and adopts orphaned fibres; a misdirected regrown axon in grey leaves into a wrong branch; an orphaned group of '
    + 'fibres waits. Below, compensation in salmon: the task done another way, which adds score and no force.';
  return <Figure id="routes">
    <Canvas label={label} max={330} height={244}>
      {E => {
        const x0 = 8, cutX = Math.max(0.42 * E, 132), mx = Math.max(0.72 * E, cutX + 40), mw = E - mx - 6;
        const rows = [44, 82, 120, 158];
        const out = [];
        out.push(<R key="cord" x={x0} y={30} w={30} h={146} c={ink.line} />);
        out.push(<T key="cord1" x={x0} y={20} a="start" c={ink.text}>motor neurons</T>);
        out.push(<R key="muscle" x={mx} y={30} w={mw} h={146} c={ink.line} />);
        out.push(<T key="mus" x={mx + mw} y={20} a="end" c={ink.text}>muscle</T>);
        // fibres inside the muscle
        rows.forEach((y, i) => [-7, 0, 7].forEach(dy => out.push(<L key={`f${i}${dy}`} plain c={ink.axis} sw={1} p={[[mx + 4, y + dy], [mx + mw - 4, y + dy]]} />)));
        // the cut
        // the cut: two strokes, broken where the surviving axon passes, which the cut did not reach
        const gap = [rows[1] - 7, rows[1] + 7], at = (x1, y) => [x1 + 6 * (y - 34) / 142, y];
        [[-4, 'cut1'], [3, 'cut2']].forEach(([dx, k]) => {
          out.push(<L key={`${k}a`} plain c={ink.warn} sw={2} p={[at(cutX + dx, 34), at(cutX + dx, gap[0])]} />);
          out.push(<L key={`${k}b`} plain c={ink.warn} sw={2} p={[at(cutX + dx, gap[1]), at(cutX + dx, 176)]} />);
        });
        out.push(<T key="cutl" x={cutX + 3} y={20} c={ink.text}>the injury</T>);
        // row 0: regrown axon, amber, dense node ticks past the cut
        const y0 = rows[0];
        out.push(<L key="a0" plain c={ink.regrowth} sw={2} p={[[x0 + 30, y0], [mx, y0]]} />);
        for (let x = cutX + 14; x < mx - 2; x += 7) out.push(<L key={`n${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        for (let x = x0 + 42; x < cutX - 8; x += 18) out.push(<L key={`m${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        out.push(<T key="l0" x={x0 + 34} y={y0 - 9} a="start" c={ink.regrowth}>regrowth</T>);
        // row 1: surviving axon, blue, sprouting into row 2's fibres
        const y1 = rows[1], y2 = rows[2];
        out.push(<L key="b1" plain c={ink.takeover} sw={2} p={[[x0 + 30, y1], [mx, y1]]} />);
        out.push(<L key="sprout" c={ink.takeover} sw={1.6} p={[[mx + 0.35 * mw, y1 + 2], [mx + 0.35 * mw, y2 - 8]]} />);
        out.push(<T key="l1" x={x0 + 34} y={y1 - 9} a="start" c={ink.takeover}>take-over</T>);
        // row 2: cut axon that did not come back; its fibres are adopted by the sprout
        out.push(<L key="c2" plain c={ink.axis} sw={1.6} dash="4 4" p={[[x0 + 30, y2], [cutX - 6, y2]]} />);
        out.push(<T key="l2" x={x0 + 34} y={y2 - 9} a="start" c={ink.muted}>cut, not back</T>);
        // row 3: misdirected regrown axon leaving into a wrong branch
        const y3 = rows[3];
        out.push(<L key="d3" c={ink.neutral} sw={1.6} p={[[x0 + 30, y3], [cutX + 18, y3], [cutX + 40, y3 + 26]]} />);
        out.push(<T key="l3" x={x0 + 34} y={y3 - 9} a="start" c={ink.neutral}>misdirected</T>);
        out.push(<Tc key="l3b" x={cutX + 14} y={y3 + 44} a="start" lo={cutX + 10} hi={E - 2} c={ink.muted}>wrong branch</Tc>);
        // compensation: a separate line, no fibre
        out.push(<R key="comp" x={x0} y={222} w={10} h={10} c={ink.comp} fill={ink.comp} o={0.7} />);
        out.push(<T key="lc" x={x0 + 16} y={231} a="start" c={ink.comp}>compensation: score, no force</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 2. built by overproducing, then pruning */

export function PruneFigure() {
  const label = 'One muscle fibre drawn three times. At birth several axons end on it; by day 6 to 7 about half of '
    + 'the fibres have one; by day 15 every fibre has one. Newborn mice and rats.';
  const panels = [['at birth', 3], ['day 6 to 7', 2], ['day 15', 1]];
  return <Figure id="prune">
    <Canvas label={label} max={330} height={118}>
      {E => {
        const out = [], w = (E - 8) / 3;
        panels.forEach(([name, n], i) => {
          const x = 4 + i * w, fx = x + 8, fw = w - 16, fy = 72;
          out.push(<R key={`fib${i}`} x={fx} y={fy} w={fw} h={10} c={ink.line} fill={ink.fill} />);
          for (let k = 0; k < n; k += 1) {
            const ax = fx + fw * (k + 1) / (n + 1);
            out.push(<L key={`ax${i}${k}`} plain c={ink.neutral} sw={1.8} p={[[ax + (k - (n - 1) / 2) * 6, 14], [ax, fy - 1]]} />);
            out.push(<Mark key={`t${i}${k}`} x={ax} y={fy - 3} shape="circle" size={2.6} c={ink.neutral} />);
          }
          out.push(<Tc key={`n${i}`} x={x + w / 2} y={100} lo={x + 1} hi={x + w - 1} c={ink.text}>{name}</Tc>);
          out.push(<Tc key={`k${i}`} x={x + w / 2} y={113} lo={x + 1} hi={x + w - 1} c={ink.muted}>{`${n === 2 ? 'fewer' : n === 1 ? 'one axon' : 'several'}`}</Tc>);
        });
        return out;
      }}
    </Canvas>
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
    <Canvas label="A schematic cut nerve in a limb, not to scale. Left: a motor neuron in the spinal cord sends its axon down the nerve. At the injury the axon is cut. Past the injury its regrowing tip, the growth cone, advances at about 1 to 3 millimetres a day into the far stump, whose empty tubes still hold debris. The muscle is d millimetres from the injury, and while the axon travels, the chance that the muscle accepts it falls like a clock running down, towards a floor rather than to zero. The axon arrives on day t zero plus d over its growth rate, and reconnects with the acceptance chance of its arrival day." max={330} height={184}>
      {E => {
        const out = [], cy = 50, xc = Math.max(0.36 * E, 84), xg = xc + 40, xm = E - 50;
        out.push(<T key="cordt" x={2} y={12} a="start" c={ink.text}>spinal cord</T>);
        out.push(<T key="must" x={E - 2} y={12} a="end" c={ink.text}>muscle</T>);
        out.push(<T key="mnt" x={2} y={94} a="start" c={ink.neutral}>motor neuron</T>);
        out.push(<L key="cord" plain c={ink.line} sw={1.4} p={box(4, 20, 30, 60)} />);
        out.push(<L key="soma" plain close c={ink.neutral} fill={ink.fill} sw={1.6} p={ring(19, cy, 7)} />);
        out.push(<L key="ax" plain c={ink.regrowth} sw={2.2} p={[[26, cy], [xc, cy]]} />);
        out.push(<L key="cut" plain c={ink.warn} sw={2} p={zigzag(xc + 7, cy - 10, cy + 10)} />);
        out.push(<Tc key="cutt" x={xc + 7} y={cy + 24} c={ink.warn} lo={2} hi={E - 2}>injury</Tc>);
        out.push(<L key="grow" c={ink.regrowth} sw={2.2} head={6} p={[[xc + 12, cy], [xg + 4, cy]]} />);
        out.push(<Tc key="rate" x={xg} y={34} c={ink.regrowth} lo={2} hi={E - 2}>grows ~1–3 mm/day</Tc>);
        [cy - 7, cy + 7].forEach((y, i) => out.push(<L key={`tube${i}`} plain c={ink.line} sw={1.2} dash="3 3" p={[[xg + 10, y], [xm, y]]} />));
        for (let k = 0; k < 6; k += 1) out.push(<C key={`deb${k}`} x={xg + 18 + (xm - xg - 26) * k / 5} y={cy + (k % 2 ? 2.5 : -2.5)} r={1.4} c={ink.muted} fill={ink.muted} sw={0.6} />);
        out.push(<L key="mus" plain c={ink.line} sw={1.4} p={box(xm, 26, E - 4 - xm, 48)} />);
        [36, 46, 56, 66].forEach(y => out.push(<L key={`f${y}`} plain c={ink.axis} sw={1} p={[[xm + 4, y], [E - 8, y]]} />));
        // distance d, injury to muscle
        const dy = 90;
        out.push(<L key="dim" plain c={ink.muted} sw={1.2} p={[[xc + 7, dy], [xm, dy]]} />);
        [xc + 7, xm].forEach((x, i) => out.push(<L key={`tk${i}`} plain c={ink.muted} sw={1.2} p={[[x, dy - 5], [x, dy + 5]]} />));
        out.push(<Tc key="dimt" x={(xc + 7 + xm) / 2} y={dy + 15} c={ink.muted} lo={2} hi={E - 2}>d mm to the muscle</Tc>);
        // the muscle's clock
        const kx = E - 26, ky = 126;
        out.push(<L key="clock" plain c={ink.neutral} sw={1.4} p={ring(kx, ky, 9)} />);
        out.push(<L key="hand" plain c={ink.neutral} sw={1.6} p={[[kx, ky], [kx + 5, ky - 5]]} />);
        out.push(<T key="clockt" x={kx - 14} y={ky + 4} a="end" c={ink.neutral}>acceptance falls (to a floor)</T>);
        out.push(<T key="arr" x={2} y={154} a="start" c={ink.regrowth}>arrives on day t0 + d / v grow</T>);
        out.push(<T key="if" x={2} y={167} a="start" c={ink.muted}>reconnects with chance a(arrival day)</T>);
        out.push(<T key="sch" x={2} y={180} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice the two clocks: the growth cone’s distance to go, and the muscle’s acceptance, which falls while the axon travels, though not to zero. The growth rate is the sources’ figure [source: Gordon and colleagues]; how fast acceptance falls is set below from a count in rats, with a window of 47 days [choice].</p>
  </Figure>;
}

/* ------------------------------------------------- 6. a limb nerve beside the spinal cord */

/** In a limb nerve the debris is cleared and the axon regrows down its tube; in the spinal cord it stalls behind debris and a scar. */
export function NervesFigure() {
  return <Figure id="nerves">
    <Canvas label="Two schematics, not to scale. Top, a nerve of a limb: the regrowing axon advances down its tube, and the debris ahead of it is cleared faster. Bottom, the brain and spinal cord: the cut axon ends in a swollen retraction bulb, myelin debris lingers around it, and a scar built by astrocytes stands across the path. Below it, the review's three kinds of reason: the neurons themselves, molecules of the brain's myelin that stop regrowth, and the scar." max={330} height={212}>
      {E => {
        const out = [];
        out.push(<T key="h1" x={2} y={12} a="start" c={ink.text} b>a nerve of a limb</T>);
        [26, 44].forEach((y, i) => out.push(<L key={`t${i}`} plain c={ink.line} sw={1.2} p={[[4, y], [E - 4, y]]} />));
        out.push(<L key="ax1" plain c={ink.regrowth} sw={2.2} p={[[4, 35], [E * 0.58, 35]]} />);
        out.push(<L key="arr1" c={ink.regrowth} sw={1.4} head={4} p={[[E * 0.58 + 4, 35], [E * 0.58 + 18, 35]]} />);
        [0.8, 0.88, 0.95].forEach((f, k) => out.push(<C key={`d1${k}`} x={E * f} y={k % 2 ? 31 : 39} r={1.4} c={ink.axis} fill={ink.fill} sw={0.8} />));
        out.push(<T key="n1" x={2} y={62} a="start" c={ink.neutral}>debris cleared faster</T>);
        out.push(<T key="n2" x={2} y={75} a="start" c={ink.neutral}>the axon regrows down its tube</T>);
        out.push(<T key="h2" x={2} y={102} a="start" c={ink.text} b>brain and spinal cord</T>);
        const bx = E * 0.34, sx = E * 0.56;
        out.push(<L key="ax2" plain c={ink.regrowth} sw={2.2} p={[[4, 126], [bx, 126]]} />);
        out.push(<L key="bulb" plain close c={ink.regrowth} fill={ink.regrowth} sw={1} p={ring(bx + 4, 126, 4.5, 20)} />);
        [[0.42, 118], [0.47, 133], [0.66, 120], [0.72, 134], [0.8, 124], [0.5, 112]].forEach(([f, y], k) => out.push(<C key={`d2${k}`} x={E * f} y={y} r={1.6} c={ink.muted} fill={ink.muted} sw={0.6} />));
        out.push(<L key="scar" plain c={ink.line} sw={2.4} p={zigzag(sx, 108, 144, 4, 8)} />);
        out.push(<Tc key="bt" x={bx + 4} y={156} c={ink.regrowth} lo={2} hi={sx - 8}>bulb</Tc>);
        out.push(<Tc key="st" x={sx} y={156} a="start" c={ink.neutral} lo={sx - 4} hi={E - 2}>scar</Tc>);
        out.push(<T key="r1" x={2} y={174} a="start" c={ink.neutral}>1. the neurons themselves</T>);
        out.push(<T key="r2" x={2} y={187} a="start" c={ink.neutral}>2. myelin: MAG, NOGO, OMgp</T>);
        out.push(<T key="r3" x={2} y={200} a="start" c={ink.neutral}>3. the astrocyte scar</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice what differs between the two drawings: the same kind of cut axon advances in one and stalls in the other. The three numbered reasons are the review’s [source: Kvistad and colleagues 2024]; the drawings are schematic and show no outcome.</p>
  </Figure>;
}

/* ------------------------------------------------- 7. the latency reading */

/** A shock 20 mm above the injury, the regrown stretch d at the speed share ψ, the response read at the muscle. */
export function LatencyFigure() {
  return <Figure id="latency">
    <Canvas label="A schematic of the latency reading, not to scale. A shock is given to the nerve 20 millimetres above the injury. From the injury to the muscle, d millimetres, a regrown fibre conducts at the share psi of normal speed v. The response of each motor unit is recorded at the muscle. A regrown unit's response comes later than a normal unit's by delta L equals d over v times one over psi minus one: at 30 millimetres, 40 metres a second and psi 0.8, 0.19 milliseconds." max={330} height={170}>
      {E => {
        const out = [], cy = 40, x0 = 22, xm = E - 46, xi = x0 + (xm - x0) * 0.4;
        out.push(<T key="sh" x={2} y={12} a="start" c={ink.text}>shock</T>);
        [x0 - 3, x0 + 3].forEach((x, i) => out.push(<L key={`e${i}`} plain c={ink.text} sw={1.8} p={[[x, 20], [x, 34]]} />));
        out.push(<L key="n1" plain c={ink.neutral} sw={2} p={[[4, cy], [xi, cy]]} />);
        out.push(<L key="n2" plain c={ink.regrowth} sw={2.6} p={[[xi, cy], [xm, cy]]} />);
        for (let x = xi + 5; x < xm - 2; x += 6) out.push(<L key={`nd${x}`} plain c={ink.regrowth} sw={1.2} p={[[x, cy - 3], [x, cy + 3]]} />);
        out.push(<L key="cut" plain c={ink.warn} sw={1.6} p={zigzag(xi, cy - 9, cy + 9, 2.5, 4)} />);
        out.push(<L key="mus" plain c={ink.line} sw={1.4} p={box(xm, 26, E - 4 - xm, 28)} />);
        out.push(<L key="rec" plain c={ink.text} sw={1.8} p={[[E - 25, 14], [E - 25, 26]]} />);
        out.push(<T key="rect" x={E - 32} y={12} a="end" c={ink.text}>record</T>);
        const by = 62;
        [[x0, xi, '20 mm'], [xi, xm, 'd, at ψ·v']].forEach(([a, b, t], i) => {
          out.push(<L key={`br${i}`} plain c={ink.muted} sw={1.2} p={[[a, by - 4], [a, by], [b, by], [b, by - 4]]} />);
          out.push(<Tc key={`brt${i}`} x={(a + b) / 2} y={by + 13} c={i ? ink.regrowth : ink.muted} lo={2} hi={E - 2}>{t}</Tc>);
        });
        const tx = 70, t1 = tx + (E - tx - 10) * 0.35, dt = 22;
        const spike = (key, y, at, c) => out.push(<L key={key} plain c={c} sw={1.6} p={[[tx, y], [at - 3, y], [at, y - 9], [at + 3, y + 4], [at + 6, y], [E - 6, y]]} />);
        out.push(<T key="nl" x={2} y={98} a="start" c={ink.neutral}>normal</T>);
        spike('s1', 96, t1, ink.neutral);
        out.push(<T key="rl" x={2} y={120} a="start" c={ink.regrowth}>regrown</T>);
        spike('s2', 118, t1 + dt, ink.regrowth);
        out.push(<L key="dtl" plain c={ink.muted} sw={1} dash="2 2" p={[[t1, 100], [t1, 124]]} />);
        out.push(<Tc key="dtt" x={t1 + dt / 2} y={138} c={ink.text} lo={2} hi={E - 2}>ΔL</Tc>);
        out.push(<L key="dtb" plain c={ink.muted} sw={1.2} p={[[t1, 128], [t1 + dt, 128]]} />);
        out.push(<T key="f1" x={2} y={152} a="start" c={ink.text}>ΔL = d/v × (1/ψ − 1)</T>);
        out.push(<T key="f2" x={2} y={165} a="start" c={ink.muted}>30 mm, 40 m/s, ψ 0.8: 0.19 ms</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice that only the amber stretch is slower, so only it adds to the latency: the 20 mm above the injury cost both units the same. The worked case is the page’s arithmetic [ours]; the gap between the two traces is drawn larger than it would be.</p>
  </Figure>;
}

/* ------------------------------------------------- 8. count against size under take-over */

/** Six motor units of four fibres, then three survivors that adopted the orphans: the same fibres, half the count. */
export function CountFigure() {
  const fibres = 24, panel = (out, k, y0, E, title, owners, cut) => {
    const fx = i => 10 + (E - 20) * (i + 0.5) / fibres, ox = u => 10 + (E - 20) * (u + 0.5) / 6;
    out.push(<T key={`${k}h`} x={2} y={y0 + 10} a="start" c={ink.text} b>{title}</T>);
    for (let u = 0; u < 6; u += 1) {
      const alive = !cut.includes(u), c = cut.length ? (alive ? ink.takeover : ink.axis) : ink.neutral;
      if (!alive) { out.push(<L key={`${k}x${u}`} plain c={c} sw={1.2} dash="3 3" p={[[ox(u), y0 + 18], [ox(u), y0 + 28]]} />); continue; }
      owners.forEach((o, i) => { if (o === u) out.push(<L key={`${k}f${u}-${i}`} plain c={c} sw={1.1} p={[[ox(u), y0 + 18], [fx(i), y0 + 40]]} />); });
      out.push(<L key={`${k}o${u}`} plain close c={c} fill={c} sw={1} p={ring(ox(u), y0 + 18, 2.6, 16)} />);
    }
    for (let i = 0; i < fibres; i += 1) out.push(<L key={`${k}t${i}`} plain c={ink.neutral} sw={1.6} p={[[fx(i), y0 + 40], [fx(i), y0 + 52]]} />);
  };
  const before = Array.from({ length: 24 }, (_, i) => Math.floor(i / 4));
  const after = before.map(u => [0, 0, 2, 2, 4, 4][u]);
  return <Figure id="count">
    <Canvas label="Two drawings of one muscle of 24 fibres. Before the injury: six motor units, each an axon driving four fibres. After take-over: three of the axons were cut and did not come back; each of the three survivors has sprouted and adopted the four orphaned fibres next to it, so it drives eight. All 24 fibres are driven both times, so the muscle's whole response is unchanged, while the count of motor units has halved." max={330} height={156}>
      {E => {
        const out = [];
        panel(out, 'b', 0, E, 'before: 6 units of 4 fibres', before, []);
        panel(out, 'a', 64, E, 'after take-over: 3 units of 8', after, [1, 3, 5]);
        out.push(<T key="r1" x={2} y={136} a="start" c={ink.neutral}>fibres driven: 24, then 24</T>);
        out.push(<T key="r2" x={2} y={150} a="start" c={ink.takeover}>motor units: 6, then 3</T>);
        return out;
      }}
    </Canvas>
    <p className="nrep-caption-note">Notice that the amplitude, which counts driven fibres, cannot see the change, while the motor-unit count halves. A drawing with numbers chosen for it; the toy below has 100 motor units, and take-over there grows a unit to at most 5 times its size [choice].</p>
  </Figure>;
}
