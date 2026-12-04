import { useId, useState } from 'react';
import {
  angleDirection, centered, diagonal, formatNumber, leadingDirection,
  originalRows, paddedExtent, perpendicular, projection, queryProjection,
  recordColors, recordNames, thinSvdFixture
} from "../../data/pca-geometry.js";
import {
  Arrow, Controls, Drawing, Figure, Matrix, NumberField, Point,
  Records, placeLabels, textBox, useNumericDrafts
} from './PcaReadingFlowPrimitives.jsx';

// Round tick values (1, 2 or 5 times a power of ten) inside the domain, at most six per axis.
function niceTicks([lo, hi]) {
  const raw = (hi - lo) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(factor => factor * power).find(value => (hi - lo) / value <= 5);
  const ticks = [];
  for (let value = Math.ceil(lo / step - 1e-9) * step; value <= hi + 1e-9; value += step) ticks.push(Math.abs(value) < 1e-12 ? 0 : +value.toPrecision(6));
  return ticks;
}

const tickText = value => formatNumber(value, 4).replace('-', '−');

const displayPair = values => `(${values.map(value => formatNumber(value)).join(', ')})`;

// Clip the infinite line through `origin` along `direction` to the frame box.
function clipLine(origin, direction, box) {
  let t0 = -1e6;
  let t1 = 1e6;
  for (const [axis, lo, hi] of [[0, box.x0, box.x1], [1, box.y0, box.y1]]) {
    if (Math.abs(direction[axis]) < 1e-12) {
      if (origin[axis] < lo || origin[axis] > hi) return null;
    } else {
      const a = (lo - origin[axis]) / direction[axis];
      const b = (hi - origin[axis]) / direction[axis];
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
  }
  if (t0 > t1) return null;
  return [origin[0] + t0 * direction[0], origin[1] + t0 * direction[1],
    origin[0] + t1 * direction[0], origin[1] + t1 * direction[1]];
}

export function CoordinatePlane({ rows, mean, direction, feet, centeredView = false,
  extent, title = 'Record coordinates', query = false, rulerLabel = 'Unit ruler',
  showGuides = false, showDisplacements = false, rowLabels = recordNames,
  referenceCaption = false }) {
  const domains = extent ?? (centeredView ? [[-4, 4], [-4, 4]] : [[-1, 7], [-2, 6]]);
  const left = 45;
  const top = 42;
  const size = 245;
  const x = value => left + (value - domains[0][0]) / (domains[0][1] - domains[0][0]) * size;
  const y = value => top + size - (value - domains[1][0]) / (domains[1][1] - domains[1][0]) * size;
  const frame = { x0: left, y0: top, x1: left + size, y1: top + size };
  const origin = mean ?? [0, 0];
  const coincident = rows.length > 1 && rows.every(row => row.every((value, column) => value === rows[0][column]));
  const ruler = direction ? clipLine([x(origin[0]), y(origin[1])], [direction[0], -direction[1]], frame) : null;
  const segments = [
    [frame.x0, frame.y0, frame.x1, frame.y0], [frame.x1, frame.y0, frame.x1, frame.y1],
    [frame.x0, frame.y1, frame.x1, frame.y1], [frame.x0, frame.y0, frame.x0, frame.y1]
  ];
  if (ruler) segments.push(ruler);
  if (direction) segments.push([x(origin[0]), y(origin[1]), x(origin[0] + direction[0]), y(origin[1] + direction[1])]);
  const points = [];
  rows.forEach((row, index) => {
    points.push([x(row[0]), y(row[1]), 8]);
    if (feet) {
      segments.push([x(row[0]), y(row[1]), x(feet[index][0]), y(feet[index][1])]);
      points.push([x(feet[index][0]), y(feet[index][1]), 8]);
    }
    if (showDisplacements && mean) segments.push([x(mean[0]), y(mean[1]), x(row[0]), y(row[1])]);
  });
  if (showGuides && rows.length) {
    segments.push([x(rows[0][0]), top + size, x(rows[0][0]), y(rows[0][1])]);
    segments.push([x(rows[0][0]), y(rows[0][1]), left, y(rows[0][1])]);
  }
  if (mean) points.push([x(mean[0]), y(mean[1]), 8]);
  const items = [];
  rows.forEach((row, index) => {
    if (coincident && index > 0) return;
    const text = coincident ? `${rows.map((_, identity) => rowLabels[identity]).join('/')} coincident` :
      query ? 'Query' : rowLabels[index];
    items.push({ x: x(row[0]), y: y(row[1]), text, index });
  });
  if (mean && !referenceCaption) items.push({ x: x(mean[0]), y: y(mean[1]), text: 'Reference', index: -1 });
  const fixedBoxes = direction ? [textBox(left + size - 8, 36, rulerLabel, 'end')] : [];
  const bounds = { x0: frame.x0 + 2, y0: frame.y0 + 2, x1: frame.x1 - 2, y1: frame.y1 - 2 };
  const placed = placeLabels(items, { segments, points, boxes: fixedBoxes }, bounds);
  return <Drawing width={340} height={referenceCaption ? 388 : 355} title={title}
    description="Equal measurement scales. Labelled record identities follow each point; dashed segments run to the perpendicular feet.">
    <rect x={left} y={top} width={size} height={size} fill="none" stroke="#555" />
    {niceTicks(domains[0]).map(vx => <g key={`x${vx}`}>
      <line x1={x(vx)} y1={top + size} x2={x(vx)} y2={top + size + 6} stroke="#777" />
      <text x={x(vx)} y={top + size + 26} textAnchor="middle">{tickText(vx)}</text>
    </g>)}
    {niceTicks(domains[1]).map(vy => <g key={`y${vy}`}>
      <line x1={left - 6} y1={y(vy)} x2={left} y2={y(vy)} stroke="#777" />
      <text x={left - 10} y={y(vy) + 5} textAnchor="end">{tickText(vy)}</text>
    </g>)}
    <text x={left + size / 2} y={348} textAnchor="middle" fill="#4EA3D8">
      {centeredView ? 'Centered x measurement' : 'First measurement x'}
    </text>
    <text x={left} y={22} fill="#AB83D8">
      {centeredView ? 'Centered y measurement' : 'Second measurement y'}
    </text>
    {ruler && <>
      <line x1={ruler[0]} y1={ruler[1]} x2={ruler[2]} y2={ruler[3]} stroke="#efbd6d" strokeWidth={2} />
      <Arrow x1={x(origin[0])} y1={y(origin[1])}
        x2={x(origin[0] + direction[0])} y2={y(origin[1] + direction[1])} color="#efbd6d" />
      <text x={left + size - 8} y={36} textAnchor="end" fill="#efbd6d">{rulerLabel}</text>
    </>}
    {showGuides && rows.length > 0 && <path
      d={`M${x(rows[0][0])},${top + size} V${y(rows[0][1])} H${left}`}
      stroke={recordColors[0]} fill="none" strokeDasharray="3 3" />}
    {mean && <Point x={x(mean[0])} y={y(mean[1])} color="#e0e0e0" hollow />}
    {mean && referenceCaption && <text x={left} y={379}>Hollow circle = reference {displayPair(mean)}</text>}
    {rows.map((row, index) => <g key={index}>
      {showDisplacements && mean && <Arrow x1={x(mean[0])} y1={y(mean[1])}
        x2={x(row[0])} y2={y(row[1])} color={recordColors[index % 4]} />}
      {feet && <>
        <line x1={x(row[0])} y1={y(row[1])} x2={x(feet[index][0])}
          y2={y(feet[index][1])} stroke={recordColors[index % 4]}
          strokeDasharray="4 3" />
        <Point x={x(feet[index][0])} y={y(feet[index][1])} label=""
          shape={index % 4} color={recordColors[index % 4]} hollow />
      </>}
      {(!coincident || index === 0) && <Point x={x(row[0])} y={y(row[1])} label=""
        shape={index % 4} color={recordColors[index % 4]} />}
    </g>)}
    {items.map((item, slot) => {
      const spot = placed[slot];
      const color = item.index < 0 ? '#e0e0e0' : recordColors[item.index % 4];
      return <g key={`${item.text}-${slot}`}>
        {spot.far && <line x1={item.x} y1={item.y}
          x2={spot.anchor === 'start' ? spot.x - 3 : spot.anchor === 'end' ? spot.x + 3 : spot.x}
          y2={spot.anchor !== 'middle' ? spot.y - 5 : item.y > spot.y ? spot.y + 5 : spot.y - 16}
          stroke={color} strokeDasharray="2 3" />}
        <text x={spot.x} y={spot.y} textAnchor={spot.anchor} fill={color}>
          {coincident && item.index === 0 ? <>
            {rows.map((_, identity) => <tspan key={identity} fill={recordColors[identity % 4]}>{identity ? '/' : ''}{rowLabels[identity]}</tspan>)}
            <tspan fill="#ddd"> coincident</tspan>
          </> : item.text}
        </text>
      </g>;
    })}
  </Drawing>;
}

function RecordTable({ values = originalRows, caption = 'Four paired instrument records' }) {
  return <Matrix values={values} label={caption} rowLabels={recordNames}
    columnLabels={['x measurement', 'y measurement']} />;
}

export function InstrumentRecords() {
  return <Figure job="D01" title="Four records become a four-by-two measurement table"
    description="Each labelled instrument has two distinct measurement rails. A's first value connects to row A, column x."
    caption="The record letter and hue stay attached to both measurements. The highlighted correspondence is A's x dial → row A, first column. n = 4 observations; d = 2 features.">
    <Drawing width={360} height={410} title="Paired instrument readings and matching table cells"
      description="Four instrument outlines, each with an x dial and a y dial; solid blue x and dashed violet y rails retain feature identity. Each instrument's two readings fill one table row.">
      <text x={10} y={22}>Instrument records</text>
      <text x={250} y={22} textAnchor="middle" fill="#4EA3D8">x</text>
      <text x={314} y={22} textAnchor="middle" fill="#AB83D8">y</text>
      {originalRows.map((row, index) => <g key={index} transform={`translate(0,${38 + index * 88})`}>
        <rect x={10} width={190} height={76} rx={5} fill="none" stroke={recordColors[index]} strokeWidth={2} />
        <text x={20} y={43} fill={recordColors[index]}>{recordNames[index]}</text>
        {row.map((value, column) => <g key={column} transform={`translate(40,${24 + column * 32})`}>
          <line x1={0} x2={80} y1={0} y2={0} stroke={column ? '#AB83D8' : '#4EA3D8'}
            strokeDasharray={column ? '5 3' : undefined} strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5].map(tick => <line key={tick} x1={tick * 16} x2={tick * 16} y1={-5} y2={5} stroke="#999" />)}
          <circle cx={value * 16} cy={0} r={5} fill={recordColors[index]} />
          <text x={90} y={5}>{column ? 'y' : 'x'} = {value}</text>
        </g>)}
        {row.map((value, column) => <g key={column}>
          <rect x={222 + column * 64} y={15} width={57} height={44} fill="none"
            stroke={index === 0 && column === 0 ? '#efbd6d' : recordColors[index]}
            strokeWidth={index === 0 && column === 0 ? 3 : 1} />
          <text x={250.5 + column * 64} y={43} textAnchor="middle">{formatNumber(value)}</text>
        </g>)}
      </g>)}
      <Arrow x1={180} y1={62} x2={218} y2={70} color="#efbd6d" />
      <text x={10} y={400}>n = 4 rows; d = 2 columns</text>
    </Drawing>
    <RecordTable />
  </Figure>;
}

