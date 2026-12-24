import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './StShared.jsx';
import { grids, results } from '../../../data/sentence-transformers-results.js';

/* Drawings of the sentence transformers lesson, in reading order. */

const Q = ink.question, A = ink.right, X = ink.wrong, O = ink.open;

/** A vector drawn as a strip of small cells. */
function Strip({ x, y, values, c, w = 7, h = 13 }) {
  return <g>{values.map((v, i) => <R key={i} x={x + i * w} y={y} w={w} h={h} r={0} sw={1} c={c} fill={c} o={0.12 + 0.75 * v} />)}</g>;
}

/* ------------------------------------------------------------ section 1 */

export function EncoderFigure() {
  return <Figure id="st-encoder">
    <Canvas max={300} height={150} label="A question and a passage enter the same encoder one after the other. Each comes out as one vector of the same length. The cosine of the two vectors is the score. Passage vectors can be stored before any question arrives.">
      {E => { const m = E / 2, a = m - 62, b = m + 62; return <g>
        <T x={a} y={12} c={Q}>question</T><T x={b} y={12} c={A}>passage</T>
        <Strip x={a - 21} y={19} values={[0.1, 0.1, 0.1, 0.1, 0.1, 0.1]} c={Q} /><Strip x={b - 42} y={19} values={Array(12).fill(0.1)} c={A} />
        <L c={Q} p={[[a, 34], [a, 50]]} /><L c={A} p={[[b, 34], [b, 50]]} />
        <R x={m - 108} y={52} w={216} h={22} c={ink.line} fill={ink.fill} /><T x={m} y={67} c={ink.text}>one encoder, same weights</T>
        <L c={Q} p={[[a, 75], [a, 90]]} /><L c={A} p={[[b, 75], [b, 90]]} />
        <Strip x={a - 28} y={92} values={[0.9, 0.2, 0.6, 0.1, 0.4, 0.8, 0.3, 0.5]} c={Q} /><Strip x={b - 28} y={92} values={[0.8, 0.3, 0.7, 0.2, 0.2, 0.9, 0.4, 0.3]} c={A} />
        <T x={m} y={102} c={ink.muted}>vectors</T>
        <L c={ink.neutral} p={[[a, 107], [a, 120], [m - 4, 120], [m - 4, 132]]} /><L c={ink.neutral} p={[[b, 107], [b, 120], [m + 4, 120], [m + 4, 132]]} />
        <T x={m} y={144} c={ink.text}>score = cosine</T></g>; }}
    </Canvas>
  </Figure>;
}

function CosineGrid({ x, y, grid, title }) {
  const w = 31, h = 20;
  return <g><T x={x + 1.5 * w + 16} y={y} c={ink.text}>{title}</T>
    {[0, 1, 2].map(j => <T key={j} x={x + (j + 0.5) * w + 16} y={y + 15} c={A}>{`P${j + 1}`}</T>)}
    {grid.map((row, i) => <g key={i}><T x={x + 12.5} y={y + 20 + (i + 0.5) * h + 3.6} a="end" c={Q}>{`Q${i + 1}`}</T>
      {row.map((v, j) => <g key={j}><R x={x + j * w + 16} y={y + 20 + i * h} w={w} h={h} r={0} sw={i === j ? 2.2 : 1} c={i === j ? A : ink.axis} fill={ink.fill} />
        <T x={x + (j + 0.5) * w + 16} y={y + 20 + (i + 0.5) * h + 3.6} c={v === Math.max(...row) ? ink.text : ink.muted} b={v === Math.max(...row)}>{fixed(v, 2)}</T></g>)}</g>)}
  </g>;
}

