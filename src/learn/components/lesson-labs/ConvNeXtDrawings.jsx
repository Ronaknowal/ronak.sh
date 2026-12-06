// Structure drawings for ConvNeXt & Modern CNN Designs. They follow the Deep Learning visual
// vocabulary (docs/teaching/deep-learning-beginner/visual-vocabulary.md): cyan supplied inputs,
// amber learned parameters, violet computed values, neutral white-outlined operations with the
// operation written inside, thick white outline for the traced element, dashed for masked.
// Every drawing is at most 336 units wide and renders at least 1:1 in a 349 px reading column
// (at most 1.3x its natural width), so its 13-unit labels never fall below 12 CSS px.
// Drawings made of independent panels draw each panel as its own SVG; the panels sit side by
// side when there is room and stack otherwise. Long notes live in HTML beside the drawing.
import { gelu } from '../../data/convnext-models.js';
import { flowNumber as f } from './LessonFlow.jsx';
import './convnext-flow.css';

const Label = ({ x, y, children, anchor = 'start', role = '', bold = false }) => <text x={x} y={y} textAnchor={anchor} className={`cnx-label cnx-${role || 'plain'}${bold ? ' cnx-bold' : ''}`}>{children}</text>;
/** A real subscript inside an SVG label (12 units, never smaller). */
const Sub = ({ children }) => <tspan baselineShift="-4" fontSize="12">{children}</tspan>;

function Wire({ x1, y1, x2, y2, dashed = false, head = true }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), length = 7, halfWidth = 4;
  const baseX = x2 - length * Math.cos(angle), baseY = y2 - length * Math.sin(angle);
  const points = `${baseX - halfWidth * Math.sin(angle)},${baseY + halfWidth * Math.cos(angle)} ${baseX + halfWidth * Math.sin(angle)},${baseY - halfWidth * Math.cos(angle)} ${x2},${y2}`;
  return <g><line x1={x1} y1={y1} x2={head ? baseX : x2} y2={head ? baseY : y2} className={dashed ? 'cnx-target-wire' : 'cnx-wire'}/>{head && <polygon points={points} className="cnx-arrowhead"/>}</g>;
}

function Grid({ x, y, rows, columns, cell = 12, role = 'computed', values, selected = [], dashedSelected = [], mask, digits = 3, blankZero = false }) {
  return <g>{Array.from({ length: rows * columns }, (_, index) => {
    const row = Math.floor(index / columns), column = index % columns;
    const hidden = mask && !mask[row][column];
    const value = values ? values[index] : null;
    return <g key={index}><rect x={x + column * cell} y={y + row * cell} width={cell} height={cell} className={`cnx-svg-cell cnx-cell-${role}${hidden ? ' cnx-masked' : ''}`}/>
      {values && !(blankZero && value === 0) && <text x={x + (column + .5) * cell} y={y + (row + .5) * cell + 4.5} textAnchor="middle" className="cnx-cell-text">{f(value, digits)}</text>}
      {hidden && <path d={`M ${x + column * cell + cell * .3},${y + row * cell + cell * .3} l ${cell * .4},${cell * .4} m 0,${-cell * .4} l ${-cell * .4},${cell * .4}`} className="cnx-mask-cross"/>}</g>;
  })}{selected.map(index => <rect key={`s${index}`} x={x + (index % columns) * cell} y={y + Math.floor(index / columns) * cell} width={cell} height={cell} className="cnx-selected"/>)}
  {dashedSelected.map(([r, c, h, w], i) => <rect key={`d${i}`} x={x + c * cell} y={y + r * cell} width={w * cell} height={h * cell} className="cnx-window"/>)}</g>;
}

function Stack({ x, y, count = 3, side = 45, role = 'computed', grid = 0, mask, dx = 6, dy = 4, traced, window }) {
  return <g>{Array.from({ length: count }, (_, index) => {
    const front = index === count - 1;
    return <g key={index} transform={`translate(${x + (count - 1 - index) * dx},${y + (count - 1 - index) * dy})`}><rect width={side} height={side} className={`cnx-svg-cell cnx-cell-${role} cnx-solid`}/>
      {mask ? <Grid x={0} y={0} rows={4} columns={4} cell={side / 4} role={role} mask={mask}/> : grid > 1 && Array.from({ length: grid - 1 }, (_, line) => <path key={line} d={`M ${(line + 1) * side / grid},0 v ${side} M 0,${(line + 1) * side / grid} h ${side}`} className="cnx-grid-line"/>)}
      {front && traced && <rect x={traced[1] * side / grid} y={traced[0] * side / grid} width={side / grid} height={side / grid} className="cnx-selected"/>}
      {front && window && <rect x={window[1] * side / grid} y={window[0] * side / grid} width={2 * side / grid} height={2 * side / grid} className="cnx-window"/>}</g>;
  })}</g>;
}

/** One drawing, `width` × `height` user units, inside a figure; `note` is a wrapping HTML line. */
function Draw({ id, height, children, description, width = 336, note }) {
  return <figure data-figure={id}><svg viewBox={`0 0 ${width} ${height}`} className="cnx-drawing" style={{ '--w': width }} role="img" aria-label={description}>{children}</svg>{note && <p className="cnx-note">{note}</p>}</figure>;
}
function Panel({ width, height, description, children }) {
  return <svg viewBox={`0 0 ${width} ${height}`} className="cnx-drawing" style={{ '--w': width }} role="img" aria-label={description}>{children}</svg>;
}
const Op = ({ x, y, width, height = 26, children, lines, traced = false }) => <g>
  <rect x={x} y={y} width={width} height={height} rx={6} className={`cnx-op${traced ? ' cnx-op-traced' : ''}`}/>
  {lines ? lines.map((line, i) => <text key={i} x={x + width / 2} y={y + 17 + i * 16} textAnchor="middle" className={`cnx-label cnx-op-text${i ? ' cnx-op-sub' : ''}`}>{line}</text>)
    : <text x={x + width / 2} y={y + height / 2 + 4.5} textAnchor="middle" className="cnx-label cnx-op-text">{children}</text>}