export function RowsToScatter() {
  return <Figure job="D02" title="Every table row locates one point"
    description="A maps to horizontal tick 1 and vertical tick 1; the other points keep their paired measurements."
    caption="Constructed records on equal measurement scales. A = (1, 1), B = (2, 0), C = (4, 4), D = (5, 3).">
    <div className="pca-comparison"><RecordTable /><CoordinatePlane rows={originalRows} showGuides /></div>
  </Figure>;
}

export function StoragePreview() {
  const start = [40, 290];
  const end = [330, 80];
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const unit = [(end[0] - start[0]) / length, (end[1] - start[1]) / length];
  const at = t => [start[0] + t * unit[0], start[1] + t * unit[1]];
  const reference = at(180);
  const original = [92, 224];
  const along = (original[0] - start[0]) * unit[0] + (original[1] - start[1]) * unit[1];
  const foot = at(along);
  const far = at(320);
  return <Figure job="D03" title="Four reading slots need one shared ruler and reference"
    description="The slots are unfilled. An illustrative ruler and approximate recovered scatter preview the storage problem without calculated coefficients."
    caption="Storage preview: four unfilled record readings, plus a shared direction and reference. The approximate locations are illustrative; calculations begin next.">
    <RecordTable caption="Original measurements: four records, two measurements each" />
    <Drawing width={360} height={300} title="One stored reading per record"
      description="Record-labelled empty slots feed a physical ruler through a reference mark. Two original points can share an approximate location.">
      {recordNames.map((name, index) => <g key={name}>
        <text x={51 + index * 85} y={20} textAnchor="middle" fill={recordColors[index]}>{name}</text>
        <rect x={15 + index * 85} y={28} width={72} height={30}
          stroke={recordColors[index]} fill="none" />
        <text x={51 + index * 85} y={48} textAnchor="middle">unfilled</text>
        <Arrow x1={51 + index * 85} y1={62} x2={reference[0]} y2={reference[1] - 10} color={recordColors[index]} />
      </g>)}
      <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke="#efbd6d" strokeWidth={4} />
      <circle cx={reference[0]} cy={reference[1]} r={6} fill="#171717" stroke="#eee" strokeWidth={2} />
      <text x={reference[0] + 16} y={reference[1] + 34}>Shared reference</text>
      <text x={reference[0] + 16} y={reference[1] + 56} fill="#efbd6d">Shared direction</text>
      <line x1={original[0]} y1={original[1]} x2={foot[0]} y2={foot[1]} stroke={recordColors[0]} strokeDasharray="3 3" />
      <Point x={original[0]} y={original[1]} label="A original" color={recordColors[0]} dx={-12} dy={-6} anchor="end" />
      <Point x={foot[0]} y={foot[1]} label="A/B approximate" color={recordColors[0]} hollow dx={-6} dy={28} />
      <Point x={far[0]} y={far[1]} label="C/D" color={recordColors[2]} hollow dx={2} dy={26} />
    </Drawing>
  </Figure>;
}

