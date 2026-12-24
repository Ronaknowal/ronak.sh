import { Canvas, Figure, Key, L, R, T, ink, num } from './SpShared.jsx';
import { arcTable, biaffine, biaffineScore, candidates, fillChart, readings, sentence, softmax, treeWords } from '../../../data/syntactic-parsing-model.js';

/* Drawings of the parsing and coreference lesson. */

const CH = 6.1;
/** Centres of words set in one row across the width E. */
export function wordRow(words, E, pad = 5) {
  const widths = words.map(w => w.length * CH), gap = Math.min(16, (E - 2 * pad - widths.reduce((a, b) => a + b, 0)) / Math.max(1, words.length - 1));
  const used = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = (E - used) / 2;
  return widths.map(w => { const c = x + w / 2; x += w + gap; return { c, l: c - w / 2, r: c + w / 2 }; });
}

/** Height of each arc above the words, in levels: an arc sits above everything inside it. */
function levels(heads) {
  const arcs = heads.map((h, i) => ({ h, d: i + 1, lo: Math.min(h, i + 1), hi: Math.max(h, i + 1) }));
  const real = arcs.filter(a => a.h).sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo));
  for (const a of real) a.level = 1 + Math.max(0, ...real.filter(b => b !== a && b.level && b.lo >= a.lo && b.hi <= a.hi).map(b => b.level));
  return arcs;
}

/** Dependency arcs above a row of words. Arrows run from head to dependent. */
export function Arcs({ words, heads, relations, E, y, color = () => ink.neutral, root = true, step = 21 }) {
  const row = wordRow(words, E), arcs = levels(heads), tall = Math.max(...arcs.map(a => a.level ?? 0));
  const port = (head, a) => {
    const right = a.d > head, same = arcs.filter(b => b.h === head && (b.d > head) === right).sort((p, q) => Math.abs(q.d - head) - Math.abs(p.d - head));
    return (right ? 1 : -1) * 5 * (1 + same.indexOf(a));
  };
  return <g>
    {arcs.map(a => { const c = color(a.d), x = row[a.d - 1].c;
      if (!a.h) return root && <g key={a.d}><L c={c} p={[[x, y - 14 - (tall + 0.75) * step], [x, y - 11]]} /><T x={x} y={y - 18 - (tall + 0.75) * step} c={c}>ROOT</T></g>;
      const from = row[a.h - 1].c + port(a.h, a), top = y - 10 - a.level * step + 3;
      return <g key={a.d}><L c={c} sw={c === ink.neutral ? 1.5 : 2.4} p={[[from, y - 11], [from, top], [x, top], [x, y - 11]]} />
        {relations && <T x={(from + x) / 2} y={top - 3.5} c={c}>{relations[a.d - 1]}</T>}</g>; })}
    {words.map((w, i) => <T key={i} x={row[i].c} y={y} c={ink.word}>{w}</T>)}
  </g>;
}
export const arcsHeight = (heads, step = 21) => 32 + (Math.max(...levels(heads).map(a => a.level ?? 0)) + 0.75) * step + 6;

/* ------------------------------------------------ section 1 */

