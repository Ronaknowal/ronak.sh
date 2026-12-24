import { Canvas, Cells, Figure, Key, L, Mark, R, T, fixed, flow, hue, ink } from './TcShared.jsx';
import { allowed, gold, second, softmax, sigmoid, toTags, words } from '../../../data/text-classification-model.js';
import { fewLabels, wordings } from '../../../data/text-classification-results.js';

/* Static drawings of the text classification lesson, in reading order. */

const names = { PER: 'person', ORG: 'organisation', LOC: 'place', MISC: 'other name' };
const typeKey = kinds => kinds.map(kind => ({ name: `${kind}, ${names[kind]}`, shape: 'square', c: ink[kind] }));
const tags = toTags(words.length, gold);

/** A bracket over or under the words of one span. */
export function Bracket({ a, b, y, c, dash, up = false, sw = 2 }) {
  const d = up ? 5 : -5;
  return <L plain c={c} sw={sw} dash={dash} p={[[a, y + d], [a, y], [b, y], [b, y + d]]} />;
}

/* ------------------------------------------------------------ section 1 */

export function TwoLabelsFigure() {
  const kinds = tags.map(tag => (tag === 'O' ? '·' : tag.slice(2)));
  const options = { under: kinds, keep: [...gold.slice(0, 3), [11, 14]] };
  return <Figure id="tcls-two-labels">
    <Canvas max={420} label="The note Maya Chen left Cedar Labs in Porto for a job at Northwind Bank. One label, people move, belongs to the whole note. Under the words stand separate labels: Maya Chen, person; Cedar Labs, organisation; Porto, place; Northwind Bank, organisation. All other words have none." height={E => 46 + (flow(words, E - 20, options).at(-1).line + 1) * 38}>
      {E => { const at = flow(words, E - 20, options), lines = at.at(-1).line + 1;
        return <g>
          <T x={2} y={11} a="start" c={ink.doc} b>whole note: people move</T>
          <R x={1} y={18} w={E - 2} h={lines * 38 + 14} c={ink.doc} sw={1.8} r={3} />
          {words.map((word, t) => { const { x, mid, line } = at[t], y = 38 + line * 38; return <g key={t}>
            <T x={x + 10} y={y} a="start" c={tags[t] === 'O' ? ink.neutral : hue(tags[t])} b={tags[t] !== 'O'}>{word}</T>
            <T x={mid + 10} y={y + 15} c={hue(tags[t])}>{kinds[t]}</T></g>; })}
        </g>; }}
    </Canvas>
    <Key items={typeKey(['PER', 'ORG', 'LOC'])} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export const shareNote = { words: ['shares', 'of', 'the', 'club', 'fell', 'after', 'the final'], business: [1.4, 0, 0, -0.3, 0.6, 0, -0.3], sport: [-0.6, 0, 0, 0.9, -0.1, 0.1, 0.8] };
const total = list => list.reduce((a, b) => a + b, 0);

export function LinearFigure() {
  const { words: rows, business, sport } = shareNote, sums = [total(business), total(sport)], p = softmax(sums);
  return <Figure id="tcls-linear">
    <Canvas max={360} height={rows.length * 19 + 72} label={`Seven parts of a note, each with a signed bar for business and for sport. Shares adds 1.4 to business and minus 0.6 to sport; club minus 0.3 and 0.9; fell 0.6 and minus 0.1; after 0 and 0.1; the final minus 0.3 and 0.8; of and the add nothing. The sums are ${fixed(sums[0], 1)} and ${fixed(sums[1], 1)}, which become ${fixed(p[0], 2)} and ${fixed(p[1], 2)}.`}>
      {E => { const left = 62, half = (E - left) / 2, k = (half - 34) / 2.0, zero = [left + 0.6 * k + 14, left + half + 0.6 * k + 14];
        return <g>
          {['business', 'sport'].map((name, j) => <T key={name} x={left + half * j + half / 2} y={11} c={j ? ink.LOC : ink.PER} b>{name}</T>)}
          {rows.map((word, i) => <g key={word}><T x={56} y={32 + i * 19} a="end">{word}</T>
            {[business[i], sport[i]].map((v, j) => { const w = Math.abs(v) * k; return <g key={j}>
              {v !== 0 && <R x={v > 0 ? zero[j] : zero[j] - w} y={22 + i * 19} w={w} h={13} r={0} c={j ? ink.LOC : ink.PER} fill={j ? ink.LOC : ink.PER} o={v > 0 ? 0.45 : 0.06} />}
            </g>; })}</g>)}
          {zero.map(x => <L key={x} plain c={ink.axis} p={[[x, 17], [x, 22 + rows.length * 19]]} />)}
          <L plain c={ink.axis} p={[[0, 28 + rows.length * 19], [E, 28 + rows.length * 19]]} />
          <T x={56} y={44 + rows.length * 19} a="end" c={ink.muted}>sum</T><T x={56} y={62 + rows.length * 19} a="end" c={ink.muted}>share</T>
          {sums.map((v, j) => <g key={j}><T x={left + half * j + half / 2} y={44 + rows.length * 19} c={ink.text}>{fixed(v, 1)}</T><T x={left + half * j + half / 2} y={62 + rows.length * 19} c={ink.text} b>{fixed(p[j], 2)}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'filled bar, to the right of the line: speaks for the class', shape: 'square', c: ink.neutral }, { name: 'hollow bar, to the left: speaks against it', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const labelScores = [['people move', 2.0], ['funding', 1.4], ['product', -1.5], ['research', -2.0]];
export function CompeteFigure() {
  const p = softmax(labelScores.map(([, z]) => z)), q = labelScores.map(([, z]) => sigmoid(z));
  return <Figure id="tcls-compete">
    <Canvas max={360} height={192} label={`Scores 2, 1.4, minus 1.5 and minus 2 read in two ways. Sharing one whole: ${p.map(v => fixed(v, 2)).join(', ')}. Each by itself: ${q.map(v => fixed(v, 2)).join(', ')}, with a mark at 0.5; people move and funding pass it.`}>
      {E => { const x0 = 78, w = E - x0 - 34; let used = 0;
        return <g>
          <T x={0} y={11} a="start" c={ink.muted}>one label: the shares add up to 1</T>
          {p.map((v, i) => { const x = used * E; used += v; return <R key={i} x={x} y={18} w={v * E} h={18} r={0} c={ink.ground} fill={ink.doc} o={[0.75, 0.45, 0.25, 0.12][i]} />; })}
          <T x={p[0] * E / 2} y={50}>people move</T><T x={(p[0] + p[1] / 2) * E} y={50}>funding</T>
          <T x={p[0] * E / 2} y={64} c={ink.text}>{fixed(p[0], 2)}</T><T x={(p[0] + p[1] / 2) * E} y={64} c={ink.text}>{fixed(p[1], 2)}</T>
          <T x={0} y={92} a="start" c={ink.muted}>several labels: each asks yes or no</T>
          {labelScores.map(([name], i) => { const y = 102 + i * 22, yes = q[i] >= 0.5; return <g key={name}>
            <T x={x0 - 6} y={y + 11} a="end" c={yes ? ink.text : ink.muted} b={yes}>{name}</T>
            <R x={x0} y={y} w={w} h={14} r={0} c={ink.axis} />
            <R x={x0} y={y} w={w * q[i]} h={14} r={0} c={ink.doc} fill={ink.doc} o={yes ? 0.55 : 0.12} />
            <T x={E} y={y + 11} a="end" c={ink.text}>{fixed(q[i], 2)}</T></g>; })}
          <L plain c={ink.PER} sw={2} dash="4 3" p={[[x0 + w / 2, 98], [x0 + w / 2, 188]]} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'threshold 0.5', line: true, c: ink.PER, dash: '4 3' }]} />
  </Figure>;
}

const systems = [['silent: flags nothing', 0, 0], ['A: finds 12, 18 false alarms', 12, 18], ['B: finds 18, 72 false alarms', 18, 72]];
export function RareFigure() {
  return <Figure id="tcls-rare">
    <Canvas max={300} height={3 * 118} label="One thousand notes as dots, twenty of them complaints, drawn for three systems. The silent system flags nothing. A flags 12 complaints and 18 other notes. B flags 18 complaints and 72 other notes.">
      {E => { const step = E / 50; return <g>{systems.map(([name, hit, alarm], s) => <g key={name}>
        <T x={0} y={11 + s * 118} a="start" c={ink.text}>{name}</T>
        {Array.from({ length: 1000 }, (_, i) => { const x = (i % 50 + 0.5) * step, y = 21 + s * 118 + Math.floor(i / 50) * 4.6, rare = i < 20, flagged = rare ? i < hit : i >= 50 && i < 50 + alarm;
          return rare ? <R key={i} x={x - 1.9} y={y - 1.9} w={3.8} h={3.8} r={0} c={ink.PER} sw={1.1} fill={flagged ? ink.PER : ink.ground} /> : flagged ? <R key={i} x={x - 1.6} y={y - 1.6} w={3.2} h={3.2} r={0} c={ink.wrong} sw={0.8} fill={ink.wrong} /> : <R key={i} x={x - 0.8} y={y - 0.8} w={1.6} h={1.6} r={0} c="none" fill={ink.axis} />; })}
      </g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'complaint, flagged', shape: 'square', c: ink.PER }, { name: 'complaint, missed', shape: 'square', c: ink.PER, hollow: true }, { name: 'other note, flagged by mistake', shape: 'square', c: ink.wrong }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function RulerFigure() {
  const some = words.slice(0, 7), spans = gold.slice(0, 3), own = tags.slice(0, 7), options = { under: own.map(t => `${t}  `), keep: spans, gap: 6 };
  const starts = some.map((_, t) => some.slice(0, t).reduce((sum, w) => sum + w.length + 1, 0));
  const H = 82;
  return <Figure id="tcls-ruler">
    <Canvas max={360} height={E => (flow(some, E - 12, options).at(-1).line + 1) * H} label="The first seven words with a number at every gap, 0 to 7. Maya Chen runs from gap 0 to gap 2 and has the tags B-PER, I-PER. Cedar Labs runs from 3 to 5 with B-ORG, I-ORG. Porto runs from 6 to 7 with B-LOC. The words left and in have the tag O.">
      {E => { const at = flow(some, E - 12, options), place = t => at[t].x + 6;
        return <g>{some.map((word, t) => { const y = at[t].line * H, x = place(t), c = hue(own[t]), last = t === 6 || at[t + 1].line !== at[t].line; return <g key={t}>
          <R x={x} y={y + 22} w={at[t].w + 6} h={20} r={0} c={ink.axis} fill={ink.fill} />
          <T x={x + at[t].w / 2 + 3} y={y + 36} c={own[t] === 'O' ? ink.neutral : c} b={own[t] !== 'O'}>{word}</T>
          <T x={x + at[t].w / 2 + 3} y={y + 56} c={c}>{own[t]}</T>
          <L plain c={ink.muted} p={[[x, y + 14], [x, y + 22]]} /><T x={x} y={y + 11} c={ink.muted}>{t}</T>
          {last && <><L plain c={ink.muted} p={[[x + at[t].w + 6, y + 14], [x + at[t].w + 6, y + 22]]} /><T x={Math.min(E - 4, x + at[t].w + 6)} y={y + 11} c={ink.muted}>{t + 1}</T></>}</g>; })}
          {spans.map(([a, b, kind]) => <Bracket key={a} a={place(a) + 1} b={place(b - 1) + at[b - 1].w + 5} y={at[a].line * H + 66} c={ink[kind]} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: `${words.slice(0, 2).join(' ')}: (0, 2, PER), characters ${starts[0]} to 9`, line: true, c: ink.PER }, { name: `Cedar Labs: (3, 5, ORG), characters ${starts[3]} to 25`, line: true, c: ink.ORG }, { name: `Porto: (6, 7, LOC), characters ${starts[6]} to 34`, line: true, c: ink.LOC }]} />
  </Figure>;
}

const variants = [['IO', ['O', 'I-LOC', 'I-LOC', 'O'], [[1, 3]]], ['IOB1', ['O', 'I-LOC', 'B-LOC', 'O'], [[1, 2], [2, 3]]], ['BIO', ['O', 'B-LOC', 'B-LOC', 'O'], [[1, 2], [2, 3]]], ['BIOES', ['O', 'S-LOC', 'S-LOC', 'O'], [[1, 2], [2, 3]]]];
export function VariantsFigure() {
  return <Figure id="tcls-variants">
    <Canvas max={320} height={20 + variants.length * 38} label="The words the, Porto, Lisbon, train tagged in four ways. IO writes I-LOC, I-LOC, which reads back as one place. IOB1 writes I-LOC, B-LOC; BIO writes B-LOC, B-LOC; BIOES writes S-LOC, S-LOC; each of these reads back as two places.">
      {E => { const x0 = 38, w = (E - x0) / 4; return <g>
        {['the', 'Porto', 'Lisbon', 'train'].map((word, j) => <T key={word} x={x0 + (j + 0.5) * w} y={11} c={j === 1 || j === 2 ? ink.LOC : ink.neutral} b={j === 1 || j === 2}>{word}</T>)}
        {variants.map(([name, row, spans], i) => <g key={name}><T x={0} y={35 + i * 38} a="start" c={ink.text}>{name}</T>
          <Cells x={x0} y={22 + i * 38} w={w} h={19} rows={[row]} c={ink.axis} />
          {spans.map(([a, b]) => <Bracket key={a} a={x0 + a * w + 5} b={x0 + b * w - 5} y={48 + i * 38} c={ink.LOC} />)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one span, as read back from the tags', line: true, c: ink.LOC }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const before = ['O', 'B-ORG', 'I-ORG', 'B-LOC', 'I-LOC'];
export function AllowedFigure() {
  const columns = [undefined, ...before], name = tag => tag ?? 'start';
  return <Figure id="tcls-allowed">
    <Canvas max={330} height={6 * 22 + 34} label="Which tag may follow which. O, B-ORG and B-LOC may follow anything. I-ORG may follow only B-ORG or I-ORG. I-LOC may follow only B-LOC or I-LOC. Nothing else may come before an I tag, not even the start of the text.">
      {E => { const x0 = 40, w = (E - x0) / 5; return <g>
        <T x={0} y={11} a="start" c={ink.muted}>then →</T>
        {before.map((tag, j) => <T key={tag} x={x0 + (j + 0.5) * w} y={11} c={hue(tag)}>{tag}</T>)}
        <T x={0} y={27} a="start" c={ink.muted}>first ↓</T>
        {columns.map((from, i) => <g key={name(from)}><T x={0} y={47 + i * 22} a="start" c={from ? hue(from) : ink.neutral}>{name(from)}</T>
          {before.map((to, j) => { const ok = allowed(from, to), x = x0 + (j + 0.5) * w, y = 43 + i * 22; return <g key={to}><R x={x0 + j * w} y={33 + i * 22} w={w} h={22} r={0} c="#3a3631" sw={1} />{ok ? <Mark x={x} y={y + 1} c={ink.neutral} size={2.6} /> : <Mark x={x} y={y + 1} c={ink.wrong} shape="cross" size={4} />}</g>; })}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'may follow', shape: 'circle', c: ink.neutral }, { name: 'broken', shape: 'cross', c: ink.wrong }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const piecesOf = [['', '[CLS]', null], ['Ngozi', 'Ng', 'B-PER'], ['', '##oz', ''], ['', '##i', ''], ['left', 'left', 'O'], ['Northwind', 'North', 'B-ORG'], ['', '##wind', ''], ['', '[SEP]', '']];
export function HeadsFigure() {
  const h = 24, top = 32, H = piecesOf.length * h;
  return <Figure id="tcls-heads">
    <Canvas max={420} height={top + H + 6} label="The words Ngozi, left and Northwind are cut into pieces: CLS, Ng, oz, i, left, North, wind, SEP. All pieces enter the encoder together, and one vector comes out for each. The vector at CLS goes to the document head, which answers people move. The vectors at Ng, left and North, the first piece of each word, go to the token head, which answers B-PER, O and B-ORG. The vectors at the other pieces are not used.">
      {E => { const g = Math.min(1.35, E / 236), a = 58 * g, b = 104 * g, e = 128 * g, v = 142 * g, o = 190 * g;
        return <g>
          <T x={0} y={11} a="start" c={ink.muted}>word</T><T x={a} y={11} a="start" c={ink.muted}>piece</T><T x={(b + e) / 2 + 6} y={11} c={ink.muted}>encoder</T><T x={E} y={11} a="end" c={ink.muted}>answer</T>
          <R x={b} y={top - 8} w={e - b} h={H + 2} c={ink.text} fill={ink.fill} r={4} />
          {piecesOf.map((_, i) => piecesOf.map((__, j) => <L key={`${i}:${j}`} plain c={ink.axis} sw={0.5} p={[[b + 3, top + i * h + 5], [e - 3, top + j * h + 5]]} />))}
          {piecesOf.map(([word, piece, out], i) => { const y = top + i * h + 5, used = out !== '', c = out === null ? ink.doc : used ? ink.text : ink.axis; return <g key={i}>
            <T x={0} y={y + 4} a="start" c={ink.text}>{word}</T><T x={a} y={y + 4} a="start" c={used ? ink.text : ink.muted}>{piece}</T>
            {[0, 1, 2, 3].map(k => <R key={k} x={v + k * 5} y={y - 5} w={5} h={10} r={0} c={c} fill={used ? c : ink.ground} o={used ? 0.4 : 1} sw={1.1} />)}
            {used && <L c={c} p={[[v + 23, y], [o, y]]} />}
            {used && <T x={E} y={y + 4} a="end" c={out === null ? ink.doc : out === 'O' ? ink.neutral : hue(out)} b>{out ?? 'move'}</T>}</g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'document head: one answer from the [CLS] vector (“people move”)', line: true, c: ink.doc }, { name: 'token head: one answer from the first piece of each word', line: true, c: ink.text }, { name: 'vector that no head reads', shape: 'square', c: ink.axis, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function FewLabelsFigure() {
  const kinds = [['words, linear', ink.neutral, 'circle'], ['best simple method', ink.MISC, 'diamond'], ['frozen encoder', ink.ORG, 'square'], ['fine-tuned', ink.PER, 'triangle']];
  const lo = 60, hi = 95;
  return <Figure id="tcls-few-labels">
    <Canvas max={380} height={2 * 100 + 34} label={fewLabels.map(({ rows, shown }) => `${rows} labelled texts: ${shown.map((r, i) => `${kinds[i][0]} ${r.map(v => fixed(v, 1)).join(', ')}`).join('; ')} percent right.`).join(' ')}>
      {E => { const px = v => 8 + (v - lo) / (hi - lo) * (E - 24); return <g>
        {fewLabels.map(({ rows, shown }, s) => <g key={rows}><T x={0} y={12 + s * 100} a="start" c={ink.text}>{rows} labelled texts</T>
          {shown.map((r, i) => { const y = 27 + s * 100 + i * 18; return <g key={i}><L plain c="#3a3631" p={[[px(lo), y], [px(hi), y]]} />{r.map((v, d) => <Mark key={d} x={px(v)} y={y} shape={kinds[i][2]} c={kinds[i][1]} size={4.4} hollow />)}</g>; })}</g>)}
        <L plain c={ink.axis} p={[[px(lo), 204], [px(hi), 204]]} />
        {[60, 70, 80, 90].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 204], [px(v), 208]]} /><T x={px(v)} y={220}>{v}</T></g>)}
        <T x={E} y={220} a="end" c={ink.muted}>%</T>
      </g>; }}
    </Canvas>
    <Key items={kinds.map(([name, c, shape]) => ({ name, c, shape, hollow: true }))} />
    <p className="tcls-caption-note">Share of 3,000 news texts sorted correctly. Each mark is one of three draws of labelled texts. The scale starts at 60%.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function GuidesFigure() {
  const some = words.slice(3, 7), parts = [['Guide 1: a place after a company is its own entity', gold.filter(s => s[0] === 3 || s[0] === 6)], ['Guide 2: “in Porto” belongs to the company’s name', second.filter(s => s[0] === 3)]];
  return <Figure id="tcls-guides">
    {parts.map(([title, spans]) => <div key={title}><p className="tcls-caption-note">{title}</p>
      <Canvas max={300} height={42} label={spans.map(([a, b, kind]) => `${words.slice(a, b).join(' ')}: ${kind}`).join('; ')}>
        {E => { const at = flow(some, E, { gap: 14 }), all = at.at(-1).x + at.at(-1).w, off = (E - all) / 2; return <g>
          {some.map((word, t) => <T key={t} x={at[t].mid + off} y={12} c={ink.text}>{word}</T>)}
          {spans.map(([a, b, kind]) => <g key={a}><Bracket a={at[a - 3].x + off - 2} b={at[b - 4].x + at[b - 4].w + off + 2} y={24} c={ink[kind]} /><T x={(at[a - 3].x + at[b - 4].x + at[b - 4].w) / 2 + off} y={38} c={ink[kind]}>{kind}</T></g>)}
        </g>; }}
      </Canvas></div>)}
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function WordingFigure() {
  const lo = 20, hi = 90;
  return <Figure id="tcls-wording">
    <Canvas max={380} height={128} label={wordings.map(({ name, values, chosen }) => `${name}: ${values.map(v => fixed(v, 1)).join(', ')} percent; the wording picked on 100 checked texts gives ${fixed(values[chosen], 1)}.`).join(' ')}>
      {E => { const px = v => 8 + (v - lo) / (hi - lo) * (E - 24); return <g>
        <L plain c={ink.axis} p={[[px(lo), 98], [px(hi), 98]]} />
        {[25, 50, 75].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 98], [px(v), 102]]} /><T x={px(v)} y={114}>{v}</T></g>)}
        <T x={E} y={114} a="end" c={ink.muted}>%</T>
        <L plain c={ink.wrong} dash="4 3" p={[[px(25), 18], [px(25), 98]]} />
        {wordings.map(({ name, values, chosen }, i) => <g key={name}><T x={E - 8} y={12 + i * 44} a="end">{name}</T><L plain c="#3a3631" p={[[px(lo), 30 + i * 44], [px(hi), 30 + i * 44]]} />
          {values.map((v, j) => <Mark key={j} x={px(v)} y={30 + i * 44} c={ink.doc} shape={j === chosen ? 'diamond' : 'circle'} size={4.4} hollow={j !== chosen} />)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one wording', shape: 'circle', c: ink.doc, hollow: true }, { name: 'the wording picked on 100 checked texts', shape: 'diamond', c: ink.doc }, { name: 'always the same class, 25%', line: true, c: ink.wrong, dash: '4 3' }]} />
  </Figure>;
}

export function CheckLoopFigure() {
  const steps = ['texts without labels', 'model writes labels', 'draw some at random', 'people label those', 'count, class by class'], h = 34;
  return <Figure id="tcls-check-loop">
    <Canvas max={320} height={steps.length * h + 58} label="Texts without labels go to a model, which writes labels. Some texts are drawn at random and labelled by people who do not see the model’s answer. The two are compared class by class. Then the labels are used where they are good, the instructions are changed and checked on a fresh sample, or people label the class themselves.">
      {E => { const w = 150, x = (E - w) / 2; return <g>
        {steps.map((step, i) => <g key={step}><R x={x} y={2 + i * h} w={w} h={20} c={i === 3 ? ink.PER : ink.line} fill={ink.fill} /><T x={E / 2} y={16 + i * h} c={ink.text}>{step}</T>
          {i < steps.length - 1 && <L p={[[E / 2, 22 + i * h], [E / 2, 1 + (i + 1) * h]]} />}</g>)}
        {[['good:', 'use'], ['unclear:', 'reword'], ['bad:', 'by hand']].map(([a, b], i) => { const cx = E * (i + 0.5) / 3, y = steps.length * h - 12; return <g key={a}><L p={[[E / 2 + (i - 1) * 50, y], [cx, y + 28]]} /><T x={cx} y={y + 42} c={ink.muted}>{a}</T><T x={cx} y={y + 56} c={ink.text}>{b}</T></g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}