</g>;
const Circle = ({ cx, cy, r = 13, children }) => <g><circle cx={cx} cy={cy} r={r} className="cnx-op"/><text x={cx} y={cy + 5} textAnchor="middle" className="cnx-label cnx-op-text">{children}</text></g>;

/* Opening: image → stem → body → pooled vector → classifier ------------------------------- */
export function ConvNeXtPurposeFigure() {
  return <Draw id="convnext-purpose" height={326} note="Only a few channels and classes are drawn; every class score reads the whole feature vector." description="An image becomes channel maps through a stem and repeated body blocks. Each last map is averaged over locations into one feature value. A classifier connects that vector to every class score.">
    <Label x={10} y={16} role="data">pixel image</Label><Grid x={10} y={26} rows={8} columns={8} cell={8} role="data"/>
    <Wire x1={80} y1={58} x2={124} y2={58}/><Label x={102} y={50} anchor="middle">stem</Label>
    <Label x={165} y={16} anchor="middle" role="computed">channel maps</Label><Stack x={134} y={30} count={3} side={44} grid={4}/>
    <Wire x1={200} y1={58} x2={240} y2={58}/><Label x={220} y={50} anchor="middle">body</Label>
    <Label x={334} y={16} anchor="end" role="computed">richer features</Label><Stack x={250} y={36} count={3} side={32} grid={4}/>
    <path d="M 278,86 V 154 H 102" className="cnx-wire"/><Wire x1={102} y1={154} x2={96} y2={154}/>
    <Label x={186} y={145} anchor="middle">average locations</Label>
    <Grid x={10} y={140} rows={1} columns={3} cell={28}/><Label x={104} y={182} role="computed">feature vector</Label>
    <Wire x1={52} y1={170} x2={52} y2={204}/><Op x={8} y={206} width={92}>classifier</Op>
    {[0, 1, 2, 3].map(index => <g key={index}><Wire x1={54} y1={232} x2={35 + index * 70} y2={268}/><rect x={20 + index * 70} y={268} width={30} height={24} className="cnx-svg-cell cnx-cell-computed"/><Label x={35 + index * 70} y={312} anchor="middle" role="computed">score {index}</Label></g>)}
  </Draw>;
}

/* §2: two channels, spatial filters, channel mixing, residual ------------------------------ */
export function ConvNeXtSpatialChannelFigure() {
  const row = (y, name) => <g>
    <Grid x={20} y={y} rows={5} columns={5} cell={10} role="data" dashedSelected={[[1, 1, 3, 3]]}/><Label x={45} y={y + 66} anchor="middle" role="data">input {name}</Label>
    <Wire x1={74} y1={y + 25} x2={102} y2={y + 25}/>
    <Grid x={106} y={y + 10} rows={3} columns={3} cell={10} role="parameter"/><Label x={121} y={y + 66} anchor="middle" role="parameter">filter {name}</Label>
    <Wire x1={140} y1={y + 25} x2={168} y2={y + 25}/>
    <Grid x={172} y={y} rows={5} columns={5} cell={10} selected={[12]}/><Label x={197} y={y + 66} anchor="middle" role="computed">filtered {name}</Label>
  </g>;
  return <Draw id="convnext-spatial-channel" height={292} description="Two input channel maps A and B each enter their own spatial filter. The resulting maps meet at the same position through channel mixing. An input bypass joins the learned correction at the addition.">
    {row(28, 'A')}{row(116, 'B')}
    <line x1={222} y1={53} x2={250} y2={92} className="cnx-weight-wire"/><line x1={222} y1={141} x2={250} y2={102} className="cnx-weight-wire"/>
    <Op x={250} y={84} width={56}>mix</Op>
    <Label x={290} y={56} anchor="middle" role="parameter">shared</Label><Label x={290} y={72} anchor="middle" role="parameter">weights</Label>
    <Wire x1={278} y1={110} x2={278} y2={207}/><Label x={270} y={198} anchor="end" role="computed">correction</Label>
    <path d="M 20,53 H 8 V 222 H 264 M 20,141 H 8" className="cnx-data-wire"/><Label x={16} y={211} role="data">saved x: A and B</Label>
    <Circle cx={278} cy={222} r={14}>+</Circle>
    <Wire x1={278} y1={236} x2={278} y2={262}/><Label x={250} y={282} anchor="middle" role="computed">output: x + correction</Label>
  </Draw>;
}

