import { useState } from 'react';
import { flowNumber } from './LessonFlow.jsx';
import { placeLabels } from '../../data/recurrent-attention-plane.js';
import './recurrent-attention-flow.css';

const paint = {
  input: '#77c8da', parameter: '#e2b55a', computed: '#bc9ce7',
  forward: '#aaa', backward: '#edaa80', foreground: '#eee', muted: '#999',
};
const names = ['A', 'B', 'C'];
const number = (value, digits = 3) => flowNumber(Math.abs(value) < .5 * 10 ** -digits ? 0 : value, digits);

// Coincident vectors share a geometrical endpoint; keep all identities readable there.
function endpointGroups(vectors) {
  const groups = new Map();
  vectors.forEach((vector, index) => {
    const key = vector.join(',');
    if (!groups.has(key)) groups.set(key, { vector, indices: [] });
    groups.get(key).indices.push(index);
  });
  return [...groups.values()];
}

// Drawings are 360 units wide with labels of 12.5 or 14 units, so every label stays at 12 CSS px or
// more in the narrowest reading column. A lab drawing (fit) also limits its height to the viewport.
function Drawing({ height, label, children, fit }) {
  const maxWidth = fit ? `min(27rem, max(360px, ${((fit === true ? 72 : fit) * 360 / height).toFixed(1)}vh))` : undefined;
  return <svg className="attention-flow-drawing" viewBox={`0 0 360 ${height}`}
    style={{ aspectRatio: `360 / ${height}`, maxWidth }} role="img" aria-label={label}>
    {children}
  </svg>;
}

function Arrow({ points, backward = false }) {
  const end = points.at(-1), before = points.at(-2);
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const size = Math.min(7, Math.max(3, Math.hypot(end[0] - before[0], end[1] - before[1]) * .6));
  const head = [end, ...[-.55, .55].map(offset => [
    end[0] - size * Math.cos(angle + offset), end[1] - size * Math.sin(angle + offset),
  ])];
  const color = backward ? paint.backward : paint.forward;
  return <g fill={color} stroke={color}>
    <polyline points={points.map(point => point.join(',')).join(' ')} fill="none"
      strokeWidth="1.5" strokeDasharray={backward ? '5 4' : undefined} />
    <polygon points={head.map(point => point.join(',')).join(' ')} stroke="none" />
  </g>;
}

// "W_q q" draws a real subscript: the character after each underscore is lowered.
function Label({ x, y, children, role = 'foreground', anchor = 'middle', small = false, fill, plain = false }) {
  const text = [children].flat().map(part => part ?? '').join('');
  const parts = text.split(/_(.)/);
  return <text x={x} y={y} textAnchor={anchor} fill={fill ?? paint[role]}
    className={[small && 'attention-flow-small', plain && 'attention-flow-plain'].filter(Boolean).join(' ') || undefined}>{parts.length === 1 ? text
      : parts.map((part, index) => index % 2
        ? <tspan key={index} dy="4" className="attention-flow-sub">{part}</tspan>
        : part && <tspan key={index} dy={index ? -4 : 0}>{part}</tspan>)}</text>;
}

function Operation({ x, y, width = 84, label }) {
  return <g><rect x={x} y={y} width={width} height="30" rx="5"
    fill="none" stroke={paint.foreground} />
    <Label x={x + width / 2} y={y + 20}>{label}</Label></g>;
}

function Cells({ x, y, rows, columns, cell = 24, height = cell, values, role = 'input', digits = 3 }) {
  return <g>{Array.from({ length: rows * columns }, (_, index) => {
    const row = Math.floor(index / columns), column = index % columns;
    const value = values?.[row]?.[column];
    return <g key={index}>
      <rect x={x + column * cell} y={y + row * height} width={cell} height={height}
        fill="none" stroke={paint[role]} strokeWidth="1" />
      {value !== undefined && <Label x={x + (column + .5) * cell}
        y={y + (row + .5) * height + 4.5} small>{typeof value === 'number' ? number(value, digits) : value}</Label>}
    </g>;
  })}</g>;
}

// A two-coordinate vector, 100 units wide; its name sits above, or beside when an arrow arrives from above.
function Vector({ x, y, values, role = 'computed', label, side }) {
  return <g>{label && (side
    ? <Label x={side === 'right' ? x + 107 : x - 7} y={y + 20} role={role} small anchor={side === 'right' ? 'start' : 'end'}>{label}</Label>
    : <Label x={x + 50} y={y - 9} role={role}>{label}</Label>)}
    <Cells x={x} y={y} rows={1} columns={values.length} cell={50} height={30}
      values={[values]} role={role} /></g>;
}

/* ------------------------------------------------------------------ tables */

const emptyCell = cell => cell === '' || cell === null || cell === undefined;
/** Topic table. Cells wrap at spaces; below its em threshold every row becomes a labelled card, so no
 * table scrolls sideways. Long tables show an excerpt with a button for the rest. */
