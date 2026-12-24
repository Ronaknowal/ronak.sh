import { Canvas, Cells, Figure, Img, Key, L, Mark, Outline, R, T, Tc, ink, num } from './DocShared.jsx';

/* Drawings of the Document AI lesson. The invoice is the one drawn by invoices.py. */

const PICTURE = '/learn-code/document-ai/invoice.png', SIZE = [1240, 974];
const HEAD = [610, 192, 480, 182], SUMS = [670, 610, 500, 228];
const VALUES = { number: [910, 208, 993, 227], date: [910, 252, 1061, 271], sent: [910, 340, 1061, 359], subtotal: [1059, 626, 1150, 645], tax: [1076, 670, 1150, 689], total: [1059, 714, 1150, 733], balance: [1076, 758, 1150, 777], pay: [1059, 802, 1150, 821] };
const LABEL = [689, 713, 751, 733];

/** A piece of the invoice with outlines, in page pixels. */
function Piece({ x, y, w, view, marks = [], pad = 6 }) {
  const k = w / view[2], at = (px, py) => [x + (px - view[0]) * k, y + (py - view[1]) * k];
  return <g><Img x={x} y={y} w={w} h={view[3] * k} href={PICTURE} size={SIZE} view={view} />
    {marks.map(({ box, c, dash }) => { const [a, b] = at(box[0] - pad, box[1] - pad), [d, e] = at(box[2] + pad, box[3] + pad);
      return <Outline key={box.join()} p={[[a, b], [d, b], [d, e], [a, e]]} c={c} dash={dash} />; })}</g>;
}

/* ------------------------------------------------------------ opening and section 1 */

export function InvoiceFigure() {
  return <Figure id="docai-invoice">
    <Canvas label="An invented invoice from Tilsby Print Works to Millbrook Seed Library. Three line items add up to a subtotal of 122.50. Tax is 12.25 and the total 134.75. Below stand a previous balance of 45.25 and an amount due of 180.00, which is outlined. The block of totals is shown again, enlarged." max={400} height={E => E * SIZE[1] / SIZE[0] + Math.min(E, 300) * SUMS[3] / SUMS[2] + 14}>
      {E => <g><Piece x={0} y={1} w={E} view={[0, 0, ...SIZE]} pad={9} marks={[{ box: VALUES.pay, c: ink.bad, dash: '6 4' }]} />
        <Piece x={(E - Math.min(E, 300)) / 2} y={E * SIZE[1] / SIZE[0] + 11} w={Math.min(E, 300)} view={SUMS} marks={[{ box: VALUES.pay, c: '#b3341f', dash: '6 4' }]} /></g>}
    </Canvas>
    <p className="docai-caption-note">The outline marks what the program booked as the total. Below, the same totals enlarged. The invoice is invented and was drawn by our own program.</p>
  </Figure>;
}

