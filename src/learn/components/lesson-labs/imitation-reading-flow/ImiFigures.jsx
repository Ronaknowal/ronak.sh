import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './ImiShared.jsx';
import { CHANGED, MOVES, OLD, PAYS, best, growth, guess, shares, visits, way, world } from '../../../data/imitation-model.js';
import { answers, ends, fewWalks, notesSet, runsAt100 } from '../../../data/imitation-results.js';

/* Drawings of the imitation lesson. */

const wet = world(), porter = best(wet).pi, calm = world(OLD, 0);
const seenWet = visits(wet, porter, 1).map(x => x > 1e-12), seenCalm = visits(calm, porter, 1).map(x => x > 1e-12);

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/** The path, 230 units wide with its margins, 5 rows high and the ravine below. `children(at)` draws over the places; `tint(s)` is a shade from 0 to 1. */
export const MAP = { cell: 23, w: 230, h: 137 };
export function PathMap({ x, y = 2, rows = OLD, tint, shade = ink.learner, children }) {
  const c = MAP.cell, w = rows === OLD ? wet : world(rows), at = s => {
    if (s >= w.n) { return s === w.n ? [x + 9.5 * c, y + 2.5 * c] : null; }
    const [i, j] = w.places[s]; return [x + (j + 0.5) * c, y + (i + 0.5) * c];
  };
  const look = { p: ink.way, g: ink.grass, m: ink.mud, '#': '#24211d', h: ink.ground };
  return <g>
    {rows.flatMap((row, i) => [...row].map((k, j) => <R key={`${i}:${j}`} x={x + j * c} y={y + i * c} w={c} h={c} r={0} c="#2f2b26" sw={0.8} fill={tint && k !== '#' ? ink.ground : look[k]} />))}
    {rows.flatMap((row, i) => [...row].map((k, j) => k === '#' && <g key={`${i}:${j}`}><L plain c={ink.muted} sw={1.4} p={[[x + j * c + 5, y + i * c + 5], [x + (j + 1) * c - 5, y + (i + 1) * c - 5]]} /><L plain c={ink.muted} sw={1.4} p={[[x + j * c + 5, y + (i + 1) * c - 5], [x + (j + 1) * c - 5, y + i * c + 5]]} /></g>))}
    {tint && w.places.map(([i, j], s) => tint(s) > 0 && <R key={s} x={x + j * c} y={y + i * c} w={c} h={c} r={0} c="#2f2b26" sw={0.8} fill={shade} o={tint(s)} />)}
    <L plain c={ink.warn} sw={2.4} p={[[x, y + 5 * c + 2], [x + 10 * c, y + 5 * c + 2]]} />
    <T x={x + 5 * c} y={y + 5 * c + 15} c={ink.warn}>ravine</T>
    <T x={x + 0.5 * c} y={y + 2.5 * c + 3.6} b c={ink.text}>S</T><T x={x + 9.5 * c} y={y + 2.5 * c + 3.6} b c={ink.text}>H</T>
    {children && children(at, w)}
  </g>;
}
/** A line through places: starts beside the S and ends beside the H. */
export function Way({ at, places, c, dash, shift = 0, sw = 3, plain }) {
  const p = places.map(at).filter(Boolean).map(([a, b]) => [a + shift, b + shift]);
  if (p.length < 2) return null;
  const pull = ([a, b], [q, r], d) => { const n = Math.hypot(q - a, r - b) || 1; return [a + d * (q - a) / n, b + d * (r - b) / n]; };
  const start = pull(p[0], p[1], 7), end = places.at(-1) === wet.n || places.at(-1) === 48 ? pull(p.at(-1), p.at(-2), 7) : p.at(-1);
  return <L p={[start, ...p.slice(1, -1), end]} c={c} sw={sw} dash={dash} plain={plain} />;
}
/** The move written at a place, as a short arrow. */
export function Move({ at, s, a, c = ink.porter, sw = 1.8 }) {
  const [x, y] = at(s), [di, dj] = MOVES[a];
  return <L c={c} sw={sw} head={4.6} p={[[x - 6 * dj, y - 6 * di], [x + 6.5 * dj, y + 6.5 * di]]} />;
}
const at = E => (E - MAP.w) / 2;
export const groundKey = [{ name: 'path, −1 a step', shape: 'square', c: '#7d725e' }, { name: 'grass, −2 a step', shape: 'square', c: '#4a4640', hollow: true }, { name: 'mud, −6 a step', shape: 'square', c: '#9b6a4c' }, { name: 'rock, no way through', shape: 'cross', c: ink.muted }];
/** Beside a guessed price: the key names the true one. */
export const trueKey = groundKey.map(x => ({ ...x, name: x.name.replace(', −', ', true price −') }));