export function AttentionTable({ caption, headers, rows, limit = 0, cards = 30 }) {
  const [open, setOpen] = useState(false);
  const long = limit > 0 && rows.length > limit;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  return <div className={`attention-table attention-table--${cards}`}>
    <table><caption>{caption}</caption>
      <thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{shown.map((row, index) => <tr key={index}>{row.map((cell, column) => {
        const Cell = column === 0 ? 'th' : 'td';
        return <Cell key={column} scope={column === 0 ? 'row' : undefined}><span className="attention-table-label" aria-hidden="true">{headers[column]}: </span>{emptyCell(cell) ? '—' : cell}</Cell>;
      })}</tr>)}</tbody>
    </table>
    {long && <p className="attention-table-more"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span> <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}

/* ------------------------------------------------------------------ section 1 */

export function AttentionInformationDrawing({ attentive = true }) {
  const tokens = ['past', 'w', 'a', 'l', 'k', 'EOS'];
  const lift = attentive ? 0 : 158;
  return <figure data-figure={attentive ? 'attention-information-path' : 'fixed-information-path'}>
    <Drawing height={550 - lift} label={attentive
      ? 'Each saved encoder vector remains available to successive decoder reads; the final state also initializes the decoder.'
      : 'The final encoder state initializes a recurrent decoder; the other states have no direct read route.'}>
      <Label x={180} y={20} role="input">Source: requested past form of walk</Label>
      {tokens.map((token, index) => {
        const x = 12 + index * 57;
        return <g key={index}>
          <Label x={x + 20} y={50} role="input">{token}</Label>
          <Arrow points={[[x + 20, 61], [x + 20, 83]]} />
          <Cells x={x} y={85} rows={2} columns={2} cell={20} role="computed" />
          <Label x={x + 20} y={141} small>state {index}</Label>
          {index < tokens.length - 1 && <Arrow points={[[x + 41, 104], [x + 54, 104]]} />}
        </g>;
      })}
      {attentive && <>
        {tokens.map((_, index) => <line key={index} x1={32 + index * 57} x2={32 + index * 57}
          y1="148" y2="162" stroke={paint.forward} />)}
        <polyline points="317,162 7,162 7,288 24,288" fill="none" stroke={paint.forward} />
        <Arrow points={[[7, 288], [24, 288]]} />
        <Label x={89} y={240} small>save every state</Label>
      </>}
      <Arrow points={[[338, 105], [352, 105], [352, 213], [256, 213]]} />
      <Label x={290} y={181} small>final state:</Label>
      <Label x={289} y={198} small>initialize once</Label>
      <Label x={168} y={218} anchor="end" small>old writer state</Label>
      <Cells x={174} y={203} rows={1} columns={4} cell={20} role="input" />
      <Arrow points={attentive ? [[255, 220], [302, 220], [302, 424], [283, 424]] : [[214, 224], [214, 250]]} />
      {attentive && <>
        <Cells x={25} y={249} rows={6} columns={8} cell={13} role="input" />
        <Label x={79} y={347} small>saved memory</Label>
        <Arrow points={[[129, 289], [169, 289]]} />
        <Arrow points={[[200, 224], [200, 273]]} />
        <Label x={242} y={253} small>question</Label>
        <Operation x={171} y={275} width={82} label="one read" />
        <Arrow points={[[213, 306], [213, 343]]} />
        <Cells x={174} y={345} rows={1} columns={4} cell={20} role="computed" />
        <Label x={166} y={376} anchor="end" role="computed" small>fresh context</Label>
        <Arrow points={[[213, 366], [213, 408]]} />
      </>}
      <g transform={`translate(0 ${-lift})`}>
        <Operation x={166} y={409} width={115} label="writer update" />
        <Arrow points={[[145, 424], [165, 424]]} />
        <Label x={139} y={429} anchor="end" role="input" small>previous letter</Label>
        <Arrow points={[[226, 440], [226, 466]]} />
        <Cells x={186} y={468} rows={1} columns={4} cell={20} role="computed" />
        <Label x={226} y={510} role="computed">new writer state</Label>
        <Label x={180} y={540} small>New state becomes old state next step.</Label>
      </g>
    </Drawing>
    <figcaption>The source has six stored tokens; the answer has seven including EOS. {attentive ? 'The old state supplies the question; the returned context helps compute the new state.' : 'The final encoder state initializes the writer once. Each later update uses only its own old state and the previous letter.'} The small feature grids show structure, not measured coordinates or assigned linguistic meanings.</figcaption>
  </figure>;
}

export function AttentionMemoryDrawing() {
  return <figure data-figure="attention-memory-anatomy">
    <div className="attention-flow-columns">
      <Drawing height={285} label="One source position contains a 64-coordinate feature vector; all 64 coordinates are shown as an eight by eight grid.">
        <Label x={180} y={24} role="input">One saved state hⱼ</Label>
        <Cells x={100} y={54} rows={8} columns={8} cell={20} />
        <Label x={180} y={242}>64 coordinates, not 64 source tokens</Label>
        <Label x={180} y={268} small>Coordinates are learned numerical features.</Label>
      </Drawing>
      <Drawing height={285} label="Source memory has one 64-coordinate row for each real position; the final row also initializes the decoder.">
        <Label x={180} y={24} role="input">Memory H: source positions × 64</Label>
        <Cells x={75} y={54} rows={6} columns={8} cell={24} />
        {Array.from({ length: 6 }, (_, row) => <Label key={row} x={54} y={69 + row * 24} small>{`h_${row}`}</Label>)}
        <Label x={180} y={220} small>8 of 64 columns drawn; all six rows shown</Label>
        <Label x={180} y={246} small>The last real row initializes the writer.</Label>
        <Label x={180} y={270} small>Every real row stays available for reads.</Label>
      </Drawing>
    </div>
  </figure>;
}

/* ------------------------------------------------------------------ section 2 */

export function AttentionLookupDrawing() {
  return <figure data-figure="attention-lookup">
    <Drawing height={335} label="A requested time is compared with time keys; the read returns their associated temperatures, which are distinct from the keys.">
      <Label x={180} y={24} role="input">Question: temperature at 14:00?</Label>
      <Label x={45} y={60} role="input" small>time key</Label>
      <Label x={164} y={60} role="computed" small>assigned share</Label>
      <Label x={287} y={60} role="input" small>returned value</Label>
      {['12:00', '14:00', '16:00'].map((time, index) => <g key={time}>
        <Label x={45} y={100 + index * 55} role="input">{time}</Label>
        <Arrow points={[[78, 95 + index * 55], [124, 95 + index * 55]]} />
        <Label x={164} y={100 + index * 55} role="computed">{[.25, .75, 0][index]}</Label>
        <Arrow points={[[200, 95 + index * 55], [255, 95 + index * 55]]} />
        <Label x={287} y={100 + index * 55} role="input">{[18, 24, 21][index]}°C</Label>
      </g>)}
      <Label x={180} y={266}>.25 × 18 + .75 × 24 + 0 × 21 = 22.5°C</Label>
      <Label x={180} y={298} small>Exact lookup: 24°C; equal average: 21°C.</Label>
      <Label x={180} y={323} small>Shares chosen by hand; not a weather model.</Label>
    </Drawing>
  </figure>;
}

// A plane's labels always look for free space; a dotted leader joins a label that had to move far.
function PlaneLabels({ labels, segments, discs, bounds }) {
  return placeLabels(labels, segments, discs, bounds).map((item, index) => <g key={index}>
    {item.leader && <line x1={item.leader[0][0]} y1={item.leader[0][1]} x2={item.leader[1][0]} y2={item.leader[1][1]} stroke={paint.muted} strokeWidth="1" strokeDasharray="1 3" />}
    <Label x={item.x} y={item.y + 4.5} role={labels[index].role} small>{labels[index].text}</Label>
  </g>);
}
const tipDisc = (from, to) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [to[0] - 4 * (to[0] - from[0]) / length, to[1] - 4 * (to[1] - from[1]) / length, 5];
};

export function queryPlaneGeometry(query, keys, next) {
  const origin = [180, 160], scale = next ? 82 : 46;
  const endpoint = vector => [origin[0] + scale * vector[0], origin[1] - scale * vector[1]];
  const groups = endpointGroups(keys);
  const segments = [[[60, 160], [300, 160]], [[180, 40], [180, 280]],
    ...keys.map(key => [origin, endpoint(key)]), [origin, endpoint(query)]];
  const discs = [...keys.map(key => [...endpoint(key), 7]), ...keys.map(key => tipDisc(origin, endpoint(key))), [...endpoint(query), 10]];
  const labels = [{ text: 'q', at: endpoint(query), role: 'input' }];
  if (next) {
    segments.push([origin, endpoint(next)], [endpoint(query), endpoint(next)]);
    discs.push([...endpoint(next), 10], tipDisc(endpoint(query), endpoint(next)));
    labels.push({ text: 'q after', at: endpoint(next), role: 'backward' });
  }
  labels.push(...groups.map(({ vector, indices }) => ({ text: indices.map(index => `key ${names[index]}`).join(' = '), at: endpoint(vector), role: 'input' })));
  return { origin, endpoint, groups, segments, discs, labels, bounds: [2, 30, 358, 290] };
}

export function AttentionQueryPlane({ query = [1, 0], keys = [[1, 0], [0, 1], [-1, 0]], next, title = 'Compare query and key directions', children }) {
  const { origin, endpoint, groups, segments, discs, labels, bounds } = queryPlaneGeometry(query, keys, next);
  return <figure data-figure={next ? 'attention-query-step' : 'attention-query-key-plane'}>
    <Drawing fit height={children ? 398 : 332} label="The query and the three keys are arrows on the same two-coordinate plane. A dot score depends on both their direction and length.">
      <Label x={180} y={20}>{title}</Label>
      <line x1="60" y1="160" x2="300" y2="160" stroke={paint.muted} />
      <line x1="180" y1="40" x2="180" y2="280" stroke={paint.muted} />
      {groups.map(({ vector, indices }) => <g key={indices.join('-')}>{vector.some(value => value !== 0) && <Arrow points={[origin, endpoint(vector)]} />}
        <circle cx={endpoint(vector)[0]} cy={endpoint(vector)[1]} r="5" fill={paint.input} /></g>)}
      <line x1={origin[0]} y1={origin[1]} x2={endpoint(query)[0]} y2={endpoint(query)[1]} stroke={paint.input} strokeWidth="3" />
      <circle cx={endpoint(query)[0]} cy={endpoint(query)[1]} r="8" fill="none" stroke={paint.input} />
      {next && <><line x1={origin[0]} y1={origin[1]} x2={endpoint(next)[0]} y2={endpoint(next)[1]} stroke={paint.backward} strokeWidth="2.5" />
        {Math.hypot(next[0] - query[0], next[1] - query[1]) > .05 && <Arrow backward points={[endpoint(query), endpoint(next)]} />}
        <circle cx={endpoint(next)[0]} cy={endpoint(next)[1]} r="8" fill="none" stroke={paint.backward} /></>}
      <PlaneLabels labels={labels} segments={segments} discs={discs} bounds={bounds} />
      <Label x={180} y={306} small>Across: coordinate 1. Up: coordinate 2.</Label>
      <Label x={180} y={325} small>{next ? 'Both axes run from −1.5 to 1.5.' : 'Both axes run from −2.6 to 2.6.'}</Label>
      {children}
    </Drawing>
  </figure>;
}

