import { useState } from 'react';
import { flowNumber as n } from './LessonFlow.jsx';
import { norm, squash } from '../../data/capsule-models.js';
import './neural-lesson-elements.css';
import './capsule-flow.css';

export const capsuleInk = { input: '#77c9db', learned: '#e2b55a', output: '#b69ee8', neutral: '#ddd', line: '#929292', gradient: '#eb9859' };
const { input, learned, output, neutral, line, gradient } = capsuleInk;

export function CapsuleDrawing({ name, label, height = 300, children }) {
  return <figure className="capsule-flow-figure" data-figure={name}>
    <svg viewBox={`0 0 320 ${height + 12}`} role="img" aria-label={label}>{children}</svg>
  </figure>;
}
// Side-by-side panels that stack whenever a column would shrink the drawing labels below 12 px.
export function CapsuleColumns({ count = 2, children }) {
  return <div className="capsule-cols"><div className={`capsule-cols-grid capsule-cols-${count}`}>{children}</div></div>;
}
// A table whose rows become labelled cards in narrow columns. Long tables show an excerpt first.
/* Two panels with their controls: side by side when wide, controls between the panels when stacked. */
export function CapsuleSplit({ panels, children }) {
  return <div className="capsule-cols"><div className="capsule-split">{panels[0]}<div className="capsule-split-controls">{children}</div>{panels[1]}</div></div>;
}
export function CapsuleTable({ caption, headers, rows, excerpt = 0, excerptNote }) {
  const [all, setAll] = useState(false);
  const shown = excerpt && !all ? rows.slice(0, excerpt) : rows;
  return <figure className="capsule-table" aria-label={caption}>
    <p className="capsule-table-caption">{caption}</p>
    <table><thead><tr>{headers.map((head, index) => <th key={index} scope="col">{head}</th>)}</tr></thead>
      <tbody>{shown.map((row, r) => <tr key={r}>{row.map((cell, c) => c === 0
        ? <th key={c} scope="row" data-label={typeof headers[c] === 'string' ? headers[c] : undefined}>{cell === '' || cell === null || cell === undefined ? '—' : cell}</th>
        : <td key={c} data-label={typeof headers[c] === 'string' ? headers[c] : undefined}>{cell === '' || cell === null || cell === undefined ? '—' : cell}</td>)}</tr>)}</tbody></table>
    {excerpt > 0 && rows.length > excerpt && <p className="capsule-table-more">{all ? `All ${rows.length} rows.` : `${excerpt} of ${rows.length} rows${excerptNote ? `, ${excerptNote}` : ''}.`} <button type="button" onClick={() => setAll(value => !value)}>{all ? `Show ${excerpt} rows` : `Show all ${rows.length} rows`}</button></p>}
  </figure>;
}
function Label({ x, y, children, color = neutral, anchor = 'middle', small = false, rotate }) {
  return <text x={x} y={y} fill={color} textAnchor={anchor} className={small ? 'capsule-flow-small' : undefined} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>{children}</text>;
}
export function CapsuleWire({ x1, y1, x2, y2, color = line, dash, width = 1.8, head = 6 }) {
  const radius = Math.hypot(x2 - x1, y2 - y1);
  if (radius < 1e-9) return null;
  const ux = (x2 - x1) / radius, uy = (y2 - y1) / radius, h = Math.min(head, radius * .6), w = h / 2;
  return <g fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <path d={`M${x2 - h * ux - w * uy},${y2 - h * uy + w * ux} L${x2},${y2} L${x2 - h * ux + w * uy},${y2 - h * uy - w * ux}`} strokeDasharray="none" />
  </g>;
}
function Operation({ x = 160, y, width = 140, children }) {
  return <g><rect x={x - width / 2} y={y - 18} width={width} height="36" rx="7" fill="#0b0b0b" stroke={neutral} /><Label x={x} y={y + 5}>{children}</Label></g>;
}
function MapGrid({ x, y, size = 4, rows = size, side = 80, color = input, selected, depth = 1, values }) {
  return <g>{Array.from({ length: depth }, (_, index) => <rect key={`plane-${index}`} x={x + index * 5} y={y - index * 5} width={side} height={side * rows / size} fill="#090909" stroke={color} opacity={index === depth - 1 ? 1 : .55} />)}
    {Array.from({ length: size * rows }, (_, index) => {
      const cell = side / size;
      return <rect key={index} x={x + depth * 5 - 5 + index % size * cell} y={y - depth * 5 + 5 + Math.floor(index / size) * cell} width={cell} height={cell} fill={values ? `rgb(${values[index] * 255} ${values[index] * 255} ${values[index] * 255})` : index === selected ? '#262626' : 'none'} stroke={index === selected ? neutral : color} strokeWidth={index === selected ? 2.5 : .5} />;
    })}</g>;
}
function CoordinateVector({ x, y, count, width = 112, height = 24, color = output, selected, fill = 'none' }) {
  return <g>{Array.from({ length: count }, (_, index) => <rect key={index} x={x + index * width / count} y={y} width={width / count} height={height} fill={index === selected ? '#262626' : fill} stroke={index === selected ? neutral : color} strokeWidth={index === selected ? 2.5 : 1} />)}</g>;
}
function Axes({ originX = 145, originY = 170, scale = 45, limit = 2.5, minX = -limit, minY = -limit, maxY = limit, xlabel = 'coordinate 1', ylabel = 'coordinate 2', xlabelY = originY + 25, ylabelX = originX, ylabelY = originY - scale * maxY - 15, ylabelAnchor = 'middle', showZero = true }) {
  return <g><CapsuleWire x1={originX + scale * minX} y1={originY} x2={originX + scale * limit} y2={originY} /><CapsuleWire x1={originX} y1={originY - scale * minY} x2={originX} y2={originY - scale * maxY} /><Label x={originX + scale * limit} y={xlabelY} anchor="end" small>{xlabel}</Label><Label x={ylabelX} y={ylabelY} anchor={ylabelAnchor} small>{ylabel}</Label>{showZero && <Label x={originX - 8} y={originY + 19} anchor="end" small>0</Label>}</g>;
}
function VectorArrow({ vector, start = [0, 0], color = output, originX = 145, originY = 170, scale = 45, dash, width }) {
  return <CapsuleWire x1={originX + scale * start[0]} y1={originY - scale * start[1]} x2={originX + scale * vector[0]} y2={originY - scale * vector[1]} color={color} dash={dash} width={width} />;
}

