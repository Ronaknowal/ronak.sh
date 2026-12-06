import { frequencies } from '../../../data/positional-encoding-models.js';
import { dot, softmax } from '../../../data/sequence-tensor-operations.js';
import { Arrow, Box, Canvas, Chain, Dial, Figure, Key, Label, Lines, ink, round, textWidth } from './PositionShared.jsx';

export const range = length => Array.from({ length }, (_, index) => index);
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/* ------------------------------------------------------------ 1. what is missing */

const arc = [[0, 0], [0.3, 0.75], [0.7, 0.95], [1, 0.15]];
export function JourneyFigure() {
  const layout = (width, fs) => {
    const wide = width > 46 * fs, panelW = wide ? (width - 3 * fs) / 2 : width, panelH = Math.min(0.5 * panelW, 14 * fs) + 5.4 * fs;
    return { wide, panelW, panelH, height: wide ? panelH : 2 * panelH + fs };
  };
  return <Figure><Canvas label="The same four visited points, A to D, make two opposite journeys when their position IDs are reversed." layout={layout}>
    {({ wide, panelW, panelH, fs }) => [0, 1].map(back => {
      const ox = wide ? back * (panelW + 3 * fs) : 0, oy = wide ? 0 : back * (panelH + fs);
      const left = ox + 5 * fs, right = ox + panelW - 4.6 * fs, top = oy + 4 * fs, bottom = oy + panelH - 2.4 * fs;
      const at = arc.map(([x, y]) => [left + x * (right - left), bottom - y * (bottom - top)]);
      const order = back ? [3, 2, 1, 0] : [0, 1, 2, 3];
      const spots = [[0, 1.6, 'middle'], [-0.8, -0.3, 'end'], [0, -0.9, 'middle'], [0, 1.6, 'middle']];
      return <g key={back}>
        <Label x={ox} y={oy + fs} fill={ink.text} weight={600}>{back ? 'D → C → B → A' : 'A → B → C → D'}</Label>
        {[0, 1, 2].map(i => {
          const [x1, y1] = at[order[i]], [x2, y2] = at[order[i + 1]], d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d];
          return <Arrow key={i} x1={x1 + 9 * u[0]} y1={y1 + 9 * u[1]} x2={x2 - 9 * u[0]} y2={y2 - 9 * u[1]} />;
        })}
        {at.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="6" fill={ink.input} />
          <Label x={x + spots[i][0] * fs} y={y + spots[i][1] * fs} anchor={spots[i][2]} fill={ink.input}>{`${'ABCD'[i]}, ID ${back ? 3 - i : i}`}</Label></g>)}
      </g>;
    })}
  </Canvas></Figure>;
}

const demoQ = [[1, 0], [0, 1], [1, 1]], demoV = [2, 6, 10];
const demoScores = demoQ.map(row => demoQ.map(other => dot(row, other)));
const demoOut = demoScores.map(row => dot(softmax(row), demoV));
export function PermutationFigure() {
  const names = ['A', 'B', 'C'];
  const group = (ids, link) => [
    { title: 'Q = K', values: ids.map(i => demoQ[i]), rows: ids.map(i => names[i]), role: 'input', link },
    { title: 'dot products', values: ids.map(i => ids.map(j => demoScores[i][j])), rows: ids.map(i => names[i]), cols: ids.map(i => names[i]), link: 'compare' },
    { title: 'output', values: ids.map(i => [demoOut[i]]), rows: ids.map(i => names[i]), link: 'softmax, mix' }];
  return <Figure><Chain label="Reordering the records A, B, C to C, A, B reorders the rows and columns of the score matrix and the output rows, and changes no number."
    groups={[group([0, 1, 2]), group([2, 0, 1], 'store the records as C, A, B')]} /></Figure>;
}

export function PrefixFigure() {
  return <Figure><Chain label="Causal prefix weights applied to the values 2, 6, 10 and to the same values reversed give different prefix means; a beginning marker returns one third at row 2."
    groups={[[
      { title: 'legal weights', values: [[1, '×', '×'], [0.5, 0.5, '×'], [1 / 3, 1 / 3, 1 / 3]], rows: ['row 0', 'row 1', 'row 2'] },
      { title: 'values', values: [[2, 10], [6, 6], [10, 2]], cols: ['forward', 'reversed'], role: 'input', join: '×' },
      { title: 'prefix means', values: [[2, 10], [4, 8], [6, 6]], cols: ['forward', 'reversed'], join: '=' }], [
      { title: 'row 2 weights', values: [[1 / 3, 1 / 3, 1 / 3]], link: null },
      { title: 'beginning marker', values: [[1], [0], [0]], role: 'input', join: '×' },
      { title: 'marker share', values: [[1 / 3]], join: '=' }]]} /></Figure>;
}

