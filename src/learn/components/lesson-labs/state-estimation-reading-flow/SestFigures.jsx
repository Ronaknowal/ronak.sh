import { Canvas, C, Figure, fixed, ink, Key, L, Mark, R, T, Tc } from './SestShared.jsx';
import { stepMatrix, stationarySpread, bagRun, filterBag, mv } from '../../../data/state-estimation-model.js';

/* Drawings for State Estimation and System Identification for Neural Dynamics.
 * Amber is the hidden state and its estimates (first component light, second dark amber), neutral grey
 * is what is measured, blue is the model's rule, salmon is surprise, noise and anything wrong. Dashed
 * outlines are predicted, solid ones corrected. Every label has a line of its own; no line crosses a label. */

const TAU = 2 * Math.PI;
const ellipse = (cx, cy, S, k, n = 48) => {
  // points of the k-standard-deviation ellipse of a 2 × 2 covariance S (in drawing units already)
  const a = S[0][0], b = S[0][1], d = S[1][1];
  const tr2 = (a + d) / 2, disc = Math.sqrt(Math.max(tr2 * tr2 - (a * d - b * b), 0));
  const l1 = tr2 + disc, l2 = Math.max(tr2 - disc, 0);
  const th = Math.abs(b) < 1e-12 ? (a >= d ? 0 : Math.PI / 2) : Math.atan2(l1 - a, b);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = TAU * i / n, u = k * Math.sqrt(l1) * Math.cos(t), v = k * Math.sqrt(l2) * Math.sin(t);
    return [cx + u * Math.cos(th) - v * Math.sin(th), cy - (u * Math.sin(th) + v * Math.cos(th))];
  });
};

/* ------------------------------------------------ D1. tissue: hidden state, neurons, bins */