/* §2: the V1 / V2 block, slab width = channel count ---------------------------------------- */
export function ConvNeXtBlockFigure({ version = 1 }) {
  const cx = 180, slab = (y, width, label, role, segments) => <g>
    <rect x={cx - width / 2} y={y} width={width} height={20} className={`cnx-svg-cell cnx-cell-${role} cnx-solid`}/>
    {width <= 100 && Array.from({ length: segments - 1 }, (_, i) => <line key={i} x1={cx - width / 2 + (i + 1) * width / segments} y1={y} x2={cx - width / 2 + (i + 1) * width / segments} y2={y + 20} className="cnx-grid-line"/>)}
    {width > 100 ? <Label x={cx} y={y + 15} anchor="middle" role={role}>{label}</Label> : <Label x={cx + width / 2 + 8} y={y + 15} role={role}>{label}</Label>}
  </g>;
  const items = version === 1
    ? [['slab', 'input x: C', 60, 'data', 4], ['op', 'depthwise 7 × 7, pad 3', 164], ['slab', 'filtered: C', 60, 'computed', 4], ['op', 'channel LayerNorm', 136], ['op', 'linear C → 4C', 110], ['slab', 'expanded: 4C', 240, 'computed', 16], ['op', 'GELU', 70], ['op', 'linear 4C → C', 110], ['slab', 'projected: C', 60, 'computed', 4], ['param', 'LayerScale γ', 110], ['op', 'DropPath (training)', 140]]
    : [['slab', 'input x: C', 60, 'data', 4], ['op', 'depthwise 7 × 7, pad 3', 164], ['slab', 'filtered: C', 60, 'computed', 4], ['op', 'channel LayerNorm', 136], ['op', 'linear C → 4C', 110], ['slab', 'expanded: 4C', 240, 'computed', 16], ['op', 'GELU', 70], ['op', 'GRN across maps', 130, true], ['op', 'linear 4C → C', 110], ['slab', 'projected: C', 60, 'computed', 4], ['op', 'DropPath (training)', 140]];
  let y = 14; const placed = items.map(item => { const top = y; y += (item[0] === 'slab' ? 20 : 26) + 12; return [top, item]; });
  const add = y + 4, height = add + 70;
  return <Draw id={`convnext-block-v${version}`} height={height} note={`Forward flow runs downward; the spatial grid H × W stays fixed. Bar width is channel width.${version === 2 ? ' The white outline marks the operation V2 adds; LayerScale is gone.' : ''}`} description={`ConvNeXt V${version} block with tensor widths drawn in ratio 1 to 4 to 1. The input's bypass enters the residual add. Spatial filtering preserves width; channel LayerNorm precedes fourfold expansion and GELU; ${version === 2 ? 'GRN follows GELU, then projection; there is no LayerScale.' : 'projection is followed by learned LayerScale.'} DropPath masks the whole correction during training.`}>
    {placed.map(([top, item], index) => <g key={index}>
      {index > 0 && <Wire x1={cx} y1={top - 12} x2={cx} y2={top}/>}
      {item[0] === 'slab' ? slab(top, item[2], item[1], item[3], item[4])
        : <><Op x={cx - item[2] / 2} y={top} width={item[2]} traced={item[3] === true}>{item[0] === 'param' ? <tspan className="cnx-parameter-fill">{item[1]}</tspan> : item[1]}</Op></>}
    </g>)}
    <Wire x1={cx} y1={y - 12} x2={cx} y2={add}/>
    <Circle cx={cx} cy={add + 14} r={14}>+</Circle>
    <path d={`M ${cx - 30},24 H 24 V ${add + 14} H ${cx - 21}`} className="cnx-data-wire"/><Wire x1={cx - 24} y1={add + 14} x2={cx - 14} y2={add + 14}/>
    <Label x={32} y={150} role="data">saved x</Label>
    <Wire x1={cx} y1={add + 28} x2={cx} y2={add + 46}/>{slab(add + 46, 60, 'output: C', 'computed', 4)}
  </Draw>;
}

/* §2: where the ConvNeXt block came from: three blocks on one width scale ------------------- */
export function ConvNeXtBlockLineageFigure() {
  const scale = channels => channels / 4; // 96 channels → 24 units, 384 → 96 units
  const columns = [
    { cx: 56, title: ['ResNet', 'bottleneck'], widths: [384, 96, 96, 384], ops: [['1×1, 384→96', 'BN, ReLU'], ['3×3, 96', 'BN, ReLU'], ['1×1, 96→384', 'BN']] },
    { cx: 168, title: ['inverted', 'bottleneck'], widths: [96, 384, 384, 96], ops: [['1×1, 96→384', 'BN, ReLU'], ['d3×3, 384', 'BN, ReLU'], ['1×1, 384→96', 'BN']] },
    { cx: 280, title: ['ConvNeXt', 'block'], widths: [96, 96, 384, 96], ops: [['d7×7, 96', 'LN'], ['1×1, 96→384', 'GELU'], ['1×1, 384→96', '—']], traced: 0 },
  ];
  const slabY = [50, 120, 188, 256], opY = [72, 140, 208];
  return <Draw id="convnext-block-lineage" height={318} note="Bar width is channel count (96 or 384). In each column the input's bypass meets the block's output at +. ‘d’ marks a depthwise filter; the white outline marks the spatial filter moved to the top." description="Three blocks drawn on one channel-width scale. The ResNet bottleneck narrows from 384 to 96 channels and widens back. The inverted bottleneck widens from 96 to 384 in the middle with a depthwise 3 by 3 filter at the wide width. The ConvNeXt block moves a depthwise 7 by 7 filter to the narrow top, then expands to 384 and projects back to 96, with one LayerNorm and one GELU.">
    {columns.map(({ cx, title, widths, ops, traced }) => <g key={cx}>
      <Label x={cx} y={16} anchor="middle" bold>{title[0]}</Label><Label x={cx} y={32} anchor="middle" bold>{title[1]}</Label>
      {widths.map((channels, i) => <rect key={i} x={cx - scale(channels) / 2} y={slabY[i]} width={scale(channels)} height={12} className={`cnx-svg-cell cnx-cell-${i === 0 ? 'data' : 'computed'} cnx-solid`}/>)}
      {ops.map((lines, i) => <g key={i}><line x1={cx} y1={slabY[i] + 12} x2={cx} y2={opY[i]} className="cnx-wire"/><Op x={cx - 48} y={opY[i]} width={96} height={38} lines={lines} traced={traced === i}/><line x1={cx} y1={opY[i] + 38} x2={cx} y2={slabY[i + 1]} className="cnx-wire"/></g>)}
      <line x1={cx} y1={268} x2={cx} y2={282} className="cnx-wire"/><Circle cx={cx} cy={294} r={11}>+</Circle>
      <path d={`M ${cx - scale(widths[0]) / 2},56 H ${cx - 52} V 294 H ${cx - 11}`} className="cnx-data-wire"/>
    </g>)}
  </Draw>;
}

