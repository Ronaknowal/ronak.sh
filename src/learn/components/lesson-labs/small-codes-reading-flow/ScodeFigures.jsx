import { useMemo } from 'react';
import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './ScodeShared.jsx';
import { PLACES, codeSteps } from '../../../data/small-codes-model.js';
import { ALPHA, LEVELS, NET, RUNS } from '../../../data/small-codes-results.js';

/* Drawings of the lesson on small codes. */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 9} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/* ------------------------------------------------ section 1: the shirt */

/** The four parts of a shirt laid flat; (X, Y) is the middle of the collar, u the size of one unit.
 *  parts: centimetres away from the standard pattern. */
export function Shirt({ X, Y, u, parts = [0, 0, 0, 0], c = ink.truth, dash, sw = 1.8 }) {
  const g = 0.09, sleeve = 2.6 + parts[0] * g, back = 5.6 + parts[1] * g, chest = 1.9 + parts[2] * g / 2, waist = 1.75 + parts[3] * g / 2;
  const down = [0.42, 0.91], out = [chest + sleeve * down[0], 0.5 + sleeve * down[1]];
  const right = [[0.55, 0], [chest, 0.5], out, [out[0] - 0.95, out[1] + 0.42], [chest, 2.3], [waist, back]];
  const all = [...right, ...right.slice().reverse().map(([x, y]) => [-x, y])];
  return <L plain close c={c} sw={sw} dash={dash} p={all.map(([x, y]) => [X + x * u, Y + y * u])} />;
}

export function ShirtFigure() {
  return <Figure id="shirt">
    <Canvas label="A shirt with four measurements. One step of the size tall adds 2 centimetres to the sleeve and 3 to the back. One step of the size wide adds 4 centimetres to the chest and 5 to the waist." height={176} max={300}>
      {E => { const X = E / 2 - 8, Y = 14, u = 22, at = (x, y) => [X + x * u, Y + y * u]; return <g>
        <Shirt X={X} Y={Y} u={u} />
        <L c={ink.code} sw={2} p={[at(2.35, 0.45), at(3.42, 2.8)]} /><T x={at(3.1, 0)[0]} y={at(0, 1.2)[1]} a="start" c={ink.code} b>sleeve</T><T x={at(3.35, 0)[0]} y={at(0, 1.8)[1]} a="start" c={ink.code}>+2</T>
        <L c={ink.code} sw={2} p={[at(0, 0.4), at(0, 5.5)]} /><T x={at(0.2, 0)[0]} y={at(0, 3.1)[1]} a="start" c={ink.code} b>back</T><T x={at(0.2, 0)[0]} y={at(0, 3.7)[1]} a="start" c={ink.code}>+3</T>
        <L c={ink.dial2} sw={2} dash="5 3" p={[at(-1.8, 2.35), at(1.8, 2.35)]} /><T x={at(-1.75, 0)[0]} y={at(0, 2.1)[1]} a="start" c={ink.dial2} b>chest</T><T x={at(-1.7, 0)[0]} y={at(0, 3)[1]} a="start" c={ink.dial2}>+4</T>
        <L c={ink.dial2} sw={2} dash="5 3" p={[at(-1.68, 5.05), at(1.68, 5.05)]} /><T x={at(-1.65, 0)[0]} y={at(0, 4.8)[1]} a="start" c={ink.dial2} b>waist</T><T x={at(0.2, 0)[0]} y={at(0, 4.8)[1]} a="start" c={ink.dial2}>+5</T>
        <T x={E / 2} y={168} c={ink.muted}>cm for one step of a size</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'moved by the size “tall”', line: true, c: ink.code }, { name: 'moved by the size “wide”', line: true, dash: '5 3', c: ink.dial2 }]} />
  </Figure>;
}

