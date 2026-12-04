import { useId } from 'react';
import './array-map-figures.css';

/* Shared drawing vocabulary for Arrays, Strings & Hash Maps: see array-map-figures.css. */
export const HUE_FILL = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0', violet: '#c6b0f0', rose: '#ee9f8d', cream: '#e8dcc0' };

export function Markers({ id }) {
  return <defs>{Object.entries(HUE_FILL).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}

export function Arrow({ id, d, hue = 'sand' }) {
  const lineHue = hue === 'sand' ? '' : hue === 'cream' ? ' is-sand' : ` is-${hue}`;
  return <path d={d} className={`am-line${lineHue}`} markerEnd={`url(#${id}-${hue})`} />;
}

/** §2: a column of four 8-byte slots; the address of index i is base + i × 8. */
export function ArrayAddressFigure() {
  const id = useId();
  const rowY = i => 12 + i * 54;
  return <figure className="am-figure">
    <svg className="am-svg" viewBox="0 0 360 232" role="img" aria-label="Four consecutive 8-byte slots. Index 0 starts at byte 1000, index 1 at 1008, index 2 at 1016 and index 3 at 1024, which is 3 slot widths of 8 bytes, or 24 bytes, after the base.">
      <Markers id={id} />
      {[0, 1, 2, 3].map(i => {
        const y = rowY(i), start = 1000 + i * 8, chosen = i === 3;
        return <g key={i}>
          <text x="8" y={y + 28} className={`t15${chosen ? ' is-amber is-bold' : ''}`}>index {i}</text>
          <rect x="84" y={y} width="150" height="46" className={`am-slot${chosen ? ' is-active' : ''}`} />
          <text x="159" y={y + 21} textAnchor="middle" className={`t17 is-bold${chosen ? ' is-amber' : ''}`}>{start}</text>
          <text x="159" y={y + 39} textAnchor="middle" className="t14 is-dim">bytes {start}–{start + 7}</text>
        </g>;
      })}
      <path d={`M234 ${rowY(0)} H248 M234 ${rowY(3)} H248`} className="am-line" />
      <Arrow id={id} d={`M248 ${rowY(0)} V${rowY(3) - 3}`} hue="amber" />
      <text x="258" y="80" className="t15 is-amber">+ 3 slots</text>
      <text x="258" y="100" className="t15 is-amber">× 8 bytes</text>
      <text x="258" y="122" className="t15 is-amber is-bold">= 24</text>
    </svg>
    <figcaption><strong>Slot address = base + index × slot width.</strong> The base is 1000 and each slot is 8 bytes wide, so index 3 starts 3 × 8 = 24 bytes later: 1000 + 24 = 1024. No earlier value is read on the way. These are illustrative addresses; what a slot holds is the subject of the next drawing.</figcaption>
  </figure>;
}

/** §2: a CPython list's backing array holds references; a NumPy int64 array holds the values inline. */
export function ListReferenceFigure() {
  const id = useId();
  const slotX = i => 16 + i * 64;
  return <figure className="am-figure">
    <svg className="am-svg" viewBox="0 0 360 326" role="img" aria-label="Upper panel: a Python list with four backing slots, length 3 and capacity 4. Slots 0 and 2 hold arrows to one int object 18; slot 1 holds an arrow to a str object café; slot 3 is spare. Lower panel: a NumPy int64 array whose three 8-byte cells hold the numbers 18, 25 and 18 directly.">
      <Markers id={id} />
      <text x="16" y="18" className="t14">Slots hold references: [n, 'café', n], n = 18</text>
      {[0, 1, 2, 3].map(i => <g key={i}>
        <rect x={slotX(i)} y="30" width="58" height="42" className={`am-slot${i === 3 ? ' is-spare' : ''}`} />
        {i < 3 ? <circle cx={slotX(i) + 29} cy="51" r="4.5" className="am-dot" /> : <text x={slotX(i) + 29} y="56" textAnchor="middle" className="t14 is-dim">spare</text>}
      </g>)}
      <text x="302" y="47" className="t14 is-dim">len 3</text>
      <text x="302" y="66" className="t14 is-dim">cap 4</text>
      <rect x="62" y="100" width="94" height="34" className="am-slot is-object" />
      <text x="109" y="122" textAnchor="middle" className="t15">str 'café'</text>
      <rect x="64" y="176" width="90" height="34" className="am-slot is-object" />
      <text x="109" y="198" textAnchor="middle" className="t15 is-amber is-bold">int 18</text>
      <Arrow id={id} d="M109 56 V97" />
      <Arrow id={id} d="M45 56 C45 150 46 193 61 193" hue="amber" />
      <Arrow id={id} d="M173 56 C173 150 172 193 157 193" hue="amber" />
      <text x="186" y="122" className="t14 is-dim">objects live elsewhere</text>
      <text x="186" y="191" className="t14 is-amber">one int object,</text>
      <text x="186" y="209" className="t14 is-amber">two references</text>
      <path d="M8 236 H352" className="am-line is-rule" />
      <text x="16" y="258" className="t14">NumPy int64 array: values stored inline</text>
      {[18, 25, 18].map((value, i) => <g key={i}>
        <rect x={16 + i * 100} y="270" width="94" height="48" className="am-slot" />
        <text x={63 + i * 100} y="291" textAnchor="middle" className="t17 is-bold">{value}</text>
        <text x={63 + i * 100} y="310" textAnchor="middle" className="t14 is-dim">8 bytes</text>
      </g>)}
    </svg>
    <figcaption>In the list, every slot is one fixed-width reference, whatever type of object it refers to; the dashed slot is spare capacity, not an element. Two slots can refer to the same object. The NumPy array has no objects to point at: each cell is the 8-byte number itself.</figcaption>
  </figure>;
}

const WORD_HUE = { red: 'rose', fox: 'amber', blue: 'blue' };
/** §7: documents, the word → posting-set map, and the red & fox query as a column overlap. */
export function InvertedIndexFigure() {
  const id = useId();
  const docs = ['red fox red', 'blue fox', 'red blue'];
  const words = [['blue', [1, 2]], ['fox', [0, 1]], ['red', [0, 2]]];
  const docY = i => 14 + i * 70;
  const ends = { 0: [], 1: [], 2: [] };
  words.forEach(([word, ids]) => ids.forEach(doc => ends[doc].push(word)));
  const endY = (doc, word) => docY(doc) + 14 + ends[doc].indexOf(word) * 22;
  const queryRows = [['red', [0, 2], 'rose'], ['fox', [0, 1], 'amber'], ['red & fox', [0], 'amber']];
  return <figure className="am-figure">
    <svg className="am-svg" viewBox="0 0 360 390" role="img" aria-label="Three documents: 0 red fox red, 1 blue fox, 2 red blue. The map sends blue to documents 1 and 2, fox to 0 and 1, and red to 0 and 2. Below, red and fox share only document 0, so red AND fox returns document 0.">
      <Markers id={id} />
      {docs.map((text, i) => <g key={i}>
        <rect x="8" y={docY(i)} width="132" height="52" className="am-slot" />
        <text x="18" y={docY(i) + 20} className="t14 is-dim">doc {i}</text>
        <text x="18" y={docY(i) + 41} className="t15">{text}</text>
      </g>)}
      {words.map(([word, ids], row) => {
        const y = docY(row) + 26;
        return <g key={word}>
          <text x="220" y={y + 6} className={`t16 is-bold is-${WORD_HUE[word]}`}>{word}</text>
          <text x="270" y={y + 6} className="t15 is-dim">{'{'}{ids.join(', ')}{'}'}</text>
          {ids.map(doc => <Arrow key={doc} id={id} d={`M212 ${y} L148 ${endY(doc, word)}`} hue={WORD_HUE[word]} />)}
        </g>;
      })}
      <path d="M8 228 H352" className="am-line is-rule" />
      {[0, 1, 2].map(doc => <text key={doc} x={130 + doc * 76} y="252" textAnchor="middle" className="t14 is-dim">doc {doc}</text>)}
      {queryRows.map(([label, ids, hue], row) => {
        const y = row < 2 ? 262 + row * 40 : 346;
        return <g key={label}>
          <text x="8" y={y + 22} className={`t15 is-bold is-${hue}`}>{label}</text>
          {[0, 1, 2].map(doc => <g key={doc}>
            <rect x={100 + doc * 76} y={y} width="60" height="32" className={`am-slot${ids.includes(doc) ? (row === 2 ? ' is-active' : ` is-present hue-${hue}`) : ' is-spare'}`} />
            {ids.includes(doc) && <text x={130 + doc * 76} y={y + 22} textAnchor="middle" className={`t16 is-bold is-${hue}`}>✓</text>}
          </g>)}
        </g>;
      })}
      <path d="M96 338 H340" className="am-line is-amber" />
    </svg>
    <figcaption>Upper part: each word points to the documents that contain it, so a query reads one entry instead of scanning every document. Document 0 says red twice, but red's set records it once. Lower part: the AND query keeps the columns where both words are present, which is the set intersection red &amp; fox = {'{0}'}.</figcaption>
  </figure>;
}
