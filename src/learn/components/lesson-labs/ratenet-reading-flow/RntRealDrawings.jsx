import { useId } from 'react';
import { Canvas, C, Figure, ink, L, T, Units } from './RntShared.jsx';
import { CortexSlab, cortexLayers } from '../anatomy/CortexSlab.jsx';
import { Basket, basketPoint, Pyramidal, pyramidalPoint } from '../anatomy/NeuronTypes.jsx';
import { Micropipette, micropipettePoint } from '../anatomy/Electrodes.jsx';
import { OpticFibre, opticFibrePoint } from '../anatomy/OpticFibre.jsx';
import { Capacitor, Resistor, Switch } from '../anatomy/CircuitSymbols.jsx';
import { Eye, eyePoint } from '../anatomy/Eye.jsx';
import { Fly, flyPoint } from '../anatomy/ModelOrganisms.jsx';

/* The real objects behind the lesson's models (full pass, Dec 2026): the patch of cortex with its
 * excitatory and inhibitory cells, the recording pipette and the light; one noisy integrator as a
 * circuit; the eye held still by the brainstem's integrator; the fly on its ball under the
 * microscope.  Colours as on the whole page: amber E, blue I, warn the light and the threshold. */

const lw = t => String(t).replace(/_/g, '').length * 6.2;   // a label's width in units (monospace)

/* ---------------------------------------------------------------- R1 the patch of cortex */

