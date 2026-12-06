import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FlowLab } from './LessonFlow.jsx';
import { minibatchNumber as f, scalarRowObjects, sumBatch } from '../../data/minibatch-loop-flow-models.js';
import './minibatch-loop-flow.css';

export const mbColors = { input: '#82cbd0', parameter: '#e4b752', value: '#c0a0e0', credit: '#e29b72', neutral: '#ddd' };

// Every drawing scales to the reading column. Canvases are at most 432 units wide so that the
// 16-unit labels stay at 12 CSS px or larger in a 390 px window with a 32 px default font.
// Inside a lab the caption sits above the drawing, so the controls follow the drawing directly.
const MbInLab = createContext(false);
export function MbLab(props) { return <MbInLab.Provider value={true}><FlowLab {...props} /></MbInLab.Provider>; }
export function MinibatchDrawing({ label, width = 300, height, children, caption }) {
  const marker = useId().replaceAll(':', ''), inLab = useContext(MbInLab);
  return <figure className="mb-drawing" data-mb-drawing={label}>
    {caption && inLab && <figcaption>{caption}</figcaption>}
    <svg className="mb-drawing-svg" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${width / 16}rem` }} role="img" aria-label={label}>
      <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="#aaa" /></marker><marker id={`${marker}credit`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill={mbColors.credit} /></marker></defs>
      <g data-marker={marker}>{typeof children === 'function' ? children(marker) : children}</g>
    </svg>
    {caption && !inLab && <figcaption>{caption}</figcaption>}
  </figure>;
}
export function MbWire({ d, marker, reverse = false }) { return <path d={d} fill="none" stroke={reverse ? mbColors.credit : '#aaa'} strokeWidth="1.8" strokeDasharray={reverse ? '6 4' : undefined} markerEnd={`url(#${marker}${reverse ? 'credit' : ''})`} />; }
export function MbOperand({ x, y, label, value, width = 125, role = 'value', small = false, places = 6, selected = false }) {
  return <g>{label && <text x={x} y={y - 10} className="mb-small" style={{ fill: mbColors[role] }}>{label}</text>}<rect x={x} y={y} width={width} height="40" fill="#090909" stroke={selected ? mbColors.parameter : mbColors[role]} strokeWidth={selected ? 3 : 1} /><text x={x + width / 2} y={y + 26} textAnchor="middle" className={small ? 'mb-small' : undefined}>{typeof value === 'number' || value === null ? f(value, places) : value}</text></g>;
}
export function MbOperation({ x, y, label, width = 72 }) { return <g><rect x={x - width / 2} y={y} width={width} height="40" fill="#090909" stroke="#ddd" /><text x={x} y={y + 26} textAnchor="middle">{label}</text></g>; }
export function MbArray({ x, y, label, values, columns = values.length, role = 'value', cellWidth = 116, small = false, places = 5, selected = -1 }) {
  return <g>{label && <text x={x} y={y - 12} className="mb-small" style={{ fill: mbColors[role] }}>{label}</text>}{values.map((value, i) => <g key={i}><rect x={x + i % columns * cellWidth} y={y + Math.floor(i / columns) * 44} width={cellWidth - 4} height="40" fill="#090909" stroke={i === selected ? mbColors.parameter : mbColors[role]} strokeWidth={i === selected ? 3 : 1} /><text x={x + i % columns * cellWidth + (cellWidth - 4) / 2} y={y + Math.floor(i / columns) * 44 + 26} textAnchor="middle" className={small ? 'mb-small' : undefined}>{typeof value === 'number' || value === null ? f(value, places) : value}</text></g>)}</g>;
}

// Tables wrap their cells; when a table still needs more width than the column, every row
// becomes a labelled card. Long tables show an excerpt with a count and a show-all button.
export function MinibatchTable({ caption, headers, rows, excerpt = 0 }) {
  const wrap = useRef(null), table = useRef(null), needed = useRef(0), [cards, setCards] = useState(false), [all, setAll] = useState(false);
  useLayoutEffect(() => {
    const element = wrap.current;
    const measure = () => {
      if (!element) return;
      if (!cards && table.current) { needed.current = table.current.scrollWidth; if (table.current.scrollWidth > element.clientWidth + 1) setCards(true); }
      else if (cards && needed.current && element.clientWidth >= needed.current + 1) setCards(false);
    };
    measure();
    const observer = new ResizeObserver(measure); observer.observe(element);
    return () => observer.disconnect();
  }, [cards, rows.length, headers.length]);
  const shown = excerpt && !all && rows.length > excerpt ? rows.slice(0, excerpt) : rows;
  return <div ref={wrap} className={`mb-table${cards ? ' mb-table--cards' : ''}`}>
    <table ref={table}><caption>{caption}</caption><thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead>
      <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}><span className="mb-cell-label" aria-hidden="true">{headers[j]}</span><span className="mb-cell-value">{typeof cell === 'number' || cell === null ? f(cell, 6) : cell}</span></td>)}</tr>)}</tbody></table>
    {excerpt > 0 && rows.length > excerpt && <p className="mb-more">{all ? `All ${rows.length} rows are shown.` : `Showing ${excerpt} of ${rows.length} rows.`} <button type="button" onClick={() => setAll(old => !old)}>{all ? `Show the first ${excerpt} rows` : `Show all ${rows.length} rows`}</button></p>}
  </div>;
}

