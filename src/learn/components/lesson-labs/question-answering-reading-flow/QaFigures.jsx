import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, V, Word, fixed, flowWords, ink } from './QaShared.jsx';
import { decode, handmade, lighthouse, pieces, read } from '../../../data/question-answering-model.js';
import { openExample, shares } from '../../../data/question-answering-results.js';

/* Drawings of the question answering lesson, in reading order. Numbers come from the model in the page
 * or from the lesson's programs (question-answering-results.js). */

const Q = ink.question, A = ink.answer, B = ink.bridge, X = ink.wrong;

/* ------------------------------------------------------------ section 1 */

/** Letters of a text in numbered cells; `spans` are brackets over parts of it. */
function Letters({ from, to, answer, spans = [], y, E }) {
  const w = 8, x0 = (E - (to - from) * w) / 2, at = i => x0 + (i - from) * w;
  return <g>
    {[...lighthouse.slice(from, to)].map((ch, k) => { const i = from + k, on = i >= answer[0] && i < answer[1];
      return <g key={i}><R x={at(i)} y={y} w={w} h={16} r={0} sw={1} c={on ? A : ink.axis} fill={on ? '#3a2d10' : ink.fill} /><T x={at(i) + w / 2} y={y + 11.5} c={on ? A : ink.neutral}>{ch}</T></g>; })}
    {spans.map(([a, b, name, up]) => <g key={name}><L plain c={A} sw={1.8} p={[[at(a), y - up + 5], [at(a), y - up], [at(b), y - up], [at(b), y - up + 5]]} /><Tc x={(at(a) + at(b)) / 2} y={y - up - 4} c={ink.text} hi={E}>{name}</Tc></g>)}
  </g>;
}