export function TwoMeaningsFigure() {
  const parts = [
    { name: 'Mia used the binoculars', c: ink.verb, y: 0, link: 1 },
    { name: 'The otter had the binoculars', c: ink.noun, y: 74, link: 3 },
  ];
  return <Figure id="two-meanings">
    <Canvas label="The same six words twice. First reading: with binoculars describes the act of spotting. Second reading: with binoculars describes the otter." height={140} max={330}>
      {E => { const row = wordRow(sentence, E);
        return <g>{parts.map(({ name, c, y, link }) => <g key={name}>
          <T x={2} y={y + 11} a="start" c={c} b>{name}</T>
          <R x={row[4].l - 3} y={y + 38} w={row[5].r - row[4].l + 6} h={17} c={c} />
          <R x={row[link].l - 3} y={y + 38} w={row[link].r - row[link].l + 6} h={17} c={c} />
          <L plain c={c} sw={2.2} p={[[(row[4].l + row[5].r) / 2, y + 38], [(row[4].l + row[5].r) / 2, y + 26], [row[link].c, y + 26], [row[link].c, y + 38]]} />
          {sentence.map((w, i) => <T key={i} x={row[i].c} y={y + 50} c={ink.word}>{w}</T>)}
        </g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

const phraseTree = {
  verb: ['S', ['NP', 0], ['VP', ['VP', ['V', 1], ['NP', ['Det', 2], ['N', 3]]], ['PP', ['P', 4], ['NP', 5]]]],
  noun: ['S', ['NP', 0], ['VP', ['V', 1], ['NP', ['NP', ['Det', 2], ['N', 3]], ['PP', ['P', 4], ['NP', 5]]]]],
};
/** Phrases drawn as a tree over the words; `mark` lights one label by its span. */
function Phrases({ name, E, y, step = 23 }) {
  const row = wordRow(sentence, E), c = ink[name], out = [];
  const draw = (node, key) => {
    if (typeof node[1] === 'number') { const x = row[node[1]].c; out.push(<g key={key}><L plain c={ink.axis} p={[[x, y - 14], [x, y - 10]]} /><T x={x} y={y - 16}>{node[0]}</T></g>); return { x, h: 0, lo: node[1], hi: node[1] + 1 }; }
    const kids = node.slice(1).map((k, i) => draw(k, `${key}${i}`)), h = 1 + Math.max(...kids.map(k => k.h)), x = (kids[0].x + kids[kids.length - 1].x) / 2;
    const at = v => y - 16 - v * step, own = name === 'verb' ? node[0] === 'VP' && kids[0].lo === 1 && kids[kids.length - 1].hi === 4 : node[0] === 'NP' && kids[0].lo === 2 && kids[kids.length - 1].hi === 6;
    kids.forEach((k, i) => out.push(<L key={`${key}l${i}`} plain c={ink.axis} p={[[x, at(h) + 3], [k.x, at(k.h) - 10]]} />));
    out.push(<T key={key} x={x} y={at(h)} c={own ? c : ink.text} b={own}>{node[0]}</T>);
    return { x, h, lo: kids[0].lo, hi: kids[kids.length - 1].hi };
  };
  draw(phraseTree[name], 'n');
  return <g>{out}{sentence.map((w, i) => <T key={i} x={row[i].c} y={y} c={ink.word}>{w}</T>)}</g>;
}
export function TwoDrawingsFigure() {
  return <Figure id="two-drawings">
    <Canvas label="The reading in which Mia used the binoculars, drawn twice. As phrases: S splits into NP Mia and VP; the VP splits into the smaller VP spotted the otter and PP with binoculars. As dependencies: ROOT to spotted; spotted to Mia, otter and binoculars; otter to the; binoculars to with." height={278} max={330}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text} b>Phrases</T><Phrases name="verb" E={E} y={128} />
        <T x={2} y={157} a="start" c={ink.text} b>Dependencies</T><Arcs words={sentence} {...readings.verb} E={E} y={273} color={d => (d === 6 ? ink.verb : ink.neutral)} />
      </g>}
    </Canvas>
  </Figure>;
}
export function OtherReadingFigure() {
  return <Figure id="other-reading">
    <Canvas label="The reading in which the otter had the binoculars. As phrases: the otter with binoculars is one NP. As dependencies: the arc into binoculars now starts at otter; the other arcs are unchanged." height={278} max={330}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text} b>Phrases</T><Phrases name="noun" E={E} y={128} />
        <T x={2} y={157} a="start" c={ink.text} b>Dependencies</T><Arcs words={sentence} {...readings.noun} E={E} y={273} color={d => (d === 6 ? ink.noun : ink.neutral)} />
      </g>}
    </Canvas>
  </Figure>;
}
export function CrossingFigure() {
  const words = ['Mia', 'saw', 'the', 'otter', 'yesterday', 'that', 'swam'], heads = [2, 0, 4, 2, 2, 7, 4];
  return <Figure id="crossing">
    <Canvas label="Mia saw the otter yesterday that swam. The arc from otter to swam crosses the arc from saw to yesterday." height={arcsHeight(heads)} max={330}>
      {E => <Arcs words={words} heads={heads} E={E} y={arcsHeight(heads) - 5} color={d => (d === 7 ? ink.warn : d === 5 ? ink.score : ink.neutral)} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 3 */

/** Upper triangle of chart cells: row = where the span starts, column = where it ends. */
export function Chart({ words, E, y0 = 14 }) {
  const { n, cell } = fillChart(words), left = 40, w = (E - left - 1) / n, h = 22;
  return <g>
    {Array.from({ length: n }, (_, k) => <T key={k} x={left + (k + 0.5) * w} y={10} c={ink.muted}>{k + 1}</T>)}
    {Array.from({ length: n }, (_, i) => <g key={i}>
      <T x={5} y={y0 + (i + 0.5) * h + 3.6} c={ink.muted}>{i}</T>
      <T x={left + i * w - 4} y={y0 + (i + 0.5) * h + 3.6} a="end" c={ink.word}>{words[i]}</T>
      {Array.from({ length: n - i }, (_, j) => { const k = i + j + 1, entry = Object.entries(cell(i, k)) , name = entry.map(([l, v]) => (v.count > 1 ? `${l} ${v.count}` : l)).join(' ');
        return <g key={k}>
          <R x={left + (k - 1) * w} y={y0 + i * h} w={w} h={h} r={0} c={ink.axis} sw={1} fill={entry.length ? '#1d1926' : ink.ground} />
          {name && <T x={left + (k - 0.5) * w} y={y0 + (i + 0.5) * h + 3.6} c={entry.some(([, v]) => v.count > 1) ? ink.score : ink.text}>{name}</T>}
        </g>; })}
    </g>)}
  </g>;
}
export function ChartFigure() {
  return <Figure id="chart">
    <Canvas label="The chart for Mia spotted the otter with binoculars. Rows are starting gaps 0 to 5, columns ending gaps 1 to 6. Cells of more than one word: 2 to 4 NP, 4 to 6 PP, 1 to 4 VP, 0 to 4 S, 2 to 6 NP, 1 to 6 VP in two ways, 0 to 6 S in two ways." height={150} max={300}>
      {E => <Chart words={sentence} E={E} />}
    </Canvas>
  </Figure>;
}
export function CellFigure() {
  const splits = [{ at: 2, parts: ['V', 'NP'], c: ink.noun, say: 'split at 2' }, { at: 4, parts: ['VP', 'PP'], c: ink.verb, say: 'split at 4' }];
  return <Figure id="one-cell">
    <Canvas label="The span from gap 1 to gap 6, spotted the otter with binoculars. Split at gap 2 it is V plus NP. Split at gap 4 it is VP plus PP. Both make a VP." height={112} max={330}>
      {E => { const row = wordRow(sentence, E), gapAt = g => (g === 0 ? row[0].l - 1 : g === 6 ? row[5].r + 1 : (row[g - 1].r + row[g].l) / 2);
        return <g>
          {[0, 1, 2, 3, 4, 5, 6].map(g => <T key={g} x={Math.max(5, Math.min(E - 5, gapAt(g)))} y={10} c={ink.muted}>{g}</T>)}
          {sentence.map((w, i) => <T key={i} x={row[i].c} y={26} c={ink.word}>{w}</T>)}
          {splits.map(({ at, parts, c, say }, j) => { const y = 36 + j * 38; return <g key={at}>
            {[[1, at, parts[0]], [at, 6, parts[1]]].map(([a, b, label]) => <g key={a}><R x={gapAt(a) + 1} y={y} w={gapAt(b) - gapAt(a) - 2} h={16} c={c} /><T x={(gapAt(a) + gapAt(b)) / 2} y={y + 11.6} c={c}>{label}</T></g>)}
            <T x={E - 2} y={y + 28} a="end" c={ink.neutral}>{say}: one VP</T>
          </g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

const named = i => ['ROOT', ...sentence][i];
/** Stack grows to the right; the next word waits at the front of the buffer. */
export function StackRow({ stack, buffer, E, y = 0 }) {
  const boxes = (ids, y0, c, topLast) => { let x = 2, line = 0; return ids.map((id, i) => { const w = named(id).length * CH + 8; if (x + w > E - 1) { x = 2; line++; } const at = x; x += w + 4; const strong = topLast && i >= ids.length - 2 && id !== 0;
    return <g key={id}><R x={at} y={y0 + line * 20} w={w} h={17} c={strong ? c : ink.line} sw={strong ? 2.4 : 1.3} /><T x={at + w / 2} y={y0 + line * 20 + 12} c={id ? ink.word : ink.text}>{named(id)}</T></g>; }); };
  return <g>
    <T x={2} y={y + 11} a="start" c={ink.muted}>stack, top at the end</T>{boxes(stack, y + 16, ink.text, true)}
    <T x={2} y={y + 67} a="start" c={ink.muted}>buffer, next word first</T>{buffer.length ? boxes(buffer, y + 72, ink.line, false) : <T x={2} y={y + 84} a="start" c={ink.muted}>empty</T>}
  </g>;
}
export function ForkFigure() {
  return <Figure id="fork">
    <Canvas label="After six actions the stack is ROOT, spotted, otter and the buffer is with, binoculars. Right-Arc leads to the reading in which Mia used the binoculars. Shift leads to the reading in which the otter had them." height={170} max={330}>
      {E => { const mid = E / 2; return <g>
        <StackRow stack={[0, 2, 4]} buffer={[5, 6]} E={E} />
        <L c={ink.verb} sw={2.2} p={[[mid - 20, 96], [mid / 2, 118]]} /><L c={ink.noun} sw={2.2} p={[[mid + 20, 96], [mid * 1.5, 118]]} />
        {[['Right-Arc', 'otter is finished', 'and leaves', ink.verb, mid / 2], ['Shift', 'otter stays, may', 'take a dependent', ink.noun, mid * 1.5]].map(([a, b, c, k, x]) => <g key={a}><T x={x} y={131} c={k} b>{a}</T><T x={x} y={147}>{b}</T><T x={x} y={161}>{c}</T></g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 5 */

/** Heads as rows, dependents as columns; the heads in `chosen` are outlined. */
export function ArcTable({ table, chosen, tree, E, y = 0 }) {
  const left = 54, w = Math.min(60, (E - left) / 3), h = 20;
  return <g>
    <T x={2} y={y + 10} a="start" c={ink.muted}>head</T>
    {[1, 2, 3].map(d => <T key={d} x={left + (d - 0.5) * w} y={y + 10} c={ink.word}>{treeWords[d]}</T>)}
    {table.map((row, r) => <g key={r}><T x={left - 6} y={y + 16 + (r + 0.5) * h + 3.6} a="end" c={r ? ink.word : ink.text}>{treeWords[r]}</T>
      {[1, 2, 3].map(d => { const x = left + (d - 1) * w, at = y + 16 + r * h; return <g key={d}>
        <R x={x} y={at} w={w} h={h} r={0} c={ink.axis} sw={1} fill={row[d] === null ? ink.ground : '#1d1926'} />
        {chosen && chosen[d - 1] === r && <R x={x + 2} y={at + 2} w={w - 4} h={h - 4} c={ink.learned} sw={2} dash="4 3" />}
        {tree && tree[d - 1] === r && <R x={x + 4.5} y={at + 4.5} w={w - 9} h={h - 9} c={ink.text} sw={2} />}
        <T x={x + w / 2} y={at + h / 2 + 3.6} c={row[d] === null ? ink.muted : ink.score}>{row[d] === null ? '–' : num(row[d], 1)}</T></g>; })}
    </g>)}
  </g>;
}
/** ROOT and three words in a row with the chosen arcs; two words may point at each other. */
export function SmallTree({ heads, E, y, c = ink.neutral, loop = [] }) {
  const xs = [0, 1, 2, 3].map(i => E * (0.11 + 0.26 * i));
  return <g>
    {heads.map((h, i) => { const d = i + 1, back = heads[h - 1] === d && h > d, dist = Math.abs(h - d), hue = loop.includes(d) && loop.includes(h) ? ink.warn : c;
      const lift = 12 + dist * 12, from = xs[h] + (d > h ? 7 : -7), to = xs[d];
      return back
        ? <L key={d} c={hue} sw={2} p={[[xs[h] - 5, y + 4], [xs[h] - 5, y + 18], [xs[d] + 5, y + 18], [xs[d] + 5, y + 5]]} />
        : <L key={d} c={hue} sw={2} p={[[from, y - 11], [from, y - 6 - lift], [to, y - 6 - lift], [to, y - 11]]} />; })}
    {treeWords.map((w, i) => <T key={w} x={xs[i]} y={y} c={i ? ink.word : ink.text}>{w}</T>)}
  </g>;
}
export function GreedyLoopFigure() {
  const table = arcTable();
  return <Figure id="greedy-loop">
    <Canvas label="Arc scores. For Mia: ROOT 3, spotted 9, otters 4. For spotted: ROOT 6, Mia 7, otters 2. For otters: ROOT 2, Mia 1, spotted 8. The best head of Mia is spotted and the best head of spotted is Mia, which is a loop that never reaches ROOT." height={192} max={280}>
      {E => <g><ArcTable table={table} chosen={[2, 1, 2]} E={E} /><T x={2} y={118} a="start" c={ink.neutral}>best head of each word</T><SmallTree heads={[2, 1, 2]} E={E} y={168} loop={[1, 2]} /></g>}
    </Canvas>
    <Key items={[{ name: 'highest score in the column', line: true, c: ink.learned, dash: '4 3' }, { name: 'arcs that form a loop', line: true, c: ink.warn }]} />
  </Figure>;
}
export function BestTreeFigure() {
  return <Figure id="best-tree">
    <Canvas label="The best tree: ROOT to spotted, spotted to Mia, spotted to otters. Its total is 6 plus 9 plus 8, which is 23." height={74} max={280}>
      {E => <SmallTree heads={[2, 0, 2]} E={E} y={62} />}
    </Canvas>
  </Figure>;
}
export function BiaffineFigure() {
  const rows = ['spotted', 'otter'].map(w => [w, biaffineScore(biaffine.heads[w])]);
  return <Figure id="biaffine-parts">
    <Canvas label="Two candidate heads for binoculars. Spotted: pair term 4, head term 2, total 6. Otter: pair term 2, head term 2.5, total 4.5." height={104} max={300}>
      {E => { const k = (E - 70) / 7; return <g>
        {rows.map(([w, s], i) => { const y = 8 + i * 48, a = s.pair * k, b = s.own * k; return <g key={w}>
          <T x={46} y={y + 15} a="end" c={ink.word}>{w}</T>
          <R x={52} y={y} w={a} h={20} r={0} c={ink.score} fill={ink.score} o={0.35} /><T x={52 + a / 2} y={y + 14} c={ink.text}>{num(s.pair)}</T>
          <R x={52 + a} y={y} w={b} h={20} r={0} c={ink.learned} fill={ink.learned} o={0.3} /><T x={52 + a + b / 2} y={y + 14} c={ink.text}>{num(s.own)}</T>
          <T x={52} y={y + 34} a="start" c={ink.neutral}>total {num(s.sum)}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'pair term: do these two fit?', shape: 'square', c: ink.score }, { name: 'head term: does this word often take dependents?', shape: 'square', c: ink.learned }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function TwoParsersFigure() {
  return <Figure id="two-parsers">
    <Canvas label="Both parsers read the sentence with word vectors and a two-way LSTM. The transition parser then looks at three words, picks an action, updates stack and buffer, and repeats. The graph parser scores every head and dependent pair once and takes the best tree." height={222} max={320}>
      {E => { const mid = E / 2, w = mid - 6, a = mid / 2, b = mid * 1.5, box = (x, y, lines, c) => <g key={`${x}${y}`}><R x={x - w / 2} y={y} w={w} h={8 + 13 * lines.length} c={c} />{lines.map((t, i) => <T key={t} x={x} y={y + 13.5 + 13 * i}>{t}</T>)}</g>;
        return <g>
          <R x={4} y={2} w={E - 8} h={34} c={ink.word} /><T x={mid} y={15.5}>words → word vectors</T><T x={mid} y={28.5}>→ two-way LSTM</T>
          <L p={[[a, 36], [a, 62]]} /><L p={[[b, 36], [b, 62]]} />
          <T x={a} y={74} c={ink.text} b>Transition</T><T x={b} y={74} c={ink.text} b>Graph</T>
          {box(a, 80, ['top two words', 'and next word'], ink.word)}{box(b, 80, ['every head with', 'every word'], ink.word)}
          <L p={[[a, 114], [a, 128]]} /><L p={[[b, 114], [b, 128]]} />
          {box(a, 129, ['score actions,', 'take the best'], ink.score)}{box(b, 129, ['table of', 'arc scores'], ink.score)}
          <L p={[[a, 163], [a, 177]]} /><L p={[[b, 163], [b, 177]]} />
          {box(a, 178, ['update stack,', 'then repeat'], ink.line)}{box(b, 178, ['best tree,', 'found once'], ink.line)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function StoryFigure() {
  const lines = [
    [['The nurse', 'A'], ['put', null], ['a melon', 'B'], ['in', null]],
    [['a drawer', 'C'], ['.', null], ['The pilot', 'D'], ['came in.', null]],
    [['It', 'B'], ['was ripe.', null]],
  ];
  return <Figure id="story">
    <Canvas label="The nurse, entity A. A melon, entity B. A drawer, entity C. The pilot, entity D. It, entity B, linked back to a melon." height={122} max={300}>
      {E => { const spots = {};
        const drawn = lines.map((line, r) => { let x = 8; return line.map(([text, e], i) => { const w = text.length * CH, at = x, y = 22 + r * 40; x += w + 11; if (e) spots[`${r}${i}`] = { x: at + w / 2, y };
          return <g key={`${r}${i}`}>{e && <><R x={at - 3.5} y={y - 11} w={w + 7} h={16} c={ink[e]} sw={2} /><T x={at + w / 2} y={y + 16} c={ink[e]} b>{e}</T></>}<T x={at + w / 2} y={y} c={e ? ink.text : ink.neutral}>{text}</T></g>; }); });
        const it = spots['20'], melon = spots['02'], mid = Math.min(E - 4, 208);
        return <g>{drawn}<L c={ink.B} dash="4 3" p={[[8 + 2 * CH + 5 + 11 + 9 * CH + 2, it.y - 4], [mid, it.y - 4], [mid, melon.y + 23], [melon.x + 14, melon.y + 23], [melon.x + 14, melon.y + 6]]} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'A the nurse', shape: 'square', c: ink.A }, { name: 'B the melon', shape: 'square', c: ink.B }, { name: 'C the drawer', shape: 'square', c: ink.C }, { name: 'D the pilot', shape: 'square', c: ink.D }]} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

const it = [{ name: 'none', score: 0, entity: null }, ...candidates];
export function PairRankFigure() {
  const share = softmax(it.map(c => c.score));
  return <Figure id="pair-and-ranking">
    <Canvas label="Candidates for It, with scores: the nurse minus 3, a melon 2.1, a drawer 0.4. Pair model: no, yes, yes. Ranking model shares: none 9 percent, the nurse under 1 percent, a melon 76 percent, a drawer 14 percent." height={132} max={310}>
      {E => { const x1 = 70, x2 = 112, x3 = 150, k = E - x3 - 28; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>It →</T><T x={x1 + 10} y={11} a="end" c={ink.muted}>score</T><T x={x2} y={11} c={ink.muted}>pair</T><T x={x3} y={11} a="start" c={ink.muted}>ranking</T>
        {it.map((c, i) => { const y = 34 + i * 26, on = c.score > 0; return <g key={c.name}>
          <T x={2} y={y} a="start" c={c.entity ? ink[c.entity] : ink.neutral}>{c.name.replace(/^(the|a) /, '')}</T>
          <T x={x1 + 10} y={y} a="end" c={ink.score}>{num(c.score)}</T>
          <T x={x2} y={y} c={on ? ink.text : ink.muted} b={on}>{c.entity ? (on ? 'yes' : 'no') : '–'}</T>
          <R x={x3} y={y - 10} w={Math.max(1, share[i] * k)} h={13} r={0} c={ink.score} fill={ink.score} o={0.35} /><T x={x3 + share[i] * k + 5} y={y} a="start">{share[i] < 0.01 ? '<1%' : `${Math.round(share[i] * 100)}%`}</T>
        </g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}
export function MergeFigure() {
  return <Figure id="wrong-merge">
    <Canvas label="Hana Reed and Reed are linked. Reed and Karl Reed are linked. Hana Reed and Karl Reed are not a match, but following the two links puts all three into one group." height={84} max={300}>
      {E => { const xs = [36, E / 2, E - 34]; return <g>
        {['Hana Reed', 'Reed', 'Karl Reed'].map((w, i) => <T key={w} x={xs[i]} y={46} c={ink.text}>{w}</T>)}
        <L plain c={ink.score} sw={2.2} p={[[xs[0] + 32, 42], [xs[1] - 17, 42]]} /><L plain c={ink.score} sw={2.2} p={[[xs[1] + 17, 42], [xs[2] - 32, 42]]} />
        <T x={(xs[0] + 32 + xs[1] - 17) / 2} y={34} c={ink.score}>yes</T><T x={(xs[1] + 17 + xs[2] - 32) / 2} y={34} c={ink.score}>yes</T>
        <L plain c={ink.warn} dash="4 3" sw={2} p={[[xs[0], 52], [xs[0], 66], [xs[2], 66], [xs[2], 52]]} /><T x={E / 2} y={80} c={ink.warn}>no, two people</T>
        <R x={1.5} y={16} w={E - 3} h={40} c={ink.muted} sw={1.2} r={5} /><T x={E / 2} y={11} c={ink.muted}>one group after following links</T>
      </g>; }}
    </Canvas>
  </Figure>;
}
export function FunnelFigure() {
  const rows = [['all spans of 18 tokens', 171], ['at most 4 tokens long', 66], ['kept: 0.4 per token', 7], ['pairs left to compare', 21]];
  return <Figure id="span-funnel">
    <Canvas label="Spans in the story: 171 in all, 66 with at most four tokens, 7 kept, 21 pairs left to compare." height={128} max={300}>
      {E => <g>{rows.map(([t, v], i) => <g key={t}><T x={2} y={11 + i * 32} a="start">{t}</T><R x={2} y={15 + i * 32} w={v / 171 * (E - 34)} h={10} r={0} c={ink.score} fill={ink.score} o={0.35} /><T x={v / 171 * (E - 34) + 8} y={24 + i * 32} a="start" c={ink.text}>{v}</T></g>)}</g>}
    </Canvas>
  </Figure>;
}
