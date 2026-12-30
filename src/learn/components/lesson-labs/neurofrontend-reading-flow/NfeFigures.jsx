import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './NfeShared.jsx';
import { line, Microwire, Neuron } from '../anatomy/index.js';
import { ADC, Capacitor, Dot, Ground, OpAmp, PseudoResistor, SelectorSwitch } from '../anatomy/CircuitSymbols.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { Headstage, headstagePoint } from '../anatomy/Chip.jsx';
import { budget, finals } from '../../../data/neuro-frontend-results.js';
import { AMP, bitsNeeded, electrode, elementFor, FLOOR, hpGain, inputReferred, ladder, LAB_T, JUMP_T, limitAt, parallelMag, recovery, sigmaQConv, SPAN_AC, stepAt, tauL, V0 } from '../../../data/neuro-frontend-model.js';

/* Drawings of the lesson Biopotential Amplifiers, Analog Front Ends and ADC Design.
 * Plotted values come from neuro-frontend-results.js (the programs' saved output) or from
 * neuro-frontend-model.js (the same arithmetic as the programs); nothing is typed in here. */

export const f1 = v => v.toFixed(1);
export const f2 = v => v.toFixed(2);
export const f3 = v => v.toFixed(3);
const minus = s => s.replace('-', '−');
const lg = Math.log10;

/** A log axis from lo to hi drawn at y between x0 and x1, with ticks at whole decades. */
function LogAxis({ lo, hi, x0, x1, y, unit, labels }) {
  const X = v => x0 + (x1 - x0) * (lg(v) - lg(lo)) / (lg(hi) - lg(lo));
  const out = [<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, y], [x1, y]]} />];
  for (let e = Math.ceil(lg(lo) - 1e-9); e <= lg(hi) + 1e-9; e += 1) {
    const v = 10 ** e;
    out.push(<L key={`t${e}`} plain c={ink.axis} sw={1} p={[[X(v), y], [X(v), y + 3]]} />);
    if (!labels || labels.includes(v)) out.push(<Tc key={`l${e}`} x={X(v)} y={y + 14} c={ink.muted} lo={x0 - 4} hi={x1 + 4}>{labels?.name?.(v) ?? String(v >= 1000 ? `${v / 1000}k` : v)}</Tc>);
  }
  out.push(<T key="u" x={x1} y={y + 28} a="end" c={ink.muted}>{unit}</T>);
  return <g>{out}</g>;
}

/* ---------------------------------------------------------------- section 1: the spice scale */

function Scale({ x, y, w, reading, warn, label }) {
  return <g>
    <L plain close c={ink.neutral} sw={1.2} p={[[x, y + 21], [x + w, y + 21], [x + w, y + 43], [x, y + 43]]} />
    <L plain close c={warn ? ink.warn : ink.adapted} sw={1.3} p={[[x + 4, y + 24], [x + w - 4, y + 24], [x + w - 4, y + 40], [x + 4, y + 40]]} />
    <T x={x + w / 2} y={y + 35.5} c={warn ? ink.warn : ink.adapted}>{reading}</T>
    <L plain c={ink.neutral} sw={2} p={[[x + 6, y + 20], [x + w - 6, y + 20]]} />
    <L plain c={ink.shared} sw={1.8} close fill={ink.fill} p={[[x + w / 2 - 16, y + 8], [x + w / 2 + 16, y + 8], [x + w / 2 + 11, y + 19], [x + w / 2 - 11, y + 19]]} />
    <T x={x + w / 2} y={y + 56} c={ink.muted}>{label}</T>
  </g>;
}

