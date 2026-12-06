import { useMemo, useState } from 'react';
import { alibiCompetition, alibiSlopes, cachePositionRead, extensionFrequencies, frequencies, positionCacheDefault, relativeBucket, rotate, sinusoidal } from '../../../data/positional-encoding-models.js';
import { dot } from '../../../data/sequence-tensor-operations.js';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { clamp, range } from './PositionFigures.jsx';
import { Arrow, Canvas, Chain, Dial, Label, Lines, ink, round, spread, textWidth, tint, vec } from './PositionShared.jsx';

/* Every lab owns its state: a control changes only the drawing and sentence beside it. */

const q0 = [0.8, -0.5, 0.3, 1.2], k0 = [1, 0.25, -0.5, 0.75], subs = '₀₁₂₃';
const small = value => (value === 0 || Math.abs(value) >= 0.001 ? round(value, 4) : `${value.toExponential(1).replace('e-', ' × 10^−')}`);
const powers = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Short value that never prints a nonzero number as 0 (small values use a power of ten). */
const tidy = value => small(value).replace(/10\^−(\d+)/, (_, digits) => `10⁻${[...digits].map(d => powers[d]).join('')}`);

/** A share for a narrow column: a tiny share is never printed as 0. */
const share3 = value => (value > 0 && value < 0.0005 ? '<.001' : round(value, 3));

/* ------------------------------------------------------------ 2. additive codes */

