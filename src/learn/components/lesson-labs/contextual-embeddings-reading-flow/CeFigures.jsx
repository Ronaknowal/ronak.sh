import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num, signed } from './CeShared.jsx';
import { four, mixExample, standardise, cosine } from '../../../data/contextual-embeddings-model.js';
import { bankPair, probeRows, crowdRows, senseCurve } from '../../../data/contextual-embeddings-results.js';

/* Static drawings of the contextual embeddings lesson, in reading order. */

/** A strip of small cells standing for a vector; the pattern only shows "same" or "different". */
const Strip = ({ x, y, w = 60, h = 12, c, seed = 1, n = 8, half }) => <g>
  {Array.from({ length: n }, (_, i) => { const v = Math.sin(seed * 12.9 + i * 4.7 * seed + i) ; const own = half ? (i < n / 2 ? half[0] : half[1]) : c;
    return <R key={i} x={x + i * w / n} y={y} w={w / n} h={h} r={0} sw={0.8} c={ink.ground} fill={own} o={0.25 + 0.7 * Math.abs(v)} />; })}
  <R x={x} y={y} w={w} h={h} r={0} sw={1.4} c={half ? ink.line : c} />
</g>;
const Word = ({ x, y, w, h = 18, c = ink.axis, t = ink.neutral, b, children }) => <g><R x={x} y={y} w={w} h={h} r={0} c={c} sw={b ? 2.2 : 1.2} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={t}>{children}</T></g>;

/* ------------------------------------------------------------ section 1 */

