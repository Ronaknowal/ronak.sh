import { flowNumber as f } from './LessonFlow.jsx';
import { Canvas, Figure, Key, Label, Schematic, ink, tx } from './RwkvShared.jsx';
import * as specs from './rwkv-drawing-specs.js';

/* Computation drawings: the layout data lives in rwkv-drawing-specs.js. */
const flow = (name, spec, caption) => <Figure name={name} caption={caption}><Schematic spec={spec} /></Figure>;

export const RwkvInputDrawing = () => flow('input-anatomy', specs.inputSpec(),
  'Cyan is given, amber is learned, violet is computed. The three matrices have different numbers, so one input can ask, describe itself and carry content at the same time.');
export const RwkvTranscriptDrawing = props => flow('transcript', specs.transcriptSpec(props),
  tx`$m$ is the largest score. A later record has no wire into this answer.`);
export const RwkvSummaryDrawing = props => flow('summary', specs.summarySpec(props),
  tx`$S$ has one row per key feature; $z$ adds up the keys themselves. Light grey marks memory saved by an earlier step.`);
export const RwkvChunkDrawing = props => flow('chunk', specs.chunkSpec(props),
  tx`Earlier chunks arrive only through the saved $S$ and $z$. Inside the chunk, a position reads itself and the positions before it.`);
export const RwkvWeightedDrawing = props => flow('weighted-branches', specs.weightedSpec(props),
  tx`Each pair holds a signed numerator and a positive total weight. The bonus $e^u$ touches only the answer; the retention $\lambda$ touches only what is saved.`);
export const RwkvDeltaDrawing = props => flow('delta', specs.deltaSpec(props),
  'The old memory reaches the final addition on its own wire. When the read already equals the target, the correction is zero.');
export const RwkvGooseDrawing = props => flow('goose', specs.gooseSpec(props),
  tx`Rows of $M$ are value coordinates and columns are address coordinates. Each outer product has its column and its row drawn.`);
export const RwkvRowGateDrawing = props => flow('row-retention', specs.rowGateSpec(props),
  tx`Third write of the running example: key $[1,1]$, value $-1$, query $[1,2]$. One gate multiplies a whole row of $S$. Nothing divides the final read.`);
export const RwkvMatrixBlockDrawing = () => flow('matrix-version', specs.matrixBlockSpec(),
  tx`The bonus $u$ changes only the matrix that is read now. The saved matrix uses the plain write.`);
export const RwkvGooseBlockDrawing = () => flow('goose-block', specs.gooseBlockSpec(),
  'One head is drawn. Six generated vectors each have their own shift and map. The first layer’s value is shared between layers at the same token; it is not saved for the next token.');
export const RwkvGooseChannelDrawing = () => flow('goose-channel', specs.gooseChannelSpec(),
  'Two cells grow to eight and return to two, the same fourfold ratio as the published block.');
export const RwkvObjectiveDrawing = () => flow('next-token-objective', specs.objectiveSpec(),
  'The real next token enters at the loss, after the scores exist. The dashed orange wire is the gradient.');
export const RwkvCollapsedHistoryDrawing = () => flow('indistinguishable-histories', specs.collapsedSpec(),
  tx`Every write here uses the key $[1,0]$. The saved numbers agree, so the separate values cannot be recovered.`);
export const RwkvSequenceCompressionDrawing = () => flow('sequence-compression', specs.compressionSpec(),
  tx`The values have their own matrix $F$. Every slot may take from every position, so a late token can reach an early slot unless those entries are zero.`);
export const RwkvClassifierDrawing = () => flow('classifier', specs.classifierSpec(),
  'Small grids are cut-outs: 8 of 16 feature columns and 5 of the rows are drawn. The true class reaches only the loss.');
export const RwkvScaleDrawing = () => flow('stable-scale', specs.scaleSpec(),
  tx`The two factors multiply the old pair and the current pair. The signed numerator itself is never logged; $p$ measures only the size of the weights.`);
export const RwkvFeatureDrawing = ({ random = false }) => (random
  ? flow('random-features', specs.randomFeatureSpec(), 'More random directions make the estimate steadier. Dividing two estimates is a separate step with its own error.')
  : flow('feature-map', specs.featureSpec(), tx`Weights $3$ and $6$ give $(3\cdot 0+6\cdot 10)/9=20/3$.`));
