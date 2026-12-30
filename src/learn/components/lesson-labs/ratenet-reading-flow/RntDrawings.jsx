import { Canvas, C, Figure, ink, L, R, T, Units } from './RntShared.jsx';
import { Pyramidal, sample } from '../anatomy/index.js';
import { HumanFigure } from '../anatomy/Primates.jsx';

/* Drawings of the things themselves (no measured data) for the lesson Firing-Rate Models and
 * Recurrent Network Dynamics.  Colours: amber E, blue I, neutral drive and axes, warn threshold. */

/* ---------------------------------------------------------------- D1 the dining hall */

export function HallFigure() {
  return <Figure id="hall">
    <Canvas label="The school dining hall at lunch, drawn as people seen from the front. Nine children, outlined amber, stand in three rows; arrows between their heads mean that loud talk makes neighbours talk louder. Two supervisors, outlined blue, stand on the right, each with a cup of coffee. An amber arrow from the children to the upper supervisor is the noise that brings a hush; a blunt-ended blue line from the lower supervisor back to the children is the hush itself; a short blunt line between the two supervisors is their getting in each other's way. Two counters at the bottom: loud words per minute and hushes per minute. The coffee is the extra drive." height={236} max={300}>
      {E => {
        const out = [], cx = E * 0.34, ks = 0.27, ka = 0.46;
        out.push(<T key="t" x={E / 2} y={12} c={ink.text} b>the hall = a small network</T>);
        out.push(<R key="hall" x={4} y={22} w={E - 8} h={156} c={ink.line} r={6} />);
        const kids = [[-44, 66], [-4, 62], [36, 66], [-50, 112], [-10, 108], [30, 112], [-40, 160], [0, 156], [40, 160]].map(([dx, y]) => [cx + dx, y]);
        const head = ([x, y], k = ks) => [x, y - 91 * k];
        out.push(<Units key="people">
          {kids.map(([x, y], i) => <HumanFigure key={`k${i}`} at={{ x, y, scale: ks }} stroke={ink.E} />)}
          {[[E - 58, 96], [E - 58, 170]].map(([x, y], i) => <HumanFigure key={`s${i}`} at={{ x, y, scale: ka }} stroke={ink.I} />)}
        </Units>);
        [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [1, 4], [4, 7]].forEach(([a, b], i) => {
          const [x1, y1] = head(kids[a]), [x2, y2] = head(kids[b]), d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d];
          out.push(<L key={`e${i}`} c={ink.E} sw={1.2} head={4} p={[[x1 + 6 * u[0], y1 + 6 * u[1]], [x2 - 6 * u[0], y2 - 6 * u[1]]]} />);
        });
        const sx = E - 58, s1 = head([sx, 96], ka), s2 = head([sx, 170], ka);
        // a cup of coffee by each supervisor: a mug with its handle and steam
        [[sx + 16, 70], [sx + 16, 144]].forEach(([x, y], i) => {
          out.push(<L key={`cup${i}`} plain close c={ink.neutral} sw={1.2} p={[[x, y], [x + 9, y], [x + 8, y + 11], [x + 1, y + 11]]} />);
          out.push(<L key={`cuph${i}`} plain c={ink.neutral} sw={1.1} p={[[x + 8.6, y + 3], [x + 12, y + 3.5], [x + 12, y + 7], [x + 8.2, y + 7.5]]} />);
          out.push(<L key={`st${i}`} plain c={ink.muted} sw={0.9} p={[[x + 3, y - 2], [x + 2, y - 5], [x + 3.5, y - 8]]} />);
        });
        const nz = head(kids[2]), hs = head(kids[5]);
        out.push(<L key="noise" c={ink.E} sw={1.6} p={[[nz[0] + 8, nz[1] - 2], [s1[0] - 12, s1[1] + 2]]} />);
        out.push(<L key="hush" plain c={ink.I} sw={1.8} p={[[s2[0] - 12, s2[1] + 2], [hs[0] + 10, hs[1] + 2]]} />);
        const hu = [hs[0] + 10 - s2[0] + 12, hs[1] - s2[1]], hm = Math.hypot(...hu), hn = [-hu[1] / hm * 5, hu[0] / hm * 5];
        out.push(<L key="hushbar" plain c={ink.I} sw={2.4} p={[[hs[0] + 10 + hn[0], hs[1] + 2 + hn[1]], [hs[0] + 10 - hn[0], hs[1] + 2 - hn[1]]]} />);
        out.push(<L key="ii" plain c={ink.I} sw={1.6} p={[[sx - 14, 104], [sx - 14, 124]]} />);
        out.push(<L key="iib" plain c={ink.I} sw={2.4} p={[[sx - 19, 124], [sx - 9, 124]]} />);
        out.push(<T key="ik" x={sx + 2} y={34} c={ink.I}>supervisors</T>);
        out.push(<T key="noiset" x={(nz[0] + s1[0]) / 2 - 8} y={(nz[1] + s1[1]) / 2 + 15} c={ink.E}>noise</T>);
        out.push(<T key="husht" x={(hs[0] + s2[0]) / 2 + 2} y={Math.max(hs[1], s2[1]) + 14} c={ink.I}>hush</T>);
        out.push(<T key="ek" x={6} y={194} a="start" c={ink.E}>children: talk spreads</T>);
        out.push(<T key="c1" x={6} y={210} a="start" c={ink.E}>loud words/min = R_E</T>);
        out.push(<T key="c2" x={6} y={226} a="start" c={ink.I}>hushes/min = R_I</T>);
        out.push(<T key="c3" x={E - 6} y={226} a="end" c={ink.neutral}>coffee = drive to I</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 the rate equation as a loop */

export function RateLoopFigure() {
  return <Figure id="rate-loop">
    <Canvas label="The rate equation as a chain. The input mean mu of t enters on the left, goes through the rate curve R infinity, which gives the rate the population is pulled towards, then through a leaky box with time constant tau, which makes the rate R of t follow that target with a lag. Under the chain a step in mu and the lagging rise of R are sketched." height={188} max={300}>
      {E => {
        const out = [], y = 50, w = (E - 40) / 3;
        out.push(<T key="mu" x={4} y={y + 4} a="start" c={ink.neutral}>μ(t)</T>);
        out.push(<L key="a1" c={ink.neutral} p={[[30, y], [42, y]]} />);
        out.push(<R key="b1" x={44} y={y - 18} w={w} h={36} c={ink.E} />);
        out.push(<T key="b1t" x={44 + w / 2} y={y + 4} c={ink.E}>R∞(μ)</T>);
        out.push(<T key="b1s" x={44 + w / 2} y={y + 32} c={ink.muted}>rate curve</T>);
        out.push(<L key="a2" c={ink.neutral} p={[[44 + w, y], [56 + w, y]]} />);
        out.push(<R key="b2" x={58 + w} y={y - 18} w={w} h={36} c={ink.neutral} />);
        out.push(<T key="b2t" x={58 + 1.5 * w} y={y + 4} c={ink.neutral}>lag τ</T>);
        out.push(<T key="b2s" x={58 + 1.5 * w} y={y + 32} c={ink.muted}>leak</T>);
        out.push(<L key="a3" c={ink.neutral} p={[[58 + 2 * w, y], [E - 30, y]]} />);
        out.push(<T key="R" x={E - 4} y={y + 4} a="end" c={ink.text}>R(t)</T>);
        out.push(<T key="tg" x={51 + w} y={y - 24} c={ink.muted}>target</T>);
        const x0 = 44, x1 = E - 30, yb = 160, yt = 120, xm = x0 + 0.3 * (x1 - x0);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, yt - 6], [x0, yb], [x1, yb]]} />);
        out.push(<L key="step" plain c={ink.neutral} sw={1.4} dash="4 3" p={[[x0, yb - 8], [xm, yb - 8], [xm, yt], [x1, yt]]} />);
        const pts = []; for (let i = 0; i <= 40; i += 1) { const x = xm + (x1 - xm) * i / 40; pts.push([x, yt + (yb - 8 - yt) * Math.exp(-i / 9)]); }
        out.push(<L key="rise" plain c={ink.text} sw={1.8} p={[[x0, yb - 8], [xm, yb - 8], ...pts]} />);
        out.push(<T key="lg1" x={xm + 6} y={yt - 6} a="start" c={ink.neutral}>target jumps</T>);
        out.push(<T key="lg2" x={x1} y={yb + 14} a="end" c={ink.text}>R follows within about τ</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D6 the E/I circuit */

export function CircuitFigure({ light = false }) {
  return <Figure id={light ? 'circuit-light' : 'circuit'}>
    <Canvas label={`Two populations wired together. An amber disc is the excitatory pool of 800 cells, a blue disc the inhibitory pool of 200. Arrows: w_EE from E back onto E, w_IE from E to I, a blunt line w_EI from I onto E and a blunt loop w_II from I onto I. Each arrow is made of k inputs per cell of a jump of Delta V millivolts, after a 1.5 millisecond delay. Outside drives mu_ext,E and mu_ext,I with their noise enter from above.${light ? ' A light adds a steady drive to the inhibitory pool only.' : ''}`} height={206} max={300}>
      {E => {
        const out = [], xe = E * 0.3, xi = E * 0.72, y = 118, r = 30;
        out.push(<C key="E" x={xe} y={y} r={r} c={ink.E} fill={ink.fill} sw={2.2} />);
        out.push(<T key="Et" x={xe} y={y - 8} c={ink.E} b>E</T>);
        out.push(<T key="En" x={xe} y={y + 6} c={ink.E}>800</T>);
        out.push(<T key="En2" x={xe} y={y + 18} c={ink.E}>cells</T>);
        out.push(<C key="I" x={xi} y={y} r={r} c={ink.I} fill={ink.fill} sw={2.2} />);
        out.push(<T key="It" x={xi} y={y - 8} c={ink.I} b>I</T>);
        out.push(<T key="In" x={xi} y={y + 6} c={ink.I}>200</T>);
        out.push(<T key="In2" x={xi} y={y + 18} c={ink.I}>cells</T>);
        out.push(<L key="EI" c={ink.E} sw={1.8} p={[[xe + r, y - 12], [xi - r - 1, y - 12]]} />);
        out.push(<T key="EIt" x={(xe + xi) / 2} y={y - 22} c={ink.E}>w_IE</T>);
        out.push(<L key="IE" plain c={ink.I} sw={1.8} p={[[xi - r, y + 12], [xe + r + 2, y + 12]]} />);
        out.push(<L key="IEb" plain c={ink.I} sw={2.6} p={[[xe + r + 2, y + 6], [xe + r + 2, y + 18]]} />);
        out.push(<T key="IEt" x={(xe + xi) / 2} y={y + 33} c={ink.I}>w_EI</T>);
        out.push(<L key="EE" c={ink.E} sw={1.8} p={[[xe - 16, y + r - 4], [xe - 30, y + r + 16], [xe - 4, y + r + 22], [xe - 2, y + r + 2]]} />);
        out.push(<T key="EEt" x={xe - 34} y={y + r + 34} a="start" c={ink.E}>w_EE</T>);
        out.push(<L key="II" plain c={ink.I} sw={1.8} p={[[xi + 16, y + r - 4], [xi + 30, y + r + 16], [xi + 4, y + r + 22], [xi + 2, y + r + 4]]} />);
        out.push(<L key="IIb" plain c={ink.I} sw={2.6} p={[[xi - 4, y + r + 4], [xi + 8, y + r + 4]]} />);
        out.push(<T key="IIt" x={xi + 34} y={y + r + 34} a="end" c={ink.I}>w_II</T>);
        out.push(<L key="dE" c={ink.neutral} sw={1.6} p={[[xe, 46], [xe, y - r - 2]]} />);
        out.push(<T key="dEt" x={xe} y={34} c={ink.neutral}>μ_ext,E + noise</T>);
        out.push(<L key="dI" c={light ? ink.warn : ink.neutral} sw={1.6} p={[[xi, 46], [xi, y - r - 2]]} />);
        out.push(<T key="dIt" x={xi} y={34} c={light ? ink.warn : ink.neutral}>{light ? 'μ_ext,I + light' : 'μ_ext,I + noise'}</T>);
        out.push(<T key="h" x={E / 2} y={12} c={ink.muted}>each arrow: k inputs × ΔV, 1.5 ms late</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7 one excitatory cell's inputs */

/* Where the synapses sit on one pyramidal cell, in the frame of the shared Pyramidal drawing
 * (soma at 0, 0; apical dendrite `APICAL` long).  The branch geometry repeats the first segment of
 * each dendrite of NeuronTypes.jsx (same angles, lengths and bends), so every site lies on a
 * drawn dendrite: 80 excitatory sites on spines (trunk 14, oblique branches 4 × 6, tuft 6 × 3,
 * basal dendrites 6 × 4) and 20 inhibitory boutons on the soma (12), the axon's initial segment
 * (4) and the first stretch of four basal dendrites (4), where basket and chandelier cells end. */
const APICAL = 60, AXON = 34;
const rad = d => d * Math.PI / 180, dir = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
function firstSegment(p, a, len, seed) {
  const bend = ((seed * 37) % 11 - 5) * 1.3;
  return [p, add(p, dir(a + bend * 0.5, len * 0.5)), add(p, dir(a + bend, len))];
}
function sitesOn(curve, n, from, to, width, flip = 0) {
  const s = sample(curve, 16), out = [];
  for (let k = 0; k < n; k += 1) {
    const i = Math.min(s.length - 2, Math.round((from + (to - from) * (n === 1 ? 0.5 : k / (n - 1))) * (s.length - 1)));
    const dx = s[i + 1][0] - s[i][0], dy = s[i + 1][1] - s[i][1], m = Math.hypot(dx, dy) || 1, side = (k + flip) % 2 ? 1 : -1;
    const nx = -dy / m * side, ny = dx / m * side;
    out.push({ base: [s[i][0] + nx * width, s[i][1] + ny * width], head: [s[i][0] + nx * (width + 1.6), s[i][1] + ny * (width + 1.6)] });
  }
  return out;
}
function inputSites() {
  const exc = [], inh = [];
  exc.push(...sitesOn([[0, -12], [0.8, -APICAL * 0.35], [-0.6, -APICAL * 0.7], [0, -APICAL]], 14, 0.04, 0.97, 1.3));
  [[0.3, -1, 38, 18], [0.45, 1, 34, 16], [0.62, -1, 30, 14], [0.78, 1, 26, 12]].forEach(([t, s, ang, len], i) => exc.push(...sitesOn(firstSegment([0, -APICAL * t], -90 + s * (90 - ang), len, 7 + i), 6, 0.2, 0.96, 0.6, i)));
  [-152, -125, -100, -78, -52, -28].forEach((a, i) => exc.push(...sitesOn(firstSegment([0, -APICAL], a, 14 + (i % 3) * 4, 11 + i), 3, 0.3, 0.95, 0.6, i)));
  const basal = [[-6.2, 3.8, 168, 20], [-5, 5.6, 134, 22], [-1.5, 6.2, 104, 17], [1.8, 6.2, 76, 19], [5, 5.6, 46, 22], [6.2, 3.8, 12, 20]].map(([x, y, a, len], i) => firstSegment([x * 1.1, y * 1.1], a, len, 3 + i));
  basal.forEach((c, i) => exc.push(...sitesOn(c, 4, 0.35, 0.97, 0.9, i)));
  // inhibitory: round the soma (not over the apex or the hillock), on the initial segment, on four basal stems
  // on the soma's outline (NeuronTypes' pyrSoma), outside it by a bouton's radius, skipping the apex and the hillock
  const soma = sample([[0, -11.5], [2.4, -6.6], [5.6, -1], [8, 4], [6.2, 6.6], [0, 7.2], [-6.2, 6.6], [-8, 4], [-5.6, -1], [-2.4, -6.6]], 12, true);
  const rim = soma.map(([x, y], i) => { const a = soma[(i + soma.length - 1) % soma.length], b = soma[(i + 1) % soma.length], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [x + dy / m * 1.9, y - dx / m * 1.9]; })
    .filter(([x, y]) => y > -8.6 && !(y > 5.5 && Math.abs(x) < 3.2));
  for (let k = 0; k < 12; k += 1) inh.push(rim[Math.floor((k + 0.5) * rim.length / 12)]);
  [11.5, 14.5, 17.5, 20.5].forEach((y, k) => inh.push([k % 2 ? 1.9 : -1.9, y]));
  [0, 2, 3, 5].forEach(i => { const [p, m] = basal[i]; inh.push([(p[0] + m[0]) / 2 + (i < 3 ? -0.6 : 0.6), (p[1] + m[1]) / 2 + 2]); });
  return { exc, inh };
}

export function CellInputsFigure({ kE = 80, kI = 20 }) {
  const { exc, inh } = inputSites();
  return <Figure id="cell-inputs">
    <Canvas label={`One excitatory cell, a pyramidal neuron drawn with its apical dendrite rising to a tuft, basal dendrites and a short axon. ${kE} amber synapses on spines along its dendrites are its excitatory inputs; ${kI} blue synapses on its cell body, the start of its axon and the base of its dendrites are its inhibitory inputs. Each spike arriving at an amber input adds a jump that decays in 3 milliseconds; at a blue input it subtracts a jump that decays in 6 milliseconds. On the right the summed input splits into an excitatory part above zero, an inhibitory part below, and their sum; the cell's voltage V integrates the sum. Schematic: a real cell has thousands of inputs.`} height={194} max={300}>
      {E => {
        const out = [], cx = 62, cy = 122;
        out.push(<Units key="cell"><g transform={`translate(${cx} ${cy})`}>
          <Pyramidal at={{}} apical={APICAL} length={AXON} />
          <path d={`M0 7.5L0.3 ${6 + AXON * 0.55}`} fill="none" stroke={ink.neutral} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
          <path d={exc.map(({ base, head }) => `M${base[0].toFixed(2)} ${base[1].toFixed(2)}L${head[0].toFixed(2)} ${head[1].toFixed(2)}`).join('')} fill="none" stroke={ink.E} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          {exc.map(({ head }, i) => <circle key={`e${i}`} cx={head[0]} cy={head[1]} r={1.05} fill={ink.E} />)}
          {inh.map(([x, y], i) => <ellipse key={`i${i}`} cx={x} cy={y} rx={1.7} ry={1.7} fill={ink.I} stroke={ink.ground} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />)}
        </g></Units>);
        out.push(<L key="vl" plain c={ink.axis} sw={1} p={[[cx + 3.6, cy - 4], [cx + 20, cy - 8]]} />);
        out.push(<T key="st" x={cx + 22} y={cy - 4.5} a="start" c={ink.text}>V</T>);
        out.push(<T key="ke" x={cx} y={14} c={ink.E}>{`k_E = ${kE}`}</T>);
        out.push(<T key="ki" x={cx} y={186} c={ink.I}>{`k_I = ${kI}`}</T>);
        const x0 = 128, x1 = E - 6, y0 = 84;
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="3 3" p={[[x0, y0], [x1, y0]]} />);
        const ex = [], ih = [], sm = [];
        for (let i = 0; i <= 60; i += 1) {
          const x = x0 + (x1 - x0) * i / 60, a = 26 + 6 * Math.sin(i * 0.9) + 4 * Math.sin(i * 2.3), b = 22 + 7 * Math.sin(i * 0.7 + 1) + 4 * Math.sin(i * 1.9);
          ex.push([x, y0 - a]); ih.push([x, y0 + b]); sm.push([x, y0 - (a - b)]);
        }
        out.push(<L key="ex" plain c={ink.E} sw={1.5} p={ex} />);
        out.push(<L key="ih" plain c={ink.I} sw={1.5} p={ih} />);
        out.push(<L key="sm" plain c={ink.text} sw={2} p={sm} />);
        out.push(<T key="ext" x={x0} y={y0 - 44} a="start" c={ink.E}>excitation</T>);
        out.push(<T key="iht" x={x0} y={y0 + 46} a="start" c={ink.I}>inhibition</T>);
        out.push(<T key="smt" x={x1} y={y0 + 62} a="end" c={ink.text}>white: sum</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7b the program's state */

export function StateFigure() {
  return <Figure id="state">
    <Canvas label="What the two programs hold. Left, the spiking network: one array per state variable with 1,000 entries (V, the excitatory and inhibitory input currents, and the refractory hold), and the delay as a ring of 15 spike vectors: a spike enters at one slot and is delivered 15 steps, 1.5 milliseconds, later. Right, the rate model holds just two numbers, R_E and R_I." height={190} max={300}>
      {E => {
        const out = [], x0 = 4, w = E * 0.58, rows = ['V', 'x_E', 'x_I', 'hold'];
        out.push(<T key="t1" x={x0} y={12} a="start" c={ink.text} b>spiking: 1,000 cells</T>);
        rows.forEach((nm, j) => {
          const y = 24 + j * 20;
          out.push(<T key={`n${j}`} x={x0} y={y + 11} a="start" c={ink.muted}>{nm}</T>);
          for (let i = 0; i < 10; i += 1) out.push(<R key={`c${j}${i}`} x={x0 + 58 + i * (w - 62) / 10} y={y} w={(w - 62) / 10 - 1.5} h={14} c={i >= 8 ? ink.I : ink.E} r={1} />);
        });
        out.push(<T key="dots" x={x0 + 58} y={118} a="start" c={ink.muted}>800 E, then 200 I</T>);
        const rx = x0 + 38, ry = 156, rr = 22;
        for (let i = 0; i < 15; i += 1) { const a = 2 * Math.PI * i / 15 - Math.PI / 2; out.push(<C key={`b${i}`} x={rx + rr * Math.cos(a)} y={ry + rr * Math.sin(a)} r={4} c={i === 0 ? ink.warn : ink.line} fill={i === 0 ? ink.warn : ink.fill} sw={1.2} />); }
        out.push(<T key="rt" x={rx + 34} y={ry - 6} a="start" c={ink.neutral}>delay ring: 15 steps</T>);
        out.push(<T key="rt2" x={rx + 34} y={ry + 8} a="start" c={ink.neutral}>of dt = 0.1 ms</T>);
        out.push(<T key="rt3" x={rx + 34} y={ry + 22} a="start" c={ink.warn}>● spikes in now</T>);
        const mx = E * 0.66 + 6;
        out.push(<T key="t2" x={mx} y={12} a="start" c={ink.text} b>rate model</T>);
        out.push(<R key="re" x={mx} y={30} w={E - mx - 6} h={22} c={ink.E} />);
        out.push(<T key="ret" x={mx + 6} y={45} a="start" c={ink.E}>R_E (Hz)</T>);
        out.push(<R key="ri" x={mx} y={60} w={E - mx - 6} h={22} c={ink.I} />);
        out.push(<T key="rit" x={mx + 6} y={75} a="start" c={ink.I}>R_I (Hz)</T>);
        out.push(<T key="two" x={mx} y={100} a="start" c={ink.muted}>two numbers</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D13 the oscillation loop */

export function OscLoopFigure() {
  return <Figure id="osc-loop">
    <Canvas label="Why slow inhibition makes a rhythm. Four steps go round a loop: E rises; I follows only after its slow synapse, tau_I; by then E is high, so I overshoots and pushes E down; E falls, I follows down late, and E rises again. Below, two traces against time: amber E leads, blue I lags by a quarter of a cycle." height={206} max={300}>
      {E => {
        const out = [], cx = E / 2, cy = 70, rx = Math.max(36, Math.min(80, E / 2 - 62)), ry = 40;
        const steps = [['E up', ink.E, -Math.PI / 2], ['I up', ink.I, 0], ['E down', ink.E, Math.PI / 2], ['I down', ink.I, Math.PI]];
        out.push(<L key="loop" plain c={ink.line} sw={1.2} dash="4 3" close p={Array.from({ length: 49 }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / 48), cy + ry * Math.sin(2 * Math.PI * i / 48)])} />);
        steps.forEach(([t, c, a], i) => {
          const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
          out.push(<C key={`d${i}`} x={x} y={y} r={4} c={c} fill={c} />);
          out.push(<T key={`t${i}`} x={x + (Math.cos(a) > 0.5 ? 8 : Math.cos(a) < -0.5 ? -8 : 0)} y={y + (Math.sin(a) < -0.5 ? -8 : Math.sin(a) > 0.5 ? 16 : 0)} a={Math.cos(a) > 0.5 ? 'start' : Math.cos(a) < -0.5 ? 'end' : 'middle'} c={c}>{t}</T>);
          if (Math.abs(Math.cos(a)) > 0.5) out.push(<T key={`l${i}`} x={x + (Math.cos(a) > 0 ? 8 : -8)} y={y + 13} a={Math.cos(a) > 0 ? 'start' : 'end'} c={c}>late</T>);
          const b = a + Math.PI / 4;
          out.push(<L key={`ar${i}`} c={ink.line} sw={1.2} p={[[cx + rx * Math.cos(b - 0.12), cy + ry * Math.sin(b - 0.12)], [cx + rx * Math.cos(b + 0.12), cy + ry * Math.sin(b + 0.12)]]} />);
        });
        const x0 = 20, x1 = E - 8, y0 = 168;
        out.push(<L key="tax" plain c={ink.axis} sw={1} p={[[x0, y0 + 16], [x1, y0 + 16]]} />);
        const tr = (ph, c, k) => <L key={k} plain c={c} sw={1.8} p={Array.from({ length: 61 }, (_, i) => [x0 + (x1 - x0) * i / 60, y0 - 12 * Math.sin(2 * Math.PI * 1.8 * i / 60 - ph)])} />;
        out.push(tr(0, ink.E, 'te')); out.push(tr(Math.PI / 2, ink.I, 'ti'));
        out.push(<T key="tl" x={x1} y={y0 + 28} a="end" c={ink.muted}>time</T>);
        out.push(<T key="te" x={x0} y={y0 - 18} a="start" c={ink.E}>E</T>);
        out.push(<T key="tiL" x={x0 + 26} y={y0 - 18} a="start" c={ink.I}>I lags</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D15 the line attractor */

export function LineAttractorFigure() {
  return <Figure id="line-attractor">
    <Canvas label="One population feeding back on itself with loop gain Gamma_E, in its linear range. Three lines show what a held rate does once the input pulse is over: with Gamma_E below 1 the arrows point back to zero and the rate fades with tau_eff equal to tau over 1 minus Gamma_E; at exactly 1 there are no arrows and any rate stays; above 1 the arrows point away and the rate grows." height={220} max={300}>
      {E => {
        const out = [], cx = 40, cy = 40;
        out.push(<C key="p" x={cx} y={cy} r={16} c={ink.E} fill={ink.fill} sw={2} />);
        out.push(<T key="pt" x={cx} y={cy + 4} c={ink.E}>E</T>);
        out.push(<L key="loop" c={ink.E} sw={1.6} p={[[cx + 12, cy - 11], [cx + 32, cy - 26], [cx + 34, cy + 2], [cx + 17, cy + 4]]} />);
        out.push(<T key="lt" x={cx + 40} y={cy - 12} a="start" c={ink.E}>loop gain Γ_E</T>);
        out.push(<L key="pulse" c={ink.neutral} sw={1.4} p={[[cx - 34, cy], [cx - 18, cy]]} />);
        out.push(<T key="pls" x={cx + 40} y={cy + 6} a="start" c={ink.neutral}>a pulse sets R, then goes</T>);
        const rowsY = [104, 150, 196], names = ['Γ_E < 1: fades', 'Γ_E = 1: stays', 'Γ_E > 1: grows'], x0 = 20, x1 = E - 10;
        rowsY.forEach((y, j) => {
          out.push(<L key={`ax${j}`} plain c={ink.axis} sw={1.2} p={[[x0, y], [x1, y]]} />);
          out.push(<T key={`z${j}`} x={x0} y={y + 14} a="start" c={ink.muted}>0</T>);
          out.push(<T key={`nm${j}`} x={x0} y={y - 10} a="start" c={j === 1 ? ink.text : ink.neutral}>{names[j]}</T>);
          [0.35, 0.6, 0.85].forEach((f, i) => {
            const x = x0 + f * (x1 - x0);
            if (j === 0) out.push(<L key={`a${j}${i}`} c={ink.neutral} sw={1.3} head={4} p={[[x + 10, y], [x - 10, y]]} />);
            if (j === 2) out.push(<L key={`a${j}${i}`} c={ink.neutral} sw={1.3} head={4} p={[[x - 10, y], [x + 10, y]]} />);
            if (j === 1) out.push(<C key={`a${j}${i}`} x={x} y={y} r={2.5} c={ink.text} fill={ink.text} />);
          });
        });
        out.push(<T key="tau" x={x1} y={rowsY[0] + 18} a="end" c={ink.muted}>τ_eff = τ / (1 − Γ_E)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D18 the engineer's decision chain */

export function DecisionFigure() {
  return <Figure id="decision">
    <Canvas label="The engineer's decision chain. A question about a recurrent network first meets a test: is the firing steady and asynchronous? If yes, the rate model with the network's own noise answers the sign of the response to extra drive, whether a fixed point loses stability, and the excitatory rate. If the question is about the frequency of a large rhythm, a fast transient, synchronous firing or the inhibitory rate, which the model put well off in our runs, run the network or the experiment." height={220} max={300}>
      {E => {
        const out = [], mid = E / 2;
        out.push(<R key="q" x={8} y={4} w={E - 16} h={26} c={ink.neutral} />);
        out.push(<T key="qt" x={mid} y={21} c={ink.text}>a question about the network</T>);
        out.push(<L key="a1" c={ink.line} p={[[mid, 30], [mid, 46]]} />);
        out.push(<L key="dia" plain close c={ink.warn} sw={1.5} p={[[mid, 48], [mid + 92, 72], [mid, 96], [mid - 92, 72]]} />);
        out.push(<T key="dt1" x={mid} y={70} c={ink.warn}>steady and</T>);
        out.push(<T key="dt2" x={mid} y={83} c={ink.warn}>asynchronous?</T>);
        const lx = E * 0.25, rx = E * 0.75;
        out.push(<L key="yes" c={ink.line} p={[[mid - 60, 88], [lx, 118]]} />);
        out.push(<L key="no" c={ink.line} p={[[mid + 60, 88], [rx, 118]]} />);
        out.push(<T key="yt" x={lx - 6} y={104} a="end" c={ink.muted}>yes</T>);
        out.push(<T key="nt" x={rx + 6} y={104} a="start" c={ink.muted}>no</T>);
        const box = (x, lines, c, k) => [<R key={k} x={x - E * 0.24} y={122} w={E * 0.48 - 4} h={92} c={c} />,
          ...lines.map((t, i) => <T key={`${k}${i}`} x={x - 2} y={140 + i * 16} c={i ? ink.neutral : c}>{t}</T>)];
        out.push(...box(lx, ['rate model', 'own noise:', 'sign of ΔR_I,', 'onset,', 'the E rate'], ink.model, 'L'));
        out.push(...box(rx, ['try it:', 'frequency,', 'transients,', 'synchrony,', 'the I rate'], ink.neutral, 'R'));
        return out;
      }}
    </Canvas>
  </Figure>;
}