/* §3: patchify stem and stage downsampling --------------------------------------------------- */
export function ConvNeXtStemFigure() {
  return <Draw id="convnext-stem-downsampling" height={392} note="The image is drawn at 16 × 16 so each patch is visible; Tiny reads a 224 × 224 image the same way. Solid white: one stem patch and the cell it becomes. Dashed white: one 2 × 2 window and the cell it becomes." description="A 16 by 16 pixel image is cut into sixteen non-overlapping 4 by 4 patches. A 4 by 4 stride-4 convolution turns each patch into one cell of a 4 by 4 grid with C channels. After LayerNorm, a 2 by 2 stride-2 convolution merges each 2 by 2 window into one cell of a 2 by 2 grid with 2C channels.">
    <Grid x={20} y={26} rows={16} columns={16} cell={7} role="data"/>
    {[1, 2, 3].map(i => <path key={i} d={`M ${20 + i * 28},26 v 112 M 20,${26 + i * 28} h 112`} className="cnx-patch-line"/>)}
    <rect x={20} y={26} width={28} height={28} className="cnx-selected"/>
    <Label x={148} y={44} role="data">image H × W</Label><Label x={148} y={62}>(16 × 16 drawn)</Label><Label x={148} y={80}>sixteen 4 × 4 patches</Label>
    <Wire x1={76} y1={144} x2={76} y2={180}/>
    <Label x={92} y={158} role="parameter">stem: 4 × 4 conv, stride 4</Label><Label x={92} y={175}>then LayerNorm</Label>
    <Stack x={40} y={186} count={3} side={72} grid={4} traced={[0, 0]} window={[0, 2]}/>
    <Label x={148} y={204} role="computed">H/4 × W/4 grid,</Label><Label x={148} y={222} role="computed">C channels</Label><Label x={148} y={240}>one cell per patch</Label>
    <Wire x1={76} y1={272} x2={76} y2={306}/>
    <Label x={92} y={286}>LayerNorm, then</Label><Label x={92} y={303} role="parameter">2 × 2 conv, stride 2</Label>
    <Stack x={58} y={312} count={6} side={36} grid={2} dx={5} dy={3} traced={null} window={null}/>
    <rect x={76} y={312} width={18} height={18} className="cnx-window"/>
    <Label x={148} y={330} role="computed">H/8 × W/8 grid,</Label><Label x={148} y={348} role="computed">2C channels</Label><Label x={148} y={366}>2 × 2 cells → 1 cell</Label>
  </Draw>;
}

/* §3: the four stages on one spatial scale --------------------------------------------------- */
export function ConvNeXtHierarchyFigure() {
  const stages = [[56, 96, 3], [28, 192, 3], [14, 384, 9], [7, 768, 3]];
  let y = 28;
  const rows = stages.map(([side, channels, blocks], index) => {
    const size = side * 2, top = y; y += Math.max(size + 6 + 3 * (index + 2), 44) + 34;
    return { side, channels, blocks, size, top, index };
  });
  return <Draw id="convnext-hierarchy" height={y - 20} note="Squares share one spatial scale (side = grid side); more layers mean more channels. Final stage → average over locations → channel LayerNorm → class scores." description="ConvNeXt Tiny's four stages drawn at one spatial scale: 56 by 56 with 96 channels and 3 blocks, 28 by 28 with 192 channels and 3 blocks, 14 by 14 with 384 channels and 9 blocks, 7 by 7 with 768 channels and 3 blocks. Between stages a LayerNorm and 2 by 2 stride-2 convolution halves each side and doubles channels.">
    <Label x={10} y={16}>after the stem: 224 × 224 image → 56 × 56</Label>
    {rows.map(({ side, channels, blocks, size, top, index }) => <g key={side}>
      <Stack x={10} y={top} count={index + 2} side={size} dx={3} dy={3} role="computed"/>
      <Label x={150} y={top + 16} role="computed" bold>stage {index + 1}: {side} × {side}</Label>
      <Label x={150} y={top + 34} role="computed">{channels} channels, {blocks} blocks</Label>
      {index < 3 && <><Wire x1={40} y1={top + Math.max(size + 6 + 3 * (index + 1), 40) + 4} x2={40} y2={rows[index + 1].top - 2}/><Label x={150} y={rows[index + 1].top - 12}>LayerNorm, 2 × 2 stride 2</Label></>}
    </g>)}
  </Draw>;
}