export function CenteringAnatomy() {
  const state = centered(originalRows);
  return <Figure job="D04" title="The shared reference is the mean"
    description="Coordinate averages feed one shared subtraction for each record. The reference sits at (3,2)."
    caption="Mean = ((1 + 2 + 4 + 5)/4, (1 + 0 + 4 + 3)/4) = (3, 2). Subtract this same reference from every record.">
    <div className="pca-comparison">
      <CoordinatePlane rows={originalRows} mean={state.mean} showDisplacements />
      <CoordinatePlane rows={state.rows} mean={[0, 0]} centeredView title="Centered displacements" />
    </div>
    <RecordTable values={state.rows} caption="Centered table: original − (3, 2)" />
  </Figure>;
}

function ScoreCircuit({ products, score, displacement, direction = diagonal, title }) {
  return <Drawing width={360} height={250} title={title}
    description="Each centered measurement multiplies the corresponding unit-direction coefficient, then the two products enter an adder yielding one scalar.">
    {[0, 1].map(column => {
      const row = 60 + column * 85;
      return <g key={column}>
        <text x={15} y={row - 14}>{column ? 'y displacement' : 'x displacement'}</text>
        <text x={15} y={row + 12}>{formatNumber(displacement[column])}</text>
        <Arrow x1={100} y1={row} x2={149} y2={row} />
        <circle cx={170} cy={row} r={18} fill="none" stroke="#ddd" />
        <text x={170} y={row + 5} textAnchor="middle">×</text>
        <text x={170} y={row - 27} textAnchor="middle">{formatNumber(direction[column])}</text>
        <Arrow x1={190} y1={row} x2={222} y2={row} />
        <text x={228} y={row + 5}>{formatNumber(products[column])}</text>
        <Arrow x1={314} y1={row + (column ? -4 : 4)} x2={325} y2={column ? 112 : 92} />
      </g>;
    })}
    <circle cx={337} cy={102} r={16} fill="none" stroke="#ddd" />
    <text x={337} y={107} textAnchor="middle">+</text>
    <Arrow x1={337} y1={120} x2={337} y2={196} />
    <text x={345} y={222} textAnchor="end">Scalar score</text>
    <text x={345} y={244} textAnchor="end">{formatNumber(score)}</text>
  </Drawing>;
}

