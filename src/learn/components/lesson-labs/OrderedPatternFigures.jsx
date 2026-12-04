import { useId } from 'react';
import './ordered-pattern-figures.css';

/* Drawing vocabulary for Binary Search, Sorting & Two-Pointer Patterns: see ordered-pattern-figures.css. */
const MARK = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0', rose: '#ee9f8d', faint: '#8f8574' };
export const fmt = value => (value < 0 ? `−${-value}` : `${value}`);

export function Markers({ id }) {
  return <defs>{Object.entries(MARK).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}

/** An arrow along path d; both=true puts a head at each end. */
export function Arrow({ id, d, hue = 'sand', dashed = false, both = false }) {
  const marker = `url(#${id}-${hue})`;
  return <path d={d} className={`op-arrow is-${hue}${dashed ? ' is-dashed' : ''}`} markerEnd={marker} markerStart={both ? marker : undefined} />;
}

/** An SVG drawn in viewBox units; it scales with the column but never past 26em per 360 units. */
export function Drawing({ w, h, label, children }) {
  return <svg className="op-svg" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${(w / 360) * 26}em` }} role="img" aria-label={label}>{children}</svg>;
}

export const tagWidth = text => String(text).length * 8.4 + 14;
/** A pointer tag centred near cx (kept inside [min, max]); its line runs from the tag to toY at x = cx. */
export function Tag({ cx, y, text, hue = 'amber', toY = null, h = 22, min = 0, max = 340 }) {
  const w = tagWidth(text);
  const x = Math.min(Math.max(cx, min + w / 2 + 1), max - w / 2 - 1);
  return <g className={`op-tag${hue === 'blue' ? ' is-blue' : ''}`}>
    {toY !== null && <line x1={cx} y1={toY > y ? y + h : y} x2={cx} y2={toY} />}
    <rect x={x - w / 2} y={y} width={w} height={h} rx="3" />
    <text x={x} y={y + h / 2 + 5} textAnchor="middle" className="t14 is-bold">{text}</text>
  </g>;
}

/** One array cell: value in bold, optional second line (identity letter or index). */
export function Cell({ x, y, w, h, value, sub, subHue, hue = 'sand', state = '', lost = false, valueClass = 't16' }) {
  const hueClass = hue && hue !== 'sand' ? ` hue-${hue}` : '';
  return <g className={lost ? 'is-lost' : undefined}>
    <rect x={x} y={y} width={w} height={h} rx="3" className={`op-cell${hueClass}${state ? ` is-${state}` : ''}`} />
    {value !== undefined && <text x={x + w / 2} y={sub !== undefined ? y + h / 2 - 1 : y + h / 2 + 6} textAnchor="middle" className={`${valueClass} is-bold${state === 'proved' ? ' is-faint' : ''}`}>{value}</text>}
    {sub !== undefined && <text x={x + w / 2} y={y + h - 6} textAnchor="middle" className={`t13 is-bold is-${subHue || hue || 'sand'}`}>{sub}</text>}
  </g>;
}

/** A bracket over cells x1..x2: below=true hangs under them with the label beneath. */
export function Bracket({ x1, x2, y, label, hue = 'sand', below = true }) {
  const d = below ? `M${x1} ${y} V${y + 6} H${x2} V${y}` : `M${x1} ${y} V${y - 6} H${x2} V${y}`;
  const textHue = hue === 'sand' ? 'is-dim' : `is-${hue}`;
  return <g>
    <path d={d} className={`op-bracket${hue !== 'sand' ? ` is-${hue}` : ''}`} />
    {label && <text x={(x1 + x2) / 2} y={below ? y + 22 : y - 11} textAnchor="middle" className={`t13 ${textHue}`}>{label}</text>}
  </g>;
}

/** × drawn as strokes, centred on (cx, cy). */
export function Strike({ cx, cy, size = 7 }) {
  return <path d={`M${cx - size} ${cy - size} L${cx + size} ${cy + size} M${cx + size} ${cy - size} L${cx - size} ${cy + size}`} className="op-strike" />;
}

/** §3 insertion sort: equal keys stop the shift; a smaller key shifts three cells and drops into the gap. */
export function InsertionShiftFigure() {
  const id = useId();
  const X = index => 20 + index * 60;
  const hue = { A: 'blue', C: 'violet' };
  const cell = (index, y, key, letter, extra = {}) => <Cell key={`${index}-${y}`} x={X(index)} y={y} w={52} h={46} value={key} sub={letter} hue={hue[letter] || 'sand'} {...extra} />;
  return <figure className="op-figure">
    <p className="op-panel-title">Inserting 4C: 4A is not larger, so nothing shifts</p>
    <Drawing w={340} h={112} label="Prefix 2B, 4A followed by 4C, the record being inserted, and the unprocessed 1D. The comparison arrow from 4C to 4A shows 4A is not larger, so the insertion stops and 4C stays after 4A.">
      <Markers id={id} />
      {cell(0, 40, 2, 'B')}{cell(1, 40, 4, 'A')}{cell(2, 40, 4, 'C', { state: 'active' })}{cell(3, 40, 1, 'D', { lost: true })}
      <Arrow id={id} d="M162 38 C162 14 118 14 118 37" hue="amber" />
      <text x="200" y="24" className="t13 is-dim">4A not larger: stop</text>
      {[0, 1, 2, 3].map(index => <text key={index} x={X(index) + 26} y="104" textAnchor="middle" className="t13 is-faint">{index}</text>)}
    </Drawing>
    <p className="op-panel-title">Inserting 1D: three larger keys shift right</p>
    <Drawing w={340} h={248} label="1D is lifted out of index 3 into a saved box. 4C, 4A and 2B each shift one place right, shown by arrows under the cells, and 1D is written into index 0. The result is 1D, 2B, 4A, 4C.">
      <Markers id={id} />
      <text x="288" y="14" textAnchor="middle" className="t13 is-amber">saved</text>
      <Cell x={262} y={18} w={52} h={46} value={1} sub="D" state="saved" />
      <Arrow id={id} d="M232 74 L264 64" hue="amber" dashed />
      <Arrow id={id} d="M260 34 C160 16 60 20 46 72" hue="amber" dashed />
      <text x="150" y="14" textAnchor="middle" className="t13 is-amber">write 1D into the gap</text>
      {cell(0, 76, 2, 'B')}{cell(1, 76, 4, 'A')}{cell(2, 76, 4, 'C')}
      <Cell x={X(3)} y={76} w={52} h={46} state="empty" />
      {[0, 1, 2].map(index => <Arrow key={index} id={id} d={`M${X(index) + 34} 126 C${X(index) + 40} 144 ${X(index + 1) + 12} 144 ${X(index + 1) + 18} 127`} hue="amber" />)}
      <text x="136" y="164" textAnchor="middle" className="t13 is-dim">each larger key shifts one place</text>
      {cell(0, 176, 1, 'D')}{cell(1, 176, 2, 'B')}{cell(2, 176, 4, 'A')}{cell(3, 176, 4, 'C')}
      <text x="262" y="204" className="t13 is-dim">after</text>
      {[0, 1, 2, 3].map(index => <text key={index} x={X(index) + 26} y="240" textAnchor="middle" className="t13 is-faint">{index}</text>)}
    </Drawing>
    <figcaption>Each cell holds a key and a letter for its original position; the two 4s are blue (A) and violet (C). The shift moves only keys strictly larger than the saved one, so the comparison with an equal 4A stops the upper insertion and the tie order A, C survives. In the lower drawing 1D is saved first, which frees index 3; each larger key then moves one place right into the space behind it, and 1D drops into the gap at index 0.</figcaption>
  </figure>;
}

function mergeLevels(records) {
  const levels = [records.map(record => [record])];
  while (levels.at(-1).length > 1) {
    const runs = levels.at(-1);
    const next = [];
    for (let index = 0; index < runs.length; index += 2) {
      const [left, right = []] = [runs[index], runs[index + 1]];
      const merged = [];
      let i = 0;
      let j = 0;
      while (i < left.length || j < right.length) {
        if (j >= right.length || (i < left.length && left[i][0] <= right[j][0])) merged.push(left[i++]);
        else merged.push(right[j++]);
      }
      next.push(merged);
    }
    levels.push(next);
  }
  return levels;
}

/** §3 bottom-up merge sort: runs of 1, 2, 4 and 8, eight moves per level, three levels. */
export function MergeLevelsFigure() {
  const records = [[5, 'A'], [2, 'B'], [4, 'C'], [7, 'D'], [1, 'E'], [3, 'F'], [2, 'G'], [6, 'H']];
  const levels = mergeLevels(records);
  const hue = { B: 'blue', G: 'rose' };
  const X = index => 6 + index * 32;
  const Y = level => 8 + level * 82;
  const runCentre = (size, run) => X(run * size) + (size * 32 - 4) / 2;
  return <figure className="op-figure">
    <Drawing w={340} h={332} label="Bottom-up merge sort of 5A, 2B, 4C, 7D, 1E, 3F, 2G, 6H. Level 0 has eight runs of one record. Lines join each pair of runs to the merged run below: four runs of two (2B 5A, 4C 7D, 1E 3F, 2G 6H), then two runs of four (2B 4C 5A 7D and 1E 2G 3F 6H), then one sorted run 1E 2B 2G 3F 4C 5A 6H 7D. Each merge level moves eight records, and there are three merge levels.">
      {levels.map((runs, level) => {
        const size = 2 ** level;
        return <g key={level}>
          {level > 0 && runs.map((_, run) => [2 * run, 2 * run + 1].map(child => <path key={`${run}-${child}`} d={`M${runCentre(size / 2, child)} ${Y(level - 1) + 49} L${runCentre(size, run)} ${Y(level) - 5}`} className="op-link" />))}
          {runs.map((run, index) => <rect key={index} x={X(index * size) - 3} y={Y(level) - 3} width={size * 32 + 2} height={50} rx="5" className="op-run" />)}
          {runs.flat().map(([key, letter], position) => <Cell key={letter} x={X(position)} y={Y(level)} w={28} h={44} value={key} sub={letter} hue={hue[letter] || 'sand'} valueClass="t15" />)}
          <text x="270" y={Y(level) + 18} className="t13 is-dim">runs of {size}</text>
          <text x="270" y={Y(level) + 36} className={`t13 ${level ? 'is-amber' : 'is-faint'}`}>{level ? '8 moves' : 'start'}</text>
        </g>;
      })}
      <text x="6" y="324" className="t13 is-dim">3 merge levels = log₂ 8, each moving all 8 records</text>
    </Drawing>
    <figcaption>Each row is one pass. A thin outline is a sorted run, and the lines show which two runs merge into the run below. Every pass moves all eight records once, and the run length doubles each time, so eight records need three passes. The two 2s keep their colours: blue B starts in the earlier run, so every merge that meets both takes B first and the final order is still B before G.</figcaption>
  </figure>;
}

/** §3 three-way partition: before and after the larger-value swap; scan does not move. */
export function PartitionRegionsFigure() {
  const id = useId();
  const G = gap => 12 + gap * 41;
  const states = [
    { title: 'Before: scan reads 6, which is larger than the pivot', values: [1, 4, 4, 6, 2, 4, 1], greater: 7, swap: true, regions: [['< 4', 0, 1, 'sand'], ['= 4', 1, 3, 'amber'], ['unknown', 3, 7, 'faint']], label: 'Before the swap: array 1, 4, 4, 6, 2, 4, 1. The scan boundary sits before index 3 and the greater boundary at the end, 7. Regions: less than 4 is index 0, equal to 4 is indices 1 to 2, unknown is indices 3 to 6, and the larger region is empty. A two-headed swap arrow joins index 3, holding 6, and index 6, holding 1.' },
    { title: 'After: greater steps back, scan stays at 3', values: [1, 4, 4, 1, 2, 4, 6], greater: 6, swap: false, regions: [['< 4', 0, 1, 'sand'], ['= 4', 1, 3, 'amber'], ['unknown', 3, 6, 'faint'], ['> 4', 6, 7, 'blue']], label: 'After the swap: array 1, 4, 4, 1, 2, 4, 6. Greater has moved to 6, so index 6 holding 6 is in the larger region. Scan is still before index 3, which now holds the incoming 1, still unknown.' },
  ];
  return <figure className="op-figure">
    {states.map(state => <div key={state.title}>
      <p className="op-panel-title">{state.title}</p>
      <Drawing w={340} h={142} label={state.label}>
        <Markers id={id} />
        <Tag cx={G(3)} y={2} text="scan" toY={108} />
        <Tag cx={G(state.greater)} y={2} text="greater" hue="blue" toY={108} />
        {state.swap && <><Arrow id={id} d="M156 56 C156 30 278 30 278 56" hue="amber" dashed both /><text x="217" y="29" textAnchor="middle" className="t13 is-amber">swap</text></>}
        {state.values.map((value, index) => <Cell key={index} x={G(index) + 3} y={60} w={35} h={46} value={value} sub={index} subHue="faint" state={index === 3 ? 'active' : ''} />)}
        {state.regions.map(([label, start, stop, hue]) => <Bracket key={label} x1={G(start) + 4} x2={G(stop) - 4} y={112} label={label} hue={hue} />)}
      </Drawing>
    </div>)}
    <figcaption>Pivot 4. Tags mark boundaries between cells, as in the search of §2: scan sits just before index 3 and greater just before the first value already known to be larger. In the upper drawing the larger region is still empty. The swap sends 6 to the last unknown slot and greater steps back over it. The value that arrives at index 3 is a 1 nobody has compared yet, so scan stays put; advancing it would file that 1 among the values equal to the pivot.</figcaption>
  </figure>;
}

/** §4 read/write compaction: copying 5 forward, then the logical length 3 and the ignored tail. */
export function CompactionFigure() {
  const id = useId();
  const X = index => 16 + index * 52;
  const centre = index => X(index) + 23;
  const states = [
    { title: 'Before reading index 4', values: [1, 2, 2, 2, 5], write: 2, read: 4, kept: ['kept: 1, 2', 2], label: 'Array 1, 2, 2, 2, 5. The write tag points at index 2 and the read tag at index 4. A dashed copy arrow runs from index 4 to index 2. A bracket under indices 0 and 1 marks the kept prefix 1, 2.' },
    { title: 'After writing 5 to index 2', values: [1, 2, 5, 2, 5], write: 3, read: 5, kept: ['logical length 3', 3], label: 'Array 1, 2, 5, 2, 5. Write points at index 3; read has moved past the end to position 5. A bracket under indices 0 to 2 marks the logical length 3, and indices 3 and 4 are dimmed and bracketed as the ignored tail.' },
  ];
  return <figure className="op-figure">
    {states.map(state => <div key={state.title}>
      <p className="op-panel-title">{state.title}</p>
      <Drawing w={340} h={160} label={state.label}>
        <Markers id={id} />
        <Tag cx={centre(state.write)} y={2} text="write" hue="blue" toY={58} />
        <Tag cx={centre(state.read)} y={2} text="read" toY={58} />
        {state.read === 4 && <><Arrow id={id} d="M239 58 C239 34 151 34 151 58" hue="amber" dashed /><text x="195" y="31" textAnchor="middle" className="t13 is-amber">copy 5</text></>}
        {state.values.map((value, index) => <Cell key={index} x={X(index)} y={60} w={46} h={44} value={value} state={state.read === 5 && index >= 3 ? 'proved' : index === state.read ? 'active' : ''} />)}
        {state.read === 5 && <Cell x={X(5)} y={60} w={46} h={44} state="empty" />}
        {[0, 1, 2, 3, 4, ...(state.read === 5 ? [5] : [])].map(index => <text key={index} x={centre(index)} y="120" textAnchor="middle" className="t13 is-faint">{index}</text>)}
        <Bracket x1={X(0) + 1} x2={X(state.kept[1] - 1) + 45} y={128} label={state.kept[0]} hue="blue" />
        {state.read === 5 && <Bracket x1={X(3) + 1} x2={X(4) + 45} y={128} label="ignored" hue="faint" />}
      </Drawing>
    </div>)}
    <figcaption>The example starts partway through [1, 1, 2, 2, 5], after the first 2 was copied left. Read (amber) inspects one source cell at a time; write (blue) marks the next output slot and is never ahead of read. The 5 differs from the last kept value, so it is copied into the write slot, overwriting a duplicate that has already been read. In the lower drawing read has passed the end, the first three cells are the result, and the two cells after them are still physically there but ignored.</figcaption>
  </figure>;
}

/** §5 closed interval union on one axis. */
export function IntervalUnionFigure() {
  const X = value => 70 + value * 29;
  const rows = [['[1, 4]', [[1, 4]]], ['[2, 3]', [[2, 3]]], ['[4, 5]', [[4, 5]]], ['[6, 8]', [[6, 8]]], ['union', [[1, 5], [6, 8]]]];
  return <figure className="op-figure">
    <Drawing w={340} h={190} label="Closed intervals 1 to 4, 2 to 3, 4 to 5 and 6 to 8 on a common axis from 0 to 9. The union row has two amber segments: 1 to 5, and 6 to 8.">
      {Array.from({ length: 10 }, (_, value) => <g key={value}><line x1={X(value)} x2={X(value)} y1="6" y2="164" className="op-grid" /><text x={X(value)} y="182" textAnchor="middle" className="t13 is-dim">{value}</text></g>)}
      {rows.map(([label, segments], row) => {
        const y = 20 + row * 32;
        const union = label === 'union';
        return <g key={label}>
          <text x="0" y={y + 5} className={`t13 ${union ? 'is-amber is-bold' : 'is-dim'}`}>{label}</text>
          {segments.map(([start, stop]) => <g key={start}>
            <line x1={X(start)} x2={X(stop)} y1={y} y2={y} className={union ? 'op-union' : 'op-input'} />
            <circle cx={X(start)} cy={y} r="5" className={`op-dot${union ? ' is-amber' : ''}`} />
            <circle cx={X(stop)} cy={y} r="5" className={`op-dot${union ? ' is-amber' : ''}`} />
          </g>)}
        </g>;
      })}
    </Drawing>
    <figcaption>Filled dots are closed endpoints. [1, 4] and [4, 5] share the point 4, so they join; the nested [2, 3] adds nothing. [6, 8] starts after a gap: these are continuous coordinates, so [1, 5] and [6, 8] do not touch merely because 5 and 6 are consecutive integers.</figcaption>
  </figure>;
}

/** §6 fixed-width window: one value leaves and one enters. */
export function FixedWindowFigure() {
  const values = [3, -4, 5, 2, -1, 4];
  const X = index => 23 + index * 50;
  const centre = index => X(index) + 22;
  const row = (y, inside, leaving, entering) => values.map((value, index) => <Cell key={`${y}-${index}`} x={X(index)} y={y} w={44} h={44} value={fmt(value)} state={index === leaving ? 'leaving' : index === entering ? 'entering' : inside.includes(index) ? 'window' : ''} />);
  return <figure className="op-figure">
    <Drawing w={340} h={202} label="Values 3, −4, 5, 2, −1, 4. Upper row: the window over indices 0 to 2 sums to 4. Lower row: the window moves one place; 3 at index 0 leaves, 2 at index 3 enters, and the new sum is 4 − 3 + 2 = 3.">
      <Bracket x1={X(0) + 1} x2={X(2) + 43} y={36} label="3 − 4 + 5 = 4" hue="amber" below={false} />
      {row(40, [0, 1, 2])}
      <Bracket x1={X(1) + 1} x2={X(3) + 43} y={126} label="4 − 3 + 2 = 3" hue="amber" below={false} />
      {row(130, [1, 2], 0, 3)}
      <text x={centre(0)} y="194" textAnchor="middle" className="t13 is-rose">3 leaves</text>
      <text x={centre(3)} y="194" textAnchor="middle" className="t13 is-blue">2 enters</text>
    </Drawing>
    <figcaption>The upper row is the first window of width 3. Moving it one place keeps the two shared values, so the new sum is the old sum minus the value that leaves (dashed rose) plus the value that enters (blue). Continuing gives the sums 4, 3, 6 and 5.</figcaption>
  </figure>;
}

/** §7 prefix totals live on the boundaries between values. */
export function PrefixCancellationFigure() {
  const id = useId();
  const values = [4, -2, 3, 1];
  const prefixes = [0, 4, 2, 5, 6];
  const G = gap => 76 + gap * 64;
  return <figure className="op-figure">
    <Drawing w={340} h={194} label="Values 4, −2, 3, 1 as cells. Ticks between and around them are boundaries 0 to 4, with prefix totals P equal to 0, 4, 2, 5 and 6 written under the ticks. A bracket over −2 and 3 marks the range from boundary 1 to boundary 3. Arrows from P[1] = 4 and P[3] = 5 lead to P[3] − P[1] = 5 − 4 = 1.">
      <Markers id={id} />
      <Bracket x1={G(1) + 5} x2={G(3) - 5} y={36} label="[1, 3) holds −2 and 3" hue="blue" below={false} />
      {values.map((value, index) => <Cell key={index} x={G(index) + 5} y={44} w={54} h={42} value={fmt(value)} state={index === 1 || index === 2 ? 'entering' : ''} />)}
      {prefixes.map((prefix, gap) => {
        const hue = gap === 1 ? 'amber' : gap === 3 ? 'blue' : '';
        return <g key={gap}>
          <line x1={G(gap)} x2={G(gap)} y1="38" y2="94" className={`op-tick${hue === 'amber' ? ' is-open' : hue === 'blue' ? ' is-blue' : ''}`} />
          <text x={G(gap)} y="110" textAnchor="middle" className="t13 is-dim">{gap}</text>
          <text x={G(gap)} y="136" textAnchor="middle" className={`t15 is-bold${hue ? ` is-${hue}` : ''}`}>{prefix}</text>
        </g>;
      })}
      <text x="0" y="70" className="t13 is-dim">values</text>
      <text x="0" y="110" className="t13 is-dim">boundary</text>
      <text x="0" y="136" className="t13 is-dim">P</text>
      <Arrow id={id} d={`M${G(1)} 142 L${G(1) + 30} 163`} hue="amber" />
      <Arrow id={id} d={`M${G(3)} 142 L${G(3) - 30} 163`} hue="blue" />
      <text x="204" y="184" textAnchor="middle" className="t14 is-bold">P[3] − P[1] = 5 − 4 = 1</text>
    </Drawing>
    <figcaption>Values are cells; prefix totals sit on the ticks between them, so four values have five totals. P[3] = 4 − 2 + 3 = 5 counts everything before boundary 3, and P[1] = 4 counts everything before boundary 1. Subtracting cancels the shared 4 and leaves exactly the bracketed cells. P falls from 4 to 2, so with signed values the totals are not sorted, and binary search over them is not valid.</figcaption>
  </figure>;
}

function arcPath(xRight, xLeft, base, lift) {
  return `M${xRight} ${base} C${xRight} ${base - lift} ${xLeft} ${base - lift} ${xLeft} ${base}`;
}

/** §7 counting with a frequency map: matches as arcs back to earlier boundaries. */
export function PrefixFrequencyFigure() {
  const id = useId();
  const A = { values: [2, -1, 2, -1], prefixes: [0, 2, 1, 3, 2], need: [null, 1, 0, 2, 1], found: [null, 0, 1, 1, 1], arcs: [[0, 2], [1, 3], [2, 4]] };
  const GA = gap => 52 + gap * 64;
  const GB = gap => 52 + gap * 80;
  const hueB = ['', 'sand', 'blue', 'amber'];
  return <figure className="op-figure">
    <p className="op-panel-title">[2, −1, 2, −1] with k = 1</p>
    <Drawing w={330} h={198} label="Values 2, −1, 2, −1 between boundaries 0 to 4 with prefix totals 0, 2, 1, 3, 2. Arcs run from boundary 2 back to 0, labelled [0,2); from 3 back to 1, labelled [1,3); and from 4 back to 2, labelled [2,4). Under each boundary from 1 to 4 the needed earlier total is 1, 0, 2, 1 and the number found is 0, 1, 1, 1.">
      <Markers id={id} />
      {A.arcs.map(([left, right]) => <g key={left}>
        <Arrow id={id} d={arcPath(GA(right), GA(left), 60, 40)} hue="amber" />
        <text x={(GA(left) + GA(right)) / 2} y="22" textAnchor="middle" className="t13 is-amber">[{left},{right})</text>
      </g>)}
      {A.values.map((value, index) => <Cell key={index} x={GA(index) + 5} y={64} w={54} h={36} value={fmt(value)} />)}
      {A.prefixes.map((prefix, gap) => <g key={gap}>
        <line x1={GA(gap)} x2={GA(gap)} y1="58" y2="106" className="op-tick" />
        <text x={GA(gap)} y="122" textAnchor="middle" className="t13 is-dim">{gap}</text>
        <text x={GA(gap)} y="144" textAnchor="middle" className="t15 is-bold">{prefix}</text>
        {gap > 0 && <text x={GA(gap)} y="166" textAnchor="middle" className="t13 is-dim">{A.need[gap]}</text>}
        {gap > 0 && <text x={GA(gap)} y="188" textAnchor="middle" className={`t13 is-bold ${A.found[gap] ? 'is-amber' : 'is-faint'}`}>{A.found[gap]}</text>}
      </g>)}
      <text x="0" y="122" className="t13 is-dim">r</text>
      <text x="0" y="144" className="t13 is-dim">P</text>
      <text x="0" y="166" className="t13 is-dim">need</text>
      <text x="0" y="188" className="t13 is-dim">found</text>
    </Drawing>
    <ol className="op-steps">
      <li>r = 1: P = 2 needs an earlier 1. The map {'{0: 1}'} has none, so 0. Insert 2.</li>
      <li>r = 2: P = 1 needs 0, found once: [0,2). The map becomes {'{0: 1, 2: 1, 1: 1}'}.</li>
      <li>r = 3: P = 3 needs 2, found once: [1,3). Insert 3.</li>
      <li>r = 4: P = 2 needs 1, found once: [2,4). The final map is {'{0: 1, 2: 2, 1: 1, 3: 1}'}.</li>
    </ol>
    <p className="op-panel-title">[0, 0, 0] with k = 0</p>
    <Drawing w={330} h={200} label="Values 0, 0, 0 between boundaries 0 to 3, every prefix total 0. From boundary 1 one arc runs back to boundary 0; from boundary 2 two arcs run back to 0 and 1; from boundary 3 three arcs run back to 0, 1 and 2. The counts under boundaries 1, 2 and 3 are +1, +2 and +3.">
      {[1, 2, 3].flatMap(right => Array.from({ length: right }, (_, left) => <path key={`${left}-${right}`} d={arcPath(GB(right), GB(left), 84, 20 + (right - left) * 20)} className={`op-arc is-${hueB[right]}`} />))}
      {[0, 0, 0].map((value, index) => <Cell key={index} x={GB(index) + 5} y={88} w={70} h={36} value={value} />)}
      {[0, 1, 2, 3].map(gap => <g key={gap}>
        <line x1={GB(gap)} x2={GB(gap)} y1="82" y2="130" className="op-tick" />
        <text x={GB(gap)} y="146" textAnchor="middle" className="t13 is-dim">{gap}</text>
        <text x={GB(gap)} y="168" textAnchor="middle" className="t15 is-bold">0</text>
        {gap > 0 && <text x={GB(gap)} y="190" textAnchor="middle" className={`t13 is-bold is-${hueB[gap]}`}>+{gap}</text>}
      </g>)}
      <text x="0" y="146" className="t13 is-dim">r</text>
      <text x="0" y="168" className="t13 is-dim">P</text>
      <text x="0" y="190" className="t13 is-dim">found</text>
    </Drawing>
    <figcaption>Each arc is one counted subarray: it runs from the current right boundary back to an earlier boundary whose total is exactly P − k. In the upper drawing every lookup finds at most one match. In the lower one all totals are 0, so boundary 3 matches three earlier boundaries at once; arcs share the colour of their right boundary. A set would record only that 0 has been seen and would count 1 + 1 + 1 instead of 1 + 2 + 3 = 6.</figcaption>
  </figure>;
}