export function TraceFigure() {
  const alone = [0, 1, 2, 3, 4, 5].map(s => [4 * (1 - 0.5 ** s), 0]), sized = [0, 1, 2, 3, 4, 5].map(s => { const z = 2 * (1 - 0.6 ** s); return [2 * z, 3 * z]; });
  return <Figure id="trace">
    <Canvas label="Five steps after the complaint that the sleeve is 4 centimetres too short. Each part alone: the sleeve rises to 3.9, the back stays at 0. With sizes: the sleeve rises to 3.7 and the back to 5.5, near the 6 that the customer needs." height={306} max={300}>
      {E => <g>{[['each part alone', alone, ink.all], ['two sizes', sized, ink.code]].map(([name, rows, c], q) => { const x0 = 24, x1 = E - 64, y0 = 24 + 148 * q, y1 = y0 + 98, xs = v => x0 + v / 5 * (x1 - x0), ys = v => y1 - v / 6.4 * (y1 - y0); return <g key={name}>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 1, 2, 3, 4, 5].map(v => [v, String(v)])} yTicks={[0, 4, 6].map(v => [v, String(v)])} xName={q ? 'steps' : ''} yName="cm" />
        <T x={E - 2} y={y0 - 9} a="end" c={c} b>{name}</T>
        <L plain c={ink.truth} sw={1.2} dash="2 4" p={[[x0, ys(4)], [x1, ys(4)]]} /><L plain c={ink.truth} sw={1.2} dash="2 4" p={[[x0, ys(6)], [x1, ys(6)]]} />
        <T x={x1 + 7} y={ys(4) + 5} a="start" c={ink.text}>sleeve</T><T x={x1 + 7} y={ys(6) + 4} a="start" c={ink.text}>back</T>
        {[0, 1].map(k => <g key={k}><L plain c={c} sw={2.2} dash={k ? '6 4' : undefined} p={rows.map((r, s) => [xs(s), ys(r[k])])} />{rows.map((r, s) => <Mark key={s} x={xs(s)} y={ys(r[k])} shape={k ? 'square' : 'circle'} c={c} size={k ? 2.8 : 3.2} hollow={!!k} />)}</g>)}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'sleeve (reported)', shape: 'circle', c: ink.neutral }, { name: 'back (nobody measured it)', shape: 'square', hollow: true, c: ink.neutral }, { name: 'what the customer needs', line: true, dash: '2 4', c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3: where the numbers enter */

export function EnterFigure() {
  return <Figure id="enter">
    <Canvas label="A network with one input x, two layers of 40 units and one output. Two more inputs, z 1 and z 2, lead to every unit of the first layer. Only these two numbers belong to the task. Everything else is shared." height={196} max={300}>
      {E => { const X = [22, E * 0.40, E * 0.70, E - 20], ys = [0, 1, 2, 3, 4, 5].map(i => 32 + 23 * i), inp = [54, 104, 134], O = 90; return <g>
        {ys.map(y => <L key={y} plain c={ink.axis} sw={1} p={[[X[0], inp[0]], [X[1], y]]} />)}
        {ys.flatMap(a => ys.map(b => <L key={`${a}${b}`} plain c={ink.axis} sw={0.6} p={[[X[1], a], [X[2], b]]} />))}
        {ys.map(y => <L key={y} plain c={ink.axis} sw={1} p={[[X[2], y], [X[3], O]]} />)}
        {ys.map(y => <L key={y} plain c={ink.code} sw={1.5} p={[[X[0], inp[1]], [X[1], y]]} />)}
        {ys.map(y => <L key={y} plain c={ink.dial2} sw={1.5} dash="5 3" p={[[X[0], inp[2]], [X[1], y]]} />)}
        {ys.map(y => <g key={y}><C x={X[1]} y={y} r={5} c={ink.neutral} /><C x={X[2]} y={y} r={5} c={ink.neutral} /></g>)}
        <C x={X[0]} y={inp[0]} r={6} c={ink.neutral} /><T x={X[0]} y={inp[0] - 11} c={ink.text}>x</T>
        <R x={X[0] - 7} y={inp[1] - 7} w={14} h={14} c={ink.code} fill={ink.ground} sw={2.2} /><T x={X[0]} y={inp[1] - 12} c={ink.code} b>z₁</T>
        <R x={X[0] - 7} y={inp[2] - 7} w={14} h={14} c={ink.dial2} fill={ink.ground} sw={2.2} /><T x={X[0]} y={inp[2] + 21} c={ink.dial2} b>z₂</T>
        <C x={X[3]} y={O} r={6} c={ink.neutral} /><T x={X[3]} y={O - 12} c={ink.text}>y</T>
        <T x={X[1]} y={172} c={ink.muted}>40 units</T><T x={X[2]} y={172} c={ink.muted}>40 units</T><T x={X[1]} y={16} c={ink.muted}>layer 1</T><T x={X[2]} y={16} c={ink.muted}>layer 2</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'set anew for each task (2 numbers)', shape: 'square', hollow: true, c: ink.code }, { name: 'wiring of the two numbers, shared (2 · 40)', line: true, c: ink.code }, { name: 'the rest of the network, shared (1,761)', line: true, c: ink.line }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4: how many numbers */

export function RunsFigure() {
  const row = 22, arms = [['maml', 'all 1,761', ink.all, 'square'], ['free', 'free 40', ink.free, 'triangle'], ['code1', 'code of 1', ink.code, 'circle'], ['code2', 'code of 2', ink.code, 'circle'], ['code40', 'code of 40', ink.code, 'circle'], ['fixed2', 'fixed, 2', ink.other, 'diamond'], ['fixed40', 'fixed, 40', ink.other, 'diamond'], ['last2', 'last, 2', ink.last, 'circle']];
  return <Figure id="runs">
    <Canvas label="Error on new curves with five points after ten steps, one mark for each of ten training runs. One number is far worse than two. Close together are two numbers, forty numbers with a learned wiring, and two numbers with a random fixed wiring, at about 0.08. Forty numbers with a fixed wiring stand beside the forty free biases at about 0.16, twice the error. Two numbers in the last layer reach about 0.03. The learned curves are better than all of them." height={62 + row * arms.length} max={320}>
      {E => { const x0 = 82, x1 = E - 8, top = 22, bottom = top + row * arms.length, xs = v => x0 + (Math.log10(v) + 2.8) / 2.95 * (x1 - x0); return <g>
        <L plain c={ink.axis} p={[[x0, bottom], [x1, bottom]]} />
        {[0.01, 0.1, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), bottom], [xs(v), bottom + 3]]} /><T x={xs(v)} y={bottom + 14} c={ink.muted}>{v}</T></g>)}
        <T x={x1} y={bottom + 28} a="end" c={ink.muted}>error, 5 points</T>
        <L plain c={ink.truth} sw={1.8} dash="9 4" p={[[xs(LEVELS.curves), top - 6], [xs(LEVELS.curves), bottom]]} />
        {arms.map(([arm, name, c, shape], i) => { const y = top + row * (i + 0.5); return <g key={arm}><T x={2} y={y + 3.5} a="start" c={c}>{name}</T>
          {RUNS[arm].map((v, r) => <Mark key={r} x={xs(v)} y={y + ((r * 4) % 10 - 4.5) * 0.85} shape={shape} c={c} size={2.3} hollow />)}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one mark for each training run', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'learned curves from 10,000 past tasks, no network', line: true, dash: '9 4', c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 5: what the numbers say */

const HEIGHTS = [1.5, 3, 4.5], ARC = Array.from({ length: 25 }, (_, i) => Math.PI * i / 24), X10 = PLACES.slice(0, 10);
export const codeOf = (A, b) => codeSteps(NET, X10, X10.map(x => A * Math.sin(x - b)), ALPHA, 10)[10];
export function RingsFigure() {
  const rings = useMemo(() => HEIGHTS.map(A => ARC.map(b => codeOf(A, b))), []);
  return <Figure id="rings">
    <Canvas label="Left: curves of height 1.5, 3 and 4.5 with every shift from 0 to pi, drawn at the place A cos b, A sin b. They form three half rings. Right: the codes that ten steps find for the same curves. They again form three half rings, turned, mirrored and stretched." height={E => E / 2 + 44} max={330}>
      {E => { const w = E / 2 - 8, all = rings.flat(), lo = [0, 1].map(k => Math.min(...all.map(p => p[k]))), hi = [0, 1].map(k => Math.max(...all.map(p => p[k]))), span = Math.max(hi[0] - lo[0], hi[1] - lo[1]) * 1.12;
        const left = ([u, v]) => [w / 2 + u / 10 * w, 24 + w / 2 - (v - 2.25) / 10 * w], right = ([u, v]) => [E - w / 2 + (u - (lo[0] + hi[0]) / 2) / span * w, 24 + w / 2 - (v - (lo[1] + hi[1]) / 2) / span * w];
        return <g>
          <T x={w / 2} y={12} c={ink.text} b>the curves</T><T x={E - w / 2} y={12} c={ink.code} b>their codes</T>
          {[left, right].map((at, q) => <g key={q}><R x={q ? E - w : 0} y={20} w={w} h={w + 6} r={0} c={ink.axis} />
            {HEIGHTS.map((A, i) => { const pts = (q ? rings[i] : ARC.map(b => [A * Math.cos(b), A * Math.sin(b)])).map(at); return <g key={A}><L plain c={q ? ink.code : ink.truth} sw={1 + i * 0.9} p={pts} /><Mark x={pts[0][0]} y={pts[0][1]} shape="square" c={ink.dial2} size={2.6} /><Mark x={pts[24][0]} y={pts[24][1]} shape="triangle" c={ink.dial2} size={3} /></g>; })}
          </g>)}
          <T x={w / 2} y={w + 40} c={ink.muted}>A cos b, A sin b</T><T x={E - w / 2} y={w + 40} c={ink.muted}>z₁, z₂</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one height, every shift; thicker = higher (1.5, 3, 4.5)', line: true, c: ink.neutral }, { name: 'shift 0', shape: 'square', c: ink.dial2 }, { name: 'shift π', shape: 'triangle', c: ink.dial2 }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6: a first guess, then steps */

export function GuessFigure() {
  return <Figure id="guess">
    <Canvas label="From examples to weights. Every pair of examples is read, the readings are averaged into a first code. The code is a point in a plane. A shared table turns it into the weights of the last layer. The error on the examples moves the point, step by step, and new weights are written each time." height={284} max={300}>
      {E => { const m = E / 2, pts = [[-44, 14], [-18, -8], [14, 6], [42, -14]].map(([x, y]) => [m + x, 40 + y]), box = [m - 48, 104, 96, 62], z = [[m - 30, 150], [m - 8, 138], [m + 12, 128], [m + 26, 122]]; return <g>
        <T x={m} y={12} c={ink.text} b>examples, every pair read</T>
        {pts.flatMap((p, i) => pts.slice(i + 1).map((q, j) => <L key={`${i}${j}`} plain c={ink.guess} sw={0.9} dash="2 3" p={[p, q]} />))}{pts.map((p, i) => <Mark key={i} x={p[0]} y={p[1]} c={ink.truth} size={3.2} />)}
        <L c={ink.guess} sw={2} p={[[m, 64], [m, 98]]} /><T x={m + 8} y={84} a="start" c={ink.guess}>average</T>
        <R x={box[0]} y={box[1]} w={box[2]} h={box[3]} r={0} c={ink.axis} />
        {z.slice(1).map((p, i) => <L key={i} c={ink.code} sw={2} head={5} p={[z[i], p]} />)}<Mark x={z[0][0]} y={z[0][1]} shape="diamond" c={ink.guess} size={3.6} />
        <T x={box[0] - 6} y={132} a="end" c={ink.code} b>code</T><T x={box[0] - 6} y={146} a="end" c={ink.code} b>plane</T>
        <L c={ink.neutral} sw={2} p={[[m, 170], [m, 204]]} /><T x={m + 8} y={190} a="start" c={ink.neutral}>shared table</T>
        {[-36, -24, -12, 0, 12, 24, 36].map((x, i) => <L key={x} plain c={ink.neutral} sw={[1, 2.6, 1.6, 3, 1, 2, 1.4][i]} p={[[m + x, 212], [m, 246]]} />)}<C x={m} y={248} r={5} c={ink.neutral} />
        <T x={m} y={268} c={ink.text} b>last-layer weights</T>
        <L c={ink.code} sw={2} dash="6 4" p={[[m + 44, 232], [E - 16, 232], [E - 16, 136], [m + 54, 136]]} /><T x={E - 2} y={248} a="end" c={ink.code}>error</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'first guess', shape: 'diamond', c: ink.guess }, { name: 'steps on the code', line: true, c: ink.code }]} />
  </Figure>;
}

export const shown = v => fixed(v, v < 0.01 ? 4 : 3);