/** A numbered marker for the three places where position can enter a head. */
function Badge({ x, y, fs, n }) {
  return <g><circle cx={x} cy={y} r={0.85 * fs} fill={ink.param} />
    <text x={x} y={y + 0.36 * fs} textAnchor="middle" style={{ fill: '#15110a', fontWeight: 700 }}>{n}</text></g>;
}

/** One attention head with the three places where position can enter. */
export function EntryPointsFigure() {
  const layout = (width, fs) => {
    const w = Math.min(width, 44 * fs), h = 2.3 * fs, step = h + 2.5 * fs;
    return { w, h, rows: range(7).map(i => i * step), height: 6 * step + h + 0.4 * fs };
  };
  return <Figure>
    <Canvas label="One attention head. Position can be added to the input row, can turn the query and key, or can be added to the score." layout={layout}>
      {({ w, h, rows, fs }) => {
        const col = [w * 0.16, w * 0.5, w * 0.84], bw = w * 0.24, score = (col[0] + col[1]) / 2, sw = col[1] - col[0] + bw, half = w * 0.35;
        const down = (x, i, to = i + 1) => <Arrow x1={x} y1={rows[i] + h + 3} x2={x} y2={rows[to] - 3} />;
        const split = rows[0] + h + 0.9 * fs;
        return <g>
          <Box x={w / 2 - half - 1.1 * fs} y={rows[0] + 1} w={half} h={h} fs={fs} lines={['input row']} stroke={ink.input} colour={ink.input} />
          <Label x={w / 2} y={rows[0] + h / 2 + 0.35 * fs} anchor="middle" weight={700}>+</Label>
          <Box x={w / 2 + 1.1 * fs} y={rows[0] + 1} w={half} h={h} fs={fs} lines={['position row']} stroke={ink.param} colour={ink.param} strokeWidth={2.4} />
          <Badge x={w / 2 + 2.2 * fs + half} y={rows[0] + h / 2} fs={fs} n={1} />
          <path d={`M${w / 2},${rows[0] + h + 2} V${split} M${col[0]},${split} H${col[2]}`} stroke={ink.muted} strokeWidth="1.6" fill="none" />
          {col.map((x, i) => <g key={i}><Arrow x1={x} y1={split} x2={x} y2={rows[1] - 3} />
            <Box x={x - bw / 2} y={rows[1]} w={bw} h={h} fs={fs} lines={[['query', 'key', 'value'][i]]} stroke={ink.computed} colour={ink.computed} /></g>)}
          {[0, 1].map(i => <g key={i}>{down(col[i], 1)}
            <Box x={col[i] - bw / 2} y={rows[2]} w={bw} h={h} fs={fs} lines={['turn']} stroke={ink.param} colour={ink.param} strokeWidth={2.4} />{down(col[i], 2)}</g>)}
          <Badge x={score} y={rows[2] + h / 2} fs={fs} n={2} />
          <Box x={score - sw / 2} y={rows[3]} w={sw} h={h} fs={fs} lines={['query · key score']} stroke={ink.computed} colour={ink.computed} />
          {down(score, 3)}
          <Box x={score - sw / 2} y={rows[4]} w={sw} h={h} fs={fs} lines={['+ distance term']} stroke={ink.param} colour={ink.param} strokeWidth={2.4} />
          <Badge x={score + sw / 2 + 1.2 * fs} y={rows[4] + h / 2} fs={fs} n={3} />
          {down(score, 4)}
          <Box x={score - sw / 2} y={rows[5]} w={sw} h={h} fs={fs} lines={['softmax shares']} stroke={ink.computed} colour={ink.computed} />
          {down(score, 5)}{down(col[2], 1, 6)}
          <Box x={col[0] - bw / 2} y={rows[6]} w={col[2] - col[0] + bw} h={h} fs={fs} lines={['shares × values = output']} stroke={ink.computed} colour={ink.computed} />
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** The same head as a short strip, with one entry point marked. */
export function EntryStrip({ at, note }) {
  const boxes = [['input', 'row'], ['query', 'key'], ['score'], ['mixed', 'values']];
  const layout = (width, fs) => ({ height: 5.9 * fs, w: Math.min(width, 46 * fs) });
  return <Figure><Canvas label={`Where this method acts in the head: ${note}.`} layout={layout}>{({ w, fs }) => {
    const gap = Math.max(1.5 * fs, w * 0.06), bw = (w - 3 * gap) / 4, centre = at * (bw + gap) + bw / 2, half = textWidth(note, fs) / 2;
    return <g>
      {boxes.map((lines, i) => <g key={i}>
        <Box x={i * (bw + gap) + 2} y={2} w={bw - 4} h={3.1 * fs} fs={fs} lines={lines} stroke={i === at ? ink.param : ink.axis} colour={i === at ? ink.param : ink.muted} strokeWidth={i === at ? 2.8 : 1.2} />
        {i < 3 && <Arrow x1={(i + 1) * bw + i * gap + 1} y1={1.55 * fs} x2={(i + 1) * (bw + gap) - 1} y2={1.55 * fs} head={6} />}
      </g>)}
      <line x1={centre} x2={centre} y1={3.1 * fs + 5} y2={4.2 * fs} stroke={ink.param} strokeWidth="1.6" />
      <Label x={clamp(centre, half + 1, Math.max(half + 1, w - half - 1))} y={5.4 * fs} anchor="middle" fill={ink.param}>{note}</Label>
    </g>;
  }}</Canvas></Figure>;
}

/* ------------------------------------------------------------ 2. additive codes */

export function ShiftFigure() {
  const w = 0.1, a = 2 * w, code = t => [[Math.sin(t * w)], [Math.cos(t * w)]];
  return <Figure><Chain label="A two-by-two map that depends only on the shift of two positions turns the code of position 3 into the code of position 5."
    groups={[[
      { title: 'map for a shift of 2', values: [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]] },
      { title: 'code at 3', values: code(3), rows: ['sin', 'cos'], join: '×' },
      { title: 'code at 5', values: code(5), rows: ['sin', 'cos'], join: '=' }]]} /></Figure>;
}

export function ProjectionTermsFigure() {
  const x = [1, 2], y = [-0.5, 1], p = [0.2, 0], r = [0, 0.3], m = [[1, 0.5], [-0.25, 2]];
  const term = (a, b) => dot(a, m.map(row => dot(row, b)));
  const grid = [[term(x, y), term(x, r)], [term(p, y), term(p, r)]];
  return <Figure><Chain label="A projected comparison of content plus code splits into four products, whose sum is the full comparison."
    groups={[[
      { title: 'query side', values: [x, p], rows: ['content x', 'code p'], role: 'input' },
      { title: 'map M', values: m, role: 'param', join: '×' },
      { title: 'key side', values: [y, r], rows: ['content y', 'code r'], role: 'input', join: '×' }], [
      { title: 'the four products', values: grid, rows: ['content x', 'code p'], cols: ['content y', 'code r'], link: 'multiply each pair' },
      { title: 'their sum', values: [[grid.flat().reduce((a, b) => a + b, 0)]], join: '=' }]]} /></Figure>;
}

/* ------------------------------------------------------------ 3. rotation */

export function QuarterTurnFigure() {
  const layout = (width, fs) => { const r = Math.min(8 * fs, width / 2 - 6 * fs); return { r, cx: r + 5 * fs, cy: r + 2 * fs, height: 2 * r + 4 * fs }; };
  return <Figure><Canvas label="A quarter turn counterclockwise sends the arrow from 1, 0 to 0, 1 without changing its length." layout={layout}>
    {({ r, cx, cy, fs }) => {
      const u = r * 0.86, m = u * 0.45;
      return <g>
        <path d={`M${cx + m},${cy} A${m},${m} 0 0 0 ${cx},${cy - m}`} fill="none" stroke={ink.neutral} strokeDasharray="4 3" />
        <Dial cx={cx} cy={cy} r={r} unit={u} fs={fs} vectors={[{ v: [1, 0], name: '[1, 0]', colour: ink.input }, { v: [0, 1], name: '[0, 1]', colour: ink.computed }]} />
      </g>;
    }}
  </Canvas></Figure>;
}

export function CosineScoreFigure() {
  const layout = (width, fs) => {
    const w = Math.min(width, 48 * fs), top = 2.4 * fs, bottom = top + 10 * fs;
    return { left: 3 * fs, right: w - 1.4 * fs, top, bottom, height: bottom + 5 * fs };
  };
  return <Figure><Canvas label="Score against distance for a query and key that both start as 1, 0. The score is the cosine of the distance: it falls to minus 0.990 at distance 3 and rises to 0.960 at distance 6." layout={layout}>
    {({ left, right, top, bottom, fs }) => {
      const x = d => left + (right - left) * d / 12, y = v => (top + bottom) / 2 - v * (bottom - top) / 2;
      return <g>
        {[-1, 0, 1].map(v => <g key={v}><line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={ink.axis} strokeDasharray={v ? '2 5' : undefined} /><Label x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{round(v)}</Label></g>)}
        <polyline points={range(121).map(i => `${x(i / 10)},${y(Math.cos(i / 10))}`).join(' ')} fill="none" stroke={ink.computed} strokeWidth="2.2" />
        {[3, 6].map(d => <g key={d}><circle cx={x(d)} cy={y(Math.cos(d))} r="5" fill={ink.text} />
          <Label x={x(d)} y={d === 3 ? y(-1) + 1.6 * fs : y(1) - 0.9 * fs} anchor="middle" fill={ink.text}>{round(Math.cos(d), 3)}</Label></g>)}
        {[0, 3, 6, 9, 12].map(d => <Label key={d} x={x(d)} y={bottom + 3.1 * fs} anchor="middle" fill={ink.muted}>{d}</Label>)}
        <Label x={(left + right) / 2} y={bottom + 4.6 * fs} anchor="middle" fill={ink.muted}>distance in positions</Label>
      </g>;
    }}
  </Canvas></Figure>;
}

export function PairLayoutFigure() {
  const q = [0.8, -0.5, 0.3, 1.2], order = [0, 2, 1, 3], sub = '₀₁₂₃';
  const layout = (width, fs) => ({ w: Math.min(width, 44 * fs), top: 3.6 * fs, height: 3.6 * fs + 4 * 2.6 * fs });
  return <Figure><Canvas label="Coordinates 0, 1, 2, 3 are stored again in the order 0, 2, 1, 3, so each rotating pair now spans the two halves." layout={layout}>
    {({ w, top, fs }) => {
      const bw = Math.min(10.5 * fs, w * 0.36), h = 2.1 * fs, y = i => top + i * 2.6 * fs, colour = i => (i < 2 ? ink.input : ink.computed);
      return <g>
        <Lines x={bw / 2} y={fs} lines={['adjacent', 'pairs']} fs={fs} anchor="middle" /><Lines x={w - bw / 2} y={fs} lines={['half-split', 'pairs']} fs={fs} anchor="middle" />
        {order.map((from, to) => <Arrow key={to} x1={bw + 4} y1={y(from) + h / 2} x2={w - bw - 4} y2={y(to) + h / 2} colour={colour(from)} />)}
        {range(4).map(i => <g key={i}>
          <Box x={1} y={y(i)} w={bw} h={h} fs={fs} lines={[`q${sub[i]} = ${round(q[i])}`]} stroke={colour(i)} colour={colour(i)} />
          <Box x={w - bw - 1} y={y(i)} w={bw} h={h} fs={fs} lines={[`q${sub[order[i]]} = ${round(q[order[i]])}`]} stroke={colour(order[i])} colour={colour(order[i])} />
        </g>)}
      </g>;
    }}
  </Canvas></Figure>;
}

export function LinearReadFigure() {
  return <Figure><Chain label="Two turned key features give dot products 2 and minus 2 with the query feature. Weighted values 4 and minus 12 sum to minus 8, divided by the unturned mass 4 gives minus 2."
    groups={[[
      { title: 'turned key features', values: [[1, 1], [-1, -1]], rows: ['at 0', 'at π'], role: 'input' },
      { title: 'dot with [1, 1]', values: [[2], [-2]], link: 'dot' },
      { title: 'values', values: [[2], [6]], role: 'input', join: '×' },
      { title: 'signed parts', values: [[4], [-12]], join: '=' }], [
      { title: 'their sum', values: [[-8]], link: 'add' },
      { title: 'unturned mass 2 + 2', values: [[4]], join: '÷' },
      { title: 'result', values: [[-2]], join: '=' }]]} /></Figure>;
}

/* ------------------------------------------------------------ 4. distance terms */

export function SymmetricBiasFigure() {
  const at = order => order.map(i => order.map(j => -0.5 * Math.abs(i - j)));
  return <Figure><Chain label="The matrix of minus one half times the absolute distance is the same after the order of both its rows and columns is reversed."
    groups={[[
      { title: 'bias, recorded order', values: at([0, 1, 2, 3]), rows: ['0', '1', '2', '3'], cols: ['0', '1', '2', '3'] },
      { title: 'bias, reversed order', values: at([3, 2, 1, 0]), rows: ['3', '2', '1', '0'], cols: ['3', '2', '1', '0'], link: 'reverse' }]]} /></Figure>;
}

/* ------------------------------------------------------------ 6. the movement classifier */

const point = [0.64217, 0.32639];
const stemWeights = [[-0.495331, -0.086705], [-0.570011, 0.590334], [-0.334579, -0.713408]], stemBias = [0.470069, -0.111208, 0.073835];
export function StemFigure() {
  const scaled = point.map(v => 2 * v - 1);
  return <Figure><Chain label="One recorded point is scaled, multiplied by three of the 24 learned weight rows, and shifted by their biases."
    groups={[[
      { title: 'recorded x, y', values: point.map(v => [v]), role: 'input' },
      { title: 'scaled', values: scaled.map(v => [v]), link: '2x − 1' },
      { title: '3 of 24 learned rows', values: stemWeights.map((row, i) => [...row, stemBias[i]]), cols: ['x', 'y', 'bias'], role: 'param', link: 'weigh' },
      { title: '3 of 24 features', values: stemWeights.map((row, i) => [dot(row, scaled) + stemBias[i]]), link: 'add' }]]} /></Figure>;
}

/** Tensor widths of the one-block classifier, drawn to scale, top to bottom. */
export function ModelShapeFigure() {
  const slabs = [
    { n: 2, text: '45 points × 2', ink: ink.input }, { n: 24, text: '45 × 24 features', badge: '1' }, { n: 24, text: '+ attention', badge: '2, 3' },
    { n: 48, text: '48 wide, GELU' }, { n: 24, text: '+ 48-wide step' }, { n: 24, text: 'mean of 45 rows' }, { n: 15, text: '15 class scores' }];
  const layout = (width, fs) => ({ step: 3.7 * fs, w: Math.min(width, 46 * fs), height: 6 * 3.7 * fs + 2.2 * fs });
  return <Figure><Canvas label="The movement classifier from 45 points to 15 class scores. Two side lines carry the earlier features around the attention step and around the 48-wide step." layout={layout}>
    {({ step, w, fs }) => {
      const textW = textWidth('45 × 24 features', fs), lane = 2.4 * fs, full = Math.min(w - textW - lane - 1.6 * fs, 18 * fs), cx = lane + full / 2, h = 1.9 * fs, y = i => i * step;
      const side = i => cx - (slabs[i].n / 48) * full / 2;
      const around = (from, to) => <g key={from}>
        <path d={`M${side(from) - 2},${y(from) + 0.75 * h} H${0.5 * fs} V${y(to) + 0.28 * h} H${side(to) - 8}`} fill="none" stroke={ink.muted} strokeWidth="1.6" />
        <path d={`M${side(to) - 2},${y(to) + 0.28 * h} l-7,-4 v8 Z`} fill={ink.muted} /></g>;
      return <g>
        {around(1, 2)}{around(2, 4)}
        {slabs.map((slab, i) => <g key={i}>
          {i > 0 && <Arrow x1={cx} y1={y(i - 1) + h + 2} x2={cx} y2={y(i) - 2} head={6} />}
          <rect x={side(i)} y={y(i) + 1} width={(slab.n / 48) * full} height={h - 2} rx="3" fill={ink.fill} stroke={slab.ink || ink.computed} strokeWidth="1.8" />
          <Label x={lane + full + 1.2 * fs} y={y(i) + h / 2 + 0.35 * fs}>{slab.text}</Label>
          {slab.badge && <Label x={lane + full + 1.2 * fs} y={y(i) + h / 2 + 1.7 * fs} fill={ink.param}>entry {slab.badge}</Label>}
        </g>)}
      </g>;
    }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ 7. implementation */

export function RowGradientFigure() {
  return <Figure><Chain label="Position ID 7 is used twice, so the gradient of table row 7 is the sum of two derivatives; row 9 receives one and unused rows receive zero."
    groups={[[
      { title: 'derivative reaching each copied row', values: [[1, 2], [3, 4], [5, 6]], rows: ['ID 7', 'ID 7', 'ID 9'], role: 'backward', plain: true },
      { title: 'gradient of the table', values: [[4, 6], [5, 6], [0, 0]], rows: ['row 7', 'row 9', 'others'], role: 'backward', link: 'add by ID', plain: true }]]} /></Figure>;
}

export function PaddingFigure() {
  const packed = ['A0', 'A1', 'B0', 'B1'];
  return <Figure><Chain label="Left padding: only real records are numbered. Packed documents A and B: each record reads only itself and earlier records of its own document."
    groups={[[
      { title: 'one left-padded sequence', values: [['pad', 'pad', 'r', 's', 't'], ['no', 'no', 'yes', 'yes', 'yes'], ['×', '×', '0', '1', '2']], rows: ['record', 'real?', 'ID'], role: 'input', plain: true }], [
      { title: 'two packed documents: may the row read the column?', values: [['yes', '×', '×', '×'], ['yes', 'yes', '×', '×'], ['×', '×', 'yes', '×'], ['×', '×', 'yes', 'yes']], rows: packed, cols: packed, link: null, plain: true }]]} /></Figure>;
}

/* ------------------------------------------------------------ 8. longer contexts */

const commas = value => Math.round(value).toLocaleString('en-US');
export function WavelengthFigure() {
  const slow = [2 * Math.PI / frequencies(64, 10000)[31], 2 * Math.PI / frequencies(64, 500000)[31]];
  const panels = [{ name: 'fastest pair: one turn', bars: [2 * Math.PI, 2 * Math.PI], text: ['6.28', '6.28'] }, { name: 'slowest pair: one turn', bars: slow, text: slow.map(commas) }];
  const layout = (width, fs) => ({ panel: 9 * fs, w: Math.min(width, 50 * fs), height: 17.4 * fs });
  return <Figure><Canvas label="With base 10000 and base 500000 the fastest pair takes 6.28 positions per turn. The slowest takes 47,117 and 2,084,765 positions." layout={layout}>
    {({ panel, w, fs }) => panels.map((item, p) => <g key={p}>
      <Label x={0} y={p * panel + fs} fill={ink.text} weight={600}>{item.name}</Label>
      {item.bars.map((value, i) => { const y = p * panel + (2.5 + i * 2.8) * fs; return <g key={i}>
        <Label x={0} y={y + 0.2 * fs} fill={i ? ink.computed : ink.input}>{`base ${i ? '500000' : '10000'}: ${item.text[i]} positions`}</Label>
        <rect x={0} y={y + 0.75 * fs} width={Math.max(3, (w - 2) * value / Math.max(...item.bars))} height={0.65 * fs} fill={i ? ink.computed : ink.input} /></g>; })}
    </g>)}
  </Canvas></Figure>;
}

export function YarnRampFigure() {
  const turns = frequencies(64, 10000).map(w => 4096 * w / (2 * Math.PI)), paper = turns.map(t => clamp((t - 1) / 31, 0, 1)), library = range(32).map(i => 1 - clamp((i - 10) / 13, 0, 1));
  const layout = (width, fs) => { const w = Math.min(width, 50 * fs); return { left: 2 * fs, right: w - fs, top: fs, bottom: 13 * fs, height: 18.6 * fs }; };
  return <Figure>
    <Key items={[{ mark: 'line', colour: ink.input, name: 'paper: ramp over turns' }, { mark: 'line', colour: ink.computed, dash: '6 4', name: 'Transformers: ramp over pair index' }]} />
    <Canvas label="Share of the unchanged frequency kept by each of 32 pairs. Both rules keep all of it up to pair 10 and none of it from pair 23; between them they differ." layout={layout}>
      {({ left, right, top, bottom, fs }) => {
        const x = i => left + (right - left) * i / 31, y = v => bottom - v * (bottom - top);
        const span = (a, b, text) => <g><path d={`M${x(a)},${bottom + 1.9 * fs} v${0.5 * fs} H${x(b)} v${-0.5 * fs}`} fill="none" stroke={ink.neutral} />
          <Lines x={(x(a) + x(b)) / 2} y={bottom + 3.6 * fs} lines={['agree:', text]} fs={fs} anchor="middle" /></g>;
        return <g>
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} /><line x1={left} x2={left} y1={top} y2={bottom} stroke={ink.axis} />
          {[0, 1].map(v => <Label key={v} x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{v}</Label>)}
          <polyline points={paper.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={ink.input} strokeWidth="2.4" />
          <polyline points={library.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={ink.computed} strokeWidth="2.4" strokeDasharray="6 4" />
          {[0, 10, 23, 31].map(i => <Label key={i} x={x(i)} y={bottom + 1.5 * fs} anchor="middle" fill={ink.muted}>{i}</Label>)}
          <Label x={x(16.5)} y={bottom + 1.5 * fs} anchor="middle" fill={ink.muted}>pair</Label>
          {span(0, 10, 'kept')}{span(23, 31, '÷ 8')}
        </g>;
      }}
    </Canvas>
  </Figure>;
}

export function LlamaBandsFigure() {
  const rule = wave => { const u = clamp((8192 / wave - 1) / 3, 0, 1); return u + (1 - u) / 8; };
  const layout = (width, fs) => { const w = Math.min(width, 50 * fs); return { left: 3.4 * fs, right: w - 2 * fs, top: 3.4 * fs, bottom: 14 * fs, height: 17.6 * fs }; };
  return <Figure><Canvas label="Frequency multiplier against wavelength for the Llama 3.1 rule: 1 below 2048 positions, a blend up to 8192, and one eighth beyond." layout={layout}>
    {({ left, right, top, bottom, fs }) => {
      const x = wave => left + (right - left) * Math.log2(wave / 512) / 6, y = v => bottom - v * (bottom - top);
      return <g>
        {[2048, 8192].map(wave => <line key={wave} x1={x(wave)} x2={x(wave)} y1={top - 0.6 * fs} y2={bottom} stroke={ink.axis} strokeDasharray="3 4" />)}
        {[['kept', 1024], ['blended', 4096], ['÷ 8', 16384]].map(([text, wave]) => <Label key={text} x={x(wave)} y={top - 1.5 * fs} anchor="middle" fill={ink.text}>{text}</Label>)}
        <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} /><line x1={left} x2={left} y1={top} y2={bottom} stroke={ink.axis} />
        {[[1, '1'], [0.5, '1/2'], [0.125, '1/8']].map(([v, text]) => <Label key={text} x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{text}</Label>)}
        <polyline points={range(241).map(i => 512 * 2 ** (i / 40)).map(wave => `${x(wave)},${y(rule(wave))}`).join(' ')} fill="none" stroke={ink.computed} strokeWidth="2.4" />
        {[1024, 4096, 16384].map(wave => <circle key={wave} cx={x(wave)} cy={y(rule(wave))} r="4.5" fill={ink.text} />)}
        {[512, 2048, 8192, 32768].map(wave => <Label key={wave} x={x(wave)} y={bottom + 1.5 * fs} anchor="middle" fill={ink.muted}>{wave}</Label>)}
        <Label x={(left + right) / 2} y={bottom + 3.1 * fs} anchor="middle" fill={ink.muted}>wavelength in positions</Label>
      </g>;
    }}
  </Canvas></Figure>;
}

export function LongRopeFactorsFigure() {
  return <Figure><Chain label="LongRoPE divides every pair's frequency by its own searched factor."
    groups={[[{ title: 'frequencies', values: [['θ₀', 'θ₁', '…']], plain: true }, { title: 'searched factors', values: [['f₀', 'f₁', '…']], role: 'param', join: '÷', plain: true }, { title: 'used frequencies', values: [['θ₀/f₀', 'θ₁/f₁', '…']], join: '=', plain: true }]]} /></Figure>;
}

export function SearchObjectiveFigure() {
  const tokens = ['fact', 'text', 'text', 'text', 'ask', 'answer'], loss = [0.2, 0.1, 0.1, 0.1, 0.3, 2.4];
  const layout = (width, fs) => ({ w: Math.min(width, 46 * fs), top: 2 * fs, bottom: 13 * fs, height: 14.8 * fs });
  return <Figure><Canvas label="Invented token losses: five easy tokens between 0.1 and 0.3 and an answer token at 2.4. The all-token mean is 0.533." layout={layout}>
    {({ w, top, bottom, fs }) => {
      const bw = w / 6, y = v => bottom - v * (bottom - top) / 2.4, mean = y(3.2 / 6);
      return <g>
        <line x1={0} x2={5 * bw} y1={mean} y2={mean} stroke={ink.param} strokeDasharray="6 4" strokeWidth="2" />
        <Label x={0} y={mean - 0.8 * fs} fill={ink.param}>mean of all six: 0.533</Label>
        {loss.map((v, i) => <g key={i}><rect x={(i + 0.18) * bw} y={y(v)} width={0.64 * bw} height={bottom - y(v)} fill={i === 5 ? ink.computed : ink.frozen} />
          <Label x={(i + 0.5) * bw} y={bottom + 1.4 * fs} anchor="middle" fill={i === 5 ? ink.computed : ink.muted}>{tokens[i]}</Label></g>)}
        <Label x={5.5 * bw} y={top - 0.7 * fs} anchor="middle" fill={ink.computed}>2.4</Label>
        <line x1={0} x2={w} y1={bottom} y2={bottom} stroke={ink.axis} />
      </g>;
    }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ 9. coordinates for other tasks */

export function CacheSizeFigure() {
  const layout = (width, fs) => ({ w: Math.min(width, 44 * fs), height: 21.6 * fs });
  return <Figure><Canvas label="One layer stores eight key heads and eight value heads, each 4096 rows by 128 features. Thirty-two layers repeat this." layout={layout}>
    {({ w, fs }) => {
      const pw = (w - 3 * fs) / 2, hh = 1.75 * fs, back = 0.35 * fs, top = 1.8 * fs;
      return [0, 1].map(p => { const ox = p * (pw + 3 * fs) + 1; return <g key={p}>
        <Label x={ox} y={fs} fill={p ? ink.input : ink.computed} weight={600}>{p ? 'values' : 'turned keys'}</Label>
        {[1, 2].map(k => <path key={k} d={`M${ox + pw - 3 * back},${top + k * back} h${k * back} v${8 * hh} H${ox + k * back} v${-k * back}`} fill="none" stroke={ink.axis} />)}
        {range(8).map(i => <rect key={i} x={ox} y={top + i * hh} width={pw - 3 * back} height={hh} fill={ink.fill} stroke={p ? ink.input : ink.computed} />)}
        {[0, 7].map(i => <Label key={i} x={ox + 0.5 * fs} y={top + (i + 0.5) * hh + 0.35 * fs}>{`head ${i}`}</Label>)}
        <Lines x={ox} y={top + 8 * hh + 2.2 * fs} lines={['each head:', '4096 × 128']} fs={fs} fill={ink.muted} />
        <Label x={ox} y={top + 8 * hh + 4.8 * fs} fill={ink.muted}>32 layers</Label>
      </g>; });
    }}
  </Canvas></Figure>;
}

export function TimeFigure() {
  const layout = (width, fs) => ({ w: Math.min(width, 46 * fs), height: 11.2 * fs });
  return <Figure><Canvas label="Three events have even slots 0, 1, 2 but happen at 0, 1 and 20 seconds." layout={layout}>
    {({ w, fs }) => {
      const left = 0.8 * fs, right = w - 2.2 * fs, a = 3.4 * fs, b = 8.6 * fs, at = v => left + (right - left) * v;
      return <g>
        <Label x={0} y={fs} fill={ink.computed}>slot in the array</Label>
        <line x1={left} x2={right} y1={a} y2={a} stroke={ink.axis} /><line x1={left} x2={right} y1={b} y2={b} stroke={ink.axis} />
        {[0, 1, 20].map((t, i) => <g key={i}><line x1={at(i / 2)} y1={a} x2={at(t / 20)} y2={b} stroke={ink.axis} strokeDasharray="2 4" />
          <circle cx={at(i / 2)} cy={a} r="5" fill={ink.computed} /><circle cx={at(t / 20)} cy={b} r="5" fill={ink.input} />
          <Label x={at(i / 2)} y={a - 0.8 * fs} anchor="middle" fill={ink.computed}>{i}</Label></g>)}
        <Label x={0} y={b + 1.8 * fs} fill={ink.input}>0 s, 1 s</Label><Label x={right} y={b + 1.8 * fs} anchor="middle" fill={ink.input}>20 s</Label>
      </g>;
    }}
  </Canvas></Figure>;
}

function PatchGrid({ x, y, cell, fs, text, marked }) {
  return <g>{range(6).map(i => { const row = Math.floor(i / 3), column = i % 3; return <g key={i}>
    <rect x={x + column * cell} y={y + row * 2.9 * fs} width={cell} height={2.9 * fs} fill={ink.fill} stroke={ink.input} strokeWidth="1.2" />
    <Lines x={x + (column + 0.5) * cell} y={y + row * 2.9 * fs + 1.2 * fs} lines={text(i, row, column)} fs={fs} anchor="middle" /></g>; })}
    {marked.map(i => <rect key={`m${i}`} x={x + (i % 3) * cell + 1} y={y + Math.floor(i / 3) * 2.9 * fs + 1} width={cell - 2} height={2.9 * fs - 2} fill="none" stroke="#fff" strokeWidth="2.6" />)}</g>;
}
export function PatchFigure() {
  const layout = (width, fs) => ({ cell: Math.min(width / 3 - 2, 11 * fs), height: 6.3 * fs });
  return <Figure><Canvas label="Six patches in two rows of three. Patches 2 and 3 are neighbours in storage but sit at opposite ends of different rows." layout={layout}>
    {({ cell, fs }) => <PatchGrid x={2} y={2} cell={cell} fs={fs} marked={[2, 3]} text={(i, row, column) => [`patch ${i}`, `x${column}, y${row}`]} />}
  </Canvas></Figure>;
}
export function VideoFigure() {
  const layout = (width, fs) => { const wide = width > 46 * fs, cell = Math.min((wide ? (width - 3 * fs) / 2 : width) / 3 - 2, 10 * fs); return { wide, cell, height: (wide ? 1 : 2) * 8.6 * fs }; };
  return <Figure>
    <Canvas label="Two video frames of two rows and three columns. The marked patch is frame 1, row 1, column 0." layout={layout}>
      {({ wide, cell, fs }) => [0, 1].map(t => { const x = wide ? t * (3 * cell + 3 * fs) + 2 : 2, y = wide ? 0 : t * 8.6 * fs; return <g key={t}>
        <Label x={x} y={y + fs} weight={600}>{`frame t = ${t}`}</Label>
        <PatchGrid x={x} y={y + 1.8 * fs} cell={cell} fs={fs} marked={t ? [3] : []} text={(i, row, column) => [`h${row}`, `w${column}`]} /></g>; })}
    </Canvas>
    <Chain label="The marked patch has coordinates 1, 1, 0. Its three feature pairs turn by 1 times θ₀, 1 times θ₁ and 0 times θ₂."
      groups={[[{ title: 'marked patch', values: [['1'], ['1'], ['0']], rows: ['time t', 'row h', 'column w'], role: 'input', plain: true },
        { title: 'turn of each feature pair', values: [['1 × θ₀'], ['1 × θ₁'], ['0 × θ₂']], rows: ['pair 0', 'pair 1', 'pair 2'], link: 'one pair each', plain: true }]]} />
  </Figure>;
}
