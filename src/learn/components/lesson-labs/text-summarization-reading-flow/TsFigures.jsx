import { C, Canvas, Figure, Key, L, Mark, R, T, Table, Word, fixed, flowWords, ink, num } from './TsShared.jsx';
import { linkWeights, notice, pointer, pointerMix, rounds, rouge, words } from '../../../data/text-summarization-model.js';
import { curves } from '../../../data/text-summarization-results.js';

/* Drawings of the text summarization lesson, in reading order. Numbers come from the model in the page
 * or from the lesson's programs (text-summarization-results.js). */

const GIST = ['ferry stops, nine days', 'crack found Thursday', 'part must be replaced', 'small boat, no cars', 'free hospital seats', 'running since 1987'];

/* ------------------------------------------------------------ section 1 */

export function ReadersFigure() {
  const h = 21, keep = { driver: [0, 3], patient: [0, 4] };
  return <Figure id="tsum-readers">
    <Canvas label="The six sentences of the notice as six rows. The driver's column has a filled mark at S1, the ferry stops for nine days, and at S4, the small boat takes no cars. The patient's column has a filled mark at S1 and at S5, free hospital seats. S2, S3 and S6 are marked by neither." height={188} max={290}>
      {E => { const xs = { driver: E - 72, patient: E - 24 }, top = 24;
        return <g>
          <T x={xs.driver} y={12} c={ink.summary}>driver</T><T x={xs.patient} y={12} c={ink.summary}>patient</T>
          {GIST.map((line, i) => <g key={line}><T x={0} y={top + i * h + 14} a="start" c={ink.source} b>{`S${i + 1}`}</T><T x={18} y={top + i * h + 14} a="start" c={i === 0 || i === 3 || i === 4 ? ink.text : ink.muted}>{line}</T></g>)}
          {Object.entries(keep).map(([who, rows]) => <g key={who}>
            <L c={ink.summary} p={[[xs[who], top + rows[0] * h + 10], [xs[who], 158]]} />
            {GIST.map((_, i) => <C key={i} x={xs[who]} y={top + i * h + 10} r={rows.includes(i) ? 5 : 2} c={rows.includes(i) ? ink.summary : ink.axis} fill={rows.includes(i) ? ink.summary : ink.ground} />)}
          </g>)}
          <T x={xs.driver} y={171} c={ink.text}>S1+S4</T><T x={xs.patient} y={171} c={ink.text}>S1+S5</T><T x={0} y={171} a="start" c={ink.muted}>keep for this reader</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const WRITTEN = [['No', 1], ['ferry', 1], ['for', 1], ['nine', 1], ['days', 1], ['from', 0], ['Monday;', 1], ['cars', 1], ['must', 0], ['wait', 0]];

export function ChooseWriteFigure() {
  const chosen = `${notice[0]} ${notice[3]}`.split(' ');
  return <Figure id="tsum-choose-write">
    <Canvas label="Two summaries for the driver. Choosing: the 26 words of S1 and S4, all lifted from the source as they stand. Writing: No ferry for nine days from Monday; cars must wait. In the written one the words from, must and wait are not in S1 or S4 and are drawn with a dashed outline; the others also stand there." height={E => 24 + flowWords(chosen, E).rows * 18 + 30 + flowWords(WRITTEN.map(([w]) => w), E).rows * 18} max={330}>
      {E => { const a = flowWords(chosen, E), b = flowWords(WRITTEN.map(([w]) => w), E), low = 24 + a.rows * 18 + 26;
        return <g>
          <T x={0} y={12} a="start" c={ink.text}>choose: whole sentences</T>
          {a.boxes.map((box, i) => <Word key={i} box={box} y={20 + box.row * 18} c={ink.source} text={ink.text} />)}
          <T x={0} y={low - 6} a="start" c={ink.text}>write: a new sentence</T>
          {b.boxes.map((box, i) => <Word key={i} box={box} y={low + box.row * 18} c={WRITTEN[i][1] ? ink.source : ink.summary} text={ink.text} dash={WRITTEN[i][1] ? undefined : '4 3'} sw={1.6} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'word taken from S1 or S4', shape: 'square', c: ink.source, hollow: true }, { name: 'word added by the writer (dashed box)', line: true, dash: '4 3', c: ink.summary }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function CurveFigure() {
  return <Figure id="tsum-curves">
    {curves.map(({ name, texts, own, other }) => <Canvas key={name} label={`${name}, ${texts} texts. Percent of words that are title words, in each tenth of the text: ${own.join(', ')}. With another text's title: at most ${Math.max(...other)}.`} height={128} max={320}>
      {E => { const w = (E - 20) / 10, top = own[0], y = v => 98 - v / top * 66;
        return <g><T x={0} y={11} a="start" c={ink.text}>{name}</T>
          {own.map((v, i) => <g key={i}><R x={10 + i * w + 1.5} y={y(v)} w={w - 3} h={98 - y(v)} r={0} c={ink.source} fill={ink.source} o={0.35} /><T x={10 + (i + 0.5) * w} y={111} c={ink.muted}>{i + 1}</T>
            {(i === 0 || i === 9) && <T x={10 + (i + 0.5) * w} y={y(v) - 4} c={ink.text}>{`${fixed(v, 1)}%`}</T>}</g>)}
          <L plain c={ink.axis} p={[[10, 98], [E - 10, 98]]} /><L plain c={ink.wrong} dash="3 3" sw={1.8} p={other.map((v, i) => [10 + (i + 0.5) * w, y(v)])} />
          <T x={E / 2} y={124} c={ink.muted}>tenth of the text</T></g>; }}
    </Canvas>)}
    <Key items={[{ name: 'share of words that stand in the title, common words not matched', shape: 'square', c: ink.source }, { name: 'the same with another text’s title', line: true, dash: '3 3', c: ink.wrong }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

// Place of each circle, and the side where its label goes when the circle is too small to hold it.
// The places and the scale leave room for one circle that holds all 6 points: page-check.cjs sweeps every lab state.
const SPOT = [[0.26, 0.17, 'up'], [0.74, 0.17, 'up'], [0.8, 0.52, 'right'], [0.3, 0.88, 'down'], [0.2, 0.52, 'left'], [0.6, 0.76, 'down']];

/** Six sentences on a ring. Line width is link weight, circle area is score. Shared with the lab. */
export function Graph({ weights, scores, label, digits = 2 }) {
  const most = Math.max(...weights.flat());
  return <Canvas label={label} height={239} max={300}>
    {E => { const at = i => [SPOT[i][0] * E, SPOT[i][1] * 204 + 11], size = i => 19 * Math.sqrt(Math.max(scores[i], 0.01));
      const rim = (i, j) => { const [a, b] = at(i), [c, e] = at(j), t = size(i) / Math.hypot(c - a, e - b); return [a + t * (c - a), b + t * (e - b)]; };
      return <g>
        {weights.flatMap((row, i) => row.map((v, j) => j > i && v > 0 && <L key={`${i}${j}`} plain c={ink.line} sw={1 + 4.5 * v / most} p={[rim(i, j), rim(j, i)]} />))}
        {scores.map((v, i) => { const [x, y] = at(i), r = size(i), side = SPOT[i][2], inside = r > 17;
          const lx = inside || side === 'up' || side === 'down' ? x : side === 'left' ? x - r - 4 : x + r + 4, ly = inside || side === 'left' || side === 'right' ? y : side === 'up' ? y - r - 13 : y + r + 13, a = lx === x ? 'middle' : side === 'left' ? 'end' : 'start';
          return <g key={i}><C x={x} y={y} r={r} c={ink.source} fill="#143038" sw={2} /><T x={lx} y={ly - 2.5} a={a} c={ink.text} b>{`S${i + 1}`}</T><T x={lx} y={ly + 10.5} a={a} c={ink.text}>{fixed(v, digits)}</T></g>; })}
      </g>; }}
  </Canvas>;
}
const W = linkWeights(notice);

export function LinksFigure() {
  return <Figure id="tsum-links">
    <Graph weights={W} scores={W.map(() => 1)} digits={0} label="Six sentences as circles, all with score 1. Lines join sentences that share content words, thicker for more. S1 with S2, 2 words; S1 with S3, 1; S1 with S5, 1; S1 with S6, 2; S2 with S3, 3; S2 with S6, 1; S3 with S6, 1; S4 with S5, 2; S5 with S6, 1. S4 has only the one link to S5." />
    <Key items={[{ name: 'shared content words: a thicker line means more, from 1 to 3', line: true, c: ink.line }]} />
  </Figure>;
}

const VOTES = [['S2', 2, 6], ['S3', 1, 5], ['S5', 1, 4], ['S6', 2, 5]];
export function VoteFigure() {
  return <Figure id="tsum-vote">
    <Canvas label="Sentence S1 receives a share from each sentence it is linked to. S2 gives 2 of its 6 link weights, 0.333. S3 gives 1 of 5, 0.2. S5 gives 1 of 4, 0.25. S6 gives 2 of 5, 0.4. Together 1.183. Times 0.85 is 1.006, and 0.15 is added: the new score is 1.156." height={150} max={310}>
      {E => { const x0 = 62, k = (E - x0 - 34) / 1.2; let at = 0;
        return <g>
          {VOTES.map(([name, a, b], i) => { const from = at; at += a / b; return <g key={name}><T x={0} y={14 + i * 20} a="start" c={ink.source} b>{name}</T><T x={18} y={14 + i * 20} a="start" c={ink.muted}>{`${a} of ${b}`}</T>
            <R x={x0 + from * k} y={4 + i * 20} w={a / b * k} h={13} r={0} c={ink.source} fill={ink.source} o={0.35} /><T x={x0 + at * k + 4} y={14 + i * 20} a={i === 3 ? 'start' : 'start'} c={ink.text}>{fixed(a / b, 2)}</T></g>; })}
          <L plain c={ink.axis} p={[[x0, 86], [E, 86]]} />
          <T x={0} y={102} a="start" c={ink.muted}>× 0.85</T><R x={x0} y={92} w={0.85 * at * k} h={13} r={0} c={ink.source} fill={ink.source} o={0.35} />
          <T x={0} y={122} a="start" c={ink.muted}>+ 0.15</T><R x={x0} y={112} w={0.85 * at * k} h={13} r={0} c={ink.source} fill={ink.source} o={0.35} /><R x={x0 + 0.85 * at * k} y={112} w={0.15 * k} h={13} r={0} c={ink.summary} fill={ink.summary} o={0.5} />
          <T x={0} y={144} a="start" c={ink.text} b>S1</T><T x={x0} y={144} a="start" c={ink.text}>new score 1.156</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const settled = rounds(W, 0.85, 60), sums = W.map(row => row.reduce((a, b) => a + b, 0));
export function SettledTable() {
  return <Table caption="Settled TextRank scores beside the plain sum of link weights" headings={['Sentence', 'Score', 'Sum of its links', 'What it says']} rows={[0, 1, 5, 2, 4, 3].map(i => [`S${i + 1}`, fixed(settled[i], 3), num(sums[i]), GIST[i]])} />;
}

/* ------------------------------------------------------------ section 5 */

/** Gain of every remaining candidate, with the cost of repeating taken off its end; a cost larger than the gain
 * runs past the zero line. Shared with the lab. */
export function PickBars({ step, label }) {
  return <Canvas label={label} height={174} max={320}>
    {E => { const k = (E - 24 - 36) / 1.82, x0 = 24 + 0.82 * k;
      return <g><T x={0} y={11} a="start" c={ink.muted}>what each sentence is worth now</T><L plain c={ink.axis} p={[[x0, 18], [x0, 160]]} /><T x={x0} y={171} c={ink.muted}>0</T>
        {[0, 1, 2, 3, 4, 5, 6].map((i, n) => { const row = step.table.find(r => r.i === i), y = 20 + n * 20, picked = step.pick === i;
          if (!row) return <g key={i}><T x={0} y={y + 11} a="start" c={ink.muted}>{`S${i + 1}`}</T><T x={x0 + 4} y={y + 11} a="start" c={ink.muted}>already chosen</T></g>;
          const left = row.gain - row.cost, tint = picked ? ink.summary : ink.source;
          return <g key={i}><T x={0} y={y + 11} a="start" c={picked ? ink.summary : ink.source} b={picked}>{`S${i + 1}`}</T>
            {left > 0.004 && <R x={x0} y={y + 1} w={left * k} h={13} r={0} c={tint} fill={tint} o={0.4} sw={picked ? 2.4 : 1.2} />}
            {row.cost > 0.004 && <R x={x0 + left * k} y={y + 1} w={row.cost * k} h={13} r={0} c={ink.wrong} dash="3 2" />}
            <T x={x0 + row.gain * k + 4} y={y + 11} a="start" c={picked ? ink.summary : ink.text}>{fixed(left, 2)}</T></g>; })}
      </g>; }}
  </Canvas>;
}
export const pickKey = [{ name: 'left after the cost', shape: 'square', c: ink.source }, { name: 'cost of repeating (dashed)', line: true, dash: '3 2', c: ink.wrong }, { name: 'picked now', shape: 'square', c: ink.summary }];

/* ------------------------------------------------------------ section 6 */

/** Two word rows; matched words are filled, unmatched ones only outlined. Shared with the lab. */
export function Overlap({ candidate, reference, kind, label }) {
  const s = rouge(kind, candidate, reference), reach = kind === '2' ? 1 : 0;
  const lit = list => new Set(list.flatMap(i => Array.from({ length: reach + 1 }, (_, k) => i + k)));
  const left = lit(s.left), right = lit(s.right), at = E => { const a = flowWords(candidate, E), b = flowWords(reference, E); return { a, b, low: 18 + a.rows * 18 + 22 }; };
  return <Canvas label={label} height={E => { const { b, low } = at(E); return low + b.rows * 18 + 2; }} max={340}>
    {E => { const { a, b, low } = at(E);
      return <g><T x={0} y={11} a="start" c={ink.summary}>summary</T><T x={0} y={low - 6} a="start" c={ink.source}>reference</T>
        {a.boxes.map((box, i) => <Word key={i} box={box} y={18 + box.row * 18} c={left.has(i) ? ink.summary : ink.axis} text={left.has(i) ? ink.text : ink.muted} fill={left.has(i) ? '#4a3a12' : undefined} />)}
        {b.boxes.map((box, i) => <Word key={i} box={box} y={low + box.row * 18} c={right.has(i) ? ink.source : ink.axis} text={right.has(i) ? ink.text : ink.muted} fill={right.has(i) ? '#143038' : undefined} />)}
      </g>; }}
  </Canvas>;
}
const tryOut = words('No cars: the small boat will carry passengers.'), target = words('The boat will carry no cars.');
export function CountFigure() {
  return <Figure id="tsum-count">
    {[['1', 'ROUGE-1, single words'], ['2', 'ROUGE-2, words in pairs'], ['L', 'ROUGE-L, longest run in order, gaps allowed']].map(([kind, name]) => { const s = rouge(kind, tryOut, target);
      return <div key={kind}><p className="tsum-caption-note"><strong>{name}</strong>: {num(s.matched)} matched; {num(s.c)} in the summary, {num(s.r)} in the reference.</p>
        <Overlap candidate={tryOut} reference={target} kind={kind} label={`${name}. ${s.matched} matched, out of ${s.c} in the summary and ${s.r} in the reference. Matched words in the summary: ${s.left.map(i => tryOut.slice(i, i + (kind === '2' ? 2 : 1)).join(' ')).join(', ')}.`} /></div>; })}
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function PointerFigure() {
  const list = ['skerrawick', 'the', 'boat', 'called', 'will'];
  return <Figure id="tsum-pointer">
    <Canvas label={`One output step after the words A smaller boat, the. Two routes meet. The vocabulary route has weight 0.3 and knows the, called, boat, will, a and ferry, but not skerrawick. The copy route has weight 0.7 and puts 0.68 of its attention on skerrawick. Together: ${list.map(w => `${w} ${fixed(pointerMix(w), 3)}`).join(', ')}.`} height={174} max={320}>
      {E => { const x0 = 70, k = (E - x0 - 36) / 0.5;
        return <g><T x={0} y={11} a="start" c={ink.muted}>written so far: … boat, the</T><T x={0} y={28} a="start" c={ink.text}>chance of each next word</T>
          {list.map((word, i) => { const v = pointer.gen * (pointer.vocabulary[word] ?? 0), all = pointerMix(word), y = 36 + i * 27;
            return <g key={word}><T x={x0 - 6} y={y + 13} a="end" c={i ? ink.neutral : ink.text} b={!i}>{word}</T>
              <R x={x0} y={y + 2} w={v * k} h={16} r={0} c={ink.summary} fill={ink.summary} o={0.45} /><R x={x0 + v * k} y={y + 2} w={(all - v) * k} h={16} r={0} c={ink.source} fill={ink.source} o={0.35} />
              <T x={x0 + all * k + 4} y={y + 14} a="start" c={ink.text}>{fixed(all, 3)}</T></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'from the vocabulary, weight 0.3', shape: 'square', c: ink.summary }, { name: 'copied from the source, weight 0.7', shape: 'square', c: ink.source }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function PracticeFigure() {
  const row = (list, y, E, style) => flowWords(list, E).boxes.map((box, i) => <Word key={i} box={box} y={y + box.row * 18} {...style(list[i], i)} />);
  const plain = () => ({ c: ink.source, text: ink.text }), gap = w => (w === '[gap]' ? { c: ink.wrong, text: ink.wrong, dash: '4 3', sw: 1.8 } : plain()), back = set => (w => (set.includes(w) ? { c: ink.summary, text: ink.text, sw: 2, fill: '#4a3a12' } : plain()));
  const damaged = 'The ferry [gap] on Monday for [gap] days .'.split(' '), whole = 'The ferry will stop on Monday for nine days .'.split(' ');
  const lines = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
  return <Figure id="tsum-practice">
    <Canvas label="Two kinds of practice without summaries. BART reads damaged text, The ferry gap on Monday for gap days, and must write the whole sentence again, with will stop and nine put back. PEGASUS reads the notice with one key sentence, here S1, taken out, and must write exactly that sentence." height={E => 200 + 18 * (flowWords(damaged, E).rows + flowWords(whole, E).rows - 2)} max={330}>
      {E => { const a = flowWords(damaged, E).rows * 18, b = flowWords(whole, E).rows * 18, p = 20 + a + 22 + b + 28;
        return <g>
          <T x={0} y={12} a="start" c={ink.text}>BART reads damaged text</T>{row(damaged, 20, E, gap)}
          <T x={0} y={20 + a + 14} a="start" c={ink.text}>and writes it whole again</T>{row(whole, 20 + a + 20, E, back(['will', 'stop', 'nine']))}
          <T x={0} y={p} a="start" c={ink.text}>PEGASUS reads the rest</T>
          {lines.map((name, i) => <g key={name}><R x={i * 34} y={p + 8} w={28} h={18} r={0} c={i ? ink.source : ink.wrong} dash={i ? undefined : '4 3'} sw={i ? 1.4 : 1.8} /><T x={i * 34 + 14} y={p + 21} c={i ? ink.text : ink.wrong}>{i ? name : 'gap'}</T></g>)}
          <T x={0} y={p + 45} a="start" c={ink.text}>and writes the missing one</T><R x={0} y={p + 52} w={28} h={18} r={0} c={ink.summary} fill="#4a3a12" sw={2} /><T x={14} y={p + 65} c={ink.text}>S1</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'given', shape: 'square', c: ink.source, hollow: true }, { name: 'taken out (dashed)', line: true, dash: '4 3', c: ink.wrong }, { name: 'must be written', shape: 'square', c: ink.summary }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function NameCheckFigure() {
  const claims = [['wrong day', 'The ferry stops on Tuesday .', { Tuesday: 'not found' }], ['wrong boat', 'The Skerrawick will stop on Monday .', { Skerrawick: 'S4', Monday: 'S1' }]];
  return <Figure id="tsum-name-check">
    <Canvas label="Two false claims and what a name check sees. The ferry stops on Tuesday: the name Tuesday is not in the notice, so the claim is flagged. The Skerrawick will stop on Monday: Skerrawick is found in S4 and Monday in S1, so the claim passes, although S4 and S1 speak of two different boats." height={148} max={320}>
      {E => claims.map(([name, text, marks], n) => { const { boxes } = flowWords(text.split(' ').filter(w => w !== '.'), E), y = 20 + n * 74, bad = n === 0;
        return <g key={name}><T x={0} y={y - 6} a="start" c={ink.text}>{name}</T>
          {boxes.map((box, i) => <Word key={i} box={box} y={y + box.row * 18} c={marks[box.word] ? (bad ? ink.wrong : ink.source) : ink.axis} dash={marks[box.word] && bad ? '4 3' : undefined} text={marks[box.word] ? ink.text : ink.muted} sw={marks[box.word] ? 2 : 1.2} />)}
          <T x={0} y={y + 33 + 18 * boxes[boxes.length - 1].row} a="start" c={bad ? ink.wrong : ink.source}>{bad ? 'Tuesday: nowhere → flagged' : 'S4 and S1: both found → passes'}</T></g>; })}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function LongPlansFigure() {
  const h = 58, bar = (E, y, fill) => Array.from({ length: 8 }, (_, i) => <R key={i} x={i * 17} y={y} w={14} h={16} r={0} c={i === 6 ? ink.wrong : ink.source} fill={fill(i) ? (i === 6 ? ink.wrong : ink.source) : ink.ground} o={fill(i) ? 0.4 : 1} sw={i === 6 ? 2.2 : 1.2} />);
  const out = (x, y) => <R x={x} y={y} w={22} h={16} r={0} c={ink.summary} fill={ink.summary} o={0.4} sw={1.8} />;
  return <Figure id="tsum-long-plans">
    <Canvas label="Four plans for a document in eight parts, with the fact we need in part seven. Cut: only the first four parts are read, so part seven is never seen. Choose, then write: parts one, three and seven are picked and one summary is written from them. Merge: each pair of parts gets a small summary, and the four small ones are merged into one. Running summary: the parts are read one after another, and one summary is rewritten after each." height={4 * h} max={300}>
      {E => { const x = 142, end = 206;
        return <g>
          <T x={0} y={12} a="start" c={ink.text}>cut</T>{bar(E, 18, i => i < 4)}<L c={ink.line} p={[[x, 26], [end - 3, 26]]} />{out(end, 18)}
          <T x={0} y={h + 12} a="start" c={ink.text}>choose, then write</T>{bar(E, h + 18, i => [0, 2, 6].includes(i))}<L c={ink.line} p={[[x, h + 26], [end - 3, h + 26]]} />{out(end, h + 18)}
          <T x={0} y={2 * h + 12} a="start" c={ink.text}>summarize pieces, merge</T>{bar(E, 2 * h + 18, () => true)}{[0, 1, 2, 3].map(i => <R key={i} x={i * 34 + 8} y={2 * h + 38} w={15} h={8} r={0} c={ink.summary} fill={ink.summary} o={0.4} />)}<L c={ink.line} p={[[x, 2 * h + 42], [end - 3, 2 * h + 30]]} />{out(end, 2 * h + 18)}
          <T x={0} y={3 * h + 12} a="start" c={ink.text}>running summary</T>{bar(E, 3 * h + 18, () => true)}<L c={ink.summary} p={[[4, 3 * h + 42], [end + 11, 3 * h + 42], [end + 11, 3 * h + 37]]} />{out(end, 3 * h + 18)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'part that is read (filled) or not (empty)', shape: 'square', c: ink.source }, { name: 'part seven, which holds the fact we need', shape: 'square', c: ink.wrong }, { name: 'summary', shape: 'square', c: ink.summary }]} />
  </Figure>;
}