export function AnatomyFigure() {
  const a = lighthouse.indexOf('Ada Morcom'), v = lighthouse.indexOf('Josiah Venn'), k = lighthouse.indexOf('keeper Josiah');
  return <Figure id="qa-anatomy">
    <Canvas label={`Question: Who designed Tern Point Lighthouse? Below it, part of the passage letter by letter: designed by Ada Morcom and. The ten letters of Ada Morcom are marked. The answer starts at character ${a} and ends before character ${a + 10}.`} height={104} max={300}>
      {E => { const x0 = (E - 208) / 2, at = i => x0 + (i - 26) * 8; return <g>
        <T x={E / 2} y={12} c={Q}>Who designed Tern Point Lighthouse?</T>
        <L c={Q} p={[[E / 2, 17], [E / 2, 34]]} />
        <Letters E={E} y={38} from={26} to={52} answer={[a, a + 10]} />
        <L plain c={A} sw={1.8} p={[[at(a), 55], [at(a), 68]]} /><L plain c={A} sw={1.8} dash="3 2" p={[[at(a + 10), 55], [at(a + 10), 68]]} />
        <T x={at(a)} y={80} c={A}>{`start ${a}`}</T><T x={at(a + 10)} y={80} c={A}>{`end ${a + 10}`}</T>
        <T x={at(a)} y={93} c={ink.muted}>first letter</T><T x={at(a + 10) + 3} y={93} c={ink.muted}>one past</T></g>; }}
    </Canvas>
    <Canvas label="Question: Who first lit the lamp? Two accepted answers in the same place, one inside the other: Josiah Venn, and keeper Josiah Venn." height={82} max={300}>
      {E => <g><T x={E / 2} y={12} c={Q}>Who first lit the lamp?</T>
        <Letters E={E} y={60} from={k - 3} to={v + 14} answer={[k, v + 11]} spans={[[k, v + 11, 'also accepted', 27], [v, v + 11, 'accepted', 6]]} /></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const wordPiece = p => (p.startsWith('#') ? (/^#[.,]/.test(p) ? p.slice(1) : `##${p.slice(1)}`) : p);

export function ReaderFigure() {
  const { s, e } = read[0], best = decode(s.slice(1), e.slice(1), 12), h = 13.5, top = 32;
  const rows = [{ name: '[CLS]', s: s[0], e: e[0], c: ink.neutral }, { name: 'question', c: Q }, { name: '[SEP]', c: ink.muted }, ...pieces.map((p, i) => ({ name: wordPiece(p), s: s[i + 1], e: e[i + 1], c: ink.text, i }))];
  const y = r => top + r * h + h / 2;
  return <Figure id="qa-reader">
    <Canvas label={`The reader. Rows from top to bottom: the CLS token, the question, a separator, and the 18 word pieces of the sentence. All rows enter one encoder block, where every token is linked to every other. Each passage row and CLS leaves with a start score and an end score, drawn as bars. The highest start is on Had, ${s[1]}. The highest end is on dad, ${e[2]}.`} height={top + rows.length * h + 6} max={300}>
      {E => { const enc = 66, ew = 34, u = (E - 108) / 4 / 7, xs = 104 + (E - 108) / 4, xe = 108 + 3 * (E - 108) / 4;
        return <g>
          <T x={enc + ew / 2} y={12}>encoder</T><T x={xs} y={12}>start s</T><T x={xe} y={12}>end e</T>
          <R x={enc} y={top - 4} w={ew} h={rows.length * h + 8} c={ink.line} fill={ink.fill} />
          {[[0, 11], [3, 1], [4, 1], [8, 3], [13, 1], [14, 5], [17, 13], [20, 9]].map(([a, b]) => <L key={`${a}:${b}`} plain c={ink.axis} sw={1} p={[[enc + 3, y(a)], [enc + ew - 3, y(b)]]} />)}
          <L plain c={ink.axis} p={[[xs, top - 3], [xs, top + rows.length * h]]} /><L plain c={ink.axis} p={[[xe, top - 3], [xe, top + rows.length * h]]} />
          {rows.map((row, r) => <g key={r}>
            <T x={enc - 8} y={y(r) + 3.5} a="end" c={row.c}>{row.name}</T>
            <L plain c={ink.axis} sw={1} p={[[enc - 6, y(r)], [enc, y(r)]]} />
            {[['s', xs, best.i], ['e', xe, best.j]].map(([key, x, win]) => row[key] !== undefined && <R key={key} x={Math.min(x, x + row[key] * u)} y={y(r) - 4} w={Math.abs(row[key] * u)} h={8} r={0} c={row.i === win ? A : ink.line} fill={row.i === win ? A : ink.line} o={row.i === win ? 0.9 : 0.35} dash={r === 0 ? '2 2' : undefined} />)}
          </g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: `highest start: “Had”, ${fixed(s[1], 1)}; highest end: “##dad”, ${fixed(e[2], 1)}`, shape: 'square', c: A }, { name: 'other scores; bars to the left are negative', shape: 'square', c: ink.line }]} />
  </Figure>;
}

/** Every span of a short text: rows are starts, columns are ends. Shared with the lab. */
export function SpanGrid({ words, s, e, longest, label }) {
  const n = words.length, best = decode(s, e, longest), clash = best.end < best.start || best.end - best.start >= longest;
  const legal = (i, j) => j >= i && j - i < longest, all = s.flatMap((v, i) => e.filter((_, j) => j >= i).map(w => v + w)), low = Math.min(...all), high = Math.max(...all);
  const names = words.map(wordPiece), side = Math.max(...names.map(w => w.length)) * 6.2 + 6;
  const wide = E => Math.min(22, (E - side - 18) / n), tall = E => Math.max(13.5, Math.min(22, wide(E))), all18 = E => wide(E) >= 13.2;
  return <Canvas label={label} height={E => side + 14 + n * tall(E) + 4} max={360}>
    {E => { const w = wide(E), h = tall(E), x0 = side + 14 + (E - side - 16 - n * w) / 2, y0 = side + 14; return <g>
      <T x={x0 - 8} y={10} a="end" c={ink.muted}>end →</T><T x={x0 - 8} y={y0 - 5} a="end" c={ink.muted}>start ↓</T>
      {names.map((name, i) => <g key={i}><T x={x0 - 4} y={y0 + (i + 0.5) * h + 3.5} a="end" c={i === best.i ? A : ink.neutral} b={i === best.i}>{name}</T>{(all18(E) || i === best.j) && <V x={x0 + (i + 0.5) * w + 3.5} y={y0 - 4} c={i === best.j ? A : ink.neutral} b={i === best.j}>{name}</V>}</g>)}
      {!all18(E) && <T x={E} y={10} a="end" c={ink.muted}>same words, same order</T>}
      {names.flatMap((_, i) => names.map((__, j) => { const ok = legal(i, j), t = (s[i] + e[j] - low) / (high - low || 1);
        return <R key={`${i}:${j}`} x={x0 + j * w} y={y0 + i * h} w={w} h={h} r={0} sw={0.6} c="#2b2823" fill={ok ? A : ink.ground} o={ok ? 0.06 + 0.9 * Math.max(0, t) ** 3 : 1} />; }))}
      <R x={x0 + best.j * w} y={y0 + best.i * h} w={w} h={h} r={0} c={ink.text} sw={2.6} />
      {clash && <Mark x={x0 + (best.end + 0.5) * w} y={y0 + (best.start + 0.5) * h} shape="cross" c={X} size={Math.min(5, w * 0.35)} />}
    </g>; }}
  </Canvas>;
}
export const gridKey = [{ name: 'allowed span; stronger colour means a higher score', shape: 'square', c: A }, { name: 'best allowed span (white outline)', shape: 'square', c: ink.text, hollow: true }, { name: 'best start with best end, when that is not allowed', shape: 'cross', c: X }];

export function ClashFigure() {
  return <Figure id="qa-clash"><SpanGrid {...handmade} longest={3} label="Five words, designed by Ada Morcom and, as rows for starts and columns for ends. The best start is Ada and the best end is by, which comes earlier: that pair is crossed out. The best allowed span is Ada Morcom." /><Key items={gridKey} /></Figure>;
}

/* ------------------------------------------------------------ section 3 */

const HEAD = ['Morcom', 'wins', 'Ellery', 'bridge', 'contract'], ASKED = ['who', 'wins', 'Ellery', 'bridge', 'contract?'];
const BODY = 'The engineer Ada Morcom will build the new bridge at Ellery. Morcom said that work would start in May.'.split(' ');

export function ClozeFigure() {
  return <Figure id="qa-cloze">
    <Canvas label="An invented news item. The headline is Morcom wins Ellery bridge contract. The name Morcom is lifted out and becomes the answer. The word who takes its place, which gives the question who wins Ellery bridge contract. In the news text the name occurs twice, and both places are marked as right." height={E => 118 + flowWords(BODY, E).rows * 18} max={330}>
      {E => { const h = flowWords(HEAD, E), q = flowWords(ASKED, E), b = flowWords(BODY, E); return <g>
        <T x={0} y={11} a="start" c={ink.muted}>headline</T>
        {h.boxes.map((box, i) => <Word key={i} box={box} y={16} c={i ? ink.axis : A} text={i ? ink.text : A} b={!i} />)}
        <L c={A} p={[[h.boxes[0].x + h.boxes[0].w / 2, 32], [h.boxes[0].x + h.boxes[0].w / 2, 46]]} /><T x={h.boxes[0].x + h.boxes[0].w / 2 + 8} y={45} a="start" c={A}>out: the answer</T>
        <T x={0} y={62} a="start" c={ink.muted}>question</T>
        {q.boxes.map((box, i) => <Word key={i} box={box} y={67} c={i ? ink.axis : Q} text={i ? ink.text : Q} b={!i} />)}
        <T x={0} y={104} a="start" c={ink.muted}>passage: both places count</T>
        {b.boxes.map((box, i) => { const on = BODY[i] === 'Morcom'; return <Word key={i} box={box} y={110 + box.row * 18} c={on ? A : ink.axis} text={on ? A : ink.neutral} b={on} />; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** The words of two answers after clean-up. Shared with the lab. */
export function Bags({ a, g, hit, hitA, label }) {
  const rows = [['accepted', a, hitA], ['given', g, hit]].map(([name, list, on]) => ({ name, list: list.length ? list : ['(nothing)'], on: list.length ? on : [false] }));
  return <Canvas label={label} height={E => rows.reduce((sum, r) => sum + 22 + flowWords(r.list, E).rows * 18, 0)} max={330}>
    {E => { let y = 0; return rows.map(({ name, list, on }) => { const f = flowWords(list, E), top = y; y += 22 + f.rows * 18;
      return <g key={name}><T x={0} y={top + 11} a="start" c={ink.muted}>{`${name}, ${list[0] === '(nothing)' ? 0 : list.length} ${list.length === 1 && list[0] !== '(nothing)' ? 'word' : 'words'}`}</T>
        {f.boxes.map((box, i) => <Word key={i} box={box} y={top + 17 + box.row * 18} c={on[i] ? A : X} dash={on[i] ? undefined : '4 3'} text={ink.text} sw={1.6} />)}</g>; }); }}
  </Canvas>;
}
export const bagKey = [{ name: 'shared word', shape: 'square', c: A, hollow: true }, { name: 'word without a partner (dashed box)', line: true, dash: '4 3', c: X }];

/* ------------------------------------------------------------ section 5 */

const NULLS = [['Who left for Port Sable?', 12.16, -1.24, 'answer exists'], ['Which town did Ines Calloway grow up in?', 1.19, 0.62, 'none exists'], ['Who paid for Tern Point Lighthouse?', 9.9, 0, 'none exists']];

export function NullFigure() {
  return <Figure id="qa-null">
    {NULLS.map(([q, best, none, truth]) => { const m = best - none, cut = E => (q.length * 6.2 > E - 4 ? q.lastIndexOf(' ', 30) : q.length), top = E => (cut(E) < q.length ? 30 : 16); return <Canvas key={q} label={`${q} ${truth}. Best span ${best}, no answer ${none}, margin ${fixed(m, 1)}.`} height={E => top(E) + 34} max={330}>
      {E => { const x = v => 14 + (v + 3) / 17 * (E - 28), at = cut(E), y = top(E) + 10; return <g>
        <T x={0} y={11} a="start" c={Q}>{q.slice(0, at)}</T>{at < q.length && <T x={0} y={24.5} a="start" c={Q}>{q.slice(at + 1)}</T>}
        <L plain c={ink.axis} p={[[8, y], [E - 8, y]]} />
        <L plain c={truth === 'answer exists' ? A : X} dash={truth === 'answer exists' ? undefined : '4 3'} sw={3} p={[[x(none), y], [x(best), y]]} />
        <Mark x={x(none)} y={y} shape="diamond" c={ink.neutral} hollow /><Mark x={x(best)} y={y} c={A} />
        <Tc x={(x(best) + x(none)) / 2} y={y + 16} c={ink.text} hi={E}>{`margin ${fixed(m, 1)}; ${truth}`}</Tc>
      </g>; }}
    </Canvas>; })}
    <Key items={[{ name: 'score of the best span', shape: 'circle', c: A }, { name: 'score of “no answer”', shape: 'diamond', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/** Counts of questions per unit of margin. Shared with the lab. */
export function MarginBars({ bins, edges, tau, chosen, label }) {
  const total = edges.slice(0, -1).map((_, i) => bins.right[i] + bins.wrong[i] + bins.none[i]), most = Math.max(...total);
  return <Canvas label={label} height={150} max={340}>
    {E => { const w = (E - 12) / total.length, x = v => 6 + (v - edges[0]) * w, u = 100 / most; return <g>
      {total.map((_, i) => { let y = 120; return ['right', 'wrong', 'none'].map(k => { const h = bins[k][i] * u; y -= h; return h > 0 && <R key={`${i}${k}`} x={x(edges[i]) + 0.6} y={y} w={w - 1.2} h={h} r={0} sw={0.8} c={k === 'right' ? A : k === 'wrong' ? X : ink.neutral} fill={k === 'right' ? A : k === 'wrong' ? X : ink.neutral} o={k === 'none' ? 0.12 : 0.75} dash={k === 'none' ? '2 1.5' : undefined} />; }); })}
      <R x={0} y={14} w={x(tau)} h={106} r={0} c="none" fill={ink.ground} o={0.6} />
      <L plain c={ink.axis} p={[[4, 120], [E - 4, 120]]} />
      {[-10, 0, 10].map(v => <g key={v}><L plain c={ink.axis} p={[[x(v), 120], [x(v), 124]]} /><T x={x(v)} y={134} c={ink.muted}>{String(v).replace('-', '−')}</T></g>)}
      <L plain c={ink.text} sw={2} p={[[x(tau), 14], [x(tau), 124]]} /><Tc x={x(tau)} y={10} c={ink.text} hi={E}>{tau <= edges[0] ? 'answer all' : tau >= edges.at(-1) ? 'refuse all' : '← refuse | answer →'}</Tc>
      <L plain close c={ink.neutral} fill={ink.neutral} p={[[x(chosen), 125], [x(chosen) - 3, 131], [x(chosen) + 3, 131]]} />
      <T x={E / 2} y={147} c={ink.muted}>margin m</T>
    </g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 6 */

export function WindowsFigure() {
  const n = 26, W = 10, answer = [8, 11];
  const panels = [['step 10, overlap 0', [0, 10, 20]], ['step 6, overlap 4', [0, 6, 12, 18]]];
  return <Figure id="qa-windows">
    {panels.map(([name, starts]) => <Canvas key={name} label={`A text of ${n} tokens read in windows of ${W}, ${name}. The answer is tokens 8 to 11. ${name.includes('overlap 0') ? 'The first window ends at token 9 and the second starts at 10, so both cut the answer.' : 'The second window, tokens 6 to 15, holds it whole.'}`} height={42 + starts.length * 15} max={330}>
      {E => { const d = E / n; return <g><T x={0} y={11} a="start">{name}</T>
        {Array.from({ length: n }, (_, i) => { const on = i >= answer[0] && i <= answer[1]; return <R key={i} x={i * d} y={17} w={d} h={14} r={0} sw={0.8} c={on ? A : ink.axis} fill={on ? A : ink.fill} o={on ? 0.7 : 1} />; })}
        {starts.map((s, k) => { const end = Math.min(s + W, n), whole = s <= answer[0] && end > answer[1], part = !whole && s <= answer[1] && end > answer[0]; return <g key={s}>
          <R x={s * d + 0.8} y={37 + k * 15} w={(end - s) * d - 1.6} h={10} r={0} c={whole ? ink.text : part ? X : ink.line} dash={part ? '4 3' : undefined} sw={whole ? 2.2 : 1.4} fill={ink.ground} />
          {(whole || part) && <R x={Math.max(s, answer[0]) * d + 1} y={39 + k * 15} w={(Math.min(end, answer[1] + 1) - Math.max(s, answer[0])) * d - 2} h={6} r={0} c="none" fill={A} o={0.7} />}</g>; })}</g>; }}
    </Canvas>)}
    <Key items={[{ name: 'the answer', shape: 'square', c: A }, { name: 'window that holds it whole', line: true, c: ink.text }, { name: 'window that cuts it', line: true, dash: '4 3', c: X }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function OpenFigure() {
  const { question, found, picked } = openExample, most = Math.max(...found.map(f => f.margin)), least = Math.min(0, ...found.map(f => f.margin));
  return <Figure id="qa-open">
    <Canvas label={`${question} Twelve passages; the search step keeps three. The reader finds the best span in each: ${found.map(f => `${f.answer} in ${f.passage}, margin ${f.margin}`).join('; ')}. The highest margin wins.`} height={204} max={330}>
      {E => { const w = (E - 11 * 4) / 12, x = i => i * (w + 4), line = v => 12 + (v - least) / (most - least) * (E - 24); return <g>
        <T x={0} y={11} a="start" c={Q}>{question}</T>
        {Array.from({ length: 12 }, (_, i) => { const k = picked.indexOf(i), on = k >= 0; return <g key={i}><R x={x(i)} y={20} w={w} h={20} r={1} c={on ? ink.text : ink.axis} sw={on ? 2 : 1} />{[25, 29, 33].map(y => <L key={y} plain sw={1} c={on ? ink.neutral : ink.axis} p={[[x(i) + 3, y], [x(i) + w - 3, y]]} />)}{on && <T x={x(i) + w / 2} y={52} c={ink.text} b>{k + 1}</T>}</g>; })}
        <T x={0} y={66} a="start" c={ink.muted}>search keeps 3 of 12</T>
        {found.map((f, k) => { const y = 88 + k * 36, win = f.margin === most; return <g key={f.passage}>
          <T x={0} y={y} a="start" c={win ? A : ink.neutral} b={win}>{`${k + 1} ${f.answer}`}</T><T x={E} y={y} a="end" c={ink.text}>{fixed(f.margin, 1)}</T>
          <L plain c={ink.axis} p={[[6, y + 10], [E - 6, y + 10]]} /><Mark x={line(f.margin)} y={y + 10} c={win ? A : ink.neutral} hollow={!win} /></g>; })}
        <T x={E / 2} y={200} c={ink.muted}>margin, one scale for all</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function HiddenFigure() {
  const rows = [['full', 'its own question', Q, true, 'the passage'], ['passage only', 'nothing', X, false, 'the passage'], ['swapped', 'another question', X, false, 'the passage']];
  return <Figure id="qa-hidden">
    <Canvas label="What each test shows the reader. Full: its own question and the passage. Passage only: no question, and the passage. Swapped: a question that belongs to another passage, and the passage." height={118} max={300}>
      {E => rows.map(([name, q, c, ok, p], i) => { const y = i * 39, half = (E - 8) / 2; return <g key={name}><T x={0} y={y + 11} a="start" c={ink.text}>{name}</T>
        <R x={0} y={y + 16} w={half} h={17} c={c} dash={ok ? undefined : '4 3'} sw={1.6} fill={ink.fill} /><T x={half / 2} y={y + 28} c={ok ? Q : X}>{q}</T>
        <R x={half + 8} y={y + 16} w={half} h={17} c={ink.line} fill={ink.fill} /><T x={half + 8 + half / 2} y={y + 28}>{p}</T></g>; })}
    </Canvas>
  </Figure>;
}

/** Share of exact matches; one mark per training seed. */
export function SharesFigure({ which }) {
  const { name, n, rows } = shares[which];
  return <Figure id={`qa-shares-${which}`}>
    <Canvas label={`${name}, ${n} questions. ${rows.map(r => `${r.name}: ${r.right.map(v => `${v} right`).join(', ')}`).join('. ')}.`} height={16 + rows.length * 32 + 30} max={340}>
      {E => { const x = v => 8 + v * (E - 16), low = 18 + rows.length * 32; return <g>
        <T x={0} y={11} a="start" c={ink.text}>{`${name}, ${n} questions`}</T>
        {rows.map((r, i) => { const y = 34 + i * 32; return <g key={r.name}><T x={0} y={y - 2} a="start" c={r.kind === 'full' ? A : ink.neutral}>{r.name}</T>
          <L plain c={ink.axis} sw={1} p={[[x(0), y + 9], [x(1), y + 9]]} />{r.right.map((v, k) => <Mark key={k} x={x(v / n)} y={y + 9} shape={r.kind === 'rule' ? 'square' : r.kind === 'full' ? 'circle' : 'diamond'} c={r.kind === 'full' ? A : r.kind === 'rule' ? ink.neutral : X} size={4} hollow={r.kind !== 'full'} />)}</g>; })}
        {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} p={[[x(v), low], [x(v), low + 4]]} /><Tc x={x(v)} y={low + 15} c={ink.muted} hi={E}>{`${100 * v}%`}</Tc></g>)}
        <T x={E / 4 + 4} y={low + 15} c={ink.muted}>exact</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function TwoPassageFigure() {
  const one = ['Tern', 'Point', 'Lighthouse', 'was', 'designed', 'by', 'Ada', 'Morcom'], two = ['Ada', 'Morcom', '…', 'in', 'Hallin,', 'where', 'she', 'died'];
  return <Figure id="qa-two">
    <Canvas label="Question: Where did the designer of Tern Point Lighthouse die? Passage one says that Tern Point Lighthouse was designed by Ada Morcom. A line joins that name to the same name in passage two, which says that she died in Hallin. Passage one lacks the place of death, and passage two does not mention the lighthouse." height={E => 58 + flowWords(one, E).rows * 18 + 46 + flowWords(two, E).rows * 18} max={330}>
      {E => { const a = flowWords(one, E), b = flowWords(two, E), low = 58 + a.rows * 18 + 30, from = a.boxes[6], to = b.boxes[0], bottom = 52 + from.row * 18 + 15;
        return <g><T x={0} y={11} a="start" c={Q}>Where did the designer of</T><T x={0} y={24} a="start" c={Q}>Tern Point Lighthouse die?</T>
          <T x={0} y={45} a="start" c={ink.muted}>passage 1: who designed it</T>
          {a.boxes.map((box, i) => <Word key={i} box={box} y={52 + box.row * 18} c={i > 5 ? B : i < 3 ? Q : ink.axis} text={i > 5 ? B : i < 3 ? Q : ink.neutral} b={i > 5} />)}
          <L c={B} sw={2} p={[[from.x + from.w / 2, bottom], [from.x + from.w / 2, low - 14], [to.x + to.w / 2, low - 14], [to.x + to.w / 2, low + 4]]} />
          <T x={E} y={low - 2} a="end" c={ink.muted}>passage 2: where she died</T>
          {b.boxes.map((box, i) => <Word key={i} box={box} y={low + 5 + box.row * 18} c={i < 2 ? B : i === 4 ? A : ink.axis} text={i < 2 ? B : i === 4 ? A : ink.neutral} b={i < 2 || i === 4} />)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'in the question', shape: 'square', c: Q, hollow: true }, { name: 'the name that links the passages', shape: 'square', c: B, hollow: true }, { name: 'the answer', shape: 'square', c: A, hollow: true }]} />
  </Figure>;
}