export function GridsFigure() {
  return <Figure id="st-grids">
    <Canvas max={300} height={92} label={`Two grids of cosines, questions as rows and passages as columns. Untrained BERT: ${grids.bert.map(r => r.map(v => fixed(v, 2)).join(', ')).join('; ')}. In its second row the first passage wins, which is wrong. A trained encoder: ${grids.minilm.map(r => r.map(v => fixed(v, 2)).join(', ')).join('; ')}. Every right passage wins its row.`}>
      {E => { const gap = Math.max(0, (E - 226) / 3); return <g><CosineGrid x={gap} y={10} grid={grids.bert} title="plain BERT" /><CosineGrid x={E - 110 - gap} y={10} grid={grids.minilm} title="trained" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the right passage for this question', shape: 'square', c: A, hollow: true }]} />
    <p className="st-caption-note">The bold number is the highest in its row. It should stand in the framed cell.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PairFigure() {
  const u = [0.8, 0.2, 0.5, 0.9, 0.3], v = [0.5, 0.7, 0.5, 0.6, 0.1], d = u.map((x, i) => Math.abs(x - v[i]));
  return <Figure id="st-pair">
    <Canvas max={300} height={172} label="Training. Sentence A and sentence B go through the same encoder and give the vectors u and v. The vectors u, v and the absolute difference of u and v are laid end to end and enter a small classifier with three outputs: follows, neither, contradicts.">
      {E => { const m = E / 2, a = m - 60, b = m + 60; return <g>
        <T x={m} y={12} c={ink.muted}>while training</T>
        <T x={a} y={28} c={Q}>sentence A</T><T x={b} y={28} c={Q}>sentence B</T>
        <L c={ink.line} p={[[a, 32], [a, 43]]} /><L c={ink.line} p={[[b, 32], [b, 43]]} />
        <R x={m - 100} y={45} w={200} h={20} c={ink.line} fill={ink.fill} /><T x={m} y={59} c={ink.text}>one encoder</T>
        <L c={ink.line} p={[[a, 66], [a, 80]]} /><L c={ink.line} p={[[b, 66], [b, 80]]} />
        <T x={a} y={90} c={ink.text}>u</T><T x={b} y={90} c={ink.text}>v</T>
        <L c={ink.line} p={[[a, 94], [m - 62, 104]]} /><L c={ink.line} p={[[b, 94], [m, 104]]} />
        <Strip x={m - 87} y={106} w={10} values={u} c={ink.neutral} /><Strip x={m - 25} y={106} w={10} values={v} c={ink.neutral} /><Strip x={m + 37} y={106} w={10} values={d} c={A} />
        <T x={m - 62} y={130} c={ink.neutral}>u</T><T x={m} y={130} c={ink.neutral}>v</T><T x={m + 62} y={130} c={A}>|u − v|</T>
        <L c={ink.line} p={[[m, 134], [m, 146]]} />
        <T x={m} y={157} c={ink.text}>small classifier</T><T x={m} y={169} c={ink.muted}>follows · neither · contradicts</T></g>; }}
    </Canvas>
    <Canvas max={300} height={92} label="In use. The classifier is gone. The same encoder gives u and v, and their cosine is the score.">
      {E => { const m = E / 2, a = m - 60, b = m + 60; return <g>
        <T x={m} y={12} c={ink.muted}>in use</T>
        <T x={a} y={28} c={Q}>sentence A</T><T x={b} y={28} c={Q}>sentence B</T>
        <L c={ink.line} p={[[a, 32], [a, 43]]} /><L c={ink.line} p={[[b, 32], [b, 43]]} />
        <R x={m - 100} y={45} w={200} h={20} c={ink.line} fill={ink.fill} /><T x={m} y={59} c={ink.text}>the same encoder</T>
        <L c={ink.line} p={[[a, 66], [a, 85], [m - 44, 85]]} /><L c={ink.line} p={[[b, 66], [b, 85], [m + 44, 85]]} />
        <T x={m} y={89} c={ink.text}>cosine(u, v)</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function BatchFigure() {
  const n = 4;
  return <Figure id="st-batch">
    <Canvas max={320} height={132} label="A batch of four questions as rows. The columns are the eight passages in the batch: first the four right passages, one for each question, then four extra wrong ones, one brought by each question. Every question is compared with all eight. The right passage of question 2 is in column 2; the other seven columns are wrong answers for it.">
      {E => { const w = Math.min(28, (E - 30) / 8), h = 20, x0 = (E - 8 * w) / 2 + 9, y0 = 46, row = 1; return <g>
        <T x={x0 + 2 * w} y={11} c={A}>right passages</T><T x={x0 + 6 * w} y={11} c={X}>extra ones</T>
        {[[0, A], [4, X]].map(([k, c]) => <L key={k} plain c={c} p={[[x0 + k * w + 3, 21], [x0 + k * w + 3, 17], [x0 + (k + 4) * w - 3, 17], [x0 + (k + 4) * w - 3, 21]]} />)}
        {Array.from({ length: 8 }, (_, j) => <T key={j} x={x0 + (j + 0.5) * w} y={37} c={j < n ? A : X}>{j < n ? `P${j + 1}` : `N${j - 3}`}</T>)}
        {Array.from({ length: n }, (_, i) => <g key={i}><T x={x0 - 6} y={y0 + (i + 0.5) * h + 3.6} a="end" c={Q} b={i === row}>{`Q${i + 1}`}</T>
          {Array.from({ length: 8 }, (_, j) => { const right = i === j; return <g key={j}><R x={x0 + j * w} y={y0 + i * h} w={w} h={h} r={0} sw={1} c={ink.axis} fill={right ? A : ink.fill} o={right ? 0.85 : 1} />
            {!right && <Mark x={x0 + (j + 0.5) * w} y={y0 + (i + 0.5) * h} shape="cross" c={i === row ? X : ink.axis} size={i === row ? 3.6 : 2.6} />}</g>; })}</g>)}
        <R x={x0} y={y0 + row * h} w={8 * w} h={h} r={0} sw={2.6} c={ink.text} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the right passage', shape: 'square', c: A }, { name: 'used as a wrong answer', shape: 'cross', c: X }, { name: 'one question and everything it is compared with', shape: 'square', c: ink.text, hollow: true }]} />
  </Figure>;
}

export function LoopFigure() {
  const box = (x, y, a, b, c = ink.line) => <g><R x={x - 52} y={y} w={104} h={30} c={c} fill={ink.fill} /><T x={x} y={y + 13} c={ink.text}>{a}</T><T x={x} y={y + 25} c={ink.muted}>{b}</T></g>;
  return <Figure id="st-loop">
    <Canvas max={300} height={122} label="A loop of four steps. The encoder embeds every training passage. For each question the closest passages are listed. Known right answers are taken out. The rest are used as wrong answers in the next steps of training, which changes the encoder, so the lists must be made again.">
      {E => { const a = Math.max(54, E / 2 - 72), b = E - a; return <g>
        {box(a, 2, 'encoder', 'as it is now')}{box(b, 2, 'closest 20', 'per question', Q)}{box(b, 74, 'minus known', 'right answers', A)}{box(a, 74, 'train on', 'the rest', X)}
        <L p={[[a + 53, 17], [b - 54, 17]]} c={ink.neutral} /><L p={[[b, 33], [b, 72]]} c={ink.neutral} /><L p={[[b - 53, 89], [a + 54, 89]]} c={ink.neutral} /><L p={[[a, 73], [a, 34]]} c={ink.neutral} />
        <T x={E / 2} y={56} c={ink.muted}>repeat</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** One row per method: a dot per seed and a bar for the mean. */
export function ResultsFigure() {
  const rows = results.methods, hi = Math.ceil(Math.max(...rows.flatMap(r => [r.shared, ...r.seeds])) * 10) / 10;
  return <Figure id="st-results">
    <Canvas max={340} height={rows.length * 30 + 36} label={`Mean reciprocal rank at 10 on the three test libraries, shared label. ${rows.map(r => `${r.name}: ${fixed(r.shared, 3)}`).join('. ')}.`}>
      {E => { const x = v => 4 + (E - 46) * v / hi; return <g>
        <T x={E - 2} y={10} a="end" c={ink.muted}>MRR@10</T>
        {rows.map((r, i) => { const y = 14 + i * 30, c = r.kind === 'arm' ? A : r.kind === 'reference' ? O : ink.neutral; return <g key={r.name}>
          <T x={4} y={y + 10} a="start" c={ink.text}>{r.name}</T>
          <R x={4} y={y + 15} w={x(r.shared) - 4} h={8} r={0} c={c} fill={c} o={0.35} dash={r.kind === 'reference' ? '3 2' : undefined} />
          {r.seeds.map((v, k) => <C key={k} x={x(v)} y={y + 19} r={2.2} c={ink.text} fill={ink.ground} sw={1.4} />)}
          <T x={E - 2} y={y + 23} a="end" c={ink.text}>{fixed(r.shared, 3)}</T></g>; })}
        <L plain c={ink.axis} p={[[4, 27], [4, rows.length * 30 + 10]]} />
        <T x={4} y={rows.length * 30 + 28} a="start" c={ink.muted}>0</T><T x={x(hi)} y={rows.length * 30 + 28} c={ink.muted}>{fixed(hi, 1)}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'our trainings; circles are the three seeds', shape: 'square', c: A }, { name: 'no training on this task', shape: 'square', c: ink.neutral }, { name: 'only for orientation: may have seen these texts', shape: 'square', c: O, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function PipelinesFigure() {
  const families = [
    { name: 'E5', first: [270, '270 M'], batch: '32,768', second: ['3 collections', '7 hard + teacher'], format: 'query: / passage:' },
    { name: 'GTE', first: [800, 'about 800 M'], batch: '16,384', second: ['3 M mixed triples', '15 wrong each'], format: 'plain text' },
    { name: 'BGE', first: [100, '100 M (Chinese)'], batch: '19,200', second: ['labelled tasks', '1 mined each'], format: 'instruction, question' },
  ];
  return <Figure id="st-pipelines">
    {families.map(f => <Canvas key={f.name} max={330} height={82} label={`${f.name}. First stage: ${f.first[1]} pairs from the web, other passages of a batch of ${f.batch} as wrong answers. Second stage: ${f.second.join(', ')}. Input format: ${f.format}.`}>
      {E => { const half = (E - 14) / 2, u = (half - 8) / 800; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>{f.name}</T><T x={E - 2} y={11} a="end" c={Q}>{f.format}</T>
        <R x={0} y={17} w={half} h={62} c={ink.line} fill={ink.fill} /><R x={half + 14} y={17} w={half} h={62} c={ink.line} fill={ink.fill} />
        <L c={ink.neutral} p={[[half + 1, 48], [half + 13, 48]]} head={5} />
        <T x={4} y={30} a="start" c={ink.muted}>web pairs</T><R x={4} y={35} w={f.first[0] * u} h={9} r={0} c={A} fill={A} o={0.5} />
        <T x={4} y={57} a="start" c={ink.text}>{f.first[1]}</T><T x={4} y={72} a="start" c={X}>{`batch ${f.batch}`}</T>
        <T x={half + 18} y={30} a="start" c={ink.muted}>fine-tuning</T><T x={half + 18} y={49} a="start" c={ink.text}>{f.second[0]}</T><T x={half + 18} y={72} a="start" c={X}>{f.second[1]}</T></g>; }}
    </Canvas>)}
    <Key items={[{ name: 'pairs in the first stage, to scale', shape: 'square', c: A }, { name: 'source of the wrong answers', shape: 'square', c: X }, { name: 'form of the input', shape: 'square', c: Q }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const angles = [10, 62, 118, 170, 235, 300];
export function CircleFigure() {
  const n = angles.length, near = (a, b) => (b - a + n) % n === 1 || (a - b + n) % n === 1, query = 88;
  return <Figure id="st-circle">
    <Canvas max={320} height={168} label="Six passages, A to F, as points on a circle, and one question between B and C. The question's two closest passages are B and C, its neighbours on each side. A triangle of all fifteen pairs marks the six pairs of neighbours, which some question can reach. The other nine, such as A and D, no question can put on top.">
      {E => { const r = 58, cx = 74, cy = 86, w = Math.min(19, (E - 170) / 5), gx = E - 5 * w - 2, at = (d, k = r) => [cx + k * Math.cos(d * Math.PI / 180), cy - k * Math.sin(d * Math.PI / 180)], name = i => 'ABCDEF'[i];
        return <g><C x={cx} y={cy} r={r} c={ink.axis} fill="none" sw={1.4} />
          <L c={Q} sw={2} p={[[cx, cy], at(query, r - 2)]} /><T x={cx} y={cy + 14} c={Q}>question</T>
          {angles.map((d, i) => { const [x, y] = at(d), [tx, ty] = at(d, r + 11), on = i === 1 || i === 2; return <g key={d}><C x={x} y={y} r={on ? 4.6 : 3.6} c={on ? A : ink.neutral} fill={on ? A : ink.fill} /><T x={tx} y={ty + 3.5} c={on ? A : ink.neutral}>{name(i)}</T></g>; })}
          {Array.from({ length: n }, (_, i) => Array.from({ length: i }, (_, j) => { const ok = near(i, j), x = gx + j * w, y = 36 + (i - 1) * w; return <g key={`${i}${j}`}><R x={x} y={y} w={w} h={w} r={0} sw={1} c={ink.axis} fill={ok ? A : ink.fill} o={ok ? 0.8 : 1} />{!ok && <Mark x={x + w / 2} y={y + w / 2} shape="cross" size={2.8} c={ink.muted} />}</g>; }))}
          {[1, 2, 3, 4, 5].map(i => <T key={i} x={gx - 5} y={36 + (i - 0.5) * w + 3.5} a="end" c={ink.neutral}>{name(i)}</T>)}
          {[0, 1, 2, 3, 4].map(j => <T key={j} x={gx + (j + 0.5) * w} y={36 + 5 * w + 12} c={ink.neutral}>{name(j)}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'some question has this pair on top', shape: 'square', c: A }, { name: 'no question can', shape: 'cross', c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------------------ lab drawings */

/** A right passage and wrong candidates on one cosine axis, with their shares of the push as bars. */
export function PushFigure({ right, others, extra, share, label, status }) {
  const lo = Math.min(-0.2, right, extra, ...others), hi = 1;
  return <Canvas max={340} height={124} label={label}>
    {E => { const x = v => 8 + (E - 16) * (v - lo) / (hi - lo); return <g>
      <T x={4} y={11} a="start" c={ink.muted}>cosine with the question</T>
      <L plain c={ink.axis} p={[[8, 58], [E - 8, 58]]} />
      {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} p={[[x(v), 55], [x(v), 61]]} /><T x={v === 1 ? E - 2 : x(v)} a={v === 1 ? 'end' : 'middle'} y={73} c={ink.muted}>{v}</T></g>)}
      {others.map((v, i) => <L key={i} plain c={ink.line} sw={1.4} p={[[x(v), 48], [x(v), 58]]} />)}
      <Mark x={x(right)} y={36} shape="square" c={A} size={5} /><L plain c={A} p={[[x(right), 42], [x(right), 58]]} />
      <Mark x={x(extra)} y={24} shape={status === 'other' ? 'cross' : 'diamond'} c={status === 'other' ? X : O} size={5} /><L plain c={status === 'other' ? X : O} p={[[x(extra), 31], [x(extra), 58]]} />
      <T x={4} y={92} a="start" c={ink.muted}>who pushes the question away?</T>
      <R x={4} y={98} w={E - 8} h={16} r={0} c={ink.axis} fill={ink.line} o={0.3} /><R x={4} y={98} w={(E - 8) * share} h={16} r={0} c={status === 'other' ? X : O} fill={status === 'other' ? X : O} o={0.75} /></g>; }}
  </Canvas>;
}

/** Two lists of ten results for one question. Codes: 0 wrong, 1 right; + 2 when the other method lists it too. */
export function ListsFigure({ lists, seen, names, label }) {
  return <Canvas max={320} height={92} label={label}>
    {E => { const w = Math.min(26, (E - 6) / 10), x0 = (E - 10 * w) / 2; return <g>{lists.map((codes, k) => { const y = k * 46; return <g key={k}><T x={x0} y={y + 11} a="start" c={ink.text}>{names[k]}</T>
      {[...codes].map((ch, j) => { const right = Number(ch) % 2 === 1, known = seen(k, Number(ch)), c = !known ? O : right ? A : ink.line, cx = x0 + (j + 0.5) * w; return <g key={j}><R x={x0 + j * w} y={y + 17} w={w - 2} h={22} r={0} sw={1.4} c={c} dash={known ? undefined : '3 2'} fill={known && right ? A : ink.fill} o={known && right ? 0.8 : 1} />
        {known && !right && <Mark x={cx - 1} y={y + 28} shape="cross" c={ink.muted} size={3} />}{!known && <T x={cx - 1} y={y + 32} c={O}>?</T>}</g>; })}</g>; })}</g>; }}
  </Canvas>;
}