export const RwkvBoundaryDrawing = () => flow('complete-boundary', specs.boundarySpec(),
  tx`Keys and queries are those of the four-write example; each value is the average of the current and the last input. Dropping the cells above the cut changes both later outputs.`);

export function RwkvBlockDrawing() {
  return <Figure name="block" caption="Drawn for the 16-wide model of section 8. Light-grey cells are saved for the next token: the time shift, a, b, p and the channel shift. Strips show half of their cells.">
    <p className="rwkv-panel-title">Time mixing</p><Schematic spec={specs.timeMixSpec()} />
    <p className="rwkv-panel-title">Channel mixing, fed by the result above</p><Schematic spec={specs.channelMixSpec()} />
  </Figure>;
}
export function RwkvGradientDrawing() {
  return <Figure name="read-credit" caption="Each dashed orange value says how much the loss changes when that number grows slightly. Both the numerator and the total weight receive one.">
    <p className="rwkv-panel-title">Forward</p><Schematic spec={specs.creditForwardSpec()} />
    <p className="rwkv-panel-title">Backward</p><Schematic spec={specs.creditBackwardSpec()} />
  </Figure>;
}

/* ------------------------------------------------------------ plots and geometry */

const line = (x1, y1, x2, y2, colour, extra = {}) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} {...extra} />;

const decays = [[0.5, '#7dd5e9', undefined], [0.9, '#e4b752', '7 4'], [0.99, '#c7a5ee', undefined]];
export function RwkvDecayDrawing() {
  return <Figure name="decay-timescales" caption="Each dot marks the half-life, where half of the old contribution is left.">
    <Canvas label="How much of one stored contribution is left after 0 to 140 later updates, for retention .5, .9 and .99" maxWidth={720}>{({ width, fs }) => {
      const left = 3.2 * fs, right = width - 2 * fs, top = 2.2 * fs, bottom = top + Math.max(150, 11 * fs);
      const x = age => left + (right - left) * age / 140, y = share => bottom - (bottom - top) * share;
      return { height: bottom + 3.4 * fs, content: <>
        {line(left, top, left, bottom, ink.axis)}{line(left, bottom, right, bottom, ink.axis)}
        {line(left, y(0.5), right, y(0.5), ink.axis, { strokeDasharray: '3 4' })}
        {[0, 0.5, 1].map(v => <Label key={v} x={left - 0.5 * fs} y={y(v) + 0.35 * fs} fs={fs} anchor="end">{v}</Label>)}
        {[0, 70, 140].map(v => <Label key={v} x={x(v)} y={bottom + 1.4 * fs} fs={fs}>{v}</Label>)}
        <Label x={left - 0.5 * fs} y={fs} fs={fs} anchor="start">share left</Label>
        <Label x={(left + right) / 2} y={bottom + 2.8 * fs} fs={fs}>later updates</Label>
        {decays.map(([rate, colour, dash]) => <g key={rate}>
          <polyline points={Array.from({ length: 141 }, (_, age) => `${x(age).toFixed(1)},${y(rate ** age).toFixed(1)}`).join(' ')} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />
          <circle cx={x(Math.log(0.5) / Math.log(rate))} cy={y(0.5)} r="4.5" fill={colour} stroke={ink.ground} strokeWidth="1.5" />
        </g>)}
      </> };
    }}</Canvas>
    <Key items={decays.map(([rate, colour, dash]) => ({ colour, dash, name: `λ = ${rate}: half-life ${f(Math.log(0.5) / Math.log(rate), 1)} ${rate === 0.5 ? 'update' : 'updates'}` }))} />
  </Figure>;
}

function Arrow({ x1, y1, x2, y2, colour, width = 2.2, dash }) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / length, uy = (y2 - y1) / length;
  return <g>
    {line(x1, y1, x2 - 7 * ux, y2 - 7 * uy, colour, { strokeWidth: width, strokeDasharray: dash })}
    <path d={`M${x2},${y2} L${x2 - 10 * ux - 5 * uy},${y2 - 10 * uy + 5 * ux} L${x2 - 10 * ux + 5 * uy},${y2 - 10 * uy - 5 * ux} Z`} fill={colour} />
  </g>;
}

