import { Canvas, C, Figure, ink, Key, L, R, Sub, T } from './HebbShared.jsx';

/* Schematic drawings of the lesson Hebbian Learning & Synaptic Plasticity: the things themselves
 * (the choir, a cell and its synapses, one update, the loop, the brakes, a spike pair and its
 * window, the traces, the wiring of the spiking singer, timelines), each labelled.  Numbers printed
 * here are either geometry stated in the caption or worked out in the drawing from the values
 * written on it. */

const fx = (v, d = 2) => v.toFixed(d).replace('-', '−');

/* ---------------------------------------------------------------- F1: the choir */

export function ChoirFigure() {
  return <Figure id="choir">
    <Canvas label="The choir seen from above. The voices stand in a column: four altos joined by a bracket, labelled sing together; four tenors joined by a dashed bracket, labelled a little together; a soloist, on her own; three organ pipes, loud and steady. Lines run from every voice to the new singer on the right; their thickness is how much the singer leans on each voice. The director stands above the singer." height={250} max={300}>
      {E => {
        const out = [], sx = E - 26, sy = 128, x0 = Math.min(150, E - 100);
        const rows = [
          { name: 'altos', note: 'sing together', c: ink.alto, ys: [30, 46, 62, 78], w: 3 },
          { name: 'tenors', note: 'a little together', c: ink.tenor, ys: [104, 120, 136, 152], w: 1.6 },
          { name: 'soloist', note: 'on her own', c: ink.solo, ys: [180], w: 1 },
          { name: 'organ drone', note: 'loud, steady', c: ink.drone, ys: [206, 220, 234], w: 1.2 },
        ];
        rows.forEach((r, k) => {
          r.ys.forEach((y, i) => {
            out.push(<L key={`a${k}${i}`} plain c={r.c} sw={r.w} p={[[x0 + 7, y], [sx - 14, sy + (y - sy) * 0.12]]} />);
            out.push(<C key={`v${k}${i}`} x={x0} y={y} r={6} c={r.c} fill={k === 3 ? r.c : ink.fill} sw={1.8} />);
          });
          const mid = (r.ys[0] + r.ys[r.ys.length - 1]) / 2;
          out.push(<T key={`n${k}`} x={x0 - 20} y={mid - 2} a="end" c={r.c}>{r.name}</T>);
          out.push(<T key={`d${k}`} x={x0 - 20} y={mid + 12} a="end" c={ink.muted}>{r.note}</T>);
        });
        out.push(<L key="ba" plain c={ink.alto} sw={1.4} p={[[x0 - 10, 26], [x0 - 14, 26], [x0 - 14, 82], [x0 - 10, 82]]} />);
        out.push(<L key="bt" plain c={ink.tenor} sw={1.2} dash="3 3" p={[[x0 - 10, 100], [x0 - 14, 100], [x0 - 14, 156], [x0 - 10, 156]]} />);
        out.push(<C key="sing" x={sx} y={sy} r={13} c={ink.neutral} fill="none" sw={2} />);
        out.push(<T key="sl" x={sx} y={sy + 4} c={ink.text}>y</T>);
        out.push(<T key="sn" x={sx} y={sy + 30} c={ink.text}>new</T>);
        out.push(<T key="sn2" x={sx} y={sy + 42} c={ink.text}>singer</T>);
        out.push(<R key="dir" x={sx - 7} y={50} w={14} h={18} c={ink.muted} fill={ink.fill} r={3} />);
        out.push(<T key="dl" x={E - 4} y={40} a="end" c={ink.muted}>director</T>);
        out.push(<L key="nod" c={ink.muted} sw={1.2} dash="2 3" p={[[sx, 70], [sx, sy - 16]]} />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'line thickness = how much the singer leans on that voice (wᵢ)', c: ink.neutral, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F2: one cell and what a synapse sees */

export function SynapseFigure() {
  return <Figure id="synapse">
    <Canvas label="A receiving cell drawn as a circle on the right with its output y leaving to the right. Five input axons arrive from the left, each ending in a synapse with a weight w1 to w5 and carrying a rate x1 to x5. A dashed box surrounds synapse 3 and lists what it can use: its own input rate x3, the cell's output y, and its own weight w3. Outside the box: the other synapses' weights and rates, which synapse 3 cannot see." height={226} max={300}>
      {E => {
        const out = [], cx = E - 54, cy = 96, ys = [36, 66, 96, 126, 156];
        ys.forEach((y, i) => {
          const sel = i === 2, c = sel ? ink.alto : ink.line;
          out.push(<L key={`ax${i}`} plain c={c} sw={sel ? 2 : 1.4} p={[[8, y], [cx - 52, y]]} />);
          out.push(<C key={`s${i}`} x={cx - 48} y={y} r={4} c={c} fill={sel ? ink.alto : ink.fill} />);
          out.push(<L key={`d${i}`} plain c={ink.line} sw={1.2} p={[[cx - 44, y], [cx - 18, cy + (y - cy) * 0.35]]} />);
          out.push(<T key={`x${i}`} x={10} y={y - 5} a="start" c={c}>{`x${'₁₂₃₄₅'[i]}`}</T>);
          out.push(<T key={`w${i}`} x={cx - 60} y={y - 6} a="end" c={c}>{`w${'₁₂₃₄₅'[i]}`}</T>);
        });
        out.push(<C key="cell" x={cx} y={cy} r={18} c={ink.neutral} fill="none" sw={2} />);
        out.push(<L key="out" c={ink.neutral} sw={1.8} p={[[cx + 18, cy], [E - 6, cy]]} />);
        out.push(<T key="y" x={E - 12} y={cy - 8} c={ink.text}>y</T>);
        out.push(<T key="cl" x={cx + 14} y={cy + 36} c={ink.neutral}>receiving</T>);
        out.push(<T key="cl2" x={cx + 14} y={cy + 48} c={ink.neutral}>cell</T>);
        out.push(<R key="box" x={4} y={82} w={cx - 32} h={28} c={ink.alto} dash="4 3" sw={1.2} />);
        out.push(<T key="b1" x={8} y={180} a="start" c={ink.alto}>synapse 3 can use: x₃, y, w₃</T>);
        out.push(<T key="b2" x={8} y={196} a="start" c={ink.muted}>it cannot see w₁, w₂, w₄, w₅</T>);
        out.push(<T key="b3" x={8} y={212} a="start" c={ink.muted}>or the other rates</T>);
        out.push(<T key="sum" x={cx} y={20} c={ink.neutral}>y = Σ wᵢ xᵢ</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F3: one update traced */

export const UPDATE = { x: [3, 2, 0, 1], w: [0.2, 0.1, 0.3, 0.1], eta: 0.05 };

export function UpdateFigure() {
  const { x, w, eta } = UPDATE;
  const y = x.reduce((s, v, i) => s + v * w[i], 0);
  const dw = x.map(v => eta * v * y);
  return <Figure id="update">
    <Canvas label={`One bar with four voices. Notes per bar x = ${x.join(', ')}; weights w = ${w.join(', ')}. The singer sings y = ${fx(y, 1)}. With eta syn = ${eta}, each change is eta syn times x times y: ${dw.map(v => fx(v, 3)).join(', ')}. The voice that sang nothing gets no change; the new weights are ${w.map((v, i) => fx(v + dw[i], 3)).join(', ')}.`} height={216} max={300}>
      {E => {
        const out = [], cols = [8, E * 0.22, E * 0.47, E * 0.8], top = 30, rh = 24;
        const head = ['voice', 'xᵢ × wᵢ', 'Δwᵢ', 'new wᵢ'];
        head.forEach((h, j) => out.push(<T key={`h${j}`} x={cols[j]} y={14} a="start" c={ink.muted}>{h}</T>));
        x.forEach((v, i) => {
          const yy = top + rh * i + 12, c = v === 0 ? ink.muted : ink.text;
          out.push(<T key={`n${i}`} x={cols[0]} y={yy} a="start" c={c}>{`${i + 1}`}</T>);
          out.push(<T key={`p${i}`} x={cols[1]} y={yy} a="start" c={c}>{`${v} × ${w[i]}`}</T>);
          out.push(<T key={`d${i}`} x={cols[2]} y={yy} a="start" c={v === 0 ? ink.muted : ink.up}>{`+${fx(dw[i], 3)}`}</T>);
          out.push(<T key={`m${i}`} x={cols[3]} y={yy} a="start" c={c}>{fx(w[i] + dw[i], 3)}</T>);
        });
        const yb = top + rh * 4 + 6;
        out.push(<L key="sep" plain c={ink.axis} sw={1} p={[[cols[1], yb], [cols[2] - 8, yb]]} />);
        out.push(<T key="ys" x={cols[1]} y={yb + 18} a="start" c={ink.text} b>{`y = ${fx(y, 1)}`}</T>);
        out.push(<T key="ue" x={8} y={yb + 40} a="start" c={ink.muted}>Δwᵢ = <Sub b="η" s="syn" /> xᵢ y, <Sub b="η" s="syn" />{` = ${eta}`}</T>);
        out.push(<T key="z" x={8} y={yb + 62} a="start" c={ink.muted}>voice 3 sang nothing: no change</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F4: the loop */

export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="Left: three steps stacked with arrows down between them, the weights w i, the singer's output y, the change of weight delta w i equals eta syn times x i times y; a return arrow runs from the change back up to the weights. Larger weights make y larger, a larger y makes the change larger, the change makes the weights larger: the loop has no brake. Right: the weight plane of two synapses with a chain of arrows from near the origin, each step longer than the last." height={190} max={300}>
      {E => {
        const out = [], x = 30, steps = [[24, 'wᵢ'], [80, 'y = Σ wᵢxᵢ'], [136, <>Δwᵢ = <Sub b="η" s="syn" /> xᵢ y</>]];
        steps.forEach(([y, n], i) => {
          out.push(<T key={`n${i}`} x={x} y={y + 4} a="start" c={ink.text}>{n}</T>);
          if (i < 2) out.push(<L key={`d${i}`} c={ink.warn} sw={1.6} p={[[x + 8, y + 12], [x + 8, steps[i + 1][0] - 12]]} />);
        });
        out.push(<L key="back" c={ink.warn} sw={1.6} p={[[x - 4, 140], [12, 140], [12, 22], [x - 6, 22]]} />);
        out.push(<T key="m1" x={x + 18} y={56} a="start" c={ink.warn}>larger</T>);
        out.push(<T key="m2" x={x + 18} y={112} a="start" c={ink.warn}>larger</T>);
        out.push(<T key="m3" x={6} y={168} a="start" c={ink.warn}>no brake in the loop</T>);
        const ox = Math.max(E * 0.58, 140), oy = 166;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[ox, 18], [ox, oy], [E - 6, oy]]} />);
        out.push(<T key="w1" x={E - 8} y={oy + 14} a="end" c={ink.muted}>w₁</T>);
        out.push(<T key="w2" x={ox - 4} y={24} a="end" c={ink.muted}>w₂</T>);
        let p = [ox + 4, oy - 3], st = 4;
        for (let i = 0; i < 6; i++) {
          const q = [p[0] + st * 0.8, p[1] - st * 0.95];
          if (q[0] > E - 10 || q[1] < 20) break;
          out.push(<L key={`s${i}`} c={ink.warn} sw={1.6} head={4.5} p={[p, q]} />);
          p = q; st *= 1.9;
        }
        out.push(<T key="lab" x={E - 8} y={oy - 30} a="end" c={ink.warn}>each step</T>);
        out.push(<T key="lab2" x={E - 8} y={oy - 18} a="end" c={ink.warn}>longer</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F6: the brakes in a weight plane */

/** Averaged dynamics of two synapses under a stated covariance; integrated here with small steps. */
const CX = [[1.0, 0.5], [0.5, 0.6]];
function flow(rule, w0, steps = 400, h = 0.02, gamma = 1.2) {
  let [a, b] = w0; const pts = [[a, b]];
  for (let k = 0; k < steps; k++) {
    const ca = CX[0][0] * a + CX[0][1] * b, cb = CX[1][0] * a + CX[1][1] * b;
    let da = ca, db = cb;
    if (rule === 'leak') { da -= gamma * a; db -= gamma * b; }
    if (rule === 'oja') { const q = a * ca + b * cb; da -= q * a; db -= q * b; }
    if (rule === 'subtr') { const m = (da + db) / 2; da -= m; db -= m; }
    a += h * da; b += h * db;
    if (rule === 'clip' || rule === 'subtr') { a = Math.min(1, Math.max(0, a)); b = Math.min(1, Math.max(0, b)); }
    if (rule === 'subtr') { const s = a + b; if (Math.abs(s - 1) > 1e-9 && a > 0 && b > 0) { a += (1 - s) / 2; b += (1 - s) / 2; } }
    pts.push([a, b]);
    if (Math.abs(a) > 1.6 || Math.abs(b) > 1.6) break;
  }
  return pts;
}

export function BrakesFigure() {
  const panels = [
    ['clip', 'hard bounds', ink.warn],
    ['leak', 'a fixed leak', ink.solo],
    ['oja', 'dividing (Oja)', ink.alto],
    ['subtr', 'subtracting', ink.tenor],
  ];
  return <Figure id="brakes">
    <Canvas label="Four small weight planes of two synapses, w1 across and w2 up, each with paths that follow the averaged rule from three starts. Hard bounds: all paths run to the corner where both weights are at their upper bound. A fixed leak: with the leak above the top eigenvalue the solid paths shrink to the origin; with it just below, the dashed paths run away. Dividing: the paths move out to the unit circle and along it to one point, the first axis. Subtracting: the paths keep w1 plus w2 fixed at 1 and slide along that line to the end where w1 is 1 and w2 is 0." height={326} max={300}>
      {E => {
        const out = [], two = false, pw = E / 2, ph = 152;
        panels.forEach(([rule, title, c], k) => {
          const col = two ? k : k % 2, row = two ? 0 : Math.floor(k / 2);
          const ox = col * pw + 18, oy = row * (ph + 8) + ph - 22, sc = Math.min(pw - 34, 92);
          const X = v => ox + sc * v, Y = v => oy - sc * v;
          out.push(<T key={`t${k}`} x={col * pw + 4} y={row * (ph + 8) + 12} a="start" c={c}>{title}</T>);
          out.push(<L key={`ax${k}`} plain c={ink.axis} sw={1} p={[[ox, Y(1.15)], [ox, oy], [X(1.12), oy]]} />);
          out.push(<T key={`w1${k}`} x={X(1.12)} y={oy + 14} a="end" c={ink.muted}>w₁</T>);
          out.push(<T key={`w2${k}`} x={ox + 4} y={Y(1.15) + 2} a="start" c={ink.muted}>w₂</T>);
          if (rule === 'clip' || rule === 'subtr') out.push(<R key={`box${k}`} x={X(0)} y={Y(1)} w={sc} h={sc} c={ink.line} dash="3 3" sw={1} r={0} />);
          if (rule === 'oja') { const p = []; for (let a = 0; a <= 90; a += 5) p.push([X(Math.cos(a * Math.PI / 180)), Y(Math.sin(a * Math.PI / 180))]); out.push(<L key="circ" plain c={ink.line} dash="3 3" sw={1} p={p} />); }
          if (rule === 'subtr') out.push(<L key="line" plain c={ink.line} dash="3 3" sw={1} p={[[X(0), Y(1)], [X(1), Y(0)]]} />);
          const draw = (pts, key, dash) => {
            const kept = pts.filter(([a, b]) => a <= 1.15 && b <= 1.1 && a >= -0.01 && b >= -0.01);
            if (kept.length > 1) out.push(<L key={key} c={dash ? ink.warn : c} sw={1.4} head={4} dash={dash} p={kept.filter((_, j) => j % 6 === 0 || j === kept.length - 1).map(([a, b]) => [X(a), Y(b)])} />);
          };
          if (rule === 'leak') {
            [[0.75, 0.55], [0.4, 0.8], [0.85, 0.2]].forEach((w0, i) => draw(flow('leak', w0, 300, 0.02, 1.6), `ld${i}`));
            [[0.08, 0.05], [0.04, 0.1]].forEach((w0, i) => draw(flow('leak', w0, 900, 0.05, 1.2), `lu${i}`, '3 3'));
          } else if (rule === 'subtr') [[0.55, 0.45], [0.7, 0.3], [0.48, 0.52]].forEach((w0, i) => draw(flow('subtr', w0), `p${k}${i}`));
          else [[0.15, 0.05], [0.05, 0.2], [0.25, 0.2]].forEach((w0, i) => draw(flow(rule, w0), `p${k}${i}`));
        });
        return out;
      }}
    </Canvas>
    <p className="hebb-caption-note">Averaged rule with input covariance 1 and 0.6 on the diagonal and 0.5 off it (top eigenvalue 1.34); the leak is 1.6 for the solid paths and 1.2 for the dashed ones.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F7: Oja's update as vectors */

export function OjaFigure() {
  return <Figure id="oja">
    <Canvas label="A quarter of the unit circle in the weight plane. The weight vector, bold w, ends on the circle. From its tip two arrows: the Hebbian push eta syn y times the input vector x, pointing outwards and along the input, and the forgetting term minus eta syn y squared w pointing straight back towards the origin. Their sum, drawn dashed, runs along the circle: the length stays near 1 while the direction turns towards the input." height={210} max={280}>
      {E => {
        const out = [], ox = 30, oy = 186, sc = Math.min(150, E - 100);
        const X = v => ox + sc * v, Y = v => oy - sc * v;
        const p = []; for (let a = 0; a <= 90; a += 3) p.push([X(Math.cos(a * Math.PI / 180)), Y(Math.sin(a * Math.PI / 180))]);
        out.push(<L key="c" plain c={ink.line} dash="3 3" sw={1} p={p} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[ox, Y(1.08)], [ox, oy], [X(1.12), oy]]} />);
        const a = 62 * Math.PI / 180, wv = [Math.cos(a), Math.sin(a)];
        out.push(<L key="w" c={ink.neutral} sw={2} p={[[X(0), Y(0)], [X(wv[0]), Y(wv[1])]]} />);
        out.push(<T key="wl" x={X(wv[0] * 0.5) - 8} y={Y(wv[1] * 0.5)} a="end" c={ink.neutral}><tspan fontWeight="700">w</tspan></T>);
        const hebb = [0.34, 0.12], forget = [-0.18 * wv[0] * 1.6, -0.18 * wv[1] * 1.6];
        const tip = [wv[0] + hebb[0], wv[1] + hebb[1]];
        out.push(<L key="h" c={ink.up} sw={1.8} p={[[X(wv[0]), Y(wv[1])], [X(tip[0]), Y(tip[1])]]} />);
        out.push(<T key="hl" x={X(tip[0]) + 6} y={Y(tip[1]) + 4} a="start" c={ink.up}>+<Sub b="η" s="syn" /> y <tspan fontWeight="700">x</tspan></T>);
        const end = [tip[0] + forget[0], tip[1] + forget[1]];
        out.push(<L key="f" c={ink.down} sw={1.8} p={[[X(tip[0]), Y(tip[1])], [X(end[0]), Y(end[1])]]} />);
        out.push(<T key="fl" x={X(end[0] + 0.12)} y={Y(end[1]) + 6} a="start" c={ink.down}>−<Sub b="η" s="syn" /> y² <tspan fontWeight="700">w</tspan></T>);
        out.push(<L key="s" c={ink.text} sw={1.4} dash="3 2" head={4.5} p={[[X(wv[0]), Y(wv[1])], [X(end[0]), Y(end[1])]]} />);
        out.push(<T key="sl" x={X(0.3)} y={Y(0.32)} a="start" c={ink.text}>dashed = sum</T>);
        out.push(<T key="sl2" x={X(0.3)} y={Y(0.32) + 13} a="start" c={ink.text}>(along circle)</T>);
        out.push(<T key="u" x={X(1.0)} y={oy + 14} a="middle" c={ink.muted}>1</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F8: BCM */

export function BcmFigure() {
  return <Figure id="bcm">
    <Canvas label="The weight change delta w i per unit of input plotted against the singer's response y. A curve y times y minus theta starts at zero, dips below zero for responses between zero and theta (depression, shaded blue) and rises above zero beyond theta (potentiation, shaded amber). A second, dashed curve has its crossing further right: after the singer's average response grew, theta moved right, so the same response now weakens the weights." height={200} max={300}>
      {E => {
        const out = [], left = 30, right = E - 10, top = 24, bot = 150, y0 = 96;
        const ymax = 3.2, X = v => left + (right - left) * v / ymax, Yv = v => y0 - 12 * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y0], [right, y0]]} />);
        const curve = th => { const p = []; for (let v = 0; v <= ymax + 1e-9; v += 0.05) p.push([X(v), Yv(v * (v - th))]); return p; };
        const a = curve(1.4), b = curve(2.2);
        out.push(<L key="dn" plain c="none" fill={ink.down} o={0.18} close p={[[X(0), y0], ...a.filter(([x]) => x <= X(1.4)), [X(1.4), y0]]} />);
        out.push(<L key="upf" plain c="none" fill={ink.up} o={0.18} close p={[[X(1.4), y0], ...a.filter(([x]) => x >= X(1.4)), [right, Yv(3.2 * 1.8)], [right, y0]]} />);
        out.push(<L key="ca" plain c={ink.text} sw={2} p={a} />);
        out.push(<L key="cb" plain c={ink.text} sw={1.4} dash="4 3" p={b} />);
        out.push(<L key="t1" plain c={ink.alto} sw={1.2} p={[[X(1.4), y0 - 4], [X(1.4), bot]]} />);
        out.push(<L key="t2" plain c={ink.alto} sw={1.2} dash="3 3" p={[[X(2.2), y0 - 4], [X(2.2), bot]]} />);
        out.push(<T key="l1" x={X(1.4)} y={bot + 14} c={ink.alto}><Sub b="θ" s="M" /></T>);
        out.push(<T key="l2" x={X(2.2) + 4} y={bot + 14} a="start" c={ink.alto}><Sub b="θ" s="M" /> later</T>);
        out.push(<T key="dl" x={X(0.7)} y={y0 + 30} c={ink.down}>weaken</T>);
        out.push(<T key="ul" x={X(2.0)} y={top + 20} c={ink.up}>strengthen</T>);
        out.push(<T key="yn" x={right} y={bot + 30} a="end" c={ink.muted}>singer's response y</T>);
        out.push(<T key="vn" x={left + 4} y={14} a="start" c={ink.muted}><Sub b="Δw" s="i" /> per unit of input</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/** The four songs as sets of voices: one row per song, a filled dot for a voice that sings it loudly. */
export function SongsFigure({ songs }) {
  const names = ['altos', 'altos', 'altos', 'altos', 'tenors', 'tenors', 'tenors', 'tenors', 'soloist', 'drone', 'drone', 'drone'];
  const col = [ink.alto, ink.alto, ink.alto, ink.alto, ink.tenor, ink.tenor, ink.tenor, ink.tenor, ink.solo, ink.drone, ink.drone, ink.drone];
  return <Figure id="songs">
    <Canvas label="A grid of four songs by twelve voices. Song 1: the four altos and the soloist. Song 2: the four tenors and the soloist. Song 3: two altos, two tenors and the first drone pipe. Song 4: the other two altos, the other two tenors and the second pipe. Every song has five loud voices." height={128} max={300}>
      {E => {
        const out = [], x0 = 56, dx = Math.min(18, (E - x0 - 8) / 12);
        out.push(<T key="v" x={x0} y={12} a="start" c={ink.muted}>voices 1–12</T>);
        songs.forEach((row, k) => {
          const y = 34 + 22 * k;
          out.push(<T key={`s${k}`} x={4} y={y + 4} a="start" c={ink.text}>{`song ${k + 1}`}</T>);
          row.forEach((v, i) => out.push(<C key={`d${k}${i}`} x={x0 + 6 + dx * i} y={y} r={5} c={col[i]} fill={v > 1 ? col[i] : ink.fill} sw={1.4} />));
        });
        out.push(<T key="leg" x={4} y={124} a="start" c={ink.muted}>filled = sings loudly</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: names.slice(0, 1)[0], c: ink.alto }, { name: 'tenors', c: ink.tenor }, { name: 'soloist', c: ink.solo }, { name: 'drone', c: ink.drone }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F9: a spike pair and the window */

export function WindowFigure({ lag = 10, Ap = 1, ratio = 1.05, tau = 20 }) {
  return <Figure id="window">
    <Canvas label={`Top: two time lines. The voice's spike (pre) at time 0 and the singer's spike (post) ${lag} milliseconds later; the gap is the lag, t post minus t pre, positive when pre comes first. Bottom: the window, the weight change against the lag from minus 60 to plus 60 milliseconds. For positive lags it is A plus times e to the minus lag over tau plus, above zero and shaded amber; for negative lags minus A minus times e to the lag over tau minus, below zero and shaded blue. The pair above is marked on the amber side.`} height={238} max={300}>
      {E => {
        const out = [], left = 28, right = E - 10, mid = (left + right) / 2, span = 60;
        const X = t => mid + (right - left) / 2 * t / span;
        out.push(<T key="pre" x={4} y={24} a="start" c={ink.neutral}>pre</T>);
        out.push(<T key="post" x={4} y={52} a="start" c={ink.neutral}>post</T>);
        out.push(<L key="l1" plain c={ink.axis} sw={1} p={[[left + 8, 20], [right, 20]]} />);
        out.push(<L key="l2" plain c={ink.axis} sw={1} p={[[left + 8, 48], [right, 48]]} />);
        out.push(<L key="s1" plain c={ink.neutral} sw={2.4} p={[[X(0), 10], [X(0), 28]]} />);
        out.push(<L key="s2" plain c={lag >= 0 ? ink.up : ink.down} sw={2.4} p={[[X(lag), 38], [X(lag), 56]]} />);
        out.push(<L key="g" plain c={ink.muted} sw={1} p={[[X(0), 66], [X(lag), 66]]} />);
        out.push(<T key="gl" x={left + 8} y={84} a="start" c={ink.muted}>lag = <Sub b="t" s="post" /> − <Sub b="t" s="pre" /> = {lag > 0 ? '+' : ''}{String(lag).replace('-', '−')} ms</T>);
        const top = 100, zero = 162, bot = 214, A = 44;
        const V = v => zero - A * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, zero], [right, zero]]} />);
        out.push(<L key="mid" plain c={ink.axis} sw={1} p={[[mid, top], [mid, bot]]} />);
        const pos = [], neg = [];
        for (let t = 0; t <= span; t += 1) pos.push([X(t), V(Ap * Math.exp(-t / tau))]);
        for (let t = -span; t <= 0; t += 1) neg.push([X(t), V(-ratio * Ap * Math.exp(t / tau))]);
        out.push(<L key="pf" plain c="none" fill={ink.up} o={0.2} close p={[[mid, zero], ...pos, [right, zero]]} />);
        out.push(<L key="nf" plain c="none" fill={ink.down} o={0.2} close p={[[X(-span), zero], ...neg, [mid, zero]]} />);
        out.push(<L key="pc" plain c={ink.up} sw={2} p={pos} />);
        out.push(<L key="nc" plain c={ink.down} sw={2} p={neg} />);
        out.push(<C key="pt" x={X(lag)} y={V(lag >= 0 ? Ap * Math.exp(-lag / tau) : -ratio * Ap * Math.exp(lag / tau))} r={3.5} c={ink.text} fill={ink.text} />);
        out.push(<T key="ap" x={right} y={top + 4} a="end" c={ink.up}>+A₊ exp(−lag/τ₊)</T>);
        out.push(<T key="am" x={left + 4} y={zero - 8} a="start" c={ink.down}>−A₋ exp(lag/τ₋)</T>);
        out.push(<T key="x1" x={X(-span)} y={bot + 14} a="start" c={ink.muted}>−60</T>);
        out.push(<T key="x2" x={mid} y={bot + 14} c={ink.muted}>0</T>);
        out.push(<T key="x3" x={X(span)} y={bot + 14} a="end" c={ink.muted}>+60 ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'pre before post: strengthen', c: ink.up, line: true }, { name: 'post before pre: weaken', c: ink.down, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F10: traces */

export function TracesFigure() {
  const pre = [20, 70, 150], post = [35, 110, 160], tau = 20;
  const tr = (t, sp) => sp.filter(s => s <= t).reduce((a, s) => a + Math.exp(-(t - s) / tau), 0);
  return <Figure id="traces">
    <Canvas label="Two hundred milliseconds of one voice and the singer. The voice spikes at 20, 70 and 150 ms; its pre trace jumps by 1 at each spike and decays. The singer spikes at 35, 110 and 160 ms; its post trace does the same. At each post spike the pre trace is read and the weight grows by A plus times it (amber ticks). At each pre spike the post trace is read and the weight shrinks by A minus times it (blue ticks)." height={230} max={300}>
      {E => {
        const out = [], left = 54, right = E - 8, T0 = 200, X = t => left + (right - left) * t / T0;
        const rows = [[24, 'pre', pre, ink.neutral], [110, 'post', post, ink.neutral]];
        rows.forEach(([y, n, sp, c], k) => {
          out.push(<T key={`n${k}`} x={4} y={y + 4} a="start" c={c}>{n}</T>);
          out.push(<L key={`l${k}`} plain c={ink.axis} sw={1} p={[[left, y], [right, y]]} />);
          sp.forEach((s, i) => out.push(<L key={`s${k}${i}`} plain c={c} sw={2} p={[[X(s), y - 9], [X(s), y + 9]]} />));
          const base = y + 66, p = [];
          for (let t = 0; t <= T0; t += 1) p.push([X(t), base - 22 * Math.min(1.9, tr(t, sp))]);
          out.push(<L key={`t${k}`} plain c={k ? ink.down : ink.up} sw={1.6} p={p} />);
          out.push(<L key={`b${k}`} plain c={ink.axis} sw={1} dash="2 3" p={[[left, base], [right, base]]} />);
          out.push(<T key={`tl${k}`} x={4} y={base - 8} a="start" c={k ? ink.down : ink.up}>{`${n} trace`}</T>);
        });
        post.forEach((s, i) => out.push(<L key={`r${i}`} plain c={ink.up} sw={1.2} dash="2 2" p={[[X(s), 92 - 22 * Math.min(1.9, tr(s, pre))], [X(s), 101]]} />));
        pre.forEach((s, i) => out.push(<L key={`q${i}`} plain c={ink.down} sw={1.2} dash="2 2" p={[[X(s), 33], [X(s), 176 - 22 * Math.min(1.9, tr(s, post))]]} />));
        out.push(<T key="x" x={right} y={224} a="end" c={ink.muted}>0 … 200 ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'read at a post spike: +A₊ × pre trace', c: ink.up, line: true, dash: '2 2' }, { name: 'read at a pre spike: −A₋ × post trace', c: ink.down, line: true, dash: '2 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F11: the spiking singer's wiring */

export function WiringFigure() {
  return <Figure id="wiring">
    <Canvas label="Three groups of voices on the left feed the spiking singer on the right. Top: 50 leaders, whose spikes copy one shared source with probability 0.2, so some of their notes start together. Middle: 50 echo voices, fed back from the singer's own output through a 10 millisecond delay: each copies each of the singer's spikes with probability 0.1. Bottom: 100 voices singing alone. All sing at 10 Hz of their own. Under the singer a small trace shows the synaptic current: each input spike adds its weight to a current that then decays with a time constant of 5 milliseconds. The singer is a leaky integrate-and-fire cell: a capacitor, a leak, a threshold and a reset." height={250} max={300}>
      {E => {
        const out = [], sx = E - 58, sy = 104;
        out.push(<C key="src" x={20} y={30} r={7} c={ink.alto} fill={ink.alto} />);
        out.push(<T key="srcl" x={32} y={22} a="start" c={ink.alto}>shared source</T>);
        [0, 1, 2].forEach(i => out.push(<L key={`ls${i}`} c={ink.alto} sw={1.2} head={4} p={[[26, 34], [48, 40 + 8 * i]]} />));
        out.push(<R key="lead" x={50} y={36} w={72} h={26} c={ink.alto} fill="none" />);
        out.push(<T key="ll" x={86} y={53} c={ink.alto}>50 leaders</T>);
        out.push(<R key="echo" x={50} y={92} w={72} h={26} c={ink.warn} fill="none" />);
        out.push(<T key="el" x={86} y={109} c={ink.warn}>50 echoes</T>);
        out.push(<R key="alone" x={50} y={148} w={72} h={26} c={ink.neutral} fill="none" />);
        out.push(<T key="al" x={86} y={165} c={ink.neutral}>100 alone</T>);
        [49, 105, 161].forEach((y, i) => out.push(<L key={`in${i}`} c={[ink.alto, ink.warn, ink.neutral][i]} sw={1.6} p={[[122, y], [sx - 26, sy + (y - sy) * 0.3]]} />));
        out.push(<R key="cell" x={sx - 22} y={sy - 30} w={52} h={60} c={ink.neutral} fill="none" r={8} />);
        out.push(<T key="c1" x={sx + 4} y={sy - 12} c={ink.text}>LIF</T>);
        out.push(<T key="c2" x={sx + 4} y={sy + 4} c={ink.muted}>θ, reset</T>);
        out.push(<T key="c3" x={sx + 4} y={sy + 20} c={ink.muted}>singer</T>);
        const gx = sx - 30, gb = 170, cur = [];
        for (let t = 0; t <= 50; t += 2) cur.push([gx + t, gb - 24 * Math.exp(-t / 10)]);
        out.push(<L key="gb" plain c={ink.axis} sw={1} p={[[gx - 6, gb], [gx + 54, gb]]} />);
        out.push(<L key="gs" plain c={ink.neutral} sw={1.6} p={[[gx, gb], [gx, gb - 24], ...cur]} />);
        out.push(<T key="g1" x={E - 14} y={190} a="end" c={ink.neutral}>input current</T>);
        out.push(<T key="g2" x={E - 14} y={206} a="end" c={ink.muted}>decays in 5 ms</T>);
        out.push(<L key="out" plain c={ink.neutral} sw={1.6} p={[[sx + 30, sy], [E - 6, sy], [E - 6, 228]]} />);
        out.push(<L key="back" c={ink.warn} sw={1.6} p={[[E - 6, 228], [30, 228], [30, 112], [48, 106]]} />);
        out.push(<T key="dl" x={44} y={244} a="start" c={ink.warn}>its own spikes, 10 ms later</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F12: leaders and echoes on a timeline */

export function TimelineFigure() {
  return <Figure id="timeline">
    <Canvas label="A 100 millisecond stretch. A volley of leader spikes at about 20 ms, the singer's spike at 25 ms, and echo spikes at 35 ms. Two 50 millisecond bins are drawn under the time line: the leader volley, the singer's spike and the echoes all fall in the first bin, so counts in that bin rise together for both groups. Below, the window's sign for each pair: leader to singer has a positive lag, strengthen; singer to echo has a negative lag of minus 10 ms, weaken." height={216} max={300}>
      {E => {
        const out = [], left = 60, right = E - 8, X = t => left + (right - left) * t / 100;
        const rows = [[22, 'leaders', ink.alto, [18, 19, 20, 21]], [56, 'singer', ink.neutral, [25]], [90, 'echoes', ink.warn, [35, 35.6]]];
        rows.forEach(([y, n, c, sp], k) => {
          out.push(<T key={`n${k}`} x={4} y={y + 4} a="start" c={c}>{n}</T>);
          out.push(<L key={`l${k}`} plain c={ink.axis} sw={1} p={[[left, y], [right, y]]} />);
          sp.forEach((s, i) => out.push(<L key={`s${k}${i}`} plain c={c} sw={2} p={[[X(s), y - 9], [X(s), y + 9]]} />));
        });
        out.push(<R key="b1" x={X(0)} y={108} w={X(50) - X(0)} h={14} c={ink.line} dash="3 3" sw={1} r={0} />);
        out.push(<R key="b2" x={X(50)} y={108} w={X(100) - X(50)} h={14} c={ink.line} dash="3 3" sw={1} r={0} />);
        out.push(<T key="bl" x={X(25)} y={136} c={ink.muted}>one 50 ms bin</T>);
        out.push(<T key="p1" x={4} y={160} a="start" c={ink.up}>leader → singer: about +5 ms</T>);
        out.push(<T key="p1b" x={4} y={174} a="start" c={ink.up}>strengthen</T>);
        out.push(<T key="p2" x={4} y={194} a="start" c={ink.down}>singer → echo: −10 ms</T>);
        out.push(<T key="p2b" x={4} y={208} a="start" c={ink.down}>weaken</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F13: the late nod */

export function NodFigure({ tau = 1, delay = 1 }) {
  return <Figure id="nod">
    <Canvas label={`A 4 second time line. Bars every half second; at 0.5 s voice 3 and the singer sing together, a coincidence. The trace of that synapse jumps to 1 and decays with a time constant of ${tau} s. The director nods ${delay} s after the coincidence. At that moment the trace is down to e to the minus ${delay} over ${tau}, ${fx(Math.exp(-delay / tau), 2)}, and the weight changes by the nod times that.`} height={186} max={300}>
      {E => {
        const out = [], left = 54, right = E - 8, T0 = 4, X = t => left + (right - left) * t / T0;
        out.push(<T key="b" x={4} y={24} a="start" c={ink.neutral}>bars</T>);
        for (let k = 0; k < 8; k++) out.push(<L key={`k${k}`} plain c={k === 1 ? ink.alto : ink.axis} sw={k === 1 ? 2.4 : 1} p={[[X(k * 0.5), 14], [X(k * 0.5), 30]]} />);
        out.push(<T key="co" x={X(0.5) + 4} y={42} a="start" c={ink.alto}>voice 3 with singer</T>);
        const base = 120, p = [];
        for (let t = 0.5; t <= T0; t += 0.02) p.push([X(t), base - 52 * Math.exp(-(t - 0.5) / tau)]);
        out.push(<L key="tr" plain c={ink.alto} sw={2} p={[[X(0), base], [X(0.5), base], ...p]} />);
        out.push(<L key="zb" plain c={ink.axis} sw={1} dash="2 3" p={[[left, base], [right, base]]} />);
        out.push(<T key="tl" x={4} y={base - 22} a="start" c={ink.alto}>trace</T>);
        const tn = Math.min(T0 - 0.05, 0.5 + delay);
        const vn = Math.exp(-delay / tau);
        out.push(<L key="nod" plain c={ink.text} sw={1.6} p={[[X(tn), 50], [X(tn), base]]} />);
        out.push(<C key="nd" x={X(tn)} y={base - 52 * vn} r={3.5} c={ink.text} fill={ink.text} />);
        out.push(<T key="nl" x={X(tn) + (tn > 2.6 ? -4 : 4)} y={60} a={tn > 2.6 ? 'end' : 'start'} c={ink.text}>{`nod at +${delay} s`}</T>);
        out.push(<T key="vl" x={4} y={base + 20} a="start" c={ink.text}>{`trace at the nod: ${fx(vn, 2)}`}</T>);
        out.push(<T key="x" x={right} y={base + 36} a="end" c={ink.muted}>0 … 4 s</T>);
        out.push(<T key="f" x={4} y={176} a="start" c={ink.muted}>Δwᵢ = <Sub b="η" s="syn" /> × (nod − average) × traceᵢ</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F14: what a protocol fixes, what a rule assumes */

export function ProtocolFigure() {
  return <Figure id="protocol">
    <Canvas label="Two columns. Left, a pairing experiment sets several things at once: the firing rate of the pairings, the timing between the two spikes, how depolarised the receiving cell is, and how many inputs are active together. Right, the pair-based rule reads one of them, the timing, and has no term for the rest. Arrows join timing to timing; the other three on the left have no partner on the right." height={176} max={300}>
      {E => {
        const out = [], lx = 6, rx = E - 70, bw = rx - 34 - lx, items = ['firing rate', 'timing (the lag)', 'depolarisation', 'inputs together'];
        out.push(<T key="h1" x={lx} y={14} a="start" c={ink.text} b>the experiment sets</T>);
        out.push(<T key="h2" x={rx} y={14} a="start" c={ink.text} b>rule reads</T>);
        items.forEach((n, i) => {
          const y = 44 + 32 * i, on = i === 1;
          out.push(<R key={`r${i}`} x={lx} y={y - 14} w={bw} h={20} c={on ? ink.up : ink.line} fill="none" />);
          out.push(<T key={`t${i}`} x={lx + 6} y={y} a="start" c={on ? ink.up : ink.neutral}>{n}</T>);
        });
        out.push(<R key="rr" x={rx} y={62} w={E - rx - 6} h={20} c={ink.up} fill="none" />);
        out.push(<T key="rt" x={rx + 6} y={76} a="start" c={ink.up}>lag only</T>);
        out.push(<L key="ar" c={ink.up} sw={1.6} p={[[lx + bw + 3, 72], [rx - 4, 72]]} />);
        out.push(<T key="n" x={lx} y={170} a="start" c={ink.muted}>the other three: no term in the rule</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F14b: two window shapes, schematic, not data */

export function WindowShapesFigure() {
  return <Figure id="window-shapes">
    <Canvas label="Schematic, not data. Two window shapes, each the weight change against the lag, t post minus t pre, from minus 60 to plus 60 milliseconds. Top, ordered Hebbian, the shape this page uses: strengthening when the input's spike comes first (positive lags, amber), weakening when the receiving cell's spike comes first (negative lags, blue), each fading with the size of the lag. Bottom, anti-Hebbian, as reported for the electrosensory lobe of mormyrid electric fish: weakening when the receiving cell's spike follows the input's onset within 60 milliseconds, a blue block over positive lags from 0 to 60; the quoted report says nothing of other lags, so nothing is drawn there." height={262} max={300}>
      {E => {
        const out = [], left = 14, right = E - 14, mid = (left + right) / 2, span = 60, A = 26;
        const X = t => mid + (right - left) / 2 * t / span;
        out.push(<T key="sn" x={left} y={14} a="start" c={ink.text} b>schematic, not data</T>);
        const panel = (k, top, title, draw) => {
          const zero = top + 50, V = v => zero - A * v;
          out.push(<T key={`${k}t`} x={left} y={top + 4} a="start" c={ink.text}>{title}</T>);
          out.push(<L key={`${k}z`} plain c={ink.axis} sw={1} dash="2 3" p={[[left, zero], [right, zero]]} />);
          out.push(<L key={`${k}m`} plain c={ink.axis} sw={1} p={[[mid, zero - A - 4], [mid, zero + A + 4]]} />);
          draw(V, zero);
          out.push(<T key={`${k}x1`} x={left} y={zero + A + 20} a="start" c={ink.muted}>−60</T>);
          out.push(<T key={`${k}x2`} x={mid} y={zero + A + 20} c={ink.muted}>0</T>);
          out.push(<T key={`${k}x3`} x={right} y={zero + A + 20} a="end" c={ink.muted}>+60 ms</T>);
        };
        panel('h', 40, 'ordered Hebbian (this page)', (V, zero) => {
          const pos = [], neg = [];
          for (let t = 0; t <= span; t += 1) pos.push([X(t), V(Math.exp(-t / 20))]);
          for (let t = -span; t <= 0; t += 1) neg.push([X(t), V(-Math.exp(t / 20))]);
          out.push(<L key="hpf" plain c="none" fill={ink.up} o={0.2} close p={[[mid, zero], ...pos, [right, zero]]} />);
          out.push(<L key="hnf" plain c="none" fill={ink.down} o={0.2} close p={[[X(-span), zero], ...neg, [mid, zero]]} />);
          out.push(<L key="hpc" plain c={ink.up} sw={2} p={pos} />);
          out.push(<L key="hnc" plain c={ink.down} sw={2} p={neg} />);
        });
        panel('a', 160, 'anti-Hebbian (mormyrid lobe)', (V, zero) => {
          const blk = [[X(0), zero], [X(3), V(-0.9)], [X(57), V(-0.9)], [X(60), zero]];
          out.push(<L key="abf" plain c="none" fill={ink.down} o={0.2} close p={blk} />);
          out.push(<L key="abc" plain c={ink.down} sw={2} p={blk} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'strengthen', c: ink.up, line: true }, { name: 'weaken', c: ink.down, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F15: the counted rule and the local rule */

export function CountedFigure() {
  return <Figure id="counted">
    <Canvas label="Top row, the counted rule: a stack of stored bars, n rows by 12 voices, goes into a 12 by 12 covariance matrix, then its top eigenvector, the weights. Memory: all n bars. Bottom row, the local rule: one bar at a time arrives at the synapses, each synapse keeps one number, its weight, and a running mean of its own input; the bar is then forgotten." height={226} max={300}>
      {E => {
        const out = [], w = (E - 24) / 3;
        out.push(<T key="h1" x={6} y={14} a="start" c={ink.text} b>the counted rule</T>);
        for (let i = 0; i < 6; i++) out.push(<R key={`b${i}`} x={6} y={24 + 7 * i} w={w - 16} h={5} c={ink.line} fill={ink.line} o={0.25} r={1} />);
        out.push(<T key="bl" x={6} y={80} a="start" c={ink.muted}>n bars kept</T>);
        out.push(<L key="a1" c={ink.neutral} sw={1.4} p={[[w - 6, 44], [w + 6, 44]]} />);
        out.push(<R key="m" x={w + 10} y={24} w={40} h={40} c={ink.neutral} fill={ink.fill} r={1} />);
        out.push(<T key="ml" x={w + 30} y={80} c={ink.muted}><Sub b="C" s="x" /></T>);
        out.push(<L key="a2" c={ink.neutral} sw={1.4} p={[[w + 54, 44], [2 * w + 4, 44]]} />);
        out.push(<R key="v" x={2 * w + 10} y={24} w={10} h={40} c={ink.alto} fill={ink.alto} o={0.35} r={1} />);
        out.push(<T key="vl" x={2 * w + 26} y={48} a="start" c={ink.alto}>PC1</T>);
        out.push(<T key="h2" x={6} y={110} a="start" c={ink.text} b>the local rule</T>);
        out.push(<R key="one" x={6} y={122} w={w - 16} h={5} c={ink.line} fill={ink.line} o={0.25} r={1} />);
        out.push(<T key="ol" x={6} y={146} a="start" c={ink.muted}>one bar, then forgotten</T>);
        out.push(<L key="a3" c={ink.neutral} sw={1.4} p={[[w - 6, 125], [w + 22, 125]]} />);
        for (let i = 0; i < 4; i++) out.push(<C key={`s${i}`} x={w + 34 + 18 * i} y={125} r={5} c={ink.alto} fill={ink.fill} />);
        out.push(<T key="sl" x={6} y={166} a="start" c={ink.muted}>each synapse keeps wᵢ</T>);
        out.push(<T key="sl2" x={6} y={180} a="start" c={ink.muted}>and a running mean of xᵢ</T>);
        out.push(<T key="mm" x={6} y={214} a="start" c={ink.muted}>memory: n × 12, or 2 per synapse</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F5: loud versus together (data passed in) */

export function CloudFigure({ points, mean, pc1, loud }) {
  return <Figure id="cloud">
    <Canvas label="Three hundred bars plotted with one alto's notes across and one drone pipe's notes up. The cloud sits far from the origin, around a mean of about 2 and 6 notes per bar, and is stretched along the alto axis. An arrow from the origin to the mean is the direction plain Hebb follows (the second moment, mean included). An arrow along the stretch of the cloud, drawn from its centre, is the first axis of the covariance, the direction the covariance rule follows." height={220} max={300}>
      {E => {
        const out = [], left = 30, bot = 196, top = 14, right = E - 10, xm = 5, ym = 7.5;
        const X = v => left + (right - left) * v / xm, Y = v => bot - (bot - top) * v / ym;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        [0, 2, 4].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={bot + 14} c={ink.muted}>{String(t)}</T>));
        [0, 3, 6].forEach(t => out.push(<T key={`y${t}`} x={left - 6} y={Y(t) + 4} a="end" c={ink.muted}>{String(t)}</T>));
        points.forEach(([a, b], i) => out.push(<C key={`p${i}`} x={X(a)} y={Y(b)} r={1.4} c={ink.line} fill={ink.line} sw={0.6} />));
        out.push(<L key="lo" c={ink.drone} sw={2} p={[[X(0), Y(0)], [X(mean[0]), Y(mean[1])]]} />);
        const L2 = 1.6;
        out.push(<L key="pc" c={ink.alto} sw={2} p={[[X(mean[0] - L2 * pc1[0]), Y(mean[1] - L2 * pc1[1])], [X(mean[0] + L2 * pc1[0]), Y(mean[1] + L2 * pc1[1])]]} />);
        out.push(<T key="ln" x={X(0.7)} y={Y(1.2)} a="start" c={ink.drone}>plain Hebb: to the mean</T>);
        out.push(<T key="pn" x={right} y={Y(4.4)} a="end" c={ink.alto}>covariance: PC1</T>);
        out.push(<T key="xn" x={right} y={bot - 6} a="end" c={ink.muted}>alto (notes/bar)</T>);
        out.push(<T key="yn" x={left + 4} y={top + 4} a="start" c={ink.muted}>drone pipe (notes/bar)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
