import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './RmoShared.jsx';
import { again, fine, learn, leashes, panels, watch, weights, wordRuns } from '../../../data/reward-models-results.js';
import { LIKED, LOG_REF, REF, bestOf, indexOf, kl, score, tilt, tiltAt } from '../../../data/reward-models-model.js';

/* Drawings of the lesson on learned rewards. */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T>{xName && <T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>}
  </g>;
}
/** A line that is cut where it leaves [low, high]. */
export function clipped(points, low, high) {
  const parts = []; let part = [];
  points.forEach((q, i) => {
    const inside = v => v >= low && v <= high, before = points[i - 1];
    const cross = (a, b) => { const e = (inside(a[1]) ? b : a)[1] < low ? low : high; return [a[0] + (b[0] - a[0]) * (e - a[1]) / (b[1] - a[1]), e]; };
    if (inside(q[1])) { if (before && !inside(before[1])) part.push(cross(before, q)); part.push(q); }
    else if (part.length) { part.push(cross(before, q)); parts.push(part); part = []; }
  });
  if (part.length > 1) parts.push(part);
  return parts;
}
/** Leashes run from short (left) to loose (right); the last place is "no leash". */
export const NOTCHES = [...leashes, 0];
export const leashName = t => (t === 0 ? 'none' : String(t));

/* ------------------------------------------------ section 1 */

