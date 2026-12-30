import { useId } from 'react';
import { Canvas, C, Figure, ink, L, R, T, Units } from './MemShared.jsx';
import { place, smooth, transform } from '../anatomy/geom.js';
import { Synapse } from '../anatomy/Synapse.jsx';
import { Hippocampus, hippocampusPath, hippocampusPoint } from '../anatomy/Hippocampus.jsx';
import { BrainLateral } from '../anatomy/BrainLateral.jsx';
import { Macaque, macaquePoint } from '../anatomy/Primates.jsx';
import { Monitor, monitorPoint } from '../anatomy/Chip.jsx';
import { Microwire, microwirePoint } from '../anatomy/Electrodes.jsx';
import { CortexSlab, cortexLayers } from '../anatomy/CortexSlab.jsx';
import { Pyramidal, pyramidalPoint, Basket } from '../anatomy/NeuronTypes.jsx';
import { HeadLateral, scalpPoints } from '../anatomy/Head.jsx';
import { ScalpElectrode } from '../anatomy/ScalpElectrode.jsx';
import { TmsCoil, tmsCoilPoint } from '../anatomy/TmsCoil.jsx';
import { WM, trial } from '../../../data/memory-models-model.js';

/* Drawings of the things themselves for the lesson Computational Models of Memory.
 * Colours: amber the held or target item, blue inhibition, lavender facilitation (p_rel), neutral the rest,
 * warn damage.  No measured data here except D6, which runs the page's own model with the noise switched off. */

const blunt = (key, x1, y1, x2, y2, c, sw = 1.8) => {
  const d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d], n = [-u[1] * 5, u[0] * 5];
  return [<L key={key} plain c={c} sw={sw} p={[[x1, y1], [x2, y2]]} />, <L key={key + 'b'} plain c={c} sw={2.6} p={[[x2 - n[0], y2 - n[1]], [x2 + n[0], y2 + n[1]]]} />];
};

/* ---------------------------------------------------------------- D1 the waiter's evening */

