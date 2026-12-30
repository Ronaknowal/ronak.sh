import { Canvas, C, Figure, ink, L, R, T, Units } from './PropShared.jsx';
import { axonLayout, MyelinatedAxon } from '../anatomy/index.js';

/** A myelinated fibre drawn with the anatomy kit between x0 and x1 (units) on the line y: axon
 *  radius rr units, sheath ratio g, three internodes (or `internodes`), `thickness` per internode as
 *  a share of the full sheath.  Returns the drawing and the node positions. */
export function kitFibre({ x0, x1, y, rr, g = 0.62, internodes = 3, node = 1.2, thickness = 1, section = false, nodeColour, cell = 'none' }) {
  const s = rr / 2, internode = ((x1 - x0) / s - 10 - (internodes + 1) * node) / internodes;
  const nodes = Array.from({ length: internodes + 1 }, (_, i) => x0 + s * (5 + node / 2 + i * (node + internode)));
  const el = <Units><MyelinatedAxon at={{ x: x0, y, scale: s }} internodes={internodes} internode={internode} node={node} g={g} thickness={thickness} section={section} nodeColour={nodeColour} cell={cell} /></Units>;
  return { el, nodes, R: rr / g };
}

/* Schematic drawings of the lesson Action Potential Propagation and Myelinated Axon Conduction:
 * the things themselves (stadium, axon, circuit, nodes, sheath, measuring layout, definitions),
 * each labelled.  Numbers printed here are geometry written in the drawing's own caption or read
 * from propagation-results.js by the figure that passes them in. */

const fmt = (v, d = 0) => v.toFixed(d).replace('-', '−');

/** An arrow with a short label above its middle. */
function Arrow({ p, c, label, dy = -5, k }) {
  const [a, b] = [p[0], p[p.length - 1]];
  return <g key={k}><L p={p} c={c} sw={1.6} />{label && <T x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + dy} c={c}>{label}</T>}</g>;
}

/* ---------------------------------------------------------------- F1: the crowd wave */