export function MinibatchDeliveryDrawing() {
  return <div className="mb-scenes">{[[12, 12, 8], [4, 4, 2]].map((parts, scene) => <MinibatchDrawing key={scene} label={scene ? 'Ten examples, three physical chunks and two updates' : 'Thirty-two examples delivered in three chunks for one update'} height={scene ? 475 : 445}>{marker => <>
    <text x="10" y="24">{scene ? '10 examples: one epoch' : '32 examples: one update'}</text>
    {parts.map((size, i) => <g key={i}>
      <text x="10" y={60 + i * 88} className="mb-small">Physical chunk {i + 1}: {size} records</text>
      {Array.from({ length: size }, (_, j) => <g key={j}><rect x={10 + j % 6 * 45} y={70 + i * 88 + Math.floor(j / 6) * 29} width="39" height="25" fill="none" stroke={mbColors.input} /><text x={29 + j % 6 * 45} y={89 + i * 88 + Math.floor(j / 6) * 29} className="mb-small" textAnchor="middle">{parts.slice(0, i).reduce((a, b) => a + b, 0) + j + 1}</text></g>)}
    </g>)}
    <path d={scene ? 'M276 70 h8 v128 h-8 M276 246 h8 v28 h-8' : 'M276 70 h8 v234 h-8'} fill="none" stroke="#aaa" />
    <MbWire marker={marker} d={scene ? 'M284 198 H292 V365 H272' : 'M284 304 V365 H272'} />
    <MbOperand x={10} y={345} label={scene ? 'Optimizer step 1' : 'One optimizer step'} value={scene ? 'records 1…8' : 'records 1…32'} width={260} role="neutral" />
    {scene && <><MbWire marker={marker} d="M284 274 H296 V411 H272" /><MbOperand x={10} y={391} label="" value="step 2: records 9, 10" width={260} role="neutral" /></>}
    <text x="10" y={scene ? 466 : 426} className="mb-small">{scene ? '3 backwards; 2 steps; 1 epoch' : '3 backwards; 1 step'}</text>
  </>}</MinibatchDrawing>)}</div>;
}

