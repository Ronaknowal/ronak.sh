import { Canvas, Figure, Key, L, R, T, ink } from './IkShared.jsx';
import { claimsOf, day, holdsOn, overwritten, status, texts } from '../../../data/knowledge-graph-model.js';

/* Drawings of the knowledge graph lesson. Every one fits the narrowest column (236 units). */

const W = s => s.length * 6.2;

export function ClaimFigure() {
  return <Figure id="claims"><Canvas label="The sentence Maya Chen left Cedar Labs in Porto for a job at Northwind Bank, below a small graph. From the entry Maya Chen, one arrow works_for goes to Cedar Labs, ended by 5 March 2024, and is stated by the word left, marked 1. A second arrow works_for goes to Northwind Bank, start not stated, and is stated by the words for a job at, marked 2." height={232} max={300}>
    {E => { const x = E - 98; return <g>
      <R x={2} y={62} w={66} h={26} c={ink.data} /><T x={35} y={79} c={ink.data} b>Maya Chen</T>
      <R x={x} y={12} w={96} h={26} c={ink.neutral} /><T x={x + 48} y={29} c={ink.text} b>Cedar Labs</T>
      <R x={x} y={112} w={96} h={26} c={ink.neutral} /><T x={x + 48} y={129} c={ink.text} b>Northwind Bank</T>
      <L c={ink.data} sw={2} p={[[35, 62], [35, 25], [x - 2, 25]]} /><L c={ink.data} sw={2} p={[[35, 88], [35, 125], [x - 2, 125]]} />
      <T x={40} y={18} a="start" c={ink.data}>works_for</T><T x={102} y={18} a="start" c={ink.name} b>(1)</T><T x={40} y={50} a="start">ended by 5 March 2024</T>
      <T x={40} y={118} a="start" c={ink.data}>works_for</T><T x={102} y={118} a="start" c={ink.name} b>(2)</T><T x={40} y={150} a="start">start not stated</T>
      <T x={2} y={178} a="start">Maya Chen</T><T x={2 + W('Maya Chen ')} y={178} a="start" c={ink.name} b>left (1)</T><T x={2 + W('Maya Chen left (1) ')} y={178} a="start">Cedar Labs</T>
      <T x={2} y={196} a="start">in Porto</T><T x={2 + W('in Porto ')} y={196} a="start" c={ink.name} b>for a job at (2)</T><T x={2} y={214} a="start">Northwind Bank.</T>
    </g>; }}
  </Canvas></Figure>;
}

export function SchemaFigure() {
  const rows = [['plays_with', 'several'], ['works_for', 'several'], ['leads', 'one leader']];
  return <Figure id="schema"><Canvas label="A map of three types. Person to organisation: works_for, several at a time; leads, one leader for each organisation; plays_with, several. Organisation to city: based_in, one city at a time. Person to city: born_in, one city, never changes." height={214} max={300}>
    {E => { const o = E - 88; return <g>
      <R x={2} y={4} w={86} h={24} c={ink.data} /><T x={45} y={20} c={ink.data} b>person</T>
      <R x={o} y={96} w={86} h={24} c={ink.violin} /><T x={o + 43} y={112} c={ink.violin} b>organisation</T>
      <R x={2} y={188} w={86} h={24} c={ink.other} /><T x={45} y={204} c={ink.other} b>city</T>
      {rows.map(([r, n], i) => { const top = o + 70 - i * 26, y = 10 + i * 24; return <g key={r}><L c={ink.neutral} dash={n === 'several' ? undefined : '6 3'} p={[[88, y + 4], [top, y + 4], [top, 95]]} /></g>; })}
      <T x={92} y={10} a="start" c={ink.text}>plays_with: several</T><T x={92} y={34} a="start" c={ink.text}>works_for: several</T><T x={92} y={58} a="start" c={ink.text}>leads: one</T>
      <L c={ink.neutral} dash="6 3" p={[[o + 43, 120], [o + 43, 200], [90, 200]]} /><T x={o + 38} y={176} a="end" c={ink.text}>based_in: one</T>
      <L c={ink.neutral} dash="6 3" p={[[20, 28], [20, 187]]} /><T x={25} y={146} a="start" c={ink.text}>born_in: one</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'several can hold at once', line: true, c: ink.neutral }, { name: 'only one at a time', line: true, dash: '6 3', c: ink.neutral }]} /></Figure>;
}