export function StadiumFigure() {
  return <Figure id="stadium">
    <Canvas label="Two rows of a stadium seen from above. Top row, the full stand: every seat filled; a few spectators standing in the middle, those just behind them sitting again, the wave moving right. Bottom row, the upper tier: small groups of seats separated by wide empty blocks; one group standing, the next group across an empty block starting to rise, a big group with people in the aisles, and a grey fog patch over one empty block." height={196} max={300}>
      {E => {
        const out = [], x0 = 8, x1 = E - 8, n = Math.floor((x1 - x0) / 9);
        out.push(<T key="t1" x={x0} y={12} a="start" c={ink.text} b>the full stand = a bare axon</T>);
        for (let i = 0; i < n; i++) {
          const x = x0 + 4 + i * 9, up = i >= Math.floor(n * 0.45) && i < Math.floor(n * 0.55), sat = i >= Math.floor(n * 0.3) && i < Math.floor(n * 0.45);
          out.push(<C key={`s${i}`} x={x} y={up ? 30 : 38} r={3} c={up ? ink.Na : sat ? ink.K : ink.line} fill={up ? ink.Na : ink.fill} sw={1.2} />);
        }
        out.push(<T key="up" x={x0 + (x1 - x0) * 0.5} y={58} c={ink.Na}>standing</T>);
        out.push(<T key="sat" x={x0 + (x1 - x0) * 0.36} y={70} c={ink.K}>just sat</T>);
        out.push(<Arrow key="a1" p={[[x1 - 60, 58], [x1 - 6, 58]]} c={ink.text} label="" />);
        out.push(<T key="dir" x={x1 - 34} y={72} c={ink.text}>travel</T>);
        out.push(<T key="t2" x={x0} y={96} a="start" c={ink.text} b>the upper tier = a wrapped axon</T>);
        const gw = 14, gap = Math.max(30, (x1 - x0 - 5 * gw) / 4);
        for (let g = 0; g < 5; g++) {
          const gx = x0 + g * (gw + gap), state = g === 1 ? 'up' : g === 2 ? 'rising' : 'sit';
          const c = state === 'up' ? ink.Na : state === 'rising' ? ink.load : ink.line;
          for (let i = 0; i < 2; i++) out.push(<C key={`g${g}${i}`} x={gx + 3.5 + 7 * i} y={state === 'up' ? 112 : 120} r={3} c={c} fill={state === 'up' ? ink.Na : ink.fill} sw={1.2} />);
          if (g === 3) for (let i = 0; i < 3; i++) out.push(<C key={`a${i}`} x={gx + gw + 4 + 6 * i} y={128} r={2.4} c={ink.load} fill={ink.fill} sw={1.2} />);
          if (g < 4) out.push(<R key={`e${g}`} x={gx + gw + 2} y={106} w={gap - 4} h={20} c={ink.My} dash="3 3" sw={1} fill={g === 2 ? ink.neutral : 'none'} o={g === 2 ? 0.18 : undefined} />);
        }
        out.push(<T key="eb" x={x0 + gw + gap / 2} y={146} c={ink.My}>empty block</T>);
        out.push(<T key="gr" x={x0 + 2 * (gw + gap) + gw / 2} y={160} c={ink.load}>rising group</T>);
        out.push(<T key="fog" x={x0 + 2 * (gw + gap) + gw + gap / 2} y={176} c={ink.muted}>fog on one block</T>);
        out.push(<T key="ai" x={x0 + 3 * (gw + gap) + gw / 2} y={190} c={ink.load}>aisles</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F3: one active compartment */

export function CompartmentFigure() {
  return <Figure id="compartment">
    <Canvas label="One slice of axon as a circuit. Along the top, the inside of the axon: resistors joining this slice to the slice before and the slice after. Down from the inside to the outside run four branches: a capacitor (the membrane), a sodium branch with a variable conductance and a battery at plus 50 millivolts, a potassium branch with a battery at minus 77 millivolts, and a leak branch. Arrows: current arrives along the core from the left, part of it charges the capacitor, sodium current flows in, potassium current flows out." height={200} max={300}>
      {E => {
        const out = [], yi = 34, yo = 156, xs = [E * 0.2, E * 0.4, E * 0.6, E * 0.8];
        out.push(<T key="in" x={6} y={12} a="start" c={ink.text}>inside the axon (the core)</T>);
        out.push(<T key="out" x={6} y={yo + 26} a="start" c={ink.text}>outside (ground)</T>);
        out.push(<L key="core" plain c={ink.neutral} sw={1.6} p={[[4, yi], [E - 4, yi]]} />);
        out.push(<R key="ra1" x={E * 0.06} y={yi - 5} w={22} h={10} c={ink.neutral} fill={ink.fill} r={1} />);
        out.push(<R key="ra2" x={E * 0.86} y={yi - 5} w={22} h={10} c={ink.neutral} fill={ink.fill} r={1} />);
        out.push(<T key="ral" x={E * 0.06 + 11} y={yi + 20} c={ink.muted}>Rₐ</T>);
        out.push(<L key="gnd" plain c={ink.neutral} sw={1.6} p={[[xs[0], yo], [xs[3], yo]]} />);
        const names = [['Cₘ', ink.neutral], ['Na', ink.Na], ['K', ink.K], ['leak', ink.line]];
        xs.forEach((x, i) => {
          const c = names[i][1];
          out.push(<L key={`w${i}`} plain c={c} sw={1.6} p={[[x, yi], [x, yo]]} />);
          if (i === 0) { out.push(<R key="cap" x={x - 10} y={94} w={20} h={6} c="none" fill={ink.ground} sw={0} r={0} />); out.push(<L key="c1" plain c={c} sw={2.4} p={[[x - 10, 94], [x + 10, 94]]} />); out.push(<L key="c2" plain c={c} sw={2.4} p={[[x - 10, 100], [x + 10, 100]]} />); }
          else { out.push(<R key={`g${i}`} x={x - 5} y={66} w={10} h={20} c={c} fill={ink.fill} r={1} />); out.push(<L key={`b${i}a`} plain c={c} sw={2.2} p={[[x - 8, 112], [x + 8, 112]]} />); out.push(<L key={`b${i}b`} plain c={c} sw={2.2} p={[[x - 4, 118], [x + 4, 118]]} />); }
          out.push(<T key={`n${i}`} x={x + 7} y={i === 0 ? 86 : 80} a="start" c={c}>{names[i][0]}</T>);
        });
        out.push(<T key="ena" x={xs[1] + 10} y={120} a="start" c={ink.Na}>+50</T>);
        out.push(<T key="ek" x={xs[2] + 10} y={120} a="start" c={ink.K}>−77</T>);
        out.push(<L key="ia" c={ink.text} sw={1.6} p={[[E * 0.02, yi - 8], [E * 0.16, yi - 8]]} />);
        out.push(<L key="naa" c={ink.Na} sw={1.4} p={[[xs[1] - 9, 102], [xs[1] - 9, 70]]} />);
        out.push(<L key="ka" c={ink.K} sw={1.4} p={[[xs[2] - 9, 70], [xs[2] - 9, 102]]} />);
        out.push(<T key="nai" x={xs[1] - 12} y={62} a="end" c={ink.Na}>in</T>);
        out.push(<T key="kai" x={xs[2] - 12} y={62} a="end" c={ink.K}>out</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F4: the travelling spike on a bare axon */

export function TravelFigure({ lengthMm, durationMs, speed }) {
  return <Figure id="travel">
    <Canvas label={`A bare axon drawn as a long tube, with the voltage along it at one instant above. The spike is a bump moving right. At its front sodium flows in; behind its peak potassium flows out; further back the membrane is refractory. Inside the axon current flows forward from the active part into the resting membrane ahead and returns outside: the local current loops. The part above minus 20 millivolts spans about ${fmt(lengthMm, 2)} millimetres: speed ${fmt(speed, 2)} metres per second times ${fmt(durationMs, 2)} milliseconds.`} height={206} max={300}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10, base = 92, peak = 34, c = x0 + (x1 - x0) * 0.5, w = (x1 - x0) * 0.12;
        const vx = x => { const d = (x - c) / w; return d > 0 ? base - (base - peak) * Math.exp(-d * d * 3) : base - (base - peak) * Math.exp(-d * d * 0.45) + (d < -1.6 ? 6 * Math.exp(-((d + 2.6) ** 2)) : 0); };
        const pts = []; for (let x = x0; x <= x1; x += 2) pts.push([x, vx(x)]);
        out.push(<L key="th" plain c={ink.warn} dash="4 3" sw={1.2} p={[[x0, 66], [x1, 66]]} />);
        out.push(<T key="tht" x={x0 + 2} y={62} a="start" c={ink.warn}>−20 mV</T>);
        out.push(<L key="v" plain c={ink.text} sw={2} p={pts} />);
        out.push(<T key="vt" x={x0} y={14} a="start" c={ink.text}>the spike now</T>);
        // axon tube
        out.push(<R key="ax" x={x0} y={118} w={x1 - x0} h={28} c={ink.neutral} r={10} />);
        out.push(<L key="na1" c={ink.Na} sw={1.6} p={[[c + w * 0.5, 104], [c + w * 0.5, 120]]} />);
        out.push(<T key="na" x={c + w * 0.5} y={100} c={ink.Na}>Na in</T>);
        out.push(<L key="k1" c={ink.K} sw={1.6} p={[[c - w * 1.4, 120], [c - w * 1.4, 104]]} />);
        out.push(<T key="k" x={c - w * 1.4} y={100} c={ink.K}>K out</T>);
        // loop: forward inside, out ahead, back outside
        out.push(<L key="lp1" c={ink.Na} sw={1.4} p={[[c, 132], [c + w * 2.2, 132]]} />);
        out.push(<L key="lp2" c={ink.Na} sw={1.4} dash="3 2" p={[[c + w * 2.4, 140], [c + w * 2.4, 156], [c - w * 0.2, 156], [c - w * 0.2, 148]]} />);
        out.push(<T key="lpt" x={c + w * 1.1} y={170} c={ink.Na}>local current loop</T>);
        out.push(<T key="ahead" x={x1} y={112} a="end" c={ink.muted}>rest ahead</T>);
        out.push(<T key="refr" x={x0} y={186} a="start" c={ink.K}>refractory behind</T>);
        out.push(<L key="len" plain c={ink.line} sw={2} p={[[c - w * 1.25, 66], [c + w * 0.55, 66]]} />);
        out.push(<T key="lent" x={(x0 + x1) / 2} y={202} c={ink.muted}>{`${fmt(lengthMm, 2)} mm = ${fmt(speed, 2)} m/s × ${fmt(durationMs, 2)} ms`}</T>);
        out.push(<L key="dir" c={ink.text} sw={1.6} p={[[x1 - 40, 10], [x1 - 4, 10]]} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F15: measuring a speed */

export function MeasureFigure() {
  return <Figure id="measure">
    <Canvas label="How the program measures a speed. A fibre with a stimulus at its left end. Two measuring points at one quarter and three quarters of the fibre. Below, the voltage at each point against time, each crossing minus 20 millivolts at a time t1 and t2. Speed is the distance between the points divided by t2 minus t1." height={212} max={300}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10, xa = x0 + (x1 - x0) * 0.25, xb = x0 + (x1 - x0) * 0.75;
        out.push(<R key="f" x={x0} y={26} w={x1 - x0} h={14} c={ink.neutral} r={6} />);
        out.push(<T key="st" x={x0} y={16} a="start" c={ink.Na}>stimulus</T>);
        out.push(<L key="sta" c={ink.Na} sw={1.4} p={[[x0 + 8, 18], [x0 + 8, 26]]} />);
        [[xa, 'x₁ (¼)'], [xb, 'x₂ (¾)']].forEach(([x, n], i) => { out.push(<L key={`m${i}`} c={ink.text} sw={1.4} p={[[x, 58], [x, 42]]} />); out.push(<T key={`mt${i}`} x={x} y={70} c={ink.text}>{n}</T>); });
        out.push(<L key="d" plain c={ink.line} sw={1} p={[[xa, 80], [xb, 80]]} />);
        out.push(<T key="dt" x={(xa + xb) / 2} y={92} c={ink.muted}>distance x₂ − x₁</T>);
        const ty = 170, tt = t => x0 + 20 + (x1 - x0 - 40) * t;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0 + 14, ty], [x1, ty]]} />);
        out.push(<L key="th" plain c={ink.warn} dash="4 3" sw={1.1} p={[[x0 + 14, 140], [x1, 140]]} />);
        out.push(<T key="tht" x={x0 + 12} y={136} a="start" c={ink.warn}>−20 mV</T>);
        const spike = (t0, key) => { const p = []; for (let t = 0; t <= 1; t += 0.02) { const d = (t - t0) / 0.05; p.push([tt(t), ty - 4 - 56 * (d > 0 ? Math.exp(-d * d * 0.6) : Math.exp(-d * d * 2.5))]); } return <L key={key} plain c={ink.text} sw={1.8} p={p} />; };
        out.push(spike(0.25, 's1')); out.push(spike(0.7, 's2'));
        out.push(<T key="t1" x={tt(0.22)} y={ty + 14} c={ink.text}>t₁</T>);
        out.push(<T key="t2" x={tt(0.67)} y={ty + 14} c={ink.text}>t₂</T>);
        out.push(<T key="sp" x={(x0 + x1) / 2} y={ty + 26} c={ink.Na}>speed = (x₂ − x₁) ÷ (t₂ − t₁)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F5: thin and thick */

export function ThicknessFigure() {
  return <Figure id="thickness">
    <Canvas label="Two bare axons side by side, one four times as thick as the other. Beside each, a bar shows how far a steady voltage spreads along it, the length constant: the thick axon's bar is twice as long, because the length constant grows with the square root of the diameter. A spike rebuilt over a twice longer reach, with the same membrane, travels twice as fast." height={130} max={300}>
      {E => {
        const out = [], x0 = 10;
        out.push(<R key="a1" x={x0} y={24} w={E * 0.55} h={6} c={ink.neutral} r={3} />);
        out.push(<T key="a1t" x={x0} y={16} a="start" c={ink.text}>diameter D</T>);
        out.push(<L key="l1" plain c={ink.Na} sw={3} p={[[x0, 42], [x0 + E * 0.22, 42]]} />);
        out.push(<T key="l1t" x={x0 + E * 0.22 + 4} y={46} a="start" c={ink.Na}>λₘ</T>);
        out.push(<R key="a2" x={x0} y={72} w={E * 0.55} h={24} c={ink.neutral} r={10} />);
        out.push(<T key="a2t" x={x0} y={66} a="start" c={ink.text}>diameter 4D</T>);
        out.push(<L key="l2" plain c={ink.Na} sw={3} p={[[x0, 110], [x0 + E * 0.44, 110]]} />);
        out.push(<T key="l2t" x={x0 + E * 0.44 + 4} y={114} a="start" c={ink.Na}>2 λₘ</T>);
        out.push(<T key="r" x={E - 6} y={46} a="end" c={ink.muted}>speed v</T>);
        out.push(<T key="r2" x={E - 6} y={114} a="end" c={ink.muted}>speed 2v</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F14a: why warming speeds, then blocks */

export function HeatFigure() {
  return <Figure id="heat">
    <Canvas label="Three panels from cool to hot. In each, the spike at one patch against time above, and below it the charging of the next patch towards the firing level. Cool: a long spike, the next patch charges past its firing level while the spike lasts. Warm: the gates open and close faster, the spike is shorter and the next patch is reached sooner, so the wave is faster. Hot: the spike is over so quickly that the next patch stops short of its firing level: the wave stops." height={210} max={300}>
      {E => {
        const out = [], cols = [['cool', 1.0, true], ['warm', 0.6, true], ['hot', 0.28, false]], pw = (E - 16) / 3;
        cols.forEach(([name, dur, ok], i) => {
          const x0 = 8 + i * pw, x1 = x0 + pw - 8, tt = t => x0 + (x1 - x0) * t;
          out.push(<T key={`n${i}`} x={(x0 + x1) / 2} y={14} c={ink.text} b>{name}</T>);
          const p = []; for (let t = 0; t <= 1; t += 0.02) { const d = t / (0.5 * dur); p.push([tt(t), 80 - 54 * (t < 0.04 ? t / 0.04 : Math.exp(-((d - 0.1) ** 2) * 2))]); }
          out.push(<L key={`s${i}`} plain c={ink.Na} sw={1.8} p={p} />);
          out.push(<T key={`sl${i}`} x={(x0 + x1) / 2} y={96} c={ink.Na}>spike here</T>);
          const q = []; const top = ok ? 1.25 : 0.7; for (let t = 0; t <= 1; t += 0.02) q.push([tt(t), 180 - 50 * top * (1 - Math.exp(-t / (0.35 * dur)))]);
          out.push(<L key={`th${i}`} plain c={ink.warn} dash="4 3" sw={1.1} p={[[x0, 140], [x1, 140]]} />);
          out.push(<L key={`q${i}`} plain c={ok ? ink.text : ink.warn} sw={1.8} p={q} />);
          out.push(<T key={`ql${i}`} x={(x0 + x1) / 2} y={198} c={ok ? ink.text : ink.warn}>{ok ? 'fires' : 'too low'}</T>);
        });
        out.push(<T key="fl" x={E - 8} y={134} a="end" c={ink.warn}>firing level</T>);
        out.push(<T key="nx" x={8} y={112} a="start" c={ink.muted}>next patch:</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F6: a wrapped fibre */

export function AnatomyFigure({ axon = 2.6, ratio = 0.62, membranes = 102 }) {
  return <Figure id="anatomy">
    <Canvas label={`A wrapped axon cut lengthwise through its middle, a schematic not to scale along its length. The axon runs through as a band; on the right-hand internode the wrapping cell's nucleus sits in a thin layer of its cytoplasm outside the turns; above and below it lie the turns of membrane of the sheath, each wrapping cell coiling many turns around one stretch, the internode, and leaving a short bare gap, the node, between itself and the next. Next to the node the turns of the sheath end one by one in loops against the axon: the paranode. Labels: spacing L from node to node; the axon's diameter D_a, ${fmt(axon, 1)} micrometres; the outer diameter D; sheath ratio D_a over D, ${fmt(ratio, 2)}; about ${fmt(membranes, 0)} membranes in series across the sheath.`} height={202} max={300}>
      {E => {
        const out = [], y = 92, x0 = 6, x1 = E - 6, rr = 16;
        const f = kitFibre({ x0: x0 - 4, x1: x1 + 26, y, rr, g: ratio, internodes: 2, node: 1.4, section: true, nodeColour: ink.Na });
        const nx = f.nodes, Rs = f.R;
        out.push(<g key="fibre">{f.el}</g>);
        // the wrapping cell's outer cytoplasm and nucleus, outside the turns of the right-hand internode
        const xm = (nx[1] + nx[2]) / 2, top = y - Rs, lens = (cx, cy, rx, ry, k = 30) => Array.from({ length: k + 1 }, (_, i) => { const t = Math.PI * i / k; return [cx + rx * Math.cos(t), cy - ry * Math.sin(t)]; });
        const cyto = [...lens(xm, top + 0.3, 30, 5.2), [xm - 30, top + 0.3]], nuc = Array.from({ length: 33 }, (_, i) => { const t = 2 * Math.PI * i / 32; return [xm + 15 * Math.cos(t), top - 2.4 + 1.8 * Math.sin(t)]; });
        out.push(<Units key="schwann"><path d={`M${cyto.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L')}Z`} fill={ink.fill} stroke={ink.neutral} strokeWidth={1} vectorEffect="non-scaling-stroke" /><path d={`M${nuc.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L')}Z`} fill={ink.line} stroke={ink.neutral} strokeWidth={0.9} vectorEffect="non-scaling-stroke" /></Units>);
        out.push(<T key="nuc" x={xm} y={top - 9} c={ink.neutral}>nucleus</T>);
        out.push(<T key="axt" x={x0} y={y + 44} a="start" c={ink.neutral}>axon</T>);
        nx.forEach((x, i) => { out.push(<L key={`n${i}`} c={ink.Na} sw={1.4} p={[[x, y - 48], [x, y - Rs - 3]]} />); });
        out.push(<T key="nt" x={nx[1]} y={y - 52} c={ink.Na}>node</T>);
        out.push(<T key="pn" x={nx[1] + 30} y={y + 52} c={ink.My}>paranode loops</T>);
        out.push(<L key="pna" c={ink.My} sw={1.2} p={[[nx[1] + 22, y + 40], [nx[1] + 6, y + rr + 3]]} />);
        out.push(<T key="sh" x={x0} y={y - 62} a="start" c={ink.My}>sheath (myelin)</T>);
        out.push(<L key="sha" plain c={ink.My} sw={1} p={[[x0 + 40, y - 57], [(nx[0] + nx[1]) / 2, y - Rs + 1]]} />);
        out.push(<L key="sp" plain c={ink.text} sw={1} p={[[nx[1], y + 66], [nx[2], y + 66]]} />);
        out.push(<L key="spa" plain c={ink.text} sw={1} p={[[nx[1], y + 61], [nx[1], y + 70]]} />);
        out.push(<L key="spb" plain c={ink.text} sw={1} p={[[nx[2], y + 61], [nx[2], y + 70]]} />);
        // dimension lines: the axon's diameter in the bare stretch at the right, the outer diameter across a sheath
        const xa = x1 - 9, xo = nx[1] - 20;
        out.push(<L key="da1" c={ink.neutral} sw={1.1} head={3.5} p={[[xa, y], [xa, y - rr]]} />);
        out.push(<L key="da2" c={ink.neutral} sw={1.1} head={3.5} p={[[xa, y], [xa, y + rr]]} />);
        out.push(<T key="dal" x={xa} y={y + 26} c={ink.neutral}>Dₐ</T>);
        out.push(<L key="do1" c={ink.My} sw={1.1} head={3.5} p={[[xo, y], [xo, y - Rs]]} />);
        out.push(<L key="do2" c={ink.My} sw={1.1} head={3.5} p={[[xo, y], [xo, y + Rs]]} />);
        out.push(<T key="dol" x={xo + 6} y={y + 38} a="start" c={ink.My}>D</T>);
        out.push(<T key="spt" x={(nx[1] + nx[2]) / 2} y={y + 85} c={ink.text}>spacing L (internode)</T>);
        out.push(<T key="da" x={x0} y={y + 100} a="start" c={ink.neutral}>{`Dₐ = ${fmt(axon, 1)} µm (axon); D = outer diameter`}</T>);
        out.push(<T key="ra" x={x0} y={14} a="start" c={ink.muted}>{`sheath ratio Dₐ ÷ D = ${fmt(ratio, 2)}`}</T>);
        return out;
      }}
    </Canvas>
    <figcaption className="prop-caption-note">Cut lengthwise, not to scale: a real internode is about a hundred times longer than the fibre is wide, the node about 1 µm, and the sheath has far more turns than the five drawn. In a nerve of the limbs the wrapping cell is a Schwann cell, one per internode, and its nucleus lies in the thin layer of cytoplasm outside the turns; it is drawn on one internode only.</figcaption>
  </Figure>;
}

/* ---------------------------------------------------------------- the mouse: three spacings to one scale */

export function TeasedFigure() {
  const rows = [
    { name: 'mutant, 3 weeks: 329 µm', L: 328.7, c: ink.Na, note: 'measured' },
    { name: 'normal, 3 weeks: about 455 µm', L: 455, c: ink.neutral, note: 'read by eye from a chart' },
    { name: 'spacing alone would need: 1,316 µm', L: 1316, c: ink.warn, note: 'the ceiling, 4 × 329' },
  ];
  return <Figure id="teased">
    <Canvas label="Three single fibres teased out of a nerve, drawn to one scale over 1.5 millimetres, nodes marked. Top: the mutant mouse at 3 weeks, nodes 329 micrometres apart, about three internodes per millimetre. Middle: a normal mouse at 3 weeks, about 455 micrometres, read by eye from the paper's figure, about two per millimetre. Bottom: the spacing that spacing alone would need to halve the speed, 1,316 micrometres, under one per millimetre." height={178} max={300}>
      {E => {
        const out = [], x0 = 8, mm = (E - 22) / 1.5, ys = [30, 82, 134];
        rows.forEach((r, i) => {
          const y = ys[i], node = 1.2, s = 1.6, internode = r.L / 1000 * mm / s - node, n = Math.max(1, Math.floor((1.5 * mm / s - 10) / (internode + node)));
          out.push(<T key={`h${i}`} x={x0} y={y - 13} a="start" c={i === 1 ? ink.text : r.c}>{r.name}</T>);
          out.push(<Units key={`f${i}`}><MyelinatedAxon at={{ x: x0 - 5 * s, y, scale: s }} internodes={n} internode={internode} node={node} r={1.1} g={0.62} cell="none" nodeColour={r.c} /></Units>);
          axonLayout({ internodes: n, internode, node }).nodes.forEach((nx, j) => out.push(<L key={`t${i}-${j}`} plain c={r.c} sw={1.6} p={[[x0 - 5 * s + s * nx, y - 6], [x0 - 5 * s + s * nx, y - 3]]} />));
          out.push(<T key={`s${i}`} x={E - 8} y={y + 17} a="end" c={ink.muted}>{r.note}</T>);
        });
        out.push(<L key="bar" plain c={ink.text} sw={1.4} p={[[x0, 164], [x0 + mm, 164]]} />);
        out.push(<L key="bar1" plain c={ink.text} sw={1.4} p={[[x0, 160], [x0, 168]]} />, <L key="bar2" plain c={ink.text} sw={1.4} p={[[x0 + mm, 160], [x0 + mm, 168]]} />);
        out.push(<T key="bart" x={x0 + mm / 2} y={176} c={ink.text}>1 mm</T>);
        return out;
      }}
    </Canvas>
    <figcaption className="prop-caption-note">To one scale along the fibre; the thickness is not to scale. Internode lengths are those of section 5: the mutant’s from the paper’s text, the normal mice’s read by eye from its figure of teased quadriceps fibres [source: <a href="#ref-wu">Wu and colleagues 2012</a>], and the third the least spacing at which the square-root ceiling would allow a halving [ours]. Real fibres differ from internode to internode; each row is drawn at its mean.</figcaption>
  </Figure>;
}

/* ---------------------------------------------------------------- F7: our discretised fibre */

export function ModelFigure({ membranes }) {
  return <Figure id="model">
    <Canvas label={`The fibre as the program builds it. A row of compartments joined by resistors along the core. A node compartment, 1 micrometre long, carries sodium and potassium channels and its own capacitor; beside it an extra capacitor with no channels is the node load. Each internode is cut into 10 passive segments; each segment's membrane is the sheath: a capacitor and a leak divided by about ${fmt(membranes, 0)} membranes in series. A stimulus enters the first three nodes; speed is timed at the nodes at one quarter and three quarters of the fibre.`} height={206} max={300}>
      {E => {
        const out = [], y = 40, yo = 128, x0 = 8, x1 = E - 8;
        out.push(<L key="core" plain c={ink.neutral} sw={1.6} p={[[x0, y], [x1, y]]} />);
        out.push(<L key="gnd" plain c={ink.neutral} sw={1.2} p={[[x0, yo], [x1, yo]]} />);
        out.push(<T key="co" x={x0} y={y - 8} a="start" c={ink.muted}>core (Rₐ between compartments)</T>);
        const node = x => { out.push(<R key={`n${x}`} x={x - 7} y={y + 26} w={14} h={30} c={ink.Na} fill={ink.fill} r={1} />); out.push(<L key={`nw${x}`} plain c={ink.Na} sw={1.4} p={[[x, y], [x, y + 26]]} />); out.push(<L key={`nw2${x}`} plain c={ink.Na} sw={1.4} p={[[x, y + 56], [x, yo]]} />); out.push(<L key={`ld${x}`} plain c={ink.load} sw={1.4} p={[[x + 12, y], [x + 12, y + 70], [x + 12, yo]]} />); out.push(<L key={`lc${x}`} plain c={ink.load} sw={2.2} p={[[x + 7, y + 68], [x + 17, y + 68]]} />); out.push(<L key={`lc2${x}`} plain c={ink.load} sw={2.2} p={[[x + 7, y + 73], [x + 17, y + 73]]} />); };
        const nA = x0 + 14, nB = x1 - 30;
        node(nA); node(nB);
        const segs = 10, a = nA + 24, b = nB - 10;
        for (let i = 0; i <= segs; i++) { const xr = a + (b - a) * i / segs - 3; out.push(<R key={`ra${i}`} x={xr} y={y - 2.5} w={6} h={5} c={ink.neutral} fill={ink.fill} sw={1} r={0.5} />); }
        for (let i = 0; i < segs; i++) { const x = a + (b - a) * (i + 0.5) / segs; out.push(<L key={`s${i}`} plain c={ink.My} sw={1} p={[[x, y], [x, y + 30]]} />); out.push(<L key={`sc${i}`} plain c={ink.My} sw={1.8} p={[[x - 3, y + 30], [x + 3, y + 30]]} />); out.push(<L key={`sc2${i}`} plain c={ink.My} sw={1.8} p={[[x - 3, y + 34], [x + 3, y + 34]]} />); out.push(<L key={`sw${i}`} plain c={ink.My} sw={1} p={[[x, y + 34], [x, yo]]} />); }
        out.push(<T key="nl" x={x0} y={yo + 16} a="start" c={ink.Na}>amber: node with channels</T>);
        out.push(<T key="ll" x={x0} y={yo + 30} a="start" c={ink.load}>cyan: load, no channels</T>);
        out.push(<T key="il" x={x0} y={yo + 46} a="start" c={ink.My}>lavender: 10 sheath segments,</T>);
        out.push(<T key="il2" x={x0} y={yo + 60} a="start" c={ink.My}>{`each Cₘ ÷ ${fmt(membranes, 0)}`}</T>);
        out.push(<T key="ft" x={x0} y={14} a="start" c={ink.muted}>stimulus → nodes 1–3; timed at ¼ and ¾</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