export function AttentionDotDrawing({ query = [1, 0], keys = [[1, 0], [0, 1], [-1, 0]], fit = false }) {
  return <figure data-figure="attention-dot-operation">
    <Drawing fit={fit} height={310} label="Corresponding query and key coordinates multiply; each memory's two products add into one score.">
      <Vector x={130} y={33} values={query} role="input" label="query q" />
      <Label x={180} y={84} small>The same query is compared with each key</Label>
      <Label x={327} y={110} role="computed" small>score</Label>
      {keys.map((key, index) => {
        const y = 128 + index * 64;
        return <g key={index}>
          <Label x={55} y={y - 13} role="input" small>key {names[index]}</Label>
          <Cells x={7} y={y - 7} rows={1} columns={2} cell={48} height={30} values={[key]} />
          <Arrow points={[[105, y + 8], [122, y + 8]]} />
          <Label x={184} y={y + 3} role="computed" small>{number(query[0])} × {number(key[0])}</Label>
          <Label x={184} y={y + 21} role="computed" small>+ {number(query[1])} × {number(key[1])}</Label>
          <Arrow points={[[244, y + 8], [258, y + 8]]} />
          <Operation x={259} y={y - 7} width={33} label="Σ" />
          <Label x={327} y={y + 13} role="computed">{number(query.reduce((sum, value, axis) => sum + value * key[axis], 0))}</Label>
        </g>;
      })}
    </Drawing>
  </figure>;
}

export function AttentionSoftmaxDrawing({ scores = [1, 0, -1], valid = [true, true, true], fit = false }) {
  const maximum = Math.max(...scores.filter((_, index) => valid[index]));
  const mass = scores.map((score, index) => valid[index] ? Math.exp(score - maximum) : 0);
  const total = mass.reduce((sum, value) => sum + value, 0);
  return <figure data-figure="attention-shared-denominator">
    <Drawing fit={fit} height={425} label="Allowed scores subtract the same maximum, exponentiate, then divide by one shared sum; excluded scores contribute zero mass.">
      <Label x={180} y={22}>Turn scores into shares of one read</Label>
      {scores.map((score, index) => <g key={index}>
        <Label x={60 + index * 120} y={53} role="input">{names[index]}</Label>
        <Label x={60 + index * 120} y={78} role="computed">score {number(score)}</Label>
        <Arrow points={[[60 + index * 120, 88], [60 + index * 120, 110]]} />
        <Label x={60 + index * 120} y={128} role="computed">{valid[index] ? number(score - maximum) : 'excluded'}</Label>
        <Arrow points={[[60 + index * 120, 138], [60 + index * 120, 160]]} />
        <Label x={60 + index * 120} y={178} role="computed">{valid[index] ? `exp = ${number(mass[index])}` : 'mass 0'}</Label>
        <Arrow points={index === 1 ? [[180, 189], [180, 226]] : [[60 + index * 120, 189], [60 + index * 120, 208], [index ? 208 : 152, 208], [index ? 208 : 152, 226]]} />
        <Arrow points={index === 0 ? [[40, 189], [8, 189], [8, 327], [18, 327]] : index === 1 ? [[180, 198], [112, 198], [112, 300], [148, 300], [148, 311]] : [[320, 189], [352, 189], [352, 327], [342, 327]]} />
      </g>)}
      <Operation x={130} y={227} width={100} label={`Σ = ${number(total)}`} />
      {mass.map((value, index) => <g key={index}>
        <Arrow points={index === 1 ? [[180, 258], [180, 311]] : [[180, 258], [180, 284], [60 + index * 120, 284], [60 + index * 120, 311]]} />
        <Operation x={19 + index * 120} y={312} width={82} label="÷ total" />
        <Label x={60 + index * 120} y={362} role="computed" small>{number(value)} ÷ {number(total)}</Label>
        <Label x={60 + index * 120} y={386} role="computed">α = {number(value / total)}</Label>
      </g>)}
      <Label x={180} y={415} small>Each ÷ takes its own mass and the total.</Label>
    </Drawing>
  </figure>;
}

export function valuePlaneGeometry(values, attention, frame = { center: [0, 0], scale: 34 }) {
  const { center, scale } = frame;
  const point = vector => [180 + scale * (vector[0] - center[0]), 160 - scale * (vector[1] - center[1])];
  const context = values[0].map((_, axis) => values.reduce((sum, value, index) => sum + attention[index] * value[axis], 0));
  let sum = [0, 0];
  const steps = values.map((value, index) => {
    const from = sum;
    sum = from.map((coordinate, axis) => coordinate + attention[index] * value[axis]);
    return { from: point(from), to: point(sum) };
  });
  const groups = endpointGroups(values);
  const long = steps.map(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]));
  const axis = point([0, 0]);
  const corners = values.map(point);
  const segments = [[[52, axis[1]], [308, axis[1]]], [[axis[0], 36], [axis[0], 286]],
    ...corners.map((corner, index) => [corner, corners[(index + 1) % corners.length]]),
    ...steps.filter((_, index) => long[index] > 1).map(({ from, to }) => [from, to])];
  const diamond = point(context);
  const discs = [...corners.map(corner => [...corner, 6]), [...diamond, 9],
    ...steps.filter((_, index) => long[index] > 1).map(({ from, to }) => tipDisc(from, to))];
  const labels = [{ text: 'c', at: diamond, role: 'computed' },
    ...groups.map(({ vector, indices }) => ({ text: indices.map(index => names[index]).join(' = '), at: point(vector), role: 'input' })),
    ...steps.flatMap(({ from, to }, index) => long[index] > 14 ? [{ text: String(index + 1), at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], role: 'foreground' }] : [])];
  return { context, steps, long, groups, point, axis, segments, discs, labels, diamond, bounds: [2, 30, 358, 296] };
}

export function AttentionValueDrawing({ values = [[2, 0], [0, 2], [-1, 1]], attention = [.665240955775, .244728471055, .09003057317], frame, title = 'Add weighted values', range = 'Both axes run from −3.7 to 3.7.', fit = false }) {
  const { steps, long, groups, point, axis, segments, discs, labels, diamond, bounds } = valuePlaneGeometry(values, attention, frame);
  return <figure data-figure="attention-value-geometry">
    <Drawing fit={fit} height={356} label="The normalized read adds weighted value vectors head to tail; its endpoint lies within the values' triangle. Both axes use the same physical scale.">
      <Label x={180} y={20}>{title}</Label>
      <line x1="52" x2="308" y1={axis[1]} y2={axis[1]} stroke={paint.muted} />
      <line x1={axis[0]} x2={axis[0]} y1="36" y2="286" stroke={paint.muted} />
      <polygon points={values.map(value => point(value).join(',')).join(' ')}
        fill="none" stroke={paint.input} strokeDasharray="3 4" />
      {steps.map(({ from, to }, index) => long[index] > 1 && <Arrow key={index} points={[from, to]} />)}
      {groups.map(({ vector, indices }) => <circle key={indices.join('-')} cx={point(vector)[0]} cy={point(vector)[1]} r="4" fill={paint.input} />)}
      <polygon points={`${diamond[0]},${diamond[1] - 7} ${diamond[0] + 7},${diamond[1]} ${diamond[0]},${diamond[1] + 7} ${diamond[0] - 7},${diamond[1]}`}
        fill="none" stroke={paint.computed} strokeWidth="2" />
      <PlaneLabels labels={labels} segments={segments} discs={discs} bounds={bounds} />
      <Label x={180} y={313} small>Across: coordinate 1. Up: coordinate 2.</Label>
      <Label x={180} y={331} small>{range}</Label>
      <Label x={180} y={349} small>The numbers 1, 2 and 3 name the arrows.</Label>
    </Drawing>
  </figure>;
}

/* ------------------------------------------------------------------ section 3 */