// A framed square plane with ticks at ±limit; planeScale maps vectors onto it.
const planeFrame = { left: 58, top: 46, side: 236, cx: 176, cy: 164 };
const planeLimits = [.05, .1, .2, .3, .5, .8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
const fitLimit = vectors => { const largest = Math.max(...vectors.flat().map(Math.abs)); return largest ? planeLimits.find(limit => limit >= largest * 1.08) ?? planeLimits.at(-1) : 1; };
function VectorPlane({ title, limit }) {
  const { left, top, side, cx, cy } = planeFrame;
  return <g>
    <Label x={160} y={22}>{title}</Label>
    <rect x={left} y={top} width={side} height={side} fill="none" stroke="#3b3b3b" />
    <path d={`M${left},${cy} H${left + side} M${cx},${top} V${top + side}`} stroke="#555" strokeWidth="1" />
    <Label x={left} y={top + side + 18} small>−{limit}</Label><Label x={cx} y={top + side + 18} small>0</Label><Label x={left + side} y={top + side + 18} small>{limit}</Label>
    <Label x={left - 6} y={top + 5} anchor="end" small>{limit}</Label><Label x={left - 6} y={cy + 5} anchor="end" small>0</Label><Label x={left - 6} y={top + side - 4} anchor="end" small>−{limit}</Label>
    <Label x={cx} y={top + side + 38} small>coordinate 1</Label>
    <Label x={18} y={cy} small rotate={-90}>coordinate 2</Label>
  </g>;
}
const onPlane = (start, end, limit) => { const s = planeFrame.side / 2 / limit; return [planeFrame.cx + s * start[0], planeFrame.cy - s * start[1], planeFrame.cx + s * end[0], planeFrame.cy - s * end[1]]; };
const arrowLength = ([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1);
// How far two nearly parallel arrows run on top of each other, as a fraction of the shorter one.
export const arrowOverlap = (a, b) => Math.max(overlapAlong(a, b), overlapAlong(b, a));
function overlapAlong(a, b, clearance = 7) {
  const la = arrowLength(a), lb = arrowLength(b);
  if (la < 1 || lb < 1) return 0;
  const ux = (a[2] - a[0]) / la, uy = (a[3] - a[1]) / la, vx = (b[2] - b[0]) / lb, vy = (b[3] - b[1]) / lb;
  if (Math.abs(ux * vy - uy * vx) > .2) return 0;
  const along = (x, y) => (x - a[0]) * ux + (y - a[1]) * uy, across = (x, y) => (y - a[1]) * ux - (x - a[0]) * uy;
  const p = along(b[0], b[1]), q = along(b[2], b[3]), from = Math.max(0, Math.min(p, q)), to = Math.min(la, Math.max(p, q));
  if (to - from < 1) return 0;
  const middle = ((from + to) / 2 - p) / (q - p || 1);
  const distance = Math.abs(across(b[0], b[1]) + middle * (across(b[2], b[3]) - across(b[0], b[1])));
  return distance < clearance ? (to - from) / Math.min(la, lb) : 0;
}
// Move arrows that would cover each other sideways into parallel lanes.
export function separateArrows(arrows, gap = 8) {
  const placed = [];
  for (const arrow of arrows) {
    const length = arrowLength(arrow);
    if (length < 1) { placed.push(arrow); continue; }
    let nx = -(arrow[3] - arrow[1]) / length, ny = (arrow[2] - arrow[0]) / length;
    if (nx < -1e-9 || (Math.abs(nx) < 1e-9 && ny < 0)) { nx = -nx; ny = -ny; }
    const options = [0, 1, -1, 2, -2, 3, -3].map(lane => {
      const moved = [arrow[0] + lane * gap * nx, arrow[1] + lane * gap * ny, arrow[2] + lane * gap * nx, arrow[3] + lane * gap * ny];
      return { moved, covered: Math.max(0, ...placed.map(other => arrowOverlap(moved, other))) };
    });
    placed.push((options.find(option => option.covered < .12) ?? options.reduce((best, option) => option.covered < best.covered ? option : best)).moved);
  }
  return placed;
}
// An arrow on the plane; one shorter than its own head is drawn as a dot.
function PlaneArrow({ arrow, color, dash, width = 2.4 }) {
  const length = arrowLength(arrow);
  if (length < .05) return null;
  if (length < 4) return <circle cx={arrow[2]} cy={arrow[3]} r="2.4" fill={color} />;
  return <CapsuleWire x1={arrow[0]} y1={arrow[1]} x2={arrow[2]} y2={arrow[3]} color={color} dash={dash} width={width} />;
}

export function CapsuleAnatomy() {
  return <CapsuleDrawing name="capsule-anatomy" label="An arrow from zero to coordinates 0.3 and 0.4, with projected coordinate values, length 0.5 and direction" height={300}>
    <Axes originX={65} originY={220} scale={320} limit={.55} minX={0} minY={0} xlabelY={265} />
    <path d="M65,92 H161 V220" stroke={input} fill="none" strokeDasharray="3 4" />
    <VectorArrow vector={[.3, .4]} originX={65} originY={220} scale={320} color={input} />
    <Label x={200} y={25} color={input}>u = (0.3, 0.4)</Label>
    <Label x={161} y={241} color={input}>0.3</Label><Label x={53} y={99} color={input} anchor="end">0.4</Label>
    <Label x={226} y={140}>length 0.5</Label><Label x={226} y={168}>direction ↗</Label>
    <Label x={160} y={292} small>Both coordinates describe one entity.</Label>
  </CapsuleDrawing>;
}

export function CapsuleGroupDrawing({ row, column, type }) {
  const selected = row * 4 + column;
  return <CapsuleDrawing name="capsule-grouping" label={`Sixteen channel planes at the same 4 by 4 location; type ${type} groups channels ${type * 4} to ${type * 4 + 3} into child ${selected * 4 + type}`} height={390}>
    <Label x={160} y={22} color={input}>16 channel planes · 4 × 4</Label>
    <MapGrid x={102} y={59} depth={4} selected={selected} />
    <Label x={160} y={162}>same cell ({row}, {column})</Label>
    <CapsuleWire x1={160} y1={172} x2={160} y2={200} />
    {Array.from({ length: 4 }, (_, capsuleType) => <g key={capsuleType}>
      <Label x={28} y={229 + capsuleType * 37} anchor="start" color={capsuleType === type ? neutral : line}>type {capsuleType}</Label>
      <CoordinateVector x={109} y={210 + capsuleType * 37} count={4} color={input} />
      <Label x={272} y={228 + capsuleType * 37} small>{capsuleType * 4}–{capsuleType * 4 + 3}</Label>
      {capsuleType === type && <rect x="102" y={204 + capsuleType * 37} width="126" height="36" fill="none" stroke={neutral} strokeWidth="2" />}
    </g>)}
    <Label x={160} y={380} small>4 coordinates; values unchanged.</Label>
  </CapsuleDrawing>;
}

export function CapsulePartWholeDrawing() {
  return <CapsuleDrawing name="capsule-parts" label="Two wheels predict a bicycle centre through different part-to-whole offsets" height={230}>
    <circle cx="65" cy="141" r="31" stroke={input} fill="none" /><circle cx="254" cy="141" r="31" stroke={input} fill="none" />
    <path d="M65,141 L128,79 L163,141 Z M128,79 L203,79 L163,141 M203,79 L254,141 M203,79 L198,56 H221" stroke={line} strokeWidth="2" fill="none" />
    <circle cx="160" cy="102" r="5" fill={output} />
    <CapsuleWire x1={69} y1={133} x2={150} y2={105} color={learned} />
    <CapsuleWire x1={245} y1={130} x2={170} y2={105} color={learned} />
    <Label x={160} y={29} color={output}>predicted whole centre</Label>
    <Label x={65} y={203} color={input}>rear wheel</Label><Label x={254} y={203} color={input}>front wheel</Label>
    <Label x={160} y={225} small>Different relations; one whole.</Label>
  </CapsuleDrawing>;
}
export function CapsuleVoteDrawing() {
  return <CapsuleDrawing name="capsule-vote-transform" label="One four-coordinate child is transformed by two separate 8 by 4 learned matrices into two eight-coordinate parent votes" height={390}>
    <Label x={160} y={25} color={input}>one child i · 4 coordinates</Label>
    <CoordinateVector x={104} y={44} count={4} color={input} />
    {[0, 1].map(parent => <g key={parent}>
      <CapsuleWire x1={parent ? 186 : 134} y1={74} x2={parent ? 246 : 74} y2={109} />
      <Label x={parent ? 246 : 74} y={130} color={learned}>W<tspan dy="4" fontSize="12.5">i{parent ? 'B' : 'A'}</tspan></Label>
      <MapGrid x={parent ? 214 : 42} y={153} size={4} rows={8} side={64} color={learned} />
      <Label x={parent ? 246 : 74} y={303} small>8 out × 4 in</Label>
      <CapsuleWire x1={parent ? 246 : 74} y1={313} x2={parent ? 246 : 74} y2={333} />
      <CoordinateVector x={parent ? 190 : 18} y={342} count={8} />
      <Label x={parent ? 246 : 74} y={384} color={output}>vote for {parent ? 'B' : 'A'}</Label>
    </g>)}
  </CapsuleDrawing>;
}

const childSeries = ['#77c9db', '#e2b55a', '#b69ee8'];
const niceLimits = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
// Shared axis limit for the two head-to-tail planes: every partial sum fits inside the frame.
export function contributionLimit(votes, state) {
  let largest = 0;
  for (const parent of [0, 1]) {
    let end = [0, 0];
    votes.forEach((row, child) => { end = end.map((value, k) => value + state.coupling[child][parent] * row[parent][k]); largest = Math.max(largest, ...end.map(Math.abs)); });
  }
  return niceLimits.find(limit => limit >= largest * 1.08) ?? niceLimits.at(-1);
}
export function CapsuleContributionDrawing({ votes, state, parent, limit = contributionLimit(votes, state) }) {
  const name = parent ? 'B' : 'A';
  let end = [0, 0];
  const exact = [...votes.map((row, child) => {
    const start = end;
    end = end.map((value, coordinate) => value + state.coupling[child][parent] * row[parent][coordinate]);
    return onPlane(start, end, limit);
  }), onPlane([0, 0], state.sums[parent], limit)];
  const arrows = separateArrows(exact), shifted = arrows.some((arrow, index) => arrow.some((value, k) => Math.abs(value - exact[index][k]) > .01));
  return <CapsuleDrawing name={`capsule-contributions-${parent}`} label={`Parent ${name}: weighted child votes placed head-to-tail, with overlapping arrows side by side; axes run from minus ${limit} to ${limit}`} height={438}>
    <VectorPlane title={`Parent ${name} · head-to-tail sum`} limit={limit} />
    <circle cx={planeFrame.cx} cy={planeFrame.cy} r="2" fill={neutral} />
    {votes.map((row, child) => <PlaneArrow key={child} arrow={arrows[child]} color={childSeries[child]} width={2.6} />)}
    <PlaneArrow arrow={arrows.at(-1)} color={neutral} dash="5 4" width={1.6} />
    {votes.map((row, child) => <Label key={child} x={160} y={346 + 22 * child} color={childSeries[child]} small>child {child + 1}: {n(state.coupling[child][parent], 4)} × ({row[parent].map(value => n(value)).join(', ')})</Label>)}
    <Label x={160} y={412} small>dashed sum ({state.sums[parent].map(value => n(value, 4)).join(', ')})</Label>
    {shifted && <Label x={160} y={434} small>Overlaps are drawn side by side.</Label>}
  </CapsuleDrawing>;
}

export function CapsuleSquashDrawing({ values }) {
  const result = squash(values), radius = norm(values), limit = fitLimit([values, result]);
  const arrows = separateArrows([values, result].map(vector => onPlane([0, 0], vector, limit)));
  return <CapsuleColumns>
    <CapsuleDrawing name="capsule-squash-vectors" label={`Input and squashed output arrows on the same coordinate axes, side by side; squash preserves direction; axes run from minus ${limit} to ${limit}`} height={388}>
      <VectorPlane title="input and output arrows" limit={limit} />
      <PlaneArrow arrow={arrows[0]} color={input} />
      <PlaneArrow arrow={arrows[1]} color={output} />
      <Label x={160} y={340} color={input}>input ({values.map(value => n(value, 2)).join(', ')})</Label>
      <Label x={160} y={363} color={output}>output ({result.map(value => n(value, 4)).join(', ')})</Label>
      <Label x={160} y={385} small>Both start at 0; drawn side by side.</Label>
    </CapsuleDrawing>
    <CapsuleDrawing name="capsule-squash-curve" label="Input radius against output length on the curve r squared over 1 plus r squared, with the current point marked" height={310}>
      <Label x={160} y={23}>output length (a score)</Label>
      <path d="M44,45 V241 H289" stroke={line} fill="none" />
      <polyline points={Array.from({ length: 121 }, (_, index) => { const r = index / 20; return `${44 + r * 40},${241 - 180 * r * r / (1 + r * r)}`; }).join(' ')} stroke={output} fill="none" strokeWidth="2" />
      {[0, .5, 1].map(value => <Label key={value} x={32} y={246 - value * 180} anchor="end" small>{value}</Label>)}
      {[0, 1, 3, 6].map(value => <Label key={value} x={44 + value * 40} y={267} small>{value}</Label>)}
      {radius <= 6 && <circle cx={44 + radius * 40} cy={241 - 180 * norm(result)} r="5" fill={input} />}
      <Label x={160} y={297}>input radius r →</Label>
    </CapsuleDrawing>
  </CapsuleColumns>;
}

export function CapsuleRoutingDrawing({ state }) {
  return <CapsuleDrawing name="capsule-routing" label={`Routing step ${state.step}: each child's shares over the two parents sum to 1; the shares lead to the sums, squash and the next-step agreement`} height={482}>
    <Label x={160} y={22}>step {state.step} · each child's shares</Label>
    {[0, 1, 2].map(child => <g key={child}>
      <circle cx={52 + child * 108} cy="58" r="15" fill="none" stroke={input} />
      <Label x={52 + child * 108} y={63} color={input}>{child + 1}</Label>
      <Label x={52 + child * 108} y={98} small>A {n(state.coupling[child][0], 3)}</Label>
      <Label x={52 + child * 108} y={120} small>B {n(state.coupling[child][1], 3)}</Label>
      <CapsuleWire x1={52 + child * 108} y1={130} x2={child === 0 ? 70 : child === 1 ? 86 : 102} y2={166} />
      <CapsuleWire x1={52 + child * 108} y1={130} x2={child === 0 ? 218 : child === 1 ? 234 : 250} y2={166} />
    </g>)}
    {[0, 1].map(parent => <g key={parent}>
      <Operation x={80 + parent * 160} y={186} width={118}>sum for {parent ? 'B' : 'A'}</Operation>
      <Label x={80 + parent * 160} y={226} color={output} small>({state.sums[parent].map(value => n(value, 3)).join(', ')})</Label>
      <CapsuleWire x1={80 + parent * 160} y1={236} x2={80 + parent * 160} y2={254} />
      <Operation x={80 + parent * 160} y={274} width={118}>squash</Operation>
      <Label x={80 + parent * 160} y={314} color={output} small>v ({state.outputs[parent].map(value => n(value, 3)).join(', ')})</Label>
      <Label x={80 + parent * 160} y={336} color={output} small>length {n(state.lengths[parent], 4)}</Label>
      <CapsuleWire x1={80 + parent * 160} y1={346} x2={80 + parent * 160} y2={364} />
    </g>)}
    <Operation y={384} width={290}>dot each vote with its parent</Operation>
    <CapsuleWire x1={160} y1={404} x2={160} y2={420} />
    <Operation y={440} width={250}>add agreements to logits</Operation>
    <Label x={160} y={482} small>If another step remains: softmax again.</Label>
  </CapsuleDrawing>;
}

export function CapsuleLifetimeDrawing() {
  return <CapsuleDrawing name="capsule-state-lifetime" label="Learned weights persist between images while each image's routing logits begin at zero" height={250}>
    <MapGrid x={132} y={26} side={48} size={3} color={learned} />
    <Label x={160} y={105} color={learned}>learned W · shared by every image</Label>
    <CapsuleWire x1={138} y1={117} x2={76} y2={149} /><CapsuleWire x1={182} y1={117} x2={244} y2={149} />
    <CoordinateVector x={18} y={161} count={4} color={input} /><CoordinateVector x={190} y={161} count={4} color={input} />
    <Label x={74} y={218} small>image 1: b starts 0</Label><Label x={246} y={218} small>image 2: b starts 0</Label>
  </CapsuleDrawing>;
}

// The vote tensor drawn between the regrouped children and the class vectors: rows are children,
// columns are classes, every cell is one predicted class vector.
function VoteTensor({ y, classic }) {
  const rows = [0, 1, 2, null, classic ? 1151 : 63], cell = 22, x0 = 78;
  return <g>
    <Label x={160} y={y} color={output}>votes · {classic ? '1,152' : '64'} children × 10 classes</Label>
    <Label x={x0 - 6} y={y + 24} anchor="end" small>child</Label>
    {Array.from({ length: 10 }, (_, column) => <Label key={column} x={x0 + column * cell + cell / 2} y={y + 24} small>{column}</Label>)}
    {rows.map((child, r) => child === null
      ? <Label key={r} x={x0 + 5 * cell} y={y + 45 + r * 18} small>⋮</Label>
      : <g key={r}>
        <Label x={x0 - 6} y={y + 45 + r * 18} anchor="end" small color={r === 0 ? input : neutral}>{child}</Label>
        {Array.from({ length: 10 }, (_, column) => <rect key={column} x={x0 + column * cell + 2} y={y + 34 + r * 18} width={cell - 4} height={13} fill={r === 0 ? '#2a2238' : 'none'} stroke={output} strokeWidth={r === 0 ? 1.6 : .8} />)}
      </g>)}
    <Label x={160} y={y + 148} small>each cell: one {classic ? '16' : '8'}-coordinate vote</Label>
  </g>;
}
export function CapsuleClassifierDrawing({ classic = false }) {
  const stages = classic
    ? [[1, 28, 'image · 28 × 28'], [256, 20, '256 channels · 20 × 20'], [256, 6, '32 types × 8 · 6 × 6']]
    : [[1, 8, 'image · 8 × 8'], [32, 8, '32 channels · 8 × 8'], [16, 4, '4 types × 4 · 4 × 4']];
  const actualImage = [0,0,0,.3125,1,.1875,0,0,0,0,.0625,.9375,1,.25,0,0,0,0,.625,1,1,.0625,0,0,0,.1875,1,1,.9375,.25,.125,0,0,.625,1,1,1,1,.75,0,0,.0625,.4375,.875,.8125,.375,.3125,0,0,0,0,.6875,.75,0,0,0,0,0,0,.25,.625,0,0,0];
  return <CapsuleDrawing name={classic ? 'capsule-classic-topology' : 'capsule-classifier'} label={classic ? 'Classic 28 by 28 CapsNet: changing spatial grids, grouped coordinates, a vote tensor of 1,152 children by 10 classes, routing and ten 16-coordinate class vectors' : 'Small 8 by 8 classifier on source image 251: spatial tensors group into 64 four-vectors, every child votes for all ten classes, routing combines the votes into ten eight-coordinate class vectors whose lengths are the scores'} height={1205}>
    {stages.map(([channels, size, text], index) => <g key={index}>
      <Label x={160} y={24 + index * 170} color={index ? output : input}>{text}</Label>
      <MapGrid x={(320 - 84 * size / stages[0][1]) / 2 - (Math.min(channels, 4) - 1) * 5} y={47 + index * 170} side={84 * size / stages[0][1]} size={size} depth={Math.min(channels, 4)} color={index ? output : input} values={!classic && index === 0 ? actualImage : undefined} />
      <CapsuleWire x1={160} y1={144 + index * 170} x2={160} y2={160 + index * 170} />
    </g>)}
    <Label x={160} y={534}>regroup {classic ? '1,152 × 8' : '64 × 4'} coordinates</Label>
    {[0, 1, 2].map(index => <CoordinateVector key={index} x={104} y={550 + 30 * index} count={classic ? 8 : 4} color={input} />)}
    <Label x={235} y={597} small>⋮</Label>
    <CapsuleWire x1={160} y1={645} x2={160} y2={668} />
    <Label x={160} y={688} color={learned} small>learned transform per child–class pair</Label>
    <CapsuleWire x1={160} y1={696} x2={160} y2={712} />
    <VoteTensor y={732} classic={classic} />
    <CapsuleWire x1={160} y1={888} x2={160} y2={906} />
    <Operation y={926} width={250}>routing · {classic ? '3' : '1 or 3'} steps</Operation>
    <CapsuleWire x1={160} y1={946} x2={160} y2={962} />
    {Array.from({ length: 10 }, (_, row) => <g key={row}><CoordinateVector x={75} y={972 + row * 18} count={classic ? 16 : 8} width={170} height={14} /><Label x={55} y={984 + row * 18} small>{row}</Label></g>)}
    <Label x={160} y={1176} color={output}>10 vectors · each {classic ? 16 : 8} coordinates</Label>
    <Label x={160} y={1204}>length of each → longest class</Label>
  </CapsuleDrawing>;
}

export function CapsuleDecoderDrawing({ selected = 4 }) {
  const maskTop = 476, gap = 18;
  return <CapsuleDrawing name="capsule-decoder-boundary" label={`Ten class vectors; only class ${selected} passes the mask; the true training label and the inference argmax are separate mask choices; labels never enter the encoder`} height={890}>
    <Label x={160} y={23} color={output}>10 class vectors × 8 coordinates</Label>
    {Array.from({ length: 10 }, (_, index) => <g key={index}>
      <CoordinateVector x={80} y={42 + index * 27} count={8} width={152} />
      <Label x={59} y={61 + index * 27} small>{index}</Label>
    </g>)}
    <CapsuleWire x1={160} y1={317} x2={160} y2={395} />
    <Label x={64} y={342} small>training:</Label><Label x={64} y={366} color={input} small>true class y</Label>
    <Label x={256} y={342} small>inference:</Label><Label x={256} y={366} color={output} small>longest class</Label>
    <CapsuleWire x1={65} y1={374} x2={90} y2={393} /><CapsuleWire x1={255} y1={374} x2={230} y2={393} />
    <Operation y={413} width={180}>keep class {selected}</Operation>
    <CapsuleWire x1={160} y1={435} x2={160} y2={458} />
    {Array.from({ length: 10 }, (_, row) => <g key={row}>
      <Label x={58} y={maskTop + row * gap + 13} small>{row}</Label>
      {Array.from({ length: 8 }, (_, column) => <rect key={column} x={80 + column * 20} y={maskTop + row * gap} width="20" height="15" fill="none" stroke={row === selected ? output : line} strokeDasharray={row === selected ? undefined : '2 2'} />)}
      <Label x={262} y={maskTop + row * gap + 13} small color={row === selected ? output : line}>{row === selected ? 'kept' : '0'}</Label>
    </g>)}
    <Label x={160} y={672} small>80 values; 72 zeroed by the mask</Label>
    <CapsuleWire x1={160} y1={684} x2={160} y2={706} />
    <Operation y={730} width={240}>flatten 80 → 64 → 128 → 64</Operation>
    <CapsuleWire x1={160} y1={752} x2={160} y2={776} />
    <MapGrid x={120} y={786} side={64} size={8} color={output} />
    <Label x={160} y={880}>64 reconstructed pixels · sigmoid</Label>
  </CapsuleDrawing>;
}

// The selected class vector in the latent lab: its eight coordinates as bars, the edited one marked.
export function CapsuleClassVectorDrawing({ values, selected, coordinate, delta }) {
  const mid = 145, width = 30, x0 = 40, scale = 85 / Math.max(.3, Math.max(...values.map(Math.abs)) + .1);
  return <CapsuleDrawing name="capsule-class-vector-edit" label={`Class ${selected} vector: eight coordinates as bars; coordinate ${coordinate} changes by ${n(delta)}`} height={290}>
    <Label x={160} y={22} color={output}>class {selected} vector · 8 coordinates</Label>
    <path d={`M${x0 - 6},${mid} H${x0 + 8 * width + 6}`} stroke={line} />
    <Label x={x0 - 10} y={mid + 5} anchor="end" small>0</Label>
    {values.map((value, index) => {
      const edited = index === coordinate ? value + delta : value;
      const y = v => mid - v * scale;
      return <g key={index}>
        <rect x={x0 + index * width + 5} y={Math.min(y(value), mid)} width={width - 10} height={Math.max(Math.abs(value) * scale, .5)} fill={index === coordinate ? '#2a2238' : '#1b1b1b'} stroke={output} strokeWidth={index === coordinate ? 2 : 1} />
        {index === coordinate && delta !== 0 && <CapsuleWire x1={x0 + index * width + width / 2} y1={y(value)} x2={x0 + index * width + width / 2} y2={y(edited)} color={learned} width={2.4} head={7} />}
        <Label x={x0 + index * width + width / 2} y={256} small color={index === coordinate ? neutral : line}>{index}</Label>
      </g>;
    })}
    <Label x={160} y={286} small color={delta ? learned : neutral}>{delta ? `coordinate ${coordinate}: ${n(values[coordinate], 3)} → ${n(values[coordinate] + delta, 3)}` : `coordinate ${coordinate}: no change`}</Label>
  </CapsuleDrawing>;
}

export function CapsuleObjectiveDrawing() {
  return <CapsuleDrawing name="capsule-objective-routes" label="The true class targets the margin loss and chooses the training decoder mask; the input pixels target the reconstruction loss; margin plus 0.0005 times the summed squared reconstruction error gives the total training loss; targets never enter the encoder" height={650}>
    <Label x={74} y={25} color={input}>pixels x</Label><Label x={257} y={25} color={input}>true class y</Label>
    <CapsuleWire x1={74} y1={42} x2={74} y2={81} />
    <Operation x={74} y={101} width={100}>encoder</Operation>
    <CapsuleWire x1={74} y1={120} x2={74} y2={138} />
    {Array.from({ length: 10 }, (_, row) => <CoordinateVector key={row} x={35} y={141 + row * 8} width={78} height={6} count={8} />)}
    <Label x={74} y={246} color={output} small>10 × 8</Label>
    <CapsuleWire x1={74} y1={252} x2={74} y2={265} />
    <Operation x={74} y={284} width={100}>lengths</Operation>
    <CapsuleWire x1={125} y1={284} x2={176} y2={284} />
    <Operation x={238} y={284} width={122}>margin loss</Operation>
    <CapsuleWire x1={257} y1={43} x2={257} y2={266} color={input} />
    <path d="M114,181 H142 V340" fill="none" stroke={output} />
    <CapsuleWire x1={142} y1={330} x2={142} y2={356} color={output} />
    <Operation x={158} y={375} width={140}>mask → decoder</Operation>
    <path d="M257,56 H312 V375 H229" fill="none" stroke={input} strokeDasharray="4 4" />
    <circle cx="257" cy="56" r="3" fill={input} />
    <CapsuleWire x1={243} y1={375} x2={228} y2={375} color={input} />
    <CapsuleWire x1={158} y1={395} x2={158} y2={438} color={output} />
    <Operation x={158} y={462} width={228}>reconstruction loss</Operation>
    <path d="M74,52 H8 V462 H30" fill="none" stroke={input} strokeDasharray="4 4" />
    <circle cx="74" cy="52" r="3" fill={input} />
    <CapsuleWire x1={26} y1={462} x2={42} y2={462} color={input} />
    <CapsuleWire x1={158} y1={480} x2={158} y2={516} />
    <Operation x={158} y={539} width={140}>× 0.0005</Operation>
    <CapsuleWire x1={158} y1={557} x2={158} y2={592} />
    <path d="M290,302 V610 H184" fill="none" stroke={output} />
    <CapsuleWire x1={204} y1={610} x2={176} y2={610} color={output} />
    <circle cx="158" cy="610" r="17" fill="none" stroke={neutral} /><Label x={158} y={615}>⊕</Label>
    <Label x={158} y={647}>total training loss L</Label>
  </CapsuleDrawing>;
}

export function CapsuleCoordinateAdditionDrawing() {
  const values = [[1, 0, 0, .35], [0, 1, 0, .7], [0, 0, 1, 0], [0, 0, 0, 1]];
  return <CapsuleDrawing name="capsule-coordinate-addition" label="Constructed 4 by 4 pose vote: add the scaled row 0.25 and column 0.5 to the first two last-column entries 0.1 and 0.2, giving 0.35 and 0.7" height={380}>
    <Label x={160} y={24}>shared relation + cell centre</Label>
    <Label x={160} y={57} color={input}>row 0.25; column 0.5</Label>
    {values.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`}><rect x={60 + j * 50} y={90 + i * 50} width="50" height="50" fill="none" stroke={j === 3 && i < 2 ? neutral : output} strokeWidth={j === 3 && i < 2 ? 2.5 : 1} /><Label x={85 + j * 50} y={120 + i * 50} color={output}>{value}</Label></g>))}
    <Label x={160} y={323}>0.1 + 0.25 = 0.35</Label><Label x={160} y={351}>0.2 + 0.5 = 0.7</Label>
    <Label x={160} y={378} small>Constructed entries, not fitted.</Label>
  </CapsuleDrawing>;
}
export function CapsuleDensityDrawing() {
  return <CapsuleDrawing name="capsule-transformed-density" label="A uniform square with area 1 and probability mass 0.2 becomes area 2 under horizontal scaling by 2, with the same mass and density 0.1" height={240}>
    <Label x={160} y={25}>same mass, different area</Label>
    <rect x="25" y="70" width="65" height="65" fill="#132127" stroke={input} /><rect x="160" y="70" width="130" height="65" fill="#20182b" stroke={output} />
    <CapsuleWire x1={102} y1={101} x2={149} y2={101} color={learned} />
    <Label x={127} y={60} color={learned} small>×2</Label>
    <Label x={58} y={165} small>area 1</Label><Label x={225} y={165} small>area 2</Label>
    <Label x={58} y={192} color={input} small>density 0.2</Label><Label x={225} y={192} color={output} small>density 0.1</Label>
    <Label x={160} y={230}>0.2 × 1 = 0.1 × 2 = mass 0.2</Label>
  </CapsuleDrawing>;
}

export function CapsuleMarginDrawing({ trueLength = .7, wrongLength = .3, spread = false }) {
  return <CapsuleDrawing name={spread ? 'capsule-spread-loss' : 'capsule-margin-loss'} label={spread ? 'Spread loss compares the gap between true and wrong activations with the margin 0.2' : 'Separate true and wrong score rulers with true threshold 0.9 and wrong threshold 0.1'} height={240}>
    {[trueLength, wrongLength].map((value, index) => <g key={index}>
      <Label x={160} y={28 + 94 * index}>{index ? 'wrong class' : 'true class'} · {n(value, 3)}</Label>
      <path d={`M30,${55 + 94 * index} H290`} stroke={line} />
      <circle cx={30 + 260 * value} cy={55 + 94 * index} r="5" fill={output} />
      {!spread && <g><path d={`M${30 + 260 * (index ? .1 : .9)},${46 + 94 * index}v18`} stroke={neutral} /><Label x={30 + 260 * (index ? .1 : .9)} y={91 + 94 * index} small>threshold {index ? .1 : .9}</Label></g>}
    </g>)}
    <Label x={160} y={226}>{spread ? `gap ${n(trueLength - wrongLength, 3)}; required 0.2` : 'Each ruler runs from 0 to 1.'}</Label>
  </CapsuleDrawing>;
}

const enlargements = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100, 150];
const largestProbe = .05;
// One enlargement and one axis range per input radius, so the perturbation slider changes the arrows and not the scale.
export function sensitivityView(radius, delta, isOutput) {
  const direction = [.6, .8], base = direction.map(value => value * radius), probes = [radius ? direction : [1, 0], radius ? [-.8, .6] : [0, 1]];
  const map = isOutput ? squash : vector => vector, start = map(base);
  const changes = size => probes.map(probe => map(base.map((value, axis) => value + size * probe[axis])).map((value, axis) => value - start[axis]));
  const widest = Math.max(...changes(largestProbe).map(norm)), room = radius ? 1.4 * norm(start) : .3;
  const factor = enlargements.filter(value => value * widest <= room).at(-1) ?? 1;
  const ends = size => changes(size).map(change => change.map((value, axis) => start[axis] + factor * value));
  const limit = fitLimit([start, ...ends(largestProbe)]);
  return { factor, limit, arrows: [onPlane([0, 0], start, limit), ...ends(delta).map(end => onPlane(start, end, limit))] };
}
export function CapsuleSensitivityDrawing({ radius = .5, delta = .02, children }) {
  return <CapsuleSplit panels={[false, true].map(isOutput => {
    const { factor, limit, arrows } = sensitivityView(radius, delta, isOutput), small = arrows.slice(1).map(arrow => arrowLength(arrow) < 4);
    return <CapsuleDrawing key={String(isOutput)} name={isOutput ? 'capsule-sensitivity-output' : 'capsule-sensitivity-input'} label={`${isOutput ? 'Output changes from equal' : 'Equal'} radial and perpendicular input perturbations, enlarged ${factor} times; axes run from minus ${limit} to ${limit}`} height={388}>
      <VectorPlane title={isOutput ? 'output and its changes' : 'input and its changes'} limit={limit} />
      <PlaneArrow arrow={arrows[0]} color={isOutput ? output : input} />
      <PlaneArrow arrow={arrows[1]} color={neutral} /><PlaneArrow arrow={arrows[2]} color={learned} />
      <Label x={160} y={340}>{small[0] ? 'radial · almost no change' : 'radial · along arrow'}</Label>
      <Label x={160} y={363} color={learned}>{small[1] ? 'perpendicular · tiny change' : 'perpendicular · turns arrow'}</Label>
      <Label x={160} y={385} small>The two changes are drawn ×{factor}.</Label>
    </CapsuleDrawing>;
  })}>{children}</CapsuleSplit>;
}

export function CapsuleGradientDrawing() {
  return <CapsuleDrawing name="capsule-gradient-routes" label="A vote reaches the output directly and through computed couplings; detach stops the orange dashed coupling feedback gradient, not the forward numbers" height={375}>
    <circle cx="160" cy="38" r="17" fill="none" stroke={input} /><Label x={160} y={43} color={input}>u</Label>
    <CapsuleWire x1={145} y1={60} x2={78} y2={114} /><CapsuleWire x1={175} y1={60} x2={240} y2={114} />
    <Operation x={70} y={140} width={118}>vote value</Operation><Operation x={244} y={140} width={140}>coupling c(u)</Operation>
    <CapsuleWire x1={78} y1={160} x2={146} y2={240} /><CapsuleWire x1={236} y1={160} x2={174} y2={240} />
    <circle cx="160" cy="256" r="17" fill="none" stroke={neutral} /><Label x={160} y={261}>⊗</Label>
    <CapsuleWire x1={160} y1={278} x2={160} y2={310} /><Label x={160} y={338} color={output}>output c(u) · u</Label>
    <CapsuleWire x1={190} y1={262} x2={286} y2={164} color={gradient} dash="4 4" />
    <Label x={160} y={371} color={gradient} small>Detach removes coupling's backward route.</Label>
  </CapsuleDrawing>;
}

export function CapsuleFrameDrawing({ angle = 90, stretch = 2, physical = true }) {
  const radians = angle * Math.PI / 180;
  const rotate = ([x, y]) => [Math.cos(radians) * x - Math.sin(radians) * y, Math.sin(radians) * x + Math.cos(radians) * y];
  const original = physical ? [1, 3] : [stretch, 2];
  const after = rotate(original);
  const other = physical ? rotate([1, 3]) : rotate([1, 2]).map((value, index) => value * (index ? 1 : stretch));
  const ox = 160, oy = 180, s = 18;
  return <CapsuleDrawing name={physical ? 'capsule-frame-commuting' : 'capsule-frame-counterexample'} label={physical ? 'Constructed part frame at (2, 3) predicts a whole at (1, 3); rotating and applying the relation in either order reach the same rotated endpoint' : 'Unconstrained vote map: rotate then stretch differs from stretch then rotate'} height={352}>
    <Label x={160} y={22}>{physical ? 'stated part–whole relation' : 'unconstrained vector relation'}</Label>
    <Axes originX={ox} originY={oy} scale={s} limit={7} minY={-4} maxY={4} xlabel="coordinate 1 →" xlabelY={oy + 4 * s + 22} ylabelX={ox - 12} ylabelY={oy - 4 * s - 14} ylabelAnchor="end" showZero={false} />
    <VectorArrow vector={original} originX={ox} originY={oy} scale={s} color={input} />
    <VectorArrow vector={after} originX={ox} originY={oy} scale={s} color={output} width={2.4} />
    <VectorArrow vector={other} originX={ox} originY={oy} scale={s} color={learned} dash="4 4" />
    {physical && <g>{[[[2, 3], 0, input], [[1, 3], 0, learned], [rotate([2, 3]), radians, input], [after, radians, output]].map(([point, rotation, color], index) => <g key={index}>
      <circle cx={ox + s * point[0]} cy={oy - s * point[1]} r="3" fill={color} />
      <CapsuleWire x1={ox + s * point[0]} y1={oy - s * point[1]} x2={ox + s * point[0] + 14 * Math.cos(rotation)} y2={oy - s * point[1] - 14 * Math.sin(rotation)} color={color} head={4} />
      <CapsuleWire x1={ox + s * point[0]} y1={oy - s * point[1]} x2={ox + s * point[0] - 14 * Math.sin(rotation)} y2={oy - s * point[1] - 14 * Math.cos(rotation)} color={color} head={4} />
    </g>)}<Label x={160} y={56} color={input} small>part origin (2, 3) → whole (1, 3)</Label></g>}
    <Label x={160} y={296} color={output} small>{physical ? 'either order' : 'stretch, then rotate'}: ({after.map(value => n(value, 3)).join(', ')})</Label>
    <Label x={160} y={322} color={learned} small>{physical ? 'same endpoint (dashed)' : 'rotate, then stretch'}: ({other.map(value => n(value, 3)).join(', ')})</Label>
    <Label x={160} y={348} small>{physical ? 'Stated frames, not learned axes.' : `endpoint difference length ${n(norm(after.map((value, index) => value - other[index])), 5)}`}</Label>
  </CapsuleDrawing>;
}

export function CapsuleEMDrawing({ votes, state, parent = 0 }) {
  const identified = state && state.mass[parent] > 1e-12;
  const scale = 42;
  return <CapsuleDrawing name={`capsule-em-distribution-${parent}`} label={`Parent ${parent ? 'B' : 'A'} sees its own transformed votes; effective mass determines the mean and diagonal spread, or no evidence is identified`} height={274}>
    <Label x={160} y={24}>Parent {parent ? 'B' : 'A'} · transformed vote plane</Label>
    <path d="M14,135 H290 M64,174 V79" stroke={line} fill="none" />
    <Label x={290} y={165} anchor="end" small>coordinate 1 →</Label><Label x={64} y={68} small>coordinate 2 ↑</Label>
    {identified && <ellipse cx={64 + scale * state.means[parent][0]} cy={135 - scale * state.means[parent][1]} rx={scale * Math.sqrt(state.variance[parent][0])} ry={scale * Math.sqrt(state.variance[parent][1])} stroke={output} fill="none" strokeDasharray="4 4" />}
    {votes.map((row, child) => <g key={child}><circle cx={64 + scale * row[parent][0]} cy={135 - scale * row[parent][1]} r={3 + (state?.effective[child][parent] ?? 0) * 6} fill={childSeries[child]} fillOpacity=".85" /><Label x={52 + 108 * child} y={200} color={childSeries[child]} small>child {child + 1}</Label></g>)}
    {identified && <path d={`M${58 + scale * state.means[parent][0]},${135 - scale * state.means[parent][1]}h12m-6,-6v12`} stroke={output} strokeWidth="2" />}
    <Label x={160} y={226} color={output} small>{identified ? `mean ${n(state.means[parent][0], 5)}; mass ${n(state.mass[parent], 5)}` : 'mean not identified · no active evidence'}</Label>
    <Label x={160} y={248} small>{identified ? `horizontal variance ${n(state.variance[parent][0], 5)}` : 'A guard cannot create evidence.'}</Label>
    <Label x={160} y={270} small>Vertical floor 0.01; not observed spread.</Label>
  </CapsuleDrawing>;
}

export function CapsuleEMProcessDrawing() {
  return <CapsuleDrawing name="capsule-em-process" label="Child activation multiplies the normalized responsibility once; the weighted votes give means and spread; coding cost gives parent activation; log density and log activation give the next responsibilities" height={458}>
    <Label x={8} y={26} color={input} anchor="start">child activation aᵢ</Label><Label x={246} y={26} color={output}>share Rᵢⱼ</Label>
    <CapsuleWire x1={80} y1={40} x2={145} y2={82} /><CapsuleWire x1={246} y1={40} x2={175} y2={82} />
    <circle cx="160" cy="99" r="17" fill="none" stroke={neutral} /><Label x={160} y={104}>⊗</Label>
    <Label x={160} y={145} color={output}>effective mass qᵢⱼ = aᵢ Rᵢⱼ</Label>
    <CapsuleWire x1={160} y1={158} x2={160} y2={183} /><Operation y={207} width={266}>weighted mean and spread</Operation>
    <CapsuleWire x1={119} y1={229} x2={84} y2={264} /><CapsuleWire x1={201} y1={229} x2={240} y2={264} />
    <Operation x={80} y={288} width={138}>coding cost</Operation><Operation x={245} y={288} width={138}>log density</Operation>
    <CapsuleWire x1={80} y1={309} x2={80} y2={322} />
    <Label x={80} y={342} color={output}>parent aⱼ</Label>
    <CapsuleWire x1={92} y1={352} x2={128} y2={378} /><CapsuleWire x1={245} y1={309} x2={196} y2={378} />
    <Operation y={398} width={200}>softmax over parents</Operation>
    <Label x={160} y={444} color={output}>next shares Rᵢⱼ</Label>
    <Label x={160} y={466} small>Recompute q from fixed a and new R.</Label>
  </CapsuleDrawing>;
}

export function CapsulePriorDrawing() {
  return <CapsuleDrawing name="capsule-prior-posterior" label="Constructed Gaussian mean inference: prior centred at 0; one observed vote 2 gives posterior mean 1 and variance 0.5; nine votes 2 give mean 1.8 and variance 0.1" height={270}>
    <Label x={160} y={23}>uncertainty over a parent's mean</Label>
    <path d="M35,210 H295" fill="none" stroke={line} />
    {[[0, 1, input], [1, .5, output], [1.8, .1, learned]].map(([mean, variance, color]) => <polyline key={mean} fill="none" stroke={color} strokeWidth="2" points={Array.from({ length: 101 }, (_, index) => { const x = -2 + index * .06; return `${35 + (x + 2) * 43},${210 - 88 * Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance)}`; }).join(' ')} />)}
    <Label x={72} y={147} color={input} small>prior · 0</Label><Label x={150} y={121} color={output} small>1 vote · 1</Label><Label x={248} y={69} color={learned} small>9 votes · 1.8</Label>
    <Label x={35} y={237} small>−2</Label><Label x={121} y={237} small>0</Label><Label x={207} y={237} small>2</Label><Label x={293} y={237} small>4</Label>
    <Label x={160} y={266}>candidate mean →</Label>
  </CapsuleDrawing>;
}
export function CapsuleGateDrawing() {
  return <CapsuleDrawing name="capsule-straight-through" label="A hard gate jumps from 0 to 1 at zero; the surrogate sigmoid derivative is continuous and nonzero at 1" height={275}>
    <Label x={160} y={23}>hard forward / surrogate backward</Label>
    <path d="M35,212 H292 M163,45 V212" stroke={line} fill="none" />
    <path d="M35,212 H163 M163,68 H292" stroke={output} strokeWidth="2" fill="none" />
    <polyline stroke={gradient} strokeDasharray="4 4" fill="none" points={Array.from({ length: 81 }, (_, index) => { const x = -4 + index / 10, sigmoid = 1 / (1 + Math.exp(-x)); return `${35 + index * 3.2},${212 - 144 * sigmoid * (1 - sigmoid)}`; }).join(' ')} />
    <circle cx="195" cy="68" r="4" fill={output} /><circle cx="195" cy={212 - 144 * .1966119332} r="4" fill={gradient} />
    <Label x={74} y={97} color={output} small>forward gate</Label><Label x={225} y={154} color={gradient} small>surrogate ∂</Label>
    <Label x={195} y={243} small>s = 1</Label><Label x={160} y={272} small>At 1: true ∂ = 0; surrogate ∂ ≈ 0.1966.</Label>
  </CapsuleDrawing>;
}

// Which of the 120 development predictions change when a fixed model routes a different number of times.
export function CapsulePredictionGrid({ predictions, reference, count, trained }) {
  const cell = 24, x0 = 16, y0 = 40;
  const changed = predictions.filter((value, index) => value !== reference[index]).length;
  return <CapsuleDrawing name="capsule-inference-predictions" label={`The 120 development predictions at ${count} inference steps; ${changed} differ from the predictions at the trained count of ${trained}`} height={322}>
    <Label x={160} y={22}>predicted digit · {count} inference {count === '1' ? 'step' : 'steps'}</Label>
    {predictions.map((value, index) => {
      const differs = value !== reference[index], x = x0 + index % 12 * cell, y = y0 + Math.floor(index / 12) * cell;
      return <g key={index}><rect x={x + 1} y={y + 1} width={cell - 2} height={cell - 2} fill={differs ? '#3a2f12' : '#121212'} stroke={differs ? learned : '#3a3a3a'} strokeWidth={differs ? 2.2 : 1} /><Label x={x + cell / 2} y={y + 17} small color={differs ? learned : neutral}>{value}</Label></g>;
    })}
    <Label x={160} y={300} small color={learned}>amber: differs from {trained}-step routing</Label>
    <Label x={160} y={324} small>{changed} of 120 predictions changed</Label>
  </CapsuleDrawing>;
}
