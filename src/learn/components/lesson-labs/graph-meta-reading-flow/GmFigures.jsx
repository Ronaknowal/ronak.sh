import { C, Canvas, Figure, Key, L, Mark, Piece, R, T, fixed, ink } from './GmShared.jsx';
import { loosePieces, mean, nameMessages, namedPieces, renewedAverages } from '../../../data/graph-meta-model.js';
import results from '../../../data/graph-meta-results.js';

/* Drawings of the lesson Graph Neural Network-Based Meta-Learning. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const own = [{ c: ink.harbour, letter: 'H' }, { c: ink.meadow, letter: 'M' }, { c: ink.third, letter: 'T' }];
const violet = '#b79cf2', pink = '#e58fc0';
/** One look for each rule, in every drawing. */
export const rules = {
  average: { name: 'class average', shape: 'square', c: ink.neutral }, renewed: { name: 'renewed averages', shape: 'circle', c: violet },
  careful: { name: 'careful renewed averages', shape: 'circle', hollow: true, c: violet }, spread: { name: 'label spreading', shape: 'triangle', c: pink },
  told: { name: 'renewed, told “equal numbers”', shape: 'diamond', c: ink.text }, 'equal only': { name: 'equal totals only', shape: 'diamond', hollow: true, c: ink.text },
};

/** A line of colour warmth, 0 to 10. */
export const warmth = E => plot({ x0: 14, x1: E - 14, y0: 0, y1: 1, xs: [1, 11], ys: [0, 1] });
export function Line({ E, y, b }) {
  return <g><L plain c={ink.axis} p={[[6, y], [E - 6, y]]} />{[2, 4, 6, 8, 10].map(v => <L key={v} plain c={ink.axis} p={[[b.x(v), y], [b.x(v), y + 3]]} />)}</g>;
}
/** The average of a puzzle: a tall mark on the line. */
export const Average = ({ x, y, c }) => <L plain c={c} sw={3} p={[[x, y - 8], [x, y + 8]]} />;

export function TableFigure() {
  const steps = renewedAverages(loosePieces, 2);
  const rows = [
    { title: 'alone: nearer to Meadow', loose: [5], name: [1], centre: null },
    { title: 'together, first names', loose: loosePieces, name: steps[0].name, centre: null },
    { title: 'averages of these names: 3 and 7.75', loose: loosePieces, name: steps[1].name, centre: steps[1].centre },
  ];
  return <Figure id="table"><Canvas label="Three rows of puzzle pieces on a line from cool to warm. Alone, piece 5 is nearer to Meadow at 7 than to Harbour at 2. Together, pieces 3 and 4 are first named Harbour and 5, 9 and 10 Meadow. The averages are then 3 and 7.75, and piece 5 is nearer to Harbour." height={204} max={330}>
    {E => { const b = warmth(E); return <g>{rows.map((r, i) => { const y = 34 + i * 56; return <g key={i}><T x={6} y={y - 20} a="start" c={ink.text}>{r.title}</T><Line E={E} y={y + 12} b={b} />
      {r.centre && r.centre.map((c, n) => <Average key={n} x={b.x(c)} y={y + 14} c={own[n].c} />)}
      {namedPieces.map((v, n) => <Piece key={n} x={b.x(v)} y={y} solid {...own[n]} />)}{r.loose.map((v, j) => <Piece key={v} x={b.x(v)} y={y} {...own[r.name[j]]} size={v === 5 ? 8.5 : 7} sw={v === 5 ? 2.4 : 1.6} />)}
      </g>; })}{[2, 3, 4, 5, 7, 9, 10].map(v => <T key={v} x={b.x(v)} y={186} c={v === 5 ? ink.text : undefined}>{v}</T>)}<T x={6} y={200} a="start">cool</T><T x={E - 6} y={200} a="end">warm</T></g>; }}
  </Canvas><Key items={[{ name: 'H, filled: the known piece of Harbour', shape: 'square', c: ink.harbour }, { name: 'M, filled: the known piece of Meadow', shape: 'square', c: ink.meadow }, { name: 'hollow: a loose piece with its present name (5 has the thick edge)', shape: 'square', hollow: true, c: ink.neutral }, { name: 'tall mark: the average of a puzzle', line: true, c: ink.neutral }]} /></Figure>;
}

