import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, num, Units } from './CreditShared.jsx';
import { place, Pyramidal, pyramidalPoint } from '../anatomy/index.js';
import { CortexSlab, cortexLayers } from '../anatomy/CortexSlab.jsx';
import { credit } from '../../../data/credit-results.js';

/* Drawings of the lesson Biologically Plausible Learning Rules, in reading order.
 * Colours: amber forward path, blue feedback that backprop needs, dashed blue fixed random feedback,
 * lavender the equilibrium-propagation nudge, warn (red) an error or a copied weight, grey the rest. */

const J = credit.judge;

/** A column of n unit circles between y0 and y1 at x, returning their centres. */
const column = (x, y0, y1, n) => Array.from({ length: n }, (_, i) => [x, n === 1 ? (y0 + y1) / 2 : y0 + (y1 - y0) * i / (n - 1)]);
const units = (key, pts, c, r = 5, fill = ink.fill) => pts.map(([x, y], i) => <C key={`${key}${i}`} x={x} y={y} r={r} c={c} fill={fill} />);
const wires = (key, from, to, c, sw = 0.8, dash) => from.flatMap(([x1, y1], i) => to.map(([x2, y2], j) => <L key={`${key}${i}-${j}`} plain c={c} sw={sw} dash={dash} p={[[x1, y1], [x2, y2]]} />));

/* ---------------------------------------------------------------- D1 the newsroom */
export function NewsroomFigure() {
  const panels = [
    { head: 'backprop:', tail: 'editor’s sheet copied downstairs', mode: 'bp' },
    { head: 'feedback alignment:', tail: 'a fixed, random routing slip', mode: 'fa' },
    { head: 'equilibrium propagation:', tail: 'talk both ways, settle, lean', mode: 'ep' },
  ];
  const P = 96;
  return <Figure id="newsroom">
    <Canvas label="Three panels of the newsroom. Wire feeds on the left, reporters in the middle, the editor on the right, complaints coming back. In the first panel the complaints come back along copies of the editor's blending weights; in the second along a fixed random slip; in the third there is no separate return path: everyone talks both ways and the editor leans the page." height={3 * P} max={300}>
      {E => panels.flatMap((p, k) => {
        const y0 = k * P, out = [];
        const feeds = column(16, y0 + 36, y0 + 84, 4), reps = column(E / 2 - 10, y0 + 34, y0 + 86, 3), ed = [E - 46, y0 + 60], edL = ed[0] - 12;
        out.push(<T key={`t${k}`} x={4} y={y0 + 11} a="start" c={ink.text}>{p.head}</T>);
        out.push(<T key={`t2${k}`} x={4} y={y0 + 23} a="start" c={ink.neutral}>{p.tail}</T>);
        out.push(...wires(`f${k}`, feeds, reps, ink.fwd, 0.7));
        out.push(...reps.map(([x, y], i) => <L key={`e${k}${i}`} plain c={ink.fwd} sw={1} p={[[x + 6, y], [edL, ed[1] - 4 + 4 * i]]} />));
        if (p.mode === 'bp') out.push(...reps.map(([x, y], i) => <L key={`b${k}${i}`} c={ink.warn} sw={1.3} p={[[edL, ed[1] + 6], [x + 8, y + 5]]} />));
        if (p.mode === 'fa') out.push(...reps.map(([x, y], i) => <L key={`b${k}${i}`} c={ink.fb} sw={1.3} dash="4 3" p={[[edL, ed[1] + 6 + 2 * i], [x + 8, y + 6]]} />));
        if (p.mode === 'ep') {
          out.push(...reps.map(([x, y], i) => <L key={`b${k}${i}`} c={ink.fwd} sw={1} p={[[edL, ed[1] + 3 + 2 * i], [x + 8, y + 5]]} />));
          out.push(<L key={`n${k}`} c={ink.nudge} sw={2} p={[[E - 4, ed[1]], [ed[0] + 14, ed[1]]]} />);
        }
        out.push(...units(`fd${k}`, feeds, ink.line, 3.5), ...units(`rp${k}`, reps, ink.fwd, 6));
        out.push(<R key={`ed${k}`} x={ed[0] - 12} y={ed[1] - 9} w={24} h={18} c={ink.text} fill={ink.ground} />);
        out.push(<T key={`el${k}`} x={ed[0]} y={ed[1] + 4} c={ink.text}>ed</T>);
        return out;
      })}
    </Canvas>
    <Key items={[{ name: 'pieces going up (forward)', c: ink.fwd, line: true }, { name: 'complaints by the copied sheet', c: ink.warn, line: true }, { name: 'complaints by a random slip', c: ink.fb, line: true, dash: '4 3' }, { name: 'the editor’s lean (nudge)', c: ink.nudge, line: true }]} />
    <p className="credit-caption-note">Four wire feeds (small circles) and three reporters (large circles) stand for the twenty feeds and thirty-two reporters; “ed” is the editor.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D2 two cortical areas */
export function CortexFigure() {
  return <Figure id="cortex">
    <Canvas label="Schematic of two cortical areas side by side in one slab of cortex, not to scale: the pia on top, the layers I, II/III, IV, V and VI named at the right edge, white matter (WM) below, the border between the areas marked by dashes at the top and bottom. A pyramidal cell in layer II/III of the lower area (left) sends a forward axon down into the white matter and across to the higher area (right), where it rises to layer IV and ends on a basal dendrite of a pyramidal cell: the forward synapse, where its strength sits. A different pyramidal cell, in layer V of the higher area, sends an axon back down through the white matter to the lower area, up through its layers to layer I, where it ends on the apical tuft of the lower cell: the feedback synapse." height={234} max={300}>
      {E => {
        const out = [], pia = 46, depth = 136, wm = 26, sc = 0.5;
        const low = { x: E * 0.25, y: pia + 0.25 * depth, scale: sc }, high = { x: E * 0.6, y: pia + 0.42 * depth, scale: sc }, deep = { x: E * 0.77, y: pia + 0.63 * depth, scale: sc };
        const ap = c => (c.y - pia - 14) / sc;
        const syn = pyramidalPoint('basalLeft', high), fbs = place([-5.6, -ap(low) - 8], low);
        const lowAx = pyramidalPoint('axonEnd', low, { length: 8 }), deepAx = pyramidalPoint('axonEnd', deep, { length: 8 });
        const layers = cortexLayers({ depth, white: wm });
        const fy = pia + 0.52 * depth + 14;   // the labels sit in layer V, clear of the layer boundaries
        const labels = [[syn[0] - 10, fy, 'end', 'forward'], [syn[0] - 10, fy + 12, 'end', 'synapse'], ...layers.map(l => [E - 5, pia + l.mid + 4, 'end', l.name])];
        const clear = labels.map(([x, y, a, t]) => { const w = t.length * 6.2, x0 = a === 'end' ? x - w : x; return [x0 - 4, y - 11 - pia, x0 + w + 2, y + 4 - pia]; });
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 0, y: pia }} width={E} depth={depth} white={wm} texture={0.6} vessels={false} clear={clear} />
          <path d={`M${E / 2} ${pia + 2}L${E / 2} ${pia + 0.3 * depth}M${E / 2} ${pia + 0.8 * depth}L${E / 2} ${pia + depth + wm}`} fill="none" stroke={ink.axis} strokeDasharray="3 3" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <Pyramidal at={deep} apical={ap(deep)} length={8} collaterals={false} />
          <Pyramidal at={high} apical={ap(high)} length={14} collaterals={false} />
          <Pyramidal at={low} apical={ap(low)} length={8} collaterals={false} />
        </Units>);
        const yF = pia + depth + 9, yB = pia + depth + 18;
        out.push(<L key="fwd" c={ink.fwd} sw={2} p={[lowAx, [lowAx[0], yF - 3], [lowAx[0] + 5, yF], [syn[0] - 10, yF], [syn[0] - 6, yF - 4], [syn[0] - 6, syn[1] + 8], [syn[0] - 2.8, syn[1] + 2.6]]} />);
        out.push(<C key="syn" x={syn[0]} y={syn[1]} r={3.2} c={ink.fwd} fill={ink.fwd} />);
        out.push(<T key="s1" x={syn[0] - 10} y={fy} a="end" c={ink.fwd}>forward</T>, <T key="s2" x={syn[0] - 10} y={fy + 12} a="end" c={ink.fwd}>synapse</T>);
        const bx = Math.max(10, E * 0.06);
        out.push(<L key="fb" c={ink.fb} sw={2} p={[deepAx, [deepAx[0], yB - 4], [deepAx[0] - 4, yB], [bx + 4, yB], [bx, yB - 4], [bx, fbs[1] + 4], [bx + 4, fbs[1]], [fbs[0] - 3.2, fbs[1]]]} />);
        out.push(<C key="fbs" x={fbs[0]} y={fbs[1]} r={3.2} c={ink.fb} fill={ink.fb} />);
        out.push(<T key="f1" x={fbs[0] + 8} y={24} a="start" c={ink.fb}>feedback synapse</T>);
        out.push(<T key="ap" x={fbs[0] + 8} y={37} a="start" c={ink.muted}>apical dendrite</T>);
        out.push(<L key="fbl" plain c={ink.fb} sw={1.1} p={[[fbs[0] + 5, 21], [fbs[0] + 1, fbs[1] - 3.8]]} />);
        out.push(<L key="apl" plain c={ink.muted} sw={1} p={[[fbs[0] + 24, 41], [low.x + 1, pia + 20]]} />);
        layers.forEach(l => out.push(<T key={`ly${l.name}`} x={E - 5} y={pia + l.mid + 4} a="end" c={ink.muted}>{l.name}</T>));
        out.push(<T key="lot" x={6} y={pia + depth + wm + 14} a="start" c={ink.muted}>lower area</T>);
        out.push(<T key="hit" x={E - 6} y={pia + depth + wm + 14} a="end" c={ink.muted}>higher area</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'forward axon', c: ink.fwd, line: true }, { name: 'separate feedback axon', c: ink.fb, line: true }]} />
    <p className="credit-caption-note">Schematic, not to scale; no species, distances or counts are implied. The two areas are drawn side by side and the cells' dendrites are much reduced. The strength of each synapse sits at that synapse.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D3 the network and one synapse */
