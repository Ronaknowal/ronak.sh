import { useId } from 'react';
import { C, Canvas, Figure, fixed, ink, L, R, T, Tc, Units } from './InfoShared.jsx';
import { place, smooth, tone, line } from '../anatomy/index.js';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { CortexSlab, cortexPoint } from '../anatomy/CortexSlab.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { Monitor, monitorPoint, Enclosure } from '../anatomy/Chip.jsx';
import { HeadLateral, scalpPoints } from '../anatomy/Head.jsx';
import { ScalpElectrode } from '../anatomy/ScalpElectrode.jsx';
import { Hand } from '../anatomy/Hand.jsx';
import { OpAmp, ADC } from '../anatomy/CircuitSymbols.jsx';
import { MEANS, N_S, entropy, exactTable, miOfTable, rng } from '../../../data/neuro-information-model.js';

/* The physical set-ups of the lesson Neural Information Measures and Communication Metrics, drawn as the
 * things themselves (full pass, Dec 2026): the recording session (a head-fixed mouse before a screen, the
 * electrode beside one cell, the window that turns spikes into a count), the sleeper carriage of the
 * stand-in, the channel read two ways (knocks and a cell), and the speller as it is used (a person before
 * the screen, scalp electrodes, amplifier, converter and computer).  Shared parts come from the anatomy
 * kit; nothing here changes the kit. */

const f = (v, d = 2) => fixed(v, d);
const SIGNALS = Array.from({ length: N_S }, (_, i) => i + 1);
const sub = (base, s) => <>{base}<tspan baselineShift="sub" fontSize="72%">{s}</tspan></>;

/** A round grating patch (stripes at `angle` degrees) of radius r, centred at (x, y), in units. */
function Grating({ x, y, r, angle, colour = tone.outline, ring = tone.outline, ringWidth = 0.9, bars = 4 }) {
  // each stripe is the chord of the circle at its offset, so nothing is drawn outside the patch (no clip needed)
  const a = angle * Math.PI / 180, inner = r * 0.94;
  const stripes = Array.from({ length: 2 * bars - 1 }, (_, i) => {
    const d = (i - bars + 1) * (r / bars), h = Math.sqrt(Math.max(0, inner * inner - d * d));
    const cx = x + d * Math.cos(a + Math.PI / 2), cy = y + d * Math.sin(a + Math.PI / 2);
    return `M${(cx - h * Math.cos(a)).toFixed(2)} ${(cy - h * Math.sin(a)).toFixed(2)}L${(cx + h * Math.cos(a)).toFixed(2)} ${(cy + h * Math.sin(a)).toFixed(2)}`;
  }).join('');
  return <g>
    <circle cx={x} cy={y} r={r} fill={tone.fluid} stroke="none" />
    <path d={stripes} fill="none" stroke={colour} strokeWidth={(r / bars) * 0.5} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={ring} {...line(ringWidth)} />
  </g>;
}
const ANGLE = i => i * 22.5; // the eight orientations drawn for the eight stimuli [choice of drawing]

