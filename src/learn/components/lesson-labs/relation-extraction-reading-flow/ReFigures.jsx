import { Canvas, Figure, L, R, T, ink } from './ReShared.jsx';

/* Drawings of the relation extraction lesson. */

const CH = 6.1;
export const wide = text => text.length * CH;
/** A name or a word in its own box; x is the left edge, y the baseline. */
export function Box({ x, y, c = ink.line, b = false, dash, w, children, fill = ink.fill, tc }) {
  const width = w ?? wide(String(children)) + 8;
  return <g><R x={x} y={y - 11} w={width} h={16} c={c} dash={dash} fill={fill} /><T x={x + width / 2} y={y} c={tc ?? c} b={b}>{children}</T></g>;
}
/** Words set in lines of width E. Items are [text, colour, boxed]. Returns places and the last baseline. */
export function flowWords(items, E, { x0 = 2, y0 = 12, step = 21, gap = 5.5 } = {}) {
  let x = x0, y = y0;
  const placed = items.map(([text, c, box]) => {
    const w = wide(text) + (box ? 8 : 0);
    if (x > x0 && x + w > E - 1) { x = x0; y += step; }
    const at = { text, c, box, x, y, w };
    x += w + gap;
    return at;
  });
  return { placed, end: y };
}
export function Words({ items, E, ...options }) {
  return <g>{flowWords(items, E, options).placed.map((p, i) => (p.box ? <Box key={i} x={p.x} y={p.y} c={p.c}>{p.text}</Box> : <T key={i} x={p.x} y={p.y} a="start" c={p.c ?? ink.neutral}>{p.text}</T>))}</g>;
}
const plain = text => text.split(' ').map(w => [w]);

/* ------------------------------------------------ section 1 */