export function PathFigure() {
  return <Figure id="path">
    <Canvas label="The mountain path from S to the hut H. It bends upwards around three rocks. Mud lies below the rocks, grass everywhere else, and the ravine runs along the lower edge. The porter goes around the rocks on the path." height={MAP.h + 6} max={260}>
      {E => <PathMap x={at(E)}>{place => <Way at={place} places={way(wet, porter)} c={ink.porter} />}</PathMap>}
    </Canvas>
    <Key items={[{ name: 'the porter’s walk when no foot slides', line: true, c: ink.porter }, ...groundKey]} />
  </Figure>;
}

export function NotesFigure() {
  return <Figure id="notes">
    <Canvas label={`Notes of five walks cover ${notesSet.places.length} of 46 places. Each noted place shows the porter’s move. The other places are empty.`} height={MAP.h + 6} max={260}>
      {E => <PathMap x={at(E)} tint={s => (notesSet.places.includes(s) ? 0.2 : 0)} shade={ink.porter}>{place => <g>
        {notesSet.places.filter(s => s !== wet.start).map(s => <Move key={s} at={place} s={s} a={porter[s].indexOf(1)} />)}
        {wet.places.map((_, s) => !notesSet.places.includes(s) && <T key={s} x={place(s)[0]} y={place(s)[1] + 3.6} c={ink.warn}>?</T>)}
      </g>}</PathMap>}
    </Canvas>
    <Key items={[{ name: 'arrow: the porter’s move, noted at this place', line: true, c: ink.porter }, { name: '?: no note', shape: 'square', c: ink.warn, hollow: true }]} />
  </Figure>;
}

export function GrowthFigure() {
  const eps = 0.01, T1 = 100, curves = [
    { name: 'the bound: T² times the mistake chance, never above T; reached when all mistakes come first and there is no way back', c: ink.warn, p: Array.from({ length: T1 }, (_, t) => Math.min(t + 1, (t + 1) ** 2 * eps)) },
    { name: 'mistakes spread evenly, no way back', c: ink.learner, dash: '7 4', p: growth(eps, T1, 0, false) },
    { name: 'mistakes spread evenly, half of the lost steps lead back', c: ink.judge, dash: '2 3', p: growth(eps, T1, 0.5, false) }];
  return <Figure id="growth">
    <Canvas label="Extra cost against the length of the task, for a mistake chance of 0.01. At 100 steps the bound is 100, even mistakes without a way back cost 37, and with a way back 2." height={186} max={320}>
      {E => { const x0 = 30, x1 = E - 40, y0 = 24, y1 = 154, xs = v => x0 + (v / T1) * (x1 - x0), ys = v => y1 - (v / 100) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [50, '50'], [100, '100']]} xTicks={[[0, '0'], [50, '50'], [100, '100']]} xName="steps T of the task" yName="extra cost" />
        {curves.map(({ name, c, dash, p }) => <g key={name}><L plain c={c} sw={2.6} dash={dash} p={[[x0, y1], ...p.map((v, t) => [xs(t + 1), ys(v)])]} /><T x={x1 + 5} y={ys(p.at(-1)) + 3.5} a="start" c={c}>{fixed(p.at(-1), 1)}</T></g>)}
      </g>; }}
    </Canvas>
    <Key items={curves.map(({ name, c, dash }) => ({ name, c, dash, line: true }))} />
  </Figure>;
}