const places = [['2', 0, 0.02, 0.3], ['7', 1, 0.98, 0.3], ['3', null, 0.02, 0.78], ['4', null, 0.3, 1], ['9', null, 0.72, 1], ['10', null, 0.98, 0.78]];
export function GraphFigure() {
  const share = nameMessages(loosePieces, 4, 1)[0].share[4], at = [0, 1, 2, 3, 5, 6];
  const alone = nameMessages([5], 4, 1)[0].share[2];
  const panel = (x, w, all) => { const mid = [x + w / 2, 62], spot = p => [x + 9 + p[2] * (w - 18), 28 + p[3] * 80]; return <g key={x}>
    {places.map((p, i) => { if (!all && i > 1) return null; const a = all ? share[at[i]] : alone[i], s = spot(p); return <L key={i} plain c={i < 2 ? own[i].c : ink.line} sw={0.8 + 14 * a} p={[s, mid]} />; })}
    {places.map((p, i) => { if (!all && i > 1) return null; const s = spot(p); return <g key={i}><Piece x={s[0]} y={s[1]} size={6.4} c={i < 2 ? own[i].c : ink.line} solid={i < 2} letter={i < 2 ? own[i].letter : ''} /><T x={s[0]} y={p[3] > 0.9 ? s[1] + 18 : s[1] - 11}>{p[0]}</T></g>; })}
    <Piece x={mid[0]} y={mid[1]} size={9} c={ink.text} sw={2} letter="?" /><T x={mid[0]} y={all ? mid[1] - 13 : mid[1] + 20} c={ink.text}>5</T></g>; };
  return <Figure id="graph"><Canvas label={`Two graphs. Left: piece 5 hears only the known pieces, Harbour with share ${fixed(alone[0], 2)} and Meadow with ${fixed(alone[1], 2)}. Right: it hears all six other pieces; piece 4 has the largest share, ${fixed(share[3], 2)}.`} height={132} max={320}>
    {E => { const w = (E - 24) / 2; return <g><T x={w / 2 + 4} y={11} c={ink.text}>one at a time</T><T x={w * 1.5 + 20} y={11} c={ink.text}>all at once</T>{panel(4, w, false)}{panel(20 + w, w, true)}<L plain c={ink.faint} p={[[w + 12, 4], [w + 12, 128]]} /></g>; }}
  </Canvas></Figure>;
}