export function AttentionAdditiveDrawing() {
  return <figure data-figure="attention-additive-maps">
    <Drawing height={680} label="The two-coordinate query and memory pass through separate learned two-by-two maps, add, bend through tanh and reduce through a learned row into one score. The memory bypasses scoring as the returned value.">
      <Vector x={22} y={34} values={[1, 0]} role="input" label="query q" />
      <Vector x={226} y={34} values={[1, 0]} role="input" label="memory h_A" />
      <Arrow points={[[72, 65], [72, 91]]} /><Arrow points={[[276, 65], [276, 91]]} />
      <Cells x={22} y={92} rows={2} columns={2} cell={50} height={34} role="parameter" values={[[.5, 0], [-.5, .5]]} />
      <Cells x={226} y={92} rows={2} columns={2} cell={50} height={34} role="parameter" values={[[1, 0], [.5, 1]]} />
      <Label x={131} y={131} role="parameter" anchor="start">W_q</Label><Label x={217} y={131} role="parameter" anchor="end">W_h</Label>
      <Arrow points={[[72, 161], [72, 187]]} /><Arrow points={[[276, 161], [276, 187]]} />
      <Vector x={22} y={188} values={[.5, -.5]} label="W_q q" side="right" />
      <Vector x={226} y={188} values={[1, .5]} label="W_h h_A" side="left" />
      <Arrow points={[[72, 219], [72, 254], [158, 254]]} />
      <Arrow points={[[276, 219], [276, 254], [202, 254]]} />
      <circle cx="180" cy="254" r="21" fill="none" stroke={paint.foreground} />
      <Label x={180} y={259}>+</Label>
      <Arrow points={[[180, 276], [180, 297]]} />
      <Vector x={130} y={298} values={[1.5, 0]} label="sum" side="right" />
      <Arrow points={[[180, 329], [180, 349]]} />
      <Operation x={145} y={350} width={70} label="tanh" />
      <Arrow points={[[180, 381], [180, 402]]} />
      <Vector x={130} y={403} values={[Math.tanh(1.5), 0]} label="bent sum" side="right" />
      <Arrow points={[[180, 434], [180, 454]]} />
      <Operation x={140} y={455} width={80} label="dot → 1" />
      <Vector x={14} y={455} values={[2, -1]} role="parameter" />
      <Arrow points={[[115, 470], [139, 470]]} />
      <Label x={67} y={503} role="parameter" small>scoring row v_a</Label>
      <Arrow points={[[180, 486], [180, 515]]} />
      <Label x={180} y={535} role="computed">2 × .905148 − 1 × 0</Label>
      <Label x={180} y={562} role="computed">score = 1.810297</Label>
      <Arrow points={[[327, 49], [348, 49], [348, 620], [288, 620]]} />
      <Cells x={187} y={605} rows={1} columns={2} cell={50} height={30} values={[[1, 0]]} role="input" />
      <Label x={178} y={625} role="input" anchor="end" small>returned value h_A</Label>
      <Label x={180} y={665} small>The memory itself skips the scorer.</Label>
    </Drawing>
    <figcaption>The amber grids are small learned maps, with every row and column drawn. The projected query and memory share width 2. The memory is also the returned value; these scorer operations do not change its coordinates.</figcaption>
  </figure>;
}

export function AttentionGeneralDrawing() {
  return <figure data-figure="attention-general-map">
    <Drawing height={412} label="A three-coordinate memory is projected into the two-coordinate query space before a dot comparison; its own three coordinates bypass the scorer as the returned value.">
      <Label x={86} y={24} role="input">memory h</Label>
      <Cells x={26} y={42} rows={1} columns={3} cell={40} values={[[1, 2, 3]]} />
      <Label x={277} y={24} role="input">query q</Label>
      <Cells x={237} y={42} rows={1} columns={2} cell={40} values={[[1, 0]]} />
      <Arrow points={[[86, 83], [86, 118]]} />
      <Label x={153} y={163} role="parameter" anchor="start" small>W_h, 2 × 3</Label>
      <Cells x={26} y={119} rows={2} columns={3} cell={40} role="parameter" values={[[1, 0, 0], [0, 1, 0]]} />
      <Arrow points={[[86, 200], [86, 235]]} />
      <Cells x={46} y={236} rows={1} columns={2} cell={40} role="computed" values={[[1, 2]]} />
      <Arrow points={[[127, 256], [235, 256]]} />
      <Arrow points={[[278, 83], [278, 240]]} />
      <Operation x={237} y={241} width={81} label="dot → 1" />
      <Label x={278} y={294} role="computed">score 1</Label>
      <Label x={188} y={328} small>Return (1, 2, 3), not projected (1, 2).</Label>
      <Arrow points={[[25, 62], [9, 62], [9, 375], [77, 375]]} />
      <Cells x={79} y={355} rows={1} columns={3} cell={40} values={[[1, 2, 3]]} role="input" />
      <Label x={278} y={380} role="input" small>returned value</Label>
    </Drawing>
  </figure>;
}

export function AttentionScheduleDrawing({ kind = 'additive', feeding = false }) {
  const additive = kind === 'additive';
  return <figure data-figure={`attention-${kind}-schedule${feeding ? '-feeding' : ''}`}>
    <Drawing height={575} label={additive
      ? 'Old decoder state queries source memory first. Context and previous token enter the GRU, together with the old state. New state and context enter the output head.'
      : 'Previous token and old state enter the GRU first. The new state queries source memory. New state and context enter the output head. Optional previous combined vector accompanies the token.'}>
      <Label x={78} y={24} role="input">old state sₜ₋₁</Label>
      <Cells x={28} y={40} rows={1} columns={4} cell={22} />
      <Label x={275} y={24} role="input">previous token</Label>
      <Cells x={253} y={40} rows={1} columns={2} cell={22} />
      <Label x={275} y={79} small>embedding E(yₜ₋₁)</Label>
      {additive ? <>
        <Arrow points={[[72, 63], [72, 111], [118, 111]]} />
        <Operation x={120} y={96} width={120} label="read source H" />
        <Arrow points={[[180, 126], [180, 156]]} />
        <Cells x={136} y={157} rows={1} columns={4} cell={22} role="computed" />
        <Label x={180} y={199} role="computed">context cₜ</Label>
        <Arrow points={[[180, 211], [180, 246]]} />
        <Arrow points={[[275, 88], [275, 136], [318, 136], [318, 261], [236, 261]]} />
        <Arrow points={[[28, 51], [12, 51], [12, 261], [122, 261]]} />
        <Operation x={124} y={247} width={110} label="GRU update" />
        <Arrow points={[[180, 278], [180, 309]]} />
        <Cells x={136} y={310} rows={1} columns={4} cell={22} role="computed" />
        <Label x={180} y={351} role="computed">new state sₜ</Label>
        <Arrow points={[[180, 362], [180, 397]]} />
        <Arrow points={[[225, 168], [342, 168], [342, 412], [241, 412]]} />
        <Operation x={120} y={398} width={120} label="join sₜ and cₜ" />
      </> : <>
        <Arrow points={[[72, 63], [72, 126], [123, 126]]} />
        <Arrow points={[[275, 88], [275, 126], [236, 126]]} />
        <Operation x={124} y={111} width={110} label="GRU update" />
        <Arrow points={[[180, 142], [180, 170]]} />
        <Cells x={136} y={171} rows={1} columns={4} cell={22} role="computed" />
        <Label x={180} y={211} role="computed">new state = query sₜ</Label>
        <Arrow points={[[180, 223], [180, 251]]} />
        <Operation x={120} y={252} width={120} label="read source H" />
        <Arrow points={[[180, 283], [180, 310]]} />
        <Cells x={136} y={311} rows={1} columns={4} cell={22} role="computed" />
        <Label x={180} y={351} role="computed">context cₜ</Label>
        <Arrow points={[[180, 363], [180, 397]]} />
        <Arrow points={[[135, 182], [20, 182], [20, 412], [118, 412]]} />
        <Operation x={120} y={398} width={120} label="join sₜ and cₜ" />
      </>}
      <Arrow points={[[180, 429], [180, 451]]} />
      <Operation x={102} y={452} width={156} label="linear map → tanh" />
      <Label x={180} y={505} role="computed">combined vector s̃ₜ</Label>
      <Arrow points={[[180, 517], [180, 538]]} />
      <Label x={180} y={559} role="computed">output scores → shares → next token</Label>
      {feeding && <><Arrow points={[[259, 467], [351, 467], [351, 126], [277, 126]]} />
        <Label x={294} y={306} small>next step:</Label><Label x={294} y={324} small>feed s̃ₜ too</Label></>}
    </Drawing>
    <figcaption>{additive ? 'Read before update' : 'Read after update'}: four cells stand for the whole vector, not width 4. Gray arrows carry forward values.{feeding && ' The extra loop carries the combined state-and-context vector into the next token’s update; its first value is zero.'}</figcaption>
  </figure>;
}