// Forward circuit first, reverse circuit second; they stack in reading order on narrow columns.
export function MinibatchScalarDrawing({ x = 1, y = 2, weight = 0, reverse = true }) {
  const row = scalarRowObjects(x, y, weight);
  const forward = <MinibatchDrawing label="Forward circuit: one scalar prediction and half-squared loss" height={540}>{marker => <>
    <MbOperand x={8} y={34} label="Supplied x" value={x} role="input" width={132} />
    <MbOperand x={160} y={34} label="Learned w" value={weight} role="parameter" width={132} />
    <MbWire marker={marker} d="M74 74 V116 H112" /><MbWire marker={marker} d="M226 74 V116 H188" />
    <MbOperation x={150} y={96} label="×" />
    <MbWire marker={marker} d="M150 136 V201 H142" />
    <MbOperand x={8} y={181} label="Computed p" value={row.prediction} width={132} />
    <MbOperand x={160} y={181} label="Supplied y" value={y} role="input" width={132} />
    <MbWire marker={marker} d="M74 221 V265 H112" /><MbWire marker={marker} d="M226 221 V265 H188" />
    <MbOperation x={150} y={245} label="p − y" />
    <MbWire marker={marker} d="M150 285 V328" />
    <MbOperand x={75} y={330} label="" value={row.residual} width={150} /><text x="236" y="356" className="mb-small">r</text>
    <MbWire marker={marker} d="M150 370 V408" /><MbOperation x={150} y={410} label="½r²" />
    <MbWire marker={marker} d="M150 450 V490" /><MbOperand x={75} y={492} label="" value={row.loss} width={150} />
    <text x="236" y="518" className="mb-small">loss</text>
  </>}</MinibatchDrawing>;
  if (!reverse) return forward;
  return <div className="mb-scenes">{forward}<MinibatchDrawing label="Reverse circuit: the seed follows the residual and input factors to the learned weight" height={680}>{marker => <>
    <MbOperand x={60} y={35} label="Loss reverse seed" value={1} role="credit" width={180} />
    <MbWire marker={marker} reverse d="M150 75 V122" /><MbOperation x={150} y={124} label={`× ${f(row.residual)}`} width={210} /><text x="14" y="203" className="mb-small">Half-square factor: r</text>
    <MbWire marker={marker} reverse d="M150 164 V176 H4 V223 H150 V243" /><MbOperation x={150} y={245} label="× 1" width={100} /><text x="14" y="325" className="mb-small">p − y factor to p: 1</text>
    <MbWire marker={marker} reverse d="M150 285 V296 H4 V345 H150 V365" /><MbOperation x={150} y={367} label={`× ${f(x)}`} width={210} /><text x="14" y="447" className="mb-small">w × x factor to w: x</text>
    <MbWire marker={marker} reverse d="M150 407 V419 H4 V512 H58" /><MbOperand x={60} y={492} label="Credit received by w" value={row.derivative} role="credit" width={180} />
    <MbWire marker={marker} reverse d="M150 532 V548 H4 V615 H58" /><MbOperand x={60} y={595} label="Learned w is unchanged" value={weight} role="parameter" width={180} />
    <text x="8" y="676" className="mb-small">Target y stays supplied.</text>
  </>}</MinibatchDrawing></div>;
}