/* §2: GELU -------------------------------------------------------------------------------------- */
export function ConvNeXtGeluFigure() {
  const x = value => 40 + (value + 3) * 46, y = value => 128 - value * 32;
  const points = Array.from({ length: 121 }, (_, index) => -3 + index * .05);
  return <Draw id="convnext-gelu" height={206} note="Marked values: GELU(−1) ≈ −0.158655, GELU(0) = 0, GELU(1) ≈ 0.841345." description="Numerical approximation to exact-erf GELU is plotted as a violet curve over scores minus 3 to 3. Axes mark zero and unit values. A small negative score produces a small negative activation; large positive scores mostly pass through.">
    <line x1={x(-3)} y1={y(0)} x2={x(3)} y2={y(0)} className="cnx-wire"/><line x1={x(0)} y1={y(-.3)} x2={x(0)} y2={y(3.2)} className="cnx-wire"/>
    <polyline points={points.map(value => `${x(value)},${y(gelu(value))}`).join(' ')} className="cnx-curve"/>
    {[-1, 1].map(value => <circle key={value} cx={x(value)} cy={y(gelu(value))} r={3.5} className="cnx-dot"/>)}
    {[-3, -2, -1, 0, 1, 2, 3].map(value => <Label key={value} x={x(value)} y={156} anchor="middle">{f(value)}</Label>)}
    {[1, 2, 3].map(value => <g key={value}><line x1={x(0) - 4} y1={y(value)} x2={x(0) + 4} y2={y(value)} className="cnx-wire"/><Label x={x(0) - 9} y={y(value) + 4} anchor="end">{value}</Label></g>)}
    <Label x={196} y={40} role="computed">GELU(z)</Label><Label x={330} y={180} anchor="end">score z</Label>
  </Draw>;
}

/* §2 lab: which values share a normalization statistic --------------------------------------- */
export function ConvNeXtNormalizationDrawing({ locations, local, whole }) {
  return <div className="cnx-panels">{[['Channel LayerNorm', local, true], ['One GroupNorm group', whole, false]].map(([name, result, separate]) => <Panel key={name} width={336} height={206} description={`${name}: the outlined groups determine which values share mean and variance.`}>
    <Label x={8} y={18} bold>{name}</Label><Label x={66} y={46} anchor="middle" role="data">A</Label><Label x={126} y={46} anchor="middle" role="data">B</Label>
    <Grid x={36} y={55} rows={2} columns={2} cell={60} role="data" values={locations.flat()}/>
    {separate ? [0, 1].map(row => <rect key={row} x={36} y={55 + row * 60} width={120} height={60} rx={6} className="cnx-group-outline"/>) : <rect x={36} y={55} width={120} height={120} rx={6} className="cnx-group-outline"/>}
    <Label x={8} y={90}>0</Label><Label x={8} y={150}>1</Label>
    <Wire x1={164} y1={128} x2={220} y2={128}/><Label x={192} y={112} anchor="middle">normalize</Label>
    <Grid x={226} y={65} rows={2} columns={2} cell={50} values={result.output.flat()}/><Label x={276} y={46} anchor="middle" role="computed">output</Label>
    <Label x={8} y={198}>rows: locations 0, 1</Label>
  </Panel>)}</div>;
}

/* §4 lab: GRN — each map's length, the shared mean, and the map outputs --------------------- */
export function ConvNeXtResponseDrawing({ maps, result, scales }) {
  const columns = [[84, 'A', 1], [252, 'B', -1]];
  return <Panel width={336} height={492} description="Each map's length is measured and compared with the shared mean of lengths plus epsilon. The relative response is multiplied by the learned scale gamma and by the map, then the saved map is added back. Beta is held at zero.">
    {columns.map(([c, name, side], index) => {
      const labelX = c + side * 8, anchor = side > 0 ? 'start' : 'end';
      const route = c + side * -62;
      return <g key={name}>
        <Label x={c} y={16} anchor="middle" role="data">map {name}</Label>
        <Grid x={c - 44} y={24} rows={1} columns={2} cell={44} role="data" values={maps[index]}/>
        <Wire x1={c} y1={70} x2={c} y2={90}/>
        <Label x={c} y={106} anchor="middle" role="computed">G<Sub>{name}</Sub> = {f(result.norms[index], 3)}</Label>
        <rect x={c - 60} y={114} width={Math.max(1, result.norms[index] / 24 * 120)} height={10} className="cnx-norm-bar"/>
        <Wire x1={c} y1={126} x2={c} y2={200}/>
        <Circle cx={c} cy={214}>÷</Circle>
        <Label x={labelX} y={246} anchor={anchor} role="computed">R<Sub>{name}</Sub> = {f(result.relative[index], 3)}</Label>
        <Wire x1={c} y1={227} x2={c} y2={260}/><Circle cx={c} cy={274}>×</Circle>
        <Label x={c + side * 20} y={279} anchor={anchor} role="parameter">γ<Sub>{name}</Sub> = {f(scales[index], 2)}</Label>
        <Wire x1={c} y1={287} x2={c} y2={320}/>
        <Label x={labelX} y={308} anchor={anchor} role="computed">γR = {f(scales[index] * result.relative[index], 3)}</Label>
        <Circle cx={c} cy={334}>×</Circle><Wire x1={c} y1={347} x2={c} y2={370}/><Circle cx={c} cy={384}>+</Circle>
        <path d={`M ${c - side * 44},47 H ${route} V 384 H ${c - side * 13} M ${route},334 H ${c - side * 13}`} className="cnx-data-wire"/>
        <Wire x1={c} y1={397} x2={c} y2={416}/>
        <Grid x={c - 44} y={418} rows={1} columns={2} cell={44} values={result.output[index]}/>
        <Label x={c} y={482} anchor="middle" role="computed">output {name}</Label>
      </g>;
    })}
    <line x1={114} y1={126} x2={136} y2={150} className="cnx-wire"/><line x1={222} y1={126} x2={200} y2={150} className="cnx-wire"/>
    <ellipse cx={168} cy={160} rx={46} ry={16} className="cnx-op"/><Label x={168} y={165} anchor="middle">mean + ε</Label>
    <path d="M 168,176 V 214 M 97,214 H 239" className="cnx-wire"/><Label x={176} y={200} role="computed">{f(result.denominator, 3)}</Label>
  </Panel>;
}