export function FirstScore() {
  const query = queryProjection([1, 1]);
  return <Figure job="D05" title="A's two products make one signed reading"
    description="The scalar negative score is separated from its two-coordinate perpendicular foot."
    caption="A: (−2)/√2 + (−1)/√2 = −3/√2. Two coordinate products make one signed ruler reading, −2.1213203; the centered foot has two coordinates (−1.5, −1.5).">
    <ScoreCircuit {...query} title="A's dot product" />
    <Drawing width={370} height={106} title="One signed scalar score"
      description="A tick at negative three over root two is on a separate one-dimensional reading axis; it is not the two-coordinate foot.">
      <line x1={30} y1={38} x2={340} y2={38} stroke="#efbd6d" />
      {[-4, -2, 0, 2, 4].map(value => <g key={value}>
        <line x1={185 + value * 38.75} y1={33} x2={185 + value * 38.75} y2={43} stroke="#ccc" />
        <text x={185 + value * 38.75} y={68} textAnchor="middle">{formatNumber(value)}</text>
      </g>)}
      <circle cx={185 + query.score * 38.75} cy={38} r={5} fill={recordColors[0]} />
      <text x={72} y={19} fill={recordColors[0]}>A: −3/√2</text>
      <text x={185} y={95} textAnchor="middle">Signed scalar ruler reading</text>
    </Drawing>
    <CoordinatePlane rows={[query.displacement]} mean={[0, 0]} direction={diagonal}
      feet={[query.foot]} centeredView title="A's negative scalar reading and foot" />
  </Figure>;
}

export function FirstDecode() {
  const state = projection(originalRows, diagonal);
  return <Figure job="D06" title="Reading times direction, then restore the reference"
    description="The decoder multiplies A's scalar into two direction entries, adds the two mean entries, and exposes the perpendicular residual."
    caption="A: (−3/√2)(1/√2, 1/√2) + (3, 2) = (1.5, .5). Residual (−.5, .5) has dot product 0 with the ruler. A and B share a reading; C and D share another.">
    <Drawing width={360} height={140} title="Scalar-to-vector decoder"
      description="One score branches into two coefficient multiplications; each product adds a mean coordinate.">
      <text x={15} y={77}>−3/√2</text>
      {[0, 1].map(column => <g key={column}>
        <Arrow x1={64} y1={72} x2={110} y2={40 + column * 65} />
        <text x={116} y={45 + column * 65}>× 1/√2 = −1.5</text>
        <Arrow x1={226} y1={40 + column * 65} x2={258} y2={40 + column * 65} />
        <text x={264} y={45 + column * 65}>+ {column ? 2 : 3} = {column ? '.5' : '1.5'}</text>
      </g>)}
    </Drawing>
    <CoordinatePlane rows={originalRows} mean={state.mean} direction={diagonal}
      feet={state.records.map(record => record.decoded)} title="Decoded feet and retained record identities" />
    <Records records={state.records} caption="All four filled reading slots and decoded rows"
      columns={[
        { label: 'Scalar reading', read: record => formatNumber(record.scores[0]) },
        { label: 'Decoded point', read: record => displayPair(record.decoded) },
        { label: 'Residual', read: record => displayPair(record.residual) }
      ]} />
  </Figure>;
}

