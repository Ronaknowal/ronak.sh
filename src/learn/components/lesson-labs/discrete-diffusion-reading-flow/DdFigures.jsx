import { Canvas, Figure, Key, L, R, T, Waiting, ink, num, useSaved } from './DdShared.jsx';
import { HAND, oneStep, product } from '../../../data/discrete-diffusion-models.js';

/* Static drawings of the discrete-diffusion lesson. The matrices are computed by
 * discrete-diffusion-models.js; plotted results are read from the programmes' saved files. */

/** Two decimals without the leading zero: 0.28 → ".28"; 0 → "0"; 1 → "1". */
const short = v => (v < 0.005 ? '0' : v > 0.995 ? '1' : v.toFixed(2).slice(1));

/* ------------------------------------------------------------ section 2: matrices as grids */

function Matrix({ x, y, M, title, names, cell = 24, trace, c }) {
  return <g>
    <T x={x + 14 + M.length * cell / 2} y={y - 18} c={c}>{title}</T>
    {names.map((n, j) => <T key={`c${n}`} x={x + 14 + (j + 0.5) * cell} y={y - 5} c={ink.muted}>{n}</T>)}
    {M.map((row, i) => <g key={i}>
      <T x={x + 9} y={y + i * 18 + 12.6} a="end" c={ink.muted}>{names[i]}</T>
      {row.map((v, j) => <g key={j}>
        <R x={x + 14 + j * cell} y={y + i * 18} w={cell} h={18} r={0} c={trace(i, j) ? ink.probe : ink.axis} sw={trace(i, j) ? 2 : 1} fill={c} o={0.06 + 0.5 * v} />
        <T x={x + 14 + (j + 0.5) * cell} y={y + i * 18 + 12.6} c={v < 0.005 ? ink.muted : ink.text}>{short(v)}</T>
      </g>)}
    </g>)}
  </g>;
}

export function MatrixFigure() {
  return <Figure id="dd-matrices">
    {['uniform', 'mask'].map(kind => {
      const A = oneStep(0.7, kind), B = oneStep(0.4, kind), C = product(A, B), n = A.length, cell = 24;
      const names = ['s', 'o', 'r', 'M'].slice(0, n), c = kind === 'uniform' ? ink.noise : ink.neutral;
      const label = kind === 'uniform' ? 'uniform corruption' : 'absorbing (mask) corruption';
      const w = 14 + n * cell, h = n * 18;
      return <Canvas key={kind} max={370} height={E => (E >= 3 * w + 30 ? h + 52 : 2 * (h + 34) + 22)}
        label={`Three grids of probabilities for ${label} with the words small, old, red${n === 4 ? ' and MASK' : ''}: the first step ${JSON.stringify(A.map(r => r.map(v => Number(v.toFixed(2)))))} times the second step ${JSON.stringify(B.map(r => r.map(v => Number(v.toFixed(2)))))} equals both steps together ${JSON.stringify(C.map(r => r.map(v => Number(v.toFixed(2)))))}. White frames mark the row for red.`}>
        {E => { const wide = E >= 3 * w + 30, x0 = wide ? (E - 3 * w - 30) / 2 : (E - 2 * w - 14) / 2, y = 48;
          const x2 = wide ? x0 + 2 * w + 30 : x0 + (2 * w + 14 - w) / 2, y2 = wide ? y : y + h + 34;
          const row = i => i === 2;
          return <g>
            <T x={2} y={12} a="start" c={c}>{label}</T>
            <Matrix x={x0} y={y} M={A} title="step 1" names={names} trace={row} c={c} />
            <T x={x0 + w + 8} y={y + h / 2 + 4} c={ink.text}>×</T>
            <Matrix x={x0 + w + 14} y={y} M={B} title="step 2" names={names} trace={() => false} c={c} />
            <T x={wide ? x0 + 2 * w + 23 : x2 - 10} y={y2 + h / 2 + 4} c={ink.text}>=</T>
            <Matrix x={x2} y={y2} M={C} title="both steps" names={names} trace={row} c={c} />
          </g>; }}
      </Canvas>;
    })}
  </Figure>;
}