export function TissueFigure() {
  const clip = `rnt-slab-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return <Figure id="tissue">
    <Canvas label="A patch of cortex cut at right angles to its surface, schematic: the pia on top, layer II/III below it. Three pyramidal cells, the excitatory cells, drawn amber, stand in layer II/III with their apical dendrites rising to the surface. An amber arrow from the axon of the left cell to a dendrite of the middle one is excitation of excitatory cells by each other. Amber arrows from the pyramidal axons run down to two basket cells, the inhibitory cells, drawn blue: excitation drives inhibition. The basket cells' axons wrap the pyramidal cell bodies, inhibition of excitatory cells, and a blunt blue line from one basket cell to the other is inhibition of inhibitory cells. A glass pipette from the upper left enters the middle pyramidal cell: recording inside a cell. An optical fibre above the basket cells sends a cone of light down: a light that drives the inhibitory cells only." height={E => (E < 262 ? 248 : 234)} max={300}>
      {E => {
        const narrow = E < 262, out = [], pia = 40, depth = 146, sc = 0.62, sb = 0.66;
        const sy = pia + 0.27 * depth, by = pia + 0.52 * depth;
        const px = [0.23, 0.44, 0.88].map(f => f * E), fx = 0.66 * E;
        const pyr = px.map(x => ({ x, y: sy, scale: sc })), ap = (sy - pia - 19) / sc;
        const bas = [{ x: fx - 20, y: by, scale: sb }, { x: fx + 19, y: by + 10, scale: sb, flip: true }];
        const tgt = (b, list) => list.map(p => [(b.flip ? -1 : 1) * (p.x - b.x) / b.scale, (p.y - b.y) / b.scale]);
        const t1 = tgt(bas[0], [pyr[0], pyr[1]]), t2 = tgt(bas[1], [pyr[2]]);
        const layers = cortexLayers({ depth, white: 0 }), l23 = layers.find(l => l.name === 'II/III'), l5 = layers.find(l => l.name === 'V');
        const legY = pia + depth + 16;
        const inside = [[3, pia + l23.top + 12, 'start', 'II/III'], [3, pia + l5.mid + 4, 'start', 'V']];
        const clear = inside.map(([x, y, a, t]) => { const w = lw(t), x0 = a === 'end' ? x - w : x; return [x0 - 3, y - 11 - pia, x0 + w + 2, y + 4 - pia]; });
        const fibre = { x: fx, y: pia - 4 }, lightDepth = depth * 0.72;
        const ps = pyramidalPoint('soma', pyr[1]), pip = { x: ps[0], y: ps[1], rotate: -32 }, pTop = micropipettePoint('top', pip, { length: 58, width: 4.2, kind: 'sharp' });
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 0, y: pia }} width={E} depth={depth} white={0} texture={0.5} vessels={false} clear={clear} />
          <OpticFibre at={fibre} length={14} ferrule={12} width={2.4} light={lightDepth} lightColour={ink.warn} lightOpacity={0.28} />
          <clipPath id={clip}><path d={`M0 ${pia}H${E}V${pia + depth}H0Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}>
            {bas.map((b, i) => <Basket key={`b${i}`} at={b} targets={i ? t2 : t1} targetScale={sc / sb} drawTargets={false} stroke={ink.I} axonStroke={ink.I} somaFill={ink.I} />)}
            {pyr.map((c, i) => <Pyramidal key={`p${i}`} at={c} apical={ap} length={34} collaterals={false} stroke={ink.E} somaFill={ink.E} />)}
          </g>
          <Micropipette at={pip} kind="sharp" length={58} width={4.2} fillTo={0.86} />
        </Units>);
        // excitation onto excitatory cells: the left cell's axon branch to a dendrite of the middle one
        const h0 = pyramidalPoint('hillock', pyr[0]), d1 = pyramidalPoint('basalLeft', pyr[1]), yr = sy + 13;
        out.push(<L key="ee" c={ink.E} sw={1.5} head={4} p={[[h0[0] + 1, h0[1] + 3], [h0[0] + 8, yr], [d1[0] - 6, yr], [d1[0], d1[1] + 1.5]]} />);
        // excitation onto inhibitory cells: each pyramidal axon gives a branch to the nearer basket cell
        [[0, 0], [1, 0], [2, 1]].forEach(([p, b]) => {
          const a = pyramidalPoint('axonEnd', pyr[p], { length: 34 }), s = basketPoint('soma', bas[b]);
          const end = [s[0] + (a[0] < s[0] ? -4.2 : 4.2), s[1] + 1.5];
          out.push(<L key={`ei${p}`} c={ink.E} sw={1.1} head={3.6} p={[[a[0], a[1] - 1], [end[0] + (a[0] - end[0]) * 0.35, end[1] + 6], end]} />);
        });
        // inhibition onto inhibitory cells: a blunt line from the right basket cell to the left one
        const s1 = basketPoint('soma', bas[0]), s2 = basketPoint('soma', bas[1]), ii = [[s2[0] - 3, s2[1] + 5], [(s1[0] + s2[0]) / 2, s2[1] + 13], [s1[0] + 3, s1[1] + 6]];
        out.push(<L key="ii" plain c={ink.I} sw={1.5} p={ii} />);
        out.push(<L key="iib" plain c={ink.I} sw={2.4} p={[[s1[0] + 0.5, s1[1] + 8.5], [s1[0] + 5.5, s1[1] + 3.5]]} />);
        // labels
        const tipF = opticFibrePoint('top', fibre, { length: 14, ferrule: 12 });
        out.push(<T key="fib" x={tipF[0] - 8} y={pia - 10} a="end" c={ink.warn}>{narrow ? 'fibre' : 'optical fibre'}</T>);
        if (!narrow) out.push(<T key="pip0" x={pTop[0] - 7} y={pTop[1] - 8} a="end" c={ink.neutral}>recording</T>);
        out.push(<T key="pip" x={pTop[0] - 7} y={pTop[1] + (narrow ? -8 : 4)} a="end" c={ink.neutral}>pipette</T>);
        out.push(<T key="pia" x={2} y={pia - 5} a="start" c={ink.muted}>pia</T>);
        inside.forEach(([x, y, a, t]) => out.push(<T key={`ly${t}`} x={x} y={y} a={a} c={ink.muted}>{t}</T>));
        out.push(<T key="lE" x={2} y={legY} a="start" c={ink.E}>amber: pyramidal cells (E)</T>);
        out.push(<T key="lI" x={2} y={legY + 13} a="start" c={ink.I}>blue: basket cells (I)</T>);
        out.push(<T key="lL" x={narrow ? 2 : E - 2} y={narrow ? legY + 26 : legY + 13} a={narrow ? 'start' : 'end'} c={ink.warn}>light: drives I only</T>);
        return out;
      }}
    </Canvas>
    <p className="rnt-caption-note">Schematic, not to scale and not of any recorded circuit: a real patch holds thousands of cells, each pyramidal cell has thousands of synapses, and the dendrites are much reduced. The light acts only on cells made to carry a light-sensitive channel, here the basket cells; the cone is the fibre’s geometric one (half-angle 17°), which scattering widens in real tissue [choice].</p>
  </Figure>;
}