/** Who hears whom, for four rules that you know. Each panel: two named pieces for each puzzle above, two loose ones below. */
export function RulesFigure() {
  const panels = [['vote', 'one round'], ['class average', 'two rounds'], ['renewed averages', 'again and again'], ['label spreading', 'many rounds']];
  return <Figure id="rules"><Canvas label="Four panels. Vote: the loose pieces hear every named piece. Class average: named pieces of one puzzle first meet in an average, then loose pieces hear the averages. Renewed averages: the averages also hear the loose pieces. Label spreading: all pieces hear their neighbours, only names travel." height={262} max={330}>
    {E => { const w = (E - 12) / 2; return <g>{panels.map(([name, note], i) => { const x = (i % 2) * (w + 12), y = Math.floor(i / 2) * 132, col = k => x + 11 + k * (w - 22) / 3, top = y + 42, middle = y + 73, low = y + 106, looseX = [x + w * 0.3, x + w * 0.7], meanX = [x + w * 0.25, x + w * 0.75];
      const line = (p, q, both, c = ink.line) => <L key={`${p}${q}`} plain={false} head={4} c={c} sw={1.3} p={both ? [p, q] : [p, q]} />;
      const end = (p, q, r = 9) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [q[0] - (q[0] - p[0]) * r / d, q[1] - (q[1] - p[1]) * r / d]; };
      const arrow = (p, q, c) => line(end(q, p), end(p, q), false, c);
      return <g key={name}><T x={x + w / 2} y={y + 12} c={ink.text} b>{name}</T><T x={x + w / 2} y={y + 25}>{note}</T>
        {i === 0 && looseX.map(l => [0, 1, 2, 3].map(k => arrow([col(k), top], [l, low], own[k < 2 ? 0 : 1].c)))}
        {(i === 1 || i === 2) && [0, 1, 2, 3].map(k => arrow([col(k), top], [meanX[k < 2 ? 0 : 1], middle], own[k < 2 ? 0 : 1].c))}
        {i === 1 && looseX.map(l => meanX.map((m, n) => arrow([m, middle], [l, low], own[n].c)))}
        {i === 2 && looseX.map(l => meanX.map((m, n) => { const p = [m, middle], q = [l, low]; return <g key={`${l}${m}`}><L plain c={own[n].c} sw={1.3} p={[end(q, p), end(p, q)]} />{line(p, end(p, q), false, own[n].c)}{line(q, end(q, p), false, own[n].c)}</g>; }))}
        {i === 3 && [[[col(0), top], [looseX[0], low]], [[col(1), top], [looseX[0], low]], [[looseX[1], low], [looseX[0], low]], [[col(2), top], [looseX[1], low]], [[col(3), top], [looseX[1], low]]].map(([p, q], k) => <g key={k}><L plain c={ink.line} sw={1.3} p={[end(q, p), end(p, q)]} />{line(p, end(p, q))}{k === 2 && line(q, end(q, p))}</g>)}
        {[0, 1, 2, 3].map(k => <Piece key={k} x={col(k)} y={top} size={6} solid {...own[k < 2 ? 0 : 1]} />)}{looseX.map((l, k) => <Piece key={k} x={l} y={low} size={6} c={ink.line} />)}
        {(i === 1 || i === 2) && meanX.map((m, n) => <C key={n} x={m} y={middle} r={6} c={own[n].c} fill={ink.ground} sw={2.4} />)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'the average of a puzzle', shape: 'circle', hollow: true, c: ink.harbour }, { name: 'an arrow: is heard by', line: true, c: ink.line }]} /></Figure>;
}

const numbers = [1, 2, 3, 6, 10, 15];
export function GainsFigure() {
  const g = results.gain['1 named'], lines = [['renewed', 'renewed averages (what the others show)'], ['equal only', 'equal totals only (what a promise tells)']];
  return <Figure id="gains"><Canvas label={lines.map(([k, n]) => `${n}: ${numbers.map(v => `${fixed(100 * g[`${v} of each`][k][0], 1)} points with ${v}`).join(', ')}`).join('. ')} height={176} max={330}>
    {E => { const b = plot({ x0: 26, x1: E - 12, y0: 20, y1: 136, xs: [0, 16], ys: [0, 14] }); return <g><T x={6} y={11} a="start">points above the class average</T>
      {[0, 5, 10].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} p={[[26, b.y(v)], [E - 8, b.y(v)]]} /><T x={21} y={b.y(v) + 4} a="end">{v}</T></g>)}
      {lines.map(([k]) => <g key={k}><L plain c={rules[k].c} sw={1.8} dash={k === 'renewed' ? undefined : '6 4'} p={numbers.map(v => [b.x(v), b.y(100 * g[`${v} of each`][k][0])])} />{numbers.map(v => { const [m, h] = g[`${v} of each`][k].map(q => 100 * q); return <g key={v}><L plain c={rules[k].c} p={[[b.x(v), b.y(m - h)], [b.x(v), b.y(m + h)]]} /><Mark x={b.x(v)} y={b.y(m)} size={3.6} {...rules[k]} /></g>; })}</g>)}
      {numbers.map(v => <T key={v} x={b.x(v)} y={150}>{v}</T>)}<T x={(E + 14) / 2} y={168}>unnamed drawings of each sign</T></g>; }}
  </Canvas><Key items={lines.map(([k, name]) => ({ ...rules[k], name }))} /></Figure>;
}

