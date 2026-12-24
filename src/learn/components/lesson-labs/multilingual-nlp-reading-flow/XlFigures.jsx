import { Canvas, C, Figure, Key, L, Mark, R, T, fixed, ink } from './XlShared.jsx';
import { floor, labelRows, wrongRows } from '../../../data/multilingual-nlp-results.js';

/* Drawings of the multilingual lesson. Language A or the source is amber, language B or a target is blue. */

function Box({ x, y, w, c = ink.line, lines }) {
  const top = y + (lines.length === 2 ? 15 : 21.5);
  return <g><R x={x} y={y} w={w} h={38} c={c} fill={ink.fill} />{lines.map((line, i) => <T key={line} x={x + w / 2} y={top + i * 13} c={ink.text}>{line}</T>)}</g>;
}

/* ------------------------------------------------------------ section 1 */
export function RoutesFigure() {
  const rows = [
    { name: '1. translate the new message', steps: [['b', 'Swahili', 'message'], ['tool', 'translate'], ['a', 'English', 'classifier']] },
    { name: '2. translate the sorted ones', steps: [['a', '4,000', 'sorted'], ['tool', 'translate'], ['b', 'Swahili', 'classifier']] },
    { name: '3. carry the classifier over', steps: [['b', 'Swahili', 'message'], ['tool', 'shared', 'encoder'], ['a', 'English', 'classifier']] },
  ];
  return <Figure id="routes"><Canvas max={300} height={228} label="Three routes from sorted English messages to a sorted Swahili message. One: translate the new message, then use the English classifier. Two: translate the sorted messages, then train a Swahili classifier. Three: give both languages to one shared encoder and use the classifier trained on English.">
    {E => rows.map((row, r) => { const y = r * 76, w = (E - 48) / 3; return <g key={row.name}>
      <T x={2} y={y + 11} a="start" c={ink.neutral} b>{row.name}</T>
      {row.steps.map(([kind, ...lines], i) => { const x = 2 + i * (w + 22); return <g key={i}>
        <Box x={x} y={y + 19} w={w} c={ink[kind] ?? ink.line} lines={lines} />
        {i < 2 && <L c={ink.neutral} p={[[x + w + 3, y + 38], [x + w + 19, y + 38]]} />}
      </g>; })}
    </g>; })}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */
export function TableFigure() {
  const rows = [['hotel', 'both'], ['gift', 'both'], ['2015', 'both'], ['poison', 'en'], ['present', 'en'], ['…', '']];
  const en = [['hotel', 0], ['gift', 1], ['2015', 2], ['poison', 3], ['present', 4]], de = [['Hotel', 0], ['Gift', 1], ['2015', 2]];
  return <Figure id="table"><Canvas max={320} height={176} label="One table with one row for each piece. English hotel and German Hotel point to the same row. English gift, a present, and German Gift, poison, also point to one row. The number 2015 is shared too. The English words poison and present have rows of their own.">
    {E => { const tx = E / 2 - 34, tw = 68, y = i => 32 + i * 23; return <g>
      <T x={2} y={14} a="start" c={ink.a} b>English</T><T x={E / 2} y={14} c={ink.neutral} b>one table</T><T x={E - 2} y={14} a="end" c={ink.b} b>German</T>
      {rows.map(([w, who], i) => <g key={w}><R x={tx} y={y(i) - 9} w={tw} h={18} r={0} c={who === 'both' ? ink.text : ink.line} fill={ink.fill} sw={who === 'both' ? 2 : 1.2} />
        {w === '…' ? <T x={E / 2} y={y(i) + 3} c={ink.muted}>…</T> : [0, 1, 2, 3, 4].map(k => <C key={k} x={tx + 11 + k * 11.5} y={y(i)} r={3 + ((i * 7 + k * 5) % 4) * 0.35} c={ink.neutral} fill={(i * 3 + k * 2) % 5 < 2 ? ink.neutral : ink.ground} sw={1.2} />)}</g>)}
      {en.map(([w, i]) => <g key={w}><T x={2} y={y(i) + 3.6} a="start" c={ink.a}>{w}</T><L c={ink.a} p={[[8 + w.length * 6.1, y(i)], [tx - 2, y(i)]]} /></g>)}
      {de.map(([w, i]) => <g key={w}><T x={E - 2} y={y(i) + 3.6} a="end" c={ink.b}>{w}</T><L c={ink.b} p={[[E - 8 - w.length * 6.1, y(i)], [tx + tw + 2, y(i)]]} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function GapFigure() {
  const batch = [['A', [1, 1, 0, 1]], ['B', [1, 0, 1, 1]], ['C', [0, 1, 1, 1]]];
  return <Figure id="gaps"><Canvas max={320} height={150} label="A batch of three texts in three languages, each with one hidden piece. All go through the same encoder and the same output layer, which guesses the hidden pieces.">
    {E => { const bx = 98, bw = E - 98 - 78; return <g>
      {batch.map(([name, cells], r) => { const y = 14 + r * 44; return <g key={name}>
        <T x={2} y={y + 13} a="start" c={ink.neutral}>{name}</T>
        {cells.map((on, i) => <g key={i}><R x={14 + i * 17} y={y} w={15} h={18} r={0} c={on ? ink.neutral : ink.warn} dash={on ? undefined : '3 2'} fill={ink.fill} />{!on && <T x={21.5 + i * 17} y={y + 13} c={ink.warn} b>?</T>}</g>)}
        <L c={ink.neutral} p={[[83, y + 9], [bx - 2, y + 9]]} /><L c={ink.neutral} p={[[bx + bw + 2, y + 9], [E - 62, y + 9]]} />
        <R x={E - 60} y={y} w={58} h={18} r={0} c={ink.warn} fill={ink.fill} /><T x={E - 31} y={y + 13} c={ink.text}>a guess</T>
      </g>; })}
      <R x={bx} y={6} w={bw} h={122} c={ink.text} fill={ink.fill} sw={2} />
      {['one', 'encoder', 'for all'].map((w, i) => <T key={w} x={bx + bw / 2} y={56 + i * 14} c={ink.text} b={i === 1}>{w}</T>)}
      <T x={2} y={146} a="start" c={ink.muted}>A, B, C: three languages</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 3 */
const eight = [[2, 1, 's'], [2, -1, 's'], [-2, 1, 'b'], [-2, -1, 'b']];
function Panel({ x, y, w, h, title, points, c, reach = 6, note }) {
  const px = v => x + w / 2 + v / reach * (w / 2 - 4), py = v => y + 17 + h / 2 - v / 2 * (h / 2 - 6);
  return <g><T x={x + w / 2} y={y + 10} c={c} b>{title}</T>
    <R x={x} y={y + 17} w={w} h={h} c={ink.axis} r={0} />
    <L plain c={ink.text} dash="4 3" p={[[px(0), y + 17], [px(0), y + 17 + h]]} />
    {points.map(([a, b, t], i) => <Mark key={i} x={px(a)} y={py(b)} shape={t === 's' ? 'circle' : 'square'} c={c} size={4.6} />)}
    <T x={x + w / 2} y={y + h + 30} c={ink.neutral}>{note}</T></g>;
}
const topicKey = [{ name: 'sport', shape: 'circle', c: ink.neutral }, { name: 'business', shape: 'square', c: ink.neutral }, { name: 'boundary learned in A: sport is where x is above 0', line: true, c: ink.text, dash: '4 3' }];
export function ShiftFigure() {
  const panels = [['A', eight, ink.a, '4 of 4 right'], ['B, moved by 3', eight.map(([a, b, t]) => [a + 3, b, t]), ink.b, '2 of 4 right'], ['B, centred', eight, ink.b, '4 of 4 right']];
  return <Figure id="shift"><Canvas max={420} height={E => (E > 380 ? 92 : 282)} label="Three pictures of four texts. In language A the boundary at x equals 0 separates sport from business. In language B all points lie 3 further along, so both business points fall on the sport side. After the mean of B is subtracted, all four are right again.">
    {E => panels.map(([title, points, c, note], i) => { const wide = E > 380, w = wide ? (E - 24) / 3 : E - 8; return <Panel key={title} x={wide ? 2 + i * (w + 10) : 4} y={wide ? 0 : i * 95} w={w} h={wide ? 56 : 52} title={title} points={points} c={c} note={note} />; })}
  </Canvas><Key items={topicKey} /></Figure>;
}
export function TurnFigure() {
  const back = eight.map(([a, b, t]) => [-a, -b, t]);
  const panels = [['B, turned', back, '0 of 4 right'], ['B, centred', back, '0 of 4 right'], ['B, turned back', eight, '4 of 4 right']];
  return <Figure id="turn"><Canvas max={420} height={E => (E > 380 ? 92 : 282)} label="Language B is language A turned by half a circle. All four texts lie on the wrong side. The mean is already at 0, so centring changes nothing. A turn learned from two known pairs puts all four on the right side.">
    {E => panels.map(([title, points, note], i) => { const wide = E > 380, w = wide ? (E - 24) / 3 : E - 8; return <Panel key={title} x={wide ? 2 + i * (w + 10) : 4} y={wide ? 0 : i * 95} w={w} h={wide ? 56 : 52} title={title} points={points} c={ink.b} note={note} />; })}
  </Canvas><Key items={topicKey} /></Figure>;
}

/* ------------------------------------------------------------ section 4 */
export function TwinFigure() {
  const words = ['the', 'coach', 'praised', 'the', 'keeper'], codes = ['417', '88', '2051', '417', '1310'], mixed = ['2051', '417', '1310', '88', '417'];
  return <Figure id="twin"><Canvas max={330} height={132} label="The sentence the coach praised the keeper, and the same sentence in the constructed twin: 417 88 2051 417 1310. Below, the control: the same five numbers in random order.">
    {E => { const long = [3, 5, 7, 3, 6], pad = (E - 4 - 24 * 6.2 - 12) / 5, wide = long.map(n => n * 6.2 + pad), at = i => 2 + wide.slice(0, i).reduce((a, b) => a + b + 3, 0); const line = (list, y, c, title) => <g><T x={2} y={y} a="start" c={c} b>{title}</T>{list.map((s, i) => <g key={i}><R x={at(i)} y={y + 6} w={wide[i]} h={20} r={0} c={c} fill={ink.fill} /><T x={at(i) + wide[i] / 2} y={y + 19.6} c={ink.text}>{s}</T></g>)}</g>;
      return <g>{line(words, 11, ink.a, 'A: English')}{line(codes, 56, ink.b, 'B: the constructed twin')}{line(mixed, 101, ink.b, 'control: B in random order')}</g>; }}
  </Canvas></Figure>;
}
const stars = [[-30, -22], [-12, -30], [16, -20], [30, 4], [8, 10], [-20, 14], [2, 30]], listed = [0, 3], extra = 4;
export function MapFigure() {
  const t = 2.1, turned = stars.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]);
  return <Figure id="map"><Canvas max={360} height={E => (E > 330 ? 118 : 226)} label="Two maps of words. In each map every word is a point near the words that share its neighbours. The map of B has the same pattern as the map of A, but turned. Two known pairs are joined by lines. Turning B until these two pairs meet also brings a word that is on no list, drawn as a ring, onto its partner.">
    {E => { const wide = E > 330, r = 40, at = wide ? [[E * 0.17, 62], [E * 0.5, 62], [E * 0.83, 62]] : [[58, 62], [E - 58, 62], [E / 2, 172]];
      const dots = (list, [cx, cy], c, off = 0) => list.map(([x, y], i) => <Mark key={i} x={cx + x + off} y={cy + y} shape={listed.includes(i) ? 'diamond' : 'circle'} hollow={i === extra} c={c} size={listed.includes(i) ? 4.4 : 3.6} />);
      return <g>{at.map(([x, y], i) => <C key={i} x={x} y={y} r={r} c={ink.axis} fill="none" sw={1} />)}
        {['A', 'B', 'B turned onto A'].map((s, i) => <T key={s} x={at[i][0]} y={at[i][1] - 47} c={i ? ink.b : ink.a} b>{s}</T>)}
        {listed.map(i => <L key={i} plain c={ink.text} dash="3 3" p={[[at[0][0] + stars[i][0], at[0][1] + stars[i][1]], [at[1][0] + turned[i][0], at[1][1] + turned[i][1]]]} />)}
        {dots(stars, at[0], ink.a)}{dots(turned, at[1], ink.b)}{dots(stars, at[2], ink.a, -2.6)}{dots(stars, at[2], ink.b, 2.6)}
      </g>; }}
  </Canvas><Key items={[{ name: 'known pair, on the list', shape: 'diamond', c: ink.neutral }, { name: 'word on no list', shape: 'circle', c: ink.neutral }, { name: 'follow this one: it is on no list either', shape: 'circle', hollow: true, c: ink.neutral }]} /></Figure>;
}
export function WrongFigure() {
  return <Figure id="wrong"><Lines xs={wrongRows.map(r => `${r.share}%`)} xName="wrong partners among 300 pairs" series={[{ name: 'rotation', c: ink.b, shape: 'circle', values: wrongRows.map(r => r.rotation) }, { name: 'listed words only', c: ink.base, shape: 'square', dash: '5 3', values: wrongRows.map(r => r.listed) }]} label={`Accuracy in B when some of 300 partners are wrong. ${wrongRows.map(r => `${r.share} percent wrong: rotation ${fixed(r.rotation, 1)}, listed words ${fixed(r.listed, 1)}`).join('; ')}.`} /></Figure>;
}
export function LabelsFigure() {
  return <Figure id="labels"><Lines xs={labelRows.map(r => r.n.toLocaleString('en-US'))} xName="labelled texts in B" series={[{ name: "A's labels, 100 pairs and B's labels", c: ink.b, shape: 'circle', values: labelRows.map(r => r.both) }, { name: "B's labels alone", c: ink.base, shape: 'square', dash: '5 3', values: labelRows.map(r => r.alone) }]} label={`Accuracy in B by number of labelled B texts. ${labelRows.map(r => `${r.n}: together ${fixed(r.both, 1)}, alone ${r.alone === null ? 'not possible' : fixed(r.alone, 1)}`).join('; ')}.`} /></Figure>;
}
/** Accuracy (0 to 100) for a row of settings. `at` rings one setting. */
export function Lines({ xs, xName, series, label, at }) {
  return <><Canvas max={360} height={184} label={label}>
    {E => { const px = i => 34 + i * (E - 50) / (xs.length - 1), py = v => 146 - v / 100 * 128; return <g>
      <T x={2} y={9} a="start" c={ink.muted}>% right in B</T>
      {[0, 20, 40, 60, 80, 100].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[28, py(v)], [E - 6, py(v)]]} /><T x={24} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      <L plain c={ink.base} dash="1.5 4" sw={1.8} p={[[28, py(floor)], [E - 6, py(floor)]]} />
      {at !== undefined && <L plain c={ink.text} sw={1} p={[[px(at), 16], [px(at), 146]]} />}
      {[...series].reverse().map(s => { const pts = s.values.map((v, i) => [px(i), py(v), v]).filter(p => p[2] !== null); return <g key={s.name}><L plain c={s.c} dash={s.dash} sw={2.2} p={pts.map(p => [p[0], p[1]])} />{pts.map(([x, y], i) => <Mark key={i} x={x} y={y} shape={s.shape} c={s.c} size={s.shape === 'square' ? 4.6 : 3.2} />)}</g>; })}
      {xs.map((x, i) => <T key={x} x={px(i)} y={161} c={i === at ? ink.text : ink.muted} b={i === at}>{x}</T>)}
      <T x={(E + 28) / 2} y={178} c={ink.muted}>{xName}</T>
    </g>; }}
  </Canvas><Key items={[...series.map(s => ({ name: s.name, shape: s.shape, c: s.c })), { name: `always the most common topic (${fixed(floor, 1)})`, line: true, c: ink.base, dash: '1.5 4' }]} /></>;
}

/* ------------------------------------------------------------ section 5 */
export function RereadFigure() {
  const rows = [['text we have', [['English', 188, ink.a, '188'], ['Swahili', 1, ink.b, '1']]], ['drawn for training', [['English', 4.81, ink.a, '4.8'], ['Swahili', 1, ink.b, '1']]], ['times each text is read', [['English', 1, ink.a, '1'], ['Swahili', 39.1, ink.b, '39']]]];
  return <Figure id="reread"><Canvas max={330} height={196} label="Three pairs of bars, each with its own scale. Text we have: English 188, Swahili 1. Drawn for training: English 4.8, Swahili 1. Times each text is read: English 1, Swahili 39.">
    {E => rows.map(([title, bars], r) => { const y = r * 66, top = Math.max(...bars.map(b => b[1])); return <g key={title}><T x={2} y={y + 10} a="start" c={ink.neutral} b>{title}</T>
      {bars.map(([name, v, c, text], i) => { const w = Math.max(1.5, v / top * (E - 92)); return <g key={name}><T x={2} y={y + 28 + i * 18} a="start" c={c}>{name}</T><R x={52} y={y + 19 + i * 18} w={w} h={11} r={0} c={c} fill={c} o={0.55} /><T x={58 + w} y={y + 28 + i * 18} a="start" c={ink.text}>{text}</T></g>; })}</g>; })}
  </Canvas></Figure>;
}