export function FieldsFigure() {
  const good = key => ({ box: VALUES[key], c: '#0b6f8c' }), decoy = key => ({ box: VALUES[key], c: '#b3341f', dash: '6 4' });
  return <Figure id="docai-fields">
    <Canvas label="Two pieces of the invoice, enlarged. Solid outlines: invoice number 20417, invoice date 2026-10-05, subtotal 122.50, tax 12.25, total 134.75. Dashed outlines: delivery date 2026-10-02, previous balance 45.25, amount due 180.00. The due date has a label and no value." max={300} height={E => E * (HEAD[3] / HEAD[2] + SUMS[3] / SUMS[2]) + 12}>
      {E => <g><Piece x={0} y={1} w={E} view={HEAD} marks={[good('number'), good('date'), decoy('sent')]} />
        <Piece x={0} y={E * HEAD[3] / HEAD[2] + 10} w={E} view={SUMS} marks={[good('subtotal'), good('tax'), good('total'), decoy('balance'), decoy('pay')]} /></g>}
    </Canvas>
    <Key items={[{ name: 'solid: the value of a field we want', c: ink.box, line: true }, { name: 'dashed: same form, but not a field we want', c: ink.bad, line: true, dash: '6 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function ChargeFigure() {
  return <Figure id="docai-charge">
    <Canvas label="The totals block. From the label Total, the value 134.75 is 308 pixels across and 0 down, charge 308. The value 45.25 is 325 across and 25 down, charge 450. The value 180.00 is 308 across and 69 down, charge 653." max={300} height={E => E * SUMS[3] / SUMS[2] + 66}>
      {E => { const k = E / SUMS[2], h = SUMS[3] * k, rows = [['134.75', '308 + 5 ×  0', 308, ink.path], ['45.25', '325 + 5 × 25', 450, ink.muted], ['180.00', '308 + 5 × 69', 653, ink.muted]];
        const to = box => [(box[0] - SUMS[0] - 8) * k, ((box[1] + box[3]) / 2 - SUMS[1]) * k + 1], from = [(LABEL[2] - SUMS[0] + 8) * k, to(LABEL)[1]];
        return <g><Piece x={0} y={1} w={E} view={SUMS} marks={[{ box: LABEL, c: '#9a6a00' }, { box: VALUES.total, c: '#0b6f8c' }]} />
          <L p={[from, to(VALUES.total)]} c="#141311" sw={2} />
          <L p={[[(985 - SUMS[0]) * k, from[1]], [(985 - SUMS[0]) * k, to(VALUES.pay)[1]], to(VALUES.pay)]} c="#b3341f" sw={1.8} dash="5 4" />
          {rows.map(([text, sum, all, c], i) => <g key={text}><T x={46} y={h + 20 + 18 * i} a="end" c={c} b={i === 0}>{text}</T><T x={60} y={h + 20 + 18 * i} a="start" c={ink.neutral}>{sum}</T><T x={176} y={h + 20 + 18 * i} a="start" c={i ? ink.muted : ink.computed} b={i === 0}>{`= ${all}`}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function SumFigure() {
  const rows = [['word “134.75”', [1, 0, 2]], ['place in order', [0, 1, 0]], ['left edge 854', [1, 1, 0]], ['upper edge 407', [0, 2, 1]], ['right edge 927', [0, -1, 1]], ['lower edge 417', [1, 0, 0]]], w = 30, x = 112;
  return <Figure id="docai-sum">
    <Canvas label="Six vectors are added: word 1, 0, 2; place in the reading order 0, 1, 0; left edge 1, 1, 0; upper edge 0, 2, 1; right edge 0, minus 1, 1; lower edge 1, 0, 0. The sum is 3, 3, 4." max={260} height={158}>
      {() => <g>{rows.map(([name, v], i) => <g key={name}><T x={0} y={14 + 20 * i} a="start">{name}</T><Cells x={x} y={2 + 20 * i} w={w} h={17} c={i < 2 ? ink.line : ink.box} rows={[v.map(n => num(n))]} /></g>)}
        <L plain p={[[x, 126], [x + 3 * w, 126]]} c={ink.neutral} />
        <T x={0} y={144} a="start" c={ink.text} b>sum</T><Cells x={x} y={132} w={w} h={17} rows={[['3', '3', '4']]} /></g>}
    </Canvas>
  </Figure>;
}

export function OffsetFigure() {
  const spots = [['134.75', 299, 0], ['45.25', 312, 25], ['180.00', 299, 51]];
  const page = (E, y, ox, oy, title) => { const k = E / 1000, h = 88;
    const X = v => v * k, Y = v => y + 20 + v;
    return <g key={title}><T x={0} y={y + 11} a="start" c={ink.neutral}>{title}</T><R x={0} y={y + 17} w={E} h={h} c={ink.line} />
      <R x={X(ox)} y={Y(oy)} w={34} h={14} c={ink.helper} fill={ink.fill} /><T x={X(ox) + 17} y={Y(oy) + 10.6} c={ink.helper}>Total</T>
      {spots.map(([text, dx], i) => <g key={text}><R x={X(ox + dx)} y={Y(oy + 20 * i)} w={42} h={14} c={i ? ink.muted : ink.box} fill={ink.fill} /><T x={X(ox + dx) + 21} y={Y(oy + 20 * i) + 10.6} c={i ? ink.muted : ink.text}>{text}</T></g>)}
      <L p={[[X(ox) + 36, Y(oy) + 7], [X(ox + 299) - 2, Y(oy) + 7]]} c={ink.path} /></g>; };
  return <Figure id="docai-offsets">
    <Canvas label="The totals block at two places on the page. In the first, the value 134.75 starts at 854; in the second, at 370. From the label Total it is 299 to the right and 0 down both times." max={330} height={250}>
      {E => <g>{page(E, 0, 480, 20, 'one place: 134.75 starts at 854')}{page(E, 122, 71, 8, 'another: 134.75 starts at 370')}
        <T x={0} y={244} a="start" c={ink.path} b>+299 across both times</T></g>}
    </Canvas>
    <p className="docai-caption-note">Not to scale. The label is set about 85 units further left here than on the page, so that all numbers fit.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function PairFigure() {
  const agree = [[4, 0], [0, 2], [0, 1]], x = 96, w = 52;
  return <Figure id="docai-pairs">
    <Canvas label="Cells that agree between three true rows and two answered rows. Seed packets agrees in 4 cells with answer row 1. Catalogue agrees in 2 cells with answer row 2, Labels in 1. The best pairing takes 4 and 2, so 6 cells are right." max={260} height={92}>
      {() => <g>{['row 1', 'row 2'].map((t, j) => <T key={t} x={x + (j + 0.5) * w} y={24}>{t}</T>)}<T x={x + w} y={10} c={ink.text}>answer</T>
        {['Seed packets', 'Catalogue', 'Labels'].map((t, i) => <T key={t} x={0} y={42 + 20 * i} a="start">{t}</T>)}
        {agree.map((row, i) => row.map((v, j) => { const hit = i === j; return <g key={`${i}${j}`}><R x={x + j * w} y={30 + 20 * i} w={w} h={20} r={0} c={ink.line} fill={ink.fill} />{hit && <R x={x + j * w + 2} y={32 + 20 * i} w={w - 4} h={16} c={ink.path} sw={2} />}<T x={x + (j + 0.5) * w} y={44 + 20 * i} c={hit ? ink.text : ink.muted} b={hit}>{v}</T></g>; }))}</g>}
    </Canvas>
    <p className="docai-caption-note">Outlined: the pairing with the most agreeing cells, 4 + 2 = 6.</p>
  </Figure>;
}

/** One mark for each test layout: the F1 of one input minus the F1 of another. */
const place = (value, lo, hi, E) => 8 + (value - lo) / (hi - lo) * (E - 16);
export function TrainingsFigure({ rows, rule, clue }) {
  const lo = 0.4, hi = 1, bottom = rows.length * 62 + 6, say = v => v.toFixed(3).slice(1);
  return <Figure id="docai-trainings">
    <Canvas label={`Field F1 of each training on new layouts with known pieces. ${rows.map(r => `${r.name}: with 20 layouts ${r.few.map(say).join(', ')}; with 200 layouts ${r.many.map(say).join(', ')}`).join('. ')}. Rule ${say(rule)}, best single clue ${say(clue)}.`} max={300} height={bottom + 40}>
      {E => { const X = v => place(v, lo, hi, E);
        return <g><L plain p={[[X(clue), 0], [X(clue), bottom]]} c={ink.muted} dash="3 4" /><L plain p={[[X(rule), 0], [X(rule), bottom]]} c={ink.helper} dash="6 4" />
          {rows.map(({ name, few, many }, i) => { const y = 62 * i;
            return <g key={name}><T x={(X(clue) + X(rule)) / 2} y={y + 12} c={ink.text}>{name}</T>
              <L plain p={[[X(Math.min(...many)), y + 42], [X(Math.max(...many)), y + 42]]} c={ink.line} />
              {few.map(v => <Mark key={v} x={X(v)} y={y + 26} size={4} shape="triangle" c={ink.neutral} hollow />)}
              {many.map(v => <Mark key={v} x={X(v)} y={y + 42} size={4} c={ink.box} />)}</g>; })}
          <L plain p={[[X(lo), bottom], [X(hi), bottom]]} c={ink.axis} />
          {[0.4, 0.6, 0.8, 1].map(v => <Tc key={v} x={X(v)} y={bottom + 14} lo={0} hi={E}>{num(v, 1)}</Tc>)}<T x={E / 2} y={bottom + 32} c={ink.neutral}>field F1</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one training on 20 layouts', shape: 'triangle', c: ink.neutral, hollow: true }, { name: 'one training on 200 layouts', shape: 'circle', c: ink.box }, { name: 'the rule', c: ink.helper, line: true, dash: '6 4' }, { name: 'the best single clue', c: ink.muted, line: true, dash: '3 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function ChainFigure() {
  const box = (x, y, w, text, c) => <g key={text}><R x={x} y={y} w={w} h={20} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 13.6} c={ink.text}>{text}</T></g>;
  return <Figure id="docai-chain">
    <Canvas label="A chain of two sums. The line amounts 50.00, 60.00 and 12.50 add up to the subtotal 122.50. The subtotal plus the tax of 12.25 gives the total 134.75. The first sum tests the subtotal, the second the total." max={260} height={176}>
      {() => <g>{['50.00', '60.00', '12.50'].map((t, i) => box(i * 58, 2, 50, t, ink.line))}
        <L p={[[83, 24], [83, 62]]} /><T x={92} y={46} a="start" c={ink.computed}>first sum</T>
        {box(36, 64, 94, 'subtotal 122.50', ink.box)}{box(150, 64, 72, 'tax 12.25', ink.box)}
        <L p={[[83, 86], [83, 124]]} /><L plain p={[[186, 86], [186, 100], [83, 100]]} /><T x={92} y={116} a="start" c={ink.computed}>second sum</T>
        {box(40, 126, 86, 'total 134.75', ink.box)}<T x={0} y={168} a="start" c={ink.neutral}>only both together reach the total</T></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function RoutesFigure() {
  const step = (x, y, w, lines, c = ink.line) => <g key={lines.join()}><R x={x} y={y} w={w} h={8 + 14 * lines.length} c={c} fill={ink.fill} />{lines.map((t, i) => <T key={t} x={x + w / 2} y={y + 14.5 + 14 * i} c={ink.text}>{t}</T>)}</g>;
  return <Figure id="docai-routes">
    <Canvas label="Two routes from a page to a record. Left: OCR gives words and boxes, a model gives each word a tag, and the tagged words become the record. Right: a picture network reads the page and a decoder writes the record as a string with tags, which a small program turns into the record." max={260} height={212}>
      {E => { const w = (E - 16) / 2, r = w + 16, mid = [w / 2, r + w / 2];
        return <g>{step(E / 2 - 44, 2, 88, ['page picture'], ink.helper)}
          {mid.map(m => <L key={m} p={[[E / 2, 26], [m, 46]]} />)}
          {step(0, 48, w, ['OCR: words', 'and boxes'])}{step(r, 48, w, ['network reads', 'the picture'])}
          {mid.map(m => <L key={m} p={[[m, 86], [m, 102]]} />)}
          {step(0, 104, w, ['a tag for', 'each word'])}{step(r, 104, w, ['decoder writes', 'text with tags'])}
          <L p={[[mid[0], 142], [E / 2 - 18, 178]]} /><L p={[[mid[1], 142], [E / 2 + 18, 178]]} />
          {step(E / 2 - 34, 180, 68, ['record'], ink.computed)}</g>; }}
    </Canvas>
  </Figure>;
}