export function NetworkFigure() {
  return <Figure id="network">
    <Canvas label="The network: twenty inputs, thirty-two hidden tanh units, two linear outputs compared with a one-hot target. One input synapse onto hidden unit i, drawn bold, is circled; the box below lists what it can see: its input x j, its own cell's activity y hid,i, and whatever signal reaches its cell." height={226} max={300}>
      {E => {
        const out = [];
        const xin = column(18, 40, 160, 6), hid = column(E / 2 - 4, 34, 166, 7), outU = column(E - 70, 80, 120, 2);
        out.push(...wires('a', xin, hid, ink.axis, 0.5), ...wires('b', hid, outU, ink.axis, 0.5));
        out.push(<L key="hl" plain c={ink.fwd} sw={2.2} p={[xin[0], hid[0]]} />);
        out.push(...units('x', xin, ink.line, 4.5), ...units('h', hid, ink.fwd, 5.5), ...units('o', outU, ink.fwd, 6));
        const sx = (xin[0][0] + hid[0][0]) / 2, sy = (xin[0][1] + hid[0][1]) / 2;
        out.push(<C key="sy" x={sx} y={sy} r={6} c={ink.text} fill="none" sw={1.4} />);
        out.push(<T key="wl" x={sx} y={sy - 12} c={ink.fwd}>{sub('W', 'in,ij')}</T>);
        out.push(<T key="l1" x={4} y={178} a="start" c={ink.muted}>x (20)</T>);
        out.push(<T key="l2" x={hid[0][0]} y={184} c={ink.fwd}>{sub('y', 'hid')} (32)</T>);
        out.push(<T key="l3" x={outU[0][0]} y={66} c={ink.fwd}>{sub('y', 'out')}</T>);
        out.push(<T key="t" x={E - 6} y={104} a="end" c={ink.text}>y*</T>);
        out.push(<L key="d" c={ink.warn} sw={1.4} p={[[E - 26, 100], [outU[0][0] + 10, 100]]} />);
        out.push(<T key="dl" x={E - 6} y={130} a="end" c={ink.warn}>{sub('δ', 'out')}</T>);
        out.push(<R key="box" x={4} y={194} w={E - 8} h={28} c={ink.text} dash="3 3" />);
        out.push(<T key="b1" x={10} y={212} a="start" c={ink.neutral}>sees: {sub('x', 'j')}, {sub('y', 'hid,i', ', signal at i')}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'forward weights', c: ink.fwd, line: true }, { name: 'output error', c: ink.warn, line: true }, { name: 'what the circled synapse can see', c: ink.text, line: true, dash: '3 3' }]} />
    <p className="credit-caption-note">Six input and seven hidden circles stand for the twenty and thirty-two units.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 the task */
export function TaskFigure() {
  const t = credit.basic.threshold;
  return <Figure id="task">
    <Canvas label={`The plane of the two hidden directions. Class 1 fills the two quadrants where exactly one of u1·x and u2·x is positive; class 0 the other two. Left: logistic regression on x chooses weight 0 and calls one class everywhere. Right: the single threshold chosen for accuracy, a line across the diagonal at ${num(t.threshold, 2)} along (u1+u2)/√2, scores ${num(t.accuracy, 3)}.`} height={182} max={300}>
      {E => {
        const out = [], w = (E - 18) / 2, side = Math.min(w - 30, 120);
        [0, 1].forEach(p => {
          const x0 = 6 + p * (w + 6) + (w - 30 - side) / 2, y0 = 22, h2 = side / 2;
          const q = (a, b, cls) => <R key={`q${p}${a}${b}`} x={x0 + a * h2} y={y0 + b * h2} w={h2} h={h2} r={0} c="none" fill={cls ? ink.fwd : ink.line} o={cls ? 0.28 : 0.16} />;
          out.push(q(0, 0, 1), q(1, 0, 0), q(0, 1, 0), q(1, 1, 1));
          out.push(<L key={`ax${p}`} plain c={ink.axis} sw={1} p={[[x0, y0 + h2], [x0 + side, y0 + h2]]} />);
          out.push(<L key={`ay${p}`} plain c={ink.axis} sw={1} p={[[x0 + h2, y0], [x0 + h2, y0 + side]]} />);
          out.push(<T key={`u1${p}`} x={x0 + side + 3} y={y0 + h2 + 4} a="start" c={ink.muted}>{sub('u', '1', '·x')}</T>);
          out.push(<T key={`u2${p}`} x={x0 + h2} y={y0 - 5} c={ink.muted}>{sub('u', '2', '·x')}</T>);
          if (p === 1) {
            // s = (z1 + z2)/sqrt2 = t  ->  z2 = t sqrt2 - z1, plotted for z in [-2.5, 2.5]
            const sc = h2 / 2.5, Z = z => [x0 + h2 + z[0] * sc, y0 + h2 - z[1] * sc];
            const c = t.threshold * Math.SQRT2;
            const pts = [[-2.5, c + 2.5], [c + 2.5, -2.5]].map(([a, b]) => [Math.max(-2.5, Math.min(2.5, a)), Math.max(-2.5, Math.min(2.5, b))]);
            const lo = Math.max(-2.5, c - 2.5), hi = Math.min(2.5, c + 2.5);
            out.push(<L key="thr" plain c={ink.nudge} sw={2.2} p={[Z([lo, c - lo]), Z([hi, c - hi])]} />);
            void pts;
          }
          out.push(<T key={`h${p}`} x={6 + p * (w + 6)} y={y0 + side + 14} a="start" c={p ? ink.nudge : ink.neutral}>{p ? `threshold ${num(t.accuracy, 3)}` : 'logistic: w = 0'}</T>);
          out.push(<T key={`k${p}`} x={6 + p * (w + 6)} y={y0 + side + 26} a="start" c={ink.muted}>{p ? (t.rule === 'class 1 above t' ? 'upper right: 1' : 'lower left: 1') : 'one class'}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'class 1 (exactly one positive)', shape: 'square', c: ink.fwd }, { name: 'class 0', shape: 'square', c: ink.line }, { name: 'threshold chosen for accuracy', c: ink.nudge, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D5/D6 the two backward passes */
export function BackwardFigure() {
  return <Figure id="backward">
    <Canvas label="Two copies of the network side by side. Left, backprop: the output error goes back through the transpose of W out, and the feedback synapses must hold copies of the forward weights (red copy arrows). Right, feedback alignment: the error goes back through a fixed random matrix B fb (dashed blue); nothing is copied." height={180} max={300}>
      {E => {
        const out = [], w = (E - 12) / 2;
        [0, 1].forEach(p => {
          const x0 = 4 + p * (w + 4);
          const hid = column(x0 + w * 0.32, 40, 140, 3), o = column(x0 + w * 0.8, 70, 110, 2);
          out.push(...wires(`f${p}`, hid, o, ink.fwd, 1.2));
          const back = (a, b) => [[a[0] - 3, a[1] + 6], [b[0] + 8, b[1] + 6]];
          o.forEach((oo, k) => hid.forEach((hh, i) => out.push(<L key={`b${p}${k}${i}`} c={p ? ink.fb : ink.fb} sw={1} dash={p ? '4 3' : undefined} p={back(oo, hh)} head={4} />)));
          out.push(...units(`h${p}`, hid, ink.fwd, 6), ...units(`o${p}`, o, ink.fwd, 6));
          out.push(<T key={`t${p}`} x={x0 + w / 2} y={14} c={ink.text}>{p ? 'feedback alignment' : 'backprop'}</T>);
          out.push(<T key={`m${p}`} x={x0 + w / 2} y={164} c={p ? ink.fb : ink.fb}>{p ? sub('B', 'fb') : <>{sub('W', 'out')}<tspan dy="-0.45em" fontSize="70%">T</tspan></>}</T>);
          if (!p) out.push(<L key="copy" c={ink.warn} sw={1.4} dash="2 2" p={[[x0 + w * 0.56, 62], [x0 + w * 0.56, 128]]} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'forward weights', c: ink.fwd, line: true }, { name: 'error back through the transpose', c: ink.fb, line: true }, { name: 'error back through fixed random weights', c: ink.fb, line: true, dash: '4 3' }, { name: 'weight copy (transport)', c: ink.warn, line: true, dash: '2 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D7 the alignment flow field */
export function FlowFigure() {
  const b = credit.basic;
  return <Figure id="flow">
    <Canvas label={`Flow field of the expected feedback-alignment update for a one-cell chain with B fb = 1 and target 1, in the plane of W in (across) and W out (up), both from −2 to 2. Arrows show the direction of change. The solid curve is the set W in times W out = 1 (zero error). The path from the origin rises along the parabola 2 W out − W in squared = 0 and ends at W in ${num(b.path[b.path.length - 1][0], 2)}, W out ${num(b.path[b.path.length - 1][1], 2)}.`} height={E => Math.min(E, 250) - 6} max={260}>
      {E => {
        const out = [], S = Math.min(E, 250) - 50, x0 = (E - S) / 2, y0 = 16;
        const X = a => x0 + (a + 2) / 4 * S, Y = v => y0 + (2 - v) / 4 * S;
        out.push(<R key="fr" x={x0} y={y0} w={S} h={S} c={ink.axis} />);
        out.push(<L key="ax" plain c={ink.axis} sw={0.8} p={[[X(-2), Y(0)], [X(2), Y(0)]]} />, <L key="ay" plain c={ink.axis} sw={0.8} p={[[X(0), Y(-2)], [X(0), Y(2)]]} />);
        b.flow.forEach(([a, v, e, ae], i) => {
          const len = Math.hypot(e, ae); if (len < 1e-9) return;
          const k = 9 / len * Math.min(1, len) ** 0.3;
          out.push(<L key={`f${i}`} c={ink.line} sw={0.9} head={3} p={[[X(a), Y(v)], [X(a) + e * k, Y(v) - ae * k]]} />);
        });
        const hyp = s => { const p = []; for (let a = s * 0.5; Math.abs(a) <= 2.001; a += s * 0.05) p.push([X(a), Y(1 / a)]); return p; };
        out.push(<L key="h1" plain c={ink.text} sw={1.8} p={hyp(1)} />, <L key="h2" plain c={ink.text} sw={1.8} p={hyp(-1)} />);
        const par = []; for (let a = -2; a <= 2.001; a += 0.05) par.push([X(a), Y(a * a / 2)]);
        out.push(<L key="pa" plain c={ink.fb} sw={1.4} dash="4 3" p={par} />);
        out.push(<L key="pth" plain c={ink.fwd} sw={2.6} p={b.path.map(([a, v]) => [X(a), Y(v)])} />);
        [-2, 0, 2].forEach(v => { out.push(<T key={`tx${v}`} x={X(v)} y={y0 + S + 13} a={v < 0 ? 'start' : v > 0 ? 'end' : 'middle'} c={ink.muted}>{String(v).replace('-', '−')}</T>); out.push(<T key={`ty${v}`} x={x0 - 4} y={Y(v) + (v > 0 ? 9 : v < 0 ? 0 : 4)} a="end" c={ink.muted}>{String(v).replace('-', '−')}</T>); });
        out.push(<T key="xl" x={X(1)} y={y0 + S + 13} c={ink.muted}>{sub('W', 'in', ' →')}</T>);
        out.push(<T key="yl" x={X(0)} y={y0 - 5} c={ink.muted}>{sub('W', 'out', ' ↑')}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: <>zero error: W<sub>in</sub>W<sub>out</sub> = 1</>, c: ink.text, line: true }, { name: <>kept quantity 2W<sub>out</sub> − W<sub>in</sub>² = 0</>, c: ink.fb, line: true, dash: '4 3' }, { name: 'path from the origin', c: ink.fwd, line: true }, { name: 'expected update', c: ink.line, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- results: dots per world */
export function WorldsFigure({ arms, names = {}, title, note = false, lo = 0.4, hi = 1 }) {
  const S = J.summary;
  return <Figure id={`worlds-${title}`}>
    <Canvas label={`${title}: test accuracy of each arm in each of the ten final worlds (dots) and the mean (bar). ${arms.map(a => `${a}: mean ${num(S[a].mean, 3)}`).join('; ')}.`} height={arms.length * 26 + 46} max={300}>
      {E => {
        const out = [<T key="title" x={4} y={11} a="start" c={ink.text}>{title}</T>], left = Math.min(132, E * 0.48), right = E - 10, X = v => left + (right - left) * (v - lo) / (hi - lo);
        const T0 = 18;
        [lo, (lo + hi) / 2, hi].forEach((v, i) => { out.push(<L key={`g${i}`} plain c={ink.axis} sw={0.6} dash="2 3" p={[[X(v), T0 + 8], [X(v), T0 + arms.length * 26 + 8]]} />); out.push(<T key={`gt${i}`} x={X(v)} y={T0 + arms.length * 26 + 22} c={ink.muted}>{num(v, 2)}</T>); });
        arms.forEach((a, k) => {
          const y = T0 + 20 + k * 26;
          const label = names[a] ?? a;
          out.push(<T key={`n${k}`} x={left - 8} y={y + 4} a="end" c={ink.neutral}>{label}</T>);
          S[a].values.forEach((v, i) => out.push(<Mark key={`d${k}${i}`} x={X(Math.max(lo, Math.min(hi, v)))} y={y} size={3} c={ink.fwd} hollow />));
          out.push(<L key={`m${k}`} plain c={ink.text} sw={2.4} p={[[X(S[a].mean), y - 8], [X(S[a].mean), y + 8]]} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'one world', shape: 'circle', c: ink.fwd, hollow: true }, { name: 'mean of ten', c: ink.text, line: true }]} />
    {note && <p className="credit-caption-note">“Locked”: the readout weights stay at their random start.</p>}
    {!note && <p className="credit-caption-note">“Exact (guarded)”: backprop on the settling network, skipping nearly singular examples.</p>}
  </Figure>;
}

/* ---------------------------------------------------------------- D8 the control */
export function ControlFigure() {
  return <Figure id="control">
    <Canvas label="Two small networks. Left: the readout W out learns, and feedback alignment trains the hidden layer. Right: the readout is locked at its random start; feedback alignment's random feedback never becomes useful." height={120} max={300}>
      {E => {
        const out = [], w = (E - 12) / 2;
        [0, 1].forEach(p => {
          const x0 = 4 + p * (w + 4), hid = column(x0 + w * 0.3, 30, 90, 3), o = column(x0 + w * 0.78, 48, 72, 2);
          out.push(...wires(`f${p}`, hid, o, ink.fwd, 1.2));
          o.forEach((oo, k) => hid.forEach((hh, i) => out.push(<L key={`b${p}${k}${i}`} c={ink.fb} sw={0.9} dash="4 3" head={3.5} p={[[oo[0] - 3, oo[1] + 6], [hh[0] + 8, hh[1] + 6]]} />)));
          out.push(...units(`h${p}`, hid, ink.fwd, 5.5), ...units(`o${p}`, o, ink.fwd, 5.5));
          out.push(<T key={`t${p}`} x={x0 + w / 2} y={12} c={ink.text}>{p ? 'readout locked' : 'readout learns'}</T>);
          if (p) out.push(<R key="lock" x={x0 + w * 0.54 - 7} y={100} w={14} h={10} c={ink.warn} />, <L key="lk" plain c={ink.warn} sw={1.4} p={[[x0 + w * 0.54 - 4, 100], [x0 + w * 0.54 - 4, 95], [x0 + w * 0.54 + 4, 95], [x0 + w * 0.54 + 4, 100]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D9 the settling network */
export function SettlingFigure() {
  return <Figure id="settling">
    <Canvas label="The settling network: inputs clamped (squares), hidden and output units each between 0 and 1. Every connection between hidden and output units is two-way with one weight, the same number in both directions. An inset shows the unit's curve: zero below 0, rising, flat at 1." height={172} max={300}>
      {E => {
        const out = [];
        const xin = column(16, 44, 140, 4), hid = column(E * 0.45, 40, 144, 4), o = column(E * 0.78, 76, 108, 2);
        out.push(...wires('a', xin, hid, ink.fwd, 0.7));
        o.forEach((oo, k) => hid.forEach((hh, i) => out.push(<L key={`s${k}${i}`} plain c={ink.fwd} sw={1.1} p={[hh, oo]} />)));
        out.push(...xin.map(([x, y], i) => <R key={`x${i}`} x={x - 4.5} y={y - 4.5} w={9} h={9} c={ink.line} fill={ink.fill} />));
        out.push(...units('h', hid, ink.fwd, 6), ...units('o', o, ink.fwd, 6));
        out.push(<T key="l1" x={4} y={162} a="start" c={ink.muted}>x clamped</T>);
        out.push(<T key="l2" x={hid[0][0]} y={162} c={ink.fwd}>{sub('y', 'hid')}</T>);
        out.push(<T key="l3" x={o[0][0]} y={62} c={ink.fwd}>{sub('y', 'out')}</T>);
        out.push(<T key="l4" x={o[0][0]} y={134} c={ink.neutral}>same weight</T>);
        out.push(<T key="l5" x={o[0][0]} y={146} c={ink.neutral}>both ways</T>);
        const ix = E - 48, iy = 4;
        out.push(<R key="in" x={ix - 4} y={iy} w={48} h={34} c={ink.axis} />);
        out.push(<L key="cu" plain c={ink.text} sw={1.6} p={[[ix, iy + 28], [ix + 12, iy + 28], [ix + 28, iy + 6], [ix + 40, iy + 6]]} />);
        out.push(<T key="cl" x={ix - 10} y={iy + 22} a="end" c={ink.muted}>clip₀¹</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'two-way coupling, one weight', c: ink.fwd, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D10 the two phases on a time line */
export function PhasesFigure() {
  return <Figure id="phases">
    <Canvas label="Schematic time line of one training example. Free phase: the energy falls and the state comes to rest at the free state. Then the nudge is switched on: a small force pulls the outputs toward the target, the change spreads back to the hidden units, and the network rests again at the nudged state. Each synapse stores its product of activities at the free state and compares it with the product at the nudged state." height={150} max={300}>
      {E => {
        const out = [], left = 12, right = E - 10, mid = left + (right - left) * 0.55;
        out.push(<L key="ax" c={ink.axis} sw={1} p={[[left, 120], [right, 120]]} />);
        out.push(<T key="tl" x={right} y={136} a="end" c={ink.muted}>time</T>);
        const curve = []; for (let k = 0; k <= 40; k += 1) { const t = k / 40; curve.push([left + (mid - left) * t, 34 + 60 * (1 - Math.exp(-4 * t))]); }
        out.push(<L key="e1" plain c={ink.text} sw={1.8} p={curve} />);
        const c2 = []; for (let k = 0; k <= 30; k += 1) { const t = k / 30; c2.push([mid + (right - mid) * t, 94 + 10 * (1 - Math.exp(-4 * t))]); }
        out.push(<L key="e2" plain c={ink.nudge} sw={1.8} p={c2} />);
        out.push(<L key="sw" plain c={ink.nudge} sw={1.2} dash="3 3" p={[[mid, 20], [mid, 120]]} />);
        out.push(<T key="sl" x={mid + 4} y={22} a="start" c={ink.nudge}>nudge on</T>);
        out.push(<T key="f" x={left + 4} y={22} a="start" c={ink.text}>free phase</T>);
        out.push(<C key="p1" x={mid - 2} y={94} r={3.5} c={ink.text} fill={ink.text} />, <C key="p2" x={right - 2} y={104} r={3.5} c={ink.nudge} fill={ink.nudge} />);
        out.push(<T key="fs" x={mid - 6} y={110} a="end" c={ink.text}>free state</T>);
        out.push(<T key="ns" x={right - 4} y={92} a="end" c={ink.nudge}>nudged state</T>);
        out.push(<T key="y" x={left + 4} y={36} a="start" c={ink.muted}>energy</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'free phase', c: ink.text, line: true }, { name: 'nudged phase', c: ink.nudge, line: true }]} />
    <p className="credit-caption-note">Schematic: the curves show the order of events, not computed values. Lab D below computes them.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D12 the experiment layout */
export function ExperimentFigure() {
  const rows = [
    ['linear readout', 'x', 'nothing'], ['random features (32, 1024)', 'x', 'nothing'], ['pairwise rule', 'x, all xᵢxⱼ', 'pairs matter'],
    ['backprop, FA, SS, KP', 'x', 'feed-forward network'], ['EP, exact gradient', 'x', 'settling network'], ['limit', 'u₁·x, u₂·x', 'the directions'],
  ];
  return <Figure id="experiment">
    <Canvas label="The experiment: settings chosen on worlds 3191 and 3192 (a 500-example validation split), frozen, then every arm trained once on each of ten final worlds 3101 to 3110 with 2000 training and 2000 test examples. A list of the arms with what each sees and what each is told." height={60 + rows.length * 28} max={300}>
      {E => {
        const out = [], bw = (E - 24) / 3;
        [['settings', 'worlds'], ['frozen', 'settings'], ['ten final', 'worlds']].forEach(([l1, l2], i) => {
          out.push(<R key={`b${i}`} x={4 + i * (bw + 8)} y={4} w={bw} h={30} c={i === 2 ? ink.fwd : ink.line} />);
          out.push(<T key={`t${i}`} x={4 + i * (bw + 8) + bw / 2} y={17} c={ink.text}>{l1}</T>, <T key={`u${i}`} x={4 + i * (bw + 8) + bw / 2} y={29} c={ink.text}>{l2}</T>);
          if (i < 2) out.push(<L key={`a${i}`} c={ink.line} sw={1.2} p={[[4 + i * (bw + 8) + bw, 19], [4 + (i + 1) * (bw + 8) - 1, 19]]} />);
        });
        out.push(<T key="h1" x={4} y={50} a="start" c={ink.muted}>arm, then what it is told or trains</T>);
        rows.forEach(([a, , told], k) => {
          out.push(<T key={`r${k}`} x={4} y={66 + k * 28} a="start" c={ink.neutral}>{a}</T>);
          out.push(<T key={`s${k}`} x={16} y={78 + k * 28} a="start" c={k === 5 ? ink.warn : ink.muted}>{told}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="credit-caption-note">Every arm sees the same 2000 training examples. Only the limit is told the two directions; it is never ranked.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D13 what the hidden units learned */
export function PlaneFigure() {
  const P = J.plane_share, arms = ['untrained', 'backprop', 'feedback alignment', 'sign symmetry', 'Kolen-Pollack', 'EP, one-sided', 'exact gradient'];
  return <Figure id="plane">
    <Canvas label={`Share of each hidden unit's squared input weight that lies in the plane of the two hidden directions, averaged over units and the ten worlds. ${arms.map(a => `${a} ${num(P[a], 2)}`).join('; ')}. A random direction puts 2 of 20 dimensions, 0.1, in the plane.`} height={arms.length * 20 + 28} max={300}>
      {E => {
        const out = [], left = Math.min(132, E * 0.48), right = E - 30, X = v => left + (right - left) * v;
        arms.forEach((a, k) => {
          const y = 14 + k * 20;
          out.push(<T key={`n${k}`} x={left - 6} y={y + 4} a="end" c={ink.neutral}>{{ 'feedback alignment': 'feedback align.', 'Kolen-Pollack': 'Kolen–Pollack', 'exact gradient': 'exact (guarded)' }[a] ?? a}</T>);
          out.push(<R key={`b${k}`} x={left} y={y - 6} w={X(P[a]) - left} h={12} r={1} c={k ? ink.fwd : ink.line} fill={k ? ink.fwd : ink.line} o={0.5} />);
          out.push(<T key={`v${k}`} x={X(P[a]) + 4} y={y + 4} a="start" c={ink.text}>{num(P[a], 2)}</T>);
        });
        out.push(<L key="r" plain c={ink.text} sw={1.3} dash="3 3" p={[[X(0.1), 2], [X(0.1), arms.length * 20 + 10]]} />);
        out.push(<T key="rl" x={X(0.1)} y={arms.length * 20 + 22} c={ink.muted}>0.1 random</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D14 what each synapse needs */
export function StoreFigure() {
  const rows = [
    ['backprop', <>{sub('x', 'j')}, own cell, {sub('W', 'out', ' column (copied)')}</>, 'x j, own cell, a copied column of W out', ink.warn, 40],
    ['feedback alignment', <>{sub('x', 'j')}, own cell, {sub('B', 'fb', '')}·{sub('δ', 'out', '')}</>, 'x j, own cell, B fb times delta out', ink.fb, 26],
    ['Kolen–Pollack', <>as FA; {sub('B', 'fb', ' learns too')}</>, 'as feedback alignment, and B fb learns too', ink.fb, 26],
    ['equilibrium prop.', <>{sub('x', 'j')}, own cell, at two times</>, 'x j, own cell, at two times', ink.nudge, 26],
  ];
  return <Figure id="store">
    <Canvas label={`What reaches one input synapse under each rule. ${rows.map(r => `${r[0]}: ${r[2]}`).join('. ')}.`} height={rows.length * 34 + 8} max={300}>
      {() => rows.flatMap(([name, what, , c], k) => {
        const y = 18 + k * 34;
        return [<C key={`c${k}`} x={12} y={y} r={5} c={c} fill={c} />,
          <T key={`n${k}`} x={24} y={y - 2} a="start" c={ink.text}>{name}</T>,
          <T key={`w${k}`} x={24} y={y + 12} a="start" c={ink.neutral}>{what}</T>];
      })}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D15 the two training loops */
export function LoopFigure() {
  const a = ['minibatch of 32', 'forward pass', 'output error δ', 'hidden signal', 'update weights'];
  const b = ['minibatch of 32', 'free, 40 steps', 'nudged, 10 steps', 'products ÷ β', 'update weights'];
  return <Figure id="loops">
    <Canvas label={`Two training loops side by side. Feed-forward: ${a.join(', then ')}. Settling network: ${b.join(', then ')}.`} height={a.length * 30 + 26} max={300}>
      {E => {
        const out = [], w = (E - 14) / 2;
        [a, b].forEach((steps, p) => {
          const x0 = 4 + p * (w + 6);
          out.push(<T key={`h${p}`} x={x0 + w / 2} y={12} c={p ? ink.nudge : ink.fb}>{p ? 'settling' : 'feed-forward'}</T>);
          steps.forEach((s, k) => {
            const y = 22 + k * 30;
            out.push(<R key={`r${p}${k}`} x={x0} y={y} w={w} h={20} c={ink.line} />);
            out.push(<T key={`t${p}${k}`} x={x0 + w / 2} y={y + 14} c={ink.neutral}>{s}</T>);
            if (k < steps.length - 1) out.push(<L key={`a${p}${k}`} c={ink.line} sw={1.1} head={4} p={[[x0 + w / 2, y + 20], [x0 + w / 2, y + 30]]} />);
          });
        });
        return out;
      }}
    </Canvas>
    <p className="credit-caption-note">Shapes: inputs 32 × 20, hidden 32 × 32, outputs 32 × 2 per minibatch. Feed-forward networks train 200 epochs, settling networks 100.</p>
  </Figure>;
}

/* ------------------------------------------------ full pass, Dec 2026 */

/* What sits in the feedback weights under each rule: a 4 × 2 corner of the 32 × 2 feedback matrix. */
const FB_WOUT = [[0.8, -0.4], [-0.3, 0.7], [0.5, 0.2], [-0.9, 0.6]];
const FB_RAND = [[0.3, -0.6], [-0.8, 0.1], [0.5, 0.9], [-0.2, -0.4]];
const FB_SIGN = FB_WOUT.map(r => r.map(v => (v > 0 ? 0.5 : -0.5)));
const FB_KP = FB_RAND.map((r, i) => r.map((v, j) => 0.1 * v + 0.9 * FB_WOUT[i][j]));
export function FeedbackFigure() {
  const sets = [['backprop', 'transpose, copied', FB_WOUT, ink.warn], ['feedback alignment', 'random, fixed', FB_RAND, ink.fb], ['sign symmetry', 'its signs only', FB_SIGN, ink.fb], ['Kolen–Pollack', 'learned, near it', FB_KP, ink.fb]];
  return <Figure id="feedback-weights">
    <Canvas label="Four small grids, each four rows by two columns: a corner of the feedback matrix that carries the output error back to the hidden cells, under each rule. Backprop: the transpose of the forward weights, copied exactly. Feedback alignment: random numbers, fixed for the whole run. Sign symmetry: plus or minus one half, with the signs of the forward weights. Kolen–Pollack: started random and, after training, close to the forward weights' transpose. Cells are shaded by sign, with their values printed." height={244} max={320}>
      {E => {
        const out = [], cw = 22, ch = 16, gw = 2 * cw;
        sets.forEach(([name, sub, M, c], k) => {
          const col = k % 2, row = Math.floor(k / 2), slot = (E - 8) / 2;
          const x0 = 4 + slot * col + (slot - gw) / 2, y0 = 40 + row * 112;
          out.push(<T key={`n${k}`} x={x0 + gw / 2} y={y0 - 24} c={c}>{name}</T>);
          out.push(<T key={`s${k}`} x={x0 + gw / 2} y={y0 - 10} c={ink.muted}>{sub}</T>);
          M.forEach((r, i) => r.forEach((v, j) => {
            const x = x0 + j * cw, y = y0 + i * ch;
            out.push(<L key={`c${k}${i}${j}`} plain close c={ink.axis} fill={v > 0 ? ink.fwd : ink.neutral} o={Math.min(0.55, 0.12 + 0.45 * Math.abs(v))} sw={0.8} p={[[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]]} />);
            out.push(<T key={`v${k}${i}${j}`} x={x + cw / 2} y={y + 11.5} c={ink.text}>{(v > 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace(/^0/, '')}</T>);
          }));
        });
        out.push(<T key="k" x={E - 4} y={238} a="end" c={ink.muted}>amber: positive; grey: negative</T>);
        return out;
      }}
    </Canvas>
    <p className="credit-caption-note">Invented numbers; the forward weights are the same in every grid. Only backprop needs the exact copy. Sign symmetry still needs one bit per weight to agree; Kolen–Pollack gets close to the copy by letting each feedback synapse learn with the same update and decay as its forward partner.</p>
  </Figure>;
}

/* A pyramidal cell with segregated compartments: forward input on the basal dendrites, feedback on the apical tuft. */
export function DendriteFigure() {
  return <Figure id="dendrites">
    <Canvas label="Schematic, not to scale. Left: a pyramidal neuron in a slab of cortex with its layers named. Forward axons (amber) from a lower area rise from the white matter and end on its basal dendrites near the cell body, in layer V. Feedback axons (blue) from a higher area run along layer I and end on its apical tuft, far up the apical dendrite. A long plateau of voltage, carried by calcium, starts in the apical dendrite. Right: the same cell as a unit of a network, with two compartments: a basal one summing the forward input and an apical one receiving the feedback, which sets how the forward synapses change." height={276} max={320}>
      {E => {
        const out = [], pia = 34, depth = 200, sw = Math.min(150, E * 0.56), sc = 0.8;
        const cell = { x: sw * 0.56, y: pia + 0.64 * depth, scale: sc }, ap = (cell.y - pia - 24) / sc;
        const layers = cortexLayers({ depth, white: 0 });
        // keep the slab's texture off the layer names
        const plY = 0.27 * depth;   // the plateau's label, in the slab's frame
        const clear = layers.map(l => [sw - 12 - l.name.length * 6.2, l.mid - 9, sw - 6, l.mid + 5]).concat([[2, plY + 6, 52, plY + 38]]);
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 2, y: pia }} width={sw - 4} depth={depth} white={0} texture={0.45} vessels={false} clear={clear} />
          <Pyramidal at={cell} apical={ap} length={24} collaterals={false} />
        </Units>);
        layers.forEach(l => out.push(<T key={`l${l.name}`} x={sw - 6} y={pia + l.mid + 4} a="end" c={ink.muted}>{l.name}</T>));
        const bl = pyramidalPoint('basalLeft', cell), br = pyramidalPoint('basalRight', cell), tuft = pyramidalPoint('tuft', cell, { apical: ap }), trunk = [pyramidalPoint('trunk', cell, { apical: ap, t: 0.6 })[0], pia + plY];
        // forward axons rise from below into the basal dendrites; feedback axons run in along layer I to the tuft
        [[bl[0] + 4, bl[1] + 2], [br[0] - 5, br[1] + 3]].forEach(([x, y], i) => {
          out.push(<L key={`ff${i}`} c={ink.fwd} sw={1.8} head={3.6} p={[[x + (i ? 8 : -8), pia + depth - 2], [x + (i ? 3 : -3), y + 10], [x, y + 1]]} />);
          out.push(<C key={`fs${i}`} x={x} y={y} r={2.4} c={ink.fwd} fill={ink.fwd} />);
        });
        [[tuft[0] - 13, tuft[1] - 5], [tuft[0] + 10, tuft[1] - 8]].forEach(([x, y], i) => {
          out.push(<L key={`fb${i}`} c={ink.fb} sw={1.8} head={3.6} p={[[4, pia + 7 + 3 * i], [x - 6, pia + 7 + 3 * i], [x, y - 1]]} />);
          out.push(<C key={`bs${i}`} x={x} y={y} r={2.4} c={ink.fb} fill={ink.fb} />);
        });
        // the apical plateau: a long, flat voltage event, drawn beside the apical trunk on the left
        const px = 8, py = trunk[1];
        out.push(<L key="plk" plain c={ink.axis} sw={0.9} dash="2 2" p={[[px + 40, py - 2], [trunk[0] - 2, trunk[1]]]} />);
        out.push(<L key="pl" plain c={ink.fb} sw={1.6} p={[[px, py + 6], [px + 5, py + 6], [px + 7, py - 5], [px + 30, py - 6], [px + 34, py + 6], [px + 40, py + 6]]} />);
        out.push(<T key="pll" x={px} y={py + 20} a="start" c={ink.fb}>Ca²⁺</T>);
        out.push(<T key="pll2" x={px} y={py + 33} a="start" c={ink.fb}>plateau</T>);
        out.push(<T key="ffl" x={4} y={pia + depth + 16} a="start" c={ink.fwd}>forward in: basal</T>);
        out.push(<T key="fbl" x={4} y={14} a="start" c={ink.fb}>feedback in: apical tuft</T>);
        // the network unit with two compartments
        const ux = sw + (E - sw) / 2, uy = 168;
        if (E - sw > 70) {
          out.push(<T key="uh" x={ux} y={54} c={ink.muted}>the model’s unit</T>);
          out.push(<L key="apc" plain close c={ink.fb} fill={ink.fill} sw={1.6} p={Array.from({ length: 24 }, (_, k) => [ux + 12 * Math.cos(2 * Math.PI * k / 24), uy - 46 + 9 * Math.sin(2 * Math.PI * k / 24)])} />);
          out.push(<L key="lnk" plain c={ink.neutral} sw={1.4} p={[[ux, uy - 37], [ux, uy - 12]]} />);
          out.push(<L key="bas" plain close c={ink.fwd} fill={ink.fill} sw={1.6} p={Array.from({ length: 24 }, (_, k) => [ux + 12 * Math.cos(2 * Math.PI * k / 24), uy + 12 * Math.sin(2 * Math.PI * k / 24)])} />);
          out.push(<L key="xin" c={ink.fwd} sw={1.4} head={3.4} p={[[ux - 26, uy + 30], [ux - 8, uy + 10]]} />);
          out.push(<L key="fin" c={ink.fb} sw={1.4} head={3.4} p={[[ux + 24, uy - 74], [ux + 8, uy - 54]]} />);
          out.push(<T key="ut1" x={ux - 4} y={uy - 78} a="end" c={ink.fb}>{sub('B', 'fb', ' δ')}</T>);
          out.push(<T key="ut2" x={ux} y={uy + 46} c={ink.fwd}>{sub('W', 'in', ' x')}</T>);
        }
        return out;
      }}
    </Canvas>
    <p className="credit-caption-note">Schematic; the dendrites are much reduced, and the unit on the right is a model, not a measurement. Feedback that ends far from the cell body, on the apical tuft, can be kept apart from the forward input summed near it, which is why this anatomy has been proposed as a place where an error signal could arrive without disturbing the cell’s forward computation.</p>
  </Figure>;
}