// Two questions, two score rules: equal bars mean the question made no difference.
export function AttentionCancellationDrawing({ rows }) {
  return <figure data-figure="attention-query-cancellation-shares">
    <Drawing fit={100} height={478} label={rows.map(row => `${row.rule}, question ${row.query}: shares ${row.shares.map(value => number(value)).join(', ')}`).join('. ')}>
      {['−0.7', '0.1', '1.3'].map((key, index) => <Label key={key} x={60 + 120 * index} y={18} role="input" small>{`key ${key}`}</Label>)}
      {rows.map((row, index) => {
        const y = 44 + 108 * index + (index > 1 ? 8 : 0);
        return <g key={index}>
          <Label x={10} y={y} anchor="start" small>{`${row.rule} rule, question q = ${number(row.query)}`}</Label>
          {row.scores.map((score, key) => <g key={key}>
            <Label x={60 + 120 * key} y={y + 21} role="muted" small>{`score ${number(score)}`}</Label>
            <rect x={10 + 120 * key} y={y + 30} width="100" height="16" fill="none" stroke={paint.muted} />
            <rect x={10 + 120 * key} y={y + 30} width={100 * row.shares[key]} height="16" fill={paint.computed} />
            <Label x={60 + 120 * key} y={y + 64} role="computed" small>{`share ${number(row.shares[key])}`}</Label>
          </g>)}
        </g>;
      })}
      <Label x={180} y={470} small>Each outlined track is share 1.</Label>
    </Drawing>
  </figure>;
}

/* ------------------------------------------------------------------ section 4 */

export function AttentionTensorDrawing() {
  return <figure data-figure="attention-tensor-axes">
    <div className="attention-flow-columns">
      <Drawing height={290} label="Two batched source memories have distinct real lengths but share rectangular storage; each position contains feature coordinates.">
        <Label x={180} y={24}>Batch N = B = 2; storage S = 5</Label>
        {[3, 5].map((length, example) => <g key={length}>
          <Cells x={example ? 193 : 22} y={62} rows={5} columns={4} cell={29} role="input" />
          {example === 0 && <rect x="22" y="149" width="116" height="58" fill="#080808" fillOpacity=".8" stroke={paint.muted} strokeDasharray="4 3" />}
          <Label x={example ? 251 : 80} y={238}>real length {length}</Label>
        </g>)}
        <Label x={180} y={274} small>Four feature columns drawn; PAD rows gray.</Label>
      </Drawing>
      <Drawing height={290} label="Source attention is target step by source position; output probabilities are target step by output vocabulary. These are different normalization axes.">
        <Label x={180} y={24}>One example, T = 3 writing steps</Label>
        <Cells x={18} y={73} rows={3} columns={5} cell={27} role="computed" />
        <Cells x={216} y={73} rows={3} columns={4} cell={27} role="computed" />
        <Label x={86} y={62} small>source positions S</Label>
        <Label x={270} y={62} small>output vocabulary V</Label>
        <Label x={86} y={185}>attention T × S</Label>
        <Label x={270} y={185}>output T × V</Label>
        <Label x={180} y={231} small>Each row sums across its own columns.</Label>
        <Label x={180} y={269} small>Only four vocabulary columns are drawn.</Label>
      </Drawing>
    </div>
  </figure>;
}

export function AttentionMaskDrawing({ admitted = false }) {
  const shares = admitted ? [1 / 3, 1 / 3, 1 / 3] : [.5, .5, 0];
  return <figure data-figure="attention-padding-anatomy">
    <Drawing fit height={300} label="Two real values and one PAD storage slot have equal raw scores. Masking excludes PAD before normalization, so it receives no share.">
      <Label x={180} y={22}>Real rows versus storage</Label>
      {['real A', 'real B', 'PAD'].map((label, index) => <g key={label}>
        <Label x={60 + index * 120} y={57} role="input">{label}</Label>
        <Cells x={39 + index * 120} y={70} rows={1} columns={1} cell={42}
          values={[[[2, 4, 0][index]]]} role={index === 2 ? 'muted' : 'input'} />
        <Label x={60 + index * 120} y={134} small>score 0</Label>
        <Arrow points={[[60 + index * 120, 144], [60 + index * 120, 170]]} />
        <Label x={60 + index * 120} y={190} role="computed">{index === 2 && !admitted ? 'excluded: 0' : `share ${number(shares[index])}`}</Label>
        <Arrow points={index === 1 ? [[180, 201], [180, 258]] : [[60 + index * 120, 201], [60 + index * 120, 228], [180, 228], [180, 258]]} />
      </g>)}
      <Label x={180} y={281} role="computed">read = {admitted ? 2 : 3}</Label>
    </Drawing>
  </figure>;
}

export function AttentionTrainingDrawing() {
  return <figure data-figure="attention-training-fork">
    <Drawing height={420} label="Source alone forms memory and decoder initialization. Shifted target prefix supplies previous tokens in training. Desired next targets enter cross entropy only, with target padding ignored.">
      <Label x={78} y={24} role="input">source</Label><Label x={276} y={24} role="input">reference answer</Label>
      <Cells x={18} y={42} rows={1} columns={3} cell={40} values={[['past', '…', 'EOS']]} />
      <Cells x={216} y={42} rows={1} columns={3} cell={40} values={[['w', '…', 'EOS']]} />
      <Arrow points={[[78, 83], [78, 114]]} />
      <Operation x={17} y={115} width={122} label="encoder" />
      <Arrow points={[[78, 146], [78, 180]]} />
      <Operation x={14} y={181} width={128} label="memory + init" />
      <Arrow points={[[276, 83], [276, 114]]} />
      <Operation x={214} y={115} width={122} label="shift prefix" />
      <Label x={276} y={166} small>BOS, w, …</Label>
      <Arrow points={[[276, 175], [276, 238], [243, 238]]} />
      <Arrow points={[[78, 212], [78, 238], [117, 238]]} />
      <Operation x={118} y={224} width={124} label="decoder/read" />
      <Arrow points={[[180, 255], [180, 279]]} />
      <Operation x={85} y={280} width={190} label="masked output logits" />
      <Arrow points={[[180, 311], [180, 345]]} />
      <Operation x={112} y={346} width={136} label="cross-entropy" />
      <Arrow points={[[337, 62], [353, 62], [353, 361], [249, 361]]} />
      <Label x={283} y={333} small>next target only</Label>
      <Label x={180} y={406} small>Ignore PAD rows; forbid PAD output.</Label>
    </Drawing>
  </figure>;
}

/* ------------------------------------------------------------------ section 5 */

export function AttentionOutputDrawing({ context = [1.240451338, .579487515] }) {
  const maximum = Math.max(...context), masses = context.map(value => Math.exp(value - maximum));
  const probability = masses[1] / (masses[0] + masses[1]);
  return <figure data-figure="attention-target-loss-path">
    <Drawing height={340} label="The two context coordinates become two class logits, normalize over classes, and meet a target only at the loss. The target never enters the read.">
      <Vector x={130} y={40} values={context} label="returned context c" />
      <Arrow points={[[180, 71], [180, 101]]} />
      <Operation x={76} y={102} width={208} label="copy to 2 class scores" />
      <Arrow points={[[180, 133], [180, 163]]} />
      <Operation x={114} y={164} width={132} label="class softmax" />
      <Arrow points={[[180, 195], [180, 213]]} />
      <Label x={180} y={232} role="computed">p₂ = {number(probability, 6)}</Label>
      <Arrow points={[[180, 242], [180, 265]]} />
      <Operation x={125} y={266} width={110} label="− log p₂" />
      <Label x={48} y={286} role="input" small>target 2</Label>
      <Arrow points={[[84, 281], [124, 281]]} />
      <Label x={180} y={328} role="computed">loss {number(-Math.log(probability), 6)}</Label>
    </Drawing>
  </figure>;
}

