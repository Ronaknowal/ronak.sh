import { C, Canvas, Figure, Key, L, R, T, ink, num } from './DrlShared.jsx';
import { backup, below, kilnLaw, law, projectC51, sale } from '../../../data/distributional-rl-models.js';
import { heads, meansTest } from '../../../data/distributional-rl-results.js';

/* Drawings of the distributional RL lesson. */

/* ------------------------------------------------------------ shared plot parts */

/** Maps money to a place between `left` and `right`. */
export const scale = (lo, hi, left, right) => v => left + (v - lo) / (hi - lo) * (right - left);

export function Axis({ X, y, ticks, lo, hi, name, E }) {
  return <g>
    <L plain c={ink.axis} sw={1.2} p={[[X(lo), y], [X(hi), y]]} />
    {ticks.map(v => <g key={v}><L plain c={ink.axis} sw={1.2} p={[[X(v), y], [X(v), y + 3]]} /><T x={X(v)} y={y + 14} c={ink.muted}>{num(v)}</T></g>)}
    {name && <T x={E / 2} y={y + 27} c={ink.muted}>{name}</T>}
  </g>;
}
/** Atoms as sticks standing on y; `tall` is the height of chance 1. */
export function Sticks({ z, X, y, tall, c, sw = 3, dash, least = 0.0015 }) {
  return <g>{z.x.map((v, i) => (z.p[i] < least ? null : <L key={v} plain c={c} sw={sw} dash={dash} p={[[X(v), y], [X(v), y - Math.max(1, z.p[i] * tall)]]} />))}</g>;
}
/** The points of a CDF between lo and hi. */
export function stairs(z, lo, hi, X, Y) {
  const points = [[X(lo), Y(below(z, lo))]];
  let sum = below(z, lo);
  z.x.forEach((v, i) => { if (v < lo || v > hi) return; points.push([X(v), Y(sum)]); sum += z.p[i]; points.push([X(v), Y(sum)]); });
  points.push([X(hi), Y(sum)]);
  return points;
}
export const Cdf = ({ z, lo, hi, X, Y, c, dash, sw = 2 }) => <L plain c={c} sw={sw} dash={dash} p={stairs(z, lo, hi, X, Y)} />;
/** Shades the area between two CDFs. */
export const Between = ({ a, b, lo, hi, X, Y, c }) => <L plain close c="none" sw={0} fill={c} o={0.3} p={[...stairs(a, lo, hi, X, Y), ...stairs(b, lo, hi, X, Y).reverse()]} />;
export function Heights({ X, Y, lo, hi, marks = [0, 0.5, 1] }) {
  return <g>{marks.map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[X(lo), Y(v)], [X(hi), Y(v)]]} /><T x={X(lo) - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{num(v)}</T></g>)}</g>;
}

const BOLD = kilnLaw(() => 'bold');
const money = v => num(v, 2);

/* ------------------------------------------------------------ section 1 */