export function DaggerFigure() {
  const boxes = [['1 the copy walks', 'where does it go?', ink.learner], ['2 the porter', 'names each move', ink.porter], ['3 all notes', 'old and new', ink.porter], ['4 copy again', 'from all notes', ink.learner]];
  return <Figure id="dagger">
    <Canvas label="A loop of four stations: the copy walks; the porter names the right move at each place it reached; the new notes join all the old ones; a new copy is made, and it walks next." height={132} max={300}>
      {E => { const w = 108, h = 42, X = [2, E - w - 2], Y = [4, 84], spot = [[X[0], Y[0]], [X[1], Y[0]], [X[1], Y[1]], [X[0], Y[1]]]; return <g>
        {boxes.map(([a, b, c], i) => <g key={a}><R x={spot[i][0]} y={spot[i][1]} w={w} h={h} c={c} /><T x={spot[i][0] + w / 2} y={spot[i][1] + 17} b c={c}>{a}</T><T x={spot[i][0] + w / 2} y={spot[i][1] + 32}>{b}</T></g>)}
        <L p={[[X[0] + w + 2, 25], [X[1] - 2, 25]]} /><L p={[[X[1] + w / 2, 48], [X[1] + w / 2, 82]]} /><L p={[[X[1] - 2, 105], [X[0] + w + 2, 105]]} /><L p={[[X[0] + w / 2, 82], [X[0] + w / 2, 48]]} />
      </g>; }}
    </Canvas>
  </Figure>;
}

export function CoverFigure() {
  const both = [['calm days: always the same 11 places', seenCalm], ['wet days: 23 places in the end', seenWet]];
  return <Figure id="cover">
    <Canvas label="Two maps of the places that the porter’s walks can cover. On calm days only the 11 places of the path itself. On wet days also places below it, 23 in all." height={2 * (MAP.h + 24)} max={260}>
      {E => both.map(([name, seen], k) => <g key={name}><T x={at(E)} y={12 + k * (MAP.h + 24)} a="start" c={ink.text}>{name}</T>
        <PathMap x={at(E)} y={18 + k * (MAP.h + 24)} tint={s => (seen[s] ? 0.55 : 0)} shade={ink.porter} /></g>)}
    </Canvas>
    <Key items={[{ name: 'the porter can be seen here', shape: 'square', c: '#a9a397' }, { name: 'never seen', shape: 'square', c: '#4a4640', hollow: true }, groundKey[3]]} />
  </Figure>;
}

const futures = [6, 2].map(mud => [OLD, CHANGED].map(rows => { const g = guess(rows, mud, 0, false); return way(g.w, best(g.w, g.r).pi); }));
export function FutureFigure() {
  return <Figure id="future">
    <Canvas label="Two maps. Before the rockfall the reward with mud at 6 and the reward with mud at 2 give the same walk. After it, one goes round over the grass above, the other wades through the mud." height={2 * (MAP.h + 24)} max={260}>
      {E => [OLD, CHANGED].map((rows, k) => <g key={k}><T x={at(E)} y={12 + k * (MAP.h + 24)} a="start" c={ink.text}>{k ? 'after the rockfall' : 'before the rockfall'}</T>
        <PathMap x={at(E)} y={18 + k * (MAP.h + 24)} rows={rows}>{place => <g><Way at={place} places={futures[0][k]} c={ink.porter} shift={-2.5} /><Way at={place} places={futures[1][k]} c={ink.other} dash="6 4" shift={2.5} /></g>}</PathMap></g>)}
    </Canvas>
    <Key items={[{ name: 'best walk if mud costs 6', line: true, c: ink.porter }, { name: 'best walk if mud costs 2', line: true, dash: '6 4', c: ink.other }, ...trueKey.slice(2)]} />
  </Figure>;
}

