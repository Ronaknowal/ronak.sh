import { C, Canvas, Figure, Key, L, R, T, Table, hues, ink, num, signed } from './TpShared.jsx';
import { RULERS, jaccard, longestMatch, shingles, units, words } from '../../../data/text-preprocessing-models.js';
import { ablation, mismatch, splitEffect, taggedLine } from '../../../data/text-preprocessing-results.js';

/* Static drawings of the text preprocessing lesson. */

const visible = text => (text === ' ' ? '␣' : text);

/** A text as nested boxes: graphemes hold code points, code points hold bytes. */
export function Units({ text, keptPoints = Infinity, looseBytes = 0, damage = 'none' }) {
  return <div className="tp-units">{units(text).map(({ grapheme, index, points }) => {
    const first = points[0].at, last = points[points.length - 1].at;
    const broken = damage === 'grapheme' && first < keptPoints && last >= keptPoints;
    const loose = damage === 'bytes' && points.some(point => point.at === keptPoints);
    const gone = first >= keptPoints && !loose;
    return <div key={index} className={`tp-grapheme${broken || loose ? ' is-broken' : ''}${gone ? ' is-gone' : ''}`} style={{ '--hue': hues[index % hues.length] }}>
      <span className="tp-glyph">{visible(grapheme)}</span>
      <div className="tp-points">{points.map(point => <div key={point.at} className={`tp-point${!gone && point.at >= keptPoints && !(loose && point.at === keptPoints) ? ' is-gone' : ''}`}>
        <span>{point.name}</span>
        <div className="tp-bytes">{point.bytes.map((byte, i) => { const cutOff = loose && point.at === keptPoints;
          return <span key={byte.at} className={`tp-byte${cutOff && i < looseBytes ? ' is-loose' : ''}${cutOff && i >= looseBytes ? ' is-gone' : ''}`}>{byte.hex}</span>; })}</div>
      </div>)}</div>
    </div>;
  })}</div>;
}

export function UnitsFigure() {
  return <Figure id="tp-units"><Units text="Zoë 👩🏽‍🍳" /></Figure>;
}

/* ------------------------------------------------------------ section 2: two typings meet */