export function RulerRotation() {
  const input = useNumericDrafts([45], [[0, 180]]);
  const state = projection(originalRows, angleDirection(input.values[0]));
  return <Figure job="D07" title="Rotate a fixed ruler"
    description="Only the angle changes. All four rows and the shared mean stay fixed; each foot and reading follows the same current ruler."
    caption={`Fixed centered total 20 = retained ${formatNumber(state.retained)} + lost ${formatNumber(state.loss)}. Dashed segments are perpendicular residuals.`}>
    <CoordinatePlane rows={originalRows} mean={state.mean} direction={state.direction}
      feet={state.records.map(record => record.decoded)} title="Fixed records, current ruler and feet" />
    <Controls onReset={input.reset}>
      <NumberField state={input} index={0} label="Ruler angle in degrees" min={0} max={180} />
    </Controls>
    <Records records={state.records} caption="Current signed readings and squared losses"
      columns={[
        { label: 'Reading', read: record => formatNumber(record.scores[0]) },
        { label: 'Foot', read: record => displayPair(record.decoded) },
        { label: 'Residual²', read: record => formatNumber(record.loss) }
      ]} />
  </Figure>;
}

export function RecordEditing() {
  const [rows, setRows] = useState(originalRows.map(row => [...row]));
  const [selected, setSelected] = useState(0);
  const input = useNumericDrafts(originalRows[0], [[-10, 10], [-10, 10]], (column, value) => {
    setRows(previous => previous.map((row, index) => index === selected ?
      row.map((oldValue, i) => i === column ? value : oldValue) : row));
  });
  const fit = leadingDirection(rows);
  const state = fit.direction ? projection(rows, fit.direction) : null;
  const mean = centered(rows).mean;
  const extent = paddedExtent([...originalRows, ...rows, mean,
    ...(state ? state.records.map(record => record.decoded) : [])]);

  function reset() {
    setRows(originalRows.map(row => [...row]));
    setSelected(0);
    input.restore(originalRows[0]);
  }

  function select(value) {
    setSelected(value);
    input.restore(rows[value]);
  }

  return <Figure job="D08" title="Change one record, then recalculate this miniature fit"
    description="The original and edited clouds share the same current equal-axis extent. Record selection changes the editing address, without relabelling any row."
    caption={`Constructed four-record fit only. Mean ${displayPair(mean)}; ${fit.status}. ${state ? `Retained fraction ${formatNumber(state.retained / state.total)}.` : fit.total === 0 ? 'Variance fraction has no value: total spread is zero. No ruler is drawn.' : 'No preferred leading ruler is drawn for the tie.'}`}>
    <div className="pca-comparison">
      <CoordinatePlane rows={originalRows} mean={[3, 2]} direction={diagonal}
        extent={extent} title="Original four-record baseline" />
      <CoordinatePlane rows={rows} mean={mean} direction={fit.direction}
        feet={state?.records.map(record => record.decoded)} extent={extent}
        title="Current edited records and recalculated ruler" />
    </div>
    <Controls onReset={reset}>
      <label className="pca-number-field">Record to edit
        <select aria-label="Record to edit" value={selected} onChange={event => select(Number(event.target.value))}>
          {recordNames.map((name, index) => <option key={name} value={index}>{name}</option>)}
        </select>
      </label>
      <NumberField state={input} index={0} label={`Record ${recordNames[selected]} x measurement`} min={-10} max={10} />
      <NumberField state={input} index={1} label={`Record ${recordNames[selected]} y measurement`} min={-10} max={10} />
    </Controls>
    <RecordTable values={rows} caption="Current measurements; identities preserved" />
  </Figure>;
}

export function RetainedCoordinates() {
  const input = useNumericDrafts([1], [[0, 2, true]]);
  const k = input.values[0];
  const state = projection(originalRows, diagonal, k);
  return <Figure job="D09" title="Keep zero, one or two orthogonal readings"
    description="Both coordinate tracks remain visible. The decoder omits only the crossed-out tracks, rather than hiding their numerical values."
    caption={`k = ${k}: retained ${formatNumber(state.retained)}, lost ${formatNumber(state.loss)}. With no readings, every decoded record returns to the mean.`}>
    <Drawing width={360} height={335} title="Kept and dropped decoder tracks"
      description="All first and second scores are shown in their record hues. A diagonal strike marks an omitted decoder track without crossing its numeric readouts.">
      {[0, 1].map(component => {
        const block = component * 135;
        return <g key={component}>
          <text x={15} y={20 + block}>{component ? 'Second perpendicular reading' : 'First diagonal reading'}</text>
          <line x1={30} x2={330} y1={50 + block} y2={50 + block}
            stroke={component ? '#AB83D8' : '#efbd6d'} strokeDasharray={component ? '6 4' : undefined} />
          {state.records.map((record, index) => <g key={record.id}>
            <text x={index % 2 ? 185 : 15} y={(index < 2 ? 80 : 102) + block} fill={recordColors[index]}>
              {record.id}: {formatNumber(record.scores[component], 5)}
            </text>
            <circle cx={180 + record.scores[component] * 58} cy={50 + block}
              r={5} fill={recordColors[index]} />
          </g>)}
          {k <= component && <>
            <line x1={20} y1={32 + block} x2={340} y2={64 + block} stroke="#bcbcbc" strokeWidth={2} />
            <text x={15} y={124 + block}>Dropped from the decoder; readings stay</text>
          </>}
        </g>;
      })}
      <text x={15} y={298}>Decode: multiply each kept reading by</text>
      <text x={15} y={320}>its direction, add, then restore (3, 2)</text>
    </Drawing>
    <Controls onReset={input.reset}>
      <NumberField state={input} index={0} label="Number of retained coordinates k" min={0} max={2} step={1} />
    </Controls>
    <Records records={state.records} caption="Decoded points under the current kept count"
      columns={[
        { label: 'First reading', read: record => formatNumber(record.scores[0]) },
        { label: 'Second reading', read: record => formatNumber(record.scores[1]) },
        { label: 'Decoded', read: record => displayPair(record.decoded) },
        { label: 'Residual²', read: record => formatNumber(record.loss) }
      ]} />
  </Figure>;
}