/* ---------------------------------------------------------------- R2 one noisy integrator as a circuit */

/* One trace of the page's integrator (τ_m 20 ms, θ 20 mV, reset 10 mV, t_ref 2 ms) at input mean
 * 18 mV and noise 4 mV, Euler steps of 0.1 ms, a fixed seed: drawn, not quoted. */
function noisyTrace({ mu = 18, sigma = 4, T = 200, dt = 0.1, seed = 11 } = {}) {
  let s = seed >>> 0;
  const u = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
  const v = [], spikes = [];
  let V = 10, hold = 0;
  for (let i = 0; i * dt <= T; i += 1) {
    if (hold > 0) { hold -= dt; V = 10; } else {
      V += dt / 20 * (mu - V) + sigma * Math.sqrt(2 * dt / 20) * g();
      if (V >= 20) { spikes.push(i * dt); v.push([i * dt, 20]); V = 10; hold = 2; continue; }
    }
    v.push([i * dt, V]);
  }
  return { v, spikes };
}
const TRACE = noisyTrace();

export function NoisyCellFigure() {
  return <Figure id="noisy-cell">
    <Canvas label={`One leaky integrate-and-fire cell as a circuit, above, and one simulated trace of its voltage, below. In the circuit an input current, its mean mu plus noise, charges the membrane capacitor C_m; a leak resistor in parallel lets the charge run out with the time constant tau_m of 20 milliseconds. A comparator watches the voltage V: when it reaches theta, 20 millivolts above rest, it counts a spike and closes a switch that resets the voltage to 10 millivolts and holds it there for 2 milliseconds. The trace shows the voltage over 200 milliseconds at a mean input of 18 millivolts, below theta, with noise of 4 millivolts: the voltage wanders and crosses theta ${TRACE.spikes.length} times, each crossing a spike and a reset.`} height={244} max={300}>
      {E => {
        const out = [], top = 22, bot = 92, x0 = 30, xC = 76, xR = 112, xS = Math.min(E - 30, 176);
        out.push(<T key="in" x={2} y={top - 8} a="start" c={ink.muted}>inside: V</T>);
        out.push(<T key="out" x={2} y={bot + 14} a="start" c={ink.muted}>outside (rest)</T>);
        out.push(<L key="rt" plain c={ink.neutral} sw={1.4} p={[[x0, top], [xS + 12, top]]} />);
        out.push(<L key="rb" plain c={ink.neutral} sw={1.4} p={[[x0, bot], [xS + 12, bot]]} />);
        // the noisy current source
        const ym = (top + bot) / 2;
        out.push(<L key="sw" plain c={ink.neutral} sw={1.4} p={[[x0, top], [x0, ym - 11]]} />);
        out.push(<L key="sw2" plain c={ink.neutral} sw={1.4} p={[[x0, ym + 11], [x0, bot]]} />);
        out.push(<C key="src" x={x0} y={ym} r={11} c={ink.E} />);
        out.push(<L key="srca" c={ink.E} sw={1.6} head={4} p={[[x0, ym + 7], [x0, ym - 7]]} />);
        out.push(<L key="noise" plain c={ink.E} sw={1} p={Array.from({ length: 9 }, (_, i) => [x0 + 14 + i * 2.2, ym - 4 + (i % 2 ? -3 : 3) * (1 - i / 12)])} />);
        out.push(<T key="srct" x={E - 2} y={bot + 14} a="end" c={ink.E}>source: μ + noise</T>);
        out.push(<Units key="parts">
          <Capacitor at={{ x: xC, y: top, rotate: 90 }} len={bot - top} gap={5} plate={16} stroke={ink.text} />
          <Resistor at={{ x: xR, y: top, rotate: 90 }} len={bot - top} body={22} h={8} stroke={ink.neutral} />
          <Switch at={{ x: xS, y: bot - 26, rotate: 90 }} len={18} stroke={ink.warn} />
        </Units>);
        out.push(<T key="ct" x={xC + 11} y={ym + 4} a="start" c={ink.text}>C_m</T>);
        out.push(<T key="rtx" x={xR + 8} y={ym + 4} a="start" c={ink.neutral}>leak</T>);
        // comparator and reset switch on the right
        out.push(<L key="cw" plain c={ink.warn} sw={1.4} p={[[xS, top], [xS, top + 8]]} />);
        out.push(<L key="cmp" plain close c={ink.warn} sw={1.4} p={[[xS - 14, top + 8], [xS + 14, top + 8], [xS, top + 30]]} />);
        out.push(<T key="cmpt" x={xS} y={top + 19} c={ink.warn}>θ</T>);
        out.push(<L key="cw2" plain c={ink.warn} sw={1.4} dash="3 2" p={[[xS, top + 30], [xS, bot - 26]]} />);
        out.push(<L key="cw3" plain c={ink.warn} sw={1.4} p={[[xS, bot - 8], [xS, bot]]} />);
        out.push(<T key="rs" x={xS - 6} y={bot - 12} a="end" c={ink.warn}>reset</T>);
        // the trace below
        const tx0 = 30, tx1 = E - 6, ty = v => 222 - (v - 6) * 5.4, tt = t => tx0 + (tx1 - tx0) * t / 200;
        out.push(<L key="th" plain c={ink.warn} sw={1.1} dash="4 3" p={[[tx0, ty(20)], [tx1, ty(20)]]} />);
        out.push(<T key="tht" x={tx0 - 3} y={ty(20) + 4} a="end" c={ink.warn}>θ</T>);
        out.push(<L key="rl" plain c={ink.axis} sw={1} dash="2 3" p={[[tx0, ty(10)], [tx1, ty(10)]]} />);
        out.push(<T key="rlt" x={tx0 - 3} y={ty(10) + 4} a="end" c={ink.muted}>10</T>);
        out.push(<L key="tr" plain c={ink.text} sw={1.1} p={TRACE.v.filter((_, i) => i % 4 === 0).map(([t, v]) => [tt(t), ty(Math.max(6, v))])} />);
        TRACE.spikes.forEach((t, i) => out.push(<L key={`sp${i}`} plain c={ink.E} sw={1.6} p={[[tt(t), ty(20)], [tt(t), ty(20) - 12]]} />));
        out.push(<T key="vt" x={tx0} y={ty(20) - 16} a="start" c={ink.E}>spikes</T>);
        out.push(<T key="ax" x={tx1} y={238} a="end" c={ink.muted}>200 ms; mean 18 mV, below θ</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- R3 the eye held still */

const held = (t, g) => (t < 0.2 ? 0 : 20 * (g >= 1 ? 1 : Math.exp(-(t - 0.2) * (1 - g) / 0.02)));

export function EyeHoldFigure() {
  return <Figure id="eye-hold">
    <Canvas label="The eye in its orbit seen from the side, turned 20 degrees up after a quick movement and held there by the pull of its muscles; the superior rectus above the eyeball pulls it up. The pull is set by motor neurons whose rate a network in the brainstem holds after the movement is over: the neural integrator. Below, the eye's angle against time for 2 seconds: a quick turn to 20 degrees at 0.2 seconds, then, with a loop gain of exactly 1, the angle stays; with a loop gain of 0.99 it drifts back with an effective time constant of 2 seconds; with 0.9 it falls back within a fraction of a second. Curves from the formula tau_eff equals tau over 1 minus Gamma_E with tau 20 milliseconds." height={E => (E < 262 ? 266 : 238)} max={300}>
      {E => {
        const narrow = E < 262, out = [], k = narrow ? 2.1 : 2.7, at = { x: narrow ? 40 : 50, y: 62, scale: k };
        out.push(<Units key="eye"><Eye at={at} gaze={20} muscleColour={undefined} /></Units>);
        const sr = eyePoint('superiorRectus', at), cor = eyePoint('cornea', at, { gaze: 20 }), nv = eyePoint('nerve', at);
        const lx = narrow ? 130 : 162;
        out.push(<L key="srl" plain c={ink.axis} sw={1} p={[[sr[0] + 2, sr[1] - 1], [lx - 3, 20]]} />);
        out.push(<T key="srt" x={lx} y={24} a="start" c={ink.neutral}>superior rectus</T>);
        out.push(<T key="srt2" x={lx} y={37} a="start" c={ink.muted}>pulls the eye up</T>);
        out.push(<L key="nvl" plain c={ink.axis} sw={1} p={[[nv[0] + 2, nv[1] + 1], [lx - 3, 74]]} />);
        out.push(<T key="nvt" x={lx} y={78} a="start" c={ink.neutral}>optic nerve</T>);
        out.push(<L key="gz" c={ink.E} sw={1.3} head={4} p={[[cor[0] + 2, cor[1] + 1], [cor[0] - 9, cor[1] - 3]]} />);
        out.push(<T key="gzt" x={2} y={62 + 20 * k + 14} a="start" c={ink.E}>gaze 20° up</T>);
        out.push(<T key="int" x={lx} y={100} a="start" c={ink.E}>{narrow ? 'rate held' : 'rate held by the'}</T>);
        out.push(<T key="int2" x={lx} y={113} a="start" c={ink.E}>{narrow ? 'in brainstem' : 'brainstem integrator'}</T>);
        const y0 = narrow ? 250 : 222, h = 62, tx0 = 30, tx1 = E - 8, X = t => tx0 + (tx1 - tx0) * t / 2, Y = a => y0 - a / 20 * h;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[tx0, Y(24)], [tx0, y0], [tx1, y0]]} />);
        out.push(<T key="a20" x={tx0 - 3} y={Y(20) + 4} a="end" c={ink.muted}>20°</T>);
        out.push(<T key="a0" x={tx0 - 3} y={y0 + 4} a="end" c={ink.muted}>0</T>);
        [[1, ink.text, 'Γ_E = 1: stays'], [0.99, ink.E, '0.99: drifts back'], [0.9, ink.neutral, '0.9: falls back']].forEach(([g, c, nm], j) => {
          const p = Array.from({ length: 201 }, (_, i) => { const t = 2 * i / 200; return [X(t), Y(held(t, g))]; });
          out.push(<L key={`c${j}`} plain c={c} sw={j ? 1.4 : 1.9} dash={j === 2 ? '4 3' : undefined} p={p} />);
          const ty = [Y(20) - 5, Y(held(1.0, 0.99)) - 6, Y(4)][j];
          out.push(<T key={`n${j}`} x={j === 2 ? X(0.56) : tx1} y={ty} a={j === 2 ? 'start' : 'end'} c={c}>{nm}</T>);
        });
        out.push(<T key="tl" x={tx1} y={y0 + 13} a="end" c={ink.muted}>time, 2 s</T>);
        return out;
      }}
    </Canvas>
    <p className="rnt-caption-note">Drawn from the side, so the turn is upwards; the integrator Seung describes holds horizontal eye position, which a view from above would show. The curves are the formula τ<sub>eff</sub> = τ/(1 − Γ<sub>E</sub>) below with τ 20 ms [ours], not recordings.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- R4 the fly on its ball */

export function FlyRigFigure() {
  return <Figure id="fly-rig">
    <Canvas label="The preparation of Seelig and Jayaraman's experiment, schematic: a fruit fly seen from the side, its head and thorax fixed to a holder, walks on a light ball floated on a stream of air, so that the ball turns under its feet as it walks. A microscope objective above the head images the brain's ellipsoid body through a window in the head with two-photon calcium imaging. Round the fly a cylinder of lights, drawn by its far half with one lit stripe, shows a scene that turns as the ball turns: virtual reality. With the lights off, the fly can only use its own turning." height={E => 116 + 2 * (30 * Math.min(1.05, (E - 60) / 125) + 14) + 4} max={300}>
      {E => {
        const out = [], k = Math.min(1.05, (E - 60) / 125), fx = E * 0.5 - 50 * k, fy = 74, at = { x: fx, y: fy, scale: k };
        const fore = flyPoint('foreFoot', at), hind = flyPoint('hindFoot', at), head = flyPoint('backOfHead', at), hold = flyPoint('holder', at);
        const bx = (fore[0] + hind[0]) / 2, br = 30 * k + 14, bcy = Math.max(fore[1], hind[1]) + br - 1;
        // the far half of the cylinder of lights round the fly: its top and bottom edges, columns of lights, one lit stripe
        const cx = fx + 50 * k, rx = E / 2 - 8, top = fy - 40, bot = fy + 26, ry = 9;
        const arc = y => Array.from({ length: 33 }, (_, i) => { const a = Math.PI * i / 32; return [cx - rx * Math.cos(a), y - ry * Math.sin(a)]; });
        out.push(<L key="atop" plain c={ink.axis} sw={1.1} p={arc(top)} />);
        out.push(<L key="abot" plain c={ink.axis} sw={1.1} p={arc(bot)} />);
        Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i + 1) / 16, x = cx - rx * Math.cos(a), dy = ry * Math.sin(a);
          out.push(<L key={`col${i}`} plain c={i === 3 ? ink.E : ink.axis} sw={i === 3 ? 3 : 0.8} dash={i === 3 ? undefined : '2 2'} p={[[x, top - dy], [x, bot - dy]]} />); });
        // the ball, floated on air in a cup
        out.push(<C key="ball" x={bx} y={bcy} r={br} c={ink.line} fill={ink.fill} sw={1.3} />);
        out.push(<L key="bstripe" plain c={ink.axis} sw={1} p={Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * i / 24); return [bx + br * 0.72 * Math.cos(a) - br * 0.2, bcy - br * 0.7 * Math.sin(a) + br * 0.25]; })} />);
        out.push(<L key="cup" plain c={ink.neutral} sw={1.4} p={[[bx - br * 0.86, bcy + br * 0.36], [bx - br * 0.7, bcy + br * 0.82], [bx + br * 0.7, bcy + br * 0.82], [bx + br * 0.86, bcy + br * 0.36]]} />);
        [-0.3, 0, 0.3].forEach((d, i) => out.push(<L key={`air${i}`} c={ink.muted} sw={1} head={3} p={[[bx + d * br, bcy + br * 0.8 + 8], [bx + d * br, bcy + br * 0.84]]} />));
        out.push(<Units key="fly"><Fly at={at} holder /></Units>);
        // the objective above the head
        const ox = head[0] - 4 * k, ow = 13;
        out.push(<L key="obj" plain close c={ink.neutral} sw={1.3} fill={ink.fill} p={[[ox - ow, 2], [ox + ow, 2], [ox + ow, 13], [ox + 5, 22], [ox - 5, 22], [ox - ow, 13]]} />);
        out.push(<L key="beam" plain c={ink.warn} sw={1} dash="2 2" p={[[ox, 23], [head[0] - 2, head[1] - 4]]} />);
        out.push(<T key="objt" x={ox - ow - 4} y={14} a="end" c={ink.neutral}>objective</T>);
        out.push(<T key="hold" x={hold[0] + 4} y={14} a="start" c={ink.muted}>holder</T>);
        out.push(<L key="holdl" plain c={ink.axis} sw={1} p={[[hold[0], 6], [hold[0], hold[1]]]} />);
        out.push(<T key="arena" x={4} y={bot + 20} a="start" c={ink.E}>cylinder</T>);
        out.push(<T key="arena2" x={4} y={bot + 33} a="start" c={ink.E}>of lights</T>);
        out.push(<T key="ballt" x={bx + br + 4} y={bcy + 4} a="start" c={ink.neutral}>ball</T>);
        out.push(<T key="airt" x={bx + br + 4} y={bcy + 17} a="start" c={ink.muted}>on air</T>);
        return out;
      }}
    </Canvas>
    <p className="rnt-caption-note">Schematic, after the description in Seelig and Jayaraman’s abstract; the fly, the ball, the objective and the arena are not drawn to one scale.</p>
  </Figure>;
}