export function AttentionGradientDrawing({ result }) {
  return <figure data-figure="attention-backward-credit">
    <div className="attention-flow-columns">
    <Drawing height={385} label="Loss credit goes backward to context, then to each score. Query credit adds score credits times keys.">
      <Label x={180} y={23}>Credit to the scores and the query</Label>
      <Label x={180} y={56} role="computed">loss L = {number(result.loss, 6)}</Label>
      <Arrow points={[[180, 66], [180, 91]]} backward />
      <Vector x={130} y={92} values={result.contextGradient} role="backward" label="context credit g" side="right" />
      {result.scoreGradient.map((value, index) => <g key={index}>
        <Arrow points={index === 1 ? [[180, 123], [180, 182]] : [[180, 123], [180, 152], [60 + index * 120, 152], [60 + index * 120, 182]]} backward />
        <Label x={60 + index * 120} y={202} role="backward">{`∂L/∂e_${names[index]}`}</Label>
        <Label x={60 + index * 120} y={229} role="backward">{number(value, 6)}</Label>
        <Arrow points={index === 1 ? [[180, 240], [180, 311]] : [[60 + index * 120, 240], [60 + index * 120, 270], [180, 270], [180, 311]]} backward />
      </g>)}
      <Vector x={130} y={312} values={result.queryGradient} role="backward" label="query credit" side="right" />
      <Label x={180} y={370} small>Multiply each score credit by its key; add.</Label>
    </Drawing>
    <Drawing height={385} label="Context credit also reaches each returned value through its current share; each of the value's two coordinates receives the corresponding context derivative times that share.">
      <Label x={180} y={23}>Credit to the returned values</Label>
      <Vector x={130} y={72} values={result.contextGradient} role="backward" label="context credit g" />
      {result.attention.map((share, index) => <g key={index}>
        <Arrow points={index === 1 ? [[180, 103], [180, 155]] : [[180, 103], [180, 128], [60 + 120 * index, 128], [60 + 120 * index, 155]]} backward />
        <Operation x={17 + 120 * index} y={156} width={86} label={`× ${number(share)}`} />
        <Arrow points={[[60 + 120 * index, 187], [60 + 120 * index, 220]]} backward />
        <Cells x={30 + 120 * index} y={221} rows={2} columns={1} cell={60} height={38}
          role="backward" values={result.contextGradient.map(value => [share * value])} />
        <Label x={60 + 120 * index} y={320} role="backward">value {names[index]}</Label>
      </g>)}
      <Label x={180} y={364} small>Same credit direction × that value’s share.</Label>
    </Drawing>
    </div>
    <figcaption>Orange dashed wires carry backward loss derivatives, not forward values. “Credit to the scores and the query”: changing a score reallocates the read, and score credits sum through the keys to the query. “Credit to the returned values”: each value receives the context credit multiplied by its share.</figcaption>
  </figure>;
}

/** One gradient step on the query: the plane shows it move, the two bars show the recomputed loss. */
export function AttentionQueryStepDrawing({ query, keys, next, loss, nextLoss }) {
  return <AttentionQueryPlane query={query} keys={keys} next={next} title="One step moves the query">
    {[['loss before', loss, paint.input], ['loss after', nextLoss, paint.backward]].map(([label, value, fill], index) => <g key={label}>
      <Label x={100} y={360 + 26 * index} anchor="end" small>{label}</Label>
      <rect x="110" y={347 + 26 * index} width={Math.min(170, 120 * value)} height="17" fill={fill} />
      <Label x={290} y={360 + 26 * index} anchor="start" role="computed" small>{number(value, 4)}</Label>
    </g>)}
  </AttentionQueryPlane>;
}

/* ------------------------------------------------------------------ sections 6 and 7 */

export function AttentionGroupingDrawing() {
  return <figure data-figure="attention-grouped-development">
    <Drawing height={295} label="All requested forms of a lemma and aliases sharing a target are grouped before partitioning; complete groups go to training or development, never across both.">
      <Label x={180} y={24}>Partition groups, not individual requests</Label>
      <Label x={78} y={60} role="input">walk</Label><Label x={266} y={60} role="input">work + worke</Label>
      <Cells x={18} y={75} rows={1} columns={3} cell={40} height={35} values={[['past', 'ing', 's']]} />
      <Cells x={206} y={75} rows={2} columns={3} cell={40} height={35} values={[['past', 'ing', 's'], ['past', 'ing', 's']]} />
      <Label x={266} y={164} small>shared-form group</Label>
      <Arrow points={[[78, 111], [78, 201]]} />
      <Arrow points={[[266, 173], [266, 201]]} />
      <Label x={78} y={221} role="computed">one partition</Label>
      <Label x={266} y={221} role="computed">one partition</Label>
      <Label x={180} y={259} small>training: 451 lemmas, 1,353 rows</Label>
      <Label x={180} y={280} small>development: 149 lemmas, 447 rows</Label>
    </Drawing>
  </figure>;
}

const shareText = value => value < .005 ? '0' : value >= .995 ? '1' : value.toFixed(2).slice(1);
/** Rows are output steps, columns are source positions; brightness and number are the same source share. */
export function AttentionHeatmap({ columns, rows, selected, label, fit }) {
  const cell = Math.min(33, 306 / columns.length), height = 25;
  return <Drawing fit={fit} height={46 + rows.length * height} label={label}>
    {columns.map((token, index) => <g key={index}>
      <Label x={48 + cell * (index + .5)} y={14} role="muted" small>{index}</Label>
      <Label x={48 + cell * (index + .5)} y={33} role="input" small>{token}</Label>
    </g>)}
    {rows.map((row, index) => <g key={index}>
      <Label x={42} y={59 + index * height} anchor="end" role="computed" small>{row.label}</Label>
      {row.attention.map((value, column) => <g key={column}>
        <rect x={48 + cell * column} y={42 + index * height} width={cell} height={height} fill={`rgba(188,156,231,${value.toFixed(4)})`} stroke="#444" />
        <Label x={48 + cell * (column + .5)} y={59 + index * height} small plain fill={value > .7 ? '#101010' : paint.foreground}>{shareText(value)}</Label>
      </g>)}
    </g>)}
    {selected !== undefined && <rect x="48" y={42 + selected * height} width={cell * columns.length} height={height} fill="none" stroke="#fff" strokeWidth="2.5" />}
  </Drawing>;
}

/** Three complete 64-coordinate vectors as 8 × 8 grids; the same coordinate is outlined in each. */
export function AttentionCoordinateDrawing({ vectors, coordinate }) {
  return <Drawing fit={110} height={600} label={`${vectors.map(([label]) => label).join(', ')}: 64 coordinates each, with coordinate ${coordinate} outlined.`}>
    {vectors.map(([label, vector], index) => <g key={label}>
      <Label x={12} y={20 + 200 * index} anchor="start" role="computed">{label}</Label>
      <Cells x={12} y={30 + 200 * index} rows={8} columns={8} cell={42} height={20} role="computed" digits={2}
        values={Array.from({ length: 8 }, (_, row) => vector.slice(row * 8, row * 8 + 8))} />
      <rect x={12 + 42 * (coordinate % 8)} y={30 + 200 * index + 20 * Math.floor(coordinate / 8)} width="42" height="20" fill="none" stroke="#fff" strokeWidth="2.5" />
    </g>)}
  </Drawing>;
}

export function AttentionPaddingDrawing({ tokens, masked, current }) {
  return <Drawing fit={90} height={34 + tokens.length * 42} label="For each stored source position: its share with correct masking, then its share with the chosen storage slots allowed.">
    <Label x={72} y={16} anchor="start" small>gray: PAD masked</Label>
    <Label x={222} y={16} anchor="start" role="computed" small>violet: current</Label>
    {tokens.map((token, index) => <g key={index}>
      <Label x={62} y={53 + index * 42} anchor="end" role="input" small>{`${index} ${token}`}</Label>
      {[[masked?.[index] ?? 0, paint.muted], [current[index], paint.computed]].map(([value, fill], bar) => <g key={bar}>
        <rect x="72" y={32 + index * 42 + 17 * bar} width="210" height="13" fill="none" stroke="#444" />
        <rect x="72" y={32 + index * 42 + 17 * bar} width={210 * value} height="13" fill={fill} />
        <Label x={290} y={43 + index * 42 + 17 * bar} anchor="start" small fill={bar ? paint.computed : '#bbb'}>{value.toFixed(4)}</Label>
      </g>)}
    </g>)}
  </Drawing>;
}