/* ------------------------------------------------------------------ D1 the recording session */
export function ExperimentFigure() {
  const slabClip = `ninfo-slab-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const r = rng(5), mu = MEANS[4] / 0.25; // the cell's rate under stimulus 5 (knocks per s in the stand-in)
  const spikes = []; let s = 0;
  for (;;) { s += -Math.log(Math.max(r.next(), 1e-12)) / (mu * 0.9); if (s > 0.4) break; spikes.push(s); }
  const inWin = spikes.filter(t => t >= 0.05 && t < 0.3).length;
  return <Figure id="experiment">
    <Canvas label={`Schematic recording session. Top: the stimulus set, eight gratings at eight orientations; stimulus 5 is shown. Middle: a head-fixed mouse faces the screen showing stimulus 5; a fine wire electrode enters the brain through a window in the skull. Zoom: in the cortex, the bare tip of the insulated wire sits beside one pyramidal cell and records its spikes. Bottom: one trial's spikes; the shaded window turns them into one count, here K = ${inWin}. The trial is repeated many times for every stimulus, in random order.`} max={300} height={412}>
      {E => {
        const out = [];
        // the stimulus set
        out.push(<T key="st" x={2} y={10} a="start" c={ink.neutral}>stimulus set: 8 gratings</T>);
        const gw = (E - 8) / 8;
        out.push(<Units key="set">{SIGNALS.map((n, i) => <Grating key={i} x={4 + gw * (i + 0.5)} y={27} r={Math.min(7.5, gw * 0.4)} angle={ANGLE(i)} colour={i === 4 ? ink.line : tone.outline} ring={i === 4 ? ink.line : tone.outline} ringWidth={i === 4 ? 1.8 : 0.9} />)}</Units>);
        SIGNALS.forEach((n, i) => out.push(<T key={`sn${i}`} x={4 + gw * (i + 0.5)} y={48} c={i === 4 ? ink.line : ink.axis}>{`${n}`}</T>));
        // the session: screen, mouse, electrode
        const mon = { x: 4, y: 72, scale: 1 }, mw = 58;
        const mouse = { x: 78, y: 142, scale: 0.85 };
        const screen = monitorPoint('screen', { ...mon }, { w: mw });
        const win = rodentPoint('window', mouse), eye = rodentPoint('eye', mouse);
        const tip = [win[0], win[1] + 3.2];
        out.push(<Units key="rig">
          <Monitor at={mon} w={mw} trace={false} />
          <Grating x={screen[0]} y={screen[1]} r={13} angle={ANGLE(4)} colour={ink.line} ring={ink.line} ringWidth={1.2} bars={5} />
          <Rodent at={mouse} species="mouse" headplate clampTo={[44, -50]} />
          <Microwire at={{ x: tip[0], y: tip[1], scale: 0.3 }} length={100} bare={10} />
        </Units>);
        out.push(<L key="look" c={ink.line} sw={1.1} dash="3 3" head={4} p={[[mon.x + mw + 3, screen[1] + 2], [eye[0] - 5, eye[1]]]} />);
        out.push(<T key="shown" x={mon.x} y={mon.y - 6} a="start" c={ink.line}>shown: stimulus 5</T>);
        const wireTop = [tip[0], tip[1] - 100 * 0.3];
        out.push(<T key="el" x={wireTop[0]} y={wireTop[1] - 6} c={ink.neutral}>electrode</T>);
        out.push(<T key="ms" x={E - 2} y={102} a="end" c={ink.muted}>head-fixed mouse</T>);
        // the zoom: the electrode tip beside one cell, in the cortex
        const zx = Math.max(E - 150, 70), zy = 176, zw = E - zx - 4, zd = 68;
        out.push(<L key="z1" plain c={ink.axis} sw={0.9} dash="2 3" p={[[win[0] - 1.5, win[1] + 2], [zx, zy]]} />);
        out.push(<L key="z2" plain c={ink.axis} sw={0.9} dash="2 3" p={[[win[0] + 1.5, win[1] + 2], [zx + zw, zy]]} />);
        const cell = cortexPoint('II/III', { x: zx, y: zy }, { width: zw, depth: zd, white: 0, x: zw * 0.42 });
        const soma = [cell[0], cell[1] + 8];
        out.push(<Units key="zoom">
          <CortexSlab at={{ x: zx, y: zy }} width={zw} depth={zd} white={0} texture={0.6} clear={[[zw * 0.2, 0, zw * 0.95, zd]]} />
          <clipPath id={slabClip}><path d={`M${zx} ${zy}H${zx + zw}V${zy + zd}H${zx}Z`} /></clipPath>
          <g clipPath={`url(#${slabClip})`}><Pyramidal at={{ x: soma[0], y: soma[1], scale: 0.34 }} apical={55} length={40} somaFill={ink.line} /></g>
          <Microwire at={{ x: soma[0] + 6.5, y: soma[1] - 1, scale: 0.42, rotate: 14 }} length={70} bare={9} />
        </Units>);
        out.push(<T key="zc" x={zx - 4} y={zy + 20} a="end" c={ink.neutral}>one cell</T>);
        out.push(<T key="zc2" x={zx - 4} y={zy + 33} a="end" c={ink.muted}>and the bare</T>);
        out.push(<T key="zc3" x={zx - 4} y={zy + 46} a="end" c={ink.muted}>electrode tip</T>);
        out.push(<T key="sch" x={2} y={zy + zd - 2} a="start" c={ink.muted}>schematic</T>);
        // one trial
        const top = 276, left = 8, right = E - 8, px = t => left + ((right - left) * t) / 0.4;
        out.push(<T key="tr" x={2} y={top - 12} a="start" c={ink.neutral}>one trial: the recorded spikes</T>);
        out.push(<R key="win" x={px(0.05)} y={top} w={px(0.3) - px(0.05)} h={30} r={0} c={ink.line} fill={ink.line} o={0.1} dash="3 3" />);
        out.push(<L key="base" plain c={ink.axis} sw={1.2} p={[[left, top + 15], [right, top + 15]]} />);
        spikes.forEach((t, i) => out.push(<L key={`sp${i}`} plain c={ink.text} sw={1.6} p={[[px(t), top + 3], [px(t), top + 27]]} />));
        [0, 0.1, 0.2, 0.3, 0.4].forEach(t => out.push(<Tc key={`tt${t}`} x={px(t)} y={top + 44} c={ink.axis} lo={1} hi={E - 1}>{`${t}`}</Tc>));
        out.push(<T key="tl" x={E - 2} y={top + 58} a="end" c={ink.muted}>time after the stimulus (s)</T>);
        out.push(<T key="wl" x={px(0.05)} y={top + 74} a="start" c={ink.line}>{`window Δt: count K = ${inWin}`}</T>);
        // repeats
        out.push(<T key="rp" x={2} y={top + 100} a="start" c={ink.neutral}>repeated: {sub('N', 'tr')} trials of each stimulus,</T>);
        out.push(<T key="rp2" x={2} y={top + 114} a="start" c={ink.muted}>random order → one count per trial</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D2 the sleeper carriage */
export function PartitionFigure() {
  // one try of signal 5: knocks made, some drowned, rattle knocks added
  const made = [0.12, 0.42, 0.70, 0.98, 1.27, 1.55, 1.83], drowned = [1, 4], rattle = [0.58, 1.66];
  const heard = made.length - drowned.length + rattle.length;
  return <Figure id="partition">
    <Canvas label={`A sleeper carriage cut open along its side: two compartments, each with a window and a berth, divided by a partition. In the left compartment the sender's hand knocks signal 5 on the partition, ${made.length} knocks in the window; ${drowned.length} are drowned by the noise of the wheels on the rails, and the rattle adds ${rattle.length} that nobody made. The listener in the right compartment, head against the partition, hears ${heard} in a 2-second window.`} max={300} height={312}>
      {E => {
        const out = [], mid = E / 2, top = 38, floor = 134, roof = 16, rail = 162;
        // body, roof and floor; the partition in the middle
        const body = [[4, floor], [4, top + 6], [10, top - 4], [mid, top - roof + 6], [E - 10, top - 4], [E - 4, top + 6], [E - 4, floor]];
        out.push(<Units key="car">
          <path d={`${smooth(body.slice(1, -1))}`} fill="none" stroke={tone.outline} {...line(1.3)} />
          <path d={`M4 ${floor}L4 ${top + 6}M${E - 4} ${top + 6}L${E - 4} ${floor}M2 ${floor}L${E - 2} ${floor}M2 ${floor + 5}L${E - 2} ${floor + 5}`} fill="none" stroke={tone.outline} {...line(1.2)} />
          {/* windows with curtains, one per compartment */}
          {[mid / 2, mid + mid / 2].map((cx, i) => <g key={i}>
            <rect x={cx - 22} y={top + 8} width={44} height={26} rx={4} fill={tone.fluid} stroke={tone.outline} {...line(1)} />
            <path d={`M${cx - 22} ${top + 9}q7 8 0 24M${cx + 22} ${top + 9}q-7 8 0 24`} fill={tone.skinNear} stroke={tone.faint} {...line(0.7)} />
          </g>)}
          {/* berths */}
          {[[10, mid - 10], [mid + 10, E - 10]].map(([a, b], i) => <g key={`b${i}`}>
            <rect x={a} y={floor - 22} width={b - a} height={9} rx={3} fill={tone.skinNear} stroke={tone.outline} {...line(0.9)} />
            <path d={`M${a + 2} ${floor - 13}V${floor}M${b - 2} ${floor - 13}V${floor}`} fill="none" stroke={tone.faint} {...line(0.9)} />
          </g>)}
          {/* the partition, a panel from floor to roof */}
          <rect x={mid - 3} y={top - roof + 8} width={6} height={floor - top + roof - 8} fill={tone.bone} stroke={tone.outline} {...line(1)} />
          {/* underframe, bogies and wheels on the rail */}
          {[E * 0.2, E * 0.8].map((bx, i) => <g key={`bo${i}`}>
            <rect x={bx - 26} y={floor + 6} width={52} height={7} rx={2} fill={tone.grey} stroke={tone.outline} {...line(0.9)} />
            {[-15, 15].map(dx => <g key={dx}>
              <circle cx={bx + dx} cy={rail - 9} r={9} fill={tone.bone} stroke={tone.outline} {...line(1.1)} />
              <circle cx={bx + dx} cy={rail - 9} r={2.2} fill={tone.outline} stroke="none" />
              <path d={`M${bx + dx - 9} ${rail - 9}h18M${bx + dx} ${rail - 18}v18`} fill="none" stroke={tone.faint} {...line(0.6)} />
            </g>)}
          </g>)}
          <path d={`M2 ${rail}L${E - 2} ${rail}`} fill="none" stroke={tone.outline} {...line(2)} />
          {Array.from({ length: Math.floor((E - 8) / 14) }, (_, i) => <path key={`sl${i}`} d={`M${6 + i * 14} ${rail + 1}h8v3h-8z`} fill={tone.grey} stroke="none" />)}
          {/* the sender's hand knocking on the partition */}
          <Hand at={{ x: mid - 40, y: top + 62, scale: 0.85, rotate: 90 }} grip={1} />
          {/* the listener's head against the partition, facing it */}
          <HeadLateral at={{ x: mid + 8, y: top + 22, scale: 0.21 }} showJaw={false} />
        </Units>);
        out.push(<T key="lt" x={6} y={top - roof - 2} a="start" c={ink.neutral}>sender</T>);
        out.push(<T key="rt" x={E - 6} y={top - roof - 2} a="end" c={ink.neutral}>listener</T>);
        out.push(<T key="pt" x={mid} y={top - roof - 2} c={ink.muted}>partition</T>);
        // knocks: amber arrows onto the partition, the drowned ones crossed
        made.slice(0, 4).forEach((t, i) => {
          const y = top + 40 + i * 6.5, lost = drowned.includes(i);
          out.push(<L key={`k${i}`} c={lost ? ink.warn : ink.line} sw={1.2} head={3.6} p={[[mid - 16, y], [mid - 4, y]]} />);
        });
        out.push(<T key="sg" x={6} y={top + 46} a="start" c={ink.line}>signal 5:</T>);
        out.push(<T key="sg2" x={6} y={top + 59} a="start" c={ink.line}>set speed</T>);
        // the noise from the wheels rising into the carriage
        [E * 0.2 - 15, E * 0.2 + 15, E * 0.8 - 15, E * 0.8 + 15].forEach((x, i) => out.push(<L key={`n${i}`} plain c={ink.muted} sw={1} dash="2 2" p={[[x - 3, rail - 22], [x, rail - 27], [x + 3, rail - 22]]} />));
        out.push(<T key="rat" x={6} y={rail + 18} a="start" c={ink.muted}>wheels: noise</T>);
        // the listener's 2 s window, drawn under the carriage
        const wl = mid + 4, wr = E - 6, wy = rail + 38, px = t => wl + ((wr - wl) * t) / 2;
        out.push(<T key="w2" x={wr} y={wy - 16} a="end" c={ink.line}>listener's 2 s window</T>);
        out.push(<R key="win" x={wl} y={wy - 10} w={wr - wl} h={20} r={0} c={ink.line} dash="3 3" fill={ink.line} o={0.07} />);
        made.forEach((t, i) => { if (!drowned.includes(i)) out.push(<L key={`h${i}`} plain c={ink.text} sw={1.5} p={[[px(t), wy - 7], [px(t), wy + 7]]} />); });
        rattle.forEach((t, i) => out.push(<L key={`r${i}`} plain c={ink.warn} sw={1.5} dash="2 2" p={[[px(t), wy - 7], [px(t), wy + 7]]} />));
        out.push(<T key="hd" x={wr} y={wy + 24} a="end" c={ink.text}>{`heard: ${heard}`}</T>);
        out.push(<T key="dr" x={6} y={wy - 2} a="start" c={ink.warn}>{`× ${drowned.length} knocks drowned`}</T>);
        out.push(<T key="ad" x={6} y={wy + 12} a="start" c={ink.warn}>{`¦ ${rattle.length} added (dashed)`}</T>);
        // mapping
        const y0 = rail + 82;
        [['signal', 'stimulus'], ['knocks heard', 'spike count K'], ['practice tries', 'trials'], ['rattle', 'trial-to-trial noise']].forEach(([a, b], i) => {
          out.push(<T key={`m${i}`} x={2} y={y0 + i * 14} a="start" c={ink.neutral}>{a}</T>);
          out.push(<T key={`mn${i}`} x={E - 2} y={y0 + i * 14} a="end" c={ink.muted}>{b}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D3 the channel, read two ways, and the two circles */
export function ChannelFigure() {
  const T21 = exactTable();
  const P = T21.map(r => r.map(x => x / N_S));
  const hS = 3, hK = entropy(P[0].map((_, j) => P.reduce((a, r) => a + r[j], 0))), mi = miOfTable(P);
  return <Figure id="channel">
    <Canvas label={`The same channel drawn twice. Knocks: the sender's hand knocks a signal, the wheels add noise, the listener counts the knocks heard, and a reader turns the count into a guess. A cell: a grating is shown, the noisy cell fires, its spikes are counted in a window, and a decoder turns the count into a guess. Below, two circles: the uncertainty of the signal, ${f(hS, 0)} bits, and of the count, ${f(hK)} bits; their overlap is the mutual information, ${f(mi)} bits; ${f(hS - mi)} bits of the signal stay unknown after a count.`} max={300} height={318}>
      {E => {
        const out = [], step = (E - 16) / 4, xs = [0, 1, 2, 3, 4].map(i => 10 + i * step), rows = [30, 92];
        ['S', 'noise', 'K', 'reader', 'Ŝ'].forEach((name, i) => out.push(<T key={`h${i}`} x={xs[i]} y={10} c={i === 1 ? ink.warn : i === 3 ? ink.own : ink.text} b>{name}</T>));
        rows.forEach((y, r) => [0, 1, 2, 3].forEach(i => out.push(<L key={`a${r}${i}`} c={ink.rule} sw={1.1} head={4} p={[[xs[i] + 13, y], [xs[i + 1] - 13, y]]} />)));
        // knocks row
        const y1 = rows[0], y2 = rows[1];
        out.push(<Units key="row1">
          <Hand at={{ x: 2, y: y1 + 3, scale: 0.52, rotate: 90 }} grip={1} />
          <circle cx={xs[1]} cy={y1} r={8} fill={tone.bone} stroke={tone.outline} {...line(1)} />
          <circle cx={xs[1]} cy={y1} r={2} fill={tone.outline} stroke="none" />
          <path d={`M${xs[1] - 12} ${y1 + 9}H${xs[1] + 12}`} fill="none" stroke={tone.outline} {...line(1.4)} />
        </Units>);
        [-4, 0, 4].forEach((d, i) => out.push(<L key={`tk${i}`} plain c={ink.text} sw={1.4} p={[[xs[2] + d - 3, y1 - 7], [xs[2] + d - 3, y1 + 7]]} />));
        out.push(<L key="tk4" plain c={ink.text} sw={1.4} p={[[xs[2] - 9, y1 + 4], [xs[2] + 5, y1 - 4]]} />);
        const bars = [0.05, 0.15, 0.3, 0.3, 0.15, 0.05];
        const barsAt = (k, x, y) => bars.forEach((v, i) => out.push(<R key={`${k}${i}`} x={x - 9 + i * 3} y={y + 7 - 28 * v} w={2.4} h={28 * v} r={0} c={ink.own} fill={ink.own} o={0.6} sw={0.6} />));
        barsAt('rb', xs[3], y1);
        out.push(<T key="g1" x={xs[4]} y={y1 + 4} c={ink.text}>5?</T>);
        out.push(<T key="l1" x={2} y={y1 + 24} a="start" c={ink.muted}>knock</T>);
        out.push(<T key="l2" x={xs[1]} y={y1 + 24} c={ink.muted}>wheels</T>);
        out.push(<T key="l3" x={xs[2]} y={y1 + 24} c={ink.muted}>heard</T>);
        out.push(<T key="l4" x={xs[3]} y={y1 + 24} c={ink.muted}>odds</T>);
        out.push(<T key="l5" x={E - 2} y={y1 + 24} a="end" c={ink.muted}>guess</T>);
        // cell row
        out.push(<Units key="row2">
          <Grating x={xs[0]} y={y2} r={8} angle={ANGLE(4)} colour={ink.line} ring={ink.line} />
          <Pyramidal at={{ x: xs[1] + 1, y: y2 + 3, scale: 0.2 }} apical={52} length={28} />
        </Units>);
        out.push(<L key="nz" plain c={ink.warn} sw={1} dash="2 2" p={[[xs[1] + 6, y2 - 10], [xs[1] + 9, y2 - 13], [xs[1] + 12, y2 - 10]]} />);
        out.push(<R key="kw" x={xs[2] - 11} y={y2 - 8} w={22} h={16} r={0} c={ink.line} dash="2 2" fill={ink.line} o={0.08} sw={1} />);
        [-7, -3, 2, 6].forEach((d, i) => out.push(<L key={`sk${i}`} plain c={ink.text} sw={1.4} p={[[xs[2] + d, y2 - 6], [xs[2] + d, y2 + 6]]} />));
        barsAt('db', xs[3], y2);
        out.push(<T key="g2" x={xs[4]} y={y2 + 4} c={ink.text}>5?</T>);
        out.push(<T key="m1" x={2} y={y2 + 24} a="start" c={ink.muted}>grating</T>);
        out.push(<T key="m2" x={xs[1]} y={y2 + 24} c={ink.muted}>cell</T>);
        out.push(<T key="m3" x={xs[2]} y={y2 + 24} c={ink.muted}>count</T>);
        out.push(<T key="m4" x={xs[3]} y={y2 + 24} c={ink.muted}>decoder</T>);
        out.push(<T key="m5" x={E - 2} y={y2 + 24} a="end" c={ink.muted}>guess</T>);
        // the circles
        const cy = 208, r = 52, cx1 = E / 2 - 30, cx2 = E / 2 + 30;
        const disc = x => Array.from({ length: 72 }, (_, i) => [x + r * Math.cos(i * Math.PI / 36), cy + r * Math.sin(i * Math.PI / 36)]);
        out.push(<L key="c1" plain close c={ink.neutral} sw={1.6} p={disc(cx1)} />);
        out.push(<L key="c2" plain close c={ink.rule} sw={1.6} p={disc(cx2)} />);
        out.push(<T key="o1" x={cx1 - 26} y={cy - 4} c={ink.neutral}>H(S|K)</T>);
        out.push(<T key="o1b" x={cx1 - 26} y={cy + 10} c={ink.neutral}>{f(hS - mi)}</T>);
        out.push(<T key="om" x={E / 2} y={cy - 4} c={ink.line} b>MI</T>);
        out.push(<T key="omb" x={E / 2} y={cy + 10} c={ink.line} b>{f(mi)}</T>);
        out.push(<T key="o2" x={cx2 + 26} y={cy - 4} c={ink.rule}>H(K|S)</T>);
        out.push(<T key="o2b" x={cx2 + 26} y={cy + 10} c={ink.rule}>{f(hK - mi)}</T>);
        out.push(<T key="hs" x={cx1 - r + 4} y={cy + r + 16} a="start" c={ink.neutral}>{`H(S) = ${f(hS, 0)} bits`}</T>);
        out.push(<T key="hk" x={cx2 + r - 4} y={cy + r + 30} a="end" c={ink.rule}>{`H(K) = ${f(hK)} bits`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D11a the speller in use */
/** Point `i` of the head's outline, with the angle of its outward normal (degrees, y down). */
function scalpAt(i) {
  const P = scalpPoints, a = P[i - 1], b = P[i + 1], q = P[i];
  const tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty);
  return { q, normal: Math.atan2(tx / n, -ty / n) * 180 / Math.PI };
}
export function SpellerRigFigure() {
  return <Figure id="speller-rig">
    <Canvas label="The speller in use, schematic. A person sits facing a screen showing the grid of keys; one row of keys is lit. Cup electrodes on the back and top of the scalp record the EEG. Their leads run to an amplifier and an analogue-to-digital converter, then to a computer. In the computer the transducer turns the recorded response to each flash into a score for each key; after the last repetition the control interface takes the key with the highest score and types it on the screen." max={300} height={252}>
      {E => {
        const out = [], wide = E >= 280, sh = wide ? 0.56 : 0.4, mw = wide ? 72 : 56;
        const mon = { x: 4, y: 36 }, head = { x: mw + (wide ? 28 : 12), y: 34, scale: sh }, H = q => place(q, head);
        const eye = H([5, 62]), screen = monitorPoint('screen', mon, { w: mw }), base = monitorPoint('base', mon, { w: mw });
        const cups = [11, 12, 13].map(scalpAt);
        const ampX = E - 84, ampY = 58, adcX = ampX + 42, comp = { x: E - 80, y: 104 }, cw = 62, ch = 44;
        out.push(<Units key="rig">
          <Monitor at={mon} w={mw} trace={false} />
          <HeadLateral at={head} showJaw={false} />
          {cups.map(({ q, normal }, i) => { const [x, y] = H(q); return <ScalpElectrode key={i} at={{ x, y, rotate: normal + 90, scale: 0.75 }} colour={ink.line} lead={[[2, -5], [5, -9], [9, -11]]} />; })}
          <OpAmp at={{ x: ampX, y: ampY }} w={26} h={26} kind="inamp" />
          <ADC at={{ x: adcX, y: ampY }} w={34} h={22} />
          <Enclosure at={{ ...comp, scale: cw / 100 }} w={100} h={ch * 100 / cw} />
        </Units>);
        // the grid on the screen: 4 rows of 7 keys, one row lit
        const gx0 = mon.x + mw * 0.08, gy0 = mon.y + mw * 0.06, gw = mw * 0.84 / 7, gh = mw * 0.5 / 4;
        for (let rr = 0; rr < 4; rr += 1) for (let cc = 0; cc < 7; cc += 1) out.push(<R key={`g${rr}${cc}`} x={gx0 + cc * gw + 0.6} y={gy0 + rr * gh + 0.6} w={gw - 1.2} h={gh - 1.2} r={0.5} c={rr === 1 ? ink.line : ink.axis} fill={rr === 1 ? ink.line : 'none'} o={0.45} sw={0.7} />);
        out.push(<T key="ml" x={mon.x} y={mon.y - 8} a="start" c={ink.neutral}>{wide ? 'screen: a row flashes' : 'screen'}</T>);
        out.push(<L key="see" c={ink.line} sw={1.1} dash="3 3" head={4} p={[[mon.x + mw + 2, screen[1]], [eye[0] - 3, eye[1]]]} />);
        // leads from the cups to the amplifier
        cups.forEach(({ q, normal }, i) => {
          const [x, y] = H(q), n = normal * Math.PI / 180, o = [x + 9 * Math.cos(n), y + 9 * Math.sin(n)];
          out.push(<L key={`ld${i}`} plain c={ink.line} sw={1} p={[o, [ampX - 2, ampY - 9 + i * 3]]} />);
        });
        out.push(<T key="cu" x={E - 2} y={14} a="end" c={ink.line}>cup electrodes (EEG)</T>);
        out.push(<L key="a2d" plain c={tone.outline} sw={1.2} p={[[ampX + 26, ampY], [adcX, ampY]]} />);
        out.push(<T key="al" x={ampX + 4} y={ampY + 28} c={ink.neutral}>amplifier</T>);
        out.push(<T key="dl" x={adcX + 17} y={ampY - 16} c={ink.neutral}>ADC</T>);
        out.push(<L key="d2c" c={tone.outline} sw={1.2} head={4} p={[[adcX + 17, ampY + 11], [adcX + 17, comp.y - 2]]} />);
        // the computer's two modules (the names Thompson et al. 2014 use)
        const ty = comp.y + ch + 18;
        if (wide) out.push(<T key="c0" x={comp.x - 4} y={comp.y + 26} a="end" c={ink.neutral}>computer</T>);
        out.push(<T key="c1" x={E - 2} y={ty} a="end" c={ink.own}>{wide ? 'transducer:' : 'computer: transducer,'}</T>);
        out.push(<T key="c2" x={E - 2} y={ty + 13} a="end" c={ink.neutral}>a score per key</T>);
        out.push(<T key="c3" x={E - 2} y={ty + 31} a="end" c={ink.own}>control interface:</T>);
        out.push(<T key="c4" x={E - 2} y={ty + 44} a="end" c={ink.neutral}>types the top key</T>);
        // the chosen key back to the screen
        const back = ty + 40, x0 = E - 2 - 17 * 6.2 - 6;
        out.push(<L key="bk" c={ink.line} sw={1.3} head={4.5} p={[[x0, back], [base[0], back], [base[0], base[1] + mw * 0.05 + 3]]} />);
        out.push(<T key="bl" x={base[0] + 6} y={back + 16} a="start" c={ink.line}>onto the screen</T>);
        out.push(<T key="sc" x={2} y={back + 38} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