/* §5: what the encoder sees versus what the loss scores -------------------------------------- */
export function ConvNeXtMaskFigure({ small = false }) {
  const mask = [[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]];
  return <Draw id={small ? 'convnext-digit-model' : 'convnext-information-boundary'} height={384} note="Forward flow runs down the middle. The dashed cyan route carries the true hidden pixels to the loss only; it never enters the encoder." description="Image pixels branch into a visible-only encoder route and a separate target route. Six of sixteen patches are visible. The encoder's inactive locations remain masked. The decoder fills missing locations using learned mask tokens. Hidden true targets meet decoded values only at the loss.">
    <Label x={14} y={16} role="data">image: 8 × 8 pixels</Label><Grid x={14} y={24} rows={8} columns={8} cell={8} role="data"/>
    <Wire x1={84} y1={56} x2={128} y2={56}/><Label x={106} y={48} anchor="middle">mask</Label>
    <Grid x={134} y={24} rows={4} columns={4} cell={16} role="data" mask={mask}/>
    <Label x={210} y={44}>16 patches;</Label><Label x={210} y={62}>6 visible</Label>
    <Wire x1={166} y1={92} x2={166} y2={128}/><Label x={156} y={106} anchor="end">stem, masked</Label><Label x={156} y={122} anchor="end">encoder</Label>
    <Stack x={144} y={132} count={3} side={43} mask={mask}/>
    <Label x={214} y={152} role="computed">{small ? '12 × 4 × 4' : 'channel maps'}</Label><Label x={214} y={170}>{small ? 'two blocks' : 'visible sites only'}</Label>
    <Wire x1={166} y1={188} x2={166} y2={226}/><Label x={156} y={204} anchor="end" role="parameter">mask tokens</Label><Label x={156} y={220} anchor="end">+ decoder</Label>
    <Grid x={134} y={230} rows={8} columns={8} cell={8}/><Label x={210} y={266} role="computed">reconstruction</Label>
    <Wire x1={166} y1={298} x2={166} y2={338}/><Circle cx={166} cy={356} r={16}>L</Circle><Label x={190} y={361}>40 squared errors</Label>
    <path d="M 14,56 H 6 V 356 H 144" className="cnx-target-wire"/><Wire x1={140} y1={356} x2={150} y2={356} dashed/>
    <Label x={16} y={300} role="data">hidden targets</Label><Label x={16} y={318} role="data">to the loss only</Label>
  </Draw>;
}

/* §5: target-patch normalization -------------------------------------------------------------- */
export function ConvNeXtTargetFigure() {
  return <figure data-figure="convnext-target-normalization"><div className="cnx-panels">{[[1, 3], [11, 13]].map((values, index) => <Panel key={index} width={210} height={196} description={`Target patch ${index ? 'B' : 'A'}: subtract mean ${index ? 12 : 2}, divide by sample standard deviation square root 2, gives minus 0.707107 and 0.707107 before epsilon.`}>
    <Label x={16} y={18} role="data">target patch {index ? 'B' : 'A'}</Label><Grid x={16} y={28} rows={1} columns={2} cell={44} role="data" values={values}/>
    <Wire x1={60} y1={76} x2={60} y2={140}/><Label x={74} y={100}>subtract {index ? 12 : 2}</Label><Label x={74} y={124}>divide by √2</Label>
    <Grid x={16} y={144} rows={1} columns={2} cell={44} values={[-1 / Math.SQRT2, 1 / Math.SQRT2]}/><Label x={112} y={171} role="computed">before ε</Label>
  </Panel>)}</div></figure>;
}

/* §5: linear probe ----------------------------------------------------------------------------- */
export function ConvNeXtProbeFigure() {
  return <Draw id="convnext-linear-probe" height={196} note="Only the readout learns; the encoder weights stay fixed. Reserved images, never used for fitting, test the readout's predictions." description="A fully visible image enters a frozen encoder; frozen feature values go to a trainable linear readout. Label targets train only that readout, and reserved images evaluate it.">
    <Label x={12} y={16} role="data">clean image</Label><Grid x={12} y={26} rows={8} columns={8} cell={7} role="data"/>
    <Wire x1={74} y1={54} x2={110} y2={54}/>
    <Stack x={120} y={30} side={40} count={3} grid={4}/><rect x={114} y={24} width={66} height={64} className="cnx-frozen-wire"/><Label x={147} y={106} anchor="middle">frozen encoder</Label>
    <Wire x1={184} y1={54} x2={214} y2={54}/>
    {[0, 1, 2].map(index => <g key={index}><circle cx={228} cy={30 + index * 24} r={9} className="cnx-svg-cell cnx-cell-computed"/><line x1={237} y1={30 + index * 24} x2={290} y2={54} className="cnx-weight-wire"/></g>)}
    <Label x={228} y={124} anchor="middle" role="computed">features</Label>
    <circle cx={300} cy={54} r={11} className="cnx-svg-cell cnx-cell-computed"/>
    <Label x={312} y={146} anchor="end" role="parameter">linear readout</Label><Label x={312} y={164} anchor="end" role="computed">→ class scores</Label>
    <path d="M 118,186 H 324 V 54 H 318" className="cnx-target-wire"/><Wire x1={318} y1={54} x2={312} y2={54} dashed/><Label x={12} y={190} role="data">training labels</Label>
  </Draw>;
}