export function NormalFormsFigure() {
  const height = 158;
  return <Figure id="tp-forms">
    <Canvas max={300} height={height} label="Two ways to type the letter e with two dots. The first is one code point, U+00EB. The second is two: the letter e, U+0065, and the combining dots, U+0308. Taking both apart gives the same two code points, which is the form NFD. Putting each together again gives the single code point U+00EB, which is the form NFC.">
      {E => { const w = 25, h = 22, mid = E / 2 - w, right = E - w - 8, y1 = 38, y2 = 100;
        const cell = (x, y, text, c) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 15} c={ink.text}>{text}</T></g>;
        const row = (y, start) => <g>
          {start}
          <L c={ink.neutral} p={[[62, y + h / 2], [mid - 6, y + h / 2]]} />
          {cell(mid, y, 'e', ink.model)}{cell(mid + w, y, '◌̈', ink.other)}
          <L c={ink.neutral} p={[[mid + 2 * w + 5, y + h / 2], [right - 6, y + h / 2]]} />
          {cell(right, y, 'ë', ink.value)}
        </g>;
        return <g>
          <T x={33} y={14}>typed</T><T x={mid + w} y={14}>NFD</T><T x={right + w / 2} y={14}>NFC</T>
          {row(y1, cell(20, y1, 'ë', ink.value))}
          {row(y2, <g>{cell(8, y2, 'e', ink.model)}{cell(8 + w, y2, '◌̈', ink.other)}</g>)}
          <L plain dash="4 3" c={ink.muted} p={[[mid + w, y1 + h + 5], [mid + w, y2 - 5]]} /><T x={mid + w + 7} y={(y1 + h + y2) / 2 + 3.5} a="start" c={ink.neutral}>same</T>
          <T x={33} y={y1 + h + 13} c={ink.muted}>U+00EB</T><T x={33} y={y2 + h + 14} c={ink.muted}>0065 0308</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: what each form does */

const SAMPLES = [
  ['ë, two code points', 'e\u0308', 'nothing: another spelling of the same letter'],
  ['ﬁle, with a joined fi', 'ﬁle', 'the joined shape'],
  ['10²', '10²', 'the exponent: the number is now one hundred and two'],
  ['①', '①', 'the circle'],
  ['pаypal, with a Cyrillic а', 'p\u0430ypal', 'nothing: the odd letter is still there'],
];
export function FormsTable() {
  const say = (text, form) => { const out = text.normalize(form); return out === text ? <>{out} <span style={{ color: ink.muted }}>same</span></> : <strong style={{ color: '#f3d48f' }}>{out}</strong>; };
  return <Figure id="tp-form-table"><Table caption="Two normal forms applied to five strings. A highlighted cell differs from what was typed."
    headings={['Typed', 'NFC', 'NFKC', 'What NFKC erased']}
    rows={SAMPLES.map(([name, text, lost]) => [name, say(text, 'NFC'), say(text, 'NFKC'), lost])} /></Figure>;
}

/* ------------------------------------------------------------ section 4: a key and its source */

export function KeyMapFigure() {
  const source = [...'Straße'], key = [...'strasse'], from = [0, 1, 2, 3, 4, 4, 5];
  return <Figure id="tp-key-map">
    <Canvas max={270} height={116} label="The source word Straße has six letters. Its comparison key, strasse, has seven. A line joins every key letter to the source letter it came from; the letters s and s at places four and five both come from the single letter ß at place four of the source.">
      {E => { const w = Math.min(27, (E - 16) / 7), sx = (E - 6 * w) / 2, kx = (E - 7 * w) / 2;
        return <g>
          <T x={kx} y={10} a="start">source, stored</T><T x={kx} y={112} a="start">key, compared</T>
          {key.map((_, i) => { const hot = from[i] === 4; return <L key={i} plain sw={hot ? 2.4 : 1.3} c={hot ? ink.value : ink.line} p={[[sx + (from[i] + 0.5) * w, 39], [kx + (i + 0.5) * w, 75]]} />; })}
          {source.map((letter, i) => <g key={i}><R x={sx + i * w} y={17} w={w} h={22} r={0} c={i === 4 ? ink.value : ink.line} sw={i === 4 ? 2.4 : 1.2} fill={ink.fill} /><T x={sx + (i + 0.5) * w} y={32} c={ink.text}>{letter}</T></g>)}
          {key.map((letter, i) => <g key={i}><R x={kx + i * w} y={75} w={w} h={22} r={0} c={from[i] === 4 ? ink.value : ink.line} sw={from[i] === 4 ? 2.4 : 1.2} fill={ink.fill} /><T x={kx + (i + 0.5) * w} y={90} c={ink.text}>{letter}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: three ways to cut */

export function Ruler({ name, pieces, bad = () => false }) {
  return <div className="tp-ruler"><span>{name}</span><div className="tp-chips">{pieces.map((piece, i) => <span key={i} className={`tp-chip${bad(piece, i) ? ' is-bad' : ''}`}>{piece}</span>)}</div></div>;
}
const CUT_LINE = 'Dr. Li didn’t pay £8.30 at https://cafe.example, did she?';
export function CutsFigure() {
  const glued = ['Dr.', '£8.30', 'https://cafe.example,', 'she?'], broken = ['didn', 't', '8', '30', 'https', 'cafe', 'example'];
  return <Figure id="tp-cuts">
    <p className="tp-line">{CUT_LINE}</p>
    <Ruler name="at white space" pieces={RULERS.whitespace(CUT_LINE)} bad={piece => glued.includes(piece)} />
    <Ruler name="runs of letters and digits" pieces={RULERS.runs(CUT_LINE)} bad={piece => broken.includes(piece)} />
    <Ruler name="the lesson’s rule" pieces={RULERS.final(CUT_LINE)} />
    <p className="tp-note">Each box is one piece. A dashed box has a mark stuck to a word, or is a fragment of something that belongs together.</p>
  </Figure>;
}

const GLOSS = { 研究: 'research', 研究生: 'graduate student', 生命: 'life', 命: 'fate', 起源: 'origin' };
export function NoSpacesFigure() {
  const text = '研究生命起源', chips = (pieces, bad = []) => pieces.map(piece => <span key={piece} className={`tp-chip${bad.includes(piece) ? ' is-bad' : ''}`}>{piece}<small>{GLOSS[piece] ?? 'one uncut piece'}</small></span>);
  const row = (name, pieces, bad) => <div className="tp-ruler"><span>{name}</span><div className="tp-chips">{chips(pieces, bad)}</div></div>;
  return <Figure id="tp-no-spaces">
    {row('at white space', RULERS.whitespace(text), [text])}
    {row('longest listed word first', longestMatch(text, Object.keys(GLOSS)), ['研究生', '命'])}
    {row('what a reader sees', ['研究', '生命', '起源'])}
  </Figure>;
}

/* ------------------------------------------------------------ section 6: periods with two jobs */

export function PeriodsFigure() {
  const parts = [['Dr', 'part'], [' Li paid 8', 'part'], ['30 at Acme Inc', 'both'], [' The shop shuts at 6', 'end'], [' Come early', 'end']];
  const colour = { part: ink.other, end: ink.model, both: ink.value };
  return <Figure id="tp-periods">
    <p className="tp-line">{parts.map(([text, kind], i) => <span key={i}>{text}<span className={`tp-stop${kind === 'both' ? ' is-both' : ''}`} style={{ '--mark': colour[kind] }}>.</span></span>)}</p>
    <Key items={[{ name: 'part of the word or number (2)', shape: 'square', c: ink.other, hollow: true }, { name: 'ends the sentence (2)', shape: 'square', c: ink.model, hollow: true }, { name: 'does both jobs (1)', shape: 'square', c: ink.value }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: gains with intervals */

/** Points with 95% intervals around a zero line. rows: [name, value, low, high, colour] */
export function Intervals({ id, title, groups, reach, ticks, unit = 'points', label }) {
  const rowH = 27, headH = 24;
  const height = groups.reduce((sum, group) => sum + headH + group.rows.length * rowH, 0) + 34;
  return <Canvas max={420} height={height} label={label}>
    {E => { const left = 12, right = E - 12, X = v => left + (v - reach[0]) / (reach[1] - reach[0]) * (right - left); let y = 0;
      const drawn = groups.map(group => { const top = y; y += headH + group.rows.length * rowH;
        return <g key={group.name}>
          <T x={0} y={top + 14} a="start" c={ink.text} b halo={5}>{group.name}</T>
          {group.rows.map(([name, value, low, high, c], i) => { const at = top + headH + i * rowH + 18, sure = low > 0 || high < 0;
            return <g key={name}>{ticks.map(v => <L key={v} plain c={v === 0 ? ink.neutral : '#3a3631'} sw={v === 0 ? 1.6 : 1} p={[[X(v), at - 5], [X(v), at + 5]]} />)}<T x={left} y={at - 8} a="start" c={ink.neutral} halo={5}>{name}</T><T x={right} y={at - 8} a="end" c={sure ? ink.text : ink.muted}>{signed(value)}</T>
              <L plain c={c} sw={3} p={[[X(low), at], [X(high), at]]} /><C x={X(value)} y={at} r={3.6} c={c} fill={sure ? c : ink.ground} sw={2} /></g>; })}
        </g>; });
      return <g>
        {drawn}
        {ticks.map(v => <T key={v} x={X(v)} y={height - 18} c={ink.muted}>{num(v)}</T>)}
        <T x={E / 2} y={height - 5} c={ink.muted}>{title ?? `difference, ${unit}`}</T>
      </g>; }}
  </Canvas>;
}

const NAMES = { 'whitespace': 'cut at white space only', 'words, case kept': 'case kept', 'repair': 'repair', 'repair, no numbers': 'repair, no numbers', 'repair, no stop words': 'repair, no stop words', 'repair, endings cut': 'repair, endings cut', 'all steps': 'all steps together' };
export function AblationFigure() {
  const groups = ablation.sizes.map(({ n, base, rows }) => ({ name: `${n.toLocaleString('en')} rows, lower case ${base.toFixed(2)}%`,
    rows: rows.filter(row => NAMES[row.recipe]).map(row => [NAMES[row.recipe], row.gain, row.low, row.high, ink.model]) }));
  const values = groups.flatMap(group => group.rows.flatMap(row => [row[2], row[3]]));
  const lo = Math.floor(Math.min(...values)), hi = Math.ceil(Math.max(...values));
  return <Figure id="tp-ablation">
    <Intervals id="tp-ablation" groups={groups} reach={[lo - 0.1, hi + 0.1]} ticks={Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)}
      label={`Change in accuracy compared with lower-case words, for seven recipes at the small training size and three at the large one. ${groups.map(group => `${group.name}: ${group.rows.map(row => `${row[0]} ${signed(row[1])} (${signed(row[2])} to ${signed(row[3])})`).join('; ')}`).join('. ')}.`} />
    <Key items={[{ name: 'interval excludes zero', shape: 'circle', c: ink.model }, { name: 'no difference found', shape: 'circle', c: ink.model, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8: shared triples */

export const RETOLD = ['The harbour bridge will close on Friday night so that crews can replace two worn cables.', 'Crews will close the harbour bridge on Friday night to replace two worn cables.'];
export function ShinglesFigure() {
  const [a, b] = RETOLD, shared = shingles(a).filter(item => shingles(b).includes(item)), result = jaccard(a, b);
  const line = text => { const list = words(text), key = list.map(word => word.toLowerCase());
    const hue = key.map(() => null);
    shared.forEach((item, n) => { const at = key.findIndex((_, i) => key.slice(i, i + 3).join(' ') === item); [0, 1, 2].forEach(i => { hue[at + i] = hue[at + i] ?? hues[n]; }); });
    return <p className="tp-line">{list.map((word, i) => <span key={i}>{hue[i] ? <mark style={{ '--hue': ink.model }}>{word}</mark> : word} </span>)}</p>; };
  return <Figure id="tp-shingles">
    {line(a)}{line(b)}
    <p className="tp-note">Underlined words belong to a shared run of three. The {result.shared} shared shingles are {shared.map(item => `“${item}”`).join(', ')}. Together the two texts have {result.all} different shingles.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: a split through groups */

const GROUPS = [['a', 3], ['b', 1], ['c', 2], ['d', 1], ['e', 1], ['f', 2]];
const RANDOM = { a: [0, 0, 1], b: [0], c: [0, 1], d: [1], e: [0], f: [0, 0] };
const GROUPED = { a: [0, 0, 0], b: [0], c: [1, 1], d: [1], e: [0], f: [0, 0] };
export function SplitFigure() {
  const panel = (E, top, title, side) => {
    const step = (E - 20) / 10; let i = 0;
    return <g>
      <T x={0} y={top + 12} a="start" c={ink.text}>{title}</T>
      <R x={2} y={top + 22} w={E - 4} h={34} c={ink.axis} /><R x={2} y={top + 74} w={E - 4} h={34} c={ink.axis} />
      <T x={7} y={top + 34} a="start" c={ink.muted}>training</T><T x={7} y={top + 86} a="start" c={ink.muted}>test</T>
      {GROUPS.map(([name, size], g) => { const spots = Array.from({ length: size }, (_, k) => [14 + (i++ + 0.5) * step, top + (side[name][k] ? 98 : 47)]);
        return <g key={name}>{spots.slice(1).map((spot, k) => { const crossed = spot[1] !== spots[k][1];
          return <L key={k} plain c={crossed ? ink.bad : hues[g]} sw={crossed ? 2.6 : 2} dash={crossed ? '4 3' : undefined} p={[spots[k], spot]} />; })}
        {spots.map((spot, k) => <C key={k} x={spot[0]} y={spot[1]} r={6} c={hues[g]} fill={hues[g]} />)}</g>; })}
    </g>;
  };
  return <Figure id="tp-split">
    <Canvas max={330} height={244} label="Ten rows in six groups of near-copies, split twice. In the random split, a group of three and a group of two each have rows in both the training and the test part. In the group split every group stays whole on one side.">
      {E => <g>{panel(E, 0, 'rows dealt one by one', RANDOM)}{panel(E, 130, 'whole groups dealt', GROUPED)}</g>}
    </Canvas>
    <Key items={[{ name: 'one row; joined rows are near-copies', shape: 'circle', c: ink.model }, { name: 'near-copies on both sides', line: true, dash: '4 3', c: ink.bad }]} />
  </Figure>;
}

export function SplitEffectFigure() {
  const group = (kind, model) => { const item = splitEffect.find(entry => entry.kind === kind && entry.model === model);
    return { name: item.name, rows: [['matched test rows', ...item.matched, ink.value], ['unmatched test rows', ...item.unmatched, ink.model], ['all test rows', ...item.all, ink.other]] }; };
  const groups = [group('natural', 'LR'), group('natural', 'NN'), group('stress', 'LR'), group('stress', 'NN')];
  const values = groups.flatMap(g => g.rows.flatMap(row => [row[2], row[3]])), lo = Math.min(-1, Math.floor(Math.min(...values))), hi = Math.ceil(Math.max(...values)), step = hi - lo > 10 ? 4 : 2;
  const ticks = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  return <Figure id="tp-split-effect">
    <Intervals id="tp-split-effect" title="gain from near-copies, points" groups={groups} reach={[lo - 0.2, hi + 0.2]} ticks={ticks}
      label={`Accuracy gained when near-copies of test rows are in the training set. ${groups.map(g => `${g.name}: ${g.rows.map(row => `${row[0]} ${signed(row[1])} (${signed(row[2])} to ${signed(row[3])})`).join('; ')}`).join('. ')}.`} />
    <Key items={[{ name: 'interval excludes zero', shape: 'circle', c: ink.neutral }, { name: 'no difference found', shape: 'circle', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10: train by serve */

export function MismatchFigure() {
  const { recipes, short, loss } = mismatch, worst = Math.max(...loss.flat().map(value => Math.abs(value)));
  return <Figure id="tp-mismatch">
    <Canvas max={360} height={196} label={`Accuracy lost when the serving recipe differs from the training recipe. ${recipes.map((name, i) => `Trained with ${name}: ${recipes.map((other, j) => `served with ${other} ${i === j ? 'matched' : signed(loss[i][j])}`).join(', ')}`).join('. ')}.`}>
      {E => { const left = 50, w = (E - left - 2) / 4, h = 32, top = 34;
        return <g>
          <T x={left + 2 * w} y={11} c={ink.neutral}>recipe when serving</T>
          {short.map((name, j) => <T key={name} x={left + (j + 0.5) * w} y={27} c={ink.text}>{name}</T>)}
          {short.map((name, i) => <g key={name}><T x={left - 5} y={top + i * h + 20} a="end" c={ink.text}>{name}</T>
            {short.map((_, j) => { const value = loss[i][j], same = i === j;
              return <g key={j}><R x={left + j * w} y={top + i * h} w={w} h={h} r={0} c={same ? ink.neutral : '#3a3631'} sw={same ? 2 : 1} fill={same ? ink.ground : '#c2553f'} o={same ? 1 : 0.08 + 0.72 * Math.min(1, Math.max(0, -value) / worst)} />
                <T x={left + (j + 0.5) * w} y={top + i * h + 20} c={ink.text}>{same ? '0' : signed(value)}</T></g>; })}</g>)}
          <T x={left - 5} y={top + 4 * h + 16} a="end" c={ink.muted}>trained</T>
          <T x={E - 2} y={top + 4 * h + 16} a="end" c={ink.muted}>brighter red: more lost</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const KIND = { PER: ['person', ink.other], ORG: ['organisation', ink.value], LOC: ['place', ink.model], MISC: ['other name', ink.neutral] };
const CASED = { 'as typed': text => text, 'lower case': text => text.toLowerCase(), 'UPPER CASE': text => text.toUpperCase() };
export function EntityFigure() {
  const { line, forms } = taggedLine;
  return <Figure id="tp-entities">
    {forms.map(([name, spans]) => { const text = CASED[name](line), parts = []; let at = 0;
      spans.forEach(([start, end, kind]) => { parts.push(text.slice(at, start), <mark key={start} style={{ '--hue': KIND[kind][1] }}>{text.slice(start, end)}</mark>); at = end; });
      parts.push(text.slice(at));
      const kinds = Object.keys(KIND).map(kind => [KIND[kind], spans.filter(span => span[2] === kind).map(([start, end]) => text.slice(start, end))]).filter(([, found]) => found.length);
      return <div key={name} className="tp-tagged"><span className="tp-note">{name}</span><p className="tp-line">{parts}</p>
        <ul className="tp-kinds">{kinds.map(([[label, hue], found]) => <li key={label}><span style={{ color: hue }}>{label}:</span> {found.join(', ')}</li>)}</ul></div>; })}
  </Figure>;
}