export function KilnFigure() {
  return <Figure id="drl-kiln">
    <Canvas label="Two states. From raw, firing costs 1. With chance 0.6 the pot is fired; with chance 0.4 it cracks and the potter is back at raw. From fired, the plain glaze sells for 3 for certain, the bold glaze for 10 or for 0 with chance one half each. The sale ends the episode." max={330} height={150}>
      {E => { const x1 = 32, x2 = E * 0.5, x3 = E - 26, y = 62;
        return <g>
          <L c={ink.bad} p={[[x1 - 9, y - 19], [x1 - 9, 22], [x1 + 13, 22], [x1 + 13, y - 19]]} /><T x={x1 + 20} y={26} a="start" c={ink.bad}>cracks 0.4</T>
          <L c={ink.neutral} p={[[x1 + 23, y], [x2 - 23, y]]} /><T x={(x1 + x2) / 2} y={y - 6}>0.6</T>
          <C x={x1} y={y} r={22} c={ink.neutral} /><T x={x1} y={y + 3.5} c={ink.text}>raw</T>
          <C x={x2} y={y} r={22} c={ink.neutral} /><T x={x2} y={y + 3.5} c={ink.text}>fired</T>
          <T x={x1} y={y + 38} c={ink.muted}>fire: −1</T>
          <L c={ink.plain} p={[[x2 + 17, y - 15], [x3 - 16, 24]]} /><T x={x3} y={24} c={ink.plain} b>3</T>
          <L plain c={ink.bold} dash="6 3" p={[[x2 + 14, y + 18], [x2 + 40, 104]]} /><C x={x2 + 42} y={106} r={3} c={ink.bold} fill={ink.bold} />
          <L c={ink.bold} dash="6 3" p={[[x2 + 46, 104], [x3 - 16, 84]]} /><L c={ink.bold} dash="6 3" p={[[x2 + 46, 109], [x3 - 16, 128]]} />
          <T x={x3} y={86} c={ink.bold} b>10</T><T x={x3} y={132} c={ink.bold} b>0</T>
          <T x={x2 + 26} y={126} a="end" c={ink.bold}>bold: a coin</T><T x={x2 + 34} y={20} c={ink.plain}>plain</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function LawFigure() {
  const lo = -5, hi = 9;
  return <Figure id="drl-law">
    <Canvas label="The return from raw when every pot is glazed bold, drawn twice on one axis. As sticks: −1 and 8 with chance 0.3 each, −1.9 and 6.2 with 0.12 each, smaller ones beyond. As a CDF: a staircase that is flat between −1 and about 2. The mean, 2.66, stands in the empty gap." max={400} height={240}>
      {E => { const X = scale(lo, hi, 26, E - 12), Y = v => 200 - v * 82;
        return <g>
          <L plain c={ink.stored} sw={1.4} dash="3 3" p={[[X(2.65625), 26], [X(2.65625), 200]]} />
          <T x={X(2.65625)} y={18} c={ink.stored}>mean 2.66</T>
          <Sticks z={BOLD} X={X} y={92} tall={180} c={ink.exact} sw={3.4} />
          <L plain c={ink.axis} sw={1.2} p={[[X(lo), 92], [X(hi), 92]]} />
          <T x={X(-1) + 6} y={48} a="start" c={ink.neutral}>0.3</T><T x={X(8) - 6} y={48} a="end" c={ink.neutral}>0.3</T>
          <Heights X={X} Y={Y} lo={lo} hi={hi} />
          <Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} sw={2.4} />
          <Axis X={X} y={204} lo={lo} hi={hi} ticks={[-5, -1, 2, 5, 8]} E={E} name="return from raw" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'upper: each possible return as a stick, as tall as its chance', line: true, c: ink.exact }, { name: 'lower: the CDF, the chance of a return up to this value', line: true, c: ink.exact }, { name: 'mean', line: true, dash: '3 3', c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function ShiftFigure() {
  const lo = -3.4, hi = 10.4, fired = sale('bold');
  const shrunk = law(fired.x.map((v, i) => [0.9 * v, fired.p[i]])), moved = law(fired.x.map((v, i) => [0.9 * v - 1, fired.p[i]]));
  const again = law(BOLD.x.map((v, i) => [0.9 * v - 1, BOLD.p[i]]));
  const rows = [['next return, from fired: 0 or 10', fired, null], ['shrink by 0.9: 0 or 9', shrunk, null], ['shift by the reward −1: −1 or 8', moved, null],
    ['mix: 0.6 of these, 0.4 from raw', { x: moved.x, p: moved.p.map(p => 0.6 * p) }, { x: again.x, p: again.p.map(p => 0.4 * p) }]];
  return <Figure id="drl-shift">
    <Canvas label="Four rows of sticks. First the next return from fired, 0 or 10 with chance one half each. Then shrunk to 0 and 9. Then shifted to −1 and 8. Last, these sticks at 0.6 of their height, together with the sticks that come from raw at 0.4 of theirs." max={400} height={270}>
      {E => { const X = scale(lo, hi, 10, E - 10);
        return <g>{rows.map(([name, z, other], i) => { const y = 54 + i * 60;
          return <g key={name}><T x={10} y={y - 41} a="start" c={ink.neutral}>{name}</T>
            <Sticks z={z} X={X} y={y} tall={62} c={ink.bold} sw={4.5} />{other && <Sticks z={other} X={X} y={y} tall={62} c={ink.exact} sw={2.2} least={0.006} />}
            <L plain c={ink.axis} sw={1.2} p={[[X(lo), y], [X(hi), y]]} /></g>; })}
          {[-1, 0, 8, 9, 10].map(v => <g key={v}><L plain c={ink.axis} sw={1.2} p={[[X(v), 234], [X(v), 237]]} /></g>)}
          {[-1, 0, 8, 10].map(v => <T key={v} x={X(v) + (v === -1 ? -3 : v === 0 ? 3 : 0)} y={249} c={ink.muted}>{num(v)}</T>)}<T x={E / 2} y={263} c={ink.muted}>return</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'by way of fired', line: true, c: ink.bold }, { name: 'by way of raw, after a crack', line: true, c: ink.exact }]} />
  </Figure>;
}

export function BackupsFigure() {
  const lo = -5, hi = 9, zero = law([[0, 1]]), first = backup(zero, zero), second = backup(sale('bold'), first), third = backup(sale('bold'), second);
  return <Figure id="drl-backups"><div className="drl-pair drl-three">
    {[[0, zero, 4.22], [2, second, 1.52], [3, third, 0.55]].map(([k, z, d]) => <div key={k}>
      <p className="drl-name">{k ? `after ${k} backups` : 'the first guess, “always 0”'}: W₁ = {d}</p>
      <Canvas label={`CDF of the guess at raw ${k ? `after ${k} backups` : 'before any backup'} against the exact CDF. The shaded area between them is ${d}.`} max={270} height={122}>
        {E => { const X = scale(lo, hi, 24, E - 8), Y = v => 84 - v * 74;
          return <g><Heights X={X} Y={Y} lo={lo} hi={hi} marks={[0, 1]} /><Between a={BOLD} b={z} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} />
            <Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} /><Cdf z={z} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} dash="6 3" />
            <Axis X={X} y={88} lo={lo} hi={hi} ticks={[-5, 0, 4, 8]} E={E} name="return from raw" /></g>; }}
      </Canvas></div>)}</div>
    <Key items={[{ name: 'exact CDF', line: true, c: ink.exact }, { name: 'guess', line: true, dash: '6 3', c: ink.stored }, { name: 'area between them: W₁', shape: 'square', c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function NearTieFigure() {
  const wrong = law([[-0.2, 0.5], [9.8, 0.5]]), plain = law([[3.41, 1]]), right = law([[-1, 0.5], [8, 0.5]]);
  const panels = [['bold at fired, moved down by 0.2', sale('bold'), wrong, 'gap 0.2'], ['one step earlier, if the pot did not crack', right, plain, 'gap 4.5']];
  const lo = -2, hi = 11;
  return <Figure id="drl-near-tie"><div className="drl-pair">{panels.map(([name, a, b, gap]) => <div key={name}>
    <p className="drl-name">{name}: {gap}</p>
    <Canvas label={`${name}. ${gap}.`} max={300} height={122}>
      {E => { const X = scale(lo, hi, 24, E - 8), Y = v => 84 - v * 74;
        return <g><Heights X={X} Y={Y} lo={lo} hi={hi} marks={[0, 1]} /><Between a={a} b={b} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} /><Cdf z={a} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} /><Cdf z={b} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} dash="6 3" />
          <Axis X={X} y={88} lo={lo} hi={hi} ticks={[0, 5, 10]} E={E} name="return" /></g>; }}
    </Canvas></div>)}</div>
    <Key items={[{ name: 'backed up from the exact laws', line: true, c: ink.exact }, { name: 'backed up from the guess', line: true, dash: '6 3', c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function ProjectionFigure() {
  const lo = -6.2, hi = 11.2, places = [-5, 0, 5, 10], out = projectC51(law([[-1, 0.5], [8, 0.5]]), -5, 10, 4).p;
  return <Figure id="drl-projection">
    <Canvas label="Two target sticks at −1 and 8, each of chance 0.5, above four fixed places at −5, 0, 5 and 10. The stick at −1 sends 0.1 to −5 and 0.4 to 0. The stick at 8 sends 0.2 to 5 and 0.3 to 10." max={400} height={210}>
      {E => { const X = scale(lo, hi, 12, E - 12), top = 62, base = 168;
        return <g>
          <L plain c={ink.axis} sw={1.2} p={[[X(lo), top], [X(hi), top]]} /><L plain c={ink.axis} sw={1.2} p={[[X(lo), base], [X(hi), base]]} />
          {[[-1, -5, 0], [8, 5, 10]].map(([v, a, b]) => <g key={v}><L plain c={ink.bold} sw={5} p={[[X(v), top], [X(v), top - 34]]} /><T x={X(v)} y={top - 41} c={ink.bold}>{num(v)}: 0.5</T>
            {[a, b].map(q => { const j = places.indexOf(q), w = out[j]; return <L key={q} c={ink.stored} sw={0.8 + 5 * w} p={[[X(v), top + 4], [X(q), base - 14 - w * 80]]} />; })}</g>)}
          {places.map((q, j) => <g key={q}><L plain c={ink.stored} sw={6} p={[[X(q), base], [X(q), base - out[j] * 80]]} /><T x={X(q)} y={base + 13} c={ink.neutral}>{num(q)}</T><T x={X(q)} y={base + 25} c={ink.stored} b>{num(out[j])}</T></g>)}<T x={E / 2} y={base + 38} c={ink.muted}>return</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'the backed-up law', line: true, c: ink.bold }, { name: 'what the four fixed places receive', line: true, c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function PullFigure() {
  return <Figure id="drl-pull">
    <Canvas label="An atom of level 0.25 stands at 5. A sample at 0 lies below it and pushes it down by 0.75 to 4.25. A sample at 10 lies above it and pulls it up by 0.25 to 5.25." max={330} height={140}>
      {E => { const X = scale(-0.6, 10.6, 12, E - 12);
        return <g>{[[34, 0, 4.25, 'sample 0: down by 0.75', ink.bad], [88, 10, 5.25, 'sample 10: up by 0.25', ink.bold]].map(([y, s, to, name, c]) => <g key={s}>
          <T x={s ? 12 : E - 12} y={y - 17} a={s ? 'start' : 'end'} c={c}>{name}</T>
          <L plain c={ink.axis} sw={1.2} p={[[X(0), y], [X(10), y]]} /><C x={X(s)} y={y} r={5} c={c} fill={c} />
          <L plain c={ink.exact} sw={2} p={[[X(5), y - 10], [X(5), y + 10]]} /><L c={c} sw={3.4} head={4.5} p={[[X(5), y], [X(to) + (s ? 3 : 0), y]]} />
        </g>)}{[0, 5, 10].map(v => <T key={v} x={X(v)} y={116} c={v === 5 ? ink.exact : ink.muted}>{v === 5 ? 'atom at 5' : v}</T>)}<T x={E / 2} y={131} c={ink.muted}>return</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function MixFigure() {
  const lo = -4, hi = 9, a = law([[-1, 0.5], [8, 0.5]]), b = law(BOLD.x.map((v, i) => [0.9 * v - 1, BOLD.p[i]]));
  const four = x => law(x.map(v => [v, 0.25])), viaFired = [-1, -1, 8, 8], viaRaw = [-2.71, -1.9, 4.58, 6.2];     // quantiles of the two laws at levels 0.125, 0.375, 0.625, 0.875
  const rank = four(viaFired.map((v, i) => 0.6 * v + 0.4 * viaRaw[i]));
  const panel = (name, label, body) => <div key={name}><p className="drl-name">{name}</p><Canvas label={label} max={300} height={128}>{E => { const X = scale(lo, hi, 28, E - 8), Y = v => 90 - v * 78; return <g><Heights X={X} Y={Y} lo={lo} hi={hi} />{body(X, Y)}<Axis X={X} y={94} lo={lo} hi={hi} ticks={[-1, 4, 8]} E={E} name="return from raw" /></g>; }}</Canvas></div>;
  return <Figure id="drl-mix"><div className="drl-pair">
    {panel('average the heights: the true mixture', 'The CDFs of the two next laws, and between them the CDF whose height is 0.6 of one plus 0.4 of the other. It has steps wherever one of the two has a step.', (X, Y) => <g><Cdf z={a} lo={lo} hi={hi} X={X} Y={Y} c={ink.bold} sw={1.4} dash="6 3" /><Cdf z={b} lo={lo} hi={hi} X={X} Y={Y} c={ink.bad} sw={1.4} dash="2 3" /><Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} sw={2.6} /></g>)}
    {panel('average the places, level by level: a different law', 'The same two laws, each as four atoms: −1, −1, 8 and 8 by way of fired, −2.71, −1.9, 4.58 and 6.2 by way of raw. At each level the averaged law stands between them, 0.6 to 0.4: at −1.68, −1.36, 6.63 and 7.28. None of these is a possible return.', (X, Y) => <g><Cdf z={four(viaFired)} lo={lo} hi={hi} X={X} Y={Y} c={ink.bold} sw={1.4} dash="6 3" /><Cdf z={four(viaRaw)} lo={lo} hi={hi} X={X} Y={Y} c={ink.bad} sw={1.4} dash="2 3" /><Cdf z={rank} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} sw={2.6} dash="8 3" /></g>)}</div>
    <Key items={[{ name: 'by way of fired', line: true, dash: '6 3', c: ink.bold }, { name: 'by way of raw', line: true, dash: '2 3', c: ink.bad }, { name: 'exact law at raw', line: true, c: ink.exact }, { name: 'four atoms of each, averaged level by level', line: true, dash: '8 3', c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function OutlinesFigure() {
  const lo = -3.6, hi = 9, at = tau => { let s = 0; for (let i = 0; i < BOLD.x.length; i += 1) { s += BOLD.p[i]; if (s >= tau - 1e-9) return BOLD.x[i]; } return 8; };
  const panel = (name, label, body) => <div key={name}><p className="drl-name">{name}</p><Canvas label={label} max={260} height={128}>{E => { const X = scale(lo, hi, 28, E - 8), Y = v => 90 - v * 78; return <g><Heights X={X} Y={Y} lo={lo} hi={hi} marks={[0, 1]} /><Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} sw={1.4} />{body(X, Y)}<Axis X={X} y={94} lo={lo} hi={hi} ticks={[-1, 4, 8]} E={E} name="return from raw" /></g>; }}</Canvas></div>;
  return <Figure id="drl-outlines"><div className="drl-pair drl-three">
    {panel('C51: places fixed, weights learned', 'Fixed places along the axis; at each one a learned rise of the CDF.', (X, Y) => { const p = projectC51(BOLD, -3, 9, 9); let s = 0; return <g>{p.x.map((v, i) => { const from = s; s += p.p[i]; return <g key={v}><L plain c={ink.grid} sw={1} p={[[X(v), Y(0)], [X(v), Y(1)]]} /><L plain c={ink.stored} sw={3.6} p={[[X(v), Y(from)], [X(v), Y(s) - 0.1]]} /></g>; })}</g>; })}
    {panel('QR-DQN: levels fixed, places learned', 'Eight rows of equal height; in the middle of each row a learned place.', (X, Y) => <g>{Array.from({ length: 9 }, (_, i) => <L key={i} plain c={ink.grid} sw={1} p={[[X(lo), Y(i / 8)], [X(hi), Y(i / 8)]]} />)}{Array.from({ length: 8 }, (_, i) => <C key={i} x={X(at((2 * i + 1) / 16))} y={Y((2 * i + 1) / 16)} r={3} c={ink.stored} fill={ink.stored} />)}</g>)}
    {panel('IQN: ask for the place at any level', 'A few levels drawn at random; arrows lead from each level to its place on the CDF.', (X, Y) => <g>{[0.13, 0.36, 0.61, 0.87].map(t => <L key={t} c={ink.stored} sw={1.8} p={[[X(lo), Y(t)], [X(at(t)), Y(t)]]} />)}</g>)}</div>
  </Figure>;
}

export function HeadsFigure() {
  const rows = [['mean', '1 number', 'the mean'], ['C51', '51 numbers', '51 weights'], ['QR-DQN', '51 numbers', '51 places'], ['IQN', '1 number', 'place at level τ']];
  return <Figure id="drl-heads">
    <Canvas label="One network body reads the state. Four alternative last layers: one number per action, the mean; 51 numbers turned into weights by a softmax; 51 numbers read as places; and one number for each level τ, where the level enters after the first layer." max={340} height={176}>
      {E => <g><T x={26} y={16} c={ink.neutral}>state</T><L c={ink.neutral} p={[[26, 21], [26, 50]]} />
        <R x={6} y={51} w={40} h={74} c={ink.neutral} fill={ink.fill} /><T x={26} y={92} c={ink.text}>body</T>
        <T x={26} y={164} c={ink.stored}>τ</T><L c={ink.stored} dash="4 3" p={[[26, 153], [26, 126]]} />
        {rows.map(([name, , out], i) => { const y = 22 + i * 44; return <g key={name}><L c={ink.neutral} dash={i === 3 ? '4 3' : undefined} p={[[47, 88], [E - 180, y]]} /><R x={E - 179} y={y - 11} w={52} h={22} c={ink.stored} fill={ink.fill} /><T x={E - 153} y={y + 3.5} c={ink.stored}>{name}</T><L c={ink.neutral} p={[[E - 126, y], [E - 112, y]]} /><T x={E - 108} y={y + 3.5} a="start" c={ink.neutral}>{out}</T></g>; })}</g>}
    </Canvas>
  </Figure>;
}

export function SeedsFigure() {
  const top = 0.5, ticks = [0, 0.1, 0.2, 0.3, 0.4, 0.5], [one, ...rest] = heads;
  return <Figure id="drl-seeds">
    <Canvas label={`Distance W1 to the exact law at raw for ten seeds of each head, and the distance at which exact backups in the same output shape settle. ${heads.map(h => `${h.name}: exact backups ${num(h.limit, 2)}, seeds from ${num(Math.min(...h.w1), 2)} to ${num(Math.max(...h.w1), 2)}`).join('; ')}.`} max={400} height={174}>
      {E => { const X = scale(0, top, 56, E - 12);
        return <g>{ticks.map(v => <L key={v} plain c={ink.grid} sw={0.8} p={[[X(v), 38], [X(v), 132]]} />)}
          <T x={48} y={25.5} a="end" c={ink.neutral}>{one.name}</T><T x={E - 12} y={25.5} a="end" c={ink.stored}>all at {num(one.limit, 2)}, off the axis</T>
          {rest.map((h, i) => { const y = 54 + i * 32; return <g key={h.name}><T x={48} y={y + 3.5} a="end" c={ink.neutral}>{h.name}</T><L plain c={ink.exact} sw={2.6} p={[[X(h.limit), y - 12], [X(h.limit), y + 12]]} />{h.w1.map((v, j) => <C key={j} x={X(v)} y={y + (j % 3 - 1) * 7} r={2.6} c={ink.stored} fill="none" sw={1.5} />)}</g>; })}
          <Axis X={X} y={134} lo={0} hi={top} ticks={ticks} E={E + 44} name="W₁ to the exact law at raw" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'one of 10 seeds', shape: 'circle', hollow: true, c: ink.stored }, { name: 'exact backups in the same output shape', line: true, c: ink.exact }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function PlansFigure() {
  const plans = [['always plain', () => 'plain', 0.2375], ['always bold', () => 'bold', -1.564], ['plain after 0 or 1 crack, then bold', k => (k < 2 ? 'plain' : 'bold'), 0.3421]], lo = -5, hi = 9;
  return <Figure id="drl-plans">{plans.map(([name, glaze, score]) => { const z = kilnLaw(glaze); let sum = 0;
    const worst = [], rest = []; z.x.forEach((v, i) => { const part = Math.max(0, Math.min(z.p[i], 0.5 - sum)); sum += z.p[i]; if (part > 0) worst.push([v, part]); if (z.p[i] - part > 1e-9) rest.push([v, z.p[i]]); });
    return <div key={name}><p className="drl-name">{name}: worst half averages <strong>{money(score)}</strong></p>
      <Canvas label={`${name}. Sticks of the return; the worst half is coral and averages ${money(score)}.`} max={400} height={94}>
        {E => { const X = scale(lo, hi, 10, E - 10); return <g><Sticks z={{ x: rest.map(r => r[0]), p: rest.map(r => r[1]) }} X={X} y={56} tall={78} c={ink.line} sw={5} least={0.004} /><Sticks z={{ x: worst.map(r => r[0]), p: worst.map(r => r[1]) }} X={X} y={56} tall={78} c={ink.bad} sw={5} least={0.004} />
          <Axis X={X} y={58} lo={lo} hi={hi} ticks={[-4, 2, 5, 8]} E={E} name="return from raw" /><L plain close c={ink.stored} fill={ink.stored} p={[[X(score), 58], [X(score) - 4, 66], [X(score) + 4, 66]]} /></g>; }}
      </Canvas></div>; })}
    <Key items={[{ name: 'the worst half of all outcomes', line: true, c: ink.bad }, { name: 'the other half', line: true, c: ink.line }, { name: 'average of the worst half', shape: 'triangle', c: ink.stored }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function MeansFigure() {
  const top = 0.1 + Math.max(...meansTest.map(r => Math.max(r.td, r.quantiles)));
  return <Figure id="drl-means"><div className="drl-pair">{[200, 1000].map(n => <div key={n}><p className="drl-name">median error of the mean at raw, after {n === 200 ? '200' : '1,000'} updates</p>
    <Canvas label={`Median absolute error of the learned mean at raw after ${n} updates. ${meansTest.filter(r => r.updates === n).map(r => `${r.sale}: TD ${num(r.td, 2)}, quantiles ${num(r.quantiles, 2)}`).join('; ')}.`} max={320} height={232}>
      {E => { const X = scale(0, top, 4, E - 40); return <g>{meansTest.filter(r => r.updates === n).map((r, i) => { const y = 12 + i * 45; return <g key={r.sale}><T x={4} y={y} a="start" c={ink.neutral}>{r.sale}</T>
        {[[r.td, ink.neutral], [r.quantiles, ink.stored]].map(([v, c], j) => <g key={j}><R x={4} y={y + 5 + j * 12} w={X(v) - 4} h={9} r={0} c={c} fill={c} o={j ? 0.25 : 0.8} /><T x={X(v) + 5} y={y + 13 + j * 12} a="start" c={c}>{v.toFixed(2)}</T></g>)}</g>; })}</g>; }}
    </Canvas></div>)}</div>
    <Key items={[{ name: 'TD: learn the mean (filled)', shape: 'square', c: ink.neutral }, { name: 'learn 32 quantiles, then average them (outlined)', shape: 'square', hollow: true, c: ink.stored }]} />
  </Figure>;
}