export function RoutesFigure() {
  const sets = [['at the start: all alike', [1 / 3, 1 / 3, 1 / 3], '1.0'], ['at the end: weight −0.834', [0.616, 0.268, 0.116], '0.5']];
  return <Figure id="routes">
    <Canvas label="Shares of three routes with 0, 1 and 2 muddy places. At the start each has one third and the average is 1 muddy place. At the end the shares are 0.616, 0.268 and 0.116 and the average is 0.5." height={174} max={260}>
      {E => sets.map(([name, p, mean], k) => <g key={name}><T x={2} y={12 + 88 * k} a="start" c={ink.text}>{name}</T>
        {p.map((v, i) => <g key={i}><T x={44} y={29 + 88 * k + 18 * i} a="end" c={ink.muted}>{`mud ${i}`}</T><R x={50} y={19 + 88 * k + 18 * i} w={v * (E - 100) / 0.62} h={13} c={ink.learner} fill={ink.learner} o={0.35} r={0} /><T x={55 + v * (E - 100) / 0.62} y={29 + 88 * k + 18 * i} a="start">{fixed(v, 3)}</T></g>)}
        <T x={50} y={83 + 88 * k} a="start" c={ink.muted}>{`average mud ${mean}; porter 0.5`}</T></g>)}
    </Canvas>
  </Figure>;
}

const mine = shares(wet, wet.places.map(() => [0.25, 0.25, 0.25, 0.25])), theirs = shares(wet, porter), total = rows => rows.d.map(row => row.reduce((a, b) => a + b, 0));
const mineAt = total(mine), theirsAt = total(theirs), strong = xs => { const top = Math.max(...xs); return s => (xs[s] / top > 0.004 ? 0.12 + 0.85 * Math.sqrt(xs[s] / top) : 0); };
export function VisitsFigure() {
  const maps = [['the porter’s visits', strong(theirsAt), ink.porter], ['the learner’s visits, before learning', strong(mineAt), ink.learner], ['the judge: how likely the porter?', s => { const j = theirsAt[s] / (theirsAt[s] + mineAt[s]); return j > 0.02 ? 0.95 * j : 0; }, ink.judge]];
  return <Figure id="visits">
    <Canvas label="Three maps of the same places. The porter’s visits lie on the path. A learner that steps at random visits places around the start and falls often. The judge’s answer is high on the path beyond the start and near zero on the grass." height={3 * (MAP.h + 24)} max={260}>
      {E => maps.map(([name, tint, shade], k) => <g key={name}><T x={at(E)} y={12 + k * (MAP.h + 24)} a="start" c={shade}>{name}</T><PathMap x={at(E)} y={18 + k * (MAP.h + 24)} tint={tint} shade={shade} /></g>)}
    </Canvas>
    <p className="imi-caption-note">A stronger shade means more visits, or a surer “from the porter”. In the first two maps each map has its own scale.</p>
  </Figure>;
}

export const pays = [['difference', 'log Judge − log(1 − Judge)', ink.learner, undefined], ['log', 'log Judge', ink.warn, '7 4'], ['minus', '−log(1 − Judge)', ink.judge, '2 3']];
export function PaysFigure() {
  return <Figure id="pays">
    <Canvas label="Three kinds of pay against the judge’s answer from 0 to 1. Log Judge is never above zero. Minus log of one minus Judge is never below zero. Their sum, the difference of logs, crosses zero at one half." height={192} max={320}>
      {E => { const x0 = 30, x1 = E - 8, y0 = 24, y1 = 160, xs = v => x0 + v * (x1 - x0), ys = v => (y0 + y1) / 2 - (v / 4) * (y1 - y0) / 2, grid = Array.from({ length: 97 }, (_, i) => 0.02 + i / 100); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[-3, '−3'], [0, '0'], [3, '3']]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1', 'end']]} xName="Judge: from the porter?" yName="pay for the step" />
        <L plain c={ink.muted} sw={1} p={[[x0, ys(0)], [x1, ys(0)]]} />
        {pays.map(([k, , c, dash]) => <L key={k} plain c={c} dash={dash} sw={2.6} p={grid.map(j => [xs(j), ys(PAYS[k](j))])} />)}
      </g>; }}
    </Canvas>
    <Key items={pays.map(([, name, c, dash]) => ({ name: `${name}${c === ink.warn ? ': never above 0' : c === ink.judge ? ': never below 0' : ': both signs'}`, line: true, c, dash }))} />
  </Figure>;
}