export function OneRowFigure() {
  return <Figure id="ctxe-one-row">
    <Canvas max={290} height={232} label={`Two sentences: she asked the bank for a loan, and we sat on the bank. With a table, both uses of bank point to the same row, so the cosine is 1. With an encoder, each sentence goes through the model and bank gets two different vectors, with cosine ${fixed(bankPair.last, 2)}.`}>
      {E => { const m = E / 2, a = m - 62, b = m + 62;
        return <g>
          <T x={a} y={11} c={ink.first}>…bank for a loan</T><T x={b} y={25} c={ink.second}>We sat on the bank…</T>
          <T x={m} y={49} c={ink.text} b>a table</T>
          <L c={ink.first} p={[[a, 16], [a, 62], [m - 34, 76]]} /><L c={ink.second} p={[[b, 30], [b, 62], [m + 34, 76]]} />
          <Strip x={m - 32} y={72} w={64} c={ink.neutral} seed={1.3} />
          <T x={m} y={98} c={ink.muted}>row “bank”: cosine 1</T>
          <L plain c={ink.axis} dash="3 4" p={[[4, 112], [E - 4, 112]]} />
          <T x={m} y={128} c={ink.text} b>an encoder</T>
          <R x={m - 108} y={138} w={216} h={24} c={ink.both} /><T x={m} y={153.6} c={ink.both}>reads the whole sentence</T>
          <L c={ink.first} p={[[a, 163], [a, 180]]} /><L c={ink.second} p={[[b, 163], [b, 180]]} />
          <Strip x={a - 32} y={183} w={64} c={ink.first} seed={0.7} /><Strip x={b - 32} y={183} w={64} c={ink.second} seed={2.1} />
          <T x={m} y={214} c={ink.muted}>{`two vectors: cosine ${fixed(bankPair.last, 2)}`}</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const LINE = ['sat', 'on', 'the', 'bank', 'and', 'fished'];
const spots = (words, E, gap = 6) => { const wide = words.map(w => w.length * 6.2 + 8), all = wide.reduce((s, w) => s + w, 0) + gap * (words.length - 1); let x = (E - all) / 2; return wide.map(w => { const at = [x, w]; x += w + gap; return at; }); };

export function TwoReadersFigure() {
  return <Figure id="ctxe-two-readers">
    <Canvas max={300} height={166} label="The words sat on the bank and fished. The forward reader passes its state from left to right; when it reaches bank it has read sat, on, the, bank. The backward reader runs from right to left; when it reaches bank it has read fished, and, bank. Its vector for bank is the two states side by side.">
      {E => { const at = spots(LINE, E), mid = i => at[i][0] + at[i][1] / 2;
        const row = (y, c, from, to, back) => <g>
          {LINE.map((w, i) => { const on = back ? i >= 3 : i <= 3; return <C key={w} x={mid(i)} y={y} r={5.5} c={on ? c : ink.axis} fill={on ? c : ink.fill} />; })}
          {LINE.slice(1).map((w, i) => { const [p, q] = back ? [i + 1, i] : [i, i + 1], on = back ? q >= 3 : q <= 3, d = back ? -1 : 1; return <L key={w} c={on ? c : ink.axis} p={[[mid(p) + 7 * d, y], [mid(q) - 7.5 * d, y]]} />; })}
        </g>;
        return <g>
          <T x={E / 2} y={11} c={ink.left}>forward reader →</T>{row(27, ink.left)}
          {LINE.map((w, i) => <Word key={w} x={at[i][0]} y={44} w={at[i][1]} c={i === 3 ? ink.text : ink.axis} b={i === 3} t={i === 3 ? ink.text : ink.neutral}>{w}</Word>)}
          {row(79, ink.right, 0, 0, true)}<T x={E / 2} y={102} c={ink.right}>← backward reader</T>
          <T x={E / 2} y={126} c={ink.muted}>vector of “bank” in this layer</T>
          <Strip x={E / 2 - 64} y={133} w={128} h={14} half={[ink.left, ink.right]} seed={1.1} n={12} />
          <T x={E / 2 - 32} y={161} c={ink.left}>sat on the</T><T x={E / 2 + 32} y={161} c={ink.right}>and fished</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function MixFigure() {
  const { share, layers, mix } = mixExample, names = ['layer 0', 'layer 1', 'layer 2'];
  return <Figure id="ctxe-mix">
    <Canvas max={270} height={128} label={`Three layers of the reader with two numbers each: ${layers.map((l, i) => `${names[i]} ${l.join(', ')}, share ${fixed(share[i], 3)}`).join('; ')}. Weighted by the shares they add up to ${mix.map(v => fixed(v, 3)).join(', ')}.`}>
      {E => { const x = (E - 236) / 2;
        const cell = (px, py, v, w, digits) => <g><R x={px} y={py} w={w} h={20} r={0} c={ink.axis} fill={signed(v, 3)} /><T x={px + w / 2} y={py + 13.6} c={ink.text}>{digits === undefined ? num(v) : fixed(v, digits)}</T></g>;
        return <g>
          <T x={x + 76} y={11} c={ink.muted}>vector</T><T x={x + 141} y={11} c={ink.muted}>share</T><T x={x + 204} y={11} c={ink.muted}>weighted</T>
          {layers.map((l, i) => { const y = 18 + i * 26; return <g key={i}><T x={x} y={y + 13.6} a="start">{names[i]}</T>
            {cell(x + 52, y, l[0], 24)}{cell(x + 76, y, l[1], 24)}<T x={x + 141} y={y + 13.6} c={ink.first}>{`× ${fixed(share[i], 3)}`}</T>
            {cell(x + 170, y, l[0] * share[i], 34, 2)}{cell(x + 204, y, l[1] * share[i], 34, 2)}</g>; })}
          <L plain c={ink.line} p={[[x + 168, 97], [x + 240, 97]]} />
          <T x={x + 160} y={115.6} a="end" c={ink.first}>the mix</T>{cell(x + 170, 102, mix[0], 34, 2)}{cell(x + 204, 102, mix[1], 34, 2)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const NET = ['sat', 'on', 'bank', 'and', 'fished'];
/** Two layers over five words; lines that feed the top vector of "bank" are drawn in colour. */
function Net({ kind, x, w, y }) {
  const at = i => x + (i + 0.5) * w / 5, up = [y + 72, y + 40, y + 8], t = 2, c = kind === 'left' ? ink.left : ink.both;
  const reads = (from, to) => kind === 'both' || from <= to;
  return <g>
    {[0, 1].flatMap(level => NET.flatMap((_, from) => NET.map((__, to) => ((level === 1 ? to === t : reads(to, t)) && reads(from, to)
      ? <L key={`${level}${from}${to}`} plain c={c} sw={1.1} o={0.7} p={[[at(from), up[level] - 6], [at(to), up[level + 1] + 6]]} /> : null))))}
    {[0, 1, 2].map(level => NET.map((word, i) => { const top = level === 2 && i === t, on = level === 1 ? reads(i, t) : top;
      return level === 0 ? <C key={word} x={at(i)} y={up[0]} r={4.5} c={i === t ? ink.text : ink.neutral} fill={ink.fill} />
        : <C key={word} x={at(i)} y={up[level]} r={top ? 6 : 4.5} c={on ? c : ink.axis} fill={on ? c : ink.fill} />; }))}
    {NET.map((word, i) => <T key={word} x={at(i)} y={y + 91} c={i === t ? ink.text : ink.muted}>{word}</T>)}
  </g>;
}
/** Two recurrent readers of two layers each: every state gets the state beside it and the one from the layer before. */
function Readers({ x, y }) {
  const at = i => x + 20 + i * 45, t = 2, box = x + 236, mid = y + 63;
  const side = (dir, c, one, two, start, out) => { const on = i => (dir > 0 ? i <= t : i >= t), v = Math.sign(two - one);
    return <g>
      {NET.map((word, i) => <g key={word}>
        <L c={on(i) ? c : ink.axis} head={3.5} p={[[at(i), start], [at(i), one - 7 * v]]} />
        <L c={on(i) ? c : ink.axis} head={3.5} p={[[at(i), one + 5 * v], [at(i), two - 7 * v]]} />
        {[one, two].map(level => { const j = i + dir, live = on(i) && on(j); return <g key={level}>
          {j >= 0 && j < 5 && <L c={live ? c : ink.axis} head={3.5} p={[[at(i) + 6 * dir, level], [at(j) - 7 * dir, level]]} />}
          <C x={at(i)} y={level} r={4.5} c={on(i) ? c : ink.axis} fill={on(i) ? c : ink.fill} /></g>; })}
      </g>)}
      <L c={c} head={3.5} p={[[at(t), two + 6 * v], [at(t), out], [box, out], [box, mid - 12 * dir]]} />
    </g>; };
  return <g>
    {side(1, ink.left, y + 40, y + 16, y + 53, y + 3)}{side(-1, ink.right, y + 86, y + 110, y + 73, y + 123)}
    {NET.map((word, i) => <T key={word} x={at(i)} y={mid + 4} c={i === t ? ink.text : ink.muted}>{word}</T>)}
    <R x={box - 6} y={mid - 11} w={12} h={11} r={0} c={ink.left} fill={ink.left} o={0.6} /><R x={box - 6} y={mid} w={12} h={11} r={0} c={ink.right} fill={ink.right} o={0.6} />
  </g>;
}
export function MeetFigure() {
  const parts = [['left', 'GPT-2: only the words before', ink.left], ['elmo', 'ELMo: two readers, joined at the end', ink.neutral], ['both', 'BERT: both sides in every layer', ink.both]];
  return <Figure id="ctxe-meet">
    {parts.map(([kind, title, c], i) => <Canvas key={kind} max={270} height={kind === 'elmo' ? 150 : 112} label={['Two layers of GPT-2 over the words sat, on, bank, and, fished. Everything that feeds the top vector of bank comes from sat, on and bank.', 'Two layers of ELMo, with the words in the middle. Above them the forward reader: in each layer an arrow runs from every state to the next one on the right, and from the first layer up to the second. Below them the backward reader does the same from right to left. For bank, the forward states have read sat, on, bank; the backward states have read fished, and, bank. The two last states of bank meet only in a box at the right, one on top of the other.', 'Two layers of BERT. In the first layer already, every word reads all five words, and in the second layer again.'][i]}>
      {E => <g><T x={E / 2} y={11} c={c}>{title}</T>{kind === 'elmo' ? <Readers x={(E - 250) / 2} y={20} /> : <Net kind={kind} x={(E - 226) / 2} w={226} y={18} />}</g>}
    </Canvas>)}
    <Key items={[{ name: 'from the left', c: ink.left, shape: 'circle' }, { name: 'from the right', c: ink.right, shape: 'circle' }, { name: 'both together', c: ink.both, shape: 'circle' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function ReadoutFigure() {
  const pieces = ['[CLS]', 'the', 'bee', '##keeper', '.', '[PAD]'], rows = ['entry 12', '…', 'entry 1', 'entry 0', 'table'];
  return <Figure id="ctxe-readout">
    <Canvas max={300} height={186} label="The text the beekeeper, cut into the places [CLS], the, bee, ##keeper, full stop and [PAD]. Above every place stands a column of vectors: the table row at the bottom, then entry 0, then entry 1 up to entry 12. The word beekeeper covers two places. In entry 12 the two vectors are averaged into one vector for the word. The padding place is dashed: the mask hides it.">
      {E => { const left = 54, wide = pieces.map(p => p.length * 6.2 + 5), k = (E - left - 2) / wide.reduce((s, w) => s + w, 0); let x = left; const at = wide.map(w => { const a = [x, w * k]; x += w * k; return a; }), top = 38, h = 22;
        const a = at[2][0], b = at[3][0] + at[3][1];
        return <g>
          <T x={(a + b) / 2} y={11} c={ink.first}>mean = “beekeeper”</T>
          <L c={ink.first} p={[[(a + b) / 2, top - 3], [(a + b) / 2, 15]]} />
          {rows.map((name, i) => <g key={name}><T x={0} y={top + i * h + 14} a="start" c={i === 4 ? ink.neutral : i === 3 ? ink.muted : ink.both}>{name}</T>
            {at.map(([px, w], j) => { const pad = j === 5, word = j === 2 || j === 3; return name === '…' ? null : <R key={j} x={px + 2} y={top + i * h + 3} w={w - 4} h={h - 6} r={0} dash={pad ? '3 3' : undefined} c={pad ? ink.axis : i === 0 && word ? ink.first : i === 4 ? ink.neutral : i === 3 ? ink.muted : ink.both} fill={pad ? ink.ground : i === 0 && word ? ink.first : i === 4 ? ink.neutral : ink.both} o={pad ? 1 : i === 0 && word ? 0.55 : i === 3 ? 0.08 : 0.2} sw={i === 0 && word ? 2.4 : 1.2} />; })}</g>)}
          {pieces.map((p, j) => <T key={p} x={at[j][0] + at[j][1] / 2} y={top + 5 * h + 14} c={j === 2 || j === 3 ? ink.first : j === 0 || j === 5 ? ink.muted : ink.text}>{p}</T>)}
          <L plain c={ink.first} p={[[a + 3, top + 5 * h + 19], [a + 3, top + 5 * h + 23], [b - 3, top + 5 * h + 23], [b - 3, top + 5 * h + 19]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const SHAPES = ['circle', 'square', 'triangle', 'diamond'];
export function FourVectorsFigure() {
  const z = standardise(four), hues = [ink.first, ink.first, ink.second, ink.second];
  const panel = (rows, most, title, note) => <Canvas max={270} height={102} label={`${title}. ${['A', 'B', 'C', 'D'].map((n, i) => `${n}: ${rows[i].map(v => num(v)).join(', ')}`).join('; ')}. Cosine of A and B ${fixed(cosine(rows[0], rows[1]), 2)}, of A and C ${fixed(cosine(rows[0], rows[2]), 2)}.`}>
    {E => { const x0 = (E - 232) / 2, w = 58, base = most > 5 ? 74 : 50, k = (most > 5 ? 50 : 22) / most;
      return <g><T x={E / 2} y={11} c={ink.text}>{title}</T>
        {rows.map((r, i) => <g key={i}>{r.map((v, j) => <R key={j} x={x0 + i * w + 8 + j * 14} y={v >= 0 ? base - v * k : base} w={12} h={Math.abs(v) * k} r={0} sw={1} c={j ? hues[i] : ink.neutral} fill={j ? hues[i] : ink.neutral} o={j ? 0.65 : 0.3} />)}
          <L plain c={ink.axis} p={[[x0 + i * w + 4, base], [x0 + i * w + 54, base]]} /><T x={x0 + i * w + 29} y={86} c={hues[i]} b>{'ABCD'[i]}</T></g>)}
        <T x={E / 2} y={99} c={ink.muted}>{note}</T></g>; }}
  </Canvas>;
  const say = r => `A with B ${fixed(cosine(r[0], r[1]), 2)}, A with C ${fixed(cosine(r[0], r[2]), 2)}`;
  return <Figure id="ctxe-four">{panel(four, 10, 'as they are', say(four))}{panel(z, 1, 'standardised', say(z))}
    <Key items={[{ name: 'first number', c: ink.neutral, shape: 'square', hollow: true }, { name: 'the two small numbers (amber or blue)', c: ink.first, shape: 'square' }]} /></Figure>;
}

/** Lines over entries 0 to 12. series: { name, c, dash, values, shape } */
function EntryChart({ label, series, lo, hi, ticks, title, height = 170, format = v => num(v), names }) {
  return <Canvas max={330} height={height} label={label}>
    {E => { const n = series[0].values.length, L0 = 34, px = i => L0 + 8 + i * (E - L0 - 18) / (n - 1), py = v => 20 + (hi - v) / (hi - lo) * (height - 58), low = height - 38;
      const step = 3;
      return <g><T x={0} y={11} a="start" c={ink.muted}>{title}</T>
        {ticks.map(v => <g key={v}><L plain c="#24211e" sw={1} p={[[L0, py(v)], [E - 2, py(v)]]} /><T x={L0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{format(v)}</T></g>)}
        {series.map(s => <g key={s.name}><L plain c={s.c} sw={2.2} dash={s.dash} p={s.values.map((v, i) => [px(i), py(v)])} />{s.shape && s.values.map((v, i) => <Mark key={i} x={px(i)} y={py(v)} c={s.c} size={2.6} shape={s.shape} />)}</g>)}
        {series[0].values.map((_, i) => ((names ? i === 0 || (i - 1) % step === 0 : i % step === 0) ? <g key={i}><L plain c={ink.axis} p={[[px(i), low + 3], [px(i), low + 7]]} /><T x={names && i === 0 ? px(i) - 6 : px(i) + (names && i === 1 ? 6 : 0)} y={low + 18} c={ink.muted}>{names ? names[i] : i}</T></g> : null))}
        <T x={(E + L0) / 2} y={low + 33} c={ink.muted}>entry</T></g>; }}
  </Canvas>;
}

export function CrowdFigure() {
  const { bert, gpt } = crowdRows, line = (rows, key) => rows.map(r => r[key]);
  const flat = line(bert, 'standardised').map((v, i) => (v + gpt[i].standardised) / 2);
  const series = [{ name: 'BERT', c: ink.both, shape: 'circle', values: line(bert, 'raw') }, { name: 'GPT-2', c: ink.left, shape: 'square', values: line(gpt, 'raw') }, { name: 'both, standardised', c: ink.first, dash: '4 3', values: flat }];
  return <Figure id="ctxe-crowd">
    <EntryChart title="mean cosine of random places" lo={-0.05} hi={1} ticks={[0, 0.25, 0.5, 0.75, 1]} series={series} label={`Mean cosine of randomly paired places, by entry. ${series.map(s => `${s.name}: ${s.values.map((v, i) => `entry ${i} ${num(v, 2)}`).join(', ')}`).join('. ')}.`} />
    <Key items={series.map(s => (s.dash ? { name: s.name, line: true, dash: s.dash, c: s.c } : { name: s.name, c: s.c, shape: s.shape }))} />
  </Figure>;
}

export function SenseCurveFigure() {
  const { plain, crossed, rule, entry } = senseCurve, share = (v, n) => v.map(x => 100 * x / n);
  const series = [{ name: 'BERT, 80 plain sentences', c: ink.first, shape: 'circle', values: share(plain, 80) }, { name: 'BERT, 48 crossed sentences', c: ink.second, shape: 'square', values: share(crossed, 48) }, { name: 'nearby-word rule, crossed', c: ink.control, dash: '4 3', values: plain.map(() => 100 * rule / 48) }, { name: 'guessing', c: ink.neutral, dash: '1 4', values: plain.map(() => 50) }];
  return <Figure id="ctxe-sense-curve">
    <EntryChart title="% placed with the right sense" lo={40} hi={100} ticks={[40, 60, 80, 100]} series={series} label={`Share of sentences placed with the right sense, by entry of BERT. Plain, out of 80: ${plain.join(', ')}. Crossed, out of 48: ${crossed.join(', ')}. The rule gets ${rule} of 48. Entry ${entry} was chosen on the plain sentences.`} />
    <Key items={series.map(s => (s.dash ? { name: s.name, line: true, dash: s.dash, c: s.c } : { name: s.name, c: s.c, shape: s.shape }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function ProbeFigure() {
  const words = [['the', 'DET', 'VERB'], ['dog', 'NOUN', 'DET'], ['saw', 'VERB', 'VERB'], ['the', 'DET', 'VERB'], ['cat', 'NOUN', 'ADP']];
  return <Figure id="ctxe-probe">
    <Canvas max={290} height={150} label="Five words, the dog saw the cat, each with its frozen vector. The probe is a small classifier trained on the vectors. In the real task the labels are determiner, noun, verb, determiner, noun. In the control task each word has one label drawn at random and kept: the is always verb, dog is determiner, saw is verb, cat is adposition.">
      {E => { const w = E / 5, at = i => (i + 0.5) * w;
        return <g>
          {words.map(([word], i) => <g key={i}><T x={at(i)} y={11} c={ink.text}>{word}</T><Strip x={at(i) - 18} y={17} w={36} c={ink.both} seed={0.6 + i * 0.37} n={6} /><L c={ink.line} p={[[at(i), 31], [at(i), 43]]} /></g>)}
          <R x={6} y={46} w={E - 12} h={22} c={ink.text} /><T x={E / 2} y={60.6} c={ink.text}>probe: a small classifier</T>
          <T x={E / 2} y={86} c={ink.first}>real task: part of speech</T>
          {words.map(([, tag], i) => <T key={i} x={at(i)} y={101} c={ink.first} b>{tag}</T>)}
          <T x={E / 2} y={124} c={ink.control}>control: one random tag per word</T>
          {words.map(([, , tag], i) => <T key={i} x={at(i)} y={139} c={ink.control} b>{tag}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function ProbeCurveFigure() {
  const { rows, usual } = probeRows, get = key => rows.map(r => r[key]), names = ['table', ...Array.from({ length: 13 }, (_, i) => i)];
  const series = [{ name: 'real task', c: ink.first, shape: 'circle', values: get('seen') }, { name: 'control task', c: ink.control, shape: 'triangle', values: get('control') }, { name: 'untrained network, real task', c: ink.second, shape: 'square', values: get('blank_seen') }, { name: 'most frequent tag of the word', c: ink.neutral, dash: '4 3', values: rows.map(() => usual) }];
  const all = series.flatMap(s => s.values), lo = Math.floor(Math.min(...all) / 20) * 20, ticks = []; for (let v = lo; v <= 100; v += 20) ticks.push(v);
  return <Figure id="ctxe-probe-curve">
    <EntryChart title="% of seen words right" lo={lo} hi={100} ticks={ticks} series={series} names={names} label={`Linear probe on development words that occur in training, by entry, starting with the input table. ${series.map(s => `${s.name}: ${s.values.map(v => num(v, 1)).join(', ')}`).join('. ')}.`} />
    <Key items={series.map(s => (s.dash ? { name: s.name, line: true, dash: s.dash, c: s.c } : { name: s.name, c: s.c, shape: s.shape }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

/** One encoder outline drawn five times; only the changed part is coloured. */
export function VariantsFigure() {
  const kinds = [['RoBERTa', 'the training is longer'], ['ALBERT', 'thin table, one shared block'], ['ELECTRA', 'a question at every place'], ['DeBERTa', 'position has its own vector'], ['ModernBERT', 'local blocks, long texts']];
  return <Figure id="ctxe-variants">
    <Canvas max={290} height={5 * 58} label="The same encoder outline, text, table, a stack of blocks and a question, drawn five times with one part marked. RoBERTa: the text is longer and larger, more training. ALBERT: the table is split in two thin parts and all blocks are one shared block. ELECTRA: the question is asked at every place. DeBERTa: a second input, position, enters every block. ModernBERT: most blocks look only at nearby places, and the text is long.">
      {E => { const x0 = (E - 236) / 2, on = ink.first, off = ink.axis;
        return <g>{kinds.map(([name, what], i) => { const y = i * 58, m = y + 36, text = i === 0 || i === 4, block = j => x0 + 98 + j * 13;
          return <g key={name}><T x={x0} y={y + 11} a="start" c={ink.text} b>{name}</T><T x={x0 + 236} y={y + 11} a="end" c={on}>{what}</T>
            {Array.from({ length: text ? 4 : 2 }, (_, j) => <L key={j} plain c={i === 0 ? on : i === 4 ? on : off} sw={2} p={[[x0 + 2, m - (text ? 9 : 3) + j * 6], [x0 + 38, m - (text ? 9 : 3) + j * 6]]} />)}
            <L c={ink.line} p={[[x0 + 42, m], [x0 + 54, m]]} />
            {i === 1 ? <g><R x={x0 + 58} y={m - 12} w={6} h={24} r={0} c={on} fill={on} o={0.4} /><R x={x0 + 68} y={m - 4} w={14} h={8} r={0} c={on} fill={on} o={0.4} /></g> : <R x={x0 + 58} y={m - 12} w={24} h={24} r={0} c={off} />}
            <L c={ink.line} p={[[x0 + 84, m], [x0 + 95, m]]} />
            {[0, 1, 2, 3, 4, 5].map(j => { const local = i === 4 && j % 3 !== 0; return <R key={j} x={block(j)} y={m - (local ? 7 : 12)} w={10} h={local ? 14 : 24} r={0} c={i === 1 || local ? on : off} dash={i === 1 && j ? '2 2' : undefined} fill={local || (i === 1 && !j) ? on : ink.ground} o={0.4} />; })}
            {i === 3 && <g><L plain c={on} p={[[x0 + 60, m + 18], [block(5) + 5, m + 18]]} />{[0, 1, 2, 3, 4, 5].map(j => <L key={j} c={on} head={3.5} p={[[block(j) + 5, m + 18], [block(j) + 5, m + 12]]} />)}</g>}
            <L c={ink.line} p={[[x0 + 178, m], [x0 + 190, m]]} />
            {[0, 1, 2, 3, 4, 5].map(j => <C key={j} x={x0 + 197 + j * 7} y={m} r={2.4} c={i === 2 || j === 2 ? (i === 2 ? on : ink.neutral) : off} fill={i === 2 ? on : j === 2 ? ink.neutral : ink.ground} />)}
          </g>; })}</g>; }}
    </Canvas>
    <p className="ctxe-caption-note">Each row runs from the text through the table and the blocks to the training question. A filled dot is a place where the model is asked something. Amber marks what differs from BERT.</p>
  </Figure>;
}

export function LocalFigure() {
  const n = 12, near = (i, j) => Math.abs(i - j) <= 1;
  return <Figure id="ctxe-local">
    <Canvas max={290} height={206} label="Two grids of 12 by 12 places. In a local block each place reads itself and one place on each side: 34 of 144 cells are filled. In a global block all 144 are filled. Below, a batch of three texts of 12, 4 and 7 places: padded to equal length it fills 36 places, 23 of them real; packed end to end it fills 23.">
      {E => { const k = Math.min(9, (E - 24) / 2 / n), side = k * n, x1 = E / 2 - 9 - side, x2 = E / 2 + 9, top = 18, low = top + side + 26, u = 8.4, xb = (E - 23 * u) / 2, texts = [12, 4, 7], hues = [ink.first, ink.second, ink.both];
        const grid = (x, fill) => Array.from({ length: n * n }, (_, q) => { const i = Math.floor(q / n), j = q % n; return <R key={q} x={x + j * k} y={top + i * k} w={k} h={k} r={0} sw={0.6} c="#3a362f" fill={fill(i, j) ? ink.both : ink.ground} o={fill(i, j) ? 0.75 : 1} />; });
        return <g><T x={x1 + side / 2} y={11}>local block</T><T x={x2 + side / 2} y={11}>global block</T>{grid(x1, near)}{grid(x2, () => true)}
          <T x={E / 2} y={low - 6}>padded, then packed</T>
          {texts.map((len, i) => Array.from({ length: 12 }, (_, j) => <R key={`${i}${j}`} x={xb + j * u} y={low + i * 11} w={u - 1} h={9} r={0} sw={1} c={j < len ? hues[i] : ink.axis} dash={j < len ? undefined : '2 2'} fill={j < len ? hues[i] : ink.ground} o={j < len ? 0.6 : 1} />))}
          {texts.flatMap((len, i) => Array.from({ length: len }, (_, j) => <R key={`p${i}${j}`} x={xb + (texts.slice(0, i).reduce((s, v) => s + v, 0) + j) * u} y={low + 41} w={u - 1} h={9} r={0} sw={1} c={hues[i]} fill={hues[i]} o={0.6} />))}
        </g>; }}
    </Canvas>
  </Figure>;
}