export function EnergySquares() {
  return <Figure job="D10" title="Perpendicular lengths make additive square areas"
    description="A's triangle has hypotenuse from the origin to (−2,−1), retained leg to (−1.5,−1.5) and residual leg. The three area squares use the same length-to-pixel scale."
    caption="A: total square area 5 = retained area 4.5 + residual area .5. Side lengths are √5, √4.5 and √.5. All four records: 20 = 18 + 2.">
    <Drawing width={320} height={610} title="A's right triangle and squared lengths"
      description="Triangle legs meet at the perpendicular foot. Three separate squares use side length 54 times the square root of their labelled area.">
      <path d="M170,50 L89,131 L62,104 Z" fill="none" stroke="#ddd" strokeWidth={2} />
      <path d="M95,125 L89,119 L83,125" fill="none" stroke="#ddd" />
      <text x={165} y={35}>Origin</text>
      <text x={43} y={97} fill={recordColors[0]}>A</text>
      <text x={72} y={160}>Foot</text>
      {[5, 4.5, 0.5].map((area, index) => {
        const side = 54 * Math.sqrt(area);
        const tops = [190, 350, 510];
        return <g key={area}>
          <rect x={30} y={tops[index]} width={side} height={side}
            fill={index === 0 ? '#333' : index === 1 ? '#ab83d833' : '#dd8c7833'}
            stroke={index === 1 ? '#AB83D8' : index === 2 ? '#DD8C78' : '#ddd'} />
          <text x={172} y={tops[index] + 24}>{['Total', 'Retained', 'Residual'][index]}</text>
          <text x={172} y={tops[index] + 48}>Area {area}</text>
          <text x={172} y={tops[index] + 72}>Side √{area}</text>
        </g>;
      })}
      <text x={20} y={603}>Every square: 1 unit = 54 pixels</text>
    </Drawing>
  </Figure>;
}

export function DenominatorAnatomy() {
  const rows = [
    ['First score energy 18', '÷ 3 (n − 1) → sample variance 6'],
    ['First score energy 18', '÷ 4 (n) → population variance 4.5'],
    ['Residual SSE 2', '÷ 4 (n) → per-record distance² .5'],
    ['Residual SSE 2', '÷ 8 (n × d) → per-entry MSE .25'],
    ['Retained energy 18', '÷ total 20 → fraction .9']
  ];
  return <Figure job="D11" title="Keep the numerator and denominator visible"
    description="Retained and lost energies flow to explicit divide operations for sample variance, population variance and reconstruction averages."
    caption="Sample score variances: 18/3 = 6 and 2/3. Population variances: 18/4 = 4.5 and 2/4 = .5. SSE 2 → per row .5 → per entry .25. Energy fraction 18/20 = .9.">
    <Drawing width={360} height={290} title="Named denominators"
      description="Separate rails show energy to score variance and loss to per-record or per-entry squared error.">
      {rows.map((row, index) => {
        const base = 26 + index * 56;
        return <g key={row[1]}>
          <text x={10} y={base}>{row[0]}</text>
          <line x1={20} y1={base + 6} x2={20} y2={base + 20} stroke="#d6d6d6" strokeWidth={1.7} />
          <Arrow x1={20} y1={base + 20} x2={38} y2={base + 20} />
          <text x={46} y={base + 25}>{row[1]}</text>
        </g>;
      })}
    </Drawing>
  </Figure>;
}

export function CovarianceProducts() {
  const rows = centered(originalRows).rows;
  return <Figure job="D12" title="Matching record products build feature covariance"
    description="Each record contributes its own x-times-y product; the four values add before dividing by n minus one."
    caption="Off-diagonal: (−2)(−1) + (−1)(−2) + (1)(2) + (2)(1) = 8; divide by 3. Each diagonal square sum is 10. The resulting relation has feature rows and columns, not record rows.">
    <Drawing width={360} height={260} title="Same-record product lanes"
      description="Four independently coloured record lanes feed the shared cross-product sum.">
      {rows.map((row, index) => <g key={index}>
        <text x={15} y={35 + index * 45} fill={recordColors[index]}>
          {recordNames[index]}: {formatNumber(row[0])} × {formatNumber(row[1])} = {formatNumber(row[0] * row[1])}
        </text>
        <Arrow x1={135} y1={30 + index * 45} x2={211} y2={100 + (index - 1.5) * 6} color={recordColors[index]} />
      </g>)}
      <circle cx={232} cy={100} r={20} fill="none" stroke="#ddd" />
      <text x={232} y={105} textAnchor="middle">+</text>
      <Arrow x1={232} y1={122} x2={232} y2={158} />
      <text x={232} y={180} textAnchor="middle">8 ÷ 3 = 8/3</text>
      <text x={232} y={202} textAnchor="middle">Feature covariance</text>
      <text x={15} y={245}>Each product pairs x and y of one record</text>
    </Drawing>
    <Matrix values={[[10 / 3, 8 / 3], [8 / 3, 10 / 3]]}
      label="Feature covariance C; sample denominator 3"
      rowLabels={['x feature', 'y feature']} columnLabels={['x feature', 'y feature']} />
  </Figure>;
}

