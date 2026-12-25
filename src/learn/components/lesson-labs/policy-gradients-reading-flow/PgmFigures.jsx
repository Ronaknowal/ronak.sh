import { Bar, C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink, num } from './PgmShared.jsx';
import { corridors } from '../../../data/policy-gradients-model.js';

/* Drawings of the policy gradient lesson. Every one fits the narrowest column (236 units). */

export const signed = (v, d) => (Math.abs(v) < 0.5 * 10 ** -d ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}`);

/* ------------------------------------------------------- the corridors */

export function CorridorFigure() {
  return <Figure id="corridors"><Canvas label="Five places in a row: west end, west corridor, middle room, east corridor, east end. The dock is below the middle room. The camera pictures of the two corridors are the same. Eight of ten episodes start in the west corridor, two of ten in the east one." height={146} max={330}>
    {E => {
      const k = (E - 8) / 228, w = [34, 54, 52, 54, 34].map(v => v * k), xs = [4];
      w.forEach((v, i) => xs.push(xs[i] + v));
      const names = [['west', 'end'], ['west', 'corridor'], ['middle', 'room'], ['east', 'corridor'], ['east', 'end']], y = 22, h = 44;
      const hall = (x, width, c) => { const m = x + width / 2, a = 8, b = 7; return <g>
        <R x={x} y={y} w={width} h={h} r={0} c={c} sw={2.2} fill={ink.fill} /><R x={m - a} y={y + h / 2 - b} w={2 * a} h={2 * b} r={0} c={ink.neutral} />
        {[[x, y, m - a, y + h / 2 - b], [x + width, y, m + a, y + h / 2 - b], [x, y + h, m - a, y + h / 2 + b], [x + width, y + h, m + a, y + h / 2 + b]].map(([x1, y1, x2, y2], i) => <L key={i} plain c={ink.muted} sw={1.2} p={[[x1, y1], [x2, y2]]} />)}</g>; };
      const wall = (x, width) => <g><R x={x} y={y} w={width} h={h} r={0} fill={ink.fill} />{[1, 2, 3].map(i => <L key={i} plain sw={1} c={ink.axis} p={[[x, y + i * h / 4], [x + width, y + i * h / 4]]} />)}{[0, 1, 2, 3].map(i => <L key={i} plain sw={1} c={ink.axis} p={[[x + width * (i % 2 ? 0.33 : 0.66), y + i * h / 4], [x + width * (i % 2 ? 0.33 : 0.66), y + (i + 1) * h / 4]]} />)}</g>;
      const mid = xs[2] + w[2] / 2;
      return <g>
        <T x={xs[1] + w[1] / 2} y={13} c={ink.west}>start 0.8</T><T x={xs[3] + w[3] / 2} y={13} c={ink.east}>start 0.2</T>
        {wall(xs[0], w[0])}{hall(xs[1], w[1], ink.west)}<R x={xs[2]} y={y} w={w[2]} h={h} r={0} fill={ink.fill} />{hall(xs[3], w[3], ink.east)}{wall(xs[4], w[4])}
        {names.map((n, i) => (i === 2 ? null : n.map((t, j) => <T key={t + j} x={xs[i] + w[i] / 2} y={y + h + 14 + j * 12} c={i === 1 ? ink.west : i === 3 ? ink.east : ink.muted}>{t}</T>)))}
        <T x={mid} y={y + 16}>middle</T><T x={mid} y={y + 29}>room</T>
        <L c={ink.text} p={[[mid, y + h + 2], [mid, 110]]} /><R x={mid - 26} y={112} w={52} h={24} c={ink.text} sw={2} fill={ink.fill} /><T x={mid} y={127.6} c={ink.text} b>dock</T>
      </g>; }}
  </Canvas></Figure>;
}

/** J over p. Marks: [{ p, c, shape, hollow }]. The vertical scale follows the curve. */
export function Hill({ E, gamma = 1, share = 0.8, marks = [], h = 144 }) {
  const J = p => corridors(p, gamma, share).J, ends = [J(1e-6), J(1 - 1e-6)];
  const steps = Array.from({ length: 197 }, (_, i) => 0.01 + i * 0.005), best = Math.max(...steps.map(J), ends[1]);
  const lo = Math.max(-10, Math.min(...ends)), pad = (best - lo) * 0.12, top = best + pad, bottom = lo - pad / 2;
  const x0 = 40, x = p => x0 + p * (E - x0 - 10), y = v => 20 + (top - v) / (top - bottom) * (h - 20);
  const all = [1e-6, ...steps, 1 - 1e-6], inside = all.filter(p => J(p) >= lo - 1e-9);
  const span = best - lo, d = [0.1, 0.2, 0.5, 1, 2].find(t => span / t <= 4.2) ?? 2, ticks = [];
  for (let t = Math.ceil(lo / d - 1e-9) * d; t <= best + 1e-9; t += d) ticks.push(t);
  return <g>
    <T x={2} y={11} a="start">J, expected return</T>
    {ticks.map(t => <g key={t}><L plain sw={0.8} c={ink.axis} p={[[x0, y(t)], [E - 8, y(t)]]} /><T x={x0 - 5} y={y(t) + 3.6} a="end">{d < 1 ? fixed(t, 1) : num(t)}</T></g>)}
    <L plain sw={2.6} c={ink.text} p={inside.map(p => [x(p), y(J(p))])} />
    {marks.map((m, i) => <Mark key={i} x={x(m.p)} y={y(Math.max(lo, J(Math.min(1 - 1e-6, m.p))))} shape={m.shape} c={m.c} hollow={m.hollow} size={5} />)}
    <L plain c={ink.axis} p={[[x0, h + 2], [E - 8, h + 2]]} />
    {[0, 0.5, 1].map(p => <T key={p} x={x(p) - (p === 1 ? 3 : 0)} y={h + 15}>{num(p)}</T>)}
    <T x={(x0 + E) / 2} y={h + 30}>p, chance of going east</T>
  </g>;
}

export function HillFigure() {
  return <Figure id="hill"><Canvas label="The expected return J against p. It falls without limit near p = 0 and p = 1. At p = 0.5 it is −4. It is highest, −3.6, at p = 0.667." height={178} max={330}>
    {E => <Hill E={E} marks={[{ p: 0.5, c: ink.guess, shape: 'square', hollow: true }, { p: 2 / 3, c: ink.real, shape: 'diamond' }]} />}
  </Canvas><Key items={[{ name: 'a fair coin: −4', shape: 'square', c: ink.guess, hollow: true }, { name: 'the best p, 0.667: −3.6', shape: 'diamond', c: ink.real }]} /></Figure>;
}

/* ------------------------------------------------------- one decision */

export const patternColours = [ink.west, ink.east, ink.third];
export function PushFigure() {
  const pi = [0.6, 0.3, 0.1], r = [1, 2, 6];
  return <Figure id="pushes"><Canvas label="Three logits. Each gets three pushes, already multiplied by how often they happen. Logit 1: +0.24, −0.36, −0.36, together −0.48. Logit 2: −0.18, +0.42, −0.18, together +0.06. Logit 3: −0.06, −0.06, +0.54, together +0.42." height={203} max={330}>
    {E => { const mid = E * 0.56, k = (E * 0.4) / 0.6; return <g>
      <L plain c={ink.axis} p={[[mid, 4], [mid, 178]]} />
      {[0, 1, 2].map(i => { let at = 0; const y0 = 16 + i * 60, sum = pi[i] * (r[i] - 1.8); return <g key={i}><T x={2} y={y0 + 1} a="start" c={patternColours[i]} b>logit {i + 1}</T>
        {[0, 1, 2].map(a => { const v = pi[a] * r[a] * ((a === i ? 1 : 0) - pi[i]), y = y0 + 6 + a * 10, from = at; at += v; return <L key={a} sw={3.4} c={patternColours[a]} head={6} p={[[mid + from * k, y], [mid + at * k, y]]} />; })}
        <L plain sw={3} c={ink.text} p={[[mid + sum * k, y0 + 21], [mid + sum * k, y0 + 37]]} /><Tc x={mid + sum * k + (sum < 0 ? 5 : 6)} y={y0 + 41} a="start" hi={E - 2} c={ink.text} b>{signed(sum, 2)}</Tc></g>; })}
      <T x={mid} y={189}>0</T><T x={mid} y={201}>push on the logit</T></g>; }}
  </Canvas><Key items={[1, 2, 3].map(i => ({ name: `from drawing pattern ${i}`, line: true, c: patternColours[i - 1] }))} /></Figure>;
}

/* ------------------------------------------------------- the networks */

const Net = ({ x, y, out, c = ink.line, w = 62 }) => {
  const col = (cx, n, gap) => Array.from({ length: n }, (_, i) => [cx, y + (i - (n - 1) / 2) * gap]);
  const a = col(x, 4, 13), b = col(x + w / 2, 5, 12), d = col(x + w, out, 24);
  return <g>{[[a, b], [b, d]].flatMap(([p, q], j) => p.flatMap((s, i) => q.map((t, m) => <L key={`${j}${i}${m}`} plain sw={0.7} c={ink.axis} p={[s, t]} />)))}
    {[...a, ...b, ...d].map(([cx, cy], i) => <C key={i} x={cx} y={cy} r={3.6} c={c} />)}</g>;
};
export function SoftmaxFigure() {
  return <Figure id="softmax-policy"><Canvas label="A policy network. An observation of four numbers goes through the layers to two logits, 0.2 and 1.0. The softmax turns them into chances, 0.31 and 0.69. One action is drawn: right." height={122} max={330}>
    {E => { const k = (E - 236) / 3, xl = 14, xo = xl + 62, xs = xo + 44 + k, xb = xs, wide = 54; return <g>
      <Net x={xl} y={56} out={2} c={ink.neutral} />
      <T x={xo + 8} y={47.6} a="start" c={ink.west}>0.2</T><T x={xo + 8} y={71.6} a="start" c={ink.east}>1.0</T>
      <L p={[[xo + 32, 56], [xb + 2, 56]]} />
      <Bar x={xb + 8} y={36} w={wide * 0.31} h={14} c={ink.west} /><Bar x={xb + 8} y={62} w={wide * 0.69} h={14} c={ink.east} />
      <T x={xb + 12 + wide * 0.31} y={47} a="start" c={ink.west}>0.31</T><T x={xb + 12 + wide * 0.69} y={73} a="start" c={ink.east}>0.69</T>
      <T x={2} y={11} a="start">observation</T><T x={xb + 8} y={27} a="start" c={ink.text}>chances</T>
      <L p={[[xb + 34, 80], [xb + 34, 96]]} c={ink.east} /><T x={xb + 34} y={108} c={ink.east} b>draw: right</T>
      <T x={xo} y={96} >logits</T>
    </g>; }}
  </Canvas></Figure>;
}

const bell = (a, mu, s) => Math.exp(-0.5 * ((a - mu) / s) ** 2) / s;
export function BellFigure() {
  const mu = 1, s = 0.5, step = 0.1, mu2 = mu + step * 4.896, s2 = s * Math.exp(step * 0.8976);
  return <Figure id="bell"><Canvas label={`A Gaussian policy over the dose, mean 1 and spread 0.5. The drawn dose is 1.6, to the right of the mean and a little more than one spread away. After one step the mean is ${fixed(mu2, 2)} and the spread ${fixed(s2, 2)}. The best dose, 3, is further right.`} height={150} max={330}>
    {E => { const x = a => 8 + (a + 0.8) / 4.6 * (E - 16), y = v => 116 - v * 44, line = (m, q) => Array.from({ length: 121 }, (_, i) => -0.8 + i * 4.6 / 120).map(a => [x(a), y(bell(a, m, q))]); return <g>
      <L plain c={ink.axis} p={[[4, 116], [E - 4, 116]]} />
      <L plain sw={2.4} c={ink.west} p={line(mu, s)} /><L plain sw={2.4} c={ink.east} dash="5 3" p={line(mu2, s2)} />
      <L plain sw={1.6} c={ink.text} p={[[x(1.6), 116], [x(1.6), y(bell(1.6, mu, s))]]} /><Mark x={x(1.6)} y={116} c={ink.text} size={4} />
      <L plain sw={1.6} dash="2 3" c={ink.muted} p={[[x(3), 116], [x(3), 40]]} /><T x={x(3)} y={34} c={ink.muted}>best dose</T>
      {[0, 1, 2, 3].map(a => <T key={a} x={x(a)} y={131}>{a}</T>)}<T x={E / 2} y={146}>amount of soap, a</T><T x={2} y={11} a="start">height: how often drawn</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'policy: mean 1, spread 0.5', line: true, c: ink.west }, { name: `after one step: ${fixed(mu2, 2)} and ${fixed(s2, 2)}`, line: true, dash: '5 3', c: ink.east }, { name: 'the drawn dose, 1.6', shape: 'circle', c: ink.text }]} /></Figure>;
}

/* ------------------------------------------------------- episodes */

export function EpisodeFigure() {
  const places = [['west', 'corr.'], ['west', 'end'], ['west', 'corr.'], ['middle', 'room'], ['dock', '']], moves = ['west', 'back', 'east', 'down'];
  return <Figure id="episode"><Canvas label="One episode: west corridor, a move west to the west end, back to the west corridor, east to the middle room, down to the dock. Each move costs 1. The first choice is followed by a return of −4. The second choice is followed by −2, but the whole episode has −4." height={196} max={330}>
    {E => { const xs = [0, 1, 2, 3, 4].map(i => 19 + i * (E - 38) / 4), br = (a, b, y, c, dash) => <L plain sw={2.2} c={c} dash={dash} p={[[xs[a], y - 5], [xs[a], y], [xs[b], y], [xs[b], y - 5]]} />; return <g>
      {places.map((n, i) => <g key={i}><T x={xs[i]} y={12} c={i === 0 || i === 2 ? ink.west : ink.neutral} b={i === 0 || i === 2}>{n[0]}</T>{n[1] && <T x={xs[i]} y={24} c={i === 0 || i === 2 ? ink.west : ink.neutral}>{n[1]}</T>}</g>)}
      {moves.map((m, i) => { const choice = i === 0 || i === 2, hue = i ? ink.east : ink.west; return <g key={i}><L sw={choice ? 2.6 : 1.4} c={choice ? hue : ink.line} head={5} p={[[xs[i] + 3, 36], [xs[i + 1] - 3, 36]]} /><T x={(xs[i] + xs[i + 1]) / 2} y={51} c={choice ? hue : ink.muted} b={choice}>{m}</T><T x={(xs[i] + xs[i + 1]) / 2} y={64}>−1</T></g>; })}
      <T x={2} y={90} a="start" c={ink.text} b>first choice</T>{br(0, 4, 104, ink.real)}<T x={E - 4} y={90} a="end" c={ink.real}>follows: −4</T>
      <T x={2} y={130} a="start" c={ink.text} b>second choice</T>{br(2, 4, 144, ink.real)}<T x={E - 4} y={130} a="end" c={ink.real}>follows: −2</T>
      {br(0, 4, 172, ink.muted, '4 3')}<T x={E / 2} y={188} c={ink.muted}>whole episode: −4</T>
    </g>; }}
  </Canvas></Figure>;
}

export function VisitsFigure() {
  return <Figure id="visits"><Canvas label="The slope as areas. West corridor: 1.6 visits wide, push +1 high, area +1.6. East corridor: 0.4 visits wide, push −1, area −0.4. Together +1.2." height={150} max={320}>
    {E => { const x0 = 60, k = (E - x0 - 60) / 2, y0 = 66, u = 44; return <g>
      <Bar x={x0} y={y0 - u} w={1.6 * k} h={u} c={ink.west} /><Bar x={x0 + 1.6 * k} y={y0} w={0.4 * k} h={u} c={ink.east} />
      <L plain c={ink.axis} p={[[x0 - 4, y0], [E - 6, y0]]} />
      <T x={x0 - 8} y={y0 - u + 5} a="end">+1</T><T x={x0 - 8} y={y0 + 3.6} a="end">0</T><T x={x0 - 8} y={y0 + u + 3} a="end">−1</T><T x={2} y={11} a="start">push</T>
      <T x={x0 + 0.8 * k} y={y0 - u / 2 + 4} c={ink.text} b>+1.6</T><T x={x0 + 2 * k + 6} y={y0 + u / 2 + 4} a="start" c={ink.east} b>−0.4</T>
      <T x={x0 + 0.8 * k} y={y0 + 14} c={ink.west}>1.6 visits</T><T x={x0 + 1.8 * k} y={y0 - 6} c={ink.east}>0.4</T>
      <T x={x0 + 0.8 * k} y={126} c={ink.west}>west</T><T x={x0 + 0.8 * k} y={138} c={ink.west}>corridor</T><T x={x0 + 1.8 * k} y={126} c={ink.east}>east</T><T x={x0 + 1.8 * k} y={138} c={ink.east}>corridor</T>
    </g>; }}
  </Canvas></Figure>;
}

export function UnrollFigure() {
  return <Figure id="unroll"><Canvas label="Boxes inside boxes. The slope of the value at the start holds a push for the choice now, with weight 1, and gamma times the slope at the next state. That slope holds its own push and gamma times the slope after it, and so on. The pushes get the weights 1, gamma, gamma squared." height={150} max={330}>
    {E => { const rows = ['1', 'γ', 'γ²'], w = (E - 14) / 3.5; return <g>
      {rows.map((g, i) => { const x = 3 + i * (w + 2), y = 4 + i * 12, W = E - 3 - i * 4 - x, H = 112 - i * 24; return <g key={g}><R x={x} y={y} w={W} h={H} c={ink.neutral} dash={i ? '4 3' : undefined} fill={ink.fill} />
        <T x={x + 6} y={y + 14} a="start" c={ink.text}>{['slope now', 'next', 'after'][i]}</T>
        <Bar x={x + 6} y={62} w={w - 12} h={13} c={ink.real} /><T x={x + w / 2} y={56} c={ink.real}>push</T></g>; })}
      <T x={E - 16} y={73} c={ink.muted} b>…</T>
      {rows.map((g, i) => <g key={g}><L plain sw={1} c={ink.axis} p={[[3 + i * (w + 2) + w / 2, 118], [3 + i * (w + 2) + w / 2, 126]]} /><T x={3 + i * (w + 2) + w / 2} y={138} c={ink.real} b>{i ? `× ${g}` : '× 1'}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function SquareFigure() {
  const sides = [['with gamma^t', [0.062, 0.169, -0.169, -0.062], 'sum 0', ink.neutral], ['without', [0.062, 0.338, -0.169, -0.124], 'sum +0.107', ink.warn]];
  return <Figure id="square"><Canvas label="Two walks around the same square of settings, at gamma 0.5. With gamma to the t the four sides add 0.062, 0.169, −0.169 and −0.062: sum 0. Without it they add 0.062, 0.338, −0.169 and −0.124: sum 0.107." height={148} max={330}>
    {E => { const w = E / 2, a = 104; return <g>{sides.map(([name, v, sum, c], i) => { const x = i * w + (w - a) / 2, y = 24, col = q => (q > 0 ? ink.real : ink.guess); return <g key={name}>
      <T x={i * w + w / 2} y={11} c={ink.text} b>{name === 'without' ? 'without γᵗ' : 'with γᵗ'}</T>
      <L sw={2.4} c={col(v[0])} p={[[x, y + a], [x + a, y + a]]} /><L sw={2.4} c={col(v[1])} p={[[x + a, y + a], [x + a, y]]} /><L sw={2.4} c={col(v[2])} p={[[x + a, y], [x, y]]} /><L sw={2.4} c={col(v[3])} p={[[x, y], [x, y + a]]} />
      <T x={x + a / 2} y={y + a - 8} c={col(v[0])}>{signed(v[0], 3)}</T><T x={x + a - 7} y={y + 38} a="end" c={col(v[1])}>{signed(v[1], 3)}</T><T x={x + a / 2} y={y + 17} c={col(v[2])}>{signed(v[2], 3)}</T><T x={x + 7} y={y + 76} a="start" c={col(v[3])}>{signed(v[3], 3)}</T>
      <T x={x + a / 2} y={y + 58} c={c} b>{sum}</T><T x={x + a / 2} y={y + a + 14}>θ₁ across, θ₂ up</T>
    </g>; })}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- actor and critic */

export const spreads = [['whole return', 8.28], ['reward to go', 6.21], ['to go minus v', 3.82], ['one step minus v', 2.14]];
export function SpreadFigure() {
  return <Figure id="spreads"><Canvas label="Spread of the gradient estimate from one episode, around the same average 1.2. Whole return 8.28, reward to go 6.21, reward to go minus v 3.82, one step and then v, minus v: 2.14." height={158} max={330}>
    {E => { const mid = E * 0.46, k = (E * 0.44) / 8.4; return <g>
      {spreads.map(([n, s], i) => { const y = 14 + i * 34; return <g key={n}><T x={2} y={y} a="start" c={ink.text}>{n}</T><Bar x={mid - s * k} y={y + 5} w={2 * s * k} h={11} c={i < 3 ? ink.real : ink.guess} striped={i === 3} /><T x={E - 2} y={y} a="end" c={ink.neutral}>{fixed(s, 2)}</T></g>; })}
      <L plain sw={2} c={ink.text} p={[[mid, 17], [mid, 138]]} /><T x={mid} y={152}>1.2, the average</T></g>; }}
  </Canvas><Key items={[{ name: 'bar: one spread to each side of the average', shape: 'square', c: ink.real }, { name: 'striped: uses a value for the rest', striped: true, c: ink.guess }]} /></Figure>;
}

export function ActorCriticFigure() {
  return <Figure id="actor-critic"><Canvas label="The loop of actor and critic. The world sends the state to the actor and to the critic. The actor sends an action to the world. The world sends a reward to the TD error, and the critic sends its values V of this state and the next. The TD error then changes both the actor and the critic." height={206} max={330}>
    {E => { const xw = E / 2, xa = 42, xc = E - 42, box = (x, y, w, t, u, c) => <g><R x={x - w / 2} y={y - 17} w={w} h={34} c={c} sw={2} fill={ink.fill} /><T x={x} y={y - 2} c={ink.text} b>{t}</T><T x={x} y={y + 11}>{u}</T></g>; return <g>
      {box(xw, 20, 62, 'world', 'reacts', ink.neutral)}{box(xa, 104, 78, 'actor', 'policy', ink.real)}{box(xc, 104, 78, 'critic', 'V', ink.guess)}{box(xw, 186, 78, 'TD error', 'one number', ink.warn)}
      <L c={ink.neutral} p={[[xw - 32, 12], [16, 12], [16, 86]]} /><T x={20} y={30} a="start">state</T>
      <L c={ink.real} p={[[xa + 14, 86], [xa + 14, 28], [xw - 32, 28]]} /><T x={xa + 18} y={62} a="start" c={ink.real}>action</T>
      <L c={ink.neutral} p={[[xw + 32, 20], [xc, 20], [xc, 86]]} /><T x={xc - 5} y={44} a="end">state</T>
      <L c={ink.real} p={[[xw, 38], [xw, 168]]} /><T x={xw - 3} y={148} a="end" c={ink.real}>reward</T>
      <L c={ink.guess} dash="4 3" p={[[xc - 22, 122], [xc - 22, 148], [xw + 16, 168]]} /><T x={xc - 17} y={140} a="start" c={ink.guess}>values</T>
      <L c={ink.warn} p={[[xw - 40, 186], [xa - 14, 186], [xa - 14, 122]]} /><L c={ink.warn} p={[[xw + 40, 186], [xc + 28, 186], [xc + 28, 122]]} />
    </g>; }}
  </Canvas><Key items={[{ name: 'the TD error changes both', line: true, c: ink.warn }, { name: 'guesses', line: true, dash: '4 3', c: ink.guess }]} /></Figure>;
}

export function RolloutFigure() {
  const ends = [[null, 'V'], [[2, 'ended'], 'V'], [[1, 'cut'], 'V'], [[4, 'ended'], '0']];
  return <Figure id="rollout"><Canvas label="A piece: four environments, five steps each. Environment 1 runs through: its sums use V at the right edge. Environment 2 ends at step 3: value 0 there, and a new episode begins. Environment 3 is cut at step 2: V of the last observation is kept. Environment 4 ends with the last step: value 0." height={164} max={330}>
    {E => { const x0 = 44, w = (E - x0 - 34) / 5, h = 22; return <g>
      {[0, 1, 2, 3, 4].map(t => <T key={t} x={x0 + (t + 0.5) * w} y={24}>{t + 1}</T>)}<T x={x0 + 2.5 * w} y={11}>step</T><T x={E - 16} y={24}>then</T>
      {ends.map(([stop, last], i) => { const y = 34 + i * 32, at = stop ? stop[0] : null; return <g key={i}><T x={2} y={y + 14} a="start" c={ink.text} b>{`env. ${i + 1}`}</T>
        {[0, 1, 2, 3, 4].map(t => <R key={t} x={x0 + t * w + 1} y={y} w={w - 2} h={h} r={0} c={ink.real} fill={ink.real} o={at !== null && t > at ? 0.08 : 0.25} />)}
        {stop && <g><L plain sw={4} c={stop[1] === 'ended' ? ink.warn : ink.guess} p={[[x0 + (at + 1) * w, y - 3], [x0 + (at + 1) * w, y + h + 3]]} />{at < 4 && <T x={x0 + (at + 1) * w - 7} y={y + 15} a="end" c={stop[1] === 'ended' ? ink.warn : ink.guess} b>{stop[1] === 'ended' ? '0' : 'V'}</T>}</g>}
        <T x={E - 16} y={y + 15} c={last === 'V' ? ink.guess : ink.warn} b>{last}</T></g>; })}
    </g>; }}
  </Canvas><Key items={[{ name: 'ended (terminated): value 0', line: true, c: ink.warn }, { name: 'cut (truncated): V is kept', line: true, c: ink.guess }]} /></Figure>;
}