/* §7 lab: folding linear branches into one kernel -------------------------------------------- */
export function ConvNeXtFusionDrawing({ result }) {
  const centre = values => values.map((value, i) => (i === 4 ? value : 0));
  return <Panel width={336} height={372} description="With fixed BatchNorm statistics, the three branches become aligned affine kernels. The 1 by 1 and identity impulses occupy the centre of a 3 by 3 support; their coefficients and biases sum into one kernel and bias.">
    <Label x={74} y={18} anchor="middle" role="parameter">3 × 3 + fixed BN</Label><Grid x={8} y={26} rows={3} columns={3} cell={44} role="parameter" values={result.firstKernel} digits={2}/>
    <text x={168} y={102} textAnchor="middle" className="cnx-label cnx-sign">+</text>
    <Label x={262} y={18} anchor="middle" role="parameter">1 × 1 + BN, padded</Label><Grid x={196} y={26} rows={3} columns={3} cell={44} role="parameter" values={centre([0, 0, 0, 0, result.secondKernel, 0, 0, 0, 0])} digits={2} selected={[4]}/>
    <Label x={74} y={190} anchor="middle" role="parameter">+ identity, padded</Label><Grid x={8} y={198} rows={3} columns={3} cell={44} role="parameter" values={[0, 0, 0, 0, 1, 0, 0, 0, 0]} digits={2} selected={[4]}/>
    <text x={168} y={274} textAnchor="middle" className="cnx-label cnx-sign">=</text>
    <Label x={262} y={190} anchor="middle" role="parameter">fused kernel</Label><Grid x={196} y={198} rows={3} columns={3} cell={44} role="parameter" values={result.foldedKernel} digits={2} selected={[4]}/>
    <Label x={262} y={356} anchor="middle" role="parameter">fused bias {f(result.foldedBias, 4)}</Label>
  </Panel>;
}

/* §7: attention pairs on a fine and a coarse grid ---------------------------------------------- */
export function ConvNeXtCommunicationFigure() {
  return <Draw id="convnext-communication" height={156} note="Only 7 × 7 sites are drawn on each grid; the white query connects to every key. The coarse grid's side is ¼ of the fine grid's, so it has 1/256 as many query–key pairs." description="A selected white query connects to every position on a fine or coarse grid. Full attention counts every possible query-key pair. Downsampling reduces the number of possible pairs.">
    {[[12, 12, '56 × 56 grid', '3,136² = 9,834,496'], [190, 3, '14 × 14 grid', '196² = 38,416']].map(([x, cell, title, count]) => <g key={title}>
      <Label x={x} y={16} role="data">{title}</Label><Grid x={x} y={26} rows={7} columns={7} cell={cell} role="data" selected={[24]}/>
      {Array.from({ length: 49 }, (_, index) => <line key={index} x1={x + 3.5 * cell} y1={26 + 3.5 * cell} x2={x + (index % 7 + .5) * cell} y2={26 + (Math.floor(index / 7) + .5) * cell} className="cnx-attention-wire"/>)}
      <Label x={x} y={128} role="computed">{count}</Label><Label x={x} y={148}>pairs per head</Label>
    </g>)}
  </Draw>;
}

/* §2: the worked two-channel block -------------------------------------------------------------- */
export function ConvNeXtWorkedBlockFigure() {
  const a = 1 / Math.sqrt(1 + 1e-6), activated = [gelu(-a), gelu(a)];
  const stages = [
    [24, [1, 3], 'input x: two channels', 'data'],
    [120, [-a, a], 'filtered, normalized', 'computed'],
    [216, [...activated, 0, 0, 0, 0, 0, 0], ['8 values,', 'after GELU'], 'computed'],
    [356, activated, 'projected back to two', 'computed'],
    [452, activated.map(value => value * .1), 'scaled correction', 'computed'],
    [564, activated.map((value, index) => [1, 3][index] + .1 * value), 'output: x + correction', 'computed'],
  ];
  return <Draw id="convnext-worked-block" height={620} note="Grid entries are rounded; biases are zero and no DropPath is active." description="A complete constructed two-channel block: input 1 and 3; centre-only spatial filters; channel normalization; expansion to eight values, GELU, projection to two values, scale 0.1, and addition to the saved input.">
    {stages.map(([y, values, label, role]) => <g key={y}>
      {values.length === 8 ? <><Grid x={60} y={y} rows={2} columns={4} cell={48} role={role} values={values}/><Label x={262} y={y + 40} role={role}>{label[0]}</Label><Label x={262} y={y + 58} role={role}>{label[1]}</Label></>
        : <><Grid x={60} y={y} rows={1} columns={2} cell={52} role={role} values={values}/><Label x={176} y={y + 31} role={role}>{label}</Label></>}
    </g>)}
    <Wire x1={112} y1={78} x2={112} y2={118}/><Label x={124} y={94}>centre filters, then</Label><Label x={124} y={110}>mean 2; variance 1</Label>
    <Wire x1={112} y1={174} x2={112} y2={214}/><Label x={124} y={198}>expand, then GELU</Label>
    <Wire x1={112} y1={314} x2={112} y2={354}/><Label x={124} y={338}>select first two values</Label>
    <Wire x1={112} y1={410} x2={112} y2={450}/><Label x={124} y={434} role="parameter">multiply by 0.1</Label>
    <path d="M 60,50 H 24 V 530 H 98" className="cnx-data-wire"/><Label x={30} y={522} role="data">saved x</Label>
    <Wire x1={112} y1={506} x2={112} y2={516}/><Circle cx={112} cy={530} r={13}>+</Circle><Wire x1={112} y1={543} x2={112} y2={562}/>
  </Draw>;
}