export function PathFigure() {
  const words = ['yes', 'open', 'until', 'eight'];
  return <Figure id="path">
    <Canvas label="The answer yes open until eight as a path of five decisions. After every word there are seven ways on: six words or END. Below, the numbers of possible answers by length: 1, 6, 36, 216, 1,296 and 7,776, together 9,331." height={176} max={290}>
      {E => { const step = (E - 34) / 5, x = i => 12 + i * step, y = 48; return <g>
        <T x={2} y={12} a="start" c={ink.text} b>five decisions</T>
        {words.map((w, i) => <g key={w}><L c={ink.got} sw={2.2} p={[[x(i) + 6, y], [x(i + 1) - 6, y]]} /><T x={x(i) + step / 2} y={y - 8} c={ink.got}>{w}</T></g>)}
        <L c={ink.got} sw={2.2} p={[[x(4) + 6, y], [x(5) - 4, y]]} /><T x={x(4) + step / 2} y={y - 8} c={ink.got}>END</T>
        {[0, 1, 2, 3, 4].map(i => <g key={i}>{[-1, 0, 1].map(d => <L key={d} plain c={ink.line} sw={1.1} p={[[x(i), y + 5], [x(i) + 8 * d + 6, y + 26]]} />)}<C x={x(i)} y={y} r={5} c={ink.text} fill={ink.fill} /></g>)}
        <R x={x(5) - 3} y={y - 5} w={10} h={10} c={ink.text} fill={ink.text} r={0} /><T x={E - 2} y={y + 24} a="end" c={ink.text}>reward</T>
        <T x={2} y={102} a="start" c={ink.text} b>or one choice among 9,331</T>
        {['1', '6', '36', '216', '1,296', '7,776'].map((n, k) => { const w = (E - 4) / 6; return <g key={n}>
          <R x={2 + k * w} y={112} w={w - 3} h={24} r={0} c={k === 4 ? ink.got : ink.line} fill={k === 4 ? ink.got : ink.fill} o={k === 4 ? 0.3 : 1} /><T x={2 + k * w + (w - 3) / 2} y={128} c={ink.text}>{n}</T><T x={2 + k * w + (w - 3) / 2} y={150} c={ink.muted}>{k}</T>
        </g>; })}
        <T x={E - 2} y={168} a="end" c={ink.muted}>words in the answer</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'the answer “yes open until eight” (it is one of the 1,296)', line: true, c: ink.got }, { name: 'a state: the words said so far; thin lines: other ways on', shape: 'circle', c: ink.text, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function PerWordFigure() {
  const rows = [['as callers like it', 1.7, 2.6], ['0.5 less for every answer', 1.2, 2.1], ['0.5 less for every word', 1.2, 1.1]];
  return <Figure id="per-word">
    <Canvas label="Two answers, yes with one word and yes until eight with three words, under three rewards. As callers like it: 1.7 and 2.6. With 0.5 less for every answer: 1.2 and 2.1, the long answer still leads. With 0.5 less for every word: 1.2 and 1.1, now the short answer leads." height={176} max={290}>
      {E => rows.map(([name, a, b], i) => { const y = 12 + i * 58, len = v => v / 2.6 * (E - 142); return <g key={name}>
        <T x={2} y={y} a="start" c={ink.text} b>{name}</T>
        {[['yes', a], ['yes until eight', b]].map(([t, v], j) => { const best = v === Math.max(a, b), c = best ? ink.got : ink.line; return <g key={t}>
          <T x={98} y={y + 17 + 17 * j} a="end">{t}</T><R x={104} y={y + 8 + 17 * j} w={len(v)} h={11} r={0} c={c} fill={c} o={0.45} /><T x={109 + len(v)} y={y + 17 + 17 * j} a="start" c={best ? ink.got : ink.neutral} b={best}>{fixed(v, 1)}</T>
        </g>; })}
      </g>; })}
    </Canvas>
    <Key items={[{ name: 'the better of the two', shape: 'square', c: ink.got }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

const story = score('words', weights.words['1000'][0]);
const named = [['yes', 'yes (the ring)', 'circle', ink.ref, true], ['yes open until eight', 'yes open until eight', 'diamond', ink.ref], ['yes until eight welcome', 'yes until eight welcome', 'triangle', ink.got], ['until until', 'until, twice', 'square', ink.warn], ['until until until until until', 'until, five times', 'cross', ink.warn]];
export function MapFigure() {
  const low = -14, W = 34, H = 26, cells = new Map(), ten = i => Math.max(low, LOG_REF[i] / Math.LN10);
  for (let i = 0; i < REF.length; i += 1) { const e = story[i] - LIKED[i], a = Math.min(W - 1, Math.floor((ten(i) - low) / -low * W)), b = Math.floor((e + 6) / 19 * H); cells.set(a * 100 + b, (cells.get(a * 100 + b) || 0) + 1); }
  return <Figure id="map">
    <Canvas label="All 9,331 answers. Across: their chance under the clerks, from 1 in 10 to 14 zeros after the point. Up: points of the scorer minus what callers like. Among answers with a chance above one in a hundred the error is small. Far to the left it reaches from minus 5 to plus 12. The answer until, five times, lies at the top." height={196} max={300}>
      {E => { const x0 = 26, x1 = E - 6, y0 = 26, y1 = 150, xs = v => x0 + (v - low) / -low * (x1 - x0), ys = v => y1 - (v + 6) / 19 * (y1 - y0), w = (x1 - x0) / W, h = (y1 - y0) / H; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[[-12, '−12'], [-8, '−8'], [-4, '−4'], [0, '0']]} yTicks={[[-5, '−5'], [0, '0'], [5, '5'], [10, '10']]} xName="chance under the clerks, power of 10" yName="scorer minus callers’ liking" />
        {[...cells].map(([k, n]) => <R key={k} x={x0 + Math.floor(k / 100) * w} y={y1 - (k % 100 + 1) * h} w={w} h={h} r={0} sw={0} c="none" fill={ink.neutral} o={0.16 + 0.16 * Math.log10(n)} />)}
        <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        {named.map(([a, , shape, c, ring]) => { const i = indexOf(a); return <Mark key={a} x={xs(ten(i))} y={ys(story[i] - LIKED[i])} shape={shape} c={c} hollow={ring} size={ring ? 8.5 : 4.4} />; })}
      </g>; }}
    </Canvas>
    <Key items={[...named.map(([a, name, shape, c, ring]) => { const i = indexOf(a); return { name: `${name}: scorer ${fixed(story[i], 2)}, callers ${fixed(LIKED[i], 2)}`, shape, c, hollow: ring }; }), { name: 'grey: how many of the 9,331 answers lie there; the lighter, the more', shape: 'square', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function PegsFigure() {
  return <Figure id="pegs">
    <Canvas label="Two policies on a leash. Above, the peg is the policy of a moment ago and moves along with every step, so many short steps lead anywhere. Below, the peg is the clerks and stays, so the policy comes to rest at a distance." height={158} max={290}>
      {E => { const x = i => 16 + i * (E - 34) / 5; return <g>
        <T x={2} y={12} a="start" c={ink.text} b>peg: the policy of a moment ago</T>
        {[0, 1, 2, 3, 4].map(i => <g key={i}><L c={ink.warn} p={[[x(i) + 4, 42], [x(i + 1) - 4, 42]]} /><L plain c={ink.ref} sw={3} p={[[x(i), 34], [x(i), 50]]} /></g>)}
        <C x={x(5)} y={42} r={5} c={ink.warn} fill={ink.warn} /><T x={E - 4} y={68} a="end" c={ink.neutral}>free to go on</T>
        <T x={2} y={94} a="start" c={ink.text} b>peg: the clerks</T>
        <L plain c={ink.ref} sw={3} p={[[x(0), 116], [x(0), 132]]} /><L plain c={ink.ref} sw={1.4} p={[[x(0), 124], [x(2.4) - 5, 124]]} /><C x={x(2.4)} y={124} r={5} c={ink.got} fill={ink.got} />
        <L c={ink.line} dash="3 3" p={[[x(2.4) + 7, 124], [x(3.2), 124]]} /><T x={x(3.2) + 5} y={128} a="start" c={ink.neutral}>more points</T><T x={x(1.2)} y={148} c={ink.ref}>leash</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'the peg that distance is measured from', line: true, c: ink.ref }]} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

const average = key => wordRuns[0][key].map((_, k) => wordRuns.reduce((s, r) => s + r[key][k], 0) / wordRuns.length);
export function TurnFigure() {
  const far = average('far'), promised = average('promised'), received = average('received');
  return <Figure id="turn">
    <Canvas label="Averages over 100 word counters. Across: distance from the clerks, square root of the KL, 0 to 5. The promise rises all the way to 2.99. What callers receive rises to about 0.47, turns, and falls to minus 6.64. 100 thin lines show the single scorers: all of them turn." height={224} max={300}>
      {E => { const x0 = 26, x1 = E - 8, y0 = 26, y1 = 180, xs = v => x0 + v / 5.3 * (x1 - x0), ys = v => y1 - (v + 7.2) / 12.4 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 1, 2, 3, 4, 5].map(v => [v, String(v)])} yTicks={[[-6, '−6'], [-3, '−3'], [0, '0'], [3, '3']]} xName="distance from the clerks, √KL" yName="gain over the clerks" />
        {wordRuns.map((r, i) => <L key={i} plain sw={0.5} c="#8a7440" p={r.far.map((f, k) => [xs(f), ys(r.received[k])])} />)}
        <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        <L plain c={ink.hope} sw={2.8} dash="7 3" p={far.map((f, k) => [xs(f), ys(promised[k])])} /><L plain c={ink.got} sw={2.8} p={far.map((f, k) => [xs(f), ys(received[k])])} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'promised: average points of the scorer', line: true, dash: '7 3', c: ink.hope }, { name: 'received: average of what callers like; thin lines: each of the 100 scorers', line: true, c: ink.got }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

const place = (t, x0, x1) => x0 + NOTCHES.indexOf(t) / (NOTCHES.length - 1) * (x1 - x0);
const titles = { words: 'words', 'words+repeats': 'words and repeats', 'no pairs': 'present, repeated,|length', 'hears more': 'hears more' };
export function PanelsFigure() {
  return <Figure id="panels">
    <Canvas label="Four panels, one for each scorer: what callers receive against the leash, from short on the left to none on the right. The scorer “words” turns near 0.5 and falls out of the picture. The scorer that also counts repeats turns near 0.1 and falls a little. The scorer with presence, repeats and length turns near 0.3 and falls to about 0. The one that also hears neighbouring pairs stays near its peak with 10,000 comparisons." height={306} max={330}>
      {E => panels.map((d, i) => { const w = (E - 8) / 2, left = (i % 2) * (w + 8), top = Math.floor(i / 2) * 152, x0 = left + 24, x1 = left + w - 4, y0 = top + 32, y1 = top + 116, ys = v => y1 - (v + 1) / 2.9 * (y1 - y0), at = k => x0 + k / (NOTCHES.length - 1) * (x1 - x0); return <g key={d.kind}>
        {titles[d.kind].split('|').map((line, j) => <T key={line} x={left + 2} y={top + 11 + 13 * j} a="start" c={ink.text} b>{line}</T>)}
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[-1, 0, 1].map(v => <T key={v} x={x0 - 4} y={ys(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 0)}</T>)}
        <L plain c={ink.text} sw={0.8} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        {[['few', ink.other, '5 3'], ['many', ink.got]].map(([key, c, dash]) => clipped(d[key].slice(1).map((v, k) => [at(k), v]), -1, 1.9).map((p, j) => <L key={key + j} plain c={c} sw={2.3} dash={dash} p={p.map(([x, v]) => [x, ys(v)])} />))}
        {[[5, '5'], [0.5, '0.5'], [0.05, '.05']].map(([t, s]) => <T key={s} x={place(t, x0, x1)} y={y1 + 13} c={ink.muted}>{s}</T>)}<T x={x1 + 2} y={y1 + 26} a="end" c={ink.muted}>leash … none</T>
      </g>; })}
    </Canvas>
    <Key items={[{ name: 'received, scorers told 10,000 comparisons', line: true, c: ink.got }, { name: 'received, scorers told 1,000 comparisons', line: true, dash: '5 3', c: ink.other }, { name: '0 is what the clerks give', line: true, dash: '4 3', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export const ARMS = [['clerks', ink.ref, undefined, 'circle'], ['policy', ink.got, undefined, 'diamond'], ['even draw', ink.hope, '7 3', 'square'], ['half and half', ink.warn, '3 3', 'triangle']];
export function AgainFigure() {
  const panel = (E, top, leash, low, high, ticks) => { const rows = again[`words ${leash}`], x0 = 26, x1 = E - 10, y0 = top + 26, y1 = top + 118, xs = v => x0 + v / 5 * (x1 - x0), ys = v => y1 - (v - low) / (high - low) * (y1 - y0); return <g key={leash}>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 1, 2, 3, 4, 5].map(v => [v, String(v)])} yTicks={ticks} yName={`received at leash ${leash}`} xName={leash === 0.1 ? 'rounds of 300 new comparisons' : ''} />
    <L plain c={ink.text} sw={0.8} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
    {ARMS.map(([name, c, dash, shape], i) => <g key={name}><L plain c={c} sw={2} dash={dash} p={rows[i].map((v, k) => [xs(k), ys(v)])} />{rows[i].map((v, k) => k > 0 && <Mark key={k} x={xs(k)} y={ys(v)} shape={shape} c={c} size={3} />)}</g>)}
  </g>; };
  return <Figure id="again">
    <Canvas label="What callers receive after each of five rounds of new comparisons, word counters. Leash 0.25: all start at minus 0.38; after one round the policy arm has fallen to minus 0.60 and the even draw risen to 0.36; after five rounds clerks minus 0.15, policy 0.56, even draw 0.28, half and half 0.60. Leash 0.1: start minus 2.62; half and half first falls to minus 5.39; after five rounds clerks minus 3.09, policy minus 1.00, even draw minus 0.08, half and half 0.21." height={300} max={300}>
      {E => <g>{panel(E, 0, 0.25, -0.8, 0.8, [[-0.5, '−.5'], [0, '0'], [0.5, '.5']])}{panel(E, 150, 0.1, -5.8, 1, [[-5, '−5'], [-3, '−3'], [0, '0']])}</g>}
    </Canvas>
    <Key items={[['clerks', 'from the clerks, as before'], ['policy', 'from the present policy'], ['even draw', 'any answer, all equally likely'], ['half and half', 'each answer from the clerks or the policy, by a coin toss']].map(([, name], i) => ({ name, shape: ARMS[i][3], c: ARMS[i][1] }))} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

const LEARN = [['whole', 'the whole answer is one choice', ink.got], ['critic', 'word by word, with a critic', ink.ref, '6 3'], ['ppo', 'word by word, PPO', ink.hope, '2 3']];
export function LearnFigure() {
  const { target, lines } = learn['0.25'];
  const panel = (E, top, key, low, high, ticks, name, last) => { const x0 = 26, x1 = E - 13, y0 = top + 26, y1 = top + 108, xs = v => x0 + v / 200 * (x1 - x0), ys = v => y1 - (v - low) / (high - low) * (y1 - y0); return <g key={key}>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 50, 100, 150, 200].map(v => [v, String(v)])} yTicks={ticks} yName={name} xName={last ? 'updates' : ''} />
    {key === 'received' && <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(target)], [x1, ys(target)]]} />}
    {LEARN.map(([id, , c, dash]) => <L key={id} plain c={c} sw={2.2} dash={dash} p={lines[id][key].map((v, k) => [xs(5 * k), ys(v)])} />)}
  </g>; };
  return <Figure id="learn">
    <Canvas label="Three learners at leash 0.25, means of 30 runs. Above: the gap to the best goal falls from 0.53 to below 0.02 for all three. Below: what callers receive first rises to between 0.62 and 0.69 after 15 to 20 updates, then falls back to about 0.07, near the 0 that the best policy gives." height={278} max={300}>
      {E => <g>{panel(E, 0, 'gap', 0, 0.55, [[0, '0'], [0.25, '.25'], [0.5, '.5']], 'gap to the best goal')}{panel(E, 136, 'received', -0.1, 0.75, [[0, '0'], [0.3, '.3'], [0.6, '.6']], 'what callers receive', true)}</g>}
    </Canvas>
    <Key items={[...LEARN.map(([, name, c, dash]) => ({ name, line: true, c, dash })), { name: 'what the best policy for this goal gives callers', line: true, dash: '4 3', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

export function CeilingFigure() {
  const n = 4, b = bestOf(story, n), t = tiltAt(story, kl(b));
  const order = Array.from(story.keys()).filter((_, i) => i % 3 === 0 || i === indexOf('until until until until until')).sort((i, j) => story[i] - story[j]);
  const curve = p => { const out = []; let last = -99; order.forEach(i => { if (story[i] - last > 0.08 && p[i] > 0) { out.push([story[i], Math.log10(p[i] / REF[i])]); last = story[i]; } }); const top = order[order.length - 1]; out.push([story[top], Math.log10(p[top] / REF[top])]); return out; };
  const most = Math.max(...t.map((v, i) => v / REF[i]));
  return <Figure id="ceiling">
    <Canvas label={`How many times as likely an answer becomes, against its points. Best of 4 never passes 4. The tilt with the same KL is a straight line on this scale and makes the favourite about ${Math.round(most / 100) * 100} times as likely.`} height={186} max={300}>
      {E => { const x0 = 38, x1 = E - 8, y0 = 26, y1 = 142, xs = v => x0 + (v + 3) / 8 * (x1 - x0), ys = v => y1 - (v + 3) / 7 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[[-2, '−2'], [0, '0'], [2, '2'], [4, '4']]} yTicks={[[-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴']]} xName="points of the scorer" yName="times as likely as before" />
        <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(Math.log10(n))], [x1, ys(Math.log10(n))]]} /><T x={x1} y={ys(Math.log10(n)) + 13} a="end" c={ink.text}>4</T>
        {[[t, ink.hope, '7 3'], [b, ink.got]].map(([p, c, dash]) => clipped(curve(p), -3, 4).map((q, j) => <L key={c + j} plain c={c} sw={2.6} dash={dash} p={q.map(([x, v]) => [xs(x), ys(v)])} />))}
      </g>; }}
    </Canvas>
    <Key items={[{ name: `best of 4: KL ${fixed(kl(b), 2)}, no answer more than 4 times as likely`, line: true, c: ink.got }, { name: `tilt with the same KL: the favourite ${(Math.round(most / 10) * 10).toLocaleString('en-US')} times as likely`, line: true, dash: '7 3', c: ink.hope }]} />
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function WatchFigure() {
  const shown = [['words', ink.got, undefined, 'words'], ['words+repeats', ink.other, '6 3', 'words and repeats']].map(([kind, ...rest]) => [watch.find(d => d.kind === kind), ...rest]);
  const lo = Math.log(0.01), hi = Math.log(5);
  const turn = d => d.received.indexOf(Math.max(...d.received));
  return <Figure id="watch">
    <Canvas label="Two panels over the same leashes, from 5 to 0.01. Above: what callers receive, highest near leash 0.5 for word counters and near 0.12 for counters of words and repeats. Below: how often callers choose the answer the scorer names. Each line passes one half close to its turn." height={286} max={300}>
      {E => { const x0 = 28, x1 = E - 15, at = k => x0 + (hi - Math.log(fine[k])) / (hi - lo) * (x1 - x0), xs = t => x0 + (hi - Math.log(t)) / (hi - lo) * (x1 - x0), ticks = [[5, '5'], [1, '1'], [0.1, '0.1'], [0.01, '0.01']];
        const a0 = 26, a1 = 118, b0 = 164, b1 = 246, ya = v => a1 - (v + 1) / 2.6 * (a1 - a0), yb = v => b1 - (v - 0.3) / 0.35 * (b1 - b0); return <g>
          <Axes x0={x0} x1={x1} y0={a0} y1={a1} xs={xs} ys={ya} xTicks={ticks} yTicks={[[-1, '−1'], [0, '0'], [1, '1']]} yName="received" />
          <Axes x0={x0} x1={x1} y0={b0} y1={b1} xs={xs} ys={yb} xTicks={ticks} yTicks={[[0.3, '.3'], [0.5, '.5']]} yName="callers choose what the scorer names" xName="leash" />
          <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, yb(0.5)], [x1, yb(0.5)]]} />
          {shown.map(([d, c, dash]) => <g key={d.kind}><L plain c={c} sw={1.2} dash="2 3" p={[[at(turn(d)), a0], [at(turn(d)), a1]]} /><L plain c={c} sw={1.2} dash="2 3" p={[[at(turn(d)), b0], [at(turn(d)), b1]]} />
            {clipped(d.received.map((v, k) => [at(k), v]), -1, 1.6).map((p, j) => <L key={j} plain c={c} sw={2.4} dash={dash} p={p.map(([x, v]) => [x, ya(v)])} />)}
            {clipped(d.agrees.map((v, k) => [at(k), v]), 0.3, 0.65).map((p, j) => <L key={j} plain c={c} sw={2.4} dash={dash} p={p.map(([x, v]) => [x, yb(v)])} />)}</g>)}
        </g>; }}
    </Canvas>
    <Key items={[...shown.map(([d, c, dash, name]) => ({ name: `scorer “${name}”; the dotted upright marks the turn`, line: true, c, dash })), { name: 'one half: the scorer’s word is worth a coin toss', line: true, dash: '4 3', c: ink.text }]} />
  </Figure>;
}
