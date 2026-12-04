import { useId } from 'react';
import './string-matching-labs.css';

/* Static drawings for String Matching, Prefix Functions & Rolling Hashes.
   Vocabulary (Algorithms section): a symbol cell is a charcoal box with a sand outline, its index above
   and its symbol in bold. Retained equality evidence (symbols already known to match) has a light neutral
   fill. The active step (the cell being read or retried) has an amber outline; a newly copied or moved
   value is a dashed amber arrow. Prefix copies are bracketed in sand and the second role (the suffix copy,
   the reversed text, the prefix a Z box mirrors) in blue. Two occurrences of one pattern are blue and
   rose; one combined character keeps violet across every encoding row. No green.
   Every drawing is at most 340 viewBox units wide and every label is 14 units or more, so labels stay at
   12 CSS px or more when the column is about 324 px (390 px viewport, 32 px default font). */

const CODE_FONT = 'sm-mono';

function Markers({ id }) {
  const fills = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0' };
  return <defs>{Object.entries(fills).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}

function Cell({ x, y, w, h, symbol, index, kind = '', symbolSize = 't18', indexInside = true }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" className={`sm-cell${kind ? ` ${kind}` : ''}`} />
    {index !== undefined && indexInside && <text x={x + w / 2} y={y + 15} textAnchor="middle" className="t14 is-dim">{index}</text>}
    <text x={x + w / 2} y={y + h - (index !== undefined && indexInside ? 9 : h / 2 - 6)} textAnchor="middle" className={`${symbolSize} is-bold ${CODE_FONT}`}>{symbol}</text>
  </g>;
}

/* A bracket under (open = 'up') or over (open = 'down') the span [x1, x2]. */
function Bracket({ x1, x2, y, open = 'up', hue = '' }) {
  const tick = open === 'up' ? -6 : 6;
  return <path d={`M${x1} ${y + tick} V${y} H${x2} V${y + tick}`} className={`sm-line${hue ? ` is-${hue}` : ''}`} />;
}

function Cross({ x, y, size = 6 }) {
  return <path d={`M${x - size} ${y - size} L${x + size} ${y + size} M${x + size} ${y - size} L${x - size} ${y + size}`} className="sm-line is-rose is-thick" />;
}

/* §1: ababa with the two overlapping occurrences of aba bracketed underneath. */
export function OverlapFigure() {
  const x = i => 33 + i * 56;
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 146" role="img" aria-label="The text ababa in five cells, indices 0 to 4. A blue bracket under cells 0 to 2 marks the match starting at 0. A rose bracket under cells 2 to 4 marks the match starting at 2. Cell 2 lies under both brackets.">
      {[...'ababa'].map((letter, i) => <Cell key={i} x={x(i)} y={26} w={50} h={50} symbol={letter} index={i} symbolSize="t20" />)}
      <Bracket x1={x(0)} x2={x(2) + 50} y={88} hue="blue" />
      <text x={x(0)} y={106} className="t14 is-blue">match at start 0</text>
      <Bracket x1={x(2)} x2={x(4) + 50} y={118} hue="rose" />
      <text x={x(4) + 50} y={136} textAnchor="end" className="t14 is-rose">match at start 2</text>
      <text x={x(0)} y={16} className="t14 is-dim">text, zero-based code-point indices</text>
    </svg>
    <figcaption>The a at index 2 belongs to both occurrences. Reporting a match does not reserve or remove its symbols.</figcaption>
  </figure>;
}

/* §2: the border chain of ababa: border aba, and inside it the border a. */
export function BorderChainFigure() {
  const id = useId();
  const x = i => 33 + i * 56;
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 228" role="img" aria-label="Upper row: ababa. A sand bracket above cells 0 to 2 marks the prefix aba; a blue bracket below cells 2 to 4 marks the equal suffix aba, so the longest border has length 3. A dashed amber arrow labelled fall back, pi of 2 equals 1, leads down to a lower row holding aba, whose prefix a, cell 0, and suffix a, cell 2, are bracketed: its border has length 1.">
      <Markers id={id} />
      <text x={x(0)} y={14} className="t14 is-dim">ababa</text>
      <Bracket x1={x(0)} x2={x(2) + 50} y={26} open="down" />
      <text x={x(3) + 4} y={31} className="t14">prefix aba</text>
      {[...'ababa'].map((letter, i) => <Cell key={i} x={x(i)} y={36} w={50} h={46} symbol={letter} index={i} />)}
      <Bracket x1={x(2)} x2={x(4) + 50} y={92} hue="blue" />
      <text x={(x(2) + x(4) + 50) / 2} y={110} textAnchor="middle" className="t14 is-blue">suffix aba: border 3</text>
      <path d={`M${x(0) + 25} 92 V146`} className="sm-line is-amber is-dashed" markerEnd={`url(#${id}-amber)`} />
      <text x={x(0) + 36} y={132} className="t14 is-amber">fall back: π[2] = 1</text>
      <Bracket x1={x(0)} x2={x(0) + 50} y={156} open="down" />
      {[...'aba'].map((letter, i) => <Cell key={i} x={x(i)} y={164} w={50} h={46} symbol={letter} index={i} />)}
      <Bracket x1={x(2)} x2={x(2) + 50} y={220} hue="blue" />
      <text x={x(3) + 4} y={184} className="t14">inside aba:</text>
      <text x={x(3) + 4} y={204} className="t14">border a, length 1</text>
    </svg>
    <figcaption>Shorter borders live inside the longer one. The border a of aba is also a border of ababa, so after length 3 fails the next candidate is π[2] = 1, and after that 0.</figcaption>
  </figure>;
}

/* §4: the canonical KMP slide: mismatch at text[5], then the pattern moves to start 2 keeping 3 symbols. */
export function KmpShiftFigure() {
  const x = i => 6 + i * 30;
  const text = [...'abababacaba'], pattern = [...'ababaca'];
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 250" role="img" aria-label="Text abababacaba in eleven cells. Below it, pattern ababaca at start 0: its first five cells match and its c at column 5 mismatches the text b, marked with a cross. Below that, the pattern slid to start 2: its first three cells, bracketed retained q equals pi of 4 equals 3, sit under text cells 2 to 4, and both text 5 and the pattern b now under it are outlined amber: text 5 is compared again, not consumed.">
      <text x={x(0)} y={14} className="t14 is-dim">text</text>
      {text.map((letter, i) => <Cell key={i} x={x(i)} y={20} w={28} h={44} symbol={letter} index={i} symbolSize="t16" kind={i === 5 ? 'is-active' : ''} />)}
      <Cross x={x(5) + 14} y={80} />
      {pattern.map((letter, i) => <Cell key={i} x={x(i)} y={96} w={28} h={30} symbol={letter} symbolSize="t16" kind={i < 5 ? 'is-kept' : 'is-faded'} />)}
      <text x={x(0)} y={146} className="t14">start 0: five symbols match, then c ≠ b</text>
      {pattern.map((letter, i) => <Cell key={i} x={x(i + 2)} y={162} w={28} h={30} symbol={letter} symbolSize="t16" kind={i < 3 ? 'is-kept' : i === 3 ? 'is-active' : ''} />)}
      <Bracket x1={x(2)} x2={x(4) + 28} y={202} />
      <text x={x(2)} y={220} className="t14">retained q = π[4] = 3, start 2</text>
      <text x={x(0)} y={242} className="t14 is-amber">next: compare text[5] again, not consumed</text>
    </svg>
    <figcaption>Nothing is reread from the text. The three kept symbols aba are the border of the matched ababa, so they already equal text[2:5]; only text[5] is compared again, now against pattern[3].</figcaption>
  </figure>;
}

/* §6: a period is a self-shift; ababa ends in a partial copy, ababab tiles with whole copies. */
export function PeriodShiftFigure() {
  const x = i => 28 + i * 36;
  function panel(word, top, border, note) {
    const letters = [...word];
    return <g>
      <text x={x(0)} y={top + 14} className="t14 is-dim">{word} over itself shifted by p = 2</text>
      {letters.map((letter, i) => <Cell key={`a${i}`} x={x(i)} y={top + 22} w={32} h={32} symbol={letter} symbolSize="t16" kind={i >= 2 ? 'is-kept' : ''} />)}
      {letters.map((letter, i) => <Cell key={`b${i}`} x={x(i + 2)} y={top + 74} w={32} h={32} symbol={letter} symbolSize="t16" kind={i < letters.length - 2 ? 'is-kept is-blue-edge' : ''} />)}
      {letters.slice(2).map((_, i) => <path key={`t${i}`} d={`M${x(i + 2) + 16} ${top + 58} V${top + 70}`} className="sm-line" />)}
      <Bracket x1={x(2)} x2={x(letters.length - 1) + 32} y={top + 116} />
      <text x={x(2)} y={top + 134} className="t14">border = m − p = {border}</text>
      <text x={x(0)} y={top + 154} className="t14 is-dim">{note}</text>
    </g>;
  }
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 340" role="img" aria-label="Upper panel: ababa above a copy of itself shifted right by 2. Ticks join the three overlapping cells, which are equal, so the border is 5 minus 2 equals 3; 5 is not a multiple of 2, so the last copy of ab is cut short. Lower panel: ababab shifted by 2, four overlapping equal cells, border 6 minus 2 equals 4; 6 is three times 2, so it is three whole copies of ab.">
      {panel('ababa', 0, 3, '5 is not a multiple of 2: the last ab is cut to a')}
      {panel('ababab', 176, 4, '6 = 3 × 2: three whole copies of ab')}
    </svg>
    <figcaption>Each tick joins two equal symbols p positions apart. The overlap is a prefix of the lower copy, outlined in blue, equal to a suffix of the upper copy, so it is a border of length m − p.</figcaption>
  </figure>;
}

/* §6: text + separator + reversed text, mirror arcs, and the border that is the palindromic prefix. */
export function PalindromeReductionFigure() {
  const id = useId();
  const x = i => 10 + i * 36;
  const sequence = [...'abac', '⟂', ...'caba'];
  const arcs = [[0, 8], [1, 7], [2, 6], [3, 5]];
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 282" role="img" aria-label="Nine cells: a b a c, then a separator, then c a b a, the reversed text, outlined blue. Arcs above pair text cell 0 with cell 8, 1 with 7, 2 with 6 and 3 with 5. Brackets below mark the prefix aba, cells 0 to 2, and the equal suffix aba, cells 6 to 8: the longest border has length 3, the longest palindromic prefix. A last row shows c prepended in a dashed amber cell before a b a c, giving cabac.">
      <Markers id={id} />
      <text x={x(0)} y={16} className="t14 is-dim">arcs pair text[i] with its mirror in R</text>
      {arcs.map(([a, b]) => {
        const span = (b - a) * 36, top = 98, lift = span * 0.2;
        return <path key={a} d={`M${x(a) + 16} ${top} Q${(x(a) + x(b)) / 2 + 16} ${top - 2 * lift} ${x(b) + 16} ${top}`} className="sm-line is-dim-line" />;
      })}
      {sequence.map((letter, i) => <Cell key={i} x={x(i)} y={100} w={32} h={44} symbol={letter} index={i} symbolSize="t16" kind={i === 4 ? 'is-separator' : i > 4 ? 'is-blue-edge' : ''} />)}
      <Bracket x1={x(0)} x2={x(2) + 32} y={154} />
      <Bracket x1={x(6)} x2={x(8) + 32} y={154} hue="blue" />
      <text x={x(0)} y={172} className="t14">prefix aba</text>
      <text x={x(8) + 32} y={172} textAnchor="end" className="t14 is-blue">suffix of R: aba</text>
      <text x={x(0)} y={194} className="t14">longest border 3 = longest palindromic prefix</text>
      <Cell x={x(2)} y={214} w={32} h={34} symbol="c" symbolSize="t16" kind="is-copied" />
      {[...'abac'].map((letter, i) => <Cell key={i} x={x(i + 3)} y={214} w={32} h={34} symbol={letter} symbolSize="t16" kind={i < 3 ? 'is-kept' : ''} />)}
      <text x={x(0)} y={272} className="t14 is-amber">prepend reversed text[3:] = c: cabac</text>
    </svg>
    <figcaption>The first four cells are the text abac, ⟂ is a separator equal to no symbol, and the blue cells are R, the reversed text caba. A border of this sequence matches a prefix of the text with the reverse of that same prefix, so its length is the longest palindromic prefix.</figcaption>
  </figure>;
}

/* §9: one column per code point, its UTF-16 units and UTF-8 bytes beneath, a byte ruler and the NFC row. */
export function UnicodeCorrespondenceFigure() {
  const bx = b => 10 + b * 40;
  const points = [['A', 0, 1, 0], ['🙂', 1, 5, 1], ['e', 5, 6, 2], ['◌́', 6, 8, 3]];
  const utf16 = [['0041', 0, 1], ['D83D', 1, 3], ['DE42', 3, 5], ['0065', 5, 6], ['0301', 6, 8]];
  const utf8 = ['41', 'F0', '9F', '99', '82', '65', 'CC', '81'];
  const combined = start => start >= 5;
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 346" role="img" aria-label="Raw text A, smiling-face emoji, e, combining acute accent. Code point row: A index 0 above byte 0; the emoji index 1 above bytes 1 to 4; e index 2 above byte 5; the accent index 3 above bytes 6 and 7. UTF-16 row: 0041; D83D and DE42 for the emoji; 0065; 0301. UTF-8 row: 41, F0 9F 99 82, 65, CC 81. A ruler numbers byte boundaries 0 to 8. After NFC, three code points: A, the emoji and precomposed e-acute, which comes from raw code points 2 to 4 and bytes 5 to 8.">
      <text x={bx(0)} y={14} className="t14 is-dim">code points (Python index)</text>
      {points.map(([glyph, from, to, index]) => <Cell key={index} x={bx(from)} y={20} w={bx(to) - bx(from) - 2} h={50} symbol={glyph} index={index} symbolSize="t18" kind={combined(from) ? 'is-violet-edge' : ''} />)}
      <text x={bx(0)} y={92} className="t14 is-dim">UTF-16 code units</text>
      {utf16.map(([unit, from, to]) => <Cell key={unit} x={bx(from)} y={98} w={bx(to) - bx(from) - 2} h={32} symbol={unit} symbolSize="t14" kind={combined(from) ? 'is-violet-edge' : ''} />)}
      <text x={bx(0)} y={152} className="t14 is-dim">UTF-8 bytes</text>
      {utf8.map((byte, b) => <Cell key={b} x={bx(b)} y={158} w={38} h={32} symbol={byte} symbolSize="t14" kind={combined(b) ? 'is-violet-edge' : ''} />)}
      <path d={`M${bx(0)} 198 H${bx(8) - 2}`} className="sm-line" />
      {Array.from({ length: 9 }, (_, b) => <g key={b}>
        <path d={`M${Math.min(bx(b), bx(8) - 2)} 194 V202`} className="sm-line" />
        <text x={Math.min(bx(b), bx(8) - 2)} y={218} textAnchor={b === 0 ? 'start' : b === 8 ? 'end' : 'middle'} className="t14 is-dim">{b}</text>
      </g>)}
      <text x={bx(0)} y={246} className="t14 is-dim">after NFC: three code points</text>
      <Cell x={bx(0)} y={252} w={38} h={40} symbol="A" symbolSize="t18" />
      <Cell x={bx(1)} y={252} w={158} h={40} symbol="🙂" symbolSize="t18" />
      <Cell x={bx(5)} y={252} w={118} h={40} symbol="é" symbolSize="t18" kind="is-violet-edge" />
      <text x={bx(0)} y={312} className="t14 is-violet">é ← raw code points [2, 4)</text>
      <text x={bx(0)} y={332} className="t14 is-violet">= UTF-8 bytes [5, 8)</text>
    </svg>
    <figcaption>Each column is one code point; its UTF-16 units and UTF-8 bytes sit directly beneath it, and the ruler counts byte boundaries. The emoji is one code point, two UTF-16 units and four bytes. The violet cells are the visible é: two raw code points, one after NFC.</figcaption>
  </figure>;
}

/* §8: prefix fingerprint cancellation for the query [1, 3) in xab. */
export function PrefixCancellationFigure() {
  const cx = j => 128 + j * 70;
  const rows = [['H[3]', ['x·B²', 'a·B', 'b'], ['', '', '']], ['− H[1]·B²', ['x·B²', null, null], ['is-copied', '', '']], ['= [1, 3)', ['0', 'a·B', 'b'], ['is-faded', 'is-kept', 'is-kept']]];
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 196" role="img" aria-label="Three rows of weighted cells for the text xab. Row H of 3: x times B squared, a times B, b. Row minus H of 1 times B squared: x times B squared under the x column only, in a dashed amber cell. Row equals fingerprint of 1 to 3: 0 in the x column, then a times B and b.">
      <text x={4} y={16} className="t14 is-dim">xab, query [1, 3)</text>
      {['weight B²', 'B', '1'].map((weight, j) => <text key={j} x={cx(j) + 33} y={36} textAnchor="middle" className="t14 is-dim">{weight}</text>)}
      {rows.map(([label, cells, kinds], r) => <g key={r}>
        <text x={4} y={70 + r * 52} className={`t14${r === 1 ? ' is-amber' : ''}`}>{label}</text>
        {cells.map((cell, j) => cell === null ? null : <Cell key={j} x={cx(j)} y={46 + r * 52} w={66} h={38} symbol={cell} symbolSize="t15" kind={kinds[j]} />)}
      </g>)}
    </svg>
    <figcaption>Before H[1] can cancel the x in H[3], it must be lifted to the same weight B². What remains is a·B + b, the fingerprint of ab.</figcaption>
  </figure>;
}

/* §10: the Z box and the prefix it mirrors, for one inside case and one boundary case. */
export function ZMirrorFigure({ values }) {
  const id = useId();
  const text = [...'aabcaabxaaaz'];
  const x = i => 8 + i * 27;
  const mid = i => x(i) + 13;
  function panel(top, { i, L, R, title, lines, extra = [] }) {
    const k = i - L, lift = 28;
    return <g>
      <text x={x(0)} y={top + 14} className="t14 is-amber">{title}</text>
      <path d={`M${mid(i)} ${top + 64} C${mid(i)} ${top + 64 - lift}, ${mid(k)} ${top + 64 - lift}, ${mid(k)} ${top + 66}`} className="sm-line is-amber is-dashed" markerEnd={`url(#${id}-amber)`} />
      <text x={(mid(i) + mid(k)) / 2} y={top + 34} textAnchor="middle" className="t14 is-amber">k = {i} − {L} = {k}</text>
      {text.map((letter, c) => <Cell key={c} x={x(c)} y={top + 68} w={26} h={42} symbol={letter} index={c} symbolSize="t16" kind={c === i || extra.includes(c) ? 'is-active' : c >= L && c < R ? 'is-kept' : c < R - L ? 'is-blue-edge' : ''} />)}
      <Bracket x1={x(0)} x2={x(R - L - 1) + 26} y={top + 120} hue="blue" />
      <text x={x(0)} y={top + 138} className="t14 is-blue">prefix [0, {R - L})</text>
      <Bracket x1={x(L)} x2={x(R - 1) + 26} y={top + 120} />
      <text x={x(R - 1) + 26} y={top + 138} textAnchor="end" className="t14">box [{L}, {R})</text>
      {lines.map((line, n) => <text key={n} x={x(0)} y={top + 160 + n * 20} className="t14">{line}</text>)}
    </g>;
  }
  return <figure className="sm-figure">
    <svg className="sm-svg" viewBox="0 0 340 392" role="img" aria-label={`S equals aabcaabxaaaz in twelve cells, twice. Upper panel, i equals 5 inside box 4 to 7: the box equals the blue prefix 0 to 3, and a dashed arrow from cell 5 to its mirror k equals 1. Z of 1 equals 1 is less than R minus i equals 2, so Z of 5 equals ${values[5]}. Lower panel, i equals 9 at the edge of box 8 to 10: mirror k equals 1, Z of 1 equals 1 equals R minus i, so 1 symbol is copied and comparison continues at cell 10, which matches, and cell 11, z, which differs from b: Z of 9 equals ${values[9]}.`}>
      <Markers id={id} />
      {panel(0, { i: 5, L: 4, R: 7, title: 'i = 5, strictly inside the box', lines: [`Z[1] = ${values[1]} < R − i = 2, so Z[5] = ${values[5]}`] })}
      {panel(204, { i: 9, L: 8, R: 10, title: 'i = 9, at the edge of the box', extra: [10], lines: [`Z[1] = ${values[1]} = R − i: copy 1, compare from R`, `S[10] = a matches, z ≠ b: Z[9] = ${values[9]}`] })}
    </svg>
    <figcaption>The box [L, R) is a copy of the blue prefix [0, R − L), so position i inside it mirrors k = i − L, and the box proves min(Z[k], R − i) matching symbols. Cells shaded inside the box are that copied evidence; amber cells are the ones being computed or newly compared.</figcaption>
  </figure>;
}