export function WorldFigure() {
  return <Figure id="world">
    <Canvas label="Schematic of the spice stall. Left: the fine scale with the brass bowl on it shows OVERLOAD. Middle: the market scale holds the bowl and reads 450 g; the pinch of saffron is below its step. Below: one display shared by four scales through a knob, the tare button, the auto-zero and the breeze." height={170} max={300}>
      {E => {
        const w = Math.min(92, (E - 12) / 2.6);
        const out = [];
        out.push(<Scale key="a" x={2} y={4} w={w} reading="OVERLOAD" warn label="fine: 50 g" />);
        out.push(<Scale key="b" x={w + 10} y={4} w={w} reading="450 g" label="market: 5 kg" />);
        const kx = 14, ky = 86;
        out.push(<C key="k" x={kx} y={ky} r={9} c={ink.adapted} fill={ink.fill} />);
        out.push(<L key="ka" c={ink.adapted} sw={1.6} p={[[kx, ky], [kx + 6, ky - 6]]} />);
        [0, 1, 2, 3].forEach(i => out.push(<C key={`d${i}`} x={kx + 22 + 8 * i} y={ky - 4} r={2.4} c={ink.neutral} fill={i === 1 ? ink.adapted : ink.fill} />));
        out.push(<T key="kn" x={kx + 56} y={ky} a="start" c={ink.neutral}>one display, four scales</T>);
        out.push(<L key="tb" plain close c={ink.adapted} sw={1.3} p={[[1, 104], [37, 104], [37, 121], [1, 121]]} />);
        out.push(<T key="tt" x={19} y={116} c={ink.adapted}>tare</T>);
        out.push(<T key="tz" x={42} y={116} a="start" c={ink.neutral}>subtracts the bowl first</T>);
        out.push(<L key="az" c={ink.adapted} sw={1.4} p={[[12, 142], [32, 132], [12, 132]]} plain />);
        out.push(<T key="azt" x={42} y={140} a="start" c={ink.neutral}>auto-zero creeps back</T>);
        out.push(<T key="br" x={42} y={162} a="start" c={ink.warn}>a breeze: the last digit dances</T>);
        out.push(<L key="bz" plain c={ink.warn} sw={1.4} p={[[4, 158], [10, 154], [16, 160], [22, 154], [28, 160], [34, 156]]} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- section 2: where the chain sits, three zoom levels */

export function DeviceFigure() {
  return <Figure id="device">
    <Canvas label="Where the recording chain sits, at three zoom levels, schematic. Top: a rat seen from the side with a chronic implant: electrodes in its brain under a cement cap, a connector on the cap, a small headstage board plugged into it, and a thin cable rising from the headstage to the computer. Middle: the headstage enlarged: a small circuit board with the electrode connector on its lower edge, the amplifier chip in the middle and the cable connector on its right edge. Bottom: inside the chip: a column of amplifiers, one per electrode, of which four are drawn; a multiplexer, a switch that connects them one after another to a single converter; and the converter, which sends out one number per sample down the cable." height={360}>
      {E => {
        const out = [], ground = 104, s1 = Math.min(1.3, (E - 30) / 190), rat = { x: 18, y: ground, scale: s1 };
        const conn = rodentPoint('connector', rat, { species: 'rat' }), hsS = 0.42, hs = { x: conn[0] - 46 * 0.42 * hsS, y: conn[1] - 30 * hsS - 5 * hsS, scale: hsS };
        const hsOut = headstagePoint('out', hs);
        out.push(<Units key="rat">
          <Rodent at={rat} species="rat" headcap />
          <Headstage at={hs} />
        </Units>);
        out.push(<L key="cab" plain c={ink.line} sw={1.4} p={[hsOut, [hsOut[0] + 16, hsOut[1] - 10], [hsOut[0] + 26, 10]]} />);
        out.push(<T key="cabT" x={hsOut[0] + 32} y={16} a="start" c={ink.neutral}>cable to the computer</T>);
        out.push(<T key="hsT" x={hsOut[0] + 2} y={hs.y - 8} a="end" c={ink.shared}>headstage</T>);
        // the cap, named above the rat's back on a leader, clear of the cable and the zoom lines
        const hc = rodentPoint('headcap', rat, { species: 'rat' }), cx = hsOut[0] + 30, cy = conn[1] - 8;
        out.push(<L key="capL" plain c={ink.muted} sw={1} p={[[cx - 3, cy - 4], [hc[0] + 3 * s1, hc[1] + 1.5 * s1]]} />);
        out.push(<T key="capT" x={cx} y={cy} a="start" c={ink.muted}>electrodes under the cap</T>);
        // the headstage enlarged
        const y2 = 140, s2 = Math.min(2.3, (E - 120) / 46), big = { x: 8, y: y2, scale: s2 }, bw = 46 * s2, bh = 30 * s2;
        const chip = headstagePoint('chip', big), outP = headstagePoint('out', big);
        out.push(<L key="z1" plain c={ink.muted} sw={0.8} dash="3 2" p={[[hs.x, hs.y + 30 * hsS], [8, y2]]} />);
        out.push(<L key="z2" plain c={ink.muted} sw={0.8} dash="3 2" p={[[hs.x + 46 * hsS, hs.y + 30 * hsS], [8 + bw, y2]]} />);
        out.push(<Units key="hs"><Headstage at={big} chipColour={ink.fill} /></Units>);
        const lx = 8 + bw + 18;
        out.push(<L key="chl" plain c={ink.shared} sw={1} p={[[chip[0] + 8, chip[1]], [lx - 4, y2 + 10]]} />);
        out.push(<T key="chT" x={lx} y={y2 + 14} a="start" c={ink.shared}>amplifier chip</T>);
        out.push(<T key="outT" x={lx} y={outP[1] + 4} a="start" c={ink.neutral}>to the cable</T>);
        // inside the chip
        const y3 = y2 + bh + 30, dh = 118, dx = 8, dw = E - 16;
        // the electrode connector is named just under it, between the two zoom lines into the chip
        out.push(<T key="inT" x={dx + 30} y={y3 - 9} a="start" c={ink.neutral}>electrode connector</T>);
        out.push(<L key="z3" plain c={ink.muted} sw={0.8} dash="3 2" p={[[chip[0] - 6, chip[1] + 5], [dx, y3]]} />);
        out.push(<L key="z4" plain c={ink.muted} sw={0.8} dash="3 2" p={[[chip[0] + 6, chip[1] + 5], [dx + dw, y3]]} />);
        // the chip's outline as a path, so that the labels inside it do not sit on a filled mark
        out.push(<L key="die" plain close c={ink.shared} sw={1.4} fill={ink.fill} p={[[dx, y3], [dx + dw, y3], [dx + dw, y3 + dh], [dx, y3 + dh]]} />);
        const ax = dx + 26, mx = dx + dw * 0.56, adcX = mx + 32, ys = [0, 1, 2, 3].map(i => y3 + 22 + i * 22);
        out.push(<Units key="in">
          {ys.map((y, i) => <OpAmp key={i} at={{ x: ax, y }} w={18} h={16} kind="buffer" stroke={ink.shared} fill={ink.fill} />)}
          {ys.map((y, i) => <path key={`w${i}`} d={`M${dx + 6} ${y}H${ax}M${ax + 18} ${y}H${mx}`} fill="none" stroke={ink.line} {...line(1.1)} />)}
          <SelectorSwitch at={{ x: mx, y: ys[0] + 33 }} len={20} throws={ys.map(y => y - ys[0] - 33)} selected={1} stroke={ink.adapted} />
          <path d={`M${mx + 20} ${ys[0] + 33}H${adcX}`} fill="none" stroke={ink.line} {...line(1.1)} />
          <ADC at={{ x: adcX, y: ys[0] + 33 }} w={30} h={24} bus busLength={Math.max(8, dx + dw - adcX - 36)} stroke={ink.adapted} />
        </Units>);
        out.push(<T key="ampT" x={dx + 4} y={y3 + dh - 6} a="start" c={ink.shared}>32 amplifiers</T>);
        out.push(<T key="muxT" x={mx + 10} y={y3 + 12} c={ink.adapted}>multiplexer</T>);
        out.push(<T key="adcT" x={adcX + 15} y={ys[0] + 33 + 28} c={ink.adapted}>converter</T>);
        out.push(<T key="codeT" x={dx + dw - 4} y={y3 + dh - 8} a="end" c={ink.neutral}>numbers out</T>);
        return out;
      }}
    </Canvas>
    <p className="nfe-caption-note">Schematic, not to scale: four of the amplifiers are drawn, and the chip's filters, which the next drawing shows, are left out here.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 2: the chain */

const CHAIN = [
  { k: 'e', name: 'electrode in tissue', size: 'spikes in µV, offset ≤ 100 mV', c: ink.shared },
  { k: 'in', name: 'differential input', size: '+ and reference; bias current', c: ink.adapted },
  { k: 'g1', name: 'first stage G_1, sets f_L', size: 'removes offset; sets the noise', c: ink.adapted },
  { k: 'f', name: 'band filter, corner f_H', size: 'before the converter', c: ink.adapted },
  { k: 'g2', name: 'second stage G_2', size: 'brings the signal to volts', c: ink.adapted },
  { k: 'm', name: 'multiplexer: 32 in turn', size: 'one slot 0.952 µs', c: ink.adapted },
  { k: 'h', name: 'hold capacitor', size: 'settles to the new channel', c: ink.adapted },
  { k: 'adc', name: 'converter: B bits, a span', size: '16 bits: 0.195 µV at input', c: ink.adapted },
];

function ChainSymbol({ k, x, y }) {
  const c = ink.adapted;
  if (k === 'e') return <Units>
    {/* a block of tissue, a neuron in it, and the electrode's bare tip beside the cell */}
    <path d={`M${x - 18} ${y - 2}Q${x} ${y - 4} ${x + 16} ${y - 2}V${y + 10}H${x - 18}Z`} fill={ink.neutral} fillOpacity={0.08} stroke={ink.muted} strokeDasharray="2 2" {...line(1)} />
    <Neuron at={{ x: x + 3, y: y + 4, scale: 0.2 }} axon={200} length={8} myelin={false} terminals={false} stroke={ink.shared} fill={ink.fill} somaFill={ink.shared} />
    <Microwire at={{ x: x - 3, y: y + 3, rotate: -29 }} length={22} bare={6} width={3} metal={ink.shared} insulation={ink.fill} stroke={ink.shared} />
  </Units>;
  if (k === 'in') return <g><T x={x - 9} y={y - 2} c={c}>+</T><T x={x - 9} y={y + 10} c={c}>−</T><L plain c={c} sw={1.4} close p={[[x - 3, y - 10], [x - 3, y + 10], [x + 13, y]]} /></g>;
  if (k === 'g1' || k === 'g2') return <g><L plain c={c} sw={1.4} close p={[[x - 8, y - 10], [x - 8, y + 10], [x + 10, y]]} />{k === 'g1' ? <><L plain c={c} sw={1.4} p={[[x - 20, y - 4], [x - 20, y + 4]]} /><L plain c={c} sw={1.4} p={[[x - 16, y - 4], [x - 16, y + 4]]} /></> : null}</g>;
  if (k === 'f') return <g><L plain close c={c} sw={1.4} p={[[x - 12, y - 9], [x + 12, y - 9], [x + 12, y + 9], [x - 12, y + 9]]} /><L plain c={c} sw={1.4} p={[[x - 9, y - 3], [x + 1, y - 3], [x + 8, y + 6]]} /></g>;
  if (k === 'm') return <g>{[-8, -3, 2, 7].map(d => <L key={d} plain c={ink.muted} sw={1} p={[[x - 14, y + d], [x - 4, y + d]]} />)}<L plain c={c} sw={1.8} p={[[x - 4, y - 3], [x + 10, y]]} /><C x={x - 4} y={y - 3} r={1.6} c={c} fill={c} /></g>;
  if (k === 'h') return <g><L plain c={c} sw={1.6} p={[[x - 8, y - 2], [x + 8, y - 2]]} /><L plain c={c} sw={1.6} p={[[x - 8, y + 3], [x + 8, y + 3]]} /><L plain c={c} sw={1} p={[[x, y - 10], [x, y - 2]]} /><L plain c={c} sw={1} p={[[x, y + 3], [x, y + 10]]} /></g>;
  return <Units><ADC at={{ x: x - 15, y }} w={30} h={22} stroke={c} fill={ink.fill} glyph={ink.neutral} /></Units>;
}

export function ChainFigure() {
  const row = 38;
  return <Figure id="chain">
    <Canvas label="The recording chain from top to bottom, each stage drawn as its symbol: electrode in tissue, drawn as an insulated wire whose bare tip sits beside a neuron, differential input, first stage with its coupling, band filter, second stage, multiplexer, hold capacitor and converter, drawn as the converter symbol, a box split by a diagonal. Each stage is labelled with what it does and the sizes it handles." height={CHAIN.length * row + 12} max={320}>
      {E => CHAIN.flatMap((s, i) => {
        const y = 18 + i * row, out = [<ChainSymbol key={`s${i}`} k={s.k} x={20} y={y} />];
        if (i < CHAIN.length - 1) out.push(<L key={`a${i}`} c={ink.axis} sw={1.1} p={[[20, y + 12], [20, y + row - 12]]} />);
        out.push(<T key={`n${i}`} x={40} y={y - 5} a="start" c={s.c === ink.shared ? ink.shared : ink.text}>{s.name}</T>);
        out.push(<T key={`z${i}`} x={40} y={y + 13} a="start" c={ink.muted}>{s.size}</T>);
        return out;
      })}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the ladder (section 2, lab A) */

export function LadderCanvas({ gain, fL, jump, reset, label }) {
  const m = ladder({ gain, fL, jump, reset });
  const spikes = budget.lab_spikes;
  const lost = t => m.blind.some(([a, b]) => t >= a && t < b);
  return <Canvas fit label={label} height={226} max={320}>
    {E => {
      const left = 4, right = E - 4, X = t => left + (right - left) * t / LAB_T, out = [];
      const rows = [
        { name: `1 electrode: ${V0} mV + jump ${jump} mV`, f: m.electrodeMv, lo: Math.min(0, V0 + Math.min(jump, 0)) - 5, hi: V0 + Math.max(jump, 0) + 5, c: ink.shared },
        { name: fL === null ? '2 no high-pass: offset stays' : `2 after the high-pass, ${fL} Hz`, f: m.afterHp, lo: -Math.max(Math.abs(jump), m.lim) * 1.1, hi: Math.max(Math.abs(jump), m.lim) * 1.1, c: ink.adapted, lim: true },
        { name: `3 after gain ×${gain}: clips ±${f1(m.lim * gain / 1000)} V`, f: m.out, lo: -m.lim * 1.15, hi: m.lim * 1.15, c: ink.adapted, lim: true, clipRow: true },
      ];
      if (fL === null) { rows[1].lo = Math.min(-m.lim * 1.1, rows[0].lo); rows[1].hi = Math.max(m.lim * 1.1, rows[0].hi); }
      rows.forEach((r, i) => {
        const top = 14 + i * 58, h = 36, Y = v => top + h * (r.hi - v) / (r.hi - r.lo);
        out.push(<T key={`n${i}`} x={left} y={top - 3} a="start" c={ink.text}>{r.name}</T>);
        if (r.lim) {
          const yl = Math.max(top, Math.min(top + h, Y(m.lim))), yh = Math.max(top, Math.min(top + h, Y(-m.lim)));
          out.push(<L key={`l${i}`} plain c={ink.warn} sw={1} dash="4 3" p={[[left, yl], [right, yl]]} />);
          out.push(<L key={`m${i}`} plain c={ink.warn} sw={1} dash="4 3" p={[[left, yh], [right, yh]]} />);
        }
        const n = 600, pts = [];
        for (let k = 0; k <= n; k += 1) { const t = LAB_T * k / n; pts.push([X(t), Math.max(top - 2, Math.min(top + h + 2, Y(r.f(t))))]); }
        out.push(<L key={`p${i}`} plain c={r.c} sw={1.6} p={pts} />);
        if (r.clipRow) m.blind.forEach(([a, b], j) => out.push(<R key={`b${i}${j}`} x={X(a)} y={top + h + 4} w={Math.max(1.5, X(b) - X(a))} h={5} c={ink.warn} fill={ink.warn} o={0.9} r={0} />));
      });
      const top = 14 + 3 * 58;
      out.push(<T key="sn" x={left} y={top - 3} a="start" c={ink.text}>4 spikes of world 3801: kept / lost</T>);
      spikes.forEach(([t, a], j) => {
        const x = X(t), isLost = lost(t), hgt = 4 + 10 * (a - 60) / 140;
        out.push(<L key={`k${j}`} plain c={isLost ? ink.warn : ink.shared} sw={isLost ? 1.4 : 1} p={[[x, top + 14], [x, top + 14 - hgt]]} />);
      });
      out.push(<L key="ta" plain c={ink.axis} sw={1} p={[[left, top + 16], [right, top + 16]]} />);
      [0, 1, 2, 3].forEach(s => out.push(<Tc key={`ts${s}`} x={X(s)} y={top + 28} c={ink.muted} lo={left} hi={right}>{`${s} s`}</Tc>));
      return out;
    }}
  </Canvas>;
}

export function LadderFigure() {
  const p = { gain: 192, fL: 0.1, jump: 30, reset: false };
  const m = ladder(p);
  return <Figure id="ladder">
    <LadderCanvas {...p} label={`The waveform ladder: a 30 mV jump at 0.5 s on a 100 mV offset, a high-pass at 0.1 Hz and a gain of 192. After the gain the output is clipped from 0.5 s to ${f2(m.blind[0][1])} s, and every spike in that stretch is lost.`} />
    <Key items={[{ name: 'from the tissue', c: ink.shared, line: true }, { name: 'inside the instrument', c: ink.adapted, line: true }, { name: 'the clip level, and the stretch that is clipped', c: ink.warn, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 3: differential input */

export function DiffFigure() {
  const k = budget.cmrr;
  return <Figure id="diff">
    <Canvas label={`Two inputs: each carries the common voltage and one carries the small difference. The amplifier passes the difference with a large differential gain and the common voltage with a small common-mode gain; their ratio is the CMRR, ${k.amp_db} dB typical for the chip we quote. Electrodes that differ by delta Z turn some common voltage into a difference before the amplifier sees it.`} height={150} max={300}>
      {E => {
        const out = [], ax = Math.min(E - 112, 150);
        out.push(<T key="cm" x={4} y={10} a="start" c={ink.shared}>common voltage V_cm on both</T>);
        out.push(<L key="w1" c={ink.shared} sw={1.6} p={[[8, 34], [ax - 10, 34]]} />);
        out.push(<L key="w2" c={ink.shared} sw={1.6} p={[[8, 74], [ax - 10, 74]]} />);
        out.push(<T key="z1" x={30} y={28} a="start" c={ink.neutral}>Z</T>);
        out.push(<T key="z2" x={30} y={68} a="start" c={ink.neutral}>Z + ΔZ</T>);
        out.push(<T key="d" x={ax - 24} y={57} a="end" c={ink.shared}>V_diff</T>);
        out.push(<L key="da" c={ink.shared} sw={1.2} p={[[ax - 18, 70], [ax - 18, 38]]} />);
        out.push(<L key="amp" plain c={ink.adapted} sw={1.6} close fill={ink.fill} p={[[ax - 8, 18], [ax - 8, 86], [ax + 30, 52]]} />);
        out.push(<T key="p" x={ax + 3} y={46} a="start" c={ink.adapted}>+</T>);
        out.push(<T key="m" x={ax + 3} y={63} a="start" c={ink.adapted}>−</T>);
        out.push(<L key="o" c={ink.adapted} sw={1.6} p={[[ax + 30, 52], [ax + 44, 52]]} />);
        out.push(<T key="ot" x={ax + 46} y={46} a="start" c={ink.adapted}>G_D·V_diff</T>);
        out.push(<T key="ot2" x={ax + 46} y={66} a="start" c={ink.warn}>+ G_CM·V_cm</T>);
        out.push(<T key="r" x={4} y={110} a="start" c={ink.neutral}>{`CMRR = G_D / G_CM: ${k.amp_db} dB, ${Math.round(1 / k.amp_left)} : 1`}</T>);
        out.push(<T key="r2" x={4} y={126} a="start" c={ink.warn}>an unequal pair adds |ΔZ| / |Z_in|</T>);
        out.push(<T key="r3" x={4} y={142} a="start" c={ink.muted}>left per volt ≈ 1/CMRR + |ΔZ|/|Z_in|</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- section 4: squares that add */

export function StagesFigure() {
  const cases = [2, 20, 192];
  return <Figure id="stages">
    <Canvas label="Noise referred to the input for a first-stage gain of 2, 20 and 192 at a total gain of 192: the first stage's 2.4 µV square stays the same; the second stage's 20 µV square shrinks by the first-stage gain; the converter's square is too small to see. The fourth square in each row, the total, approaches the first stage's." height={3 * 74 + 6} max={320}>
      {E => {
        const out = [], scale = 3.2, cap = 40;   // units per µV of side; sides above 12.5 µV drawn at 12.5
        cases.forEach((g1, i) => {
          const y = 12 + i * 74, parts = [AMP, 20 / g1, sigmaQConv / 192], total = inputReferred([AMP, 20, sigmaQConv], [g1, 192 / g1]);
          out.push(<T key={`g${i}`} x={4} y={y} a="start" c={ink.text}>{`G_1 = ${g1}`}</T>);
          let x = 4;
          parts.concat([total]).forEach((v, j) => {
            const sd = Math.min(cap, Math.max(1.2, v * scale));
            const c = j === 3 ? ink.neutral : j === 2 ? ink.muted : ink.adapted;
            if (j === 3) out.push(<L key={`r${i}${j}`} plain close c={c} sw={1.4} p={[[x, y + 46 - sd], [x + sd, y + 46 - sd], [x + sd, y + 46], [x, y + 46]]} />);
            else out.push(<R key={`r${i}${j}`} x={x} y={y + 46 - sd} w={sd} h={sd} c={c} fill={c} o={j === 1 ? 0.4 : 0.75} r={0} />);
            out.push(<T key={`v${i}${j}`} x={x} y={y + 59} a="start" c={ink.muted}>{v < 0.1 ? v.toFixed(3) : f2(v)}</T>);
            x += Math.max(sd, 40) + 10;
          });
        });
        return out;
      }}
    </Canvas>
    <p className="nfe-caption-note">In each row, from the left: the first stage (2.4 µV), the second stage divided by G₁ (20 µV ÷ G₁), the converter divided by the whole gain, and the total as an outline. Sides in µV r.m.s.; squares of side larger than 12.5 µV are drawn at 12.5.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 5: densities */

const AMPS_D = [
  { k: 'INA128', name: 'INA128 voltage', c: ink.adapted, e: f => 7.977e-9 ** 2 * (1 + 5.71 / f), i: f => (0.2876e-12) ** 2 * (1 + 87.9 / f), cin: 9e-12 },
  { k: 'INA333', name: 'INA333 voltage', c: ink.neutral, e: () => (50e-9) ** 2, i: () => (100e-15) ** 2, cin: 3e-12 },
];

export function DensityFigure() {
  const fit = budget.noise.ina128_fit;
  const zc = elementFor(1.2e6, 50e3, 0.9);
  return <Figure id="density">
    <Canvas label="Noise densities against frequency on log axes, 1 Hz to 10 kHz, in nanovolts per root hertz. The INA128's voltage noise is about 8 and rises slowly below 6 Hz; the INA333's is flat at 50. Their current noise flowing through a 1.2 megohm wire is far larger: thousands of nanovolts at low frequency for the INA128, hundreds for the INA333." height={178} max={320}>
      {E => {
        const left = 34, right = E - 6, top = 12, h = 120, flo = 1, fhi = 1e4, vlo = 1, vhi = 1e5;
        const X = f => left + (right - left) * (lg(f) - lg(flo)) / (lg(fhi) - lg(flo)), Y = v => top + h * (lg(vhi) - lg(v)) / (lg(vhi) - lg(vlo));
        const out = [];
        [1, 10, 100, 1e3, 1e4, 1e5].forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.6} dash="1 3" p={[[left, Y(v)], [right, Y(v)]]} />); out.push(<T key={`gv${v}`} x={left - 3} y={Y(v) + 4} a="end" c={ink.muted}>{v >= 1000 ? `${v / 1000}k` : String(v)}</T>); });
        const fs = Array.from({ length: 121 }, (_, k) => 10 ** (lg(flo) + (lg(fhi) - lg(flo)) * k / 120));
        AMPS_D.forEach(a => {
          const clampV = v => Math.min(vhi, Math.max(vlo, v));
          out.push(<L key={`e${a.k}`} plain c={a.c} sw={1.8} p={fs.map(f => [X(f), Y(clampV(Math.sqrt(a.e(f)) * 1e9))])} />);
          out.push(<L key={`i${a.k}`} plain c={a.c} sw={1.8} dash="5 3" p={fs.map(f => [X(f), Y(clampV(Math.sqrt(a.i(f)) * parallelMag(electrode(f, 50e3, zc, 0.9), f, a.cin) * 1e9))])} />);
        });
        [300, 5000].forEach(f => out.push(<L key={`sb${f}`} plain c={ink.shared} sw={1} dash="3 3" p={[[X(f), top + 16], [X(f), top + h]]} />));
        out.push(<T key="sbt" x={(X(300) + X(5000)) / 2} y={top + h - 4} c={ink.shared}>spike band</T>);
        out.push(<LogAxis key="ax" lo={flo} hi={fhi} x0={left} x1={right} y={top + h + 2} unit="Hz" />);
        void fit;
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'INA128: voltage noise', c: ink.adapted, line: true }, { name: 'INA128: current noise × |wire ∥ input|', c: ink.adapted, line: true, dash: '5 3' }, { name: 'INA333: voltage noise', c: ink.neutral, line: true }, { name: 'INA333: current noise × |wire ∥ input|', c: ink.neutral, line: true, dash: '5 3' }]} />
    <p className="nfe-caption-note">Up: noise density in nV/√Hz on a log axis; curves above 100,000 are drawn at the top edge. The dashed amber lines mark the spike band, 300–5000 Hz.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 6: noise costs current */

export function NefFigure() {
  const rows = budget.nef.rows;
  return <Figure id="nef">
    <Canvas label={`Input-referred noise against amplifier current on log axes, for a one-pole band of 7.5 kHz: two lines, at a noise efficiency factor of 2.02 and of 4. Halving the noise moves four times to the right. The chip we quote draws ${f1(budget.nef.intan_ua_at_7k5)} µA at that band, marked as a current only, because its noise band is not stated.`} height={166} max={320}>
      {E => {
        const left = 46, right = E - 6, top = 10, h = 110, ilo = 1, ihi = 1000, slo = 0.3, shi = 10;
        const X = i => left + (right - left) * (lg(i) - lg(ilo)) / (lg(ihi) - lg(ilo)), Y = s => top + h * (lg(shi) - lg(s)) / (lg(shi) - lg(slo));
        const out = [];
        [0.3, 1, 3, 10].forEach(s => { out.push(<L key={`g${s}`} plain c={ink.axis} sw={0.6} dash="1 3" p={[[left, Y(s)], [right, Y(s)]]} />); out.push(<T key={`gs${s}`} x={left - 3} y={Y(s) + 4} a="end" c={ink.muted}>{`${s} µV`}</T>); });
        [[2.02, ink.adapted, ''], [4, ink.neutral, '5 3']].forEach(([nef, c, dash]) => {
          const at = rows.find(r => r.nef === nef && r.sigma === 2.4);
          const k = at.sigma * Math.sqrt(at.current_ua);   // sigma ∝ 1 / sqrt(I)
          const iEnd = Math.min(ihi, (k / slo) ** 2);   // the line ends where it meets the bottom of the axis (0.3 µV)
          out.push(<L key={`n${nef}`} plain c={c} sw={1.8} dash={dash} p={[[X(ilo), Y(k / Math.sqrt(ilo))], [X(iEnd), Y(k / Math.sqrt(iEnd))]]} />);
          rows.filter(r => r.nef === nef).forEach((r, j) => out.push(<Mark key={`m${nef}${j}`} x={X(r.current_ua)} y={Y(r.sigma)} c={c} size={3.2} shape={nef === 4 ? 'square' : 'circle'} />));
        });
        const xi = X(budget.nef.intan_ua_at_7k5);
        out.push(<L key="ic" plain c={ink.shared} sw={1.2} dash="2 3" p={[[xi, top], [xi, top + h]]} />);
        out.push(<T key="it" x={xi - 3} y={top + 10} a="end" c={ink.shared}>{`${f1(budget.nef.intan_ua_at_7k5)} µA`}</T>);
        out.push(<LogAxis key="ax" lo={ilo} hi={ihi} x0={left} x1={right} y={top + h + 2} unit="µA" />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'NEF 2.02', c: ink.adapted, line: true }, { name: 'NEF 4', c: ink.neutral, line: true, dash: '5 3' }, { name: 'the quoted chip’s current at f_H = 7.5 kHz (no noise band stated)', c: ink.shared, line: true, dash: '2 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 7: the gain window */

export function WindowFigure() {
  const cases = [['±5 mV: offset removed', 5], ['±100 mV: offset kept', 100], ['±0.4 V: offset kept', 400]];
  const bitsList = [12, 16, 20];
  return <Figure id="window">
    <Canvas label={`The gain window on a log gain axis from 1 to 10,000, at a floor of ${FLOOR} µV r.m.s. and a converter of 2.4 V. For each largest excursion and number of bits, a bar runs from the smallest gain whose step is below the floor to the largest gain that does not clip. With the offset removed every converter has a window; at ±0.4 V 12 and 16 bits have none.`} height={56 * cases.length + 46} max={320}>
      {E => {
        const left = 6, right = E - 6, glo = 1, ghi = 1e4, X = g => left + (right - left) * (lg(g) - lg(glo)) / (lg(ghi) - lg(glo)), out = [];
        cases.forEach(([name, mv], i) => {
          const y0 = 12 + i * 56;
          out.push(<T key={`n${i}`} x={left} y={y0} a="start" c={ink.text}>{name}</T>);
          const gmax = 2.4 / (2 * mv * 1e-3);
          bitsList.forEach((b, j) => {
            const gmin = 2.4 / (2 ** b * FLOOR * 1e-6), y = y0 + 12 + j * 13;
            if (gmin <= gmax) out.push(<R key={`b${i}${j}`} x={X(Math.max(glo, gmin))} y={y - 3} w={X(Math.min(ghi, gmax)) - X(Math.max(glo, gmin))} h={6} c={ink.adapted} fill={ink.adapted} o={0.35 + 0.2 * j} r={1} />);
            else out.push(<L key={`x${i}${j}`} plain c={ink.warn} sw={1} dash="2 2" p={[[X(gmax), y], [X(Math.min(ghi, gmin)), y]]} />);
            out.push(<T key={`t${i}${j}`} x={right} y={y + 4} a="end" c={gmin <= gmax ? ink.muted : ink.warn}>{`${b} bits${gmin <= gmax ? '' : ': none'}`}</T>);
          });
        });
        out.push(<LogAxis key="ax" lo={glo} hi={ghi} x0={left} x1={right} y={8 + cases.length * 56} unit="gain (V/V)" labels={[1, 10, 100, 1000, 10000]} />);
        return out;
      }}
    </Canvas>
    <p className="nfe-caption-note">A bar runs from the smallest gain whose step at the electrode is below a {FLOOR} µV floor to the largest gain whose span still holds the excursion; a dashed line in the warning colour marks the gap where no gain works.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 8: coupling and its step */

export function CouplingFigure() {
  const step = 30, corners = [[0.1, ink.adapted, ''], [1, ink.neutral, '6 3'], [10, ink.shared, '2 3']];
  return <Figure id="coupling">
    <Canvas label={`Top: the coupling amplifier, an input capacitor into the inverting input of an amplifier whose other input goes to the reference, with a feedback capacitor and a very large feedback element beside it; its gain is the input capacitance over the feedback capacitance, and the feedback element with the feedback capacitor sets the high-pass corner. The feedback element is drawn as a pseudo-resistor, two diode-connected transistors back to back. Bottom: what is left of a 30 mV jump at the output, referred to the input, against time on log axes, for corners of 0.1, 1 and 10 Hz; each curve crosses the clip level of ${SPAN_AC} mV at its blind time.`} height={276} max={320}>
      {E => {
        const out = [], ax = Math.min(E / 2, 120), nx = ax - 26, ox = ax + 38, yf = 82, yp = 116;
        out.push(<T key="in" x={4} y={36} a="start" c={ink.shared}>in</T>);
        out.push(<Units key="amp">
          {/* the input capacitor into the inverting input; the + input to the reference */}
          <path d={`M20 32H${ax - 48}M${ax - 34} 32H${ax - 10}M${ax - 10} 48H${ax - 18}V52M${ax + 22} 40H${ax + 50}`} fill="none" stroke={ink.neutral} {...line(1.4)} />
          <Capacitor at={{ x: ax - 48, y: 32 }} len={14} plate={16} stroke={ink.adapted} plateWidth={2} />
          <Ground at={{ x: ax - 18, y: 52 }} w={10} lead={1} stroke={ink.neutral} />
          <OpAmp at={{ x: ax - 10, y: 40 }} w={32} h={32} stroke={ink.adapted} fill={ink.fill} />
          {/* feedback: the capacitor C_f and, beside it, the pseudo-resistor, from the output back to the input */}
          <path d={`M${nx} 32V${yp}H${ax - 13}M${ax + 23.4} ${yp}H${ox}V40M${nx} ${yf}H${ax - 4}M${ax + 14} ${yf}H${ox}`} fill="none" stroke={ink.neutral} {...line(1.2)} />
          <Capacitor at={{ x: ax - 4, y: yf }} len={18} gap={4} plate={14} stroke={ink.adapted} plateWidth={2} />
          <PseudoResistor at={{ x: ax - 13, y: yp, scale: 1.3 }} len={28} stroke={ink.adapted} width={1.3} />
          <Dot at={{ x: nx, y: 32 }} colour={ink.neutral} />
          <Dot at={{ x: ox, y: 40 }} colour={ink.neutral} />
          <Dot at={{ x: nx, y: yf }} colour={ink.neutral} />
          <Dot at={{ x: ox, y: yf }} colour={ink.neutral} />
        </Units>);
        out.push(<T key="cin" x={ax - 41} y={14} c={ink.adapted}>C_in</T>);
        out.push(<T key="out" x={ax + 52} y={44} a="start" c={ink.adapted}>out</T>);
        out.push(<T key="cf" x={ax + 5} y={67} c={ink.adapted}>C_f</T>);
        out.push(<T key="prt" x={ax + 5} y={136} c={ink.muted}>feedback element</T>);
        out.push(<T key="g" x={E - 4} y={150} a="end" c={ink.text}>gain C_in / C_f</T>);
        const left = 8, right = E - 6, top = 164, h = 72, tlo = 1e-3, thi = 10, vlo = 1, vhi = 40;
        const X = t => left + (right - left) * (lg(t) - lg(tlo)) / (lg(thi) - lg(tlo)), Y = v => top + h * (lg(vhi) - lg(v)) / (lg(vhi) - lg(vlo));
        out.push(<L key="lim" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, Y(SPAN_AC)], [right, Y(SPAN_AC)]]} />);
        corners.forEach(([fl, c, dash]) => {
          const tau = tauL(fl), pts = [];
          for (let k = 0; k <= 160; k += 1) { const t = 10 ** (lg(tlo) + (lg(thi) - lg(tlo)) * k / 160), v = step * Math.exp(-t / tau); if (v >= vlo) pts.push([X(t), Y(v)]); }
          out.push(<L key={`c${fl}`} plain c={c} sw={1.8} dash={dash} p={pts} />);
          const tb = recovery(step, fl);
          out.push(<Mark key={`m${fl}`} x={X(tb)} y={Y(SPAN_AC)} c={c} size={3.2} />);
        });
        out.push(<LogAxis key="ax" lo={tlo} hi={thi} x0={left} x1={right} y={top + h + 2} unit="time after the jump (s)" labels={Object.assign([1e-3, 1e-2, 0.1, 1, 10], { name: v => (v < 1 ? `${v * 1000} ms` : `${v} s`) })} />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `clip level ${SPAN_AC} mV`, c: ink.warn, line: true, dash: '4 3' }, { name: `f_L 0.1 Hz: blind ${f2(recovery(step, 0.1))} s`, c: ink.adapted, line: true }, { name: `f_L 1 Hz: ${Math.round(1000 * recovery(step, 1))} ms`, c: ink.neutral, line: true, dash: '6 3' }, { name: `f_L 10 Hz: ${f1(1000 * recovery(step, 10))} ms`, c: ink.shared, line: true, dash: '2 3' }]} />
    <p className="nfe-caption-note">Schematic. The feedback element is drawn as a pseudo-resistor, the usual choice on a chip: two diode-connected PMOS transistors back to back, their gates tied to the node between them.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 9: finals */

export const PLANS = [
  ['AC 0.1 Hz', 'removed first, f_L 0.1 Hz'], ['AC 1 Hz', 'removed first, f_L 1 Hz'], ['AC 10 Hz', 'removed first, f_L 10 Hz'],
  ['AC 300 Hz', 'removed first, f_L 300 Hz'], ['AC 300 Hz no jumps', 'f_L 300 Hz, no jumps'],
  ['AC 0.1 Hz reset', '0.1 Hz, reset (best case)'], ['AC 0.1 Hz reset 10 ms late', '0.1 Hz, reset 10 ms late'],
  ['AC 0.1 Hz span 20 mV', 'gain turned down: ±20 mV'], ['AC 0.1 Hz span 50 mV', 'gain turned down: ±50 mV'],
  ['DC 200 mV 16 bits', 'converted: ±200 mV, 16 bits'], ['DC 200 mV 12 bits', 'converted: ±200 mV, 12 bits'], ['DC at the AC gain', 'converted at gain 187'],
];

export function FinalsFigure() {
  const S = finals.summary;
  const lo = -0.85, hi = 0.1;
  return <Figure id="finals">
    <Canvas label="For each front end, the change in spikes found among shared-range cells against the reference, at the reference's threshold: one dot per world, a bar for the 95 % t interval of the mean. Removing the offset first at 0.1 Hz without a reset loses most; a reset, turning the gain down to ±50 mV and converting the offset with 16 bits stay at the reference." height={PLANS.length * 26 + 50} max={320}>
      {E => {
        const left = 6, right = E - 6, X = v => left + (right - left) * (v - lo) / (hi - lo), out = [];
        out.push(<L key="z" plain c={ink.neutral} sw={1} dash="3 3" p={[[X(0), 4], [X(0), PLANS.length * 26 + 8]]} />);
        PLANS.forEach(([arm, name], i) => {
          const y = 12 + i * 26, d = S[arm].mod;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.text}>{name}</T>);
          d.each.forEach((v, j) => out.push(<C key={`d${i}${j}`} x={X(Math.min(hi, Math.max(lo, v)))} y={y + 10} r={1.6} c={ink.adapted} fill={ink.adapted} sw={0} />));
          out.push(<L key={`b${i}`} plain c={ink.text} sw={2} p={[[X(Math.max(lo, d.low)), y + 10], [X(Math.min(hi, d.high)), y + 10]]} />);
          out.push(<Mark key={`m${i}`} x={X(Math.max(lo, d.mean))} y={y + 10} c={ink.text} size={2.6} shape="diamond" />);
        });
        const ya = PLANS.length * 26 + 14;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ya], [right, ya]]} />);
        [-0.8, -0.6, -0.4, -0.2, 0].forEach(v => { out.push(<L key={`t${v}`} plain c={ink.axis} sw={1} p={[[X(v), ya], [X(v), ya + 3]]} />); out.push(<Tc key={`l${v}`} x={X(v)} y={ya + 14} c={ink.muted} lo={left} hi={right}>{minus(v.toFixed(1))}</Tc>); });
        out.push(<T key="u" x={right} y={ya + 26} a="end" c={ink.muted}>share of spikes, minus the reference</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'one world', c: ink.adapted, shape: 'circle' }, { name: 'mean and 95 % t interval over ten worlds', c: ink.text, shape: 'diamond' }]} />
  </Figure>;
}

export function RuleFigure() {
  const ev = finals.events.filter(e => e.rule > 0 || e.sim > 0);
  return <Figure id="rule">
    <Canvas label="Simulated blind time against the recovery rule for every jump of the ten worlds, on log axes from 1 ms to 10 s; filled marks for jumps whose recovery finished before the next jump, hollow marks for those cut short. Most filled marks lie on the diagonal." height={200} max={300}>
      {E => {
        const left = 50, right = E - 8, top = 8, h = Math.min(150, right - left), lo = 1e-3, hi = 10;
        const X = v => left + (right - left) * (lg(Math.max(lo, v)) - lg(lo)) / (lg(hi) - lg(lo)), Y = v => top + h * (lg(hi) - lg(Math.max(lo, v))) / (lg(hi) - lg(lo));
        const out = [<L key="d" plain c={ink.neutral} sw={1} dash="3 3" p={[[X(lo), Y(lo)], [X(hi), Y(hi)]]} />];
        [1e-3, 1e-2, 0.1, 1, 10].forEach(v => out.push(<T key={`y${v}`} x={left - 3} y={Y(v) + 4} a="end" c={ink.muted}>{v < 1 ? `${Math.round(v * 1000)} ms` : `${v} s`}</T>));
        ev.forEach((e, i) => out.push(<Mark key={i} x={X(e.rule)} y={Y(e.sim)} c={e.f_l === 0.1 ? ink.adapted : e.f_l === 1 ? ink.neutral : ink.shared} size={2.6} hollow={e.censored} shape={e.f_l === 0.1 ? 'circle' : e.f_l === 1 ? 'square' : 'triangle'} />));
        out.push(<LogAxis key="ax" lo={lo} hi={hi} x0={left} x1={right} y={top + h + 2} unit="by the rule (s)" labels={Object.assign([1e-3, 1e-2, 0.1, 1, 10], { name: v => (v < 1 ? `${v * 1000} ms` : `${v} s`) })} />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'f_L 0.1 Hz', c: ink.adapted, shape: 'circle' }, { name: 'f_L 1 Hz', c: ink.neutral, shape: 'square' }, { name: 'f_L 10 Hz', c: ink.shared, shape: 'triangle' }, { name: 'hollow: cut short by the next jump', c: ink.muted, shape: 'circle', hollow: true }, { name: 'up: simulated blind time', c: ink.axis, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 11: the multiplexer */

export function MuxFigure() {
  const st = budget.settle;
  return <Figure id="mux">
    <Canvas label={`One multiplexer slot of ${st.slot_us.toFixed(3)} µs: the switch moves from channel k to channel k+1, the hold capacitor's voltage moves from the old channel's value towards the new one along an exponential, and the converter samples at the end of the settle time. What is left of the old value then is the crosstalk: ${st.rows['68'].toFixed(2)} time constants leave −68 dB.`} height={156} max={320}>
      {E => {
        const left = 8, right = E - 6, top = 26, h = 70, X = u => left + (right - left) * u, out = [];
        const vOld = 0.85, vNew = 0.2, tau = 0.11, ts = 0.82;
        out.push(<T key="k" x={X(0.25) - 6} y={14} a="end" c={ink.neutral}>channel k</T>);
        out.push(<T key="k1" x={X(0.25) + 6} y={14} a="start" c={ink.adapted}>switch → channel k+1</T>);
        out.push(<L key="sw" plain c={ink.adapted} sw={1} dash="2 2" p={[[X(0.25), 18], [X(0.25), top + h]]} />);
        const Y = v => top + h * (1 - v), pts = [];
        for (let k = 0; k <= 200; k += 1) { const u = k / 200, v = u < 0.25 ? vOld : vNew + (vOld - vNew) * Math.exp(-(u - 0.25) / tau); pts.push([X(u), Y(v)]); }
        out.push(<L key="v" plain c={ink.adapted} sw={1.8} p={pts} />);
        out.push(<L key="new" plain c={ink.neutral} sw={1} dash="3 3" p={[[X(0.25), Y(vNew)], [X(1), Y(vNew)]]} />);
        out.push(<L key="s" plain c={ink.warn} sw={1.2} p={[[X(ts), top], [X(ts), top + h]]} />);
        out.push(<T key="st" x={X(ts) - 2} y={top + h + 14} a="end" c={ink.warn}>sample</T>);
        out.push(<T key="vn" x={X(ts) - 4} y={Y(vNew) + 14} a="end" c={ink.neutral}>new channel</T>);
        out.push(<T key="vo" x={X(0.02)} y={Y(vOld) + 14} a="start" c={ink.neutral}>old</T>);
        out.push(<T key="ts" x={X(0.25)} y={top + h + 30} a="start" c={ink.muted}>settle time t_s</T>);
        out.push(<L key="tsa" c={ink.muted} sw={1} p={[[X(0.25), top + h + 20], [X(ts), top + h + 20]]} />);
        out.push(<T key="lf" x={X(1)} y={top + h + 48} a="end" c={ink.warn}><>left of the old: e<tspan baselineShift="super" fontSize="72%">−t<tspan baselineShift="sub" fontSize="80%">s</tspan>/τ<tspan baselineShift="sub" fontSize="80%">mux</tspan></tspan></></T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