const mixes = [['15 of each', [15, 15, 15, 15, 15]], ['uneven', results.mixture.uneven], ['very uneven', results.mixture['very uneven']], ['one kind', [15]]];
export function MixtureFigure() {
  const shown = ['average', 'renewed', 'careful', 'spread', 'told'], v = results.right['1 named'];
  return <Figure id="mixture"><Canvas label={mixes.map(([e]) => `${e}: ${shown.map(r => `${rules[r].name} ${percent(mean(v[e][r]), 1)}`).join(', ')}`).join('. ')} height={308} max={330}>
    {E => { const b = plot({ x0: 12, x1: E - 14, y0: 0, y1: 1, xs: [0, 1], ys: [0, 1] }); return <g>{mixes.map(([e, m], i) => { const y = 12 + i * 68, all = m.reduce((s, x) => s + x, 0); let at = E - 102; return <g key={e}><T x={12} y={y} a="start" b c={ink.text}>{e}</T>
      {m.map((x, k) => { const w = 88 * x / all, left = at; at += w; return <R key={k} x={left} y={y - 8} w={Math.max(1, w - 1.5)} h={8} r={0} c={ink.muted} fill={k % 2 ? ink.fill : ink.muted} sw={1} />; })}
      <L plain c={ink.axis} p={[[12, y + 30], [E - 14, y + 30]]} />{[0, 0.5, 1].map(q => <L key={q} plain c={ink.axis} p={[[b.x(q), y + 27], [b.x(q), y + 33]]} />)}
      {/* Each rule has a lane of its own, so no mark can hide another. */}
      {shown.map((r, k) => <Mark key={r} x={b.x(mean(v[e][r]))} y={y + 30 + (k - 2) * 9} size={3.4} {...rules[r]} />)}</g>; })}
      {[0, 0.5, 1].map(q => <T key={q} x={b.x(q)} y={286} a={['start', 'middle', 'end'][q * 2]}>{percent(q)}</T>)}<T x={E / 2} y={302}>right answers</T></g>; }}
  </Canvas><Key items={[...shown.map(r => rules[r]), { name: 'the bar: how the unnamed drawings are divided among the five signs (typical division)', shape: 'square', c: ink.muted }]} /></Figure>;
}

export function TiedFigure() {
  const t = results.tied, ends = ['15 of each', 'one kind'];
  return <Figure id="tied"><Canvas label={`Nine settings of renewed averages. With 15 of each they get ${percent(Math.min(...t.map(s => s['15 of each'])), 1)} to ${percent(Math.max(...t.map(s => s['15 of each'])), 1)}, with one kind ${percent(Math.min(...t.map(s => s['one kind'])), 1)} to ${percent(Math.max(...t.map(s => s['one kind'])), 1)}.`} height={176} max={300}>
    {E => { const b = plot({ x0: 62, x1: E - 26, y0: 12, y1: 136, xs: [0, 1], ys: [0.2, 1] }); return <g>{[0.2, 0.4, 0.6, 0.8, 1].map(v => <g key={v}><L plain c={ink.faint} p={[[44, b.y(v)], [E - 10, b.y(v)]]} /><T x={40} y={b.y(v) + 4} a="end">{percent(v)}</T></g>)}
      {t.map((s, i) => { const mine = s.tau === 0.1 && s.weight === 1, look = s.weight < 1 ? rules.careful : mine ? rules.renewed : { shape: 'circle', c: ink.line }; return <g key={i}><L plain c={look.c} sw={mine || s.weight < 1 ? 2.2 : 1.2} p={ends.map((e, k) => [b.x(k), b.y(s[e])])} />{ends.map((e, k) => <Mark key={e} x={b.x(k)} y={b.y(s[e])} size={3.2} {...look} />)}</g>; })}
      <T x={b.x(0)} y={154}>15 of each</T><T x={b.x(1)} y={154} a="middle">one kind</T><T x={E / 2} y={171}>right answers</T></g>; }}
  </Canvas><Key items={[rules.renewed, rules.careful, { name: 'the other seven settings', shape: 'circle', c: ink.line }]} /></Figure>;
}

