import { C, Canvas, Clip, Figure, Key, L, Mark, R, T, Waiting, ink, num, useSaved } from './TrpoShared.jsx';
import { J, chance, exact, kl, logit, newChoices, slope, surrogateGain } from '../../../data/trpo-model.js';

/* Drawings of the TRPO lesson. */

const signed = (v, digits = 2) => (Math.abs(v) < 0.5 * 10 ** -digits ? '0' : `${v > 0 ? '+' : ''}${num(v, digits)}`);
/** A closed round arrow below a place: leaves on one side, comes back on the other. */
const Loop = ({ x, y, r = 14, c }) => <L c={c} sw={1.8} p={[[x - r, y], ...Array.from({ length: 15 }, (_, i) => { const t = Math.PI * (1 - i / 14); return [x + r * Math.cos(t), y + 20 + 14 * Math.sin(t)]; }), [x + r, y + 1]]} />;

/* ------------------------------------------------------------ opening */

export function RunFigure() {
  return <Figure id="trp-run">
    <Canvas label="Two places, snow and ice. On snow, riding with care pays +1 and stays on snow; riding fast pays +3 and ends on ice one time in five. On ice, riding with care pays 0 and leads back to snow; riding fast pays −2 and stays on ice." max={360} height={152}>
      {E => { const a = 52, b = E - 52, y = 62, r = 25;
        return <g>
          <L c={ink.snow} sw={1.8} p={[[a + 21, y - 14], [E / 2, y - 26], [b - 23, y - 14]]} /><T x={E / 2} y={y - 47}>fast, 1 in 5:</T><T x={E / 2} y={y - 34} c={ink.text} b>+3</T>
          <L c={ink.ice} dash="5 3" sw={1.8} p={[[b - 21, y + 14], [E / 2, y + 22], [a + 23, y + 14]]} /><T x={E / 2} y={y + 36}>care: <tspan style={{ fill: ink.text, fontWeight: 700 }}>0</tspan></T>
          <Loop x={a} y={y + 21} c={ink.snow} /><T x={a} y={y + 71}>care: <tspan style={{ fill: ink.text, fontWeight: 700 }}>+1</tspan></T><T x={4} y={y + 84} a="start">fast, 4 in 5: <tspan style={{ fill: ink.text, fontWeight: 700 }}>+3</tspan></T>
          <Loop x={b} y={y + 21} c={ink.ice} /><T x={b} y={y + 71}>fast: <tspan style={{ fill: ink.bad, fontWeight: 700 }}>−2</tspan></T>
          <C x={a} y={y} r={r} c={ink.snow} fill="#15323a" sw={2} /><T x={a} y={y + 3.6} c={ink.text} b>snow</T>
          <C x={b} y={y} r={r} c={ink.ice} fill={ink.fill} sw={1.6} dash="5 3" /><T x={b} y={y + 3.6} c={ink.text} b>ice</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

const HILL = Array.from({ length: 101 }, (_, i) => [i / 100, J(i / 100)]);
const STEPS = [[0.3, 'circle'], [1, 'triangle'], [3, 'square'], [10, 'diamond']];
export function StartsFigure() {
  const lanes = [0.02, 0.2, 0.9];
  return <Figure id="trp-starts">
    <Canvas label={`The return as a hill over the chance of riding fast, highest at 0.52. Below it, three starts and where one step of size 0.3, 1, 3 or 10 lands. ${lanes.map(p => `From ${p}: ${STEPS.map(([a]) => num(chance(logit(p) + a * slope(p)), 3)).join(', ')}`).join('. ')}.`} max={400} height={326}>
      {E => { const left = 26, right = E - 12, X = p => left + p * (right - left), Y = v => 14 + (16.5 - v) / 19.5 * 104;
        return <g>
          {[0, 5, 10, 15].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.truth} sw={2.4} p={HILL.map(([p, v]) => [X(p), Y(v)])} />
          <T x={X(0.5)} y={Y(13.2)} c={ink.truth}>return</T>
          {lanes.map((p, i) => <L key={p} plain c={ink.axis} sw={1} dash="2 3" p={[[X(p), Y(J(p)) + 5], [X(p), 148 + i * 54 + 34]]} />)}
          {lanes.map((p, i) => { const top = 148 + i * 54;
            return <g key={p}>
              <T x={p === 0.9 ? X(0.55) : X(0.24)} y={top - 5} a={p === 0.9 ? 'middle' : 'start'} c={ink.text}>start at {p}</T>
              {STEPS.map(([a, shape], k) => { const q = chance(logit(p) + a * slope(p)), y = top + 5 + k * 9.5, lost = J(q) < J(p);
                return <g key={a}><L plain c={lost ? ink.bad : ink.neutral} sw={1.4} p={[[X(p), y], [X(q), y]]} /><Mark x={X(q)} y={y} size={3.3} shape={shape} c={lost ? ink.bad : ink.neutral} /></g>; })}
            </g>; })}
          {lanes.map(p => <Mark key={p} x={X(p)} y={Y(J(p))} size={4} c={ink.text} />)}
          {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={304} c={ink.muted}>{v}</T>)}
          <T x={X(0.5)} y={319} c={ink.muted}>chance of riding fast</T>
        </g>; }}
    </Canvas>
    <Key items={[...STEPS.map(([a, shape]) => ({ name: `step ${a}`, shape, c: ink.neutral })), { name: 'coral: the return falls', shape: 'square', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ sections 2 and 3: areas */

/** Width = visits, height = expected old advantage of the new choices, area = what a state adds. */
export function AreaCanvas({ old, next, visits, title, max = 400 }) {
  const { A } = exact(old), bar = newChoices(A, [next, next]), parts = bar.map((h, s) => h * visits[s]), sum = parts[0] + parts[1];
  const top = Math.max(0.35, bar[0], bar[1]), low = Math.min(-0.35, bar[0], bar[1]);
  const say = ['snow', 'ice'].map((name, s) => `${name}: ${num(visits[s], 2)} visits times ${signed(bar[s], 3)} is ${signed(parts[s])}`).join('; ');
  return <div>
    <p className="trp-name">{title}: <strong>{signed(sum)}</strong></p>
    <Canvas label={`${title}. ${say}. Together ${signed(sum)}.`} max={max} height={100}>
      {E => { const X = v => 1 + v / 10 * (E - 2), Y = v => 14 + (top - v) / (top - low) * 56, zero = Y(0), split = X(visits[0]);
        const box = (h, x0, x1, c, dash) => <R x={x0} y={Math.min(zero, Y(h))} w={x1 - x0} h={Math.abs(Y(h) - zero)} r={0} c={c} fill={c} o={0.22} dash={dash} />;
        return <g>{box(bar[0], X(0), split, ink.snow)}{box(bar[1], split, X(10), ink.ice, '4 3')}
          <L plain c={ink.line} sw={1.2} p={[[1, zero], [E - 1, zero]]} />
          <T x={1} y={84} a="start" c={ink.snow}>snow {num(visits[0], 2)} × {num(bar[0], 3)}</T><T x={E - 1} y={84} a="end" c={ink.ice}>ice {num(visits[1], 2)} × {num(bar[1], 3)}</T>
          <T x={1} y={97} a="start">= {signed(parts[0])}</T><T x={E - 1} y={97} a="end">= {signed(parts[1])}</T>
        </g>; }}
    </Canvas>
  </div>;
}
export function IdentityFigure() {
  return <Figure id="trp-identity"><AreaCanvas old={0.2} next={0.5} visits={exact(0.5).d} title="Old opinion at the places the new skier visits" /></Figure>;
}
export function MissingFigure() {
  return <Figure id="trp-missing">
    <AreaCanvas old={0.2} next={1} visits={exact(0.2).d} title="Always fast, counted with the old visits" />
    <AreaCanvas old={0.2} next={1} visits={exact(1).d} title="Always fast, counted with the real visits" />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const C_PEN = 4 * 0.9 / 0.01 * Math.max(...exact(0.2).A.flat().map(Math.abs));
const floorGain = p => surrogateGain(0.2, p) - C_PEN * kl(0.2, p);
export function FloorFigure() {
  const at = Array.from({ length: 61 }, (_, i) => 0.1985 + i * 0.0001), best = 0.20198;
  return <Figure id="trp-floor">
    <p className="trp-name">Height: change in return, compared with the old skier</p>
    <Canvas label="A strip from 0.1985 to 0.2045 of the chance of riding fast. The true return and the surrogate rise together, almost on one line. The guaranteed floor touches them at 0.2, rises to its top at 0.2020 and then falls below the starting level." max={400} height={186}>
      {E => { const left = 40, right = E - 8, X = p => left + (p - 0.1985) / 0.006 * (right - left), Y = v => 12 + (0.066 - v) / 0.096 * 134;
        return <g>
          {[-0.02, 0, 0.02, 0.04, 0.06].map(v => <g key={v}><L plain c={v ? ink.grid : ink.axis} sw={v ? 0.8 : 1.2} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{signed(v)}</T></g>)}
          <L plain c={ink.truth} sw={4.4} p={at.map(p => [X(p), Y(J(p) - J(0.2))])} />
          <L plain c={ink.guess} sw={1.8} dash="6 4" p={at.map(p => [X(p), Y(surrogateGain(0.2, p))])} />
          <Clip x={left} y={8} w={right - left} h={142}><L plain c={ink.floor} sw={2} dash="2 3" p={at.map(p => [X(p), Y(floorGain(p))])} /></Clip>
          <C x={X(0.2)} y={Y(0)} r={4} c={ink.text} fill={ink.text} /><Mark x={X(best)} y={Y(floorGain(best))} size={4.4} shape="triangle" c={ink.text} />
          {[0.2, 0.202, 0.204].map(p => <T key={p} x={X(p)} y={164} c={ink.muted}>{p.toFixed(3)}</T>)}
          <T x={(left + right) / 2} y={180} c={ink.muted}>chance of riding fast</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true change in return', line: true, c: ink.truth }, { name: 'surrogate gain', line: true, c: ink.guess, dash: '6 4' }, { name: 'guaranteed floor', line: true, c: ink.floor, dash: '2 3' }, { name: 'old skier', shape: 'circle', c: ink.text }, { name: 'top of the floor: +0.014 at 0.2020', shape: 'triangle', c: ink.text }]} />
  </Figure>;
}

const CHAIN = [['true gap', 1.631], ['cap 1: visits and largest change', 2.297], ['cap 2: average TV for the visits', 63.06], ['cap 3: largest TV, squared', 100.9], ['with KL in place of TV²', 216.1]];
export function ChainFigure() {
  return <Figure id="trp-chain">
    <p className="trp-name">Bar: how far the surrogate may be above the true return, for a move from 0.2 to 0.5. Each vertical line is ten times the one before.</p>
    <Canvas label={`From the true gap to the final cap, for a move from 0.2 to 0.5, on a scale where each line is ten times the one before. ${CHAIN.map(([n, v]) => `${n}: ${num(v, 1)}`).join('; ')}.`} max={400} height={CHAIN.length * 31 + 20}>
      {E => { const X = v => 1 + Math.log10(v) / 2.6 * (E - 44);
        return <g>{[1, 10, 100].map(v => <g key={v}>{CHAIN.map(([name, size], i) => (X(v) > X(size) + 2 && X(v) < X(size) + 42 ? null : <L key={name} plain c={ink.grid} sw={0.8} p={[[X(v), 16 + i * 31], [X(v), 27 + i * 31]]} />))}<L plain c={ink.muted} sw={0.8} p={[[X(v), CHAIN.length * 31 - 2], [X(v), CHAIN.length * 31 + 4]]} /><T x={X(v)} y={CHAIN.length * 31 + 17} a={v === 1 ? 'start' : 'middle'} c={ink.muted}>{v}</T></g>)}
          {CHAIN.map(([name, v], i) => <g key={name}><T x={2} y={11 + i * 31} a="start">{name}</T><R x={1} y={16 + i * 31} w={X(v) - 1} h={11} r={0} c={i ? ink.floor : ink.truth} fill={i ? ink.floor : ink.truth} o={i ? 0.25 : 0.8} /><T x={X(v) + 5} y={25.5 + i * 31} a="start" c={ink.text} b>{num(v, 1)}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const F = [[0.16, 0.0067290], [0.0067290, 0.0067290]];
const PLAIN = [0.355, -0.042], NATURAL = [0.323, -1.097];
export function EllipseFigure() {
  const det = F[0][0] * F[1][1] - F[0][1] ** 2, a = F[0][0], b = F[0][1], c = F[1][1];
  // points with 1/2 w F w = 0.01, from the Cholesky factor of F
  const l11 = Math.sqrt(a), l21 = b / l11, l22 = Math.sqrt(c - l21 * l21);
  const ring = Array.from({ length: 73 }, (_, i) => { const t = i * Math.PI / 36, u = Math.sqrt(0.02) * Math.cos(t), v = Math.sqrt(0.02) * Math.sin(t), w2 = v / l22; return [(u - l21 * w2) / l11, w2]; });
  const both = [['slope g', PLAIN, ink.plain, 'square', '6 4'], ['F⁻¹g', NATURAL, ink.trpo, 'circle', undefined]];
  const toChance = w => [chance(logit(0.2) + w[0]), chance(logit(0.2) + w[0] + w[1])];
  return <Figure id="trp-ellipse">
    <div className="trp-pair">
      <div><p className="trp-name">The two weights: every point of the ring has a predicted KL of 0.01</p>
        <Canvas label={`Ellipse of steps with predicted KL 0.01, long in the direction of the ice weight. The step along the slope is (0.355, −0.042), the step along F inverse g is (0.323, −1.097). Determinant of F ${num(det, 5)}.`} max={300} height={214}>
          {E => { const X = v => E / 2 + 8 + v / 0.45 * (E / 2 - 20), Y = v => 100 - v / 2 * 90;
            return <g><L plain c={ink.axis} sw={1} p={[[X(-0.45), Y(0)], [X(0.45), Y(0)]]} /><L plain c={ink.axis} sw={1} p={[[X(0), Y(2)], [X(0), Y(-2)]]} />
              {[-1, 1].map(v => <T key={v} x={X(0) - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{num(v)}</T>)}{[-0.2, 0.2].map(v => <T key={v} x={X(v)} y={Y(0) + 13} c={ink.muted}>{num(v)}</T>)}
              <L plain close c={ink.neutral} sw={1.6} p={ring.map(([u, v]) => [X(u), Y(v)])} />
              {both.map(([name, w, col, , dash]) => <L key={name} c={col} sw={2.4} dash={dash} p={[[X(0), Y(0)], [X(w[0]), Y(w[1])]]} />)}
              <T x={X(0) + 5} y={Y(1.86)} a="start" c={ink.muted}>up: w₂, ice only</T><T x={X(0)} y={209} c={ink.muted}>across: w₁, everywhere</T></g>; }}
        </Canvas></div>
      <div><p className="trp-name">The same two steps as chances of riding fast</p>
        <Canvas label={`Old skier at 0.2 on snow and 0.2 on ice. ${both.map(([n, w]) => `${n} lands at ${toChance(w).map(v => num(v, 3)).join(' and ')}`).join('; ')}.`} max={300} height={214}>
          {E => { const X = v => 34 + (v - 0.18) / 0.1 * (E - 48), Y = v => 12 + (0.29 - v) / 0.21 * 164;
            return <g>{[0.1, 0.15, 0.2, 0.25].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[34, Y(v)], [E - 8, Y(v)]]} /><T x={30} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
              {[0.2, 0.25].map(v => <T key={v} x={X(v)} y={190} c={ink.muted}>{v}</T>)}<T x={(34 + E) / 2} y={206} c={ink.muted}>fast on snow</T><T x={38} y={10} a="start" c={ink.muted}>fast on ice</T>
              {both.map(([name, w, col, shape, dash]) => { const q = toChance(w); return <g key={name}><L plain c={col} sw={1.8} dash={dash} p={[[X(0.2), Y(0.2)], [X(q[0]), Y(q[1])]]} /><Mark x={X(q[0])} y={Y(q[1])} size={5} shape={shape} c={col} /></g>; })}
              <Mark x={X(0.2)} y={Y(0.2)} size={4.4} hollow c={ink.text} /></g>; }}
        </Canvas></div>
    </div>
    <Key items={[{ name: 'step along the slope g', shape: 'square', c: ink.plain }, { name: 'step along F⁻¹g', shape: 'circle', c: ink.trpo }, { name: 'old skier', shape: 'circle', c: ink.text, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function LoopFigure() {
  return <Figure id="trp-loop">
    <Canvas label="One update. A strip of steps ridden by the old policy gives advantages, then the slope g. Ten products F times v turn g into a direction x, which is scaled to the limit. Two tests: KL within the limit and surrogate up. If both pass, the new weights stay; if not, the step is shortened and tested again; after ten tries the old weights go back. Then the critic learns and new data are collected." max={330} height={286}>
      {E => { const m = E / 2, box = (y, w, c = ink.line) => <R x={m - w / 2} y={y} w={w} h={20} c={c} fill={ink.fill} />;
        return <g>
          {Array.from({ length: 12 }, (_, i) => <R key={i} x={m - 84 + i * 14} y={6} w={12} h={14} r={0} c={i === 7 || i === 8 ? ink.ice : ink.snow} dash={i === 7 || i === 8 ? '3 2' : undefined} fill={i === 7 || i === 8 ? ink.fill : '#15323a'} sw={1.2} />)}
          <T x={m} y={33}>steps of the old policy</T>
          <L p={[[m, 38], [m, 50]]} />{box(51, 128)}<T x={m} y={64.5} c={ink.text}>advantages, slope g</T>
          <L p={[[m, 72], [m, 84]]} />{box(85, 128)}<T x={m} y={98.5} c={ink.text}>x: solve F x = g</T>
          <L p={[[m + 65, 90], [m + 80, 90], [m + 80, 100], [m + 66, 100]]} /><T x={m + 84} y={94} a="start">F·v</T><T x={m + 84} y={106} a="start">× 10</T>
          <L p={[[m, 106], [m, 118]]} />{box(119, 128)}<T x={m} y={132.5} c={ink.text}>step to the limit</T>
          <L p={[[m, 140], [m, 154]]} />
          <L plain close c={ink.truth} sw={2} fill={ink.fill} p={[[m, 155], [m + 78, 185], [m, 215], [m - 78, 185]]} />
          <T x={m} y={181} c={ink.text}>KL ≤ limit?</T><T x={m} y={194} c={ink.text}>gain {'>'} 0?</T>
          <L c={ink.bad} p={[[m + 79, 185], [m + 98, 185], [m + 98, 129], [m + 66, 129]]} /><T x={m + 101} y={152} a="start" c={ink.bad}>no</T><T x={m + 62} y={206} a="start" c={ink.bad}>shorten</T>
          <L p={[[m, 216], [m, 236]]} /><T x={m + 6} y={229} a="start">yes: keep</T>
          <L c={ink.bad} dash="4 3" p={[[m - 79, 185], [m - 96, 185], [m - 96, 247], [m - 66, 247]]} /><T x={m - 115} y={260} a="start" c={ink.bad}>10 × no:</T><T x={m - 115} y={273} a="start" c={ink.bad}>old weights</T>
          {box(237, 128)}<T x={m} y={250.5} c={ink.text}>critic learns</T><T x={m + 8} y={279} a="start">then ride again</T><L p={[[m, 258], [m, 276]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: CartPole runs */

const ROWS_LABEL = { plain: 'plain step', trpo: 'KL limit' };
const spread = (values, gap = 3.4) => { // shifts runs with nearly equal results sideways so that each stays visible
  const placed = []; return values.map(v => { let k = 0; while (placed.some(([x, y]) => x === k && Math.abs(y - v) < gap)) k = k <= 0 ? 1 - k : -k; placed.push([k, v]); return k; });
};
export function RunsFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Figure id="trp-runs"><Waiting error={error} what="CartPole runs" /></Figure>;
  return <Figure id="trp-runs">
    <p className="trp-name">Height: evaluation return after the last update</p>
    {[['Plain step, by step size', data.settings.filter(r => r.arm === 'plain')], ['TRPO, by KL limit', data.settings.filter(r => r.arm === 'trpo')], ['The chosen setting of each on 20 fresh runs: plain 1, TRPO 0.01', data.final]].map(([name, rows]) => {
      return <div key={name}><p className="trp-name">{name}</p>
        <Canvas label={rows.map(r => `${ROWS_LABEL[r.arm]} ${r.setting}: last evaluation returns ${r.last.map(v => num(v, 0)).join(', ')}`).join('. ')} max={420} height={166}>
          {E => { const left = 30, w = (E - left - 4) / rows.length, Y = v => 10 + (500 - v) / 500 * 124;
            return <g>{[0, 250, 500].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [E - 2, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
              <L plain c={ink.truth} sw={1.2} dash="5 4" p={[[left, Y(475)], [E - 2, Y(475)]]} />
              {rows.map((r, i) => { const x = left + (i + 0.5) * w, sorted = [...r.last].sort((p, q) => q - p), shift = spread(sorted.map(v => Y(v)), 4), step = Math.min(3.9, (w - 6) / r.last.length), c = ink[r.arm];
                return <g key={r.setting}>{sorted.map((v, j) => <C key={j} x={x + shift[j] * step} y={Y(v)} r={1.9} c={c} fill={c} sw={0.5} />)}<T x={x} y={150} c={ink.text}>{r.setting}</T><T x={x} y={163} c={ink.muted}>{r.works}/{r.last.length}</T></g>; })}</g>; }}
        </Canvas></div>; })}
    <Key items={[{ name: 'one plain-step run', shape: 'circle', c: ink.plain }, { name: 'one TRPO run', shape: 'circle', c: ink.trpo }, { name: '475: a run at or above it works; the counts below the settings', line: true, c: ink.truth, dash: '5 4' }]} />
  </Figure>;
}

/** KL of every update, one column per setting, on a scale of powers of ten. */
export function KlFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Figure id="trp-kl"><Waiting error={error} what="CartPole runs" /></Figure>;
  const log = v => Math.log10(Math.max(v, 1e-8));
  return <Figure id="trp-kl">
    <p className="trp-name">Height: actual KL of one update; each line is 100 times the one below</p>
    {['plain', 'trpo'].map(arm => { const rows = data.settings.filter(r => r.arm === arm), c = ink[arm];
      return <div key={arm}><p className="trp-name">{arm === 'trpo' ? 'TRPO, by KL limit' : 'Plain step, by step size'}</p>
        <Canvas label={rows.map(r => `${ROWS_LABEL[arm]} ${r.setting}: actual KL per update between ${r.kl[0]} and ${r.kl[4]}, middle ${r.kl[2]}`).join('. ')} max={420} height={176}>
          {E => { const left = 40, w = (E - left - 4) / rows.length, Y = v => 10 + (1.3 - Math.max(log(v), -7)) / 8.3 * 136;
            return <g>{[-6, -4, -2, 0].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(10 ** v)], [E - 2, Y(10 ** v)]]} /><T x={left - 4} y={Y(10 ** v) + 3.5} a="end" c={ink.muted}>{v === 0 ? '1' : v === -2 ? '0.01' : v === -4 ? '10⁻⁴' : '10⁻⁶'}</T></g>)}
              {rows.map((r, i) => { const x = left + (i + 0.5) * w, bw = Math.min(16, w * 0.42), [lo, q1, mid, q3, hi] = r.kl;
                return <g key={r.setting}><L plain c={c} sw={1.4} p={[[x, Y(lo)], [x, Y(hi)]]} /><R x={x - bw / 2} y={Y(q3)} w={bw} h={Math.max(1.4, Y(q1) - Y(q3))} r={0} c={c} fill="#2a2622" />
                  <L plain c={c} sw={2.6} p={[[x - bw / 2, Y(mid)], [x + bw / 2, Y(mid)]]} />{arm === 'trpo' && <L plain c={ink.truth} sw={2} p={[[x - w * 0.36, Y(r.setting)], [x + w * 0.36, Y(r.setting)]]} />}<T x={x} y={162} c={ink.text}>{r.setting}</T></g>; })}</g>; }}
        </Canvas></div>; })}
    <Key items={[{ name: 'the limit', line: true, c: ink.truth }, { name: 'box: the middle half of the 200 updates; line: all of them; bar: the middle one', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}