export function MinibatchMeanDrawing({ rows = [{ x: 1, y: 2 }, { x: 2, y: 0 }, { x: 3, y: 1 }], weight = 0, only = null, selected = -1 }) {
  const values = rows.map(row => scalarRowObjects(row.x, row.y, weight));
  const lossSum = sumBatch(values.map(row => row.loss)), gradientSum = sumBatch(values.map(row => row.derivative));
  const sumY = 130 + Math.ceil(rows.length / 2) * 44;
  return <div className="mb-scenes">{[['loss', values.map(row => row.loss), lossSum, 'Mean loss'], ['credit', values.map(row => row.derivative), gradientSum, 'Mean credit g']].filter(([kind]) => !only || kind === only).map(([kind, items, total, resultLabel]) => <MinibatchDrawing key={kind} label={`${resultLabel}: all rows use actual denominator ${rows.length}`} height={sumY + 328}>{marker => <>
    <MbArray x={8} y={35} label={kind === 'loss' ? 'Row losses at same w' : 'Row credits at same w'} values={items} columns={Math.min(2, rows.length)} role={kind === 'loss' ? 'value' : 'credit'} selected={selected} />
    <path d={`M8 ${80 + (Math.ceil(rows.length / 2) - 1) * 44} v12 h228 v-12`} fill="none" stroke="#aaa" />
    <MbWire marker={marker} d={`M122 ${92 + (Math.ceil(rows.length / 2) - 1) * 44} V${sumY - 2}`} reverse={kind === 'credit'} /><MbOperation x={122} y={sumY} label="Σ" />
    <MbWire marker={marker} d={`M122 ${sumY + 40} V${sumY + 83}`} reverse={kind === 'credit'} /><MbOperand x={8} y={sumY + 85} label="Numerator" value={total} width={140} role={kind === 'loss' ? 'value' : 'credit'} />
    <MbOperand x={177} y={sumY + 85} label="Count D" value={rows.length} width={115} role="neutral" />
    <MbWire marker={marker} d={`M78 ${sumY + 125} V${sumY + 191} H112`} reverse={kind === 'credit'} /><MbWire marker={marker} d={`M234 ${sumY + 125} V${sumY + 191} H188`} /><MbOperation x={150} y={sumY + 171} label="÷ D" />
    <MbWire marker={marker} d={`M150 ${sumY + 211} V${sumY + 255}`} reverse={kind === 'credit'} /><MbOperand x={60} y={sumY + 257} label="" value={total / rows.length} width={180} role={kind === 'loss' ? 'value' : 'credit'} />
    <text x="8" y={sumY + 318} className="mb-small" style={{ fill: kind === 'loss' ? mbColors.value : mbColors.credit }}>{resultLabel}</text>
  </>}</MinibatchDrawing>)}</div>;
}

