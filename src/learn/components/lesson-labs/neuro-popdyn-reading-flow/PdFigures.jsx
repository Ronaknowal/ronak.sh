import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, fixed } from './PdShared.jsx';
import { FREE_SHRINK, FREE_TURN, WALK_SHRINK, flowStep, stream, turnStep } from '../../../data/neuro-popdyn-model.js';

/* Drawings for Neural Population Dynamics & Latent-State Models.
 * Amber is the free chair and its own dynamics, blue the walked chair and every outside input (the
 * push, the carer's hand), neutral the floorboards, counts and estimates, salmon noise and anything
 * that misleads. Truth is a ring, estimates filled marks. Every label has room of its own; no line
 * is drawn through a label. Illustrative drawings (D8, D9) use a fixed seeded stream and say so. */

/* --------------------------------------------- D1. from tissue to a moving point */

export function TissueFigure() {
  return <Figure id="pd-tissue">
    <Canvas label="Schematic, not to scale. An array among neurons in motor cortex; each site's events counted in 50 ms bins give one row per bin; the same rows drawn as points in a plane of two latent coordinates, joined in time order, with one arrow per bin." height={258} max={330}>
      {E => {
        const out = [], w1 = Math.min(104, E * 0.36);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>1. array in cortex</T>);
        out.push(<R key="arr" x={10} y={22} w={w1 - 20} h={8} c={ink.rule} fill={ink.fill} r={1} />);
        [0, 1, 2, 3, 4].forEach(i => out.push(<L key={`p${i}`} plain c={ink.rule} sw={1.3} p={[[18 + i * (w1 - 36) / 4, 30], [18 + i * (w1 - 36) / 4, 52]]} />));
        [[16, 66], [44, 60], [w1 - 24, 70], [30, 86], [w1 - 14, 92]].forEach(([x, y], i) => {
          out.push(<L key={`n${i}`} plain close c={ink.neutral} fill={ink.fill} sw={1.3} p={[[x - 6, y + 5], [x + 6, y + 5], [x, y - 7]]} />);
        });
        out.push(<T key="nl" x={w1 / 2} y={114} c={ink.muted}>neurons</T>);
        // counts matrix
        const x0 = w1 + 16, x1 = E - 6, cols = 5, rows = 6, cw = (x1 - x0) / cols, top = 32, ch = 12;
        out.push(<T key="mh" x={x1} y={25} a="end" c={ink.muted}>2. counts: bin × neuron</T>);
        const r = stream(11);
        for (let i = 0; i < rows; i += 1) for (let j = 0; j < cols; j += 1) {
          const k = Math.floor(r.u() * 4);
          out.push(<R key={`c${i}-${j}`} x={x0 + j * cw} y={top + i * ch} w={cw} h={ch} c={ink.axis} fill={ink.free} o={0.12 + 0.18 * k} r={0} sw={0.8} />);
        }
        out.push(<T key="rl" x={x1} y={top + rows * ch + 13} a="end" c={ink.muted}>one row = one 50 ms bin</T>);
        out.push(<L key="a1" c={ink.text} sw={1.6} p={[[w1 - 4, 40], [x0 - 4, 40]]} />);
        // latent plane
        const cx = E / 2, cy = 196, rr = 38;
        out.push(<L key="a2" c={ink.text} sw={1.6} p={[[(x0 + x1) / 2, top + rows * ch + 20], [cx + 20, cy - rr - 10]]} />);
        out.push(<T key="ph" x={4} y={136} a="start" c={ink.muted}>3. each row as a point</T>);
        out.push(<L key="ax1" plain c={ink.axis} sw={1} p={[[cx - rr - 10, cy], [cx + rr + 10, cy]]} />);
        out.push(<L key="ax2" plain c={ink.axis} sw={1} p={[[cx, cy - rr - 6], [cx, cy + rr + 6]]} />);
        let x = [0, 0.9]; const pts = [];
        for (let t = 0; t < 26; t += 1) { pts.push([cx + rr * x[0], cy - rr * x[1]]); x = turnStep(x, 0.985, 0.25); }
        for (let t = 0; t < pts.length - 1; t += 1) out.push(<L key={`s${t}`} c={ink.free} sw={1.2} head={3.6} p={[pts[t], pts[t + 1]]} />);
        out.push(<T key="l1" x={E - 4} y={cy + 14} a="end" c={ink.muted}>coordinate 1</T>);
        out.push(<T key="l2" x={cx + 4} y={cy + rr + 16} a="start" c={ink.muted}>coordinate 2</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D2. where does the next point come from? */

function Panel({ x, y, w, kind, title }) {
  const out = [], cx = x + w / 2, cy = y + 52, rr = Math.min(32, w / 2 - 10);
  out.push(<T key="t" x={cx} y={y + 10} c={kind === 'input' ? ink.input : kind === 'internal' ? ink.free : ink.neutral}>{title}</T>);
  out.push(<C key="frame" x={cx} y={cy} r={rr + 8} c={ink.axis} fill="none" sw={0.8} />);
  const pts = []; let p = [0, 0.9];
  for (let t = 0; t < 9; t += 1) { pts.push([cx + rr * p[0], cy - rr * p[1]]); p = turnStep(p, 0.96, 0.6); }
  if (kind === 'internal') {
    [[-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.6], [0.45, 0.45], [-0.45, -0.45]].forEach(([a, b], i) => {
      const q = turnStep([a, b], 0.95, 0.5);
      out.push(<L key={`f${i}`} c={ink.axis} sw={1} head={3} p={[[cx + rr * a, cy - rr * b], [cx + rr * q[0], cy - rr * q[1]]]} />);
    });
    for (let t = 0; t < pts.length - 1; t += 1) out.push(<L key={`s${t}`} c={ink.free} sw={1.4} head={3.4} p={[pts[t], pts[t + 1]]} />);
  } else if (kind === 'input') {
    for (let t = 0; t < pts.length - 1; t += 1) {
      out.push(<L key={`s${t}`} plain c={ink.neutral} sw={1.2} p={[pts[t], pts[t + 1]]} />);
      const [ax, ay] = pts[t], [bx, by] = pts[t + 1];
      out.push(<L key={`u${t}`} c={ink.input} sw={1.2} head={3.2} p={[[ax + (ax - cx) * 0.35, ay + (ay - cy) * 0.35], [bx, by]]} />);
    }
  } else {
    pts.forEach(([a, b], t) => out.push(<Mark key={`m${t}`} x={a} y={b} size={2.2} c={ink.neutral} />));
  }
  return out;
}

export function ThreeAnswersFigure() {
  return <Figure id="pd-three">
    <Canvas label="Three small planes. Internal dynamics: a flow field carries the point, each arrow from the present position. Input: an outside push, drawn in blue, moves the point at every bin. Static description: the same positions stored with no rule linking one to the next." height={E => (E >= 300 ? 118 : 330)} max={330}>
      {E => {
        if (E >= 300) {
          const w = E / 3;
          return [<Panel key="a" x={0} y={4} w={w} kind="internal" title="internal" />, <Panel key="b" x={w} y={4} w={w} kind="input" title="input" />, <Panel key="c" x={2 * w} y={4} w={w} kind="static" title="no rule" />];
        }
        return [<Panel key="a" x={0} y={4} w={E} kind="internal" title="internal: the present carries it" />, <Panel key="b" x={0} y={112} w={E} kind="input" title="input: pushed from outside" />, <Panel key="c" x={0} y={220} w={E} kind="static" title="no rule: places only" />];
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D3. the rocking chair on the creaking porch */

export function ChairFigure() {
  return <Figure id="pd-chair">
    <Canvas label="Side view, schematic. A rocking chair stands on a row of numbered floorboards; its tilt is the angle of the back from upright and its rocking speed an arrow along the runners. Under board 23 a counter logs creaks as ticks in 50 ms bins. A push arrives at 0.5 s; small salmon arrows are the sitter's nudges." height={228} max={330}>
      {E => {
        const out = [], cx = E * 0.42, floor = 136;
        // floorboards
        const nb = 12, bw = (E - 12) / nb;
        for (let i = 0; i < nb; i += 1) out.push(<R key={`b${i}`} x={6 + i * bw} y={floor} w={bw - 1.5} h={9} c={ink.rule} fill={ink.fill} r={0.5} sw={1} />);
        out.push(<T key="bl" x={6} y={floor + 22} a="start" c={ink.muted}>40 boards (12 drawn)</T>);
        // runner arc
        // the rocker: a short arc under the two legs, touching the floor at its middle
        const rk = 120, rockY = x => floor - 2 - rk * (1 - Math.cos(Math.asin((x - cx) / rk)));
        const arc = []; for (let k = -10; k <= 10; k += 1) { const a = k * 0.045; arc.push([cx + rk * Math.sin(a), floor - 2 - rk * (1 - Math.cos(a))]); }
        out.push(<L key="run" plain c={ink.free} sw={2.4} p={arc} />);
        // chair: seat, back tilted, legs
        const tilt = 0.28, seatY = floor - 46;
        out.push(<L key="leg1" plain c={ink.free} sw={2} p={[[cx - 34, rockY(cx - 34)], [cx - 26, seatY]]} />);
        out.push(<L key="leg2" plain c={ink.free} sw={2} p={[[cx + 30, rockY(cx + 30)], [cx + 24, seatY]]} />);
        out.push(<L key="seat" plain c={ink.free} sw={2.4} p={[[cx - 30, seatY], [cx + 28, seatY - 4]]} />);
        const bx = cx - 30, by = seatY, bl = 62;
        out.push(<L key="back" plain c={ink.free} sw={2.4} p={[[bx, by], [bx - bl * Math.sin(tilt), by - bl * Math.cos(tilt)]]} />);
        out.push(<L key="up" plain c={ink.axis} sw={1} dash="3 3" p={[[bx, by], [bx, by - bl - 4]]} />);
        out.push(<T key="tl" x={bx + 6} y={by - 38} a="start" c={ink.free}>tilt</T>);
        out.push(<L key="spd" c={ink.free} sw={1.6} p={[[cx + 18, floor - 18], [cx + 52, floor - 22]]} />);
        out.push(<T key="sl" x={cx + 56} y={floor - 8} a="start" c={ink.free}>rocking speed</T>);
        // push and nudges
        out.push(<L key="push" c={ink.input} sw={2} p={[[bx - 50, by - 40], [bx - 13, by - 33]]} />);
        out.push(<T key="pl" x={4} y={by - 46} a="start" c={ink.input}>push</T>);
        [[cx - 6, seatY - 16], [cx + 10, seatY - 20]].forEach(([x, y], i) => out.push(<L key={`nu${i}`} c={ink.warn} sw={1.2} head={3} p={[[x, y], [x + (i ? 6 : -6), y - 7]]} />));
        out.push(<T key="nl" x={cx + 20} y={seatY - 26} a="start" c={ink.warn}>nudges</T>);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>hidden: tilt and speed</T>);
        // counter under one board
        const ci = 7, cxb = 6 + ci * bw + bw / 2;
        out.push(<L key="cline" plain c={ink.neutral} sw={1} p={[[cxb, floor + 9], [cxb, floor + 30]]} />);
        out.push(<T key="cn" x={cxb} y={floor + 42} c={ink.neutral}>board 23: creaks</T>);
        const t0 = 8, t1 = E - 8, ty = floor + 70, ticks = [0.05, 0.11, 0.14, 0.31, 0.36, 0.52, 0.58, 0.6, 0.79, 0.92];
        out.push(<L key="tax" plain c={ink.axis} sw={1} p={[[t0, ty], [t1, ty]]} />);
        ticks.forEach((f, i) => out.push(<L key={`tk${i}`} plain c={ink.neutral} sw={1.6} p={[[t0 + f * (t1 - t0), ty - 9], [t0 + f * (t1 - t0), ty]]} />));
        for (let k = 0; k <= 8; k += 1) out.push(<L key={`bn${k}`} plain c={ink.free} sw={0.8} dash="2 3" p={[[t0 + k * (t1 - t0) / 8, ty - 12], [t0 + k * (t1 - t0) / 8, ty + 2]]} />);
        out.push(<T key="bb" x={t1} y={ty + 14} a="end" c={ink.muted}>bins of 50 ms</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D4. the state-space model with an input */

export function ModelFigure() {
  return <Figure id="pd-model">
    <Canvas label="Block drawing. The hidden state at bin t goes through the step matrix A and is summed with the input u and the nudge w to give the state at bin t plus 1. Below, the readout matrix C and offsets b, then exp and a Poisson draw, give the counts K. The top row is hidden; the counts are observed." height={226} max={330}>
      {E => {
        const out = [], bw = 58, bh = 24, y1 = 46, y2 = 146;
        const xs = E >= 300 ? [8, 104, 188, E - 66] : [4, 76, 136, E - 62];
        out.push(<R key="hid" x={2} y={28} w={E - 4} h={76} c={ink.axis} dash="4 4" fill="none" sw={1} />);
        out.push(<T key="hl" x={8} y={41} a="start" c={ink.muted}>hidden</T>);
        const box = (x, y, label, c, key) => [<R key={key} x={x} y={y} w={bw} h={bh} c={c} fill={ink.fill} />, <T key={key + 't'} x={x + bw / 2} y={y + 16} c={c}>{label}</T>];
        out.push(...box(xs[0], y1 + 6, 'χ at t', ink.free, 'x0'));
        out.push(...box(xs[1], y1 + 6, '× A', ink.free, 'A'));
        out.push(<C key="sum" x={xs[2] + 12} y={y1 + 18} r={11} c={ink.text} />);
        out.push(<T key="plus" x={xs[2] + 12} y={y1 + 22} c={ink.text}>+</T>);
        out.push(...box(xs[3], y1 + 6, 'χ at t+1', ink.free, 'x1'));
        out.push(<L key="e1" c={ink.text} sw={1.4} p={[[xs[0] + bw, y1 + 18], [xs[1], y1 + 18]]} />);
        out.push(<L key="e2" c={ink.text} sw={1.4} p={[[xs[1] + bw, y1 + 18], [xs[2] + 1, y1 + 18]]} />);
        out.push(<L key="e3" c={ink.text} sw={1.4} p={[[xs[2] + 23, y1 + 18], [xs[3], y1 + 18]]} />);
        out.push(<L key="u" c={ink.input} sw={1.6} p={[[xs[2] + 12, y1 - 30], [xs[2] + 12, y1 + 7]]} />);
        out.push(<T key="ul" x={xs[2] + 18} y={y1 - 28} a="start" c={ink.input}>u: input</T>);
        out.push(<L key="w" c={ink.warn} sw={1.6} p={[[xs[2] + 12, y1 + 76], [xs[2] + 12, y1 + 29]]} />);
        out.push(<T key="wl" x={xs[2] + 6} y={y1 + 80} a="end" c={ink.warn}>w: nudge</T>);
        out.push(<L key="loop" c={ink.axis} sw={1} dash="3 3" p={[[xs[3] + bw / 2, y1 + 30], [xs[3] + bw / 2, y1 + 44], [xs[0] + bw / 2, y1 + 44], [xs[0] + bw / 2, y1 + 31]]} />);
        out.push(<T key="ll" x={(xs[0] + xs[3]) / 2 + 10} y={y1 + 41} c={ink.muted}>next bin</T>);
        out.push(<L key="down" c={ink.text} sw={1.4} p={[[xs[3] + bw / 2, y1 + 31], [xs[3] + bw / 2, y2 - 2]]} />);
        // readout row from the right: equal gaps so that every arrowhead shows at narrow widths
        const cX = E - 4 - bw, gap = Math.min(40, Math.max(14, (E - 8 - 3 * bw - 22) / 2)), eX = cX - gap - bw, pX = eX - gap - bw;
        out.push(...box(cX, y2, '× C, + b', ink.neutral, 'C'));
        out.push(...box(eX, y2, 'exp', ink.neutral, 'exp'));
        out.push(...box(pX, y2, 'Poisson', ink.neutral, 'po'));
        out.push(<L key="c1" c={ink.text} sw={1.4} p={[[cX, y2 + 12], [eX + bw, y2 + 12]]} />);
        out.push(<L key="c2" c={ink.text} sw={1.4} p={[[eX, y2 + 12], [pX + bw, y2 + 12]]} />);
        out.push(<L key="c3" c={ink.text} sw={1.4} p={[[pX, y2 + 12], [Math.max(4, pX - 22), y2 + 12]]} />);
        out.push(<T key="rl" x={E - 4} y={y2 + 40} a="end" c={ink.muted}>rates per bin</T>);
        out.push(<T key="kl" x={4} y={y2 + 62} a="start" c={ink.neutral}>counts K of 40 boards: observed</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D5. the free chair's phase plane */

export function PhaseFigure() {
  return <Figure id="pd-phase">
    <Canvas label={`Phase plane of the free chair: tilt across, speed up. Grey arrows show where each state goes in 0.5 s. Two amber paths after a small and a large push spiral inward slowly. The wedge marks one bin: the state turns by ${fixed(FREE_TURN, 3)} rad and shrinks to ${fixed(FREE_SHRINK, 4)} of its size.`} height={254} max={300}>
      {E => {
        const out = [], cx = E / 2, cy = 128, rr = Math.min(96, E / 2 - 16);
        out.push(<L key="ax1" plain c={ink.axis} sw={1} p={[[cx - rr - 6, cy], [cx + rr + 6, cy]]} />);
        out.push(<L key="ax2" plain c={ink.axis} sw={1} p={[[cx, cy - rr - 6], [cx, cy + rr + 6]]} />);
        out.push(<T key="t1" x={cx + rr + 8} y={cy + 16} a="end" c={ink.muted}>tilt</T>);
        out.push(<T key="t2" x={cx + 6} y={cy - rr - 2} a="start" c={ink.muted}>speed</T>);
        for (let i = -2; i <= 2; i += 1) for (let j = -2; j <= 2; j += 1) {
          if (!i && !j) continue;
          let p = [i * 0.3, j * 0.3]; const a = p;
          for (let k = 0; k < 10; k += 1) p = turnStep(p, FREE_SHRINK, FREE_TURN);
          out.push(<L key={`v${i}${j}`} c={ink.axis} sw={1} head={3} p={[[cx + rr * a[0], cy - rr * a[1]], [cx + rr * p[0], cy - rr * p[1]]]} />);
        }
        [0.45, 0.9].forEach((amp, n) => {
          let p = [0, amp]; const pts = [];
          for (let t = 0; t < 120; t += 1) { pts.push([cx + rr * p[0], cy - rr * p[1]]); p = turnStep(p, FREE_SHRINK, FREE_TURN); }
          out.push(<L key={`tr${n}`} c={ink.free} sw={1.8} p={pts} />);
        });
        const a0 = [0, 0.9], a1 = turnStep(a0, FREE_SHRINK, FREE_TURN);
        out.push(<L key="w0" plain c={ink.text} sw={1.2} p={[[cx, cy], [cx + rr * a0[0], cy - rr * a0[1]]]} />);
        out.push(<L key="w1" plain c={ink.text} sw={1.2} p={[[cx, cy], [cx + rr * a1[0], cy - rr * a1[1]]]} />);
        out.push(<T key="wl" x={cx - 8} y={cy - rr * 0.9 - 8} a="end" c={ink.text}>one bin</T>);
        out.push(<T key="h" x={4} y={E >= 280 ? 11 : 11} a="start" c={ink.free}>half-life 10.4 s, period 3.0 s</T>);
        out.push(<T key="h2" x={4} y={246} a="start" c={ink.muted}>grey: where each state is 0.5 s later</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D6. two scores on the data block */

export function ScoresFigure() {
  return <Figure id="pd-scores">
    <Canvas label="Two grids of one test trial: time across (120 bins), floorboards down (40). Co-smoothing hides 10 boards for the whole trial and asks for them from the other 30 at all times. Forecasting hides every board after 2.0 s and asks for the next 1 s from the past only." height={232} max={330}>
      {E => {
        const out = [], left = 52, right = E - 6, rows = 10, rh = 7;
        const grid = (y, title, hide) => {
          out.push(<T key={title} x={4} y={y - 8} a="start" c={ink.text}>{title}</T>);
          for (let i = 0; i < rows; i += 1) {
            for (let j = 0; j < 24; j += 1) {
              const hidden = hide(i, j), x = left + j * (right - left) / 24;
              out.push(<R key={`${title}${i}-${j}`} x={x} y={y + i * rh} w={(right - left) / 24} h={rh} c={ink.axis} fill={hidden ? ink.warn : ink.neutral} o={hidden ? 0.55 : 0.15} r={0} sw={0.4} />);
            }
          }
          out.push(<T key={title + 'b'} x={left - 4} y={y + 12} a="end" c={ink.muted}>boards</T>);
          out.push(<T key={title + 't'} x={right} y={y + rows * rh + 12} a="end" c={ink.muted}>time →</T>);
        };
        grid(22, 'co-smoothing: hidden boards, all times', (i) => i % 4 === 1);
        grid(132, 'forecasting: every board after the cut', (i, j) => j >= 8 && j < 12);
        const cut = left + 8 * (right - left) / 24;
        out.push(<L key="cut" plain c={ink.text} sw={1.4} dash="3 2" p={[[cut, 126], [cut, 132 + rows * rh + 4]]} />);
        out.push(<T key="cl" x={cut - 3} y={132 + rows * rh + 26} a="end" c={ink.text}>cut 2.0 s</T>);
        out.push(<T key="fl" x={cut + 3} y={132 + rows * rh + 26} a="start" c={ink.warn}>next 1 s</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D7. free vs walked */

function ChairSketch({ x, y, hand, c }) {
  const out = [];
  out.push(<L key="r" plain c={c} sw={2} p={[[x - 30, y + 2], [x - 10, y + 6], [x + 10, y + 6], [x + 30, y + 2]]} />);
  out.push(<L key="s" plain c={c} sw={2} p={[[x - 22, y - 26], [x + 20, y - 28]]} />);
  out.push(<L key="l1" plain c={c} sw={1.8} p={[[x - 22, y - 26], [x - 20, y + 5]]} />);
  out.push(<L key="l2" plain c={c} sw={1.8} p={[[x + 20, y - 28], [x + 18, y + 5]]} />);
  out.push(<L key="b" plain c={c} sw={2} p={[[x - 22, y - 26], [x - 34, y - 70]]} />);
  if (hand) {
    out.push(<C key="h" x={x - 44} y={y - 64} r={5} c={ink.input} fill={ink.fill} />);
    out.push(<L key="arm" plain c={ink.input} sw={2.2} p={[[x - 48, y - 62], [x - 74, y - 50]]} />);
  }
  return out;
}

export function FreeWalkedFigure({ path }) {
  return <Figure id="pd-free-walked">
    <Canvas label="Left: the free chair after one push, coasting with no hand. Right: a chair whose runners stick, walked by a carer's hand on its back. Below: their average paths in the plane of the averages, drawn on top of each other: identical by construction." height={250} max={330}>
      {E => {
        const out = [], half = E / 2;
        out.push(<T key="fh" x={half / 2} y={12} c={ink.free}>free: pushed once</T>);
        out.push(<T key="wh" x={half + half / 2} y={12} c={ink.input}>walked by a hand</T>);
        out.push(<ChairSketch key="f" x={half / 2 + 10} y={104} c={ink.free} />);
        out.push(<ChairSketch key="w" x={half + half / 2 + 14} y={104} hand c={ink.input} />);
        const cx = E / 2, cy = 182, rr = 48;
        const mx = Math.max(...path.flat().map(Math.abs), 1e-9);
        out.push(<T key="ph" x={4} y={134} a="start" c={ink.muted}>average paths, plane of the averages</T>);
        out.push(<L key="pf" plain c={ink.free} sw={3.6} p={path.map(([a, b]) => [cx + rr * a / mx, cy - rr * b / mx])} />);
        out.push(<L key="pw" plain c={ink.input} sw={1.4} dash="4 3" p={path.map(([a, b]) => [cx + rr * a / mx, cy - rr * b / mx])} />);
        out.push(<T key="id" x={E - 4} y={244} a="end" c={ink.text}>identical by construction</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'free chair (wide amber)', line: true, c: ink.free }, { name: 'walked chair (dashed blue)', line: true, c: ink.input, dash: '4 3' }]} />
  </Figure>;
}

/* --------------------------------------------- D8. residuals */

export function ResidualFigure() {
  return <Figure id="pd-residual">
    <Canvas label="Illustration with a fixed seeded stream. Two panels, each with the average path and three single trials around it. At one bin the residual, from the average to a single trial, is drawn as an arrow; one bin later it is drawn again. In the free chair the residual keeps its size and turns with the chair. In the walked chair it shrinks back towards the average." height={E => (E >= 300 ? 150 : 324)} max={330}>
      {E => {
        const out = [], wide = E >= 300, w = wide ? E / 2 : E;
        [['free', FREE_SHRINK, FREE_TURN, ink.free], ['walked', WALK_SHRINK, 0, ink.input]].forEach(([name, shrink, turn, c], k) => {
          const x0 = wide ? k * w : 0, y0 = wide ? 0 : k * 162, cx = x0 + w / 2, cy = y0 + 80, rr = Math.min(52, w / 2 - 20);
          out.push(<T key={`h${k}`} x={x0 + 4} y={y0 + 12} a="start" c={c}>{name}</T>);
          let p = [0, 0.9]; const avg = [];
          for (let t = 0; t < 34; t += 1) { avg.push(p); p = turnStep(p, 0.996, 0.105 * 1.8); }
          out.push(<L key={`a${k}`} plain c={ink.neutral} sw={2.2} p={avg.map(([a, b]) => [cx + rr * a, cy - rr * b])} />);
          const r = stream(21 + k);
          for (let s = 0; s < 3; s += 1) {
            let d = [0, 0]; const pts = [];
            for (let t = 0; t < 34; t += 1) { d = turnStep(d, shrink ** 1.8, turn * 1.8); d = [d[0] + 0.05 * r.n(), d[1] + 0.05 * r.n()]; pts.push([avg[t][0] + d[0], avg[t][1] + d[1]]); }
            out.push(<L key={`s${k}${s}`} plain c={ink.muted} sw={0.9} p={pts.map(([a, b]) => [cx + rr * a, cy - rr * b])} />);
          }
          const t1 = 12, d1 = [0.22, 0.1], d2 = turnStep(d1, name === 'free' ? FREE_SHRINK ** 6 : WALK_SHRINK ** 6, turn * 6);
          const A1 = avg[t1], A2 = avg[t1 + 3];
          out.push(<L key={`r1${k}`} c={c} sw={1.8} head={4} p={[[cx + rr * A1[0], cy - rr * A1[1]], [cx + rr * (A1[0] + d1[0]), cy - rr * (A1[1] + d1[1])]]} />);
          out.push(<L key={`r2${k}`} c={c} sw={1.8} head={4} p={[[cx + rr * A2[0], cy - rr * A2[1]], [cx + rr * (A2[0] + d2[0]), cy - rr * (A2[1] + d2[1])]]} />);
          out.push(<T key={`n${k}`} x={x0 + w - 4} y={y0 + (wide ? 146 : 156)} a="end" c={ink.muted}>{name === 'free' ? 'residual turns, keeps size' : 'residual shrinks back'}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'average path', line: true, c: ink.neutral }, { name: 'single trials', line: true, c: ink.muted }, { name: 'residual, free chair', line: true, c: ink.free }, { name: 'residual, walked chair', line: true, c: ink.input }]} />
  </Figure>;
}

/* --------------------------------------------- D9. the flattened slope, the instrument, the weak instrument */

function scatterData(seed, a, sx, se, n) {
  const r = stream(seed), out = [];
  let x = r.n() * sx;
  const xs = [x];
  for (let t = 0; t < n + 2; t += 1) { x = a * x + Math.sqrt(1 - a * a) * sx * r.n(); xs.push(x); }
  const ys = xs.map(v => v + se * r.n());
  for (let t = 1; t < xs.length - 1; t += 1) out.push({ next: ys[t + 1], now: ys[t], before: ys[t - 1] });
  return out;
}

export function InstrumentFigure() {
  const strong = scatterData(5, 0.9, 1, 0.8, 70), weak = scatterData(23, 0.9, 0.18, 0.8, 70);
  const slope = (pts, key) => pts.reduce((s, p) => s + p.next * p[key], 0) / pts.reduce((s, p) => s + p.now * p[key], 0);
  const ls = pts => pts.reduce((s, p) => s + p.next * p.now, 0) / pts.reduce((s, p) => s + p.now * p.now, 0);
  const panels = [
    { title: 'plain: next on now', pts: strong, xk: 'now', fit: ls(strong), c: ink.warn },
    { title: 'instrument, lag 2', pts: strong, xk: 'before', fit: slope(strong, 'before'), c: ink.free },
    { title: 'weak instrument', pts: weak, xk: 'before', fit: slope(weak, 'before'), c: ink.warn, weak: true },
  ];
  // the weak case: slopes refitted on halves of the points swing widely
  const halves = [weak.slice(0, 35), weak.slice(35), weak.filter((_, i) => i % 2), weak.filter((_, i) => !(i % 2))].map(p => slope(p, 'before'));
  return <Figure id="pd-instrument">
    <Canvas label={`Illustration with a fixed seeded stream, true step 0.9 in all three panels. Plain regression of the next noisy residual on the present one gives a slope of ${fixed(panels[0].fit, 2)}: counting noise on the horizontal axis flattens it. Against the residual two bins back, whose noise is independent, the slope is ${fixed(panels[1].fit, 2)}. When the residual itself is small next to the noise, the instrument's slope swings: ${halves.map(v => fixed(v, 2)).join(', ')} on four different halves of the same points (first and second, odd and even).`} height={E => (E >= 320 ? 132 : 390)} max={360}>
      {E => {
        const out = [], wide = E >= 320, w = wide ? E / 3 : E, ph = wide ? 132 : 130;
        panels.forEach((P, k) => {
          const x0 = wide ? k * w : 0, y0 = wide ? 0 : k * ph, cx = x0 + w / 2, cy = y0 + 68, rr = Math.min(44, w / 2 - 12);
          out.push(<Tc key={`t${k}`} x={x0 + 4} y={y0 + 12} a="start" c={P.c} lo={x0 + 2} hi={x0 + w - 2}>{P.title}</Tc>);
          out.push(<L key={`x${k}`} plain c={ink.axis} sw={1} p={[[cx - rr, cy], [cx + rr, cy]]} />);
          out.push(<L key={`y${k}`} plain c={ink.axis} sw={1} p={[[cx, cy - rr], [cx, cy + rr]]} />);
          const s = P.weak ? 1 / 1.2 : 1 / 3.2;
          P.pts.forEach((p, i) => {
            const px = cx + rr * Math.max(-1, Math.min(1, p[P.xk] * s)), py = cy - rr * Math.max(-1, Math.min(1, p.next * s));
            out.push(<C key={`p${k}-${i}`} x={px} y={py} r={1.2} c={ink.neutral} fill={ink.neutral} sw={0.5} />);
          });
          const line = (m, c, dash, key) => out.push(<L key={key} plain c={c} sw={1.8} dash={dash} p={[[cx - rr, cy + rr * m], [cx + rr, cy - rr * m]]} />);
          line(0.9, ink.text, '3 3', `tr${k}`);
          if (P.weak) halves.forEach((m, j) => line(Math.max(-1, Math.min(1, m)), ink.warn, undefined, `h${j}`));
          else line(P.fit, P.c, undefined, `f${k}`);
          out.push(<T key={`s${k}`} x={x0 + w - 4} y={y0 + ph - 6} a="end" c={ink.muted}>{P.weak ? 'slopes swing' : `slope ${fixed(P.fit, 2)}`}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'true step 0.9', line: true, c: ink.text, dash: '3 3' }, { name: 'fitted slope: instrument', line: true, c: ink.free }, { name: 'fitted slope: plain, weak', line: true, c: ink.warn }]} />
  </Figure>;
}

/* --------------------------------------------- D10. the kick test */

export function KickFigure({ free, walked }) {
  const n = free.length, top = Math.max(...free, ...walked) * 1.08;
  return <Figure id="pd-kick">
    <Canvas label="Timeline: the push at 0.5 s, the kick at 3.0 s in every other trial of each push condition. Below, the size of the difference between kicked and unkicked averages, from 0.1 s before the kick to 2 s after, median over runs: in the free chair it stays; in the walked chair it falls to the noise within about half a second." height={208} max={330}>
      {E => {
        const out = [], left = 34, right = E - 8;
        out.push(<L key="tl" plain c={ink.axis} sw={1.2} p={[[left, 24], [right, 24]]} />);
        [[0.5, 'push 0.5 s', ink.input], [3.0, 'kick 3.0 s', ink.input]].forEach(([t, lab, c], i) => {
          const x = left + (right - left) * t / 6;
          out.push(<L key={`m${i}`} c={c} sw={1.6} p={[[x, 8], [x, 22]]} />);
          out.push(<Tc key={`ml${i}`} x={x + 4} y={40} a="start" c={c} lo={2} hi={E - 2}>{lab}</Tc>);
        });
        out.push(<T key="te" x={right} y={14} a="end" c={ink.muted}>6 s trial</T>);
        const bottom = 186, tp = 62, px = i => left + (right - left) * i / (n - 1), py = v => bottom - (bottom - tp) * v / top;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, tp], [left, bottom], [right, bottom]]} />);
        out.push(<L key="f" plain c={ink.free} sw={2} p={free.map((v, i) => [px(i), py(v)])} />);
        out.push(<L key="w" plain c={ink.input} sw={2} dash="5 3" p={walked.map((v, i) => [px(i), py(v)])} />);
        const k0 = px(2);
        out.push(<L key="k" plain c={ink.text} sw={1} dash="2 2" p={[[k0, tp], [k0, bottom]]} />);
        out.push(<T key="yl" x={left + 4} y={tp - 4} a="start" c={ink.muted}>size of the kick's effect</T>);
        out.push(<T key="x0" x={k0} y={bottom + 14} c={ink.axis}>kick</T>);
        out.push(<T key="x1" x={right} y={bottom + 14} a="end" c={ink.axis}>+2 s</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'free chair', line: true, c: ink.free }, { name: 'walked chair', line: true, c: ink.input, dash: '5 3' }]} />
  </Figure>;
}

/* --------------------------------------------- D11. deep rocking and the sitter's rule */

export function FeetFigure() {
  return <Figure id="pd-feet">
    <Canvas label="Amplitude of the rocking from 0 to 1.4 tilt units. Below 0.6 the sitter's feet start pushing; above 1.1 they stop. Between 0.6 and 1.1 both are possible: rising with the feet pushing, falling without. So the same state can belong to either regime, and the switch depends on where the rocking has been." height={166} max={330}>
      {E => {
        const out = [], left = 14, right = E - 18, px = a => left + (right - left) * a / 1.4;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, 128], [right, 128]]} />);
        [0, 0.6, 1.1, 1.4].forEach(a => out.push(<T key={`t${a}`} x={px(a)} y={144} c={ink.axis}>{String(a)}</T>));
        out.push(<T key="xl" x={E - 4} y={158} a="end" c={ink.muted}>amplitude</T>);
        out.push(<R key="band" x={px(0.6)} y={52} w={px(1.1) - px(0.6)} h={50} c={ink.axis} fill={ink.neutral} o={0.08} dash="3 3" sw={1} />);
        out.push(<L key="up" c={ink.input} sw={2} p={[[px(0.15), 62], [px(1.1), 62]]} />);
        out.push(<T key="ul" x={px(0.15)} y={44} a="start" c={ink.input}>feet push: rocking grows</T>);
        out.push(<L key="dn" c={ink.free} sw={2} p={[[px(1.3), 92], [px(0.6), 92]]} />);
        out.push(<T key="dl" x={px(1.3)} y={118} a="end" c={ink.free}>coasting: rocking fades</T>);
        out.push(<T key="h" x={4} y={14} a="start" c={ink.muted}>the sitter's rule</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D12. three model families */

export function FamiliesFigure() {
  return <Figure id="pd-families">
    <Canvas label="Three model families for the step from one latent state to the next. One linear model: one matrix A for every state. Switching model: two matrices and a switch that tends to stay where it is. Flow network: two inputs, a layer of tanh units, two outputs added to the present state." height={E => (E >= 320 ? 140 : 340)} max={360}>
      {E => {
        const out = [], wide = E >= 320, w = wide ? E / 3 : E, ph = 110;
        const at = k => ({ x0: wide ? k * w : 0, y0: wide ? 0 : k * ph });
        let { x0, y0 } = at(0);
        out.push(<T key="h0" x={x0 + 4} y={y0 + 12} a="start" c={ink.neutral}>one linear model</T>);
        out.push(<R key="A" x={x0 + w / 2 - 24} y={y0 + 40} w={48} h={26} c={ink.neutral} fill={ink.fill} />);
        out.push(<T key="At" x={x0 + w / 2} y={y0 + 57} c={ink.neutral}>A</T>);
        out.push(<L key="a0" c={ink.text} sw={1.3} p={[[x0 + 8, y0 + 53], [x0 + w / 2 - 25, y0 + 53]]} />);
        out.push(<L key="a1" c={ink.text} sw={1.3} p={[[x0 + w / 2 + 24, y0 + 53], [x0 + w - 8, y0 + 53]]} />);
        ({ x0, y0 } = at(1));
        out.push(<T key="h1" x={x0 + 4} y={y0 + 12} a="start" c={ink.neutral}>switching model</T>);
        [[32, 'A₁'], [70, 'A₂']].forEach(([dy, lab], i) => {
          out.push(<R key={`S${i}`} x={x0 + w / 2 - 20} y={y0 + dy - 4} w={40} h={22} c={ink.neutral} fill={ink.fill} />);
          out.push(<T key={`St${i}`} x={x0 + w / 2} y={y0 + dy + 11} c={ink.neutral}>{lab}</T>);
        });
        out.push(<L key="sin" plain c={ink.text} sw={1.3} p={[[x0 + 4, y0 + 53], [x0 + 14, y0 + 53]]} />);
        out.push(<L key="sw" c={ink.warn} sw={1.4} p={[[x0 + 14, y0 + 53], [x0 + w / 2 - 22, y0 + 37]]} />);
        out.push(<L key="sw2" plain c={ink.axis} sw={1} dash="3 3" p={[[x0 + 14, y0 + 53], [x0 + w / 2 - 22, y0 + 74]]} />);
        out.push(<L key="so1" plain c={ink.text} sw={1.3} p={[[x0 + w / 2 + 20, y0 + 39], [x0 + w - 18, y0 + 56]]} />);
        out.push(<L key="so2" plain c={ink.text} sw={1.3} p={[[x0 + w / 2 + 20, y0 + 77], [x0 + w - 18, y0 + 56]]} />);
        out.push(<L key="so" c={ink.text} sw={1.3} p={[[x0 + w - 18, y0 + 56], [x0 + w - 6, y0 + 56]]} />);
        out.push(<T key="swl" x={x0 + 4} y={y0 + 100} a="start" c={ink.warn}>switch, sticky</T>);
        ({ x0, y0 } = at(2));
        out.push(<T key="h2" x={x0 + 4} y={y0 + 12} a="start" c={ink.neutral}>flow network</T>);
        const inX = x0 + 20, hidX = x0 + w / 2, outX = x0 + w - 20, ins = [44, 72], hid = [30, 46, 62, 78, 94], outs = [44, 72];
        ins.forEach(a => hid.forEach(b => out.push(<L key={`e${a}${b}`} plain c={ink.axis} sw={0.7} p={[[inX, y0 + a], [hidX, y0 + b]]} />)));
        hid.forEach(a => outs.forEach(b => out.push(<L key={`f${a}${b}`} plain c={ink.axis} sw={0.7} p={[[hidX, y0 + a], [outX, y0 + b]]} />)));
        ins.forEach((a, i) => out.push(<C key={`i${i}`} x={inX} y={y0 + a} r={4} c={ink.neutral} />));
        hid.forEach((a, i) => out.push(<C key={`hh${i}`} x={hidX} y={y0 + a} r={4} c={ink.free} />));
        outs.forEach((a, i) => out.push(<C key={`o${i}`} x={outX} y={y0 + a} r={4} c={ink.neutral} />));
        out.push(<T key="tn" x={hidX} y={y0 + 108} c={ink.free}>tanh units</T>);
        out.push(<T key="sk" x={x0 + w - 4} y={y0 + 24} a="end" c={ink.muted}>+ state</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D13. a fixed point of the fitted flow */

export function FixedPointFigure({ weights, points, scale }) {
  const sp = (x, y) => { const f = flowStep(weights, [x, y]); return Math.hypot(f[0] - x, f[1] - y); };
  return <Figure id="pd-fixed">
    <Canvas label={`The step map of one fitted flow network drawn as arrows over the latent plane (each arrow: the step from that state, enlarged 6 times). Descent of the speed objective from four starts reaches the fixed point${points.length === 1 ? '' : 's'} marked with a ring.`} height={264} max={300}>
      {E => {
        const out = [], cx = E / 2, cy = 120, rr = Math.min(104, E / 2 - 10), s = rr / scale;
        out.push(<L key="ax1" plain c={ink.axis} sw={1} p={[[cx - rr, cy], [cx + rr, cy]]} />);
        out.push(<L key="ax2" plain c={ink.axis} sw={1} p={[[cx, cy - rr], [cx, cy + rr]]} />);
        for (let i = -4; i <= 4; i += 1) for (let j = -4; j <= 4; j += 1) {
          const x = i * scale / 4.5, y = j * scale / 4.5, f = flowStep(weights, [x, y]);
          const ex = x + 6 * (f[0] - x), ey = y + 6 * (f[1] - y);
          out.push(<L key={`v${i}${j}`} c={ink.axis} sw={1} head={2.8} p={[[cx + s * x, cy - s * y], [cx + s * ex, cy - s * ey]]} />);
        }
        [[0.7, 0.7], [-0.7, 0.6], [0.6, -0.7], [-0.6, -0.6]].forEach(([a, b], k) => {
          let p = [a * scale * 0.5, b * scale * 0.5]; const pts = [p];
          for (let it = 0; it < 120; it += 1) {
            const e = 1e-4, g = [(sp(p[0] + e, p[1]) - sp(p[0] - e, p[1])) / (2 * e), (sp(p[0], p[1] + e) - sp(p[0], p[1] - e)) / (2 * e)];
            const gn = Math.hypot(g[0], g[1]) || 1;
            p = [p[0] - 0.02 * scale * g[0] / gn, p[1] - 0.02 * scale * g[1] / gn]; pts.push(p);
            if (sp(p[0], p[1]) < 1e-4) break;
          }
          out.push(<L key={`d${k}`} plain c={ink.free} sw={1.4} dash="3 2" p={pts.map(([x, y]) => [cx + s * x, cy - s * y])} />);
        });
        points.forEach((p, k) => out.push(<C key={`fp${k}`} x={cx + s * p[0]} y={cy - s * p[1]} r={5} c={ink.text} fill="none" sw={2} />));
        out.push(<T key="l" x={4} y={258} a="start" c={ink.muted}>dashed: descent of the speed objective</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'fixed point', shape: 'circle', c: ink.text, hollow: true }, { name: 'descent of the speed objective', line: true, c: ink.free, dash: '3 2' }, { name: 'step from each state, ×6', line: true, c: ink.axis }]} />
  </Figure>;
}

/* --------------------------------------------- D14. what survives a change of coordinates */

export function CoordinatesFigure() {
  return <Figure id="pd-coords">
    <Canvas label="The same spiralling path drawn in two coordinate systems: first in the starting axes, then after a stretch and a rotation. The shapes differ; the shrink and turn per bin, written under each, are the same. Whether a hand or the chair moved it can be read from neither." height={E => (E >= 300 ? 156 : 300)} max={330}>
      {E => {
        const out = [], wide = E >= 300, w = wide ? E / 2 : E;
        const M = [[1.3, 0.6], [-0.2, 0.7]];
        [[1, 0, 0, 1], [M[0][0], M[0][1], M[1][0], M[1][1]]].forEach((m, k) => {
          const x0 = wide ? k * w : 0, y0 = wide ? 0 : k * 150, cx = x0 + w / 2, cy = y0 + 74, rr = Math.min(48, w / 2 - 16);
          out.push(<T key={`h${k}`} x={x0 + 4} y={y0 + 12} a="start" c={ink.neutral}>{k ? 'stretched and rotated' : 'one choice of axes'}</T>);
          let p = [0, 0.9]; const pts = [];
          for (let t = 0; t < 80; t += 1) { pts.push([m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]]); p = turnStep(p, 0.992, 0.2); }
          out.push(<L key={`a${k}`} plain c={ink.axis} sw={1} p={[[cx - rr, cy], [cx + rr, cy]]} />);
          out.push(<L key={`b${k}`} plain c={ink.axis} sw={1} p={[[cx, cy - rr], [cx, cy + rr]]} />);
          out.push(<L key={`p${k}`} c={ink.free} sw={1.6} p={pts.map(([a, b]) => [cx + rr * a / 1.4, cy - rr * b / 1.4])} />);
          out.push(<T key={`e${k}`} x={x0 + w - 4} y={y0 + 132} a="end" c={ink.text}>shrink .992,</T>);
          out.push(<T key={`f${k}`} x={x0 + w - 4} y={y0 + 146} a="end" c={ink.text}>turn .2 per bin</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* --------------------------------------------- D15. the pipeline */

export function PipelineFigure() {
  const steps = [['counts K', ink.neutral], ['√(K + 3/8)', ink.neutral], ['latent estimate', ink.free], ['step model', ink.free], ['forecast or co-smoothing', ink.text]];
  const side = [['trial average per push', ink.input], ['residuals', ink.warn], ['residual state-space model', ink.free], ['average + residual forecast', ink.text]];
  return <Figure id="pd-pipeline">
    <Canvas label="Two chains of boxes. Main: counts, square root, latent estimate (factors or Kalman filter), step model, forecast or co-smoothing score. Second branch from the square-rooted counts: the trial average per push condition, the residuals, a state-space model of the residuals, and the forecast as average plus residual forecast. Everything is fitted on training trials and run on test trials." height={E => (E >= 320 ? 250 : 400)} max={360}>
      {E => {
        const out = [], bh = 22;
        if (E >= 320) {
          const bw = (E - 24) / 2;
          out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>fitted on training trials, run on test trials</T>);
          steps.forEach(([lab, c], i) => {
            const y = 22 + i * 44;
            out.push(<R key={`m${i}`} x={4} y={y} w={bw} h={bh} c={c} fill={ink.fill} />);
            out.push(<Tc key={`mt${i}`} x={4 + bw / 2} y={y + 15} c={c} lo={6} hi={bw + 2}>{lab}</Tc>);
            if (i) out.push(<L key={`ma${i}`} c={ink.text} sw={1.3} p={[[4 + bw / 2, y - 21], [4 + bw / 2, y]]} />);
          });
          side.forEach(([lab, c], i) => {
            const y = 66 + i * 44, x = E - bw - 4;
            out.push(<R key={`s${i}`} x={x} y={y} w={bw} h={bh} c={c} fill={ink.fill} />);
            out.push(<Tc key={`st${i}`} x={x + bw / 2} y={y + 15} c={c} lo={x + 2} hi={E - 2}>{lab}</Tc>);
            if (i) out.push(<L key={`sa${i}`} c={ink.text} sw={1.3} p={[[x + bw / 2, y - 21], [x + bw / 2, y]]} />);
          });
          out.push(<L key="br" c={ink.text} sw={1.3} p={[[4 + bw, 77], [E - bw - 4, 77]]} />);
          return out;
        }
        // narrow: one column, the second branch below the main chain
        const bw = E - 30, x = 26;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>fitted on training trials,</T>);
        out.push(<T key="h2" x={4} y={25} a="start" c={ink.muted}>run on test trials</T>);
        steps.forEach(([lab, c], i) => {
          const y = 36 + i * 38;
          out.push(<R key={`m${i}`} x={x} y={y} w={bw} h={bh} c={c} fill={ink.fill} />);
          out.push(<Tc key={`mt${i}`} x={x + bw / 2} y={y + 15} c={c} lo={x + 2} hi={x + bw - 2}>{lab}</Tc>);
          if (i) out.push(<L key={`ma${i}`} c={ink.text} sw={1.3} p={[[x + bw / 2, y - 16], [x + bw / 2, y]]} />);
        });
        out.push(<T key="bh" x={x} y={244} a="start" c={ink.muted}>second branch:</T>);
        side.forEach(([lab, c], i) => {
          const y = 254 + i * 38;
          out.push(<R key={`s${i}`} x={x} y={y} w={bw} h={bh} c={c} fill={ink.fill} />);
          out.push(<Tc key={`st${i}`} x={x + bw / 2} y={y + 15} c={c} lo={x + 2} hi={x + bw - 2}>{lab}</Tc>);
          if (i) out.push(<L key={`sa${i}`} c={ink.text} sw={1.3} p={[[x + bw / 2, y - 16], [x + bw / 2, y]]} />);
        });
        // from the square-rooted counts down the left margin into the branch
        out.push(<L key="br" c={ink.text} sw={1.3} p={[[x, 85], [10, 85], [10, 265], [x, 265]]} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}