export function BandsFigure() {
  const { named, loose, truth, names } = results.card, every = [...named, ...loose], xs = [0, 1].map(k => [Math.min(...every.map(p => p[k])), Math.max(...every.map(p => p[k]))]);
  const wrong = k => names[k].filter((n, i) => n !== truth[i]).length;
  return <Figure id="bands"><Canvas label={`One card of shaded puzzles, drawn three times. Three wavy bands of 20 loose pieces, one known piece in each. Wrong names: class average ${wrong('average')}, piece by piece ${wrong('piece by piece')}, side by side ${wrong('side by side')}.`} height={E => 3 * (E * 0.5 + 20)} max={300}>
    {E => { const h = E * 0.5, span = Math.max((xs[0][1] - xs[0][0]) / (E - 20), (xs[1][1] - xs[1][0]) / (h - 12)); return <g>{['average', 'piece by piece', 'side by side'].map((k, i) => { const top = i * (h + 20) + 16, at = p => [E / 2 + (p[0] - (xs[0][0] + xs[0][1]) / 2) / span, top + h / 2 - (p[1] - (xs[1][0] + xs[1][1]) / 2) / span]; return <g key={k}>
      <T x={4} y={top - 5} a="start" c={ink.text}>{k === 'average' ? 'class average' : k}</T><T x={E - 4} y={top - 5} a="end">{`${wrong(k)} wrong`}</T><R x={1} y={top} w={E - 2} h={h} c={ink.faint} r={1} />
      {loose.map((p, j) => { const [x, y] = at(p), n = names[k][j]; return <Mark key={j} x={x} y={y} size={2.4} shape={n === truth[j] ? ['circle', 'square', 'triangle'][n] : 'cross'} c={own[n].c} />; })}
      {named.map((p, n) => { const [x, y] = at(p); return <Mark key={n} x={x} y={y} size={5.2} shape={['circle', 'square', 'triangle'][n]} c={own[n].c} hollow />; })}</g>; })}</g>; }}
  </Canvas><Key items={[...['circle', 'square', 'triangle'].map((shape, n) => ({ name: `named as puzzle ${n + 1}, right`, shape, c: own[n].c })), { name: 'a wrong name', shape: 'cross', c: ink.neutral }, { name: 'large and hollow: the known pieces', shape: 'circle', hollow: true, c: ink.neutral }]} /></Figure>;
}

export function BatchFigure() {
  const x = [2.2, 2.9, 3.3, 3.6], m = mean(x), rows = [['as they are', [3, 7], x, 5, [0, 10]], ['own averages taken away', [-2, 2], x.map(v => v - m), 0, [-5, 5]]];
  return <Figure id="batch"><Canvas label="Four questions, all from Harbour, at 2.2, 2.9, 3.3 and 3.6, beside the known pieces at 3 and 7. As they are, all four are nearer to Harbour. After each group loses its own average, the questions lie around 0, and two of them fall on the side of Meadow." height={128} max={330}>
    {E => <g>{rows.map(([title, known, q, edge, xs], i) => { const y = 36 + i * 62, b = plot({ x0: 12, x1: E - 12, y0: 0, y1: 1, xs, ys: [0, 1] }); return <g key={title}><T x={6} y={y - 21} a="start" c={ink.text}>{title}</T><L plain c={ink.axis} p={[[6, y + 12], [E - 6, y + 12]]} />
      <L plain c={ink.line} dash="3 3" p={[[b.x(edge), y - 13], [b.x(edge), y + 12]]} />{known.map((v, n) => <Piece key={n} x={b.x(v)} y={y} size={6} solid {...own[n]} />)}
      {q.map((v, k) => <Mark key={k} x={b.x(v)} y={y + 12} size={3.6} shape={v < edge ? 'circle' : 'cross'} c={own[v < edge ? 0 : 1].c} />)}</g>; })}<T x={E / 2} y={124}>dashed: halfway between H and M</T></g>}
  </Canvas><Key items={[{ name: 'a question named Harbour (right)', shape: 'circle', c: ink.harbour }, { name: 'a question named Meadow (wrong)', shape: 'cross', c: ink.meadow }]} /></Figure>;
}