export function CovarianceAction() {
  return <Figure job="D13" title="Covariance preserves the diagonal direction"
    description="Each covariance row multiplies the two direction coefficients; the outputs are six times those same coefficients. Ellipse radii are square roots of variances."
    caption="C v₁ = (6/√2, 6/√2) = 6 v₁. Following with v₁'s dot product gives 6. A horizontal direction gives 10/3. Ellipse radii use √6 and √(2/3), rather than 6 and 2/3; the drawing uses 20 pixels per unit.">
    <Drawing width={360} height={270} title="Covariance row products and preserved direction"
      description="Two coordinate sums preserve direction. The covariance ellipse has correctly squared-unit to length conversion.">
      {[0, 1].map(column => {
        const base = 28 + column * 62;
        return <g key={column}>
          <text x={15} y={base}>
            ({column ? 8 : 10}/3)(1/√2) + ({column ? 10 : 8}/3)(1/√2)
          </text>
          <Arrow x1={22} y1={base + 19} x2={40} y2={base + 19} />
          <text x={46} y={base + 24}>6/√2 = 6 × 1/√2</text>
        </g>;
      })}
      <ellipse cx={110} cy={205} rx={49} ry={16.3299} transform="rotate(-45 110 205)"
        fill="none" stroke="#efbd6d" strokeWidth={2} />
      <line x1={75.35} y1={239.65} x2={144.65} y2={170.35} stroke="#efbd6d" />
      <text x={185} y={200}>Radii √6 and √(2/3)</text>
      <text x={185} y={224}>20 pixels per unit</text>
    </Drawing>
  </Figure>;
}

export function TraceLedger() {
  return <Figure job="D14" title="Covariance and geometric loss share one ledger"
    description="Two diagonal entries add to trace, the retained sample variance is subtracted, and multiplying by three restores squared residual energy."
    caption="10/3 + 10/3 = trace 20/3; subtract retained 6 → discarded variance 2/3; multiply by (n − 1) = 3 → discarded SSE 2.">
    <Drawing width={360} height={290} title="Trace-to-loss conservation"
      description="Two feature-square rails meet at an adder. The same discarded variance then converts back to discarded energy.">
      {[0, 1].map(index => <g key={index}>
        <rect x={15} y={25 + index * 75} width={50} height={50}
          fill={index ? '#ab83d833' : '#4ea3d833'} stroke={index ? '#AB83D8' : '#4EA3D8'} />
        <text x={75} y={55 + index * 75}>{index ? 'y' : 'x'} variance 10/3</text>
        <Arrow x1={205} y1={50 + index * 75} x2={233} y2={index ? 98 : 74} />
      </g>)}
      <circle cx={250} cy={86} r={20} stroke="#ddd" fill="none" />
      <text x={250} y={91} textAnchor="middle">+</text>
      <Arrow x1={250} y1={108} x2={250} y2={138} />
      <text x={250} y={160} textAnchor="middle">Trace 20/3</text>
      <text x={250} y={183} textAnchor="middle">− retained 6</text>
      <Arrow x1={250} y1={192} x2={250} y2={216} />
      <text x={250} y={238} textAnchor="middle">Discarded 2/3 × 3 = SSE 2</text>
      <text x={15} y={275}>Same rows, ruler and weighting</text>
    </Drawing>
  </Figure>;
}