const content = [[1, 2], [-1, 1], [0.5, -0.5]], names = ['A', 'B', 'C'];
export function AdditiveLab() {
  const [edit, setEdit] = useState('recorded'), [row, setRow] = useState([0.2, 0]);
  const table = [row, [0, 0.3], [-0.1, 0.1]], order = edit === 'moved' ? [1, 2, 0] : [0, 1, 2], attached = edit === 'swapped' ? [1, 0, 2] : [0, 1, 2], ids = order.map(i => attached[i]);
  const combined = order.map((record, i) => content[record].map((v, j) => v + table[ids[i]][j]));
  return <FlowLab id="position-additive" label="Content plus a learned position row">
    <Chain label="Each stored record's content plus the position row chosen by its ID gives its combined input." groups={[[
      { title: 'content', values: order.map(i => content[i]), rows: order.map(i => names[i]), role: 'input' },
      { title: 'position row', values: ids.map(id => table[id]), rows: ids.map(id => `ID ${id}`), role: 'param', join: '+' },
      { title: 'combined input', values: combined, rows: order.map(i => names[i]), join: '=' }]]} />
    <FlowControls>
      <FlowChoice label="Records" value={edit} onChange={setEdit} options={[['recorded', 'As recorded'], ['moved', 'Store A last, with its ID'], ['swapped', 'Swap the IDs of A and B']]} />
      <FlowSlider name="Position row 0, first number" value={row[0]} min={-2} max={2} step={0.05} onChange={v => setRow([v, row[1]])} />
      <FlowSlider name="Position row 0, second number" value={row[1]} min={-2} max={2} step={0.05} onChange={v => setRow([row[0], v])} />
    </FlowControls>
    <FlowReadout>Record A enters the block as <strong>{vec(combined[order.indexOf(0)])}</strong> and B as <strong>{vec(combined[order.indexOf(1)])}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ClockLab() {
  const [position, setPosition] = useState(3), [exponent, setExponent] = useState(4), base = 10 ** exponent;
  const layout = (width, fs) => {
    const per = width > 52 * fs ? 4 : 2, cell = width / per, r = Math.min(cell / 2 - 2.6 * fs, 5.6 * fs);
    return { per, cell, r, rowH: 2 * r + 9.2 * fs, height: (4 / per) * (2 * r + 9.2 * fs) };
  };
  return <FlowLab id="position-clocks" label="Clock hands that compute a position code">
    <Canvas label={`Four clock hands at position ${position}, each with its sine and cosine.`} layout={layout}>{({ per, cell, r, rowH, fs }) => frequencies(8, base).map((w, i) => {
      const cx = (i % per + 0.5) * cell, y = Math.floor(i / per) * rowH, cy = y + r + 3.4 * fs, a = position * w, tip = [cx + r * Math.cos(a), cy - r * Math.sin(a)];
      return <g key={i}>
        <Label x={cx} y={y + fs} anchor="middle" weight={600}>{`pair ${i}`}</Label>
        <path d={`M${tip[0]},${tip[1]} V${cy} M${tip[0]},${tip[1]} H${cx}`} stroke={ink.neutral} strokeDasharray="3 3" fill="none" />
        <Dial cx={cx} cy={cy} r={r} unit={r} fs={fs} vectors={[{ v: [Math.cos(a), Math.sin(a)], colour: ink.computed }]} />
        <Lines x={cx} y={cy + r + 1.9 * fs} fs={fs} anchor="middle" lines={[`sin ${round(Math.sin(a), 3)}`, `cos ${round(Math.cos(a), 3)}`]} fill={ink.computed} />
        <Label x={cx} y={cy + r + 4.8 * fs} anchor="middle" fill={ink.muted}>{`ω ${tidy(w)}`}</Label>
      </g>;
    })}</Canvas>
    <FlowControls>
      <FlowSlider name="Position" value={position} min={0} max={255} step={1} onChange={setPosition} />
      <FlowSlider name="Base: 10 to the power" value={exponent} min={1} max={6} step={0.1} onChange={setExponent} />
    </FlowControls>
    <FlowReadout>Pair 0 completes a turn every 6.28 positions; pair 3 needs <strong>{round(2 * Math.PI / frequencies(8, base)[3], 1)}</strong>.</FlowReadout>
  </FlowLab>;
}

const shade = value => { const t = Math.abs(value), target = value > 0 ? [228, 183, 82] : [98, 156, 222]; return `rgb(${target.map(c => Math.round(16 + t * (c - 16))).join(',')})`; };
const codes = range(64).map(t => sinusoidal(t, 32)), wavePairs = [0, 2, 4, 6], waveInk = [ink.input, ink.computed, ink.param, '#f29dc3'];
export function CodeMapLab() {
  const [position, setPosition] = useState(20);
  const layout = (width, fs) => {
    const w = Math.min(width, 54 * fs), left = textWidth('pair 0', fs) + 0.4 * fs, mapTop = 4 * 3.9 * fs + 3.6 * fs, row = Math.max(0.62 * fs, 7);
    return { left, cell: (w - left - 2) / 64, row, waveH: 3.4 * fs, mapTop, height: mapTop + 32 * row + 3.6 * fs };
  };
  return <FlowLab id="position-code-map" label="The sinusoidal code across positions">
    <Canvas label={`Waves and heat map of the width-32 sinusoidal code over positions 0 to 63, with position ${position} traced through both.`} layout={layout}>{({ left, cell, row, waveH, mapTop, fs }) => {
      const x = t => left + (t + 0.5) * cell, right = left + 64 * cell, wave = (t, pair) => Math.sin(t * 10000 ** (-pair / 16));
      return <g>
        <Label x={left} y={fs} fill={ink.muted}>sine of four pairs</Label>
        {wavePairs.map((pair, i) => { const mid = 1.9 * fs + i * 3.9 * fs + waveH / 2, y = t => mid - 0.46 * waveH * wave(t, pair); return <g key={pair}>
          <line x1={left} x2={right} y1={mid} y2={mid} stroke={ink.axis} strokeWidth=".8" />
          <polyline points={range(253).map(j => `${x(j / 4)},${y(j / 4)}`).join(' ')} fill="none" stroke={waveInk[i]} strokeWidth="2" />
          <Label x={0} y={mid + 0.35 * fs} fill={waveInk[i]}>{`pair ${pair}`}</Label>
          <circle cx={x(position)} cy={y(position)} r="4.5" fill="#fff" />
        </g>; })}
        <Label x={left} y={mapTop - 0.8 * fs} fill={ink.muted}>all 32 stored numbers</Label>
        {codes.map((code, t) => code.map((v, d) => <rect key={`${t}-${d}`} x={left + t * cell} y={mapTop + d * row} width={cell + 0.4} height={row + 0.4} fill={shade(v)} />))}
        {wavePairs.map((pair, i) => <Label key={pair} x={0} y={mapTop + (2 * pair + 1) * row + 0.35 * fs} fill={waveInk[i]}>{`pair ${pair}`}</Label>)}
        <rect x={left + position * cell - 1} y={mapTop - 1} width={cell + 2} height={32 * row + 2} fill="none" stroke="#fff" strokeWidth="2" />
        {[0, 21, 42, 63].map(t => <Label key={t} x={t === 63 ? right : x(t)} y={mapTop + 32 * row + 1.6 * fs} anchor={t === 63 ? 'end' : 'middle'} fill={ink.muted}>{t}</Label>)}
        <Label x={(left + right) / 2} y={mapTop + 32 * row + 3 * fs} anchor="middle" fill={ink.muted}>position</Label>
      </g>;
    }}</Canvas>
    <FlowControls><FlowSlider name="Traced position" value={position} min={0} max={63} step={1} onChange={setPosition} /></FlowControls>
    <FlowReadout>At position {position} the four sines are {wavePairs.map((pair, i) => <span key={pair}>{i ? ', ' : ''}<strong>{round(codes[position][2 * pair], 3)}</strong> (pair {pair})</span>)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ 3. rotation */

export function RotaryLab() {
  const [m, setM] = useState(3), [n, setN] = useState(7), [shift, setShift] = useState(0);
  const queryId = m + shift, keyId = n + shift, rq = rotate(q0, queryId), rk = rotate(k0, keyId), score = dot(rq, rk);
  const layout = (width, fs) => {
    const wide = width > 52 * fs, cell = wide ? width / 2 : width, r = Math.min(cell / 2 - 3.2 * fs, 8.4 * fs);
    return { wide, cell, r, rowH: 2 * r + 9 * fs, height: (wide ? 1 : 2) * (2 * r + 9 * fs) };
  };
  return <FlowLab id="position-rotary" label="Turning a query and a key by their positions">
    <Canvas label={`Two coordinate pairs of the query at position ${queryId} and the key at position ${keyId}, before and after their turns.`} layout={layout}>{({ wide, cell, r, rowH, fs }) => [0, 1].map(pair => {
      const part = row => row.slice(2 * pair, 2 * pair + 2), vectors = [q0, k0, rq, rk].map(part), unit = r / (1.1 * Math.max(...vectors.map(v => Math.hypot(...v))));
      const cx = (wide ? pair * cell : 0) + cell / 2, y = wide ? 0 : pair * rowH, cy = y + r + 4.2 * fs;
      return <g key={pair}>
        <Label x={cx} y={y + fs} anchor="middle" weight={600}>{`pair ${pair}: ${pair ? '0.01' : '1'} rad per position`}</Label>
        <Dial cx={cx} cy={cy} r={r} unit={unit} fs={fs} vectors={vectors.map((v, i) => ({ v, name: ['q', 'k', 'q′', 'k′'][i], colour: i < 2 ? ink.input : ink.computed, dash: i % 2 ? '5 3' : undefined }))} />
        <Label x={cx} y={cy + r + 3.4 * fs} anchor="middle" fill={ink.computed}>{`q′·k′ = ${round(dot(part(rq), part(rk)), 4)}`}</Label>
      </g>;
    })}</Canvas>
    <FlowControls>
      <FlowSlider name="Query position" value={m} min={0} max={40} step={1} onChange={setM} />
      <FlowSlider name="Key position" value={n} min={0} max={40} step={1} onChange={setN} />
      <FlowSlider name="Added to both" value={shift} min={0} max={200} step={1} onChange={setShift} />
    </FlowControls>
    <FlowReadout>Query at {queryId}, key at {keyId}: the two pair products add to <strong>{round(score, 6)}</strong>. Leaving the query alone and turning only the key by the difference, {round(n - m)}, gives <strong>{round(dot(q0, rotate(k0, n - m)), 6)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ScoreMatrixLab() {
  const [scale, setScale] = useState(1), rows = range(4).map(i => rotate(q0.map(v => (i === 1 ? v * scale : v)), i));
  return <FlowLab id="position-score-matrix" label="Dot products between four rows with the same content">
    <Chain label="Dot products between four turned rows." groups={[[{ title: 'dot products: query row, key column', digits: 2, values: rows.map(a => rows.map(b => dot(a, b))), rows: range(4).map(i => `q′${subs[i]}`), cols: range(4).map(i => `k′${subs[i]}`) }]]} />
    <FlowControls><FlowSlider name="Multiply the content at position 1 by" value={scale} min={0} max={3} step={0.1} onChange={setScale} /></FlowControls>
    <FlowReadout>{scale === 1 ? 'Every diagonal holds one repeated number.' : 'The diagonals are no longer constant: only row 1 and column 1 changed.'} The dot product of position 1 with itself is <strong>{round(dot(rows[1], rows[1]), 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function PartialLab() {
  const [pairs, setPairs] = useState(1), n = 2 * pairs, mix = (row, id) => (n ? [...rotate(row.slice(0, n), id), ...row.slice(n)] : row);
  const q = mix(q0, 3), k = mix(k0, 7), turned = dot(q.slice(0, n), k.slice(0, n)), still = dot(q.slice(n), k.slice(n));
  return <FlowLab id="position-partial" label="Turning only some coordinates">
    <Chain label={`${n} of the four coordinates turn.`} groups={[[{ title: 'query and key', digits: 2, values: [q, k], rows: ['q', 'k'], cols: range(4).map(i => (i < n ? 'turned' : 'still')) }], [
      { title: 'turned part', values: [[turned]], link: 'multiply and add' }, { title: 'still part', values: [[still]], join: '+' }, { title: 'sum', values: [[turned + still]], join: '=' }]]} />
    <FlowControls><FlowSlider name="Pairs that turn" value={pairs} min={0} max={2} step={1} onChange={setPairs} /></FlowControls>
    <FlowReadout>{n} of the four coordinates turn. Dividing the sum by √4 gives the attention score <strong>{round((turned + still) / 2, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ 4. distance terms */

export function AlibiLab() {
  const [slope, setSlope] = useState(0.5), [first, setFirst] = useState(2), [query, setQuery] = useState(3);
  const scores = [first, 0, 0, 0], result = alibiCompetition(scores, [0, 1, 2, 3], query, slope);
  const layout = (width, fs) => ({ w: Math.min(width, 52 * fs), left: textWidth('content', fs) + 0.4 * fs, top: 2.6 * fs, bottom: 17.2 * fs, height: 26.6 * fs });
  return <FlowLab id="position-alibi" label="A distance penalty competes with content">
    <Canvas label={`Content score, distance penalty and attention share of four keys for a query at position ${query}.`} layout={layout}>{({ w, left, top, bottom, fs }) => {
      const cw = (w - left) / 4, x = i => left + (i + 0.5) * cw, y = v => top + (4.2 - v) / 9.4 * (bottom - top), row = i => bottom + (1.8 + i * 1.6) * fs;
      const show = (i, text) => (result.legal[i] ? text : '×');
      const lines = [['content', i => round(scores[i], 2), ink.input], ['penalty', i => show(i, round(result.bias[i], 2)), ink.param], ['sum', i => show(i, round(result.final[i], 2)), ink.text], ['share', i => show(i, share3(result.weights[i])), ink.computed]];
      return <g>
        {[4, 0, -4].map(v => <g key={v}><line x1={left} x2={w} y1={y(v)} y2={y(v)} stroke={ink.axis} strokeDasharray={v ? '2 5' : undefined} /><Label x={left - 0.6 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{round(v)}</Label></g>)}
        {scores.map((score, i) => { const legal = result.legal[i]; return <g key={i}>
          <Label x={x(i)} y={fs} anchor="middle" fill={i === query ? ink.text : ink.muted} weight={i === query ? 700 : undefined}>{`key ${i}`}</Label>
          {legal && result.bias[i] < -0.5 && <Arrow x1={x(i)} y1={y(score)} x2={x(i)} y2={y(result.final[i])} colour={ink.param} width={2.4} />}
          {legal && result.bias[i] >= -0.5 && result.bias[i] < 0 && <line x1={x(i)} y1={y(score)} x2={x(i)} y2={y(result.final[i])} stroke={ink.param} strokeWidth="2.4" />}
          <circle cx={x(i)} cy={y(score)} r="5.5" fill={legal ? ink.input : ink.ground} stroke={legal ? ink.input : ink.axis} strokeWidth="2" strokeDasharray={legal ? undefined : '3 2'} />
          {legal && <line x1={x(i) - 0.22 * cw} x2={x(i) + 0.22 * cw} y1={y(result.final[i])} y2={y(result.final[i])} stroke={ink.text} strokeWidth="2.6" />}
          <rect x={x(i) - 0.4 * cw} y={row(3) + 0.8 * fs} width={0.8 * cw} height={0.9 * fs} fill="none" stroke={ink.axis} strokeDasharray={legal ? undefined : '3 2'} />
          {legal && <rect x={x(i) - 0.4 * cw} y={row(3) + 0.8 * fs} width={0.8 * cw * result.weights[i]} height={0.9 * fs} fill={ink.computed} />}
        </g>; })}
        {lines.map(([name, text, colour], r) => <g key={name}><Label x={0} y={row(r)} fill={colour}>{name}</Label>{range(4).map(i => <Label key={i} x={x(i)} y={row(r)} anchor="middle" fill={colour}>{text(i)}</Label>)}</g>)}
      </g>;
    }}</Canvas>
    <FlowControls>
      <FlowSlider name="Penalty per position" value={slope} min={0} max={1} step={0.05} onChange={setSlope} />
      <FlowSlider name="Content score of key 0" value={first} min={-2} max={4} step={0.1} onChange={setFirst} />
      <FlowSlider name="Query position" value={query} min={0} max={3} step={1} onChange={setQuery} />
    </FlowControls>
    <FlowReadout>Key 0 receives <strong>{tidy(result.weights[0])}</strong> of the attention.{query < 3 ? ` Keys after position ${query} are forbidden (×), whatever their content.` : ''}{query > 0 ? ` Key 0 gets ${tidy(result.weights[0] / result.weights[1])} times the share of key 1.` : ''}</FlowReadout>
  </FlowLab>;
}

const fraction = value => (Math.abs(1 / value - Math.round(1 / value)) < 1e-9 ? `1/${Math.round(1 / value)}` : round(value, 4));
export function SlopeLab() {
  const [heads, setHeads] = useState(3), slopes = alibiSlopes(heads), colours = [ink.input, ink.computed, ink.param, ink.blue, ink.backward, ink.neutral, '#f29dc3', '#d7a76a'];
  const layout = (width, fs) => {
    const w = Math.min(width, 52 * fs), top = 2.4 * fs, bottom = top + 13 * fs;
    return { left: 2.6 * fs, right: w - textWidth('head 8: 1/256', fs) - 2.4 * fs, top, bottom, height: bottom + 3.6 * fs };
  };
  return <FlowLab id="position-slopes" label="One penalty slope per head">
    <Canvas label={`How extra distance lowers the odds of a key with equal content, for each of ${heads} heads.`} layout={layout}>{({ left, right, top, bottom, fs }) => {
      const x = d => left + (right - left) * d / 32, y = v => bottom - v * (bottom - top), ends = slopes.map(s => y(Math.exp(-s * 32)));
      const heights = spread(ends, 1.4 * fs, top + 0.4 * fs, bottom - 0.2 * fs);
      return <g>
        <path d={`M${left},${top} V${bottom} H${right}`} stroke={ink.axis} fill="none" />
        <Label x={0} y={fs} fill={ink.muted}>odds kept</Label>
        {[[0, '0'], [0.5, '.5'], [1, '1']].map(([v, text]) => <Label key={text} x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{text}</Label>)}
        {slopes.map((s, i) => <g key={i}>
          <polyline points={range(97).map(j => `${x(j / 3)},${y(Math.exp(-s * j / 3))}`).join(' ')} fill="none" stroke={colours[i]} strokeWidth="2.2" />
          <path d={`M${right + 2},${ends[i]} L${right + 1.6 * fs},${heights[i]}`} stroke={colours[i]} fill="none" />
          <Label x={right + 2 * fs} y={heights[i] + 0.35 * fs} fill={colours[i]}>{`head ${i + 1}: ${fraction(s)}`}</Label>
        </g>)}
        {[0, 16, 32].map(d => <Label key={d} x={x(d)} y={bottom + 1.5 * fs} anchor="middle" fill={ink.muted}>{d}</Label>)}
        <Label x={(left + right) / 2} y={bottom + 3 * fs} anchor="middle" fill={ink.muted}>extra distance</Label>
      </g>;
    }}</Canvas>
    <FlowControls><FlowChoice label="Heads" value={heads} onChange={setHeads} options={[2, 3, 4, 8].map(h => [h, String(h)])} /></FlowControls>
    <FlowReadout>The slopes in head order are <strong>{slopes.map(fraction).join(', ')}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ 5. learned relations */

const keyRelations = [[-0.2, 0.1], [0.5, 1], [0, 0], [0.25, -0.5], [0.1, 0.2]], valueRelations = [[0.1, 0], [0, 0.2], [0, 0], [-0.1, 0.3], [0.2, -0.1]];
export function RelationVectorLab() {
  const [offset, setOffset] = useState(-1), [first, setFirst] = useState(2);
  const row = clamp(offset, -2, 2) + 2, rowNames = ['≤ −2', '−1', '0', '+1', '≥ +2'], value = [0, 3], query = [first, 0], mark = [[row, 0], [row, 1]];
  return <FlowLab id="position-relation-vectors" label="A learned vector for each clipped offset">
    <Chain label={`Offset ${offset} selects one row of the key relation table and one row of the value relation table.`} groups={[[
      { title: 'key relations', values: keyRelations, rows: rowNames, role: 'param', mark },
      { title: 'value relations', values: valueRelations, rows: rowNames, role: 'param', mark, link: null }], [
      { title: 'query', values: [query], role: 'input', link: 'use the outlined rows' }, { title: 'key relation', values: [keyRelations[row]], role: 'param', join: '·' }, { title: 'added to score', values: [[dot(query, keyRelations[row])]], join: '=' }], [
      { title: 'value', values: [value], role: 'input', link: null }, { title: 'value relation', values: [valueRelations[row]], role: 'param', join: '+' }, { title: 'message', values: [value.map((v, i) => v + valueRelations[row][i])], join: '=' }]]} />
    <FlowControls>
      <FlowSlider name="Offset: key minus query position" value={offset} min={-8} max={8} step={1} onChange={setOffset} />
      <FlowSlider name="First query coordinate" value={first} min={-3} max={3} step={0.1} onChange={setFirst} />
    </FlowControls>
    <FlowReadout>Offset {round(offset)} uses row <strong>{rowNames[row]}</strong>, which adds <strong>{round(dot(query, keyRelations[row]), 4)}</strong> to the unscaled score of this query.</FlowReadout>
  </FlowLab>;
}

const bucketStarts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 23, 32, 46, 64, 91];
export function BucketLab() {
  const [offset, setOffset] = useState(16), bucket = relativeBucket(offset);
  const layout = (width, fs) => { const per = width > 52 * fs ? 8 : 4; return { per, cell: Math.min(width / per - 0.5, 9 * fs), height: (16 / per) * 3 * fs + 2.4 * fs }; };
  return <FlowLab id="position-buckets" label="Distances grouped into buckets">
    <Canvas label={`Offset ${offset} falls in bucket ${bucket}.`} layout={layout}>{({ per, cell, fs }) => <g>
      <Label x={0} y={fs}>{offset > 0 ? 'the key is later: buckets 16–31' : 'key earlier or same: buckets 0–15'}</Label>
      {bucketStarts.map((from, i) => { const on = i === bucket % 16, x = (i % per) * cell + 1, y = 2 * fs + Math.floor(i / per) * 3 * fs, end = i < 15 ? bucketStarts[i + 1] - 1 : null; return <g key={i}>
        <rect x={x + 1} y={y + 1} width={cell - 2.5} height={3 * fs - 2.5} fill={on ? '#33284a' : ink.fill} stroke={on ? '#fff' : ink.axis} strokeWidth={on ? 2.4 : 1} />
        <Lines x={x + cell / 2} y={y + 1.3 * fs} fs={fs} anchor="middle" lines={[end === null ? `${from}+` : end === from ? `${from}` : `${from}–${end}`, `b${i + (offset > 0 ? 16 : 0)}`]} fill={on ? ink.text : ink.muted} />
      </g>; })}
    </g>}</Canvas>
    <FlowControls><FlowSlider name="Offset: key minus query position" value={offset} min={-160} max={160} step={1} onChange={setOffset} /></FlowControls>
    <FlowReadout>Offset {round(offset)} uses learned number <strong>b{bucket}</strong>. Training may make it positive or negative.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ 7. cached attention */

export function CacheLab() {
  const [turn, setTurn] = useState(9), [cutoff, setCutoff] = useState(9);
  const settings = { ...positionCacheDefault(), rotaryId: turn, maskId: cutoff }, result = cachePositionRead(settings), full = cachePositionRead(positionCacheDefault());
  const keys = settings.keys.map((row, i) => rotate(row, settings.ids[i])), query = rotate(settings.query, turn);
  const layout = (width, fs) => { const per = width > 54 * fs ? 3 : 1, gap = 1.4 * fs, cell = Math.min((width - (per - 1) * gap) / per, 34 * fs), h = 12.6 * fs; return { per, gap, cell, h, height: 5 * fs + (3 / per) * h }; };
  const cells = (row, x, y, w, fs, colour) => row.map((v, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={1.9 * fs} fill={tint(v)} stroke={colour} /><Label x={x + (i + 0.5) * w} y={y + 1.3 * fs} anchor="middle">{round(v, 2)}</Label></g>);
  return <FlowLab id="position-cache" label="A new query reading stored keys">
    <Canvas label={`A query turned for position ${turn} reads the stored keys up to position ${cutoff}.`} layout={layout}>{({ per, gap, cell, h, fs }) => { const w = (cell - 2) / 4; return <g>
      <Label x={0} y={fs} fill={ink.text} weight={600}>{`new query, turned for ${turn}`}</Label>
      {cells(query, 1, 1.6 * fs, w, fs, ink.computed)}
      {keys.map((key, i) => { const x = (i % per) * (cell + gap) + 1, y = 5.2 * fs + Math.floor(i / per) * h, legal = result.legal[i], share = legal ? result.weights[i] : 0; return <g key={i}>
        <Label x={x} y={y + fs} weight={600}>{`slot ${i}: position ${settings.ids[i]}`}</Label>
        <Label x={x} y={y + 2.4 * fs} fill={ink.muted}>turned key</Label>{cells(key, x, y + 3 * fs, w, fs, ink.computed)}
        <Label x={x} y={y + 6.3 * fs} fill={ink.muted}>value</Label>{cells(settings.values[i], x, y + 6.9 * fs, w, fs, ink.input)}
        <Label x={x + 2.3 * w} y={y + 8.2 * fs} fill={legal ? ink.computed : ink.muted}>{legal ? share3(share) : 'masked'}</Label>
        <rect x={x} y={y + 9.5 * fs} width={cell - 2} height={0.9 * fs} fill="none" stroke={ink.axis} strokeDasharray={legal ? undefined : '3 3'} /><rect x={x} y={y + 9.5 * fs} width={(cell - 2) * share} height={0.9 * fs} fill={ink.computed} />
      </g>; })}
    </g>; }}</Canvas>
    <FlowControls>
      <FlowSlider name="Turn the query for position" value={turn} min={0} max={12} step={1} onChange={setTurn} />
      <FlowSlider name="Read keys up to position" value={cutoff} min={6} max={9} step={1} onChange={setCutoff} />
    </FlowControls>
    <FlowReadout>{result.output ? <>The output is <strong>{vec(result.output, 4)}</strong>.</> : 'No key is readable, so there is no output.'} The correct read, turned for 9 and reading up to 9, gives <strong>{vec(full.output, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ 8. longer contexts */

export function InterpolationLab() {
  const [factor, setFactor] = useState(4);
  const layout = (width, fs) => ({ w: Math.min(width, 50 * fs), height: 12 * fs });
  return <FlowLab id="position-interpolation" label="Squeezing a longer text into the trained range">
    <Canvas label={`${64 * factor} positions squeezed into the original range of 64.`} layout={layout}>{({ w, fs }) => {
      const left = 0.8 * fs, full = w - 1.6 * fs, a = 3.4 * fs, b = 9 * fs;
      return <g>
        <Label x={0} y={fs} fill={ink.input}>{`longer text: positions 0–${64 * factor - 1}`}</Label>
        <line x1={left} x2={left + full} y1={a} y2={a} stroke={ink.input} strokeWidth="2.5" />
        {range(9).map(i => { const t = left + full * i / 8, u = left + full * i / 8 / factor; return <g key={i}><line x1={t} y1={a + 6} x2={u} y2={b - 6} stroke={ink.axis} /><circle cx={t} cy={a} r="4" fill={ink.input} /><circle cx={u} cy={b} r="3.4" fill={ink.computed} /></g>; })}
        <line x1={left} x2={left + full / factor} y1={b} y2={b} stroke={ink.computed} strokeWidth="2.5" />
        <Label x={0} y={b + 2 * fs} fill={ink.computed}>positions fed to the rotation</Label>
      </g>;
    }}</Canvas>
    <FlowControls><FlowSlider name="Times longer" value={factor} min={1} max={16} step={1} onChange={setFactor} /></FlowControls>
    <FlowReadout>Position {64 * factor - 1} is fed in as <strong>{round((64 * factor - 1) / factor, 4)}</strong>, and neighbours now sit <strong>{round(1 / factor, 4)}</strong> apart instead of 1.</FlowReadout>
  </FlowLab>;
}

export function ExtensionLab() {
  const [factor, setFactor] = useState(8), [pair, setPair] = useState(14), [offset, setOffset] = useState(100);
  const rules = useMemo(() => extensionFrequencies(64, 10000, 4096, factor), [factor]);
  const shown = [['original', 'original', ink.input], ['pi', 'PI', ink.computed], ['baseScaled', 'base-scaled', ink.param], ['yarn', 'YaRN', ink.blue]];
  const layout = (width, fs) => { const per = width > 52 * fs ? 4 : 2, cell = width / per, r = Math.min(cell / 2 - 1.5 * fs, 5.2 * fs); return { per, cell, r, rowH: 2 * r + 5.4 * fs, height: (4 / per) * (2 * r + 5.4 * fs) }; };
  return <FlowLab id="position-extension" label="Four frequency rules for one pair">
    <Canvas label={`Turn of pair ${pair} over ${offset} positions under four frequency rules.`} layout={layout}>{({ per, cell, r, rowH, fs }) => shown.map(([key, name, colour], i) => {
      const phase = offset * rules[key][pair], cx = (i % per + 0.5) * cell, y = Math.floor(i / per) * rowH, cy = y + r + 2 * fs;
      return <g key={key}><Label x={cx} y={y + fs} anchor="middle" fill={colour} weight={600}>{name}</Label>
        <Dial cx={cx} cy={cy} r={r} unit={r} fs={fs} vectors={[{ v: [Math.cos(phase), Math.sin(phase)], colour }]} />
        <Label x={cx} y={cy + r + 1.8 * fs} anchor="middle">{`${tidy(phase / (2 * Math.PI))} turns`}</Label></g>;
    })}</Canvas>
    <FlowControls>
      <FlowSlider name="Times longer" value={factor} min={1} max={32} step={1} onChange={setFactor} />
      <FlowSlider name="Pair (0 is fastest)" value={pair} min={0} max={31} step={1} onChange={setPair} />
      <FlowSlider name="Distance in positions" value={offset} min={0} max={4096} step={1} onChange={setOffset} />
    </FlowControls>
    <FlowReadout>For pair {pair}, base scaling divides the frequency by <strong>{round(rules.original[pair] / rules.baseScaled[pair], 3)}</strong> and YaRN by <strong>{round(rules.original[pair] / rules.yarn[pair], 3)}</strong>; PI divides every pair by {factor}.</FlowReadout>
  </FlowLab>;
}

export function AmplitudeLab() {
  const [gap, setGap] = useState(512), [shift, setShift] = useState(0), z = Math.log(2 / 7) / 512;
  const rows = [['query length', z * (shift + gap), ink.input], ['key length', -z * shift, ink.input], ['their product', z * gap, ink.computed]];
  const layout = (width, fs) => ({ w: Math.min(width, 48 * fs), height: 14.4 * fs });
  return <FlowLab id="position-amplitude" label="Opposite length changes for query and key">
    <Canvas label="Query length, key length and their product, drawn as steps left or right of the line for no change." layout={layout}>{({ w, fs }) => {
      const x = v => 2 + (w - 4) * (v + 5.3) / 8.1, y = i => i * 4.1 * fs;
      return <g>{rows.map(([name, v, colour], i) => <g key={name}>
        <Label x={0} y={y(i) + fs} fill={colour}>{`${name}: × ${round(Math.exp(v), Math.exp(v) < 0.1 ? 4 : 3)}`}</Label>
        <line x1={x(0)} x2={x(0)} y1={y(i) + 1.6 * fs} y2={y(i) + 3.2 * fs} stroke={ink.text} strokeWidth="1.6" />
        <rect x={Math.min(x(0), x(v))} y={y(i) + 1.9 * fs} width={Math.abs(x(v) - x(0))} height={fs} fill={colour} /></g>)}
        <Label x={x(0)} y={y(3) + 1.2 * fs} anchor="middle" fill={ink.muted}>× 1</Label></g>;
    }}</Canvas>
    <FlowControls>
      <FlowSlider name="Query minus key position" value={gap} min={0} max={1024} step={8} onChange={setGap} />
      <FlowSlider name="Added to both positions" value={shift} min={0} max={1024} step={8} onChange={setShift} />
    </FlowControls>
    <FlowReadout>This pair contributes <strong>{round(Math.exp(z * gap), 4)}</strong> times its ordinary rotary product.</FlowReadout>
  </FlowLab>;
}