export function AttentionAmbiguityDrawing() {
  return <figure data-figure="attention-ambiguous-mixtures">
    <div className="attention-flow-columns">
      {[[.4, .4, .2], [.2, .2, .6]].map((weights, index) => <AttentionValueDrawing key={index}
        title={`Shares ${weights.map(value => number(value)).join(', ')}`} frame={{ center: [.5, .55], scale: 170 }} range="Both axes start just below 0, end near 1.2."
        values={[[1, 0], [0, 1], [.5, .5]]} attention={weights} />)}
    </div>
    <figcaption>A, B and C are the values v₁, v₂ and v₃. The two contribution paths differ but end at the same diamond c = (.5, .5). With the same other inputs, a head receiving only this context cannot distinguish them.</figcaption>
  </figure>;
}

/* ------------------------------------------------------------------ section 8 */

export function AttentionWindowDrawing({ result, center, radius, renormalize }) {
  return <figure data-figure="attention-window-ruler">
    <Drawing fit={90} height={385} label="Five real source positions lie on a fixed ruler. Eligibility clips the window; Gaussian factors multiply the eligible softmax shares.">
      <Label x={180} y={22}>Choose donors, then weight by distance</Label>
      <rect x={30 + 60 * Math.max(0, center - radius - 1)} y="46"
        width={60 * (Math.min(5, center + radius) - Math.max(1, center - radius))}
        height="46" fill={paint.computed} fillOpacity=".16" />
      <line x1="30" y1="69" x2="330" y2="69" stroke={paint.forward} />
      <line x1={30 + 60 * (center - 1)} x2={30 + 60 * (center - 1)} y1="38" y2="98" stroke={paint.computed} strokeWidth="2" />
      {result.positions.map((position, index) => <g key={position}>
        <circle cx={30 + 60 * index} cy="69" r="6" fill={result.valid[index] ? paint.input : paint.muted} />
        <Label x={30 + 60 * index} y={116}>{position}</Label>
        <Label x={30 + 60 * index} y={135} small>{result.valid[index] ? 'in' : 'out'}</Label>
        <rect x={17 + 60 * index} y={250 - 65 * result.gaussian[index]} width="26"
          height={65 * result.gaussian[index]} fill={paint.computed} />
        <Label x={30 + 60 * index} y={268} small>{number(result.gaussian[index])}</Label>
        <Label x={30 + 60 * index} y={325} role="computed" small>{number(result.weights[index])}</Label>
      </g>)}
      <Label x={180} y={167} small>Gaussian distance factor: bar height 0 to 1</Label>
      <Label x={180} y={302} small>{renormalize ? 'final weight = product ÷ its sum' : 'final weight = in-window share × factor'}</Label>
      <Label x={180} y={356} small>Center {number(center)}, radius {number(radius)}.</Label>
      <Label x={180} y={376} small>Returned value = position number.</Label>
    </Drawing>
  </figure>;
}

export function AttentionWindowScoreDrawing({ result, scores, selected }) {
  return <figure data-figure="attention-window-score-shares">
    <Drawing fit height={298} label="For each of five positions: its score, its share after the window mask and its final weight after the distance factor.">
      <Label x={6} y={20} anchor="start" small>position</Label><Label x={106} y={20} role="input" small>score</Label>
      <Label x={246} y={20} role="computed" small>share, then final weight</Label>
      {result.positions.map((position, index) => {
        const y = 38 + 52 * index;
        return <g key={position}>
          {index === selected && <rect x="2" y={y - 3} width="356" height="46" fill="none" stroke="#fff" strokeWidth="2" />}
          <Label x={12} y={y + 25} anchor="start" small>{`${position} ${result.valid[index] ? 'in' : 'out'}`}</Label>
          <Label x={106} y={y + 25} role="input" small>{number(scores[index])}</Label>
          {[[result.base[index], 'none'], [result.weights[index], paint.computed]].map(([value, fill], bar) => <g key={bar}>
            <rect x="140" y={y + 3 + 19 * bar} width={150 * value} height="13" fill={fill} stroke={paint.computed} />
            <Label x={300} y={y + 14 + 19 * bar} anchor="start" role="computed" small>{number(value)}</Label>
          </g>)}
        </g>;
      })}
    </Drawing>
  </figure>;
}

export function AttentionMonotonicDrawing({ probabilities = [.5, .5, .5] }) {
  let remaining = 1;
  const reach = [];
  const chosen = probabilities.map(probability => { reach.push(remaining); const mass = remaining * probability; remaining *= 1 - probability; return mass; });
  return <figure data-figure="attention-monotonic-scan">
    <Drawing fit height={262} label="A scan starts with reaching mass one. At each visited source position it chooses with a Bernoulli probability or passes the remaining mass forward; no selection returns zero.">
      <Label x={180} y={22}>One scan: choose here, or move on</Label>
      {probabilities.map((probability, index) => <g key={index}>
        <Label x={55 + index * 120} y={55} role="input" small>{`reach ${number(reach[index])}`}</Label>
        <Operation x={11 + index * 120} y={66} width={88} label={`p_${index} = ${number(probability)}`} />
        {index < 2 && <Arrow points={[[100 + index * 120, 81], [130 + index * 120, 81]]} />}
        <Arrow points={[[55 + index * 120, 97], [55 + index * 120, 136]]} />
        <Label x={55 + index * 120} y={156} role="computed">choose</Label>
        <Label x={55 + index * 120} y={179} role="computed">{number(chosen[index], 4)}</Label>
      </g>)}
      <Label x={180} y={222}>nothing chosen {number(remaining, 4)} → zero value</Label>
      <Label x={180} y={248} small>Each arrow across passes reach × (1 − p).</Label>
    </Drawing>
  </figure>;
}

/** Two expected scans as one lattice: source positions across, output steps down. */
export function AttentionMonotonicLattice({ choose = .5 }) {
  const steps = [];
  let previous = [1, 0, 0];
  for (let step = 0; step < 2; step++) {
    let moving = 0;
    const reach = previous.map(mass => { const value = moving + mass; moving = value * (1 - choose); return value; });
    const chosen = reach.map(value => value * choose);
    steps.push({ reach, chosen, moved: reach.map(value => value * (1 - choose)) });
    previous = chosen;
  }
  const xs = [52, 163, 274];
  return <figure data-figure="attention-monotonic-lattice">
    <Drawing height={460} label={`Source positions across, output steps down, choose probability ${choose} everywhere. Output 1 chooses ${steps[0].chosen.join(', ')}. Output 2 reaches ${steps[1].reach.join(', ')} and chooses ${steps[1].chosen.join(', ')}.`}>
      {xs.map((x, index) => <Label key={x} x={x} y={16} role="input" small>position {index}</Label>)}
      <Label x={60} y={49} anchor="start" small>start 1</Label>
      <Arrow points={[[52, 25], [52, 72]]} />
      {steps.map((step, row) => {
        const y = 74 + 190 * row;
        return <g key={row}>
          <Label x={358} y={y - 8} anchor="end" role="input" small>output {row + 1}</Label>
          {xs.map((x, index) => <g key={x}>
            <rect x={x - 42} y={y} width="84" height="58" rx="5" fill="none" stroke={paint.foreground} />
            <Label x={x} y={y + 22} small>reach</Label>
            <Label x={x} y={y + 43}>{number(step.reach[index], 4)}</Label>
            <Arrow points={[[x + 43, y + 29], [x + (index < 2 ? 67 : 64), y + 29]]} />
            <Arrow points={[[x, y + 59], [x, y + 84]]} />
            <Label x={x} y={y + 100} role="computed" small>choose</Label>
            <Label x={x} y={y + 119} role="computed">{number(step.chosen[index], 4)}</Label>
            {row === 0 && <Arrow points={[[x, y + 128], [x, y + 188]]} />}
          </g>)}
        </g>;
      })}
      <Label x={180} y={412} small>Across: move on with reach × (1 − 0.5).</Label>
      <Label x={180} y={432} small>Down: choose with reach × 0.5.</Label>
      <Label x={180} y={452} small>{`Left over: ${number(steps[0].moved[2], 4)}, then ${number(steps[0].moved[2], 4)} + ${number(steps[1].moved[2], 4)}.`}</Label>
    </Drawing>
  </figure>;
}