/** Unit address directions of the sensor memory and one movable query. */
export function RwkvAddressDrawing({ query }) {
  const angle = query * Math.PI / 180;
  return <Figure name="address">
    <Canvas label={`Sensor A points right, sensor B points up, and the query points at ${query} degrees on the same unit circle`} maxWidth={420}>{({ width, fs }) => {
      const radius = Math.min(width / 2 - 2.5 * fs, 9 * fs);
      const cx = width / 2, cy = radius + 2 * fs;
      return { height: cy + radius + 0.6 * fs, content: <>
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={ink.axis} />
        <Arrow x1={cx} y1={cy} x2={cx + radius} y2={cy} colour={ink.input} />
        <Arrow x1={cx} y1={cy} x2={cx} y2={cy - radius} colour={ink.param} />
        <Arrow x1={cx} y1={cy} x2={cx + 0.82 * radius * Math.cos(angle)} y2={cy - 0.82 * radius * Math.sin(angle)} colour="#fff" dash="5 4" />
        <Label x={cx + radius + 0.9 * fs} y={cy + 0.35 * fs} fs={fs} fill={ink.input}>A</Label>
        <Label x={cx} y={cy - radius - 0.6 * fs} fs={fs} fill={ink.param}>B</Label>
      </> };
    }}</Canvas>
    <Key items={[{ colour: ink.input, name: 'address of sensor A' }, { colour: ink.param, name: 'address of sensor B' }, { colour: '#fff', dash: '5 4', name: 'query' }]} />
  </Figure>;
}

export function RwkvReflectionDrawing() {
  const panels = [['Swap', 1], ['Swap, then halve', 0.5]];
  return <Figure name="reflection" caption="One grid step is one unit in both panels. Halving changes the length of the result and keeps its direction.">
    <div className="flow-columns-2">{panels.map(([name, scale]) => <div key={name}>
      <p className="rwkv-panel-title">{name}</p>
      <Canvas label={`${name}: the input (3, 8) becomes (${8 * scale}, ${3 * scale})`} maxWidth={300}>{({ width, fs }) => {
        const left = 1.8 * fs, unit = Math.min((width - left - 8) / 8.6, 24);
        const x = v => left + unit * v, y = v => 8 + unit * (8.4 - v);
        return { height: y(0) + 1.8 * fs, content: <>
          {Array.from({ length: 9 }, (_, i) => <g key={i}>{line(x(i), y(0), x(i), y(8), '#2c2a27')}{line(x(0), y(i), x(8), y(i), '#2c2a27')}</g>)}
          {[0, 4, 8].map(v => <Label key={`x${v}`} x={x(v)} y={y(0) + 1.4 * fs} fs={fs}>{v}</Label>)}
          {[4, 8].map(v => <Label key={`y${v}`} x={x(0) - 0.5 * fs} y={y(v) + 0.35 * fs} fs={fs} anchor="end">{v}</Label>)}
          <Arrow x1={x(0)} y1={y(0)} x2={x(3)} y2={y(8)} colour={ink.input} />
          <Arrow x1={x(0)} y1={y(0)} x2={x(8 * scale)} y2={y(3 * scale)} colour={ink.computed} />
        </> };
      }}</Canvas>
      <Key items={[{ colour: ink.input, name: 'input (3, 8)' }, { colour: ink.computed, name: `result (${8 * scale}, ${3 * scale})` }]} />
    </div>)}</div>
  </Figure>;
}