export function MinibatchAccumulationDrawing({ rows = [{ id: 'a', x: 1, y: 2 }, { id: 'b', x: 2, y: 0 }, { id: 'c', x: 3, y: 1 }], groups = [[0, 1], [2]], weight = 0, denominator = rows.length, raw = false }) {
  const contributions = groups.map(group => sumBatch(group.map(i => scalarRowObjects(rows[i].x, rows[i].y, weight).derivative)) / (raw ? 1 : denominator));
  const tops = []; let after = 110; for (const indices of groups) { tops.push(after); after += Math.max(34 + Math.ceil(indices.length / 2) * 44, 104) + 28; }
  const totalY = after + 10;
  return <MinibatchDrawing label="Fresh chunk graphs share one old weight and one persistent gradient" width={400} height={totalY + 150} caption={raw ? `Divide once at the boundary by the actual D = ${denominator}.` : `Every chunk is evaluated at the same old w and divided by the same D = ${denominator}: ${groups.length} backward calls build one completed gradient for one optimizer step.`}>{marker => <>
    <MbOperand x={8} y={36} label="One old parameter w" value={weight} role="parameter" width={180} />
    {groups.map((indices, i) => { const top = tops[i]; return <g key={i}>
      <text x="8" y={top} className="mb-small">Chunk {i + 1}: {indices.length === 1 ? 'row' : 'rows'} {indices.map(index => rows[index].id).join(', ')}</text>
      <MbArray x={8} y={top + 22} label="" values={indices.map(index => scalarRowObjects(rows[index].x, rows[index].y, weight).derivative)} columns={2} role="credit" cellWidth={100} />
      <MbWire marker={marker} reverse d={`M204 ${top + 42} H252`} />
      <MbOperation x={290} y={top + 22} label={raw ? 'Σ' : `Σ/${denominator}`} width={72} />
      <text x="250" y={top + 88} className="mb-small" style={{ fill: mbColors.credit }}>adds {f(contributions[i], 3)}</text>
      <MbWire marker={marker} reverse d={`M326 ${top + 42} H392 V${totalY + 18} H238`} />
    </g>; })}
    <MbOperation x={200} y={totalY} label="+" />
    <MbWire marker={marker} reverse d={`M200 ${totalY + 40} V${totalY + 76}`} />
    <MbOperand x={90} y={totalY + 78} label="" value={sumBatch(contributions)} role="credit" width={220} />
    <text x="90" y={totalY + 140} className="mb-small" style={{ fill: mbColors.credit }}>One persistent G slot</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchUpdateDrawing({ weight = 0, gradient = -5 / 3, rate = .1, momentum = 0, previousBuffer = 0, showMemory = false }) {
  const buffer = momentum * previousBuffer + gradient, next = weight - rate * buffer;
  if (!showMemory) return <MinibatchDrawing label="Plain SGD separately multiplies the complete credit by the learning rate" height={520} caption="Backward computed the credit; this separate step changes w.">{marker => <>
    <MbOperand x={8} y={35} label="Credit g" value={gradient} role="credit" width={132} /><MbOperand x={160} y={35} label="Rate η" value={rate} role="neutral" width={132} /><MbWire marker={marker} reverse d="M74 75 V127 H112" /><MbWire marker={marker} d="M226 75 V127 H188" /><MbOperation x={150} y={107} label="×" />
    <MbWire marker={marker} d="M150 147 V236 H158" /><MbOperand x={8} y={216} label="Old learned w" value={weight} role="parameter" width={132} /><MbOperand x={160} y={216} label="Movement ηg" value={rate * gradient} role="neutral" width={132} /><MbWire marker={marker} d="M74 256 V310 H112" /><MbWire marker={marker} d="M226 256 V310 H188" /><MbOperation x={150} y={290} label="−" />
    <MbWire marker={marker} d="M150 330 V412" /><MbOperand x={60} y={414} label="" value={weight - rate * gradient} role="parameter" width={180} /><text x="60" y="478" className="mb-small" style={{ fill: mbColors.parameter }}>New learned w − ηg</text>
  </>}</MinibatchDrawing>;
  return <MinibatchDrawing label="Gradient, optimizer memory, learning rate and parameter update are separate operands" height={890} caption="Clear G after consuming it; the new w and v survive.">{marker => <>
    <MbOperand x={8} y={35} label="Old memory v" value={previousBuffer} width={132} role="neutral" /><MbOperand x={160} y={35} label="Factor μ" value={momentum} width={132} role="neutral" />
    <MbWire marker={marker} d="M74 75 V126 H112" /><MbWire marker={marker} d="M226 75 V126 H188" /><MbOperation x={150} y={106} label="×" />
    <MbWire marker={marker} d="M150 146 V218 H142" /><MbOperand x={8} y={198} label="Old part μv" value={momentum * previousBuffer} width={132} role="neutral" /><MbOperand x={160} y={198} label="Group g" value={gradient} width={132} role="credit" />
    <MbWire marker={marker} d="M74 238 V290 H112" /><MbWire marker={marker} reverse d="M226 238 V290 H188" /><MbOperation x={150} y={270} label="+" />
    <MbWire marker={marker} d="M150 310 V471 H142" /><MbOperand x={8} y={451} label="New v = μv + g" value={buffer} width={132} role="neutral" /><MbOperand x={160} y={451} label="Rate η" value={rate} width={132} role="neutral" />
    <MbWire marker={marker} d="M74 491 V544 H112" /><MbWire marker={marker} d="M226 491 V544 H188" /><MbOperation x={150} y={524} label="×" />
    <MbWire marker={marker} d="M150 564 V636 H158" /><MbOperand x={8} y={616} label="Old w" value={weight} width={132} role="parameter" /><MbOperand x={160} y={616} label="Movement ηv" value={rate * buffer} width={132} role="neutral" />
    <MbWire marker={marker} d="M74 656 V710 H112" /><MbWire marker={marker} d="M226 656 V710 H188" /><MbOperation x={150} y={690} label="−" />
    <MbWire marker={marker} d="M150 730 V789" /><MbOperand x={60} y={791} label="" value={next} width={180} role="parameter" /><text x="60" y="856" className="mb-small" style={{ fill: mbColors.parameter }}>New learned w − ηv</text>
  </>}</MinibatchDrawing>;
}