/* ------------------------------------------------------------ section 3: one step back by Bayes' rule */

function Back({ kind }) {
  const A = oneStep(0.7, kind), B = oneStep(0.4, kind), n = A.length, seen = kind === 'uniform' ? 1 : 3;
  const joint = A[2].map((v, k) => v * B[k][seen]), total = joint.reduce((a, b) => a + b, 0);
  return <Canvas max={330} height={52 + n * 26 + 8}
    label={`${kind === 'uniform' ? 'Uniform' : 'Absorbing'} corruption. At one side the known word red, at the other the observed ${HAND[seen]} after two steps, and between them the possible words after one step. ${HAND.slice(0, n).map((w, k) => `Through ${w}: ${num(A[2][k], 2)} times ${num(B[k][seen], 2)} is ${num(joint[k], 2)}, a share of ${num(joint[k] / total, 3)}`).join('. ')}.`}>
    {E => { const y = k => 60 + k * 26, mid = E / 2 - 4, left = 34, right = E - 40, top = 44, yc = y((n - 1) / 2);
      return <g>
        <T x={2} y={12} a="start" c={kind === 'uniform' ? ink.noise : ink.neutral}>{kind === 'uniform' ? 'uniform: red became old' : 'absorbing: red became MASK'}</T>
        <T x={16} y={top - 14} c={ink.muted}>x₀</T><T x={mid} y={top - 14} c={ink.muted}>x₁ ?</T><T x={right + 20} y={top - 14} c={ink.muted}>x₂</T>
        <R x={2} y={yc - 9} w={30} h={18} c={ink.input} /><T x={17} y={yc + 3.6} c={ink.input}>red</T>
        <R x={right + 2} y={yc - 9} w={34} h={18} c={kind === 'uniform' ? ink.noise : ink.neutral} dash={kind === 'uniform' ? undefined : '3 2'} /><T x={right + 19} y={yc + 3.6} c={ink.text}>{HAND[seen]}</T>
        {joint.map((v, k) => { const on = v > 1e-9, c = on ? ink.computed : ink.axis;
          return <g key={k}>
            <L plain c={c} sw={on ? 1 + 4 * v / total : 1} dash={on ? undefined : '2 3'} p={[[left, yc], [mid - 19, y(k)]]} />
            <L plain c={c} sw={on ? 1 + 4 * v / total : 1} dash={on ? undefined : '2 3'} p={[[mid + 19, y(k)], [right, yc]]} />
            <R x={mid - 18} y={y(k) - 9} w={36} h={18} c={c} fill={ink.fill} /><T x={mid} y={y(k) + 3.6} c={on ? ink.text : ink.muted}>{HAND[k]}</T>
          </g>; })}
      </g>; }}
  </Canvas>;
}
const products = kind => {
  const A = oneStep(0.7, kind), B = oneStep(0.4, kind), seen = kind === 'uniform' ? 1 : 3;
  const joint = A[2].map((v, k) => v * B[k][seen]), total = joint.reduce((a, b) => a + b, 0);
  return { rows: joint.map((v, k) => [HAND[k], num(A[2][k], 2), num(B[k][seen], 2), v, v / total]), total };
};
export { products };
export function PosteriorFigure() {
  return <Figure id="dd-posterior"><Back kind="uniform" /><Back kind="mask" /></Figure>;
}

/* ------------------------------------------------------------ section 5: the bound against the number of steps */

/* Printed by exact_bounds.py: steps, bound in bits, share of sentences that keep the rules. */
export const STEP_TABLE = [[1, 12.1003, 0.0826], [2, 9.9037, 0.3942], [3, 9.2328, 0.5599], [4, 8.9087, 0.6559], [8, 8.4371, 0.8172], [16, 8.2077, 0.9059], [32, 8.0946, 0.9522], [64, 8.0385, 0.976], [256, 7.9966, 0.994]];

