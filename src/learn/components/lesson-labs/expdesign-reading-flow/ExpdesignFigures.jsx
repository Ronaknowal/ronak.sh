import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Units } from './ExpdesignShared.jsx';
import { Rodent } from '../anatomy/Rodent.jsx';
import { RatBrainDorsal, ratStereo } from '../anatomy/RatBrainDorsal.jsx';
import { ProbeShank, probePoint } from '../anatomy/Probes.jsx';
import { CortexSlab, cortexPoint } from '../anatomy/CortexSlab.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { CultureDish } from '../anatomy/CultureDish.jsx';
import { line, tone } from '../anatomy/palette.js';
import { results } from '../../../data/expdesign-results.js';

/* Drawings of the lesson Neuroscience Experimental Design, Pseudoreplication and Statistical Power.
 * Colour = arm, on every drawing of the page: blue for coated, amber for bare.
 * Neutral grey for the animal's own level and for everything that is not an arm. */

export const arm = { coated: ink.adapted, bare: ink.shared };
export const p3 = v => (Math.abs(v) < 0.0005 ? '0' : v.toFixed(3).replace(/^0\./, '.').replace(/^-0\./, '−.'));

/* ------------------------------------------------------------ 1. the tree */

export function TreeFigure() {
  return <Figure id="tree">
    <Canvas label="A study drawn as a tree, read from left to right: two arms, coated and bare; three rats under each arm, each drawn from the side; three neurons under each rat. The coating is assigned at the rat; amplitudes are measured on the cells." max={300} height={186}>
      {E => {
        const out = [], ratX = 108, ratK = 0.3, cellX = 146, step = Math.min(24, (E - cellX - 8) / 2.4);
        const rowY = i => 48 + i * 21 + (i >= 3 ? 8 : 0);
        out.push(<T key="ha" x={2} y={10} a="start" c={ink.muted}>arm</T>);
        out.push(<T key="hr" x={50} y={10} a="start" c={ink.text}>rat:</T>);
        out.push(<T key="hr2" x={50} y={22} a="start" c={ink.text} b>assigned here</T>);
        out.push(<T key="hc" x={cellX - 4} y={10} a="start" c={ink.text}>cell:</T>);
        out.push(<T key="hc2" x={cellX - 4} y={22} a="start" c={ink.text} b>measured here</T>);
        [0, 1].forEach(g => {
          const c = g === 0 ? arm.coated : arm.bare, ys = [0, 1, 2].map(k => rowY(3 * g + k) - 4), mid = ys[1];
          out.push(<T key={`g${g}`} x={2} y={mid + 3.5} a="start" c={c} b>{g === 0 ? 'coated' : 'bare'}</T>);
          ys.forEach((y, k) => out.push(<L key={`ga${g}${k}`} plain c={ink.axis} sw={1.1} p={[[42, mid], [52, y]]} />));
        });
        for (let i = 0; i < 6; i += 1) {
          const y = rowY(i), c = i < 3 ? arm.coated : arm.bare;
          out.push(<Units key={`r${i}`}><Rodent at={{ x: ratX, y, scale: ratK, flip: true }} species="rat" stroke={c} /></Units>);
          [-6, 0, 6].forEach((dy, k) => {
            const x = cellX + 4 + k * step, cy = y - 4 + dy;
            out.push(<L key={`l${i}${k}`} plain c={ink.axis} sw={0.9} p={[[ratX + 2, y - 4], [x - 2.5, cy]]} />);
            out.push(<Units key={`c${i}${k}`}><Pyramidal at={{ x, y: cy, scale: 0.16 }} apical={26} length={6} collaterals={false} stroke={c} somaFill={c} /></Units>);
          });
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ 2. the ceiling */

const ceilingColours = [ink.line, ink.muted, ink.neutral, ink.text];   // greys: blue and amber are kept for the arms

export function CeilingFigure() {
  const rows = results.ceiling;
  const xs = [2, 1000], ys = [0, 0.7];
  return <Figure id="ceiling">
    <Canvas label="Power of the animal-means test against cells per animal, for 3, 6, 10 and 20 animals per arm. Each curve flattens under a dashed line, its ceiling, which no number of cells passes." max={320} height={150}>
      {E => {
        const x0 = 30, x1 = E - 70, y0 = 128, y1 = 8;
        const X = n => x0 + (x1 - x0) * (Math.log10(n) - Math.log10(xs[0])) / (Math.log10(xs[1]) - Math.log10(xs[0]));
        const Y = p => y0 - (y0 - y1) * (p - ys[0]) / (ys[1] - ys[0]);
        return <g>
          <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
          {[0, 0.2, 0.4, 0.6].map(p => <g key={p}><L plain c={ink.axis} sw={1} p={[[x0 - 3, Y(p)], [x0, Y(p)]]} /><T x={x0 - 5} y={Y(p) + 3.5} a="end" c={ink.muted}>{p === 0 ? '0' : String(p).replace('0.', '.')}</T></g>)}
          {[2, 10, 100, 1000].map(n => <g key={n}><L plain c={ink.axis} sw={1} p={[[X(n), y0], [X(n), y0 + 3]]} /><T x={X(n)} y={y0 + 14} c={ink.muted}>{n.toLocaleString('en-US')}</T></g>)}
          {rows.map((r, i) => <g key={r.nA}>
            <L plain c={ceilingColours[i]} sw={1.3} dash="4 3" p={[[x0, Y(r.limit)], [x1, Y(r.limit)]]} />
            <L plain c={ceilingColours[i]} sw={2.2} p={r.cells.map(c => [X(c.nC), Y(c.power)])} />
            <T x={x1 + 4} y={Y(r.limit) + 3.5} a="start" c={ceilingColours[i]}>{`${r.nA} per arm`}</T>
          </g>)}
        </g>;
      }}
    </Canvas>
    <p className="xdes-caption-note">Across: cells per animal (logarithmic). Up: power to detect a coating that adds 15 µV, animal SD 20 µV, cell SD 40 µV (all chosen by us); exact, from the noncentral t. Dashed: the ceiling with unlimited cells.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 3. two shanks in one rat */

export function ShanksFigure() {
  return <Figure id="shanks">
    <Canvas label="One rat with a probe of two shanks: one coated, one bare. Left, the rat's brain seen from above, with the probe's place in the cortex marked; right, that cortex cut across and enlarged, with the probe's two shanks in it, one coated and one bare, and cells near each shank. The rat's own level is shared by both, so it cancels in the difference coated minus bare." max={300} height={176}>
      {E => {
        const out = [], brain = { x: 30, y: 44, scale: 0.72 }, hole = ratStereo(-2.4, 2.6, brain);
        // the brain from above, with the craniotomy and the two insertion points
        out.push(<Units key="br"><RatBrainDorsal at={brain} /></Units>);
        out.push(<C key="cr" x={hole[0]} y={hole[1]} r={4.6} c={ink.neutral} fill="none" sw={1.2} />);
        out.push(<C key="ic" x={hole[0] - 1.4} y={hole[1]} r={1.2} c={arm.coated} fill={arm.coated} sw={0.8} />);
        out.push(<C key="ib" x={hole[0] + 1.4} y={hole[1]} r={1.2} c={arm.bare} fill={arm.bare} sw={0.8} />);
        out.push(<T key="onerat" x={30} y={124} c={ink.muted}>one rat</T>);
        // the cortex under the hole, cut across and enlarged
        const sx = 74, sy = 40, Ws = E - sx - 6, depth = 74;
        out.push(<L key="z1" plain c={ink.axis} sw={1} dash="2 3" p={[[hole[0] + 3, hole[1] - 3.4], [sx, sy]]} />);
        out.push(<L key="z2" plain c={ink.axis} sw={1} dash="2 3" p={[[hole[0] + 3, hole[1] + 3.4], [sx, sy + depth + 8]]} />);
        out.push(<Units key="slab"><CortexSlab at={{ x: sx, y: sy }} width={Ws} depth={depth} white={8} texture={0.6} /></Units>);
        const k = 0.5, xa = sx + Ws * 0.32, xb = sx + Ws * 0.72, tip = sy + 58, len = (tip - 22) / k, spacing = (xb - xa) / k;
        const probe = { x: xa, y: tip, scale: k };
        // cells near each shank, in the colour of their shank
        [[xa, arm.coated], [xb, arm.bare]].forEach(([x, c], i) => {
          [[-11, 18], [9, 26], [-9, 40], [12, 48]].forEach(([dx, dy], j) => out.push(<Units key={`c${i}${j}`}><Pyramidal at={{ x: x + dx, y: sy + dy, scale: 0.26 }} apical={34} length={16} collaterals={false} stroke={c} somaFill={c} /></Units>));
          out.push(<T key={`n${i}`} x={x} y={sy + depth + 24} c={c} b>{i ? 'bare' : 'coated'}</T>);
        });
        out.push(<Units key="pr"><g>
          <ProbeShank at={probe} length={len} shanks={2} spacing={spacing} layout="np1" sites={20} />
          <ProbeShank at={probe} length={len} base={false} layout="np1" sites={20} stroke={arm.coated} />
          <ProbeShank at={{ ...probe, x: xb }} length={len} base={false} layout="np1" sites={20} stroke={arm.bare} />
        </g></Units>);
        const base = probePoint('base', probe, { length: len, shanks: 2, spacing });
        out.push(<T key="pl" x={base[0] + spacing * k / 2 + 18} y={base[1] + 4} a="start" c={ink.muted}>probe</T>);
        out.push(<T key="tested" x={sx + Ws / 2} y={sy + depth + 42} c={ink.text}>tested: coated minus bare</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">The brain seen from above is one rat; beside it, its cortex under the probe, cut across and enlarged. The rat's own level (implant depth, tissue, surgery) reaches both shanks alike and drops out of the difference; what is left is the coating, the cells, and any wobble between the two shanks. Not to scale: the shanks are drawn farther apart and the cells larger than they are.</p>
  </Figure>;
}

export { Key };

/* ------------------------------------------------------------ shared drawing parts (paths, so labels can sit beside them) */

const oval = (x, y, rx, ry, n = 40) => Array.from({ length: n + 1 }, (_, k) => [x + rx * Math.cos(2 * Math.PI * k / n), y + ry * Math.sin(2 * Math.PI * k / n)]);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
/** A rodent cage seen from the side: a clear tub with bedding, a wire lid, and a water bottle
 *  hanging through the lid with its spout inside; x0..x1 wide, the lid at `top`, the floor at `floor`. */
function Cage({ x0, x1, top, floor, bottle }) {
  const bars = [];
  for (let x = x0 + 4; x < x1 - 2; x += 4) bars.push(`M${x} ${top - 5}V${top}`);
  const bx = x1 - 16;
  return <Units><g>
    <path d={`M${x0} ${top}L${x0 + 2} ${floor}L${x1 - 2} ${floor}L${x1} ${top}`} fill={tone.fluid} fillOpacity={0.5} stroke={tone.outline} {...line(1)} />
    <path d={`M${x0 + 1.4} ${floor - 3}Q${(x0 + x1) / 2} ${floor - 4.6} ${x1 - 1.4} ${floor - 3}L${x1 - 2} ${floor}L${x0 + 2} ${floor}Z`} fill={tone.bone} stroke="none" />
    <path d={`M${x0 - 1} ${top}H${x1 + 1}M${x0 - 1} ${top - 5}H${bx - 6}M${bx + 8} ${top - 5}H${x1 + 1}${bars.filter((_, i) => Math.abs(x0 + 4 + 4 * i - bx - 1) > 7).join('')}`} fill="none" stroke={tone.outline} {...line(0.8)} />
    <path d={`M${bx - 5} ${top - 6}L${bx - 5} ${top - 19}Q${bx - 5} ${top - 22} ${bx - 2} ${top - 22}L${bx + 4} ${top - 22}Q${bx + 7} ${top - 22} ${bx + 7} ${top - 19}L${bx + 7} ${top - 6}Z`} fill={bottle} fillOpacity={0.25} stroke={bottle} {...line(1.1)} />
    <path d={`M${bx - 4.2} ${top - 13}H${bx + 6.2}`} fill="none" stroke={bottle} strokeOpacity={0.6} {...line(0.7)} />
    <path d={`M${bx - 1.2} ${top - 6}V${top - 2}L${bx - 6} ${top + 7}`} fill="none" stroke={tone.pale} {...line(1.2)} />
  </g></Units>;
}

/* ------------------------------------------------------------ 4. the unit catalogue drawn */

const UNITS = [
  ['diet in the bottle', 'cage', 'rats, cells'],
  ['one probe per rat', 'rat', 'cells'],
  ['two shanks per rat', 'shank', 'cells', 'block: the rat'],
  ['a drug per slice', 'slice', 'cells', 'block: the rat'],
  ['a treated mother', 'litter', 'pups'],
  ['a coin per trial', 'trial', 'spikes'],
];

/** Six small designs, each with where the coin fell and where the readings come from. */
export function UnitsFigure() {
  const rowH = 58;
  return <Figure id="units">
    <Canvas label="Six small designs, each with where the treatment was assigned and where the readings come from. A water bottle on a cage of four rats, drawn from the side: the diet is assigned to the cage, readings come from the rats and their cells. A rat with one probe, its connector on the head: assigned to the rat, readings from cells. A rat with two shanks, its brain drawn from above with the probe of two shanks beside it, one coated and one bare: assigned to the shank, readings from cells, and the rat is a block. Two dishes, each holding a living slice of one rat's brain, one washed with the drug and one with the control: assigned to the slice, readings from cells, and the rat is a block. A mother rat with her pups: the treatment is given to the mother, so the litter is the unit, and readings come from the pups. A row of trials, each with or without a stimulus by a coin: assigned to the trial, readings from spikes in the trial." max={300} height={UNITS.length * rowH + 6}>
      {E => {
        const out = [], tx = 100;
        UNITS.forEach(([name, unit, read, block], i) => {
          const y0 = 4 + i * rowH, cy = y0 + 28;
          if (i === 0) {
            out.push(<Cage key="cage" x0={8} x1={90} top={y0 + 18} floor={y0 + 52} bottle={arm.coated} />);
            [[{ x: 14, y: y0 + 41, scale: 0.15 }], [{ x: 84, y: y0 + 41, scale: 0.15, flip: true }], [{ x: 30, y: y0 + 50, scale: 0.17 }], [{ x: 78, y: y0 + 50, scale: 0.17, flip: true }]].forEach(([at], k) => out.push(<Units key={`r${k}`}><Rodent at={at} species="rat" stroke={arm.coated} /></Units>));
          } else if (i === 1) {
            out.push(<Units key="rat1"><Rodent at={{ x: 82, y: y0 + 50, scale: 0.4, flip: true }} species="rat" headcap cable highlight={arm.coated} highlightPart="headcap" /></Units>);
          } else if (i === 2) {
            const brain = { x: 22, y: y0 + 16, scale: 0.36 }, hole = ratStereo(-2.4, 2.6, brain);
            out.push(<Units key="head"><RatBrainDorsal at={brain} /></Units>);
            out.push(<C key="hc" x={hole[0] - 0.9} y={hole[1]} r={1.1} c={arm.coated} fill={arm.coated} sw={0.6} />);
            out.push(<C key="hb" x={hole[0] + 0.9} y={hole[1]} r={1.1} c={arm.bare} fill={arm.bare} sw={0.6} />);
            out.push(<T key="onerat" x={22} y={y0 + 56} c={ink.muted}>one rat</T>);
            const pk = 0.34, p0 = { x: 54, y: y0 + 46, scale: pk }, sp = 22 / pk, ln = 30 / pk;
            out.push(<L key="pz" plain c={ink.axis} sw={1} dash="2 3" p={[[hole[0] + 2, hole[1]], [48, y0 + 22]]} />);
            out.push(<Units key="pr"><g>
              <ProbeShank at={p0} length={ln} shanks={2} spacing={sp} sites={16} />
              <ProbeShank at={p0} length={ln} base={false} sites={16} stroke={arm.coated} />
              <ProbeShank at={{ ...p0, x: 54 + 22 }} length={ln} base={false} sites={16} stroke={arm.bare} />
            </g></Units>);
          } else if (i === 3) {
            [[24, arm.coated], [70, null]].forEach(([x, c], k) => out.push(<Units key={`dish${k}`}><CultureDish at={{ x, y: y0 + 40 }} r={21} sliceColour={c ?? undefined} glass={c ?? tone.outline} /></Units>));
            out.push(<T key="dl" x={24} y={y0 + 56} c={arm.coated}>drug</T>);
            out.push(<T key="cl" x={70} y={y0 + 56} c={ink.muted}>control</T>);
          } else if (i === 4) {
            out.push(<Units key="mother"><Rodent at={{ x: 72, y: y0 + 42, scale: 0.36, flip: true }} species="rat" stroke={arm.coated} /></Units>);
            [20, 44, 68].forEach((x, k) => out.push(<Units key={`pup${k}`}><Rodent at={{ x, y: y0 + 54, scale: 0.12 }} species="rat" /></Units>));
          } else {
            const coin = [1, 0, 0, 1, 1, 0, 1];
            coin.forEach((on, k) => out.push(<L key={`t${k}`} plain close c={on ? arm.coated : arm.bare} fill={on ? arm.coated : ink.fill} o={on ? 0.8 : 1} sw={1.4} p={box(6 + 12 * k, cy - 4, 9, 12)} />));
            out.push(<L key="time" c={ink.axis} sw={1} p={[[6, cy + 16], [90, cy + 16]]} />);
          }
          out.push(<T key={`n${i}`} x={tx} y={y0 + 14} a="start" c={ink.text} b>{name}</T>);
          out.push(<T key={`a${i}`} x={tx} y={y0 + 28} a="start" c={ink.neutral}>{`assigned: ${unit}`}</T>);
          out.push(<T key={`m${i}`} x={tx} y={y0 + 41} a="start" c={ink.muted}>{`measured: ${read}`}</T>);
          if (block) out.push(<T key={`b${i}`} x={tx} y={y0 + 54} a="start" c={ink.muted}>{block}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that the drawing changes from row to row while the question stays the same: where did the coin fall? Blue marks what was given the treatment, as on every drawing of this page: the bottle and the rats that drink from it, the connector of the one probe, the coated shank; in the third row the rat is its brain seen from above, with the two shanks' places marked and the probe drawn beside it; the slice washed with the drug; the treated mother, whose pups (grey) are measured. In the trial row, filled boxes are trials with the stimulus. Schematic, not to scale.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 5. cells of one rat move together */

const RAT_AVG = { bare: [110, 73.2, 111.5], coated: [121.6, 56.8, 72.5] };   // the rat averages printed by study.py on this page

/** Six rats' cells around their rat levels, then the same cells pooled as the cell-level test sees them. */
export function RatsFigure() {
  const jit = [-24, 14, -8, 26, 3, -17, 9, 20, -3, -12];
  const rats = [...RAT_AVG.coated.map(v => ['coated', v]), ...RAT_AVG.bare.map(v => ['bare', v])];
  const mean = a => RAT_AVG[a].reduce((s, v) => s + v, 0) / 3;
  return <Figure id="rats">
    <Canvas label={`Top: six simulated rats, three coated and three bare. Each rat's cells scatter around that rat's own level: coated rats at ${RAT_AVG.coated.join(', ')} microvolts, bare rats at ${RAT_AVG.bare.join(', ')}. One coated rat sits far below the rest, and all its cells sit low with it. Bottom: the same cells pooled into two piles, as the cell-level test treats them, as if every cell came from its own rat.`} max={300} height={226}>
      {E => {
        const out = [], left = 30, right = E - 6, lo = 20, hi = 160;
        const yA = v => 28 + 84 * (hi - v) / (hi - lo), yB = v => 152 + 52 * (hi - v) / (hi - lo);
        out.push(<T key="h1" x={2} y={11} a="start" c={ink.text} b>six rats, cells by rat</T>);
        [40, 100, 160].forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.6} dash="2 3" p={[[left, yA(v)], [right, yA(v)]]} />); out.push(<T key={`gv${v}`} x={left - 4} y={yA(v) + 3.5} a="end" c={ink.muted}>{String(v)}</T>); });
        rats.forEach(([a, v], i) => {
          const x = left + 10 + (right - left - 20) * (i + 0.5) / 6, c = arm[a];
          out.push(<L key={`lv${i}`} plain c={ink.neutral} sw={2} p={[[x - 9, yA(v)], [x + 9, yA(v)]]} />);
          jit.forEach((d, k) => out.push(<C key={`c${i}${k}`} x={x + ((k % 5) - 2) * 3} y={yA(v + d)} r={1.7} c={c} fill={c} sw={0.6} />));
        });
        out.push(<T key="ax" x={2} y={124} a="start" c={ink.muted}>µV; bar = the rat’s average</T>);
        out.push(<T key="h2" x={2} y={140} a="start" c={ink.text} b>pooled: every cell its own rat</T>);
        ['coated', 'bare'].forEach((a, g) => {
          const x0 = left + (right - left) * (g === 0 ? 0.25 : 0.75);
          RAT_AVG[a].forEach((v, i) => jit.forEach((d, k) => out.push(<C key={`p${a}${i}${k}`} x={x0 + (((k * 7 + i * 3) % 15) - 7) * 3} y={yB(v + d)} r={1.7} c={arm[a]} fill={arm[a]} sw={0.6} />)));
          out.push(<L key={`m${a}`} plain c={ink.text} sw={1.6} p={[[x0 - 26, yB(mean(a))], [x0 + 26, yB(mean(a))]]} />);
          out.push(<T key={`l${a}`} x={x0} y={216} c={arm[a]}>{a}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice the coated rat at 56.8 µV: its cells all sit low together, so pooled they look like many independent low readings. Rat averages are those of the simulated study printed in this section [ours]; ten cells per rat are drawn around them, and their scatter is a drawing.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 6. the hierarchical bootstrap */

/** One bootstrap draw: rats resampled with replacement within an arm, then cells within each chosen rat. */
export function BootstrapFigure() {
  const pick = [1, 1, 2], cells = [[0, 2, 2, 3], [1, 1, 3, 0], [3, 0, 1, 3]];
  return <Figure id="bootstrap">
    <Canvas label="One draw of the hierarchical bootstrap, for one arm of three rats with four cells each. Step 1: three rats are drawn with replacement; here rat 2, rat 2 again and rat 3, so rat 1 is left out. Step 2: within each drawn rat, four cells are drawn with replacement, so some cells appear twice. The arm average of this draw is computed, the same is done in the other arm, and the difference is kept. Repeated many times, the kept differences give the bootstrap's spread." max={300} height={184}>
      {E => {
        const out = [], cx = i => 20 + (E - 40) * (i + 0.5) / 3, c = arm.coated;
        const ratBox = (key, x, y, label, ids, faded) => {
          out.push(<L key={key} plain c={faded ? ink.axis : ink.neutral} sw={1.4} dash={faded ? '3 3' : undefined} p={box(x - 26, y, 52, 22)} />);
          ids.forEach((id, k) => out.push(<C key={`${key}c${k}`} x={x - 18 + 12 * k} y={y + 11} r={3.4} c={faded ? ink.axis : c} fill={faded ? ink.fill : c} sw={1} />));
          ids.forEach((id, k) => out.push(<T key={`${key}t${k}`} x={x - 18 + 12 * k} y={y + 33} c={ink.muted}>{String(id + 1)}</T>));
          out.push(<T key={`${key}n`} x={x} y={y - 4} c={faded ? ink.muted : ink.text}>{label}</T>);
        };
        out.push(<T key="h0" x={2} y={10} a="start" c={ink.text} b>the arm as recorded</T>);
        [0, 1, 2].forEach(i => ratBox(`o${i}`, cx(i), 26, `rat ${i + 1}`, [0, 1, 2, 3], !pick.includes(i)));
        pick.forEach((r, i) => {
          out.push(<L key={`a${i}`} c={ink.line} sw={1.2} head={4} p={[[cx(r), 66], [cx(i), 84]]} />);
          ratBox(`d${i}`, cx(i), 100, `rat ${r + 1}`, cells[i], false);
        });
        out.push(<T key="h1" x={2} y={150} a="start" c={ink.text} b>drawn: rats first, then cells</T>);
        out.push(<T key="f1" x={2} y={164} a="start" c={ink.neutral}>→ arm average of this draw</T>);
        out.push(<T key="f2" x={2} y={178} a="start" c={ink.muted}>repeat, both arms, many times</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that the rats are drawn before the cells: a draw can leave out a whole rat (rat 1 here) or repeat one (rat 2), which is how the bootstrap lets the rats’ own spread into its answer. The numbers under the cells say which cell of the recorded rat was drawn; a schematic of the procedure Saravanan and colleagues describe [source: <a href="#ref-saravanan">Saravanan et al. 2020</a>].</p>
  </Figure>;
}

/* ------------------------------------------------------------ 7. the counting trap in space */

/** An electrode with cells at distances: a lower floor admits far, small cells and pulls the mean down. */
export function TrapSpaceFigure({ refMean, nowMean }) {
  const cells = [[18, -10], [-22, 8], [10, 24], [-30, -26], [40, 6], [-8, -42], [34, -34], [-46, 18], [52, 30], [-56, -14], [22, 54], [-36, 46], [60, -40], [-62, 44]];
  const r12 = 36, r9 = 58;
  return <Figure id="trap-space">
    <Canvas label={`A schematic electrode tip, a fine insulated wire with a bare point, with neurons around it; nearer cells give larger spikes. With the noise floor at 12 microvolts only cells inside the inner ring clear the threshold. Lowering the floor to 9 microvolts moves the threshold out to the outer ring, so farther, smaller cells are counted too, and the mean amplitude of counted cells falls from ${refMean} to ${nowMean} microvolts, though no cell changed.`} max={260} height={196}>
      {E => {
        const out = [], cx = E / 2, cy = 82;
        out.push(<L key="r9" plain c={arm.coated} sw={1.4} dash="4 3" p={oval(cx, cy, r9, r9, 72)} />);
        out.push(<L key="r12" plain c={ink.neutral} sw={1.4} p={oval(cx, cy, r12, r12, 72)} />);
        cells.forEach(([dx, dy], i) => {
          const d = Math.hypot(dx, dy), s = Math.max(1.5, 5 - d / 16), inner = d <= r12, mid = d > r12 && d <= r9;
          const c = inner ? ink.neutral : mid ? arm.coated : ink.axis;
          out.push(<Units key={`c${i}`}><Pyramidal at={{ x: cx + dx, y: cy + dy, scale: 0.11 + s * 0.045 }} apical={36} length={18} collaterals={false} stroke={c} somaFill={inner || mid ? c : undefined} /></Units>);
        });
        out.push(<Units key="tip"><Microwire at={{ x: cx, y: cy }} length={cy - 2} bare={9} width={3.6} /></Units>);
        out.push(<T key="l1" x={2} y={160} a="start" c={ink.neutral}>{`floor 12 µV: inner ring, mean ${refMean} µV`}</T>);
        out.push(<T key="l2" x={2} y={174} a="start" c={arm.coated}>{`floor 9 µV: outer ring, mean ${nowMean} µV`}</T>);
        out.push(<T key="l3" x={2} y={188} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that every cell stays where it was: only the ring of cells that clear the threshold grows, and what it adds are far cells with small spikes (drawn smaller). The two means are the exact values of the lab below [ours, lognormal amplitudes with median 60 µV, our choice]; the positions are a drawing.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 8. the plan, dated before the data */

const PLAN = [
  ['plan written and dated', 'unit, outcome, threshold, n, test'],
  ['a coin assigns each rat or shank', null],
  ['implant', null],
  ['record, blind to the arm', null],
  ['count at the written threshold', null],
  ['run the planned test', null],
];

/** The order of a pre-registered study, with the line after which data exist and the split of what may be claimed. */
export function PlanFigure() {
  const step = 24;
  return <Figure id="plan">
    <Canvas label="A study's timeline from top to bottom. First the plan is written and dated, naming the unit, the outcome, the threshold in microvolts, the number of animals and the test. Then a coin assigns each rat or shank, the implant is made, the recording is made blind to the arm, cells are counted at the written threshold and the planned test is run. Data exist only from the recording on. At the end the results split in two: what the plan named is confirmatory; anything found afterwards is exploratory, a question for the next study." max={300} height={PLAN.length * step + 96}>
      {E => {
        const out = [], x0 = 10, tx = 22, y = i => 14 + i * step + (i > 0 ? 12 : 0) + (i > 2 ? 12 : 0);
        const yEnd = y(PLAN.length - 1);
        out.push(<L key="spine" plain c={ink.axis} sw={1.4} p={[[x0, y(0) - 4], [x0, yEnd + 20]]} />);
        PLAN.forEach(([name, note], i) => {
          out.push(<C key={`d${i}`} x={x0} y={y(i) - 4} r={3.4} c={i === 0 ? ink.shared : ink.neutral} fill={i === 0 ? ink.shared : ink.fill} sw={1.4} />);
          out.push(<T key={`t${i}`} x={tx} y={y(i)} a="start" c={i === 0 ? ink.shared : ink.text} b={i === 0}>{name}</T>);
          if (note) out.push(<T key={`n${i}`} x={tx} y={y(i) + 13} a="start" c={ink.muted}>{note}</T>);
        });
        const dataY = (y(2) + y(3)) / 2 - 2;
        out.push(<L key="data" plain c={ink.warn} sw={1.2} dash="4 3" p={[[2, dataY], [E - 2, dataY]]} />);
        out.push(<T key="datat" x={E - 2} y={dataY - 4} a="end" c={ink.warn}>data exist below</T>);
        const fy = yEnd + 24, lx = E * 0.25, rx = E * 0.75;
        out.push(<L key="f1" c={ink.line} sw={1.2} p={[[x0, fy - 4], [lx, fy + 12]]} />);
        out.push(<L key="f2" c={ink.line} sw={1.2} p={[[x0, fy - 4], [rx, fy + 12]]} />);
        out.push(<Tc key="c1" x={lx} y={fy + 26} c={ink.text} b lo={2} hi={E / 2 - 2}>confirmatory</Tc>);
        out.push(<Tc key="c2" x={lx} y={fy + 39} c={ink.neutral} lo={2} hi={E / 2 - 2}>named in the plan</Tc>);
        out.push(<Tc key="e1" x={rx} y={fy + 26} c={ink.text} b lo={E / 2 + 2} hi={E - 2}>exploratory</Tc>);
        out.push(<Tc key="e2" x={rx} y={fy + 39} c={ink.neutral} lo={E / 2 + 2} hi={E - 2}>found later</Tc>);
        out.push(<Tc key="e3" x={rx} y={fy + 52} c={ink.muted} lo={E / 2 + 2} hi={E - 2}>for the next study</Tc>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice the order: every decision that could bend the result sits above the salmon line, before any data exist, and the threshold used for counting is the one written at the top.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 9. power as two curves and a line */

/** The animal-means t under no effect and under the coating, with the critical lines; the drawn effect curve is a shifted t. */
export function PowerFigure({ power }) {
  const nA = 3, nC = 20, dc = 15, sA = 20, sC = 40, df = 2 * nA - 2, tcrit = 2.776;   // section 4's choices; t(0.975, 4)
  const delta = dc / Math.sqrt(2 * (sA ** 2 + sC ** 2 / nC) / nA);
  const f = t => (1 + t * t / df) ** (-(df + 1) / 2);
  return <Figure id="power">
    <Canvas label={`Two curves of the animal-means t statistic for 3 rats per arm and 20 cells per rat. The grey curve is what t does when the coating does nothing, centred at 0; the blue curve is what it does with a 15 microvolt coating, centred near ${delta.toFixed(2)}. Dashed lines at plus and minus ${tcrit} mark the usual 5% line on 4 degrees of freedom. The small grey tails past the lines are the 5% of false positives; the blue area past the right line is the power, ${power}.`} max={320} height={150}>
      {E => {
        const out = [], left = 6, right = E - 6, lo = -4.5, hi = 6, base = 96, x = t => left + (right - left) * (t - lo) / (hi - lo), y = v => base - 70 * v;
        const pts = (sh, a = lo, b = hi) => Array.from({ length: 121 }, (_, k) => { const t = a + (b - a) * k / 120; return [x(t), y(f(t - sh))]; });
        const area = (sh, a, b, c, key) => out.push(<L key={key} plain close c="none" fill={c} o={0.35} sw={0} p={[[x(a), base], ...pts(sh, a, b), [x(b), base]]} />);
        area(delta, tcrit, hi, arm.coated, 'pw');
        area(0, tcrit, hi, ink.neutral, 'a1'); area(0, lo, -tcrit, ink.neutral, 'a2');
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, base], [right, base]]} />);
        out.push(<L key="c0" plain c={ink.neutral} sw={1.8} p={pts(0)} />);
        out.push(<L key="c1" plain c={arm.coated} sw={1.8} p={pts(delta)} />);
        [-tcrit, tcrit].forEach((t, i) => out.push(<L key={`l${i}`} plain c={ink.warn} sw={1.3} dash="4 3" p={[[x(t), 18], [x(t), base]]} />));
        out.push(<T key="lt" x={x(tcrit) + 3} y={14} a="start" c={ink.warn}>5% line</T>);
        [0, tcrit].forEach(t => out.push(<T key={`tk${t}`} x={x(t)} y={base + 13} c={ink.muted}>{t === 0 ? '0' : '+2.78'}</T>));
        out.push(<T key="k1" x={2} y={124} a="start" c={ink.neutral}>grey: no effect; tails = 5%</T>);
        out.push(<T key="k2" x={2} y={138} a="start" c={arm.coated}>{`blue: coating; shaded = power ${power}`}</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that power is only the part of the blue curve past the line; more cells move the blue curve right only until the rats’ own spread stops it, which is the ceiling drawn next. Section 4’s choices (15 µV coating, animal SD 20, cell SD 40, 3 rats per arm, 20 cells) [choice]; the curve under the coating is drawn as a shifted t, while the power printed is the exact noncentral t value of the text [ours].</p>
  </Figure>;
}

/* ------------------------------------------------------------ 10. weights when rats give unequal numbers of cells */

/** Share of the arm average each rat gets: equal in the plain average, by precision in the mixed model. */
export function WeightsFigure() {
  const cells = [3, 12, 40, 80], sA = 20, sC = 40;
  const prec = cells.map(n => 1 / (sA ** 2 + sC ** 2 / n)), tot = prec.reduce((a, b) => a + b, 0);
  const pct = v => `${Math.round(100 * v)}%`;
  return <Figure id="weights">
    <Canvas label={`Four rats of one arm with 3, 12, 40 and 80 cells. In the plain average of rat averages each rat counts 25%. A mixed model weights each rat by how precise its average is: ${cells.map((n, i) => `${n} cells ${pct(prec[i] / tot)}`).join(', ')}, for an animal SD of 20 and a cell SD of 40 microvolts. Past a few tens of cells a rat gains little more, because its own level still varies from rat to rat.`} max={300} height={cells.length * 36 + 40}>
      {E => {
        const out = [], bx = 118, bw = E - bx - 40, x = v => bx + bw * v / 0.4;
        cells.forEach((n, i) => {
          const y0 = 6 + i * 36;
          out.push(<T key={`n${i}`} x={2} y={y0 + 14} a="start" c={ink.text}>{`rat, ${n} cells`}</T>);
          for (let k = 0; k < Math.min(n, 20); k += 1) out.push(<C key={`c${i}${k}`} x={2 + (k % 10) * 6 + 3} y={y0 + 20 + Math.floor(k / 10) * 5} r={1.4} c={ink.neutral} fill={ink.neutral} sw={0.5} />);
          out.push(<R key={`p${i}`} x={bx} y={y0 + 4} w={x(0.25) - bx} h={6} c={ink.line} fill={ink.line} o={0.8} sw={1} r={1} />);
          out.push(<T key={`pv${i}`} x={x(0.25) + 4} y={y0 + 11} a="start" c={ink.muted}>25%</T>);
          out.push(<R key={`m${i}`} x={bx} y={y0 + 18} w={x(prec[i] / tot) - bx} h={6} c={ink.text} fill={ink.text} o={0.85} sw={1} r={1} />);
          out.push(<T key={`mv${i}`} x={x(prec[i] / tot) + 4} y={y0 + 25} a="start" c={ink.text}>{pct(prec[i] / tot)}</T>);
        });
        const ky = 6 + cells.length * 36 + 8;
        out.push(<T key="k1" x={2} y={ky} a="start" c={ink.muted}>upper bar: plain average of rats</T>);
        out.push(<T key="k2" x={2} y={ky + 14} a="start" c={ink.text}>lower bar: mixed model, by precision</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice how little the rats with 40 and 80 cells differ: past a few tens of cells, a rat’s average is limited by its own level, not by its cells. Weights computed for an animal SD of 20 µV and a cell SD of 40 µV, section 4’s choices [ours]; the table below used other settings (2 to 80 cells drawn at random, ICC .05 and .2). Up to 20 cells are drawn per rat.</p>
  </Figure>;
}