export function TissueFigure() {
  return <Figure id="sest-tissue">
    <Canvas label="Schematic, not to scale. Two hidden numbers, drawn as two dials, feed every one of six drawn neurons (of 30) through thin lines. An electrode array under the neurons records each neuron's activity, and each 20 millisecond bin gives one reading per neuron: a column of 30 numbers." height={246} max={330}>
      {E => {
        const out = [], cx1 = 40, cx2 = 92, cy = 34;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.state}>hidden state χₜ (2 numbers)</T>);
        [[cx1, ink.state, '1'], [cx2, ink.state2, '2']].forEach(([x, c, n], i) => {
          out.push(<C key={`d${i}`} x={x} y={cy} r={12} c={c} fill={ink.fill} sw={2} />);
          out.push(<L key={`p${i}`} plain c={c} sw={2.2} p={[[x, cy], [x + 9 * Math.cos(0.6 + 1.7 * i), cy - 9 * Math.sin(0.6 + 1.7 * i)]]} />);
          out.push(<T key={`n${i}`} x={x + 18} y={cy + 4} a="start" c={c}>{n}</T>);
        });
        const nx = k => 20 + (E - 40) * k / 5, ny = 100;
        for (let k = 0; k < 6; k += 1) {
          out.push(<L key={`w1${k}`} plain c={ink.state} sw={0.9} o={0.6} p={[[cx1, cy + 12], [nx(k), ny - 9]]} />);
          out.push(<L key={`w2${k}`} plain c={ink.state2} sw={0.9} p={[[cx2, cy + 12], [nx(k), ny - 9]]} />);
          out.push(<L key={`cell${k}`} plain close c={ink.neutral} fill={ink.fill} sw={1.3} p={[[nx(k) - 7, ny + 6], [nx(k) + 7, ny + 6], [nx(k), ny - 8]]} />);
        }
        out.push(<T key="nl" x={E - 4} y={ny + 22} a="end" c={ink.neutral}>6 of 30 neurons</T>);
        out.push(<R key="arr" x={12} y={134} w={E - 24} h={8} c={ink.rule} fill={ink.fill} r={1} />);
        for (let k = 0; k < 6; k += 1) out.push(<R key={`s${k}`} x={nx(k) - 2.5} y={135.5} w={5} h={5} c={ink.neutral} fill={ink.neutral} r={1} />);
        out.push(<T key="al" x={4} y={156} a="start" c={ink.muted}>electrode array</T>);
        const top = 168, bw = 14;
        out.push(<T key="rh" x={4} y={top + 10} a="start" c={ink.neutral}>readings 𝐲ₜ per 20 ms bin</T>);
        for (let b = 0; b < 8; b += 1) {
          const x = E - 8 - (8 - b) * bw;
          for (let r = 0; r < 4; r += 1) out.push(<R key={`c${b}-${r}`} x={x} y={top + 18 + r * 9} w={bw - 2} h={7} c={ink.axis} fill={ink.neutral} o={0.15 + 0.6 * Math.abs(Math.sin(1.3 * b + 2.1 * r))} r={0} sw={0.5} />);
        }
        out.push(<T key="bt" x={E - 8} y={top + 64} a="end" c={ink.muted}>one column per bin</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Schematic. The two hidden numbers are not measured anywhere; only the readings are. In this page's simulations every neuron reads a mixture of both numbers plus its own noise.</p>
  </Figure>;
}

/* ------------------------------------------------ D2. the punchbag behind the frosted window */

export function PunchbagFigure() {
  return <Figure id="sest-punchbag">
    <Canvas label="Schematic. A punchbag hangs from a chain inside a gym window. The window is frosted except for clear stripes; a pillar stands in front of part of it. Across the street two readers sit at café tables, each looking through a different stripe. The angle the bag swings out across the window is seen through the stripes, blurred; the speed is never seen; its swing towards and away from the readers is along their line of sight and never shows." height={300} max={330}>
      {E => {
        const out = [], wx = 10, ww = E - 20, wy = 18, wh = 128, px = wx + ww * 0.64;
        out.push(<T key="g" x={4} y={11} a="start" c={ink.muted}>gym window</T>);
        out.push(<R key="win" x={wx} y={wy} w={ww} h={wh} c={ink.rule} fill={ink.neutral} o={0.12} r={2} />);
        [0.18, 0.42, 0.78].forEach((f, i) => out.push(<R key={`st${i}`} x={wx + ww * f} y={wy + 2} w={ww * 0.08} h={wh - 4} c={ink.axis} fill={ink.ground} r={0} sw={0.8} />));
        out.push(<R key="pil" x={px} y={wy - 6} w={ww * 0.1} h={wh + 12} c={ink.rule} fill="#2a2824" r={1} />);
        out.push(<T key="pl" x={px + ww * 0.05} y={wy + wh + 18} c={ink.muted}>pillar</T>);
        const top = [wx + ww * 0.36, wy + 6], ang = 0.42, len = 72;
        const bag = [top[0] + len * Math.sin(ang), top[1] + len * Math.cos(ang)];
        out.push(<L key="rest" plain c={ink.axis} sw={1} dash="3 3" p={[top, [top[0], top[1] + len + 26]]} />);
        out.push(<L key="chain" plain c={ink.neutral} sw={1.4} p={[top, bag]} />);
        out.push(<R key="bag" x={bag[0] - 9} y={bag[1] - 2} w={18} h={30} c={ink.state} fill={ink.state} o={0.35} r={6} />);
        out.push(<L key="arc" c={ink.state} sw={1.6} head={4} p={Array.from({ length: 13 }, (_, k) => [top[0] + 50 * Math.sin(ang * k / 12), top[1] + 50 * Math.cos(ang * k / 12)])} />);
        
        out.push(<L key="sp" c={ink.state2} sw={1.6} head={4} p={[[bag[0] + 12, bag[1] + 34], [bag[0] + 30, bag[1] + 28]]} />);
        const ty = 200;
        out.push(<T key="ang" x={4} y={ty + 40} a="start" c={ink.state}>arc: the angle, seen blurred</T>);
        out.push(<T key="spl" x={4} y={ty + 54} a="start" c={ink.state2}>arrow: the speed, never seen</T>);
        [[E * 0.22, 'you: sharp'], [E * 0.74, 'friend: frosted']].forEach(([x, name], i) => {
          out.push(<C key={`r${i}`} x={x} y={ty} r={6} c={ink.neutral} fill={ink.fill} />);
          out.push(<L key={`l${i}`} plain c={ink.neutral} sw={1} dash={i ? '2 3' : undefined} p={[[x, ty - 7], [wx + ww * (i ? 0.82 : 0.22), wy + wh + 2]]} />);
          out.push(<Tc key={`rl${i}`} x={x} y={ty + 20} c={ink.neutral} hi={E - 2}>{name}</Tc>);
        });
        out.push(<T key="los" x={4} y={ty + 68} a="start" c={ink.warn}>swing towards you (line of sight):</T>);
        out.push(<T key="los2" x={4} y={ty + 82} a="start" c={ink.warn}>never shows</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Schematic. Boxers hit the bag at times nobody announces (the pushes). Behind the pillar nothing is seen. Neither reader knows how far inside the window the bag hangs, so “out” is measured in stripe widths.</p>
  </Figure>;
}

/* ------------------------------------------------ D3. the chain */

export function ChainFigure() {
  return <Figure id="sest-chain">
    <Canvas label="The state-space chain. Top row: hidden states chi at bins t minus 1, t, t plus 1, joined by arrows labelled A, with a push w entering each. Bottom row: readings y at the same bins, each joined to its hidden state by an arrow labelled C, with noise v entering. Hidden nodes are filled amber, readings outlined grey. A small chain below shows the hidden Markov model, whose hidden state is one of a few labels." height={272} max={330}>
      {E => {
        const out = [], xs = [0.18, 0.5, 0.82].map(f => E * f), yh = 52, yo = 140;
        const names = ['χₜ₋₁', 'χₜ', 'χₜ₊₁'], yn = ['𝐲ₜ₋₁', '𝐲ₜ', '𝐲ₜ₊₁'];
        out.push(<T key="hh" x={4} y={11} a="start" c={ink.state}>hidden (never measured)</T>);
        xs.forEach((x, i) => {
          out.push(<C key={`h${i}`} x={x} y={yh} r={15} c={ink.state} fill={ink.state} sw={1.6} />);
          out.push(<T key={`hn${i}`} x={x} y={yh + 4} c={ink.ground} b>{names[i]}</T>);
          out.push(<L key={`ar${i}`} c={ink.model} sw={1.6} p={[[x, yh + 16], [x, yo - 17]]} />);
          out.push(<T key={`cl${i}`} x={x + 7} y={(yh + yo) / 2 + 4} a="start" c={ink.model}>𝐂</T>);
          out.push(<R key={`o${i}`} x={x - 17} y={yo - 14} w={34} h={28} c={ink.neutral} fill={ink.fill} r={3} sw={1.6} />);
          out.push(<T key={`on${i}`} x={x} y={yo + 4} c={ink.neutral}>{yn[i]}</T>);
          out.push(<L key={`v${i}`} c={ink.warn} sw={1.2} p={[[x - 26, yo + 26], [x - 12, yo + 15]]} />);
          out.push(<T key={`vl${i}`} x={x - 28} y={yo + 38} a="end" c={ink.warn}>𝐯</T>);
          if (i < 2) {
            out.push(<L key={`a${i}`} c={ink.model} sw={1.6} p={[[x + 16, yh], [xs[i + 1] - 17, yh]]} />);
            out.push(<T key={`al${i}`} x={(x + xs[i + 1]) / 2 - 14} y={yh - 8} c={ink.model}>𝐀</T>);
            out.push(<L key={`w${i}`} c={ink.warn} sw={1.2} p={[[(x + xs[i + 1]) / 2 + 4, yh - 34], [(x + xs[i + 1]) / 2 + 4, yh - 6]]} />);
            out.push(<T key={`wl${i}`} x={(x + xs[i + 1]) / 2 + 9} y={yh - 26} a="start" c={ink.warn}>𝐰</T>);
          }
        });
        out.push(<T key="oh" x={4} y={yo + 58} a="start" c={ink.neutral}>readings (measured)</T>);
        const yh2 = 246;
        out.push(<T key="hm" x={4} y={yh2 - 16} a="start" c={ink.muted}>hidden Markov model: label states</T>);
        ['rest', 'move', 'move'].forEach((lab, i) => {
          const x = E * (0.18 + 0.32 * i);
          out.push(<R key={`hm${i}`} x={x - 22} y={yh2 - 8} w={44} h={18} c={ink.state} fill={ink.fill} r={3} />);
          out.push(<T key={`hml${i}`} x={x} y={yh2 + 5} c={ink.state}>{lab}</T>);
          if (i < 2) out.push(<L key={`hma${i}`} c={ink.axis} sw={1.2} p={[[x + 23, yh2], [E * (0.18 + 0.32 * (i + 1)) - 23, yh2]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D4. one step of A, and the spread it fills */

export function StepFigure() {
  const A = stepMatrix(10, 0.97), S = stationarySpread(A, 1 - 0.97 ** 2);
  return <Figure id="sest-step">
    <Canvas label="Two panels. Top: the state plane, angle across and speed up. A point at angle 1, speed 0 is carried by the step matrix around a spiral: one bin turns it by 36 degrees and keeps 0.97 of its distance; ten bins make one turn. A grey cloud shows the hidden state's own spread, the region the pushes keep it in. Bottom: the slow world, where the step only shrinks: the point moves straight towards the centre." height={326} max={330}>
      {E => {
        const out = [], cx = E / 2, cy = 106, sc = Math.min(46, (E - 70) / 3.2);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.text}>state plane: one step of 𝐀</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[cx - 1.6 * sc, cy], [cx + 1.6 * sc, cy]]} />);
        out.push(<L key="ay" plain c={ink.axis} sw={1} p={[[cx, cy - 1.5 * sc], [cx, cy + 1.5 * sc]]} />);
        out.push(<T key="axl" x={cx + 1.6 * sc + 6} y={cy + 4} a="start" c={ink.state}>angle</T>);
        out.push(<T key="ayl" x={cx} y={cy - 1.5 * sc - 6} c={ink.state2}>speed</T>);
        out.push(<L key="cloud" plain close c={ink.neutral} fill={ink.neutral} o={0.12} sw={0.8} p={ellipse(cx, cy, S.map(r => r.map(v => v * sc * sc)), 1)} />);
        let x = [1, 0];
        const pts = [[cx + sc, cy]];
        for (let k = 0; k < 20; k += 1) { x = mv(A, x); pts.push([cx + sc * x[0], cy - sc * x[1]]); }
        out.push(<L key="sp" plain c={ink.model} sw={1.2} dash="3 3" p={pts} />);
        out.push(<L key="one" c={ink.model} sw={2} p={[pts[0], pts[1]]} />);
        pts.slice(0, 11).forEach((p, k) => out.push(<C key={`p${k}`} x={p[0]} y={p[1]} r={k ? 2.2 : 3.5} c={ink.state} fill={k ? ink.fill : ink.state} sw={1.4} />));
        out.push(<T key="st" x={cx + 1.6 * sc + 6} y={cy - 12} a="start" c={ink.state}>start</T>);
        out.push(<T key="ol" x={4} y={cy + 1.5 * sc + 18} a="start" c={ink.model}>one bin: turn 36°, keep 0.97</T>);
        out.push(<T key="cl" x={4} y={cy + 1.5 * sc + 32} a="start" c={ink.neutral}>grey cloud: one SD of its own spread</T>);
        const cy2 = 282;
        out.push(<T key="h2" x={4} y={cy2 - 30} a="start" c={ink.text}>slow world: 𝐀 = 0.99 × identity</T>);
        out.push(<L key="bx" plain c={ink.axis} sw={1} p={[[cx - 1.6 * sc, cy2], [cx + 1.6 * sc, cy2]]} />);
        const p2 = Array.from({ length: 11 }, (_, k) => [cx + sc * 0.99 ** (8 * k), cy2]);
        out.push(<L key="sl" c={ink.model} sw={1.6} p={[p2[0], p2[10]]} />);
        out.push(<C key="s0" x={p2[0][0]} y={cy2} r={3.5} c={ink.state} fill={ink.state} />);
        out.push(<T key="sll" x={4} y={cy2 + 22} a="start" c={ink.muted}>no turn: only shrinks</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">The grey cloud is the hidden state’s own spread 𝚺<sub>∞</sub>: where pushes and shrinking balance. It is a property of the world, not of any estimate; the filter’s uncertainty (next drawings) is much smaller.</p>
  </Figure>;
}

/* ------------------------------------------------ D5. the readout */

const WEIGHTS = [[0.9, -0.3], [-0.6, 0.8], [0.2, 1.1], [1.2, 0.4], [-0.4, -0.9], [0.7, -0.7]];
export function ReadoutFigure() {
  return <Figure id="sest-readout">
    <Canvas label="The readout matrix C as wiring. Two hidden components on the left connect to six drawn neurons on the right by lines whose thickness is the size of the weight; solid lines are positive weights, dashed lines negative. Each neuron adds its offset d and its own noise of standard deviation 2." height={214} max={330}>
      {E => {
        const out = [], xh = 40, xn = E - 96, ys = k => 30 + 30 * k;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.model}>readout 𝐂: weight of each component</T>);
        [[ys(1.5), ink.state, 'χ₁'], [ys(3.5), ink.state2, 'χ₂']].forEach(([y, c, n], i) => {
          out.push(<C key={`h${i}`} x={xh} y={y} r={12} c={c} fill={c} />);
          out.push(<T key={`hl${i}`} x={xh} y={y + 4} c={ink.ground} b>{n}</T>);
          WEIGHTS.forEach((w, k) => out.push(<L key={`w${i}${k}`} plain c={c} sw={0.6 + 2.2 * Math.abs(w[i])} dash={w[i] < 0 ? '4 3' : undefined} p={[[xh + 12, y], [xn - 8, ys(k)]]} />));
        });
        WEIGHTS.forEach((_, k) => {
          out.push(<L key={`n${k}`} plain close c={ink.neutral} fill={ink.fill} sw={1.3} p={[[xn - 7, ys(k) + 6], [xn + 7, ys(k) + 6], [xn, ys(k) - 8]]} />);
          out.push(<T key={`nl${k}`} x={xn + 12} y={ys(k) + 4} a="start" c={ink.neutral}>{`+ dᵢ + noise`}</T>);
        });
        out.push(<T key="f" x={4} y={208} a="start" c={ink.muted}>solid +, dashed −; thick = large</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D7. precision weighting, one hidden number */

const bell = (x0, s, x) => Math.exp(-0.5 * ((x - x0) / s) ** 2) / s;
export function PrecisionFigure({ w }) {
  const { m_pred: m0, P_pred: P0, y, var_v: rv, m, P } = w;
  return <Figure id="sest-precision">
    <Canvas label={`One hidden number on one axis. Grey bell: the prediction, centre ${m0}, variance ${P0}. Dashed bell: the reading, centre ${y}, variance ${rv}. Amber bell: the corrected estimate, centre ${fixed(m, 3)}, variance ${fixed(P, 3)}, narrower than both and nearer the sharper one.`} height={176} max={330}>
      {E => {
        const out = [], left = 14, right = E - 10, lo = -2, hi = 4.5, base = 136;
        const px = v => left + (right - left) * (v - lo) / (hi - lo);
        const curve = (x0, s, c, dash, fill) => {
          const pts = Array.from({ length: 121 }, (_, i) => { const v = lo + (hi - lo) * i / 120; return [px(v), base - 62 * bell(x0, s, v)]; });
          return <L key={`${x0}-${s}`} plain c={c} sw={2} dash={dash} fill={fill ? c : 'none'} o={fill ? 0.18 : undefined} p={fill ? [[px(lo), base], ...pts, [px(hi), base]] : pts} />;
        };
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />);
        out.push(curve(m0, Math.sqrt(P0), ink.neutral));
        out.push(curve(y, Math.sqrt(rv), ink.neutral, '5 4'));
        out.push(curve(m, Math.sqrt(P), ink.state, undefined, true));
        [-1, 0, 1, 2, 3, 4].forEach(v => out.push(<T key={`t${v}`} x={px(v)} y={base + 14} c={ink.axis}>{String(v).replace('-', '−')}</T>));
        out.push(<T key="l1" x={4} y={11} a="start" c={ink.neutral}>{`prediction ${m0}, spread ${P0}`}</T>);
        out.push(<T key="l2" x={4} y={25} a="start" c={ink.neutral}>{`reading ${y}, spread ${rv} (dashed)`}</T>);
        out.push(<T key="l3" x={4} y={39} a="start" c={ink.state}>{`corrected ${fixed(m, 3)}, spread ${fixed(P, 3)}`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D5b. conditioning: the joint ellipse sliced at the reading */

export function ConditionFigure({ w }) {
  // one hidden number read once (C = 1): the pair (reading, hidden) is jointly Gaussian
  const { m_pred: m0, P_pred: P0, y, var_v: rv, m, P } = w;
  const S = P0 + rv, slope = P0 / S;
  return <Figure id="sest-condition">
    <Canvas label={`The joint law of the reading (across) and the hidden number (up), before the reading arrives: an ellipse centred at (${m0}, ${m0}), tilted because the reading contains the hidden number. A straight line through its centre has slope Cov over Var, ${P0} over ${S}. A vertical slice at the reading ${y} meets the line at ${fixed(m, 3)}, the corrected estimate; a thick segment of plus or minus ${fixed(Math.sqrt(P), 3)} around it is the corrected spread, one standard deviation.`} height={292} max={330}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 24, bot = 200, lo = -2.5, hi = 4.5;
        const px = v => left + (right - left) * (v - lo) / (hi - lo), py = v => bot - (bot - top) * (v - lo) / (hi - lo);
        const sx = (right - left) / (hi - lo), sy = (bot - top) / (hi - lo);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, py(0)], [right, py(0)]]} />);
        out.push(<L key="ay" plain c={ink.axis} sw={1} p={[[px(0), top], [px(0), bot]]} />);
        out.push(<T key="axl" x={right} y={py(0) + 16} a="end" c={ink.neutral}>reading</T>);
        out.push(<T key="ayl" x={px(0) + 6} y={top - 6} a="start" c={ink.state}>hidden number</T>);
        const cov = [[S * sx * sx, P0 * sx * sy], [P0 * sx * sy, P0 * sy * sy]];
        out.push(<L key="el" plain close c={ink.state} fill={ink.state} o={0.14} sw={1.6} p={ellipse(px(m0), py(m0), cov, 1)} />);
        out.push(<L key="rl" plain c={ink.model} sw={1.6} p={[[px(lo), py(m0 + slope * (lo - m0))], [px(hi), py(m0 + slope * (hi - m0))]]} />);
        out.push(<L key="cut" plain c={ink.warn} sw={1.2} dash="4 3" p={[[px(y), top], [px(y), bot]]} />);
        const d = Math.sqrt(P);
        out.push(<L key="sp" plain c={ink.state} sw={3} p={[[px(y), py(m - d)], [px(y), py(m + d)]]} />);
        out.push(<C key="cm" x={px(y)} y={py(m)} r={4} c={ink.state} fill={ink.state} />);
        out.push(<T key="l1" x={4} y={bot + 52} a="start" c={ink.model}>{`line: slope Cov/Var = ${P0}/${S}`}</T>);
        out.push(<T key="l2" x={4} y={bot + 68} a="start" c={ink.warn}>{`dashed: the reading, ${y}`}</T>);
        out.push(<T key="l3" x={4} y={bot + 20} a="start" c={ink.state}>{`slice: ${fixed(m, 3)} ± ${fixed(d, 3)} (one SD)`}</T>);
        out.push(<T key="l4" x={4} y={bot + 36} a="start" c={ink.state}>ellipse: one SD of the joint law</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Before the reading arrives, reading and hidden number vary together: the reading is the hidden number plus noise. Slicing the joint law at the value read leaves a Gaussian whose centre lies on the straight line and whose width (the thick segment) does not depend on the value read.</p>
  </Figure>;
}

/* ------------------------------------------------ D6. predict and correct in the state plane */

export function PredictCorrectFigure({ tick }) {
  // tick: the worked punchbag's tick 1 (two readers of the angle)
  const sc = 70;
  const pr = tick.predicted, cr = tick.corrected;
  return <Figure id="sest-predict-correct">
    <Canvas label={`The state plane, angle across and speed up. A dashed ellipse is the predicted belief at tick 1, centred at angle ${fixed(pr[0], 2)}, speed ${fixed(pr[1], 2)}. A grey vertical band is what the two readings say about the angle alone. The solid amber ellipse is the corrected belief, centred at angle ${fixed(cr[0], 2)}, speed ${fixed(cr[1], 2)}: narrower across, and moved in speed too, because angle and speed were correlated in the prediction. An arrow marks the surprise.`} height={240} max={330}>
      {E => {
        const out = [], cx = E * 0.42, cy = 112;
        const P = tick.predicted_cov, Pf = tick.corrected_cov;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[14, cy], [E - 10, cy]]} />);
        out.push(<L key="ay" plain c={ink.axis} sw={1} p={[[cx, 30], [cx, 200]]} />);
        out.push(<T key="axl" x={E - 10} y={cy + 14} a="end" c={ink.state}>angle</T>);
        out.push(<T key="ayl" x={cx - 6} y={40} a="end" c={ink.state2}>speed</T>);
        const yx = cx + sc * tick.reading_mean, bw = sc * tick.reading_sd;
        out.push(<R key="band" x={yx - bw} y={30} w={2 * bw} h={170} c={ink.neutral} fill={ink.neutral} o={0.14} r={0} sw={0.8} />);
        out.push(<T key="bl" x={yx} y={214} c={ink.neutral}>readings</T>);
        out.push(<L key="pe" plain close c={ink.state} sw={1.6} dash="5 4" p={ellipse(cx + sc * pr[0], cy - sc * pr[1], P.map(r => r.map(v => v * sc * sc)), 1)} />);
        out.push(<L key="ce" plain close c={ink.state} fill={ink.state} o={0.25} sw={2} p={ellipse(cx + sc * cr[0], cy - sc * cr[1], Pf.map(r => r.map(v => v * sc * sc)), 1)} />);
        out.push(<C key="pc" x={cx + sc * pr[0]} y={cy - sc * pr[1]} r={2.5} c={ink.state} fill={ink.fill} />);
        out.push(<L key="mv" c={ink.warn} sw={1.6} head={4} p={[[cx + sc * pr[0], cy - sc * pr[1]], [cx + sc * cr[0], cy - sc * cr[1]]]} />);
        out.push(<T key="pl" x={4} y={11} a="start" c={ink.state}>dashed: predicted at tick 1</T>);
        out.push(<T key="cl" x={4} y={25} a="start" c={ink.state}>filled: corrected</T>);
        out.push(<T key="sl" x={4} y={232} a="start" c={ink.warn}>arrow: the gain times the surprise</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Ellipses are one standard deviation. Neither reader sees the speed, yet the correction moves the speed estimate too: in the prediction, angle and speed rose together (the dashed ellipse tilts up to the right), so a bag further out than predicted is also swinging back more slowly. Here the readings were below the predicted angle, so the speed estimate moved down: swinging back faster.</p>
  </Figure>;
}

/* ------------------------------------------------ D8. the loop */

export function LoopFigure() {
  return <Figure id="sest-loop">
    <Canvas label="The filter as a loop. Stored: the estimate and its uncertainty. Step 1, predict with A and Q. Step 2, compare with the new reading: the surprise e and its spread S. Step 3, the gain K from the predicted uncertainty and S. Step 4, update: estimate plus gain times surprise; uncertainty shrinks. Back to stored. The reading and the model's matrices are given; everything else is computed." height={250} max={330}>
      {E => {
        const out = [], cx = E / 2, w = Math.min(150, E - 30), h = 30;
        const boxes = [
          [cx, 26, 'stored: χ̂, 𝐏', ink.state],
          [cx, 82, '1 predict with 𝐀, 𝐐', ink.model],
          [cx, 138, '2 surprise 𝐞, spread 𝐒', ink.warn],
          [cx, 194, '3 gain 𝐊; 4 update', ink.state],
        ];
        boxes.forEach(([x, y, t, c], i) => {
          out.push(<R key={`b${i}`} x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} fill={ink.fill} r={4} sw={1.6} />);
          out.push(<T key={`t${i}`} x={x} y={y + 4} c={c}>{t}</T>);
          if (i < 3) out.push(<L key={`a${i}`} c={ink.axis} sw={1.4} p={[[x, y + h / 2], [x, boxes[i + 1][1] - h / 2 - 1]]} />);
        });
        out.push(<L key="back" c={ink.axis} sw={1.4} p={[[cx + w / 2, 194], [cx + w / 2 + 10, 194], [cx + w / 2 + 10, 26], [cx + w / 2 + 1, 26]]} />);
        out.push(<L key="yin" c={ink.neutral} sw={1.4} p={[[cx - w / 2 - 12, 160], [cx - w / 2 - 12, 140], [cx - w / 2 - 1, 140]]} />);
        out.push(<T key="yl" x={4} y={176} a="start" c={ink.neutral}>reading 𝐲ₜ in</T>);
        out.push(<T key="nb" x={4} y={240} a="start" c={ink.muted}>next bin: repeat</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D9. gain and uncertainty over time, with a gap */

export function GapFigure() {
  const run = bagRun({ push: 1, blur: 0.5 });
  const f = filterBag(run.glimpse, run.A, run.q, 0.25, run.spread);
  const n = 70, g = f.slice(0, n);
  return <Figure id="sest-gap">
    <Canvas label="Two panels over 70 ticks of one punchbag run, the bag hidden behind the pillar for ticks 40 to 51. Top: the glimpses as grey dots, the bag's true angle as a thin line, the filter's estimate in amber with a band of one standard deviation that widens behind the pillar. Bottom: the gain on the angle, which settles within a few ticks, drops to zero behind the pillar and jumps when the bag reappears." height={292} max={330}>
      {E => {
        const out = [], left = 30, right = E - 8, t1 = 42, b1 = 148, t2 = 184, b2 = 254;
        const px = t => left + (right - left) * t / (n - 1);
        const py = v => (t1 + b1) / 2 - (b1 - t1) / 2 * v / 1.6;
        out.push(<R key="gapA" x={px(40)} y={t1} w={px(51) - px(40)} h={b2 - t1} c="none" fill={ink.axis} o={0.25} r={0} sw={0} />);
        out.push(<T key="gl" x={(px(40) + px(51)) / 2} y={t1 - 14} c={ink.muted}>pillar</T>);
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.state}>angle: estimate ± 1 SD</T>);
        out.push(<L key="band" plain close c={ink.state} fill={ink.state} o={0.18} sw={0} p={[...g.map((r, t) => [px(t), py(r.m[0] + r.sd)]), ...g.map((r, t) => [px(t), py(r.m[0] - r.sd)]).reverse()]} />);
        out.push(<L key="tru" plain c={ink.text} sw={1} p={run.truth.slice(0, n).map((x, t) => [px(t), py(x[0])])} />);
        run.glimpse.slice(0, n).forEach((y, t) => { if (y !== null) out.push(<C key={`y${t}`} x={px(t)} y={py(Math.max(-1.7, Math.min(1.7, y)))} r={1.6} c={ink.neutral} fill={ink.neutral} sw={0.5} />); });
        out.push(<L key="est" plain c={ink.state} sw={2} p={g.map((r, t) => [px(t), py(r.m[0])])} />);
        out.push(<L key="a1" plain c={ink.axis} sw={1} p={[[left, b1], [right, b1]]} />);
        out.push(<T key="h2" x={4} y={t2 - 8} a="start" c={ink.model}>gain on the angle</T>);
        out.push(<L key="a2" plain c={ink.axis} sw={1} p={[[left, t2], [left, b2], [right, b2]]} />);
        [[0, b2 - 2], [1, t2 + 13]].forEach(([v, y]) => out.push(<T key={`gy${v}`} x={left - 5} y={y} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<L key="gain" plain c={ink.model} sw={2} p={g.map((r, t) => [px(t), b2 - (b2 - t2) * r.gain[0]])} />);
        [0, 20, 40, 60].forEach(t => out.push(<T key={`x${t}`} x={px(t)} y={b2 + 14} c={ink.axis}>{String(t)}</T>));
        out.push(<T key="xl" x={right} y={b2 + 28} a="end" c={ink.muted}>tick</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">One simulated run (push size 1, blur 0.5 stripe widths), the same run as the lab below at its starting settings. Grey dots: glimpses; thin white line: the bag’s true angle, which no reader sees.</p>
  </Figure>;
}

/* ------------------------------------------------ D10. the smoother as the simplest filter */

export function SmootherCaseFigure({ ll }) {
  return <Figure id="sest-smoother-case">
    <Canvas label={`The loop of the filter collapsed for one hidden number on a random walk, read once: A equals 1, C equals 1. The update becomes new estimate equals one minus K times the old one plus K times the reading. With push variance ${ll.var_w} and reading variance ${ll.var_v}, the gain settles at ${fixed(ll.K_settled, 3)}, so the filter becomes an exponential smoother with that weight.`} height={150} max={330}>
      {E => {
        const out = [], y = 70, w = Math.min(64, (E - 24) / 4.2);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>local-level model: 𝐀 = 1, 𝐂 = 1</T>);
        out.push(<T key="h2" x={4} y={25} a="start" c={ink.state}>old, new: the estimate</T>);
        [[8, 'old', ink.state], [8 + 1.6 * w, 'reading', ink.neutral], [8 + 3.2 * w, 'new', ink.state]].forEach(([x, t, c], i) => {
          out.push(<R key={`b${i}`} x={x} y={y - 14} w={w} h={28} c={c} fill={ink.fill} r={4} />);
          out.push(<T key={`t${i}`} x={x + w / 2} y={y + 4} c={c}>{t}</T>);
        });
        out.push(<L key="a1" c={ink.model} sw={1.6} p={[[8 + w / 2, y + 15], [8 + w / 2, y + 36], [8 + 3.7 * w, y + 36], [8 + 3.7 * w, y + 16]]} />);
        out.push(<T key="w1" x={8 + 1.1 * w} y={y + 50} a="start" c={ink.model}>× (1 − 𝐊)</T>);
        out.push(<L key="a2" c={ink.model} sw={1.6} p={[[8 + 2.6 * w, y], [8 + 3.2 * w - 1, y]]} />);
        out.push(<T key="w2" x={8 + 2.6 * w} y={y - 20} a="start" c={ink.model}>× 𝐊</T>);
        out.push(<T key="s" x={4} y={y + 72} a="start" c={ink.text}>{`settled 𝐊 = ${fixed(ll.K_settled, 3)}`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D11. the rivals as pipelines */

/* What each method reads from the past, as a grid of 6 drawn neurons (rows) × the last 8 bins (columns),
 * and what it fits. Filled cells are read; their shade is how much weight a cell gets. */
const PIPES = [
  ['training mean', 'one mean per neuron', () => 0, 0],
  ['last reading', 'the last bin, unchanged', (r, c) => (c === 7 ? 1 : 0), 0],
  ['smoother on each neuron', 'each row alone, fading', (r, c) => 0.85 ** (7 - c) * (r === 2 ? 1 : 0.55), 1],
  ['pooling then smoothing', 'rows pooled, then faded', (r, c) => 0.8 ** (7 - c), 1],
  ['autoregression per neuron', 'each row, last 2 bins', (r, c) => (c >= 6 ? (r === 2 ? 1 : 0.55) : 0), 1],
  ['window regression', 'all rows, last L bins', (r, c) => (c >= 4 ? 0.8 : 0), 2],
  ['two-step fit, fitted model', 'all rows, via the filter', (r, c) => 0.86 ** (7 - c), 2],
];
export function RivalsFigure() {
  return <Figure id="sest-rivals">
    <Canvas label={`What seven ways of predicting the next bin read from the past, each drawn as a grid of 6 neurons by the last 8 bins with the cells it reads filled: ${PIPES.map(p => `${p[0]}: ${p[1]}`).join('; ')}. The true model is a limit and not drawn.`} height={PIPES.length * 54 + 30} max={330}>
      {E => {
        const out = [], cw = 7, ch = 5, gx = 6;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>rows: neurons; columns: last 8 bins</T>);
        PIPES.forEach(([name, what, w, kind], i) => {
          const y0 = 26 + 54 * i, c = [ink.neutral, ink.state, ink.model][kind];
          out.push(<T key={`n${i}`} x={gx + 8 * cw + 10} y={y0 + 12} a="start" c={c}>{name}</T>);
          out.push(<T key={`w${i}`} x={gx + 8 * cw + 10} y={y0 + 26} a="start" c={ink.muted}>{what}</T>);
          for (let r = 0; r < 6; r += 1) for (let k = 0; k < 8; k += 1) {
            const v = w(r, k);
            out.push(<R key={`g${i}-${r}-${k}`} x={gx + k * cw} y={y0 + r * ch} w={cw - 1} h={ch - 1} c={ink.axis} fill={v > 0 ? c : ink.fill} o={v > 0 ? 0.15 + 0.85 * v : undefined} r={0} sw={0.4} />);
          }
        });
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Each grid is the recent past of six of the 30 neurons, newest bin on the right; filled cells are what the method uses to predict the next bin, brighter for more weight. Grey: no fitting. Amber: one tuned weight or a per-neuron regression (no pooling, or no model of the motion). Blue: a fitted rule across neurons and time. The true model (the simulation’s own parameters) is printed beside the results as a limit, never ranked.</p>
  </Figure>;
}

/* ------------------------------------------------ D12. the experiment layout, with the held-out neurons */

export function LayoutFigure() {
  return <Figure id="sest-layout">
    <Canvas label="One long simulated run of 5,000 bins as a bar. The scored stretch is bins 3,000 to 4,999, the same for every training length. The training stretch is the 300, 1,000 or 3,000 bins just before it; its last quarter chooses every setting. Below: for the check called co-smoothing, neurons 21 to 30 are hidden in the scored stretch and predicted from neurons 1 to 20." height={210} max={330}>
      {E => {
        const out = [], left = 8, right = E - 8, y = 44, px = b => left + (right - left) * b / 5000;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>one run, bins 0 to 4,999</T>);
        out.push(<R key="all" x={left} y={y} w={right - left} h={14} c={ink.axis} fill={ink.fill} r={1} />);
        out.push(<R key="tr" x={px(2000)} y={y} w={px(3000) - px(2000)} h={14} c={ink.state} fill={ink.state} o={0.35} r={0} />);
        out.push(<R key="tq" x={px(2750)} y={y} w={px(3000) - px(2750)} h={14} c={ink.model} fill={ink.model} o={0.45} r={0} />);
        out.push(<R key="sc" x={px(3000)} y={y} w={px(5000) - px(3000)} h={14} c={ink.neutral} fill={ink.neutral} o={0.3} r={0} />);
        out.push(<T key="trl" x={px(2000)} y={y + 30} a="start" c={ink.state}>training (here 1,000)</T>);
        out.push(<T key="tql" x={px(2000)} y={y + 44} a="start" c={ink.model}>last quarter: tuning</T>);
        out.push(<T key="scl" x={right} y={y - 6} a="end" c={ink.neutral}>scored: 3,000–4,999</T>);
        const y2 = 128, cw = Math.max(3, (right - left - 40) / 30);
        out.push(<T key="h2" x={4} y={y2 - 14} a="start" c={ink.muted}>co-smoothing, scored bins</T>);
        for (let k = 0; k < 30; k += 1) out.push(<R key={`n${k}`} x={left + 40 + k * cw} y={y2} w={cw - 1} h={14} c={ink.axis} fill={k < 20 ? ink.neutral : ink.warn} o={k < 20 ? 0.5 : 0.6} r={0} sw={0.5} />);
        out.push(<T key="nl" x={left} y={y2 + 11} a="start" c={ink.muted}>cells</T>);
        out.push(<T key="in" x={left + 40} y={y2 + 32} a="start" c={ink.neutral}>1–20 feed the estimate</T>);
        out.push(<T key="out" x={right} y={y2 + 48} a="end" c={ink.warn}>21–30 hidden, predicted</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D13. filter, smoother and lag */

export function SmootherFigure() {
  return <Figure id="sest-smoother">
    <Canvas label="The chain of hidden states over eight bins. Forward arrows in amber: the filter, which at bin t has used readings up to t. Backward arrows in blue: the smoother's second pass from the last bin back, so every estimate uses all readings. A bracket from t to t plus 3: a fixed lag of 3 bins, which waits 3 bins, 60 milliseconds at 20 millisecond bins, before committing to bin t." height={176} max={330}>
      {E => {
        const out = [], n = 8, left = 18, right = E - 18, px = k => left + (right - left) * k / (n - 1), y = 70;
        for (let k = 0; k < n; k += 1) {
          out.push(<C key={`c${k}`} x={px(k)} y={y} r={7} c={ink.state} fill={k === 3 ? ink.state : ink.fill} />);
          if (k < n - 1) {
            out.push(<L key={`f${k}`} c={ink.state} sw={1.4} head={4} p={[[px(k) + 8, y - 12], [px(k + 1) - 8, y - 12]]} />);
            out.push(<L key={`b${k}`} c={ink.model} sw={1.4} head={4} p={[[px(k + 1) - 8, y + 12], [px(k) + 8, y + 12]]} />);
          }
        }
        out.push(<T key="fl" x={4} y={30} a="start" c={ink.state}>forward: the filter</T>);
        out.push(<T key="bl" x={4} y={y + 34} a="start" c={ink.model}>backward: the smoother</T>);
        out.push(<L key="br" plain c={ink.text} sw={1.4} p={[[px(3), y + 52], [px(3), y + 58], [px(6), y + 58], [px(6), y + 52]]} />);
        out.push(<T key="t" x={px(3)} y={y + 74} c={ink.text}>t</T>);
        out.push(<T key="t3" x={px(6)} y={y + 74} c={ink.text}>t + 3</T>);
        out.push(<T key="ll" x={4} y={y + 96} a="start" c={ink.muted}>lag 3: commit to t at t + 3 (60 ms)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D14, D15, D20. fitting */

export function FitFigure() {
  return <Figure id="sest-fit">
    <Canvas label="Three ways to get the model's matrices, stacked. First, when the hidden state is measured during training, such as a hand's position from a tablet: A is a regression of the state on its last value and C a regression of each neuron on the state. Second, the two-step fit when it is never measured: principal axes of the readings stand in for the state, then the same two regressions. Third, EM: the smoother gives an expected hidden path with its uncertainty; the two regressions on that path give new matrices; repeat; the likelihood never falls." height={322} max={330}>
      {E => {
        const out = [], w = Math.min(150, (E - 36) / 2);
        const row = (y, title, left, right, c) => {
          out.push(<T key={`h${y}`} x={4} y={y - 14} a="start" c={c}>{title}</T>);
          out.push(<R key={`l${y}`} x={8} y={y - 2} w={w} h={34} c={ink.neutral} fill={ink.fill} r={4} />);
          out.push(<T key={`lt${y}`} x={8 + w / 2} y={y + 12} c={ink.neutral}>{left[0]}</T>);
          out.push(<T key={`lt2${y}`} x={8 + w / 2} y={y + 25} c={ink.muted}>{left[1]}</T>);
          out.push(<L key={`a${y}`} c={ink.model} sw={1.6} p={[[10 + w, y + 15], [E - 10 - w, y + 15]]} />);
          out.push(<R key={`r${y}`} x={E - 8 - w} y={y - 2} w={w} h={34} c={ink.model} fill={ink.fill} r={4} />);
          out.push(<T key={`rt${y}`} x={E - 8 - w / 2} y={y + 12} c={ink.model}>{right[0]}</T>);
          out.push(<T key={`rt2${y}`} x={E - 8 - w / 2} y={y + 25} c={ink.muted}>{right[1]}</T>);
        };
        row(34, 'measured in training, e.g. hand', ['state +', 'readings'], ['regress', '𝐀, 𝐂, 𝐐, 𝐑'], ink.text);
        row(122, 'never measured: two-step fit', ['principal', 'axes'], ['regress', 'on the axes'], ink.text);
        out.push(<T key="h3" x={4} y={196} a="start" c={ink.text}>never measured: EM</T>);
        out.push(<R key="e" x={8} y={210} w={w} h={44} c={ink.state} fill={ink.fill} r={4} />);
        out.push(<T key="et" x={8 + w / 2} y={228} c={ink.state}>E: smoother</T>);
        out.push(<T key="et2" x={8 + w / 2} y={242} c={ink.muted}>path ± spread</T>);
        out.push(<R key="m" x={E - 8 - w} y={210} w={w} h={44} c={ink.model} fill={ink.fill} r={4} />);
        out.push(<T key="mt" x={E - 8 - w / 2} y={228} c={ink.model}>M: regress</T>);
        out.push(<T key="mt2" x={E - 8 - w / 2} y={242} c={ink.muted}>new 𝐀, 𝐂, 𝐐, 𝐑</T>);
        out.push(<L key="em1" c={ink.axis} sw={1.4} p={[[10 + w, 222], [E - 10 - w, 222]]} />);
        out.push(<L key="em2" c={ink.axis} sw={1.4} p={[[E - 10 - w, 244], [10 + w, 244]]} />);
        out.push(<T key="lk" x={4} y={282} a="start" c={ink.muted}>repeat; the likelihood never falls</T>);
        out.push(<T key="lk2" x={4} y={300} a="start" c={ink.muted}>start from the two-step fit</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D17. observability */

export function ObserveFigure() {
  return <Figure id="sest-observe">
    <Canvas label="Two wiring diagrams. Top, with a turn: every neuron reads only the angle, but inside the hidden state an arrow labelled the turn carries the speed into the next bin's angle, so the speed reaches the readings a bin later. Bottom, with no turn: the same readers, but the speed has no arrow to the angle and no path to any reading." height={250} max={330}>
      {E => {
        const out = [];
        const panel = (y0, turn, title) => {
          out.push(<T key={`h${y0}`} x={4} y={y0} a="start" c={ink.text}>{title}</T>);
          const xa = 66, xs = 66, ya = y0 + 30, ys = y0 + 78, xn = E - 70;
          out.push(<C key={`a${y0}`} x={xa} y={ya} r={9} c={ink.state} fill={ink.state} />);
          out.push(<T key={`al${y0}`} x={xa - 14} y={ya + 4} a="end" c={ink.state}>angle</T>);
          out.push(<C key={`s${y0}`} x={xs} y={ys} r={9} c={ink.state2} fill={ink.state2} />);
          out.push(<T key={`sl${y0}`} x={xs - 14} y={ys + 4} a="end" c={ink.state2}>speed</T>);
          if (turn) {
            out.push(<L key={`t${y0}`} c={ink.model} sw={1.8} p={[[xs + 9, ys - 6], [xs + 30, ys - 24], [xa + 11, ya + 7]]} />);
            out.push(<T key={`tl${y0}`} x={xs + 38} y={ys - 22} a="start" c={ink.model}>the turn</T>);
          } else {
            out.push(<T key={`nl${y0}`} x={xs + 16} y={ys + 4} a="start" c={ink.warn}>no path to any reading</T>);
          }
          [0, 1, 2].forEach(k => {
            const yn = ya - 16 + 16 * k;
            out.push(<L key={`w${y0}${k}`} c={ink.state} sw={1.2} p={[[xa + 10, ya], [xn - 9, yn]]} />);
            out.push(<L key={`n${y0}${k}`} plain close c={ink.neutral} fill={ink.fill} sw={1.2} p={[[xn - 6, yn + 5], [xn + 6, yn + 5], [xn, yn - 7]]} />);
          });
          out.push(<T key={`r${y0}`} x={xn + 10} y={ya + 4} a="start" c={ink.neutral}>readers</T>);
        };
        panel(14, true, 'turn: speed reaches readers later');
        panel(136, false, 'no turn: speed never does');
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D19. the surprise check */

export function SurpriseFigure({ trace }) {
  // trace: { start, nis_window: [...], expected, drift_at, right_lag1, wrong_lag1 }
  const n = trace.nis_window.length;
  return <Figure id="sest-surprise">
    <Canvas label={`The normalised surprise averaged over windows of 50 bins, for the right model, on held-out bins of one world. It stays near ${trace.expected}, the number of readings, until the window is re-frosted at bin ${trace.drift_at}, then rises to about ${Math.round(Math.max(...trace.nis_window))}.`} height={190} max={330}>
      {E => {
        const out = [], left = 34, right = E - 8, top = 30, bot = 150;
        const lo = 20, hi = Math.max(50, Math.ceil(Math.max(...trace.nis_window) / 5) * 5);
        const px = i => left + (right - left) * i / (n - 1), py = v => bot - (bot - top) * (v - lo) / (hi - lo);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.warn}>normalised surprise, mean of 50 bins</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        [lo, trace.expected, hi].forEach(v => out.push(<T key={`y${v}`} x={left - 5} y={py(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<L key="exp" plain c={ink.text} sw={1} dash="3 3" p={[[left, py(trace.expected)], [right, py(trace.expected)]]} />);
        const di = (trace.drift_at - trace.start) / trace.step;
        out.push(<L key="dr" plain c={ink.warn} sw={1} dash="2 3" p={[[px(di), top], [px(di), bot]]} />);
        out.push(<Tc key="drl" x={px(di)} y={bot + 28} c={ink.warn} lo={left} hi={E - 2}>re-frosted</Tc>);
        out.push(<L key="s" plain c={ink.warn} sw={2} p={trace.nis_window.map((v, i) => [px(i), py(v)])} />);
        out.push(<T key="x0" x={left} y={bot + 18} a="start" c={ink.axis}>{String(trace.start)}</T>);
        out.push(<Tc key="x1" x={right} y={bot + 18} c={ink.axis} lo={2} hi={E - 2}>{String(trace.start + trace.step * (n - 1))}</Tc>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Dashed white line: what the model expects, one unit per reading (30). Bins on the horizontal axis; each point is the mean of the 50 bins ending there.</p>
  </Figure>;
}

export { ellipse };