export function CueFigure() {
  return <Figure id="cue">
    <Canvas label="Falling stones cause the porter to stand still. Standing still now shows in the notes of the next step as stood still before. The copy uses this last mark to decide, although it is an effect of the stones and not a reason to stop." height={150} max={300}>
      {E => { const w = 100, X = [2, E - w - 2]; return <g>
        <R x={X[0]} y={4} w={w} h={34} c={ink.warn} /><T x={X[0] + w / 2} y={25}>stones fall</T>
        <R x={X[1]} y={4} w={w} h={34} c={ink.porter} /><T x={X[1] + w / 2} y={25}>porter stands</T>
        <R x={X[1]} y={92} w={w} h={34} c={ink.porter} /><T x={X[1] + w / 2} y={113}>stood before</T>
        <R x={X[0]} y={92} w={w} h={34} c={ink.learner} /><T x={X[0] + w / 2} y={113}>copy stands</T>
        <L p={[[X[0] + w + 2, 21], [X[1] - 2, 21]]} /><L p={[[X[1] + w / 2, 40], [X[1] + w / 2, 90]]} /><T x={X[1] + w / 2 - 6} y={69} a="end" c={ink.muted}>next step</T>
        <L dash="5 4" c={ink.learner} p={[[X[1] - 2, 109], [X[0] + w + 2, 109]]} />
        <T x={E / 2} y={143} c={ink.muted}>the copy reads the arrow backwards</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'causes, or is noted as', line: true, c: ink.line }, { name: 'dashed: what the copy goes by', line: true, dash: '5 4', c: ink.learner }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- measured results */

const ruleName = { commonest: 'commonest move where no note is', nearest: 'nearest noted place' };
export function AnswersFigure() {
  return <Figure id="answers">
    <Canvas label={`Chance to reach the hut against the number of answers, for two rules. ${answers.map(r => `${r.rule}, ${r.labels} answers: copy ${fixed(r.clone[0], 3)}, DAgger ${fixed(r.dagger[0], 3)}`).join('. ')}.`} height={366} max={320}>
      {E => ['commonest', 'nearest'].map((rule, k) => { const x0 = 34, x1 = E - 10, y0 = 38 + 184 * k, y1 = y0 + 108, xs = v => x0 + 8 + (Math.log2(v / 25) / 5) * (x1 - x0 - 16), ys = v => y1 - ((v - 0.6) / 0.4) * (y1 - y0), rows = answers.filter(r => r.rule === rule); return <g key={rule}>
        <T x={2} y={y0 - 26} a="start" c={ink.text}>{ruleName[rule]}</T>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0.6, '0.6'], [0.8, '0.8'], [1, '1']]} xTicks={rows.map(r => [r.labels, String(r.labels)])} xName="answers of the porter" yName="chance of the hut" />
        <L plain c={ink.muted} sw={1} dash="2 3" p={[[x0, ys(0.9926)], [x1, ys(0.9926)]]} />
        {[['clone', ink.other, 'square', -2.5], ['dagger', ink.learner, 'circle', 2.5]].map(([m, c, shape, off]) => <g key={m}>
          <L plain c={c} sw={2} p={rows.map(r => [xs(r.labels) + off, ys(r[m][0])])} />
          {rows.map(r => <g key={r.labels}><L plain c={c} sw={2} p={[[xs(r.labels) + off, ys(r[m][1])], [xs(r.labels) + off, ys(r[m][2])]]} /><Mark x={xs(r.labels) + off} y={ys(r[m][0])} shape={shape} c={c} size={3} /></g>)}</g>)}
      </g>; })}
    </Canvas>
    <Key items={[{ name: 'copy: the porter walks all the time', shape: 'square', c: ink.other }, { name: 'DAgger: the copy walks, the porter answers', shape: 'circle', c: ink.learner }, { name: 'dotted: the porter, 0.993', line: true, dash: '2 3', c: ink.muted }]} />
    <p className="imi-caption-note">Marks are means over 200 sets of notes, upright bars their 95% intervals. The scale begins at 0.6.</p>
  </Figure>;
}

