import { Canvas, C, Figure, ink, L, R, T } from './RntShared.jsx';

/* Drawings of the things themselves (no measured data) for the lesson Firing-Rate Models and
 * Recurrent Network Dynamics.  Colours: amber E, blue I, neutral drive and axes, warn threshold. */

/* ---------------------------------------------------------------- D1 the dining hall */

export function HallFigure() {
  return <Figure id="hall">
    <Canvas label="The school dining hall at lunch. Amber dots are talking children; arrows between them mean that loud talk makes neighbours talk louder. Blue figures are supervisors; an arrow from the children to a supervisor means that noise brings a hush, and a blunt-ended line from a supervisor to the children is the hush itself. Two supervisors bump into each other. A coffee cup beside each supervisor is the extra drive. Two counters at the bottom: loud words per minute and hushes per minute." height={214} max={300}>
      {E => {
        const out = [], cx = E * 0.36, cy = 92;
        out.push(<T key="t" x={E / 2} y={12} c={ink.text} b>the hall = a small network</T>);
        out.push(<R key="hall" x={4} y={22} w={E - 8} h={144} c={ink.line} r={6} />);
        const kids = [[-46, -30], [-16, -40], [16, -28], [-50, 8], [-18, -4], [14, 8], [-34, 38], [0, 34], [30, 40]];
        kids.forEach(([dx, dy], i) => out.push(<C key={`k${i}`} x={cx + dx} y={cy + dy} r={6} c={ink.E} fill={ink.E} />));
        [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [1, 4], [4, 7]].forEach(([a, b], i) => {
          const [x1, y1] = kids[a], [x2, y2] = kids[b], d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d];
          out.push(<L key={`e${i}`} c={ink.E} sw={1.3} head={4} p={[[cx + x1 + 8 * u[0], cy + y1 + 8 * u[1]], [cx + x2 - 8 * u[0], cy + y2 - 8 * u[1]]]} />);
        });
        out.push(<T key="ek" x={cx} y={cy + 58} c={ink.E}>children:</T>);
        out.push(<T key="ek2" x={cx} y={cy + 70} c={ink.E}>talk spreads</T>);
        const sx = E - 56, sup = [[sx, 54], [sx, 118]];
        sup.forEach(([x, y], i) => {
          out.push(<C key={`sh${i}`} x={x} y={y - 9} r={5.5} c={ink.I} fill={ink.I} />);
          out.push(<R key={`sb${i}`} x={x - 6} y={y - 3} w={12} h={18} c={ink.I} fill={ink.I} r={3} />);
          out.push(<R key={`cup${i}`} x={x + 14} y={y + 1} w={9} h={11} c={ink.neutral} r={1.5} />);
          out.push(<L key={`cuph${i}`} plain c={ink.neutral} sw={1.3} p={[[x + 23, y + 4], [x + 27, y + 4], [x + 27, y + 9], [x + 23, y + 9]]} />);
        });
        out.push(<L key="noise" c={ink.E} sw={1.6} p={[[cx + 44, cy - 22], [sx - 14, 58]]} />);
        out.push(<L key="hush" plain c={ink.I} sw={1.8} p={[[sx - 14, 116], [cx + 46, cy + 22]]} />);
        out.push(<L key="hushbar" plain c={ink.I} sw={2.4} p={[[cx + 43, cy + 16], [cx + 49, cy + 28]]} />);
        out.push(<L key="ii" plain c={ink.I} sw={1.6} p={[[sx, 72], [sx, 98]]} />);
        out.push(<L key="iib" plain c={ink.I} sw={2.4} p={[[sx - 5, 98], [sx + 5, 98]]} />);
        out.push(<T key="ik" x={sx} y={152} c={ink.I}>supervisors</T>);
        out.push(<T key="noiset" x={(cx + sx) / 2 + 8} y={58} c={ink.E}>noise</T>);
        out.push(<T key="husht" x={(cx + sx) / 2 + 18} y={136} c={ink.I}>hush</T>);
        out.push(<T key="cup" x={sx + 20} y={36} c={ink.neutral}>coffee</T>);
        out.push(<T key="c1" x={6} y={182} a="start" c={ink.E}>loud words/min = R_E</T>);
        out.push(<T key="c2" x={6} y={200} a="start" c={ink.I}>hushes/min = R_I</T>);
        out.push(<T key="c3" x={E - 6} y={200} a="end" c={ink.neutral}>coffee = drive to I</T>);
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

export function CellInputsFigure({ kE = 80, kI = 20 }) {
  return <Figure id="cell-inputs">
    <Canvas label={`One excitatory cell. ${kE} amber ticks around its body are its excitatory inputs, ${kI} blue ticks its inhibitory inputs. Each spike arriving at an amber input adds a jump that decays in 3 milliseconds; at a blue input it subtracts a jump that decays in 6 milliseconds. On the right the summed input splits into an excitatory part above zero, an inhibitory part below, and their sum; the cell's voltage integrates the sum.`} height={170} max={300}>
      {E => {
        const out = [], cx = 62, cy = 84, r = 20;
        for (let i = 0; i < kE; i += 1) { const a = 2 * Math.PI * i / kE; out.push(<L key={`e${i}`} plain c={ink.E} sw={1.1} p={[[cx + (r + 4) * Math.cos(a), cy + (r + 4) * Math.sin(a)], [cx + (r + 13) * Math.cos(a), cy + (r + 13) * Math.sin(a)]]} />); }
        for (let i = 0; i < kI; i += 1) { const a = 2 * Math.PI * (i + 0.5) / kI; out.push(<L key={`i${i}`} plain c={ink.I} sw={2.2} p={[[cx + (r + 15) * Math.cos(a), cy + (r + 15) * Math.sin(a)], [cx + (r + 24) * Math.cos(a), cy + (r + 24) * Math.sin(a)]]} />); }
        out.push(<C key="soma" x={cx} y={cy} r={r} c={ink.neutral} fill={ink.fill} />);
        out.push(<T key="st" x={cx} y={cy + 4} c={ink.text}>V</T>);
        out.push(<T key="ke" x={cx} y={14} c={ink.E}>{`k_E = ${kE}`}</T>);
        out.push(<T key="ki" x={cx} y={162} c={ink.I}>{`k_I = ${kI}`}</T>);
        const x0 = 128, x1 = E - 6, y0 = cy;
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