export function StepsFigure() {
  return <Figure id="dd-steps">
    <Canvas max={350} height={246} label={`Two curves against the number of steps T, from 1 to 256 on a doubling scale. Upper: the bound of the best denoiser falls from 12.10 bits at one step through 8.91 at four to 8.00 at 256, towards the entropy of the language, 7.98 bits, a white dashed line. Lower: the share of generated sentences that keep the rules rises from 0.08 through 0.66 to 0.99.`}>
      {E => { const left = 30, right = E - 10, px = t => left + 6 + Math.log2(t) / 8 * (right - left - 12);
        const panel = (top, bottom, lo, hi, ticks, pick, c, title) => { const py = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
          return <g>
            <T x={2} y={top - 9} a="start" c={c}>{title}</T>
            <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
            {ticks.map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T>)}
            {c === ink.computed && <L plain c={ink.exact} dash="5 4" sw={1.4} p={[[left, py(7.9826)], [right, py(7.9826)]]} />}
            <L plain c={c} sw={2} p={STEP_TABLE.map(r => [px(r[0]), py(pick(r))])} />
            {STEP_TABLE.map(r => <R key={r[0]} x={px(r[0]) - 2} y={py(pick(r)) - 2} w={4} h={4} r={2} c={c} fill={c} />)}
          </g>; };
        return <g>
          {panel(24, 104, 7.5, 12.5, [8, 10, 12], r => r[1], ink.computed, 'bound, bits per sentence')}
          {panel(136, 206, 0, 1, [0, 0.5, 1], r => r[2], ink.param, 'share that keeps the rules')}
          {[1, 4, 16, 64, 256].map(t => <T key={t} x={px(t)} y={220} c={ink.muted}>{String(t)}</T>)}
          <T x={(left + right) / 2} y={236} c={ink.muted}>steps T</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'entropy of the language, 7.98 bits', line: true, c: ink.exact, dash: '5 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: four networks on one scale */

const rows = [
  ['next token', 'exact', 'next token', ink.linear, 'exact'],
  ['masked, weight 1/rate', 'exact', 'masked, 1/rate', ink.computed, 'exact'],
  ['masked, weight 1/rate', 'bound', 'masked, 1/rate', ink.computed, 'bound'],
  ['masked, no weight', 'bound', 'masked, no weight', ink.param, 'bound'],
  ['always 15% hidden', 'bound', 'always 15%', ink.backward, 'bound'],
];
export function LikelihoodFigure() {
  const { data, error } = useSaved('toy-results.json');
  if (!data) return <Waiting error={error} what="saved toy results" />;
  const value = (kind, field) => data.runs.filter(r => r.kind === kind).map(r => r[field] - data.entropy);
  const all = rows.flatMap(([kind, field]) => value(kind, field)), hi = Math.max(...all) * 1.05;
  const ticks = [0, 0.01, 0.02, 0.03, 0.04, 0.05].filter(v => v <= hi);
  return <Figure id="dd-likelihood">
    <Canvas max={360} height={24 + rows.length * 32 + 34} label={`Bits per sentence above the entropy of the language, three training seeds each. ${rows.map(([kind, field, name, , what]) => `${name}, ${what}: ${value(kind, field).map(v => num(v, 3)).join(', ')}`).join('. ')}.`}>
      {E => { const left = 8, right = E - 10, bottom = 24 + rows.length * 32, px = v => left + 4 + v / hi * (right - left - 4);
        return <g>
          <T x={2} y={12} a="start" c={ink.text}>bits above the entropy</T>
          {ticks.map((v, j) => <g key={v}>{rows.map((r, i) => <L key={i} plain c={ink.axis} sw={1} p={[[px(v), 24 + i * 32 + 18], [px(v), 24 + i * 32 + 24]]} />)}{j % 2 === 0 && <T x={px(v)} y={bottom + 14} c={ink.muted}>{String(v)}</T>}</g>)}
          <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
          {rows.map(([kind, field, name, c, what], i) => { const y = 24 + i * 32;
            return <g key={i}><T x={left} y={y + 11} a="start" c={c}>{`${name}, ${what}`}</T>
              <L plain c={ink.axis} sw={1} p={[[left, y + 21], [right, y + 21]]} />
              {value(kind, field).map((v, j) => (what === 'exact'
                ? <R key={j} x={px(v) - 3.5} y={y + 17.5} w={7} h={7} r={3.5} c={c} fill={c} />
                : <R key={j} x={px(v) - 3.5} y={y + 17.5} w={7} h={7} r={0} c={c} fill={ink.ground} sw={2} />))}
            </g>; })}
          <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>0 is the entropy, 7.98 bits</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'exact likelihood', shape: 'circle', c: ink.neutral }, { name: 'upper bound', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9: what each call computes */

const PROMPT = 4, ANSWER = 8;
const plans = [
  { name: 'next token, with a cache', c: ink.linear, calls: Array.from({ length: 8 }, (_, i) => ({ read: i === 0 ? [0, 1, 2, 3] : [PROMPT + i - 1], write: [PROMPT + i] })) },
  { name: 'masked, 4 calls, whole sequence', c: ink.computed, calls: [[2, 5], [0, 6], [1, 7], [3, 4]].map(w => ({ read: Array.from({ length: 12 }, (_, i) => i), write: w.map(i => PROMPT + i) })) },
  { name: 'masked in 2 blocks, 4 calls', c: ink.param, calls: [[1, 2], [0, 3], [5, 6], [4, 7]].map((w, i) => ({ read: Array.from({ length: 12 }, (_, j) => j), write: w.map(j => PROMPT + j), late: i < 2 })) },
];
export function CallsFigure() {
  return <Figure id="dd-calls">
    {plans.map(({ name, c, calls }) => { const work = calls.reduce((a, r) => a + r.read.length, 0);
      return <Canvas key={name} max={320} height={36 + calls.length * 15 + 6}
        label={`${name}: ${calls.length} network calls for a prompt of ${PROMPT} tokens and an answer of ${ANSWER}. ${calls.map((r, i) => `Call ${i + 1} computes ${r.read.length} positions and writes answer token${r.write.length > 1 ? 's' : ''} ${r.write.map(w => w - PROMPT + 1).join(' and ')}`).join('. ')}. ${work} positions computed in all.`}>
        {E => { const x0 = 44, cell = Math.min(20, (E - x0 - 4) / 12);
          return <g>
            <T x={2} y={12} a="start" c={c}>{name}</T>
            <T x={x0 + 2 * cell} y={28} c={ink.muted}>prompt</T><T x={x0 + 8 * cell} y={28} c={ink.muted}>answer</T>
            {calls.map((r, i) => { const y = 33 + i * 15;
              return <g key={i}>
                <T x={38} y={y + 10} a="end" c={ink.muted}>{`call ${i + 1}`}</T>
                {Array.from({ length: 12 }, (_, j) => { const read = r.read.includes(j), write = r.write.includes(j);
                  return <R key={j} x={x0 + j * cell} y={y} w={cell - 1.5} h={12.5} r={1} c={write ? ink.probe : read ? c : '#2b2824'} fill={read ? c : ink.ground} o={read ? 0.4 : 1} sw={write ? 2 : 1} />; })}
              </g>; })}
          </g>; }}
      </Canvas>; })}
    <Key items={[{ name: 'position computed in this call', shape: 'square', c: ink.neutral }, { name: 'token written in this call (white frame)', shape: 'square', c: ink.probe, hollow: true }]} />
  </Figure>;
}
export const callWork = plans.map(({ name, calls }) => [name, calls.length, calls.reduce((a, r) => a + r.read.length, 0)]);