/** One dot per run. rows: [name, values, colour]. */
function Strips({ E, rows, lo, ticks, name }) {
  const x0 = 6, x1 = E - 8, xs = v => x0 + ((v - lo) / (1 - lo)) * (x1 - x0), H = 44;
  return <g>{rows.map(([text, values, c], k) => <g key={text}><T x={2} y={12 + H * k} a="start" c={c}>{text}</T>
    {values.map((v, i) => <C key={i} x={xs(Math.max(lo, v))} y={20 + H * k + ((i * 7) % 11) * 1.5} r={1.9} c={c} fill={c} sw={0.4} />)}</g>)}
    <L plain c={ink.axis} p={[[x0, H * rows.length], [x1, H * rows.length]]} />
    {ticks.map((v, i) => <T key={v} x={xs(v) + (i === ticks.length - 1 ? 4 : 0)} y={H * rows.length + 14} a={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} c={ink.muted}>{String(v)}</T>)}
    <T x={x1 + 4} y={H * rows.length + 28} a="end" c={ink.muted}>{name}</T></g>;
}
const stripHeight = n => 44 * n + 34;
export function RunsFigure() {
  const rows = ['commonest', 'nearest'].flatMap(rule => [['clone', ink.other, 'copy'], ['dagger', ink.learner, 'DAgger']].map(([m, c, name]) => [`${name}, ${rule === 'commonest' ? 'commonest move' : 'nearest place'}`, runsAt100[rule][m], c]));
  return <Figure id="runs">
    <Canvas label="Every run at 100 answers, one dot each, 200 dots in each of four rows. All rows pile up near 0.99; the copies have a longer tail towards low chances than DAgger." height={stripHeight(4)} max={330}>{E => <Strips E={E} rows={rows} lo={0} ticks={[0, 0.5, 1]} name="chance of the hut, 100 answers" />}</Canvas>
    <p className="imi-caption-note">One dot is one run. Its height within a row has no meaning.</p>
  </Figure>;
}
const payName = Object.fromEntries(pays.map(([k, name]) => [k, name])); payName['minus log'] = payName.minus;
export function EndsFigure() {
  return <Figure id="ends">
    <Canvas label={ends.map(r => `${payName[r.pay]}, end ${r.end ? 'as a place' : 'worth 0'}: mean ${fixed(r.hut[0], 3)}`).join('. ')} height={stripHeight(6)} max={330}>{E => <Strips E={E} rows={ends.map(r => [`${payName[r.pay]}`, r.runs, r.end ? ink.learner : ink.warn])} lo={0} ticks={[0, 0.5, 1]} name="chance of the hut" />}</Canvas>
    <p className="imi-caption-note">One dot is one run. Its height within a row has no meaning.</p>
    <Key items={[{ name: 'the end counted as a place', shape: 'circle', c: ink.learner }, { name: 'the end worth 0', shape: 'circle', c: ink.warn }]} />
  </Figure>;
}
export function FewWalksFigure() {
  return <Figure id="few-walks">
    <Canvas label={fewWalks.map(r => `${r.walks} walks a round: ${[...r.runs].sort((a, b) => a - b).map(v => fixed(v, 2)).join(', ')}`).join('. ')} height={stripHeight(3)} max={330}>{E => <Strips E={E} rows={fewWalks.map(r => [`${r.walks} walks a round`, r.runs, ink.learner])} lo={0} ticks={[0, 0.5, 1]} name="chance of the hut, ten runs each" />}</Canvas>
    <p className="imi-caption-note">One dot is one run. Its height within a row has no meaning.</p>
  </Figure>;
}