export function RwkvRetNetRotationDrawing() {
  return <Figure name="position-rotation" caption="Both arrows have length 1, so their dot product is the cosine of the angle between them.">
    <Canvas label="A key at 0 degrees and a query rotated by 60 degrees on one unit circle" maxWidth={420}>{({ width, fs }) => {
      const radius = Math.min(width / 2 - 8, 9 * fs);
      const cx = width / 2, cy = radius + 8, c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3), arc = 0.36 * radius;
      return { height: cy + radius + 8, content: <>
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={ink.axis} />
        <path d={`M${cx + arc},${cy} A${arc},${arc} 0 0 0 ${cx + arc * c},${cy - arc * s}`} fill="none" stroke={ink.op} strokeWidth="1.6" />
        <Arrow x1={cx} y1={cy} x2={cx + radius} y2={cy} colour={ink.input} />
        <Arrow x1={cx} y1={cy} x2={cx + radius * c} y2={cy - radius * s} colour={ink.computed} />
        <Label x={cx + 0.64 * radius * Math.cos(Math.PI / 6)} y={cy - 0.64 * radius * 0.5 + 0.35 * fs} fs={fs}>60°</Label>
      </> };
    }}</Canvas>
    <Key items={[{ colour: ink.input, name: 'key, no rotation' }, { colour: ink.computed, name: 'query, rotated by its position' }]} />
  </Figure>;
}

const groups = [['360 rows in the file', 0, 360, ink.input], ['330 different paths', 0, 330, ink.computed], ['30 repeated copies', 330, 360, '#8d877c'], ['220 to fit', 0, 220, ink.param], ['50 to choose the epoch', 220, 270, '#83b4e8'], ['60 for the final check', 270, 330, ink.credit]];
export function RwkvSplitDrawing() {
  return <Figure name="group-split" caption="Bar lengths are counts on one scale. The copies are removed before the split, so no path appears in two groups.">
    <Canvas label="360 rows contain 330 different paths and 30 copies; the 330 paths split into 220, 50 and 60" maxWidth={720}>{({ width, fs }) => {
      const step = 3.1 * fs, x = v => 2 + (width - 4) * v / 360;
      return { height: groups.length * step + 2, content: groups.map(([name, from, to, colour], i) => {
        const end = x(from) > width * 0.45;
        return <g key={name}>
          <Label x={end ? x(to) : x(from)} y={i * step + 1.1 * fs} fs={fs} anchor={end ? 'end' : 'start'} fill={colour}>{name}</Label>
          <rect x={x(from)} y={i * step + 1.55 * fs} width={x(to) - x(from)} height={0.9 * fs} fill={colour} />
        </g>;
      }) };
    }}</Canvas>
  </Figure>;
}

/** Saved numbers per layer drawn as grids, then total bytes as bars on one scale. */
export function RwkvCacheDrawing({ positions, bars }) {
  const shape = (id, rows, columns, title, note) => ({ id, role: 'state', title, note, small: true, titleWidth: 12, cells: Array.from({ length: rows }, () => Array(columns).fill('')) });
  const shown = Math.min(positions, 6);
  const store = (id, name) => (positions ? shape(id, shown, 4, name, `${positions} rows`) : { id, role: 'state', title: name, text: 'empty' });
  return <Figure name="cache-shapes" caption="The first two shapes keep their size. The key and value stores gain one row for every token; at most six rows are drawn. The bars share one scale, 0 to 192 MiB.">
    <Schematic spec={{ label: `Two fixed state shapes beside key and value stores with ${positions} rows`, edges: [], rows: [[shape('m', 4, 4, 'matrix head', '64 × 64'), shape('r', 5, 4, 'RWKV-4 slots', '5 × 512'), store('k', 'stored keys'), store('v', 'stored values')]] }} />
    <Canvas label="Total bytes of each kind of saved state" maxWidth={720}>{({ width, fs }) => {
      const step = 3.1 * fs;
      return { height: bars.length * step + 2, content: bars.map(([name, size, shownSize], i) => <g key={name}>
        <Label x={0} y={i * step + 1.1 * fs} fs={fs} anchor="start">{name}</Label>
        <Label x={width} y={i * step + 1.1 * fs} fs={fs} anchor="end" fill={ink.computed}>{shownSize}</Label>
        <rect x={0} y={i * step + 1.55 * fs} width={width} height={0.9 * fs} fill="#1c1b19" />
        <rect x={0} y={i * step + 1.55 * fs} width={Math.max(size ? 1 : 0, width * size / 192)} height={0.9 * fs} fill={ink.computed} />
      </g>) };
    }}</Canvas>
  </Figure>;
}