export function AttentionCopyDrawing({ output, pGenerate }) {
  return <figure data-figure="attention-copy-aggregation">
    <Drawing fit height={368} label="Two Ada source occurrences aggregate into one word's copy probability; a separate vocabulary route mixes with copying.">
      <Label x={180} y={22}>Repeated positions, same word</Label>
      {['Ada .2', 'met .3', 'Ada .5'].map((token, index) => <Label key={index} x={60 + 120 * index} y={58} role="input">{token}</Label>)}
      <Arrow points={[[60, 68], [60, 158], [137, 158]]} />
      <Arrow points={[[300, 68], [300, 158], [223, 158]]} />
      <Operation x={139} y={143} width={82} label="Ada .7" />
      <Arrow points={[[180, 68], [180, 93]]} />
      <Label x={180} y={113} role="computed">met .3</Label>
      <Arrow points={[[180, 174], [180, 197]]} />
      <Label x={180} y={215} small>copy × {number(1 - pGenerate)} + vocabulary × {number(pGenerate)}</Label>
      {output.map((item, index) => <g key={item.word}>
        <Label x={24} y={252 + index * 28} anchor="start">{item.word}</Label>
        <rect x="80" y={238 + index * 28} width="200" height="17" fill="none" stroke="#555" />
        <rect x="80" y={238 + index * 28} width={200 * item.generated} height="17" fill={paint.parameter} />
        <rect x={80 + 200 * item.generated} y={238 + index * 28} width={200 * item.copied} height="17" fill={paint.computed} />
        <Label x={320} y={252 + index * 28} role="computed">{number(item.probability)}</Label>
      </g>)}
      <Label x={180} y={336} small>Amber: vocabulary route. Violet: copying.</Label>
      <Label x={180} y={356} small>Each outlined track is probability 1.</Label>
    </Drawing>
  </figure>;
}

export function AttentionTemperatureDrawing({ result }) {
  return <figure data-figure="attention-temperature-read">
    <Drawing fit height={238} label="Two source values have scores zero and log three. Temperature changes their normalized shares, then the same shares multiply values two and ten.">
      {[2, 10].map((value, index) => <g key={value}>
        <Label x={90 + 180 * index} y={22} role="input">value {value}</Label>
        <Label x={90 + 180 * index} y={48} role="input">score {number(result.scores[index])}</Label>
        <rect x={55 + 180 * index} y="62" width="70" height="106" fill="none" stroke="#555" />
        <rect x={55 + 180 * index} y={168 - 106 * result.weights[index]} width="70" height={106 * result.weights[index]} fill={paint.computed} />
        <Label x={90 + 180 * index} y={189} role="computed">share {number(result.weights[index])}</Label>
      </g>)}
      <Label x={180} y={227}>read = {number(result.context, 4)}</Label>
    </Drawing>
  </figure>;
}

export function AttentionLocationDrawing() {
  return <figure data-figure="attention-location-convolution">
    <Drawing height={352} label="A three-tap filter multiplies a window of previous source shares and sums them. That position feature joins the current query and key before the nonlinear scorer.">
      <Label x={180} y={24}>Where was the previous read?</Label>
      <Cells x={47} y={48} rows={1} columns={5} cell={53} values={[[0, .1, .7, .2, 0]]} role="input" />
      <rect x="99" y="44" width="163" height="62" fill="none" stroke={paint.foreground} strokeWidth="2" />
      <Label x={180} y={128} small>Selected three positions: (.1, .7, .2)</Label>
      <Arrow points={[[180, 138], [180, 168]]} />
      <Cells x={117} y={170} rows={1} columns={3} cell={42} values={[[.25, .5, .25]]} role="parameter" />
      <Label x={252} y={195} anchor="start" role="parameter" small>filter taps</Label>
      <Arrow points={[[180, 213], [180, 243]]} />
      <Label x={180} y={265} role="computed">.025 + .35 + .05 = .425</Label>
      <Arrow points={[[180, 275], [180, 293]]} />
      <Label x={180} y={312} small>current tanh(query + key + location)</Label>
      <Label x={180} y={340} small>One example filter; real systems learn many.</Label>
    </Drawing>
  </figure>;
}

export function AttentionPyramidDrawing() {
  return <figure data-figure="attention-speech-pyramid">
    <Drawing height={296} label="Adjacent feature vectors concatenate into pairs before a bidirectional recurrent layer. Two time positions become one lower-resolution position; backward arrows reveal future access.">
      <Label x={180} y={24}>Pair adjacent time vectors</Label>
      {Array.from({ length: 4 }, (_, index) => <g key={index}>
        <Cells x={28 + index * 82} y={42} rows={2} columns={1} cell={28} />
        <Label x={42 + index * 82} y={115} small>time {index}</Label>
      </g>)}
      {[42, 206].map(x => <g key={x}>
        <Arrow points={[[x, 123], [x, 142], [x + 41, 142], [x + 41, 168]]} />
        <polyline points={`${x + 82},123 ${x + 82},142 ${x + 41},142`} fill="none" stroke={paint.forward} strokeWidth="1.5" />
        <Cells x={x - 15} y={169} rows={1} columns={4} cell={28} />
      </g>)}
      <Arrow points={[[140, 178], [190, 178]]} />
      <Arrow points={[[190, 190], [140, 190]]} />
      <Label x={180} y={223} small>Recurrent links run forward and backward.</Label>
      <Label x={180} y={252} small>Four positions → two; feature width doubles.</Label>
      <Label x={180} y={281} small>Each such layer halves the number of positions.</Label>
    </Drawing>
  </figure>;
}

export function AttentionCoverageDrawing() {
  const rows = [[.6, .3, .1], [.2, .5, .3], [.8, .8, .4], [.1, .2, .7], [.1, .2, .4]];
  return <figure data-figure="attention-coverage-tally">
    <Drawing height={358} label="Past source shares add into a coverage tally. Current shares overlap that tally coordinatewise; their minima add into a penalty.">
      <Label x={180} y={22}>Shares by source position</Label>
      {names.map((name, index) => <Label key={name} x={166 + 52 * index} y={48} role="input" small>{name}</Label>)}
      {['first read', 'second read', 'sum: coverage', 'current read', 'min overlap'].map((label, index) => <g key={label}>
        <Label x={130} y={79 + index * 48} anchor="end" small>{label}</Label>
        <Cells x={140} y={58 + index * 48} rows={1} columns={3} cell={52} height={34} values={[rows[index]]}
          role={index === 2 || index === 4 ? 'computed' : 'input'} />
      </g>)}
      <Label x={180} y={318} role="computed">penalty .1 + .2 + .4 = .7</Label>
      <Label x={180} y={346} small>Next tally (.9, 1, 1.1): its total is 3, not 1.</Label>
    </Drawing>
  </figure>;
}

export function AttentionCacheDrawing() {
  return <figure data-figure="attention-cache-ownership">
    <Drawing height={372} label="One fixed source memory and projected key cache fans into distinct candidate reads. Each candidate owns its query, recurrent state, previous combined vector and prefix.">
      <Label x={180} y={22}>One source, separate histories</Label>
      <Label x={180} y={48} role="input" small>memory H and its projected keys</Label>
      <Cells x={120} y={58} rows={4} columns={4} cell={30} role="input" />
      <Arrow points={[[180, 179], [180, 210], [83, 210], [83, 240]]} />
      <Arrow points={[[180, 210], [279, 210], [279, 240]]} />
      <Operation x={26} y={241} width={114} label="candidate A" />
      <Operation x={222} y={241} width={114} label="candidate B" />
      <Label x={83} y={296} small>query A, state A</Label><Label x={279} y={296} small>query B, state B</Label>
      <Label x={83} y={319} small>fed A, prefix A</Label><Label x={279} y={319} small>fed B, prefix B</Label>
      <Label x={180} y={358} small>Share the source; keep candidate states apart.</Label>
    </Drawing>
  </figure>;
}