export function PhraseFigure() {
  const rows = [['joined', 0], ['started at', 0], ['has been with', 0], ['took over as head of', 1], ['is linked with', 2]];
  const to = [['works_for', 34, ink.data], ['leads', 80, ink.violin], ['set aside', 112, ink.warn]];
  return <Figure id="phrases"><Canvas label="Five phrases of the texts. Joined, started at and has been with go to works_for. Took over as head of goes to leads. Is linked with fits no relation and is set aside." height={128} max={300}>
    {E => <g>{rows.map(([p, k], i) => <g key={p}><T x={2} y={16 + i * 24} a="start" c={ink.name}>{p}</T><L c={to[k][2]} dash={k === 2 ? '4 3' : undefined} p={[[W(p) + 7, 12 + i * 24], [E - 70, to[k][1] + (k === 0 ? (i - 1) * 4 : 0)]]} /></g>)}
      {to.map(([t, y, c]) => <g key={t}><R x={E - 68} y={y - 12} w={66} h={24} c={c} dash={c === ink.warn ? '4 3' : undefined} /><T x={E - 35} y={y + 4} c={c} b>{t}</T></g>)}</g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------ time bars */
const stateLook = { yes: { fill: ink.data, o: 0.9 }, possible: { fill: 'none', o: 1 }, disputed: { fill: ink.second, o: 0.3, dash: '3 2' } };
/** Runs of equal state between two days. */
export function runs(state, from, to) {
  const out = [];
  for (let t = from; t < to; t++) { const s = state(t), last = out[out.length - 1]; if (last && last[0] === s) last[2] = t + 1; else out.push([s, t, t + 1]); }
  return out;
}
function Bar({ y, segments, x, h = 13 }) {
  return <g>{segments.filter(([s]) => s !== 'no').map(([s, a, b]) => { const q = stateLook[s]; return <R key={`${s}${a}`} x={x(a)} y={y} w={Math.max(1.2, x(b) - x(a))} h={h} r={0} c={s === 'disputed' ? ink.second : ink.data} fill={q.fill} o={q.o} dash={q.dash} />; })}</g>;
}
export const barKey = (disputed = true) => <Key items={[{ name: 'certain', shape: 'square', c: ink.data }, { name: 'possible', shape: 'square', c: ink.data, hollow: true }, ...(disputed ? [{ name: 'the texts differ (broken edge)', shape: 'diamond', c: ink.second }] : [])]} />;

export const FROM = day('2023-05-01'), TO = day('2025-11-01');
/** Jobs of the data manager from the first `upTo` texts, and the day asked about. */
export function TimeBars({ upTo = 7, asked = null, overwrite = false, label }) {
  const claims = claimsOf('data', undefined, upTo), firms = ['Cedar Labs', 'Northwind Bank', 'Tidal Works'], one = overwritten(claims);
  return <Canvas label={label} height={164} max={300}>
    {E => { const x = t => 3 + (t - FROM) / (TO - FROM) * (E - 6); return <g>
      {['2024-01-01', '2025-01-01'].map(d => <g key={d}>{[14, 32, 68, 104].map((y, k) => <L key={y} plain c={ink.axis} dash="2 3" p={[[x(day(d)), y], [x(day(d)), y + (k ? 14 : 4)]]} />)}<T x={x(day(d))} y={10} c={ink.muted}>{d.slice(0, 4)}</T></g>)}
      {firms.map((f, i) => { const y = 32 + i * 36, own = claims.filter(c => c.relation === 'works_for' && c.second === f);
        const segments = overwrite ? (one && one.second === f ? [['yes', FROM, TO]] : []) : own.length ? runs(t => status(own, t), FROM, TO) : [];
        return <g key={f}><T x={3} y={y - 4} a="start" c={ink.text}>{f}</T><L plain c={ink.axis} p={[[3, y + 13], [E - 3, y + 13]]} /><Bar y={y} segments={segments} x={x} /></g>; })}
      {texts.map((t, i) => <L key={t.id} plain sw={i < upTo ? 2.4 : 1} c={i < upTo ? (t.id === 'd6' ? ink.violin : ink.name) : ink.axis} p={[[x(t.day), 128], [x(t.day), 136]]} />)}
      <T x={x(texts[0].day) - 3} y={147} a="start" c={ink.name}>d1</T><T x={x(texts[1].day) + 4} y={147} a="end" c={ink.name}>d2–d4</T><T x={x(texts[4].day)} y={160} c={ink.name}>d5</T><T x={x(texts[5].day) + 1} y={147} a="start" c={ink.violin}>d6</T><T x={x(texts[6].day)} y={147} c={ink.name}>d7</T>
      {asked !== null && [32, 68, 104, 122].map(y => <L key={y} plain sw={2.4} c={ink.text} p={[[x(asked), y - 1], [x(asked), y + (y === 122 ? 5 : 15)]]} />)}
    </g>; }}
  </Canvas>;
}
export function BarsFigure() {
  return <Figure id="bars"><TimeBars label="Jobs of the data manager after all seven texts. Cedar Labs: certain until 10 June 2023, possible until early March 2024. Northwind Bank: the texts differ between 4 March and 31 March 2024, certain in April until 20 April, possible until 1 September 2025. Tidal Works: possible before 2 September 2025, certain on that day, possible afterwards." />{barKey()}</Figure>;
}

export function ConflictFigure() {
  const a = day('2024-03-01'), b = day('2024-05-06'), start = { d3: [day('2024-03-04'), day('2024-03-11')], d5: [day('2024-04-01'), day('2024-04-02')] }, end = [day('2024-04-21'), day('2025-09-03')];
  return <Figure id="conflict"><Canvas label="March and April 2024, two readings of the job at Northwind Bank. If d3 is right about the start: possible from 4 March, certain from 10 March to 20 April. If d5 is right: nothing before 1 April, certain from 1 to 20 April. On 20 March the two readings give different answers, on 10 April the same." height={136} max={300}>
    {E => { const x = t => 3 + (t - a) / (b - a) * (E - 6), days = [['2024-03-20', 'differ'], ['2024-04-10', 'agree']]; return <g>
      {['d3', 'd5'].map((k, i) => { const y = 24 + i * 42; return <g key={k}><T x={3} y={y - 5} a="start" c={ink.text}>if {k} is right about the start</T><L plain c={ink.axis} p={[[3, y + 13], [E - 3, y + 13]]} />
        <Bar y={y} x={x} segments={runs(t => ({ certain: 'yes', possible: 'possible', no: 'no' })[holdsOn([...start[k], ...end], t)], a, b)} /></g>; })}
      {days.map(([d, w], i) => <g key={d}><L plain sw={2} c={ink.text} p={[[x(day(d)), 22], [x(day(d)), 53]]} /><L plain sw={2} c={ink.text} p={[[x(day(d)), 64], [x(day(d)), 94]]} /><T x={x(day(d))} y={108} c={ink.text}>{i ? '10 April' : '20 March'}</T><T x={x(day(d))} y={122} c={i ? ink.data : ink.second} b>{w}</T></g>)}
    </g>; }}
  </Canvas>{barKey(false)}</Figure>;
}

export function CasesFigure() {
  const rows = [['same', [0.2, 0.75], [0.2, 0.75], 'one fact'], ['more exact', [0.1, 0.75, 0.3], [0.2, 0.75], 'one fact'], ['copied', [0.2, 0.75], [0.2, 0.75], 'one source'], ['one after the other', [0.05, 0.42], [0.5, 0.95], 'two facts'], ['in conflict', [0.12, 0.75], [0.45, 0.75], 'choose or say so']];
  return <Figure id="cases"><Canvas label="Five pairs of reports as time bars. Same: two equal bars, one fact. More exact: the start of the upper bar is a range and the start of the lower bar lies inside it, one fact. Copied: the lower bar names the upper as its source, one source. One after the other: two bars without overlap, two facts. In conflict: the same end but starts that cannot both be right." height={256} max={300}>
    {E => <g>{rows.map(([name, a, b, out], i) => { const y = 14 + i * 50, x = v => 3 + v * (E - 6), c = i === 4 ? ink.second : ink.data; return <g key={name}><T x={3} y={y} a="start" c={ink.text} b>{name}</T><T x={E - 3} y={y} a="end">{out}</T>
      {a[2] && <R x={x(a[0])} y={y + 6} w={x(a[2]) - x(a[0])} h={9} r={0} c={ink.data} />}<R x={x(a[2] ?? a[0])} y={y + 6} w={x(a[1]) - x(a[2] ?? a[0])} h={9} r={0} c={ink.data} fill={ink.data} o={0.85} />
      <R x={x(b[0])} y={y + 19} w={x(b[1]) - x(b[0])} h={9} r={0} c={c} fill={c} o={i === 2 ? 0 : 0.5} dash={i === 2 ? '3 2' : undefined} />{i === 2 && <L c={ink.name} p={[[x(0.8), y + 23], [x(0.88), y + 23], [x(0.88), y + 10], [x(0.78), y + 10]]} />}</g>; })}</g>}
  </Canvas></Figure>;
}

export function LinkFigure() {
  return <Figure id="wrong-link"><Canvas label="Two people called Maya Chen. The data manager has the texts d1 to d5 and d7, the violinist has d6. A wrong link moves d6 from the violinist to the data manager. Then the data manager plays with the Porto Quartet, which is false, and the violinist has no texts left, so what was known is lost." height={150} max={300}>
    {E => { const h = E / 2, box = (x, y, t, c, dash) => <g key={`${t}${x}`}><R x={x} y={y} w={24} h={20} c={c} dash={dash} /><T x={x + 12} y={y + 14} c={c}>{t}</T></g>; return <g>
      <T x={3} y={12} a="start" c={ink.data} b>data manager</T><T x={E - 3} y={12} a="end" c={ink.violin} b>violinist</T>
      <R x={2} y={20} w={h - 8} h={78} c={ink.data} /><R x={h + 6} y={20} w={h - 8} h={78} c={ink.violin} />
      {['d1', 'd2', 'd3', 'd4', 'd5', 'd7'].map((t, i) => box(8 + (i % 3) * 29, 26 + Math.floor(i / 3) * 23, t, ink.data))}
      {box(8, 73, 'd6', ink.warn)}{box(h + 48, 73, 'd6', ink.violin, '3 3')}
      <L c={ink.warn} sw={2} p={[[h + 46, 83], [35, 83]]} />
      <T x={3} y={116} a="start" c={ink.warn}>false: plays in</T><T x={3} y={129} a="start" c={ink.warn}>a quartet</T><T x={E - 3} y={116} a="end" c={ink.warn}>lost: plays in</T><T x={E - 3} y={129} a="end" c={ink.warn}>a quartet</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Facts read, one column for each visit to an entry. */
export function Visits({ read, x, y, w, per, size }) {
  return <g>{read.map((facts, i) => { const cx = x + (i % per) * (w / per), cy = y + Math.floor(i / per) * (size * 5 + 6); return <g key={i}><L plain sw={1} c={ink.axis} p={[[cx, cy + size * 5 + 1], [cx + w / per - 2, cy + size * 5 + 1]]} />
    {facts.map((ok, j) => { const fy = cy + size * (4 - j), s = size - 1.6, fx = cx + (w / per - 2 - s) / 2; return ok ? <R key={j} x={fx} y={fy} w={s} h={s} r={0} sw={1} c={ink.neutral} /> : <g key={j}><R x={fx} y={fy} w={s} h={s} r={0} sw={1} c={ink.warn} fill={ink.warn} o={0.55} /><L plain sw={1.4} c={ink.text} p={[[fx, fy], [fx + s, fy + s]]} /></g>; })}</g>; })}</g>;
}
export function ReadingFigure() {
  const spread = [1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1], groups = [[1, 1, 1], [1, 0, 1], [1, 1, 1], [1, 1, 1], [1, 1, 0], [1, 1, 1], [1, 1, 1]], clump = [[1, 1, 1], [0, 0, 0], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]];
  const f = g => g.map(v => (Array.isArray(v) ? v : [v]).map(Boolean));
  return <Figure id="reading"><Canvas label="Fourteen minutes of reading spent in two ways. Single facts: twelve entries with one fact each, two of them wrong. By entry, up to three facts each: seven entries and 21 facts. If the errors are scattered, two facts in different entries are wrong. If they sit together, all three facts of one entry are wrong." height={194} max={300}>
    {E => <g>{[['single facts: 12 × 70 s', f(spread), 'errors here or there'], ['three per entry: 7 × 120 s', f(groups), 'errors scattered'], ['three per entry: 7 × 120 s', f(clump), 'errors together']].map(([t, r, n], i) => { const y = [12, 64, 134][i]; return <g key={n}><T x={3} y={y} a="start" c={ink.text} b>{t}</T><Visits read={r} x={3} y={y + (i ? -5 : -25)} w={E - 6} per={12} size={9} /><T x={3} y={y + (i ? 54 : 34)} a="start" c={ink.muted}>{n}</T></g>; })}</g>}
  </Canvas><Key items={[{ name: 'right', shape: 'square', c: ink.neutral, hollow: true }, { name: 'wrong (crossed)', shape: 'square', c: ink.warn }]} /></Figure>;
}