/* §3: pool then normalize, or normalize then pool --------------------------------------------- */
export function ConvNeXtHeadOrderFigure() {
  const normalize = values => { const mean = (values[0] + values[1]) / 2, variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / 2; return values.map(value => (value - mean) / Math.sqrt(variance + 1e-6)); };
  const pooled = normalize([5, 4]), first = normalize([1, 3]), second = normalize([9, 5]);
  return <figure data-figure="convnext-head-order"><div className="cnx-panels">{[false, true].map(normalizeFirst => <Panel key={String(normalizeFirst)} width={210} height={306} description={normalizeFirst ? 'Normalize each location first then average; opposite contrasts nearly cancel.' : 'Average locations first then normalize; channel A remains stronger.'}>
    <Label x={8} y={18} bold>{normalizeFirst ? 'normalize → average' : 'average → normalize'}</Label>
    <Label x={47} y={36} anchor="middle" role="data">A</Label><Label x={92} y={36} anchor="middle" role="data">B</Label>
    <Grid x={25} y={42} rows={2} columns={2} cell={45} role="data" values={[1, 3, 9, 5]}/><Label x={124} y={68}>location 0</Label><Label x={124} y={113}>location 1</Label>
    <Wire x1={70} y1={136} x2={70} y2={170}/><Label x={82} y={158}>{normalizeFirst ? 'normalize each' : 'average'}</Label>
    <Grid x={25} y={174} rows={normalizeFirst ? 2 : 1} columns={2} cell={40} values={normalizeFirst ? [...first, ...second] : [5, 4]}/>
    <Wire x1={70} y1={normalizeFirst ? 258 : 218} x2={70} y2={normalizeFirst ? 278 : 252}/><Label x={82} y={normalizeFirst ? 272 : 240}>{normalizeFirst ? 'average' : 'normalize'}</Label>
    <Label x={8} y={298} role="computed">{normalizeFirst ? `≈ [${f((first[0] + second[0]) / 2)}, ${f((first[1] + second[1]) / 2)}]` : `≈ [${f(pooled[0])}, ${f(pooled[1])}]`}</Label>
  </Panel>)}</div><p className="cnx-note">Same inputs, unit scale, zero shift, ε = 10⁻⁶. Rows are spatial locations; columns are channels A and B.</p></figure>;
}

/* §7 lab: the boundary of folding ------------------------------------------------------------- */
export function ConvNeXtNonlinearDrawing({ input }) {
  return <Panel width={336} height={212} description={`At input ${f(input)}, separate activations produce absolute x ${f(Math.abs(input))}, while summing x and minus x before ReLU produces zero.`}>
    <circle cx={168} cy={24} r={18} className="cnx-svg-cell cnx-cell-data"/><Label x={168} y={29} anchor="middle">{f(input)}</Label>
    <path d="M 156,38 L 80,86 M 180,38 L 256,86" className="cnx-wire"/>
    <Label x={14} y={58} role="data">x and −x</Label><Label x={334} y={58} anchor="end" role="data">x − x = 0</Label>
    <Op x={16} y={86} width={128} height={30}>ReLU each</Op><Op x={192} y={86} width={128} height={30}>one ReLU</Op>
    <Label x={16} y={146} role="computed">{f(Math.max(0, input))} + {f(Math.max(0, -input))}</Label><Label x={256} y={146} anchor="middle" role="computed">ReLU(0) = 0</Label>
    <Wire x1={80} y1={154} x2={80} y2={180}/><Wire x1={256} y1={154} x2={256} y2={180}/>
    <Label x={16} y={200} role="computed">separate: {f(Math.abs(input))}</Label><Label x={334} y={200} anchor="end" role="computed">combined: 0</Label>
  </Panel>;
}

/* §2 lab: where the block's parameters and work go -------------------------------------------- */
export function ConvNeXtBudgetDrawing({ result }) {
  const parts = [['spatial filter', result.depthwise], ['channel norm', result.norm], ['expand', result.expand], ['project', result.project], ['LayerScale', result.response]];
  const longest = Math.max(...parts.map(([, value]) => value));
  const spatialShare = result.spatialMacs / result.macs;
  const integer = value => value.toLocaleString('en-US');
  return <Panel width={336} height={262} description={`Parameter counts: ${parts.map(([name, value]) => `${name} ${integer(value)}`).join(', ')}. Convolution/linear work splits ${f(100 * spatialShare, 2)}% spatial filtering and ${f(100 - 100 * spatialShare, 2)}% channel mixing.`}>
    <Label x={8} y={16} bold>parameters (bar length to scale)</Label>
    {parts.map(([name, value], i) => <g key={name}>
      <Label x={8} y={44 + i * 26}>{name}</Label>
      <rect x={106} y={33 + i * 26} width={Math.max(1.5, 140 * value / longest)} height={14} className="cnx-param-bar"/>
      <Label x={334} y={44 + i * 26} anchor="end" role="parameter">{integer(value)}</Label>
    </g>)}
    <Label x={8} y={190} bold>convolution/linear MACs per image</Label>
    <rect x={8} y={200} width={Math.max(1.5, 320 * spatialShare)} height={16} className="cnx-spatial-bar"/>
    <rect x={8 + 320 * spatialShare} y={200} width={Math.max(0, 320 * (1 - spatialShare))} height={16} className="cnx-channel-bar"/>
    <Label x={8} y={236} role="data">spatial {f(100 * spatialShare, 1)}%</Label><Label x={334} y={236} anchor="end" role="computed">channel mixing {f(100 - 100 * spatialShare, 1)}%</Label>
    <Label x={8} y={256} role="data">{integer(result.spatialMacs)}</Label><Label x={334} y={256} anchor="end" role="computed">{integer(result.channelMacs)}</Label>
  </Panel>;
}