export function NoteFigure() {
  const names = ['Maya Chen', 'Cedar Labs', 'Porto', 'Northwind Bank'], short = ['Maya', 'Cedar', 'Porto', 'North.'];
  return <Figure id="note-pairs">
    <Canvas label="Four marked names. An arrow named left, number 1, runs from Maya Chen to Cedar Labs, an arrow named works_for, number 2, from Maya Chen to Northwind Bank. Porto has no arrow. Below, a table with every name as first span in the rows and as second span in the columns: of the twelve cells only Maya–Cedar holds a 1 and Maya–Northwind a 2; the others say none." height={218} max={300}>
      {E => { const right = E - 96, x0 = 92, w = Math.min(44, (E - x0 - 2) / 4); return <g>
        <Box x={2} y={48} c={ink.text}>Maya Chen</Box>
        <Box x={right} y={16} c={ink.text} w={94}>Cedar Labs</Box><Box x={right} y={48} c={ink.text} w={94}>Porto</Box><Box x={right} y={80} c={ink.text} w={94}>Northwind Bank</Box>
        <L c={ink.relation} sw={2} p={[[34, 36], [34, 13], [right - 2, 13]]} /><T x={(36 + right) / 2} y={26} c={ink.relation}>1 left</T>
        <L c={ink.relation} sw={2} p={[[34, 54], [34, 77], [right - 2, 77]]} /><T x={(36 + right) / 2} y={71} c={ink.relation}>2 works_for</T>
        <T x={2} y={106} a="start" c={ink.muted}>first ↓</T><T x={E - 2} y={106} a="end" c={ink.muted}>second →</T>
        {short.map((n, j) => <T key={n} x={x0 + (j + 0.5) * w} y={122}>{n}</T>)}
        {names.map((n, i) => <g key={n}><T x={2} y={140 + i * 22} a="start">{n}</T>
          {names.map((_, j) => { const mark = i === 0 && j === 1 ? '1' : i === 0 && j === 3 ? '2' : i === j ? '' : 'none'; return <g key={j}>
            {i !== j && <R x={x0 + j * w + 1} y={127 + i * 22} w={w - 2} h={19} c={mark === 'none' ? ink.axis : ink.relation} sw={mark === 'none' ? 1 : 2.4} fill={ink.fill} />}
            <T x={x0 + (j + 0.5) * w} y={140 + i * 22} c={mark === 'none' ? ink.muted : ink.relation} b={mark !== 'none'}>{mark}</T></g>; })}</g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function PathFigure() {
  return <Figure id="two-ways-between">
    <Canvas label="Maya Chen, who grew up in Porto, left Cedar Labs. Along the words, eight words and marks stand between the two names. Along the tree there is only one: left, with Maya Chen as its nsubj and Cedar Labs as its obj." height={134} max={300}>
      {E => { const mid = E / 2, a = 2, b = E - wide('Cedar Labs') - 10; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>along the words</T>
        <Words E={E} y0={31} items={[['Maya Chen', ink.first, true], ...plain(', who grew up in Porto , left'), ['Cedar Labs', ink.second, true]]} />
        <T x={2} y={85} a="start" c={ink.text} b>along the tree</T>
        <Box x={a} y={121} c={ink.first}>Maya Chen</Box><Box x={mid - 20} y={121} c={ink.relation} w={34} b>left</Box><Box x={b} y={121} c={ink.second}>Cedar Labs</Box>
        <L c={ink.neutral} p={[[mid - 21, 118], [a + wide('Maya Chen') + 10, 118]]} /><T x={(mid - 20 + a + wide('Maya Chen') + 8) / 2} y={104}>nsubj</T>
        <L c={ink.neutral} p={[[mid + 15, 118], [b - 1, 118]]} /><T x={(mid + 15 + b) / 2} y={104}>obj</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function HideFigure() {
  const rows = [
    ['everything', [['Carla Marsh', ink.first, true], ['founded'], ['Meadow Press', ink.second, true]]],
    ['names hidden', [['person', ink.first, true], ['founded'], ['company', ink.second, true]]],
    ['words hidden', [['Carla Marsh', ink.first, true], ['…', ink.muted], ['Meadow Press', ink.second, true]]],
    ['only the types', [['person', ink.first, true], ['…', ink.muted], ['company', ink.second, true]]],
  ];
  return <Figure id="what-is-shown">
    <Canvas label="One sentence, shown to a model in four ways. Everything: Carla Marsh founded Meadow Press. Names hidden: person founded company. Words hidden: Carla Marsh, a gap, Meadow Press. Only the types: person, a gap, company." height={166} max={300}>
      {E => <g>{rows.map(([name, items], i) => <g key={name}><T x={2} y={11 + i * 42} a="start" c={ink.text} b>{name}</T><Words E={E} y0={29 + i * 42} items={items} /></g>)}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function MarkFigure() {
  const mark = (first, second) => {
    const wrap = (name, kind, end, c) => [[`${end}`, c], [kind, c], [name, c, true], [end, c]];
    const items = [];
    for (const [text, id] of [['Maya Chen', 0], ['left'], ['Cedar Labs', 1], ['in'], ['Porto'], ['for'], ['a'], ['job'], ['at'], ['Northwind Bank', 2], ['.']]) {
      if (id === first) items.push(...wrap(text, '* person *', '@', ink.first));
      else if (id === second) items.push(...wrap(text, '^ company ^', '#', ink.second));
      else items.push([text]);
    }
    return items;
  };
  const panels = [[mark(0, 1), ['founded no', 'works_for no', 'left yes']], [mark(0, 2), ['founded no', 'works_for yes', 'left no']]];
  return <Figure id="same-sentence-two-questions">
    <Canvas label="The note marked twice. With the marks around Maya Chen and Cedar Labs, the vectors of the first at sign and the first number sign go to one yes-or-no question for each relation, and the right answers are founded no, works_for no, left yes. With the marks around Maya Chen and Northwind Bank the right answers are founded no, works_for yes, left no." height={E => panels.reduce((h, [items]) => h + flowWords(items, E).end + 76, 0) - 8} max={300}>
      {E => { let top = 0; return <g>{panels.map(([items, answers], i) => { const y = top, end = flowWords(items, E, { y0: y + 12 }).end; top = end + 64; return <g key={i}>
        <Words E={E} y0={y + 12} items={items} />
        <Box x={2} y={end + 25} c={ink.first} w={50}>first @</Box><Box x={56} y={end + 25} c={ink.second} w={50}>first #</Box>
        <L c={ink.neutral} p={[[108, end + 22], [E - 96, end + 22]]} />
        {answers.map((a, j) => { const yes = a.endsWith('yes'); return <T key={a} x={E - 92} y={end + 25 + (j - 0.5) * 14 + (j === 0 ? 0 : 0)} a="start" c={yes ? ink.relation : ink.muted} b={yes}>{a}</T>; })}
      </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function ListFigure() {
  const rows = [
    ['Maya Chen works for Cedar Labs.', 'label works_for: right', ink.relation, undefined],
    ['Maya Chen left Cedar Labs.', 'label works_for: wrong', ink.wrong, '5 3'],
    ['Maya Chen joined Northwind Bank.', 'no label: missed', ink.wrong, null],
  ];
  return <Figure id="labels-from-a-list">
    <Canvas label="A list holds one fact: Maya Chen works for Cedar Labs. A solid line leads to the sentence Maya Chen works for Cedar Labs, whose label is right. A dashed line leads to Maya Chen left Cedar Labs, whose label works_for is wrong. No line leads to Maya Chen joined Northwind Bank, which states works_for but gets no label: missed." height={170} max={300}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.list} b>the list</T>
        <R x={2} y={17} w={E - 4} h={18} c={ink.list} fill={ink.fill} /><T x={E / 2} y={29.5} c={ink.list}>Maya Chen, works_for, Cedar Labs</T>
        {rows.map(([text, say, c, dash], i) => { const y = 52 + i * 40; return <g key={text}>
          {dash !== null && <L c={c} sw={2} dash={dash} p={[[6 + i * 7, 36], [6 + i * 7, y + 8], [23, y + 8]]} />}
          <T x={26} y={y + 11} a="start" c={ink.text}>{text}</T><T x={26} y={y + 26} a="start" c={c} b>{say}</T></g>; })}
      </g>}
    </Canvas>
  </Figure>;
}
export function KeepFigure() {
  const rows = [['Lea Orth visited Volt Bikes.', 0.2], ['Lea Orth started Volt Bikes.', 0.7], ['Volt Bikes thanked Lea Orth.', 0.4]];
  return <Figure id="keep-the-best">
    <Canvas label="Three sentences about Lea Orth and Volt Bikes, for which the list says founded. Scores for founded: visited 0.2, set aside. Started 0.7, kept as a yes. Thanked 0.4, set aside." height={112} max={300}>
      {E => <g>{rows.map(([text, p], i) => { const y = 38 * i, kept = p === 0.7, w = E - 90; return <g key={text}>
        <T x={2} y={y + 11} a="start" c={kept ? ink.text : ink.neutral} b={kept}>{text}</T>
        <R x={2} y={y + 17} w={w} h={9} c={ink.axis} r={0} sw={1} /><R x={2} y={y + 17} w={w * p} h={9} r={0} c={ink.relation} fill={ink.relation} o={kept ? 0.7 : 0.25} />
        <T x={E - 2} y={y + 25} a="end" c={kept ? ink.relation : ink.muted} b={kept}>{p} {kept ? 'kept' : 'set aside'}</T></g>; })}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function FormsFigure() {
  const facts = [
    ['who left what', [['Maya Chen', 'left', 'Cedar Labs'], ['Cedar Labs', 'was left by', 'Maya Chen']]],
    ['what for', [['Maya Chen', 'left Cedar Labs for', 'a job at Northwind Bank'], ['Maya Chen', 'left for', 'a job']]],
  ];
  return <Figure id="facts-and-forms">
    <Canvas label="Two open facts of the note, each with two right forms. First fact: Maya Chen, left, Cedar Labs; or Cedar Labs, was left by, Maya Chen. Second fact: Maya Chen, left Cedar Labs for, a job at Northwind Bank; or Maya Chen, left for, a job." height={E => facts.reduce((h, [, forms]) => h + 30 + forms.reduce((q, f) => q + (flowWords(f.map(t => [t, ink.text, true]), E - 12, { x0: 8 }).end > 12 ? 45 : 24), 0), 0)} max={300}>
      {E => { let y = 0; return <g>{facts.map(([name, forms], i) => { const top = y; y += 20; const drawn = forms.map((f, j) => { const items = [[f[0], ink.first, true], [f[1], ink.relation, true], [f[2], ink.second, true]], at = y + 13, end = flowWords(items, E - 12, { x0: 8, y0: at }).end; y = end + 11; return <Words key={j} E={E - 12} x0={8} y0={at} items={items} />; }); y += 10; return <g key={name}>
        <T x={2} y={top + 11} a="start" c={ink.text} b>{`fact ${i + 1}: ${name}`}</T><R x={2} y={top + 16} w={E - 4} h={y - top - 22} c={ink.line} dash="4 3" />{drawn}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}