export function FittedQueryPorts() {
  const chain = [
    ['Query x (1 × 2)', '− μ'],
    ['Centered row (1 × 2)', '× Dᵀ (2 × 1)'],
    ['Score z (1 × 1)', '× D (1 × 2), + μ'],
    ['Decoded row (1 × 2)', null]
  ];
  return <Figure job="D15" title="Training writes state; a query only reads it"
    description="A four-by-two training table supplies a one-by-two mean and a one-by-two decoder. A separate one-by-two query becomes a scalar and returns as a two-coordinate reconstruction."
    caption="Training: X (4 × 2) → μ (1 × 2), D (1 × 2). Query: x (1 × 2) − μ → centered row (1 × 2); multiply Dᵀ (2 × 1) → z (1 × 1); multiply D (1 × 2), add μ → decoded row (1 × 2). No query enters the fitting arrow.">
    <Drawing width={360} height={400} title="Fitted boundary and query decoder dimensions"
      description="Array cells make widths visible. Dashed boundary separates fitted shared state from current-query calculation; dashed arrows show the query steps reading that state.">
      <text x={15} y={25}>Training X: 4 rows, 2 columns</text>
      {originalRows.map((row, index) => row.map((value, column) => <g key={`${index}-${column}`}>
        <rect x={20 + column * 38} y={40 + index * 30} width={35} height={27}
          fill="none" stroke={recordColors[index]} />
        <text x={37 + column * 38} y={59 + index * 30} textAnchor="middle">{formatNumber(value)}</text>
      </g>))}
      <Arrow x1={100} y1={98} x2={132} y2={98} />
      <text x={104} y={86}>Fit</text>
      <rect x={138} y={45} width={214} height={110} stroke="#aaa" strokeDasharray="6 4" fill="none" />
      <text x={148} y={72}>μ (1 × 2) = [3, 2]</text>
      <text x={148} y={100}>D (1 × 2) = [1/√2, 1/√2]</text>
      <text x={148} y={128}>Fixed for every query</text>
      <line x1={300} y1={157} x2={300} y2={352} stroke="#aaa" strokeDasharray="4 4" />
      {chain.map(([node, operation], index) => {
        const base = 200 + index * 62;
        return <g key={node}>
          <text x={15} y={base}>{node}</text>
          {operation && <>
            <Arrow x1={40} y1={base + 10} x2={40} y2={base + 40} />
            <text x={52} y={base + 31}>{operation}</text>
            <Arrow x1={300} y1={base + 26} x2={204} y2={base + 26} dashed />
          </>}
        </g>;
      })}
    </Drawing>
  </Figure>;
}

export function QueryEditing() {
  const input = useNumericDrafts([6, 4], [[-10, 10], [-10, 10]]);
  const state = queryProjection(input.values);
  return <Figure job="D16" title="Change the query without changing fitted state"
    description="Each current-query coordinate subtracts the stored mean. Two coefficient products sum to a scalar, which decodes through the same stored direction."
    caption={`Current query ${displayPair(state.query)}; centered ${displayPair(state.displacement)}; score ${formatNumber(state.score)}; decoded ${displayPair(state.decoded)}; residual ${displayPair(state.residual)}, squared length ${formatNumber(state.loss)}. μ = (3, 2) and direction (1/√2, 1/√2) stay fixed.`}>
    <ScoreCircuit {...state} title="Current query dot product" />
    <CoordinatePlane rows={[state.query]} mean={[3, 2]} direction={diagonal}
      feet={[state.decoded]} extent={[[-12, 12], [-12, 12]]} title="Query and fixed fitted ruler" query />
    <Controls onReset={input.reset}>
      <NumberField state={input} index={0} label="Query x measurement" min={-10} max={10} />
      <NumberField state={input} index={1} label="Query y measurement" min={-10} max={10} />
    </Controls>
  </Figure>;
}

export function SingularFactorAnatomy() {
  const rows = centered(originalRows).rows;
  return <Figure job="D17" title="The thin SVD separates observation patterns, stretches and feature directions"
    description="The four-by-two centered table factors into U with four rows, two singular values and Vh with two direction rows. The first observation pattern stretches to the four scores."
    caption="A = U S Vᵀ. First normalized observation pattern (−.5, −.5, .5, .5), multiplied by √18, gives (−3/√2, −3/√2, 3/√2, 3/√2). Feature directions are rows of Vh. The second stretch is √2.">
    <div className="pca-comparison">
      <Matrix values={rows} label="Centered A: 4 × 2" rowLabels={recordNames}
        columnLabels={['x', 'y']} />
      <Matrix values={thinSvdFixture.u} label="Normalized observation patterns U: 4 × 2"
        rowLabels={recordNames} columnLabels={['Pattern 1', 'Pattern 2']} />
      <Matrix values={thinSvdFixture.singular}
        label="Singular stretches S: 2 × 2" />
      <Matrix values={[diagonal, perpendicular]} label="Feature directions Vh: 2 × 2"
        columnLabels={['x coefficient', 'y coefficient']} />
    </div>
    <Drawing width={360} height={150} title="One column of A V becomes a stretched U column"
      description="Four row-direction dot products equal one singular stretch times four normalized observation entries.">
      <text x={15} y={30}>A (4 × 2) × v₁ (2 × 1)</text>
      <Arrow x1={40} y1={40} x2={40} y2={62} />
      <text x={15} y={84}>= √18 × u₁ (4 × 1)</text>
      {[-3, -3, 3, 3].map((value, index) => <text key={index}
        x={index % 2 ? 185 : 15} y={index < 2 ? 116 : 140} fill={recordColors[index]}>
        {recordNames[index]}: {formatNumber(value)}/√2
      </text>)}
    </Drawing>
  </Figure>;
}

export const foundationDrawings = {
  D01: InstrumentRecords,
  D02: RowsToScatter,
  D03: StoragePreview,
  D04: CenteringAnatomy,
  D05: FirstScore,
  D06: FirstDecode,
  D07: RulerRotation,
  D08: RecordEditing,
  D09: RetainedCoordinates,
  D10: EnergySquares,
  D11: DenominatorAnatomy,
  D12: CovarianceProducts,
  D13: CovarianceAction,
  D14: TraceLedger,
  D15: FittedQueryPorts,
  D16: QueryEditing,
  D17: SingularFactorAnatomy
};