export function WaiterFigure() {
  return <Figure id="waiter">
    <Canvas label="The waiter with no notepad, three panels. Left: on the way to the kitchen the waiter holds table 7's order for seconds; this is working memory. Middle: from a cue, a ring in the dessert, the waiter recalls one whole evening, the engagement at table 3; this is recall of an event. Right: the waiter knows that the soup has stock in it, learned from every evening and from no single one; this is a fact, semantic memory." height={E => (E < 330 ? 330 : 150)}>
      {E => {
        const out = [], narrow = E < 330, w = narrow ? E - 8 : (E - 16) / 3, h = narrow ? 100 : 136;
        const panels = [
          ['hold: seconds', 'table 7: soup,', 'two lamb, water', 'working memory'],
          ['recall: one evening', 'cue: ring in dessert', '→ table 3, engaged', 'episodic memory'],
          ['know: every evening', '"the soup has', 'stock in it"', 'semantic memory'],
        ];
        panels.forEach(([head, a, b, kind], i) => {
          const x = narrow ? 4 : 4 + i * (w + 4), y = narrow ? 4 + i * (h + 8) : 6;
          out.push(<R key={`p${i}`} x={x} y={y} w={w} h={h} c={i === 0 ? ink.E : ink.line} r={5} />);
          out.push(<T key={`h${i}`} x={x + w / 2} y={y + 16} c={i === 0 ? ink.E : ink.text} b>{head}</T>);
          out.push(<T key={`a${i}`} x={x + w / 2} y={y + 40} c={ink.neutral}>{a}</T>);
          out.push(<T key={`b${i}`} x={x + w / 2} y={y + 54} c={ink.neutral}>{b}</T>);
          out.push(<T key={`k${i}`} x={x + w / 2} y={y + h - 10} c={ink.muted}>{kind}</T>);
          if (i === 0) {
            const yy = y + h - 24;
            out.push(<L key="walk" c={ink.E} sw={1.6} p={[[x + 12, yy], [x + w - 14, yy]]} />);
            out.push(<T key="wk" x={x + w / 2} y={yy - 5} c={ink.muted}>to the kitchen</T>);
          }
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D2 the task map */

export function TaskMapFigure() {
  const cols = [
    ['hold', 'seconds', 'one or a few items', 'cue: the item itself', 'lost to a distractor'],
    ['recall an event', 'hours to years', 'one exposure', 'cue: a fragment', 'blends with similar ones'],
    ['know a fact', 'years', 'many exposures', 'cue: a question', 'damaged by fast learning'],
  ];
  return <Figure id="task-map">
    <Canvas label="Three memory tasks with their timescale, exposures, cue and typical failure. Below them, the brain seen from the left side, frontal pole at the left, with the regions that take part tinted: prefrontal and parietal cortex for holding, the hippocampus for recalling an event, drawn dashed because it lies on the inner face of the temporal lobe, and wider cortex for knowing a fact, a large faint patch; the patches overlap, because a region takes part in several tasks." height={E => (E < 420 ? 336 : 106) + 100 + 104 * Math.min(1.6, (E - 16) / 122)}>
      {E => {
        const out = [], narrow = E < 420;
        if (narrow) {
          cols.forEach((c, i) => {
            const y = 4 + i * 108;
            out.push(<R key={`b${i}`} x={4} y={y} w={E - 8} h={100} c={i === 0 ? ink.E : ink.line} r={4} />);
            out.push(<T key={`c${i}`} x={12} y={y + 18} a="start" c={ink.text} b>{c[0]}</T>);
            out.push(<T key={`t${i}`} x={E - 12} y={y + 18} a="end" c={ink.muted}>{c[1]}</T>);
            c.slice(2).forEach((t, j) => out.push(<T key={`c${i}${j}`} x={12} y={y + 42 + 18 * j} a="start" c={j === 2 ? ink.warn : ink.neutral}>{t}</T>));
          });
        } else {
          const w = (E - 8) / 3;
          cols.forEach((c, i) => {
            const x = 4 + i * w + w / 2;
            out.push(<T key={`c${i}`} x={x} y={14} c={ink.text} b>{c[0]}</T>);
            c.slice(1).forEach((t, j) => out.push(<T key={`c${i}${j}`} x={x} y={34 + 15 * j} c={j === 3 ? ink.warn : ink.neutral}>{t}</T>));
          });
        }
        const y0 = narrow ? 336 : 106;
        out.push(<L key="sep" plain c={ink.axis} sw={1} p={[[4, y0], [E - 4, y0]]} />);
        out.push(<T key="mh" x={E / 2} y={y0 + 18} c={ink.muted}>regions that take part (schematic)</T>);
        // the brain from the left side, frontal pole at the left; regions tinted, the hippocampus dashed
        // because it lies on the inner face of the temporal lobe, out of sight in this view
        const s = Math.min(1.6, (E - 16) / 122), bt = { x: E / 2 - 60 * s, y: y0 + 48, scale: s }, B = q => place(q, bt);
        const patch = pts => smooth(pts, true);
        out.push(<Units key="brain">
          <BrainLateral at={bt} />
          <g transform={transform(bt)}>
            <path d={patch([[22, 12], [42, 6], [62, 8], [84, 6], [104, 18], [112, 36], [104, 52], [84, 60], [60, 63], [42, 60], [26, 48], [14, 32]])} fill={ink.neutral} fillOpacity={0.12} stroke={ink.neutral} strokeOpacity={0.5} strokeDasharray="2 2" strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
            <path d={patch([[6, 32], [9, 20], [18, 11], [30, 8], [38, 16], [36, 30], [28, 40], [14, 44]])} fill={ink.E} fillOpacity={0.35} stroke={ink.E} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <path d={patch([[74, 8], [88, 10], [102, 20], [104, 30], [94, 32], [80, 28], [72, 20]])} fill={ink.E} fillOpacity={0.35} stroke={ink.E} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <path d={patch([[50, 61], [60, 58.5], [71, 55.5], [80, 51], [85, 47], [84, 52], [75, 57.5], [62, 61.5], [52, 63.5]])} fill={ink.model} fillOpacity={0.3} stroke={ink.model} strokeDasharray="2 1.6" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          </g>
        </Units>);
        const top = y0 + 38, bot = bt.y + 104 * s;
        const fr = B([20, 26]), pa = B([90, 20]), hp = B([66, 59]), wc = B([62, 40]);
        out.push(<L key="frl" plain c={ink.E} sw={1} p={[fr, [fr[0], top + 4]]} />);
        out.push(<T key="pfct" x={Math.max(2, fr[0] - 6)} y={top} a="start" c={ink.E}>frontal</T>);
        out.push(<L key="pal" plain c={ink.E} sw={1} p={[pa, [pa[0], top + 4]]} />);
        out.push(<T key="pfct2" x={Math.min(E - 2, pa[0] + 6)} y={top} a="end" c={ink.E}>parietal</T>);
        const wx = Math.max(78, E / 2 - 44);
        out.push(<L key="wcl" plain c={ink.neutral} sw={1} p={[wc, [wx + 4, bot + 4]]} />);
        out.push(<T key="ctxt" x={wx} y={bot + 14} a="end" c={ink.neutral}>wider cortex</T>);
        out.push(<L key="hpl" plain c={ink.model} sw={1} p={[hp, [hp[0] + 10, bot + 4]]} />);
        out.push(<T key="hipt" x={hp[0] + 4} y={bot + 14} a="start" c={ink.model}>hippocampus</T>);
        out.push(<T key="hipt2" x={hp[0] + 4} y={bot + 28} a="start" c={ink.model}>(inner face)</T>);
        const y = bot - 10, h = 0;
        out.push(<T key="note" x={E / 2} y={y + h + 56} c={ink.muted}>tasks, not boxes</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D3a the delayed-response set-up */

/** The eight places of the screen, clockwise from the right; the cued one is index `cue`. */
const ring8 = (cx, cy, r) => Array.from({ length: 8 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 4), cy + r * Math.sin(i * Math.PI / 4)]);

export function DelaySetupFigure() {
  return <Figure id="delay-setup">
    <Canvas label="The delayed-response experiment, schematic. Top, seen from the side: a monkey sits facing a screen, its gaze on the screen's centre; a fine electrode enters the front of its head and records one cell in the prefrontal cortex. Bottom, the screen as the monkey sees it: a fixation spot in the middle and eight places around it. One place flashes briefly (the cue); the screen then stays empty through the delay, and at the end the monkey moves its eyes to the remembered place, drawn as an arrow from the centre to the cued place." height={310}>
      {E => {
        const out = [], floor = 138, s = 1.62, mac = { x: E - 78, y: floor, scale: s }, M = n => macaquePoint(n, mac);
        const eye = M('eye'), scrX = Math.max(30, E * 0.16), scrTop = eye[1] - 30, scrBot = eye[1] + 26;
        // the screen in side view: a thin panel on a stand, facing the monkey
        out.push(<R key="scr" x={scrX - 3} y={scrTop} w={5} h={scrBot - scrTop} c={ink.line} fill={ink.fill} r={1} />);
        out.push(<L key="stand" plain c={ink.line} sw={1.4} p={[[scrX - 0.5, scrBot], [scrX - 0.5, floor], [scrX - 12, floor], [scrX + 11, floor]]} />);
        out.push(<L key="gaze" plain c={ink.muted} sw={1} dash="3 3" p={[[eye[0] - 3, eye[1]], [scrX + 3, eye[1] - 2]]} />);
        out.push(<T key="scrt" x={scrX - 6} y={scrTop - 8} a="start" c={ink.neutral}>screen</T>);
        // the monkey, and the electrode in its frontal cortex (tip inside the head, behind the brow)
        const tip = place([9.5, -57.2], mac), wire = { x: tip[0], y: tip[1], scale: 0.55 };
        out.push(<Units key="mac"><Macaque at={mac} reach={false} /><Microwire at={wire} length={40} bare={6} /></Units>);
        const top = microwirePoint('top', wire, { length: 40 });
        out.push(<C key="tipc" x={tip[0]} y={tip[1]} r={2.2} c={ink.E} fill={ink.E} sw={1} />);
        out.push(<T key="ele" x={top[0] - 6} y={top[1] - 1} a="end" c={ink.E}>electrode in</T>);
        out.push(<T key="ele2" x={top[0] - 6} y={top[1] + 12} a="end" c={ink.E}>prefrontal cortex</T>);
        out.push(<L key="fl" plain c={ink.axis} sw={1} p={[[4, floor], [E - 4, floor]]} />);
        // the screen face, as the monkey sees it
        const w = Math.min(120, E - 116), mon = { x: (E - w) / 2, y: floor + 22, scale: 1 }, h = w * 0.625;
        out.push(<Units key="mon"><Monitor at={mon} w={w} trace={false} /></Units>);
        const [cx, cy] = monitorPoint('screen', mon, { w }), pl = ring8(cx, cy, h * 0.34), cue = 7;
        pl.forEach(([x, y], i) => out.push(<C key={`pl${i}`} x={x} y={y} r={i === cue ? 3.6 : 2.4} c={i === cue ? ink.E : ink.muted} fill={i === cue ? ink.E : 'none'} sw={1.2} />));
        out.push(<L key="fx1" plain c={ink.text} sw={1.4} p={[[cx - 3.5, cy], [cx + 3.5, cy]]} />, <L key="fx2" plain c={ink.text} sw={1.4} p={[[cx, cy - 3.5], [cx, cy + 3.5]]} />);
        out.push(<L key="sac" c={ink.E} sw={1.4} dash="3 2" head={4} p={[[cx + 3, cy - 2], [pl[cue][0] - 3.4, pl[cue][1] + 2.4]]} />);
        const lx = mon.x - 6, rx = mon.x + w + 6;
        out.push(<T key="fxt" x={lx} y={cy + 4} a="end" c={ink.text}>fixation</T>);
        out.push(<L key="fxl" plain c={ink.text} sw={0.9} p={[[lx + 2, cy], [cx - 6, cy]]} />);
        out.push(<T key="cut" x={rx} y={pl[cue][1] - 6} a="start" c={ink.E}>cue</T>);
        out.push(<T key="cut2" x={rx} y={pl[cue][1] + 7} a="start" c={ink.E}>flash</T>);
        out.push(<L key="cul" plain c={ink.E} sw={0.9} p={[[rx - 2, pl[cue][1] - 1], [pl[cue][0] + 5, pl[cue][1]]]} />);
        out.push(<T key="plt" x={rx} y={pl[1][1] + 4} a="start" c={ink.muted}>8 places</T>);
        out.push(<L key="pll" plain c={ink.muted} sw={0.9} p={[[rx - 2, pl[1][1]], [pl[0][0] + 4, pl[0][1] + 2]]} />);
        const by = monitorPoint('base', mon, { w })[1] + 16;
        out.push(<T key="sacT" x={E / 2} y={by} c={ink.E}>after the delay the eyes</T>);
        out.push(<T key="sacT2" x={E / 2} y={by + 13} c={ink.E}>move to the cued place</T>);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">Schematic, not to scale: the electrode is drawn far thicker than its tens of micrometres, the monkey's chair and head holder are left out, and the screen is drawn small.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D3 the delayed-response trial */

export function DelayTrialFigure() {
  return <Figure id="delay-trial">
    <Canvas label="One trial of the oculomotor delayed-response task, after Funahashi and colleagues' description (schematic, not their data). Top: a time line with fixation for 1 second, a brief cue at one of eight places, a delay of a few seconds with nothing on the screen, then the eye moves to the remembered place. Below: tick marks of one delay cell in three trials; for its preferred direction it fires through the delay, for another direction it does not." height={226}>
      {E => {
        const out = [], x0 = 8, x1 = E - 8, sc = (x1 - x0) / 5.5, X = t => x0 + t * sc;
        out.push(<T key="h" x={E / 2} y={12} c={ink.muted}>one trial, schematic</T>);
        [['fixation', 0, 1], ['cue', 1, 1.5], ['delay', 1.5, 4.5], ['look', 4.5, 5.5]].forEach(([n, a, b], i) => {
          out.push(<R key={`b${i}`} x={X(a)} y={22} w={X(b) - X(a) - 2} h={12} c={n === 'cue' ? ink.E : ink.line} fill={n === 'cue' ? ink.E : 'none'} o={0.5} r={2} />);
        });
        out.push(<T key="t0" x={X(0)} y={50} a="start" c={ink.neutral}>fixation</T>);
        out.push(<T key="t1" x={X(1.25)} y={66} c={ink.E}>cue</T>);
        out.push(<T key="t2" x={X(3)} y={50} c={ink.neutral}>delay</T>);
        out.push(<T key="t3" x={X(5.5)} y={50} a="end" c={ink.neutral}>look</T>);
        const rows = [['preferred direction', 96, true], ['another direction', 152, false]];
        rows.forEach(([n, y, pref]) => {
          out.push(<T key={`n${n}`} x={4} y={y - 18} a="start" c={pref ? ink.E : ink.neutral}>{n}</T>);
          for (let k = 0; k < 3; k += 1) {
            let t = 0.05 + 0.13 * k;
            while (t < 5.4) {
              const inDelay = t > 1.5 && t < 4.5, inCue = t > 1 && t < 1.5;
              const gap = pref ? (inDelay ? 0.12 : inCue ? 0.06 : 0.45) : (inDelay ? 0.6 : 0.45);
              out.push(<L key={`s${n}${k}${t.toFixed(2)}`} plain c={pref ? ink.E : ink.neutral} sw={1.2} p={[[X(t), y - 10 + 10 * k], [X(t), y - 2 + 10 * k]]} />);
              t += gap * (0.8 + 0.4 * ((k * 7 + Math.round(t * 100)) % 5) / 5);
            }
          }
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, 190], [x1, 190]]} />);
        [0, 1, 2, 3, 4, 5].forEach(t => out.push(<T key={`x${t}`} x={Math.max(X(t), x0 + 4)} y={204} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="foot" x={E / 2} y={220} c={ink.muted}>time (s); tick = spike</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D4a the circuit in cortex */

export function CortexCircuitFigure() {
  const clip = useId().replace(/:/g, '');
  return <Figure id="cortex-circuit">
    <Canvas label="The circuit as cells in a slab of cortex, schematic: the pia on top, layer II/III below it. Four pyramidal cells stand in layer II/III, their apical dendrites rising to the surface. Two of them, drawn amber, prefer item 2: each sends an axon collateral to the other, so that they excite each other. All four also excite a basket cell deeper in the slab, and the basket cell's axon, drawn blue, wraps the cell bodies of all four pyramidal cells and inhibits them. The two amber cells stand for population 2 of the model, the other two for other items, and the basket cell for the shared inhibitory pool." height={174}>
      {E => {
        const out = [], pia = 26, depth = 140, sc = 0.42, sy = pia + 0.29 * depth, sb = 0.62, by = pia + 0.66 * depth, bx = E / 2;
        const xs = [0.15, 0.37, 0.59, 0.8].map(f => f * E), item = [true, false, true, false];
        const cells = xs.map(x => ({ x, y: sy, scale: sc })), ap = (sy - pia - 18) / sc;
        const layers = cortexLayers({ depth, white: 0 }), l23 = layers.find(l => l.name === 'II/III');
        const labels = [[E - 4, pia + l23.mid + 4, 'end', 'II/III'], [E - 4, pia + layers.find(l => l.name === 'V').mid + 4, 'end', 'V']];
        const clear = [...labels, [4, by + 30, 'start', 'amber: cells of item 2'], [4, by + 44, 'start', 'blue: the inhibitory basket cell']].map(([x, y, a, t]) => { const w = t.length * 6.2, x0 = a === 'end' ? x - w : x; return [x0 - 3, y - 11 - pia, x0 + w + 2, y + 4 - pia]; });
        const targets = xs.map(x => [(x - bx) / sb, (sy - by) / sb]);
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 0, y: pia }} width={E} depth={depth} white={0} texture={0.5} vessels={false} clear={clear} />
          <Basket at={{ x: bx, y: by, scale: sb }} targets={targets} targetScale={sc / sb} drawTargets={false} axonStroke={ink.I} />
          {/* the cells are clipped to the slab, so that no dendrite crosses the pia or a cut side */}
          <clipPath id={clip}><path d={`M0.6 ${pia + 1.6}H${(E - 0.6).toFixed(2)}V${pia + depth - 0.6}H0.6Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}>{cells.map((c, i) => <Pyramidal key={i} at={c} apical={ap} length={30} collaterals={false} somaFill={item[i] ? ink.E : undefined} stroke={item[i] ? ink.E : undefined} />)}</g>
        </Units>);
        // each pyramidal cell's axon gives a branch to the basket cell
        cells.forEach((c, i) => { const ax = pyramidalPoint('axonEnd', c, { length: 30 }); out.push(<L key={`pb${i}`} c={item[i] ? ink.E : ink.line} sw={1} head={3.5} p={[[ax[0], ax[1] - 2], [bx + (ax[0] - bx) * 0.16, by + 2]]} />); });
        // the two item-2 cells excite each other through axon collaterals
        const a0 = pyramidalPoint('hillock', cells[0]), a2 = pyramidalPoint('hillock', cells[2]);
        const d2 = pyramidalPoint('basalLeft', cells[2]), d0 = pyramidalPoint('basalRight', cells[0]);
        const yr = sy + 15;
        out.push(<L key="r02" c={ink.E} sw={1.6} head={4} p={[[a0[0] + 1, a0[1] + 3], [a0[0] + 8, yr], [d2[0] - 10, yr], [d2[0] - 1.5, d2[1] + 1]]} />);
        out.push(<L key="r20" c={ink.E} sw={1.6} head={4} p={[[a2[0] - 1, a2[1] + 3], [a2[0] - 8, yr + 9], [d0[0] + 10, yr + 9], [d0[0] + 1.5, d0[1] + 1]]} />);
        out.push(<T key="pia" x={4} y={pia - 8} a="start" c={ink.muted}>pia (the surface)</T>);
        labels.forEach(([x, y, a, t]) => out.push(<T key={`ly${t}`} x={x} y={y} a={a} c={ink.muted}>{t}</T>));
        out.push(<T key="it" x={4} y={by + 30} a="start" c={ink.E}>amber: cells of item 2</T>);
        out.push(<T key="bk" x={4} y={by + 44} a="start" c={ink.I}>blue: the inhibitory basket cell</T>);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">Schematic, not to scale and not of any recorded circuit: a real population holds many cells, each pyramidal cell has thousands of synapses, and the dendrites are much reduced. Amber: cells that prefer item 2; blue: the inhibitory cell and its axon.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 the persistent circuit */

let circuitCache = null;
function circuitRates() {
  if (!circuitCache) {
    const rest = trial({ arm: 'persistent', item: 1, T: 0.15, probe: 99, sigma: 0, r: null, every: 1 });
    const held = trial({ arm: 'persistent', item: 1, T: 1.5, probe: 99, sigma: 0, r: null, every: 1 });
    circuitCache = { rest: rest.rates[rest.rates.length - 1], held: held.rates[held.rates.length - 1] };
  }
  return circuitCache;
}
const hz = v => (v >= 10 ? v.toFixed(0) : v >= 0.1 ? v.toFixed(1) : '≈0');

export function CircuitFigure() {
  const rr = circuitRates();
  return <Figure id="wm-circuit">
    <Canvas label={`The working-memory circuit. Four item populations, numbered 1 to 4, each with an arrow back onto itself, the self-coupling w_ii. All four send arrows into one inhibitory pool (w_Ii), and the pool sends a blunt-ended line back onto every population (w_iI). Left: at rest each population fires ${hz(rr.rest[0])} hertz. Right: after a cue to item 2, population 2 holds ${hz(rr.held[1])} hertz and the others fall to ${hz(rr.held[0])} hertz. Rates from the page's model without noise.`} height={236}>
      {E => {
        const out = [], half = (E - 8) / 2;
        [0, 1].forEach(panel => {
          const ox = 4 + panel * (half + 4), cx = ox + half / 2, rates = panel ? rr.held : rr.rest;
          out.push(<T key={`h${panel}`} x={cx} y={14} c={ink.text} b>{panel ? 'item 2 held' : 'at rest'}</T>);
          const ys = 70, xs = [0, 1, 2, 3].map(i => ox + 18 + i * (half - 36) / 3);
          out.push(<C key={`pool${panel}`} x={cx} y={170} r={20} c={ink.I} fill={ink.fill} sw={2} />);
          out.push(<T key={`pt${panel}`} x={cx} y={174} c={ink.I}>pool</T>);
          xs.forEach((x, i) => {
            const on = panel === 1 && i === 1;
            out.push(<C key={`c${panel}${i}`} x={x} y={ys} r={13} c={on ? ink.E : ink.neutral} fill={ink.fill} sw={on ? 3.4 : 1.6} />);
            out.push(<T key={`n${panel}${i}`} x={x} y={ys + 4} c={on ? ink.E : ink.neutral} b={on}>{String(i + 1)}</T>);
            out.push(<L key={`s${panel}${i}`} c={on ? ink.E : ink.line} sw={1.3} head={4} p={[[x - 8, ys - 11], [x - 6, ys - 28], [x + 7, ys - 28], [x + 6, ys - 15]]} />);
            out.push(<T key={`r${panel}${i}`} x={x} y={ys + 30} c={on ? ink.E : ink.muted}>{hz(rates[i])}</T>);
            out.push(<L key={`u${panel}${i}`} c={ink.line} sw={1} head={4} p={[[x, ys + 36], [cx + (x - cx) * 0.3, 148]]} />);
            out.push(...blunt(`d${panel}${i}`, cx + (x - cx) * 0.45 + 6, 152, x + 6, ys + 40, ink.I, 1));
          });
          if (panel === 0) {
            out.push(<T key="wii" x={xs[0] - 4} y={ys - 38} a="start" c={ink.muted}>w_ii</T>);
            out.push(<T key="wIi" x={ox + 2} y={150} a="start" c={ink.muted}>w_Ii ↓</T>);
            out.push(<T key="wiI" x={ox + 2} y={198} a="start" c={ink.I}>w_iI ⊣</T>);
          }
        });
        out.push(<T key="foot" x={E / 2} y={226} c={ink.muted}>rates in Hz, model without noise</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D5 the facilitating synapse */

export function SynapseFigure() {
  return <Figure id="synapse">
    <Canvas label="A facilitating synapse. Left, in section: the axon swells into the presynaptic terminal, a bouton holding a mitochondrion and round vesicles, three of them docked at the active zone, with leftover calcium just inside it; across the narrow cleft lies a dendritic spine of the next cell. Right, on one time axis of 3 seconds: a burst of spikes at the start; p_rel (lavender) steps up with each spike and then decays back to its resting value p_0 over about tau_F, 1.5 seconds; the available resources x_av (grey) step down with each spike and recover within about tau_D, 0.2 seconds." height={236}>
      {E => {
        const out = [], syn = { x: 52, y: 96, scale: 0.9 }, P = q => place(q, syn), ves = P([-15.5, -12.5]);
        out.push(<Units key="syn"><Synapse at={syn} receptors={false} /></Units>);
        // leftover calcium near the active zone, drawn larger than the kit's own marks
        const ca = [[-12, -5.6], [-7.6, -3.4], [-3.6, -6.2], [1.8, -3.5], [6.2, -5.8], [10.6, -3.4]].map(P);
        ca.forEach(([x, y], i) => out.push(<C key={`ca${i}`} x={x} y={y} r={1.3} c={ink.model} fill={ink.model} sw={0.6} />));
        out.push(<T key="tt" x={52} y={30} c={ink.text}>terminal</T>);
        out.push(<T key="post" x={52} y={156} c={ink.muted}>next cell</T>);
        out.push(<L key="cal" plain c={ink.model} sw={1} p={[[10, 172], [10, 93], [ca[0][0] - 1.4, ca[0][1]]]} />);
        out.push(<T key="ca" x={20} y={176} a="start" c={ink.model}>leftover Ca²⁺</T>);
        out.push(<L key="vl" plain c={ink.neutral} sw={1} p={[[5, 186], [5, ves[1]], [ves[0] - 2.2, ves[1]]]} />);
        out.push(<T key="ves" x={20} y={190} a="start" c={ink.neutral}>vesicles = x_av</T>);
        const x0 = 112, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 3, yS = 30, yP = 110, yX = 190;
        if (E - x0 < 110) return out;
        const spikes = [0.1, 0.13, 0.16, 0.19, 0.22, 0.25, 0.28, 0.31];
        spikes.forEach((t, i) => out.push(<L key={`sp${i}`} plain c={ink.E} sw={1.3} p={[[X(t), yS - 10], [X(t), yS + 4]]} />));
        out.push(<T key="spk" x={X(0.45)} y={yS + 2} a="start" c={ink.E}>spikes</T>);
        let p = 0.2, xa = 1; const pp = [], xx = [];
        for (let k = 0; k <= 300; k += 1) {
          const t = k / 100;
          if (spikes.some(s => Math.abs(s - t) < 0.005)) { p += 0.2 * (1 - p); xa -= p * xa * 0.5; }
          p += (0.2 - p) / 1.5 * 0.01; xa += (1 - xa) / 0.2 * 0.01;
          pp.push([X(t), yP - 60 * p]); xx.push([X(t), yX - 50 * xa]);
        }
        out.push(<L key="p0" plain c={ink.axis} sw={1} dash="3 3" p={[[x0, yP - 12], [x1, yP - 12]]} />);
        out.push(<L key="pl" plain c={ink.model} sw={2} p={pp} />);
        out.push(<T key="plt" x={x1} y={yP - 52} a="end" c={ink.model}>p_rel: τ_F ≈ 1.5 s</T>);
        out.push(<T key="p0t" x={x1} y={yP} a="end" c={ink.muted}>p_0</T>);
        out.push(<L key="xl" plain c={ink.neutral} sw={2} p={xx} />);
        out.push(<T key="xlt" x={x1} y={yX - 62} a="end" c={ink.neutral}>x_av: τ_D ≈ 0.2 s</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, yX + 6], [x1, yX + 6]]} />);
        [0, 1, 2, 3].forEach(t => out.push(<T key={`t${t}`} x={X(t)} y={yX + 20} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="tn" x={(x0 + x1) / 2} y={yX + 34} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D6 one silent trial (the page's model, no noise) */

let silentCache = null;
function silentTrial() {
  if (!silentCache) silentCache = trial({ arm: 'silent', item: 1, T: 2.2, probe: 2.0, sigma: 0, r: null, every: 10 });
  return silentCache;
}

export function SilentTrialFigure() {
  const tr = silentTrial();
  return <Figure id="silent-trial">
    <Canvas label="One trial of the activity-silent model, computed by the page's own model with the noise switched off. Top: the inputs, a cue to item 2 from 0.2 to 0.45 seconds and a ping to all items at 2.0 seconds. Middle: the four populations' rates; item 2 fires during the cue, falls back to about half a hertz like the others, and answers the ping more strongly than the others. Bottom: p_rel of the four synapse groups; item 2's rises during the cue and decays slowly, still above the others at the ping." height={308}>
      {E => {
        const out = [], x0 = 44, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 2.2;
        const band = (y0, h, name) => { out.push(<L key={`ax${name}`} plain c={ink.axis} sw={1} p={[[x0, y0], [x0, y0 + h], [x1, y0 + h]]} />); out.push(<T key={`n${name}`} x={4} y={y0 - 9} a="start" c={ink.muted}>{name}</T>); };
        band(24, 26, 'input');
        out.push(<R key="cue" x={X(0.2)} y={24} w={X(0.45) - X(0.2)} h={26} c={ink.E} fill={ink.E} o={0.25} />);
        out.push(<T key="cuet" x={X(0.32)} y={16} c={ink.E}>cue 2</T>);
        out.push(<R key="ping" x={X(2.0)} y={34} w={X(2.05) - X(2.0) + 2} h={16} c={ink.neutral} fill={ink.neutral} o={0.3} />);
        out.push(<T key="pingt" x={X(2.0)} y={16} a="end" c={ink.neutral}>ping</T>);
        band(70, 100, 'rate (Hz)');
        const top = 80, Y = v => 170 - 100 * Math.min(v, top) / top;
        [0, 2, 3, 1].forEach(i => out.push(<L key={`r${i}`} plain c={i === 1 ? ink.E : ink.other[Math.min(i, 2)]} sw={i === 1 ? 2 : 1.3} p={tr.times.map((t, k) => [X(t), Y(tr.rates[k][i])])} />));
        out.push(<T key="rt" x={x0 - 4} y={74} a="end" c={ink.muted}>{String(top)}</T>);
        out.push(<T key="rb" x={x0 - 4} y={172} a="end" c={ink.muted}>0</T>);
        out.push(<T key="rk" x={X(1.2)} y={160} c={ink.muted}>all ≈ 0.5 Hz: silent</T>);
        band(190, 80, 'p_rel');
        const Yp = v => 270 - 80 * v;
        [0, 2, 3, 1].forEach(i => out.push(<L key={`p${i}`} plain c={i === 1 ? ink.model : ink.other[Math.min(i, 2)]} sw={i === 1 ? 2 : 1.3} p={tr.times.map((t, k) => [X(t), Yp(tr.prel[k][i])])} />));
        out.push(<T key="pt" x={x0 - 4} y={194} a="end" c={ink.muted}>1</T>);
        out.push(<T key="pb" x={x0 - 4} y={272} a="end" c={ink.muted}>0</T>);
        out.push(<T key="pk" x={X(1.6)} y={208} c={ink.model}>item 2 still high</T>);
        [0, 1, 2].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={286} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="xn" x={(x0 + x1) / 2} y={298} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D6b the recording readout */

/** An invented test trial for the readout drawing: 3 of the 20 cells of each population, spikes drawn
 *  at random (Poisson) at about half a hertz in the delay and, from the ping, at 60 Hz for item 2's
 *  population and 12 Hz for the others; templates are the expected counts of each item's trials. */
function readoutExample() {
  let z = 20261229;
  const rnd = () => { z = (z * 1103515245 + 12345) % 2147483648; return z / 2147483648; };
  const T0 = 1.6, T1 = 2.12, ping = 2.0, win = 0.1, held = 1;
  const rows = [];
  for (let g = 0; g < 4; g += 1) for (let c = 0; c < 3; c += 1) {
    const sp = [];
    // each stretch at its own rate: the delay, the ping window, and the rest
    [[T0, ping, 0.5], [ping, ping + win, g === held ? 60 : 12], [ping + win, T1, 3]].forEach(([a, b, r]) => {
      for (let t = a + -Math.log(1 - rnd()) / r; t < b; t += -Math.log(1 - rnd()) / r) sp.push(t);
    });
    rows.push({ g, sp, n: sp.filter(x => x >= ping && x < ping + win).length });
  }
  const expect = (g, j) => (g === j ? 6 : 1.2);
  const dist = [0, 1, 2, 3].map(j => Math.sqrt(rows.reduce((a, r) => a + (r.n - expect(r.g, j)) ** 2, 0)));
  const best = dist.indexOf(Math.min(...dist));
  return { T0, T1, ping, win, rows, expect, dist, best };
}

export function ReadoutFigure() {
  const ex = readoutExample();
  return <Figure id="readout">
    <Canvas label={`How the readers read a trial, drawn with an invented trial of the silent network holding item 2. Top: spike rasters of three of the twenty recorded cells of each of the four populations, from 1.6 to 2.12 seconds; almost no spikes in the delay, then, from the ping at 2.0 seconds, many spikes in population 2 and a few in the others. Two windows are shaded: the 300 milliseconds before the probe time, which the delay reader counts, and the 100 milliseconds from the ping's onset, which the ping reader counts. Middle: the ping reader's spike counts, one bar per cell. Bottom: the four items' mean count patterns, learned from training trials, with the distance of this trial's counts from each: ${ex.dist.map((d, j) => `item ${j + 1} ${d.toFixed(1)}`).join(', ')}; the nearest, item ${ex.best + 1}, is the reader's answer.`} height={348}>
      {E => {
        const out = [], x0 = 46, x1 = E - 6, X = t => x0 + (x1 - x0) * (t - ex.T0) / (ex.T1 - ex.T0);
        const yRow = i => 40 + Math.floor(i / 3) * 27 + (i % 3) * 7, yEnd = yRow(11) + 8;
        out.push(<R key="dw" x={X(ex.ping - 0.3)} y={34} w={X(ex.ping) - X(ex.ping - 0.3)} h={yEnd - 34} c="none" fill={ink.neutral} o={0.08} r={0} />);
        out.push(<R key="pw" x={X(ex.ping)} y={34} w={X(ex.ping + ex.win) - X(ex.ping)} h={yEnd - 34} c="none" fill={ink.E} o={0.16} r={0} />);
        out.push(<T key="dwt" x={(X(ex.ping - 0.3) + X(ex.ping)) / 2} y={28} c={ink.muted}>300 ms before</T>);
        out.push(<T key="pwt" x={(X(ex.ping) + X(ex.ping + ex.win)) / 2 + 4} y={28} c={ink.E}>100 ms</T>);
        out.push(<T key="hd" x={4} y={12} a="start" c={ink.text}>one test trial, item 2 held (invented)</T>);
        ex.rows.forEach((r, i) => {
          const y = yRow(i), on = r.g === 1;
          if (i % 3 === 1) out.push(<T key={`pg${i}`} x={4} y={y + 4} a="start" c={on ? ink.E : ink.muted}>{`pop ${r.g + 1}`}</T>);
          out.push(<L key={`rl${i}`} plain c={ink.axis} sw={0.5} p={[[x0, y], [x1, y]]} />);
          r.sp.forEach((t, k) => out.push(<L key={`s${i}-${k}`} plain c={on ? ink.E : ink.neutral} sw={1.2} p={[[X(t), y - 3], [X(t), y + 3]]} />));
        });
        out.push(<L key="ping" plain c={ink.text} sw={1} dash="2 2" p={[[X(ex.ping), 34], [X(ex.ping), yEnd + 4]]} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, yEnd + 4], [x1, yEnd + 4]]} />);
        [1.6, 1.8, 2.0].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={yEnd + 17} c={ink.muted}>{t.toFixed(1)}</T>));
        out.push(<T key="xn" x={x1} y={yEnd + 17} a="end" c={ink.muted}>s</T>);
        // the ping reader's counts, one bar per drawn cell
        const yb = yEnd + 66, bw = (x1 - x0) / 12, cmax = Math.max(6, ...ex.rows.map(r => r.n));
        out.push(<T key="ct" x={4} y={yEnd + 38} a="start" c={ink.text}>ping window: spikes per cell</T>);
        ex.rows.forEach((r, i) => { const h = 26 * r.n / cmax; out.push(<R key={`b${i}`} x={x0 + i * bw + 1} y={yb - h} w={bw - 3} h={h} c="none" fill={r.g === 1 ? ink.E : ink.neutral} o={0.85} r={0.5} />); out.push(<T key={`bn${i}`} x={x0 + i * bw + bw / 2 - 0.5} y={yb + 12} c={ink.muted}>{String(r.n)}</T>); });
        out.push(<L key="bax" plain c={ink.axis} sw={1} p={[[x0, yb], [x1, yb]]} />);
        // the four templates and the distance of this trial from each
        const yt = yb + 74, tw = (E - 8) / 4, mw = Math.min(3.6, (tw - 10) / 12);
        out.push(<T key="tt" x={4} y={yb + 32} a="start" c={ink.text}>each item's mean, and the distance</T>);
        [0, 1, 2, 3].forEach(j => {
          const cx = 4 + j * tw + tw / 2, best = j === ex.best;
          if (best) out.push(<R key="bb" x={cx - tw / 2 + 2} y={yt - 32} w={tw - 4} h={58} c={ink.E} r={3} />);
          out.push(<T key={`tn${j}`} x={cx} y={yt - 20} c={best ? ink.E : ink.neutral}>{`item ${j + 1}`}</T>);
          ex.rows.forEach((r, i) => { const h = 12 * ex.expect(r.g, j) / 6; out.push(<R key={`t${j}-${i}`} x={cx - 6 * mw + i * mw} y={yt - h} w={mw - 0.8} h={h} c="none" fill={r.g === j ? (best ? ink.E : ink.neutral) : ink.muted} o={0.8} r={0} />); });
          out.push(<T key={`td${j}`} x={cx} y={yt + 16} c={best ? ink.E : ink.muted}>{`d ${ex.dist[j].toFixed(1)}`}</T>);
        });
        out.push(<T key="ans" x={E / 2} y={yt + 44} c={ink.E}>{`nearest: item ${ex.best + 1}, the reader's answer`}</T>);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">An invented trial, drawn by the page with random spikes: the readers see 20 cells per population, 80 counts per trial; three cells per population are drawn. The delay reader does the same with the counts of the grey window.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D7 the three probes */

export function ProbesFigure() {
  return <Figure id="probes">
    <Canvas label="Three probes as time lines, each from 0 to 2.1 seconds with the cue at 0.2 to 0.45 seconds. Ping: a brief input to all four populations at the read time, 2.0 seconds. Wipe: 200 milliseconds of strong inhibition to all populations at 1.0 second, then the ping at 2.0. Distractor: a cue of some strength to another item at 1.0 second for 250 milliseconds, then the ping at 2.0. In each the readers report which item they find." height={190}>
      {E => {
        const out = [], x0 = 86, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 2.1;
        [['ping', 30], ['wipe', 80], ['distractor', 130]].forEach(([n, y]) => {
          out.push(<T key={`n${n}`} x={4} y={y + 4} a="start" c={ink.text}>{n}</T>);
          out.push(<L key={`l${n}`} plain c={ink.axis} sw={1} p={[[x0, y + 12], [x1, y + 12]]} />);
          out.push(<R key={`c${n}`} x={X(0.2)} y={y - 8} w={X(0.45) - X(0.2)} h={16} c={ink.E} fill={ink.E} o={0.3} />);
          out.push(<R key={`p${n}`} x={X(2.0)} y={y - 8} w={Math.max(4, X(2.05) - X(2.0))} h={16} c={ink.neutral} fill={ink.neutral} o={0.4} />);
          if (n === 'wipe') { out.push(<R key="w" x={X(1.0)} y={y - 8} w={X(1.2) - X(1.0)} h={16} c={ink.I} fill={ink.I} o={0.4} />); out.push(<T key="wt" x={X(1.1)} y={y + 26} c={ink.I}>inhibit all</T>); }
          if (n === 'distractor') { out.push(<R key="d" x={X(1.0)} y={y - 8} w={X(1.25) - X(1.0)} h={16} c={ink.warn} fill={ink.warn} o={0.3} />); out.push(<T key="dt" x={X(1.12)} y={y + 26} c={ink.warn}>other item</T>); }
        });
        out.push(<T key="cue" x={X(0.32)} y={12} c={ink.E}>cue</T>);
        out.push(<T key="read" x={X(2.0)} y={12} a="end" c={ink.neutral}>read</T>);
        [0, 1, 2].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={172} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="xn" x={(x0 + x1) / 2} y={186} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7b the two probes in people */

/** Point `i` of the head's outline (the list of Head.jsx), with the angle of its outward normal (degrees, y down). */
function scalpAt(i) {
  const P = scalpPoints, a = P[i - 1], b = P[i + 1], q = P[i];
  const tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty);
  return { q, normal: Math.atan2(tx / n, -ty / n) * 180 / Math.PI };
}

export function HumanProbeFigure() {
  return <Figure id="human-probes">
    <Canvas label="The two probes used in people, schematic. A person's head seen from the left side, the brain drawn inside, looking at a screen. Cup electrodes on the scalp record the EEG, from which a decoder reads the held item. Left: the screen gives a brief bright flash that carries no item, the visual ping of Wolff and colleagues. Above the back of the head: a figure-of-eight coil gives one magnetic pulse, the transcranial magnetic stimulation of Rose and colleagues. Both are probes during the delay; the decoder then reads the activity they evoke." height={E => 62 + 215 * Math.min(0.92, (E - 70) / 175)}>
      {E => {
        const out = [], sh = Math.min(0.92, (E - 70) / 175), head = { x: E - 138 * sh - 14, y: 54, scale: sh }, H = q => place(q, head);
        const eye = H([5, 62]), scrX = Math.max(14, head.x - 52 * sh), scrTop = eye[1] - 26, scrBot = eye[1] + 22;
        // the EEG cups, standing normal to the scalp; the coil over the back of the head
        const cups = [15, 14, 13, 9].map(scalpAt);
        const coilSite = scalpAt(11), coilAt = H(coilSite.q), nr = coilSite.normal * Math.PI / 180;
        const cr = 19 * sh, coil = { x: coilAt[0] + 3 * Math.cos(nr), y: coilAt[1] + 3 * Math.sin(nr), rotate: coilSite.normal + 90, scale: 1 };
        out.push(<Units key="head">
          <HeadLateral at={head} showJaw={false} />
          {cups.map(({ q, normal }, i) => { const [x, y] = H(q); return <ScalpElectrode key={i} at={{ x, y, rotate: normal + 90, scale: 0.85 * sh }} colour={ink.model} lead={[[2, -5], [5, -9], [9, -11]]} />; })}
          <TmsCoil at={coil} r={cr} thick={3} handle={24 * sh} handleAngle={-65} current />
        </Units>);
        // the screen in side view, and the flash
        out.push(<R key="scr" x={scrX - 3} y={scrTop} w={5} h={scrBot - scrTop} c={ink.line} fill={ink.fill} r={1} />);
        out.push(<L key="st" plain c={ink.line} sw={1.2} p={[[scrX - 0.5, scrBot], [scrX - 0.5, scrBot + 30]]} />);
        [-10, 0, 10].forEach((d, i) => out.push(<L key={`ray${i}`} plain c={ink.text} sw={1.3} p={[[scrX + 5, eye[1] + d * 0.6], [scrX + 15, eye[1] + d * 1.1]]} />));
        out.push(<T key="fl1" x={4} y={scrBot + 46} a="start" c={ink.text}>flash:</T>);
        out.push(<T key="fl2" x={4} y={scrBot + 59} a="start" c={ink.text}>visual ping</T>);
        out.push(<T key="fl3" x={4} y={scrBot + 72} a="start" c={ink.text}>(Wolff)</T>);
        const ct = tmsCoilPoint('handle', coil, { r: cr, thick: 3, handle: 24 * sh, handleAngle: -65 });
        out.push(<T key="tm1" x={Math.min(E - 2, ct[0] + 8)} y={14} a="end" c={ink.neutral}>magnetic pulse,</T>);
        out.push(<T key="tm2" x={Math.min(E - 2, ct[0] + 8)} y={27} a="end" c={ink.neutral}>TMS (Rose)</T>);
        const c0 = H(cups[0].q);
        out.push(<T key="eeg" x={4} y={14} a="start" c={ink.model}>EEG cups:</T>);
        out.push(<T key="eeg2" x={4} y={27} a="start" c={ink.model}>the decoder</T>);
        out.push(<T key="eeg3" x={4} y={40} a="start" c={ink.model}>reads these</T>);
        out.push(<L key="eegl" plain c={ink.model} sw={0.9} p={[[64, 10], [c0[0] - 6, c0[1] - 6]]} />);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">Schematic: the number and places of the electrodes and the coil's position are not those of either study, and the region each stimulated is not shown. Lavender: the EEG cups.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D8 the hippocampal circuit, storage and recall */

/** Scale and placement of the hippocampal section, and the top of the panels under it. */
const hipLayout = E => {
  const k = Math.min(1.5, (E - 76) / 136), at = { x: 74 + 47 * k, y: 26 + 30 * k, scale: k };
  return { k, at, y0: at.y + 84 * k + 40 };
};

/** Scale of the two small sections under the big one. */
const panelScale = E => Math.min(0.92, ((E - 12) / 2 - 6) / 136);

export function HippocampusFigure() {
  return <Figure id="hippocampus">
    <Canvas label="The hippocampal circuit drawn on a transverse section of the hippocampus, schematic and not to scale. Ammon's horn is a C-shaped band of pyramidal cells: CA1 across the top, CA3 down the left side, its end tucked inside the dentate gyrus, a tighter C of densely packed granule cells opening towards it. Entorhinal cortex, a layered strip at the lower right beyond the subiculum, sends the perforant path across the fissure to the dentate gyrus, many small cells of which few are active; mossy fibres carry the dentate code through the hilus on to CA3, a recurrent network whose cells connect to each other through recurrent collaterals; CA3 sends the Schaffer collaterals inside the C to CA1, which returns through the subiculum to entorhinal cortex. A second, direct path, drawn dashed, leaves entorhinal cortex beside the perforant path, passes the dentate gyrus and ends on the outer dendrites of CA3. Only the paths the model uses are drawn, and the cells are drawn far larger and fewer than they are. Below, two smaller copies of the section. Storage: the perforant path and the mossy fibres are bright and every other path faint; the dentate path sets the code that CA3 stores. Recall: the dashed direct path, the recurrent collaterals, the Schaffer collaterals and the return to entorhinal cortex are bright, the perforant path and mossy fibres faint; a cue reaches CA3 by the direct path and CA3 completes it." height={E => hipLayout(E).y0 + 34 + 114 * panelScale(E) + 36}>
      {E => {
        const out = [], { k, at, y0 } = hipLayout(E);
        const pt = n => hippocampusPoint(n, at), path = n => hippocampusPath(n, at), P = q => place(q, at);
        out.push(<Units key="hip"><Hippocampus at={at} highlight={{ dg: ink.model, ca3: ink.E }} /></Units>);
        // the fibres, on their real routes
        out.push(<L key="e-d" c={ink.neutral} sw={1.4} head={4} p={path('perforant')} />);
        out.push(<L key="e-3" c={ink.neutral} sw={1.4} dash="4 3" head={4} p={path('direct')} />);
        out.push(<L key="d-3" c={ink.model} sw={1.8} head={4} p={path('mossy')} />);
        out.push(<L key="rec" c={ink.E} sw={1.4} head={3.5} p={path('recurrent')} />);
        out.push(<L key="3-1" c={ink.neutral} sw={1.4} head={4} p={path('schaffer')} />);
        out.push(<L key="1-e" c={ink.neutral} sw={1.4} head={4} p={path('output')} />);
        // names of the fields
        const ca1 = pt('ca1'), ca3 = pt('ca3'), dg = pt('dgLower'), ec = pt('ec');
        out.push(<T key="ca1t" x={ca1[0]} y={at.y - 34 * k} c={ink.neutral} b>CA1</T>);
        out.push(<T key="ca3t" x={at.x - 49 * k} y={ca3[1] + 4} a="end" c={ink.E} b>CA3</T>);
        out.push(<T key="dgt" x={dg[0]} y={at.y + 64 * k + 10} c={ink.model} b>dentate</T>);
        out.push(<T key="dgs" x={dg[0]} y={at.y + 64 * k + 23} c={ink.model}>sparse</T>);
        out.push(<T key="ect" x={Math.min(E - 2, ec[0] + 40)} y={at.y + 84 * k + 12} a="end" c={ink.neutral} b>entorhinal</T>);
        // names of the paths, each on a leader
        const lx = at.x - 49 * k, rc = path('recurrent')[2], mf = path('mossy')[2], dp = P([-4, 0.9]), pf = P([54, 70]), sc = P([12, -10]);
        out.push(<L key="rcl" plain c={ink.E} sw={1} p={[[lx + 2, at.y - 20 * k], rc]} />);
        out.push(<T key="rect" x={lx} y={at.y - 20 * k - 2} a="end" c={ink.E}>recurrent</T>);
        out.push(<T key="rect2" x={lx} y={at.y - 20 * k + 11} a="end" c={ink.E}>collaterals</T>);
        out.push(<L key="mfl" plain c={ink.model} sw={1} p={[[lx + 2, at.y + 44 * k], mf]} />);
        out.push(<T key="mf" x={lx} y={at.y + 44 * k + 2} a="end" c={ink.model}>mossy</T>);
        out.push(<T key="mf2" x={lx} y={at.y + 44 * k + 15} a="end" c={ink.model}>fibres</T>);
        // the direct path is named on the stretch only the dashed line covers; the perforant path near its start
        out.push(<L key="ppl" plain c={ink.muted} sw={1} p={[dp, [74, at.y - 36 * k]]} />);
        out.push(<T key="pp" x={2} y={at.y - 34 * k} a="start" c={ink.muted}>direct path</T>);
        const pby = at.y + 84 * k + 26;
        out.push(<L key="pfl" plain c={ink.neutral} sw={1} p={[pf, [E - 92, pby - 8]]} />);
        out.push(<T key="pft" x={E - 2} y={pby} a="end" c={ink.neutral}>perforant path</T>);
        out.push(<L key="scl" plain c={ink.muted} sw={1} p={[sc, [E - 54, at.y - 26 * k]]} />);
        out.push(<T key="sct" x={E - 2} y={at.y - 26 * k - 2} a="end" c={ink.muted}>Schaffer</T>);
        // below, the two uses of the circuit, each on its own small section: the paths it uses bright, the others faint
        const w = (E - 12) / 2, k2 = panelScale(E);
        [['storage', 0], ['recall', 1]].forEach(([n, i]) => {
          const x = 4 + i * (w + 4), m = x + w / 2, a2 = { x: x + w / 2 - 21 * k2, y: y0 + 34 + 30 * k2, scale: k2 }, pp = q => hippocampusPath(q, a2);
          const used = i ? { direct: 1, recurrent: 1, schaffer: 1, output: 1 } : { perforant: 1, mossy: 1 };
          const colour = { perforant: ink.neutral, direct: ink.neutral, mossy: ink.model, recurrent: ink.E, schaffer: ink.neutral, output: ink.neutral };
          out.push(<T key={`h${n}`} x={m} y={y0 + 14} c={ink.text} b>{n}</T>);
          out.push(<Units key={`hp${n}`}><Hippocampus at={a2} highlight={i ? { ca3: ink.E } : { dg: ink.model, ca3: ink.E }} /></Units>);
          ['perforant', 'direct', 'mossy', 'recurrent', 'schaffer', 'output'].forEach(q => out.push(used[q]
            ? <L key={`${n}${q}`} c={colour[q]} sw={1.6} head={3.5} dash={q === 'direct' ? '4 3' : undefined} p={pp(q)} />
            : <L key={`${n}${q}`} plain c={ink.axis} sw={0.8} dash="2 2" p={pp(q)} />));
          const yb = a2.y + 84 * k2 + 6;
          out.push(<T key={`a${n}`} x={m} y={yb + 8} c={i ? ink.neutral : ink.model}>{i ? 'cue by direct path' : 'dentate sets the'}</T>);
          out.push(<T key={`b${n}`} x={m} y={yb + 21} c={ink.E}>{i ? 'CA3 completes it' : 'code CA3 stores'}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D10/D11 the covariance store and one k-winners step */

export function StoreFigure() {
  const m1 = [1, 0, 0, 1, 0, 0, 0, 0, 1, 0], m2 = [0, 1, 0, 1, 0, 0, 1, 0, 0, 0], a = 0.3;
  const W = m1.map((_, i) => m1.map((__, j) => (i === j ? 0 : (m1[i] - a) * (m1[j] - a) + (m2[i] - a) * (m2[j] - a))));
  const cue = [1, 0, 0, 0, 0, 0, 0, 0, 1, 0];
  const field = W.map(row => row.reduce((s, w, j) => s + w * cue[j], 0));
  const keep = field.map((v, i) => i).sort((p, q) => field[q] - field[p]).slice(0, 3);
  return <Figure id="store">
    <Canvas label={`Two stored patterns of 10 units, with 3 of 10 active (coding level 0.3), and their covariance weights: each pair of units gets the sum over patterns of (unit i minus 0.3) times (unit j minus 0.3); amber cells are positive, blue negative, the diagonal is zero. A cue with two of pattern 1's three units on gives each unit a field; the three units with the largest fields are kept: units ${keep.map(k => k + 1).sort((p, q) => p - q).join(', ')}, which is pattern 1.`} height={E => 158 + 12 * Math.min(15, (E - 120) / 10)}>
      {E => {
        const out = [], cell = Math.min(15, (E - 120) / 10), x0 = 60, y0 = 70;
        const strip = (v, y, name, c) => { out.push(<T key={name} x={x0 - 6} y={y + cell * 0.75} a="end" c={c}>{name}</T>); v.forEach((b, i) => out.push(<R key={name + i} x={x0 + i * cell} y={y} w={cell - 1.5} h={cell - 1.5} c={c} fill={b ? c : 'none'} r={1} />)); };
        strip(m1, 4, 'm¹', ink.E); strip(m2, 4 + cell + 4, 'm²', ink.neutral);
        out.push(<T key="wh" x={x0 - 6} y={y0 + 5 * cell} a="end" c={ink.muted}>W</T>);
        W.forEach((row, i) => row.forEach((w, j) => out.push(<R key={`w${i}${j}`} x={x0 + j * cell} y={y0 + i * cell} w={cell - 1.5} h={cell - 1.5} c="none" fill={w > 0 ? ink.E : w < 0 ? ink.I : ink.axis} o={Math.min(1, 0.2 + Math.abs(w) / 1.2)} r={0.5} />)));
        const yc = y0 + 10 * cell + 12;
        strip(cue, yc, 'cue', ink.warn);
        const yf = yc + cell + 10, fmax = Math.max(...field.map(Math.abs));
        out.push(<T key="fh" x={x0 - 6} y={yf + 20} a="end" c={ink.muted}>field</T>);
        field.forEach((v, i) => { const h = 26 * v / fmax; out.push(<R key={`f${i}`} x={x0 + i * cell + 1} y={h > 0 ? yf + 26 - h : yf + 26} w={cell - 3.5} h={Math.abs(h)} c="none" fill={keep.includes(i) ? ink.E : ink.neutral} r={0.5} />); });
        out.push(<L key="f0" plain c={ink.axis} sw={1} p={[[x0, yf + 26], [x0 + 10 * cell, yf + 26]]} />);
        const yk = yf + 58;
        strip(m1.map((_, i) => (keep.includes(i) ? 1 : 0)), yk, 'kept', ink.E);
        if (E > x0 + 10 * cell + 40) {
          out.push(<T key="r1" x={x0 + 10 * cell + 8} y={y0 + 2 * cell} a="start" c={ink.E}>+ agree</T>);
          out.push(<T key="r2" x={x0 + 10 * cell + 8} y={y0 + 4 * cell} a="start" c={ink.I}>− differ</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D12 events in a context */

export function EventsFigure() {
  const n = 20, proto = [0, 3, 5, 8, 11, 14, 16, 19];
  const ev = [[0, 3, 5, 8, 2, 9, 12, 17], [0, 5, 11, 16, 1, 7, 13, 18], [3, 8, 14, 19, 4, 6, 10, 15]];
  return <Figure id="events">
    <Canvas label="A context's typical pattern and three events in it, as strips of 20 units (8 active). Each event keeps half of the typical pattern's active units, drawn striped, and has the other half of its own, drawn plain. The kept half differs from event to event." height={160}>
      {E => {
        const out = [], cell = Math.min(12, (E - 90) / n), x0 = 84;
        const row = (on, y, name, shared) => { out.push(<T key={name} x={x0 - 6} y={y + cell * 0.8} a="end" c={ink.neutral}>{name}</T>); for (let i = 0; i < n; i += 1) { const a = on.includes(i), s = a && shared.includes(i); out.push(<R key={name + i} x={x0 + i * cell} y={y} w={cell - 1.5} h={cell - 1.5} c={a ? (s ? ink.model : ink.E) : ink.axis} fill={a ? (s ? ink.model : ink.E) : 'none'} o={s ? 0.45 : 1} r={1} />); if (s) out.push(<L key={name + 'h' + i} plain c={ink.ground} sw={1} p={[[x0 + i * cell + 1, y + cell - 3], [x0 + i * cell + cell - 3, y + 1]]} />); } };
        row(proto, 6, 'typical', proto);
        ev.forEach((e, k) => row(e, 34 + k * (cell + 10), `event ${k + 1}`, proto));
        out.push(<T key="k1" x={4} y={150} a="start" c={ink.model}>striped = kept from typical</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D12b the separation stage */

/** A small expansion: 16 input units (5 active) projected by random weights onto 40 code units,
 *  the input's mean subtracted first, the 4 most driven kept.  `seed` picks the random weights. */
function expansion(seed) {
  let z = seed;
  const rnd = () => { z = (z * 1103515245 + 12345) % 2147483648; return z / 2147483648; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const nIn = 16, nCode = 40, k = 4, A = [1, 3, 6, 9, 12], B = [1, 3, 6, 9, 14];
  const W = Array.from({ length: nCode }, () => Array.from({ length: nIn }, gauss));
  const code = act => {
    const x = Array.from({ length: nIn }, (_, i) => (act.includes(i) ? 1 : 0) - act.length / nIn);
    const h = W.map(r => r.reduce((sum, w, i) => sum + w * x[i], 0));
    return h.map((v, i) => i).sort((p, q) => h[q] - h[p]).slice(0, k);
  };
  const cA = code(A), cB = code(B);
  return { nIn, nCode, k, A, B, W, cA, cB, shared: cA.filter(i => cB.includes(i)).length };
}
const EXPANSION = (() => {
  const runs = Array.from({ length: 40 }, (_, s) => expansion((s + 1) * 7919).shared).sort((p, q) => p - q);
  return { ex: expansion(4 * 7919), median: (runs[19] + runs[20]) / 2, runs: runs.length };
})();

export function ExpansionFigure() {
  const { ex, median, runs } = EXPANSION;
  const inShared = ex.A.filter(i => ex.B.includes(i)).length;
  return <Figure id="expansion">
    <Canvas label={`The separation stage on a small example. Two inputs of 16 units, 5 active each, sharing ${inShared} of their active units. Every input unit connects to every one of 40 code units with a random weight; the connections of one input unit are drawn. Each code unit adds up its weighted inputs (after the input's mean is subtracted), and only the 4 most driven code units are kept active. Input A's code and input B's code share ${ex.shared} of their 4 active units: ${inShared} of 5 shared became ${ex.shared} of 4. Over ${runs} random choices of weights for this small network the median was ${median} of 4.`} height={196}>
      {E => {
        const out = [], x0 = 62, cellIn = Math.min(12, (E - x0 - 50) / ex.nIn), cellC = (E - x0 - 6) / ex.nCode;
        const yA = 24, yB = yA + cellIn + 6, yCA = 132, yCB = yCA + 16, wIn = cellIn * ex.nIn;
        const strip = (n, on, other, y, cell, name, w, h) => {
          out.push(<T key={name} x={x0 - 6} y={y + h * 0.85} a="end" c={ink.neutral}>{name}</T>);
          for (let i = 0; i < n; i += 1) {
            const a = on.includes(i), s = a && other.includes(i);
            out.push(<R key={`${name}${i}`} x={x0 + i * cell} y={y} w={cell - w} h={h} c={a ? (s ? ink.model : ink.E) : ink.axis} fill={a ? (s ? ink.model : ink.E) : 'none'} o={s ? 0.55 : 0.9} r={0.6} sw={a ? 1.2 : 0.8} />);
          }
        };
        strip(ex.nIn, ex.A, ex.B, yA, cellIn, 'input A', 1.5, cellIn - 1.5);
        strip(ex.nIn, ex.B, ex.A, yB, cellIn, 'input B', 1.5, cellIn - 1.5);
        out.push(<T key="ish" x={x0 + wIn + 6} y={yB - 1} a="start" c={ink.model}>{`${inShared} of 5`}</T>);
        out.push(<T key="ish2" x={x0 + wIn + 6} y={yB + 12} a="start" c={ink.model}>shared</T>);
        // one input unit's random connections to every code unit: line width by |weight|, dashed if negative
        const src = ex.A[0], sx = x0 + src * cellIn + (cellIn - 1.5) / 2, sy = yB + cellIn;
        for (let j = 0; j < ex.nCode; j += 1) {
          const w = ex.W[j][src];
          out.push(<L key={`w${j}`} plain c={w > 0 ? ink.line : ink.I} sw={0.35 + 0.5 * Math.min(2, Math.abs(w))} dash={w > 0 ? undefined : '1.5 1.5'} p={[[sx, sy + 1], [x0 + j * cellC + cellC / 2, yCA - 2]]} />);
        }
        out.push(<T key="wt" x={4} y={yCA - 44} a="start" c={ink.muted}>random</T>);
        out.push(<T key="wt2" x={4} y={yCA - 31} a="start" c={ink.muted}>weights,</T>);
        out.push(<T key="wt3" x={4} y={yCA - 18} a="start" c={ink.muted}>one unit</T>);
        strip(ex.nCode, ex.cA, ex.cB, yCA, cellC, 'code A', 0.8, 11);
        strip(ex.nCode, ex.cB, ex.cA, yCB, cellC, 'code B', 0.8, 11);
        out.push(<T key="kt" x={4} y={yCB + 32} a="start" c={ink.E}>{`keep the ${ex.k} most driven of ${ex.nCode}:`}</T>);
        out.push(<T key="kt2" x={4} y={yCB + 45} a="start" c={ink.model}>{`the codes share ${ex.shared} of ${ex.k}`}</T>);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">{`A small example computed by the page, not the lesson's 400-to-1,000 stage: lavender marks units active in both patterns, amber units active in one only; solid weight lines are positive and dashed blue ones negative. This one choice of random weights gives ${ex.shared} of ${ex.k}; over ${runs} choices the median was ${median}.`}</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D13 the blend */

export function BlendFigure() {
  return <Figure id="blend">
    <Canvas label="Where recall ends, drawn as two overlaps: across, the overlap of the state with the true event; up, the overlap with the context's typical pattern. A damaged cue starts low on both. Recall in the direct store climbs to the typical pattern, high up and about half way across: a blend. Recall with separated codes moves right, to the event itself." height={230}>
      {E => {
        const out = [], x0 = 50, x1 = Math.min(E - 10, 300), y0 = 190, y1 = 20, X = v => x0 + (x1 - x0) * v, Y = v => y0 - (y0 - y1) * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />);
        out.push(<T key="xn" x={(x0 + x1) / 2} y={y0 + 30} c={ink.muted}>overlap with the event</T>);
        out.push(<T key="yn" x={4} y={12} a="start" c={ink.muted}>overlap with the typical pattern</T>);
        [0, 0.5, 1].forEach(v => { out.push(<T key={`x${v}`} x={X(v)} y={y0 + 14} c={ink.muted}>{String(v)}</T>); out.push(<T key={`y${v}`} x={x0 - 6} y={Y(v) + 4} a="end" c={ink.muted}>{String(v)}</T>); });
        out.push(<C key="cue" x={X(0.8)} y={Y(0.4)} r={4} c={ink.warn} fill={ink.warn} />);
        out.push(<T key="cuet" x={X(0.8)} y={Y(0.4) + 18} c={ink.warn}>cue</T>);
        out.push(<L key="b" c={ink.neutral} sw={1.6} p={[[X(0.78), Y(0.43)], [X(0.6), Y(0.75)], [X(0.52), Y(0.95)]]} />);
        out.push(<T key="bt" x={X(0.52) + 6} y={Y(0.95) + 4} a="start" c={ink.neutral}>blend</T>);
        out.push(<L key="s" c={ink.E} sw={1.8} p={[[X(0.83), Y(0.42)], [X(0.95), Y(0.5)], [X(1), Y(0.5)]]} />);
        out.push(<T key="st" x={X(1)} y={Y(0.5) - 10} a="end" c={ink.E}>event</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D14 a bounded synapse */

export function BoundedFigure() {
  const steps = 60, rnd = k => ((k * 2654435761) % 1000) / 1000;
  const free = [0], clip = [0];
  for (let k = 1; k <= steps; k += 1) { const d = rnd(k) < 0.5 ? -0.5 : 0.5; free.push(free[k - 1] + d); clip.push(Math.max(-1.5, Math.min(1.5, clip[k - 1] + d))); }
  return <Figure id="bounded">
    <Canvas label="One weight as patterns arrive, 60 steps. Each pattern adds or subtracts a little. The unbounded weight wanders without limit; the clipped weight stays between minus w_max and plus w_max, so a push from an old pattern is soon lost at a bound: old patterns fade, the newest stay." height={206}>
      {E => {
        const out = [], x0 = 40, x1 = E - 8, X = k => x0 + (x1 - x0) * k / steps, top = Math.max(4, ...free.map(Math.abs)), Y = v => 100 - 70 * v / top;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, 20], [x0, 180], [x1, 180]]} />);
        out.push(<L key="up" plain c={ink.warn} sw={1} dash="4 3" p={[[x0, Y(1.5)], [x1, Y(1.5)]]} />);
        out.push(<L key="dn" plain c={ink.warn} sw={1} dash="4 3" p={[[x0, Y(-1.5)], [x1, Y(-1.5)]]} />);
        out.push(<T key="ut" x={x0 - 4} y={Y(1.5) + 4} a="end" c={ink.warn}>+w_max</T>);
        out.push(<T key="dt" x={x0 - 4} y={Y(-1.5) + 4} a="end" c={ink.warn}>−w_max</T>);
        out.push(<L key="f" plain c={ink.neutral} sw={1.4} p={free.map((v, k) => [X(k), Y(v)])} />);
        out.push(<L key="c" plain c={ink.E} sw={2} p={clip.map((v, k) => [X(k), Y(v)])} />);
        out.push(<T key="ft" x={x0} y={198} a="start" c={ink.neutral}>grey: unbounded</T>);
        out.push(<T key="ct" x={x1} y={198} a="end" c={ink.E}>amber: clipped</T>);
        out.push(<T key="xn" x={x1} y={12} a="end" c={ink.muted}>patterns →</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D15 the semantic network */

export function SemanticNetFigure() {
  return <Figure id="semnet">
    <Canvas label="The semantic network, after Rumelhart's. Left column: ten item units, one per dish, one switched on (salmon). They feed 8 representation units. Representation and three relation units (is a, contains, is served; 'contains' switched on) feed 15 hidden units, which feed the 23 attribute units (12 drawn); for 'salmon contains' the switched-on attributes are fish, bones and dairy." height={286}>
      {E => {
        const out = [], cols = [16, E * 0.3, E * 0.52, E - 64];
        const col = (x, n, y0, y1, on, c) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * i / Math.max(1, n - 1); out.push(<C key={`${x}-${y0}-${i}`} x={x} y={y} r={4} c={c} fill={on.includes(i) ? c : ink.fill} sw={1.3} />); return y; });
        col(cols[0], 10, 40, 210, [3], ink.E);
        col(cols[1], 8, 60, 190, [1, 4, 6], ink.model);
        col(cols[1], 3, 216, 240, [1], ink.neutral);
        col(cols[2], 15, 40, 230, [2, 5, 9, 12], ink.neutral);
        const ya = col(cols[3], 12, 40, 230, [3, 7, 9], ink.E);
        out.push(<L key="a1" c={ink.line} sw={1} p={[[cols[0] + 8, 125], [cols[1] - 8, 125]]} />);
        out.push(<L key="a2" c={ink.line} sw={1} p={[[cols[1] + 8, 125], [cols[2] - 8, 125]]} />);
        out.push(<L key="a3" c={ink.line} sw={1} p={[[cols[1] + 8, 228], [cols[2] - 8, 200]]} />);
        out.push(<L key="a4" c={ink.line} sw={1} p={[[cols[2] + 8, 135], [cols[3] - 8, 135]]} />);
        out.push(<T key="ti" x={4} y={14} a="start" c={ink.E}>item</T>);
        out.push(<T key="tr" x={cols[1]} y={30} c={ink.model}>repr.</T>);
        out.push(<T key="th" x={cols[2]} y={14} c={ink.neutral}>hidden</T>);
        out.push(<T key="ta" x={E - 4} y={14} a="end" c={ink.E}>attributes</T>);
        out.push(<T key="ia" x={cols[3] + 8} y={ya[3] + 4} a="start" c={ink.E}>fish</T>);
        out.push(<T key="ib" x={cols[3] + 8} y={ya[7] + 4} a="start" c={ink.E}>bones</T>);
        out.push(<T key="ic" x={cols[3] + 8} y={ya[9] + 4} a="start" c={ink.E}>dairy</T>);
        out.push(<T key="is" x={4} y={262} a="start" c={ink.E}>item on: salmon</T>);
        out.push(<T key="iq" x={4} y={280} a="start" c={ink.neutral}>relation on: contains</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D16 the menu tree */

export function MenuTreeFigure() {
  return <Figure id="menu">
    <Canvas label="The menu as a tree. Dish at the top, shared by all. Below: soup (tomato soup, onion soup), main (with fish dishes cod and salmon, and meat dishes lamb and beef), dessert (cheesecake, sorbet). Attributes sit at the level where they are shared: soups are hot and served in a bowl with bread, mains are hot and eaten with a knife, desserts are cold and sweet; the new gazpacho is a soup served cold." height={240}>
      {E => {
        const out = [], top = [E / 2, 18], mid = [[E * 0.17, 80, 'soup'], [E * 0.5, 80, 'main'], [E * 0.83, 80, 'dessert']];
        out.push(<T key="d" x={top[0]} y={top[1]} c={ink.text} b>dish</T>);
        mid.forEach(([x, y, n]) => { out.push(<L key={`l${n}`} plain c={ink.line} sw={1.2} p={[[top[0], top[1] + 6], [x, y - 14]]} />); out.push(<T key={n} x={x} y={y} c={ink.text}>{n}</T>); });
        out.push(<T key="sa" x={mid[0][0]} y={96} c={ink.muted}>hot, bowl</T>);
        out.push(<T key="ma" x={mid[1][0]} y={96} c={ink.muted}>hot, knife</T>);
        out.push(<T key="da" x={mid[2][0]} y={96} c={ink.muted}>cold, sweet</T>);
        const leaf = (x, y, n, c = ink.neutral) => out.push(<T key={n} x={x} y={y} c={c}>{n}</T>);
        leaf(mid[0][0], 140, 'tomato'); leaf(mid[0][0], 156, 'onion'); leaf(mid[0][0], 186, 'gazpacho', ink.warn); leaf(mid[0][0], 202, '(cold!)', ink.warn);
        leaf(mid[1][0] - E * 0.09, 130, 'fish'); leaf(mid[1][0] + E * 0.09, 130, 'meat');
        leaf(mid[1][0] - E * 0.09, 152, 'cod'); leaf(mid[1][0] - E * 0.09, 168, 'salmon'); leaf(mid[1][0] + E * 0.09, 152, 'lamb'); leaf(mid[1][0] + E * 0.09, 168, 'beef');
        leaf(mid[2][0], 140, 'cheese-'); leaf(mid[2][0], 154, 'cake'); leaf(mid[2][0], 172, 'sorbet');
        out.push(<L key="m1" plain c={ink.line} sw={1} p={[[mid[1][0], 102], [mid[1][0] - E * 0.09, 120]]} />);
        out.push(<L key="m2" plain c={ink.line} sw={1} p={[[mid[1][0], 102], [mid[1][0] + E * 0.09, 120]]} />);
        out.push(<T key="foot" x={E / 2} y={232} c={ink.muted}>attributes sit where they are shared</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D17 schedules */

export function SchedulesFigure() {
  const rows = [['focused', [1, 1, 1, 1, 1, 1]], ['interleaved', [1, 0, 0, 0, 0, 0, 0, 0, 0]], ['small store', [1, 0, 0]], ['own answers', [1, 2, 2, 2, 2, 2, 2, 2, 2]]];
  return <Figure id="schedules">
    <Canvas label="One epoch of each schedule as a row of blocks. Focused: only the new dish's facts, repeated. Interleaved: the new facts with all 24 old facts. Small store: the new facts with the facts of two old dishes drawn at random. Own answers: the new facts with the old questions, answered by the network itself before it learned the new dish." height={194}>
      {E => {
        const out = [], x0 = 96, bw = Math.min(16, (E - x0 - 6) / 9);
        rows.forEach(([n, blocks], i) => {
          const y = 12 + i * 34;
          out.push(<T key={n} x={x0 - 6} y={y + 12} a="end" c={ink.text}>{n}</T>);
          blocks.forEach((b, j) => out.push(<R key={`${n}${j}`} x={x0 + j * bw} y={y} w={bw - 2} h={16} c={b === 1 ? ink.warn : b === 2 ? ink.model : ink.neutral} fill={b === 1 ? ink.warn : b === 2 ? ink.model : ink.neutral} o={0.55} r={1.5} />));
        });
        out.push(<T key="k" x={4} y={152} a="start" c={ink.warn}>red: new</T>);
        out.push(<T key="k2" x={4} y={168} a="start" c={ink.neutral}>grey: old facts</T>);
        out.push(<T key="k3" x={4} y={184} a="start" c={ink.model}>lavender: own answers</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D18 complementary learning systems */

/** The hippocampus as it projects onto the side of the brain (BrainLateral's frame), on the inner face of the temporal lobe. */
const HIPPO_PATCH = [[50, 61], [60, 58.5], [71, 55.5], [80, 51], [85, 47], [84, 52], [75, 57.5], [62, 61.5], [52, 63.5]];

export function ClsFigure() {
  return <Figure id="cls">
    <Canvas label="Complementary learning systems drawn on the brain, seen from the left side, frontal pole at the left. The hippocampus, drawn dashed in lavender because it lies on the inner face of the temporal lobe, is the fast store: a new event is written into it at once, with one exposure and sparse codes. From it, lavender arrows run out to three places on the neocortex: replay, mostly during sleep, of stored events mixed with old knowledge. The neocortex, the slow learner, changes a little at each replay and comes to hold the shared structure; questions are answered from it, or from the fast store while a new item is not yet absorbed. The hybrid rival on this page is the fast store alone, with the slow learner frozen." height={E => 70 + 104 * Math.min(1.7, (E - 20) / 122) + 72}>
      {E => {
        const out = [], s = Math.min(1.7, (E - 20) / 122), bt = { x: E / 2 - 60 * s, y: 70, scale: s }, B = q => place(q, bt);
        out.push(<Units key="brain"><BrainLateral at={bt} />
          <g transform={transform(bt)}><path d={smooth(HIPPO_PATCH, true)} fill={ink.model} fillOpacity={0.35} stroke={ink.model} strokeDasharray="2 1.6" strokeWidth={1.3} vectorEffect="non-scaling-stroke" /></g>
        </Units>);
        // replay: from the hippocampus out to the cortex
        const h0 = B([68, 57]);
        [[24, 26], [62, 20], [100, 34]].forEach(([x, y], i) => {
          const t = B([x, y]), mid = [(h0[0] + t[0]) / 2 + (i - 1) * 6, Math.min(h0[1], t[1]) - 10 * s];
          out.push(<L key={`rp${i}`} c={ink.model} sw={1.6} head={4.5} p={[h0, mid, t]} />);
        });
        // a new event comes in; answers go out
        const hin = B([62, 62]);
        out.push(<L key="ev" c={ink.warn} sw={1.4} head={4.5} p={[[hin[0] - 46 * s, bt.y + 104 * s + 8], [hin[0] - 3, hin[1] + 3]]} />);
        out.push(<T key="evt" x={hin[0] - 46 * s} y={bt.y + 104 * s + 22} c={ink.warn}>new event</T>);
        const fr = B([10, 36]);
        out.push(<L key="ans" c={ink.text} sw={1.2} head={4} p={[[fr[0] + 2, fr[1]], [4, fr[1] + 22]]} />);
        out.push(<T key="anst" x={4} y={fr[1] + 36} a="start" c={ink.text}>answers</T>);
        // names
        out.push(<T key="sl" x={E / 2} y={14} c={ink.E} b>slow learner: neocortex</T>);
        out.push(<T key="sl2" x={E / 2} y={28} c={ink.E}>small changes, shared structure</T>);
        out.push(<T key="rp" x={E - 4} y={46} a="end" c={ink.model}>replay, mostly in sleep</T>);
        const hp = B([82, 53]);
        out.push(<L key="hpl" plain c={ink.model} sw={1} p={[hp, [E - 24, bt.y + 104 * s + 4]]} />);
        out.push(<T key="fs" x={E - 4} y={bt.y + 104 * s + 16} a="end" c={ink.model} b>fast store:</T>);
        out.push(<T key="fs2" x={E - 4} y={bt.y + 104 * s + 30} a="end" c={ink.model}>hippocampus</T>);
        out.push(<T key="hy" x={4} y={bt.y + 104 * s + 52} a="start" c={ink.muted}>hybrid rival: the fast store</T>);
        out.push(<T key="hy2" x={4} y={bt.y + 104 * s + 65} a="start" c={ink.muted}>alone, slow learner frozen</T>);
        return out;
      }}
    </Canvas>
    <p className="mem-caption-note">Schematic: the brain's outline after an atlas view; the hippocampus is drawn where it lies under the surface of the temporal lobe, and the replay arrows stand for many pathways, not three.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D19 the engineer's decision chain */

export function DecisionFigure() {
  const rows = [['hold', 'delay activity? yes → wipe it;', 'no → ping before calling it lost'], ['recall', 'measure how similar items are;', 'beat the lookup; separate them'], ['add a fact', 'interleave, replay, or keep a', 'fast store beside the learner']];
  return <Figure id="decision">
    <Canvas label="The engineer's decision chain. First ask which task: holding, recalling an event or adding a fact. For holding: is there delay activity? If yes, a wipe tests whether the item depends on it; if no, probe with a ping before calling it lost. For recalling: measure how similar the stored items are, keep the lookup as the rival, and separate or index similar items. For adding a fact: interleave, replay, or keep a fast store beside the slow learner. Under all: a model's success supports a mechanism; it does not prove the brain uses it." height={330}>
      {E => {
        const out = [], cx = E / 2;
        out.push(<R key="q" x={cx - 70} y={4} w={140} h={28} c={ink.text} r={4} />);
        out.push(<T key="qt" x={cx} y={22} c={ink.text}>which task?</T>);
        rows.forEach(([h, a, b], i) => {
          const y = 44 + i * 78;
          out.push(<L key={`a${i}`} c={ink.neutral} p={[[12, i ? y - 14 : 32], [12, y + 22]]} />);
          out.push(<R key={`b${i}`} x={20} y={y} w={E - 24} h={68} c={i === 0 ? ink.E : ink.line} r={4} />);
          out.push(<T key={`h${i}`} x={28} y={y + 18} a="start" c={ink.text} b>{h}</T>);
          out.push(<T key={`l${i}`} x={28} y={y + 38} a="start" c={ink.neutral}>{a}</T>);
          out.push(<T key={`m${i}`} x={28} y={y + 56} a="start" c={ink.neutral}>{b}</T>);
        });
        out.push(<T key="f1" x={cx} y={290} c={ink.muted}>a model that works supports a</T>);
        out.push(<T key="f2" x={cx} y={306} c={ink.muted}>mechanism; it does not show</T>);
        out.push(<T key="f3" x={cx} y={322} c={ink.muted}>that the brain uses it</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { WM };
