import React, { useId } from 'react';
import { Arrowhead, Figure, Table, Matrix, Cells, Plot, NumberLine, Bars, fmt, ink, useSvgFont } from './PreparationDrawing.jsx';
import { power, profile, normalQuantile, quantileMap, splineRow, targetFixture, crossFit, incomplete, conditionalTrace, applyConditional, completionTables, completionQ, completionU, pool, sensitivity } from '../../data/preparation-models.js';

const sample = (low, high, count = 121) => Array.from({ length: count }, (_, i) => low + i * (high - low) / (count - 1));
const branchName = (method, x, lambda) => method === 'BC' ? (lambda === 0 ? 'log x' : '(x^λ − 1) / λ') : x >= 0 ? (lambda === 0 ? 'log(1 + x)' : '((1 + x)^λ − 1) / λ') : (lambda === 2 ? '−log(1 − x)' : '−((1 − x)^(2 − λ) − 1) / (2 − λ)');

export function PowerView({ method = 'YJ', lambda = 1, x = -3, part = 'all' }) {
  const result = power(x, lambda, method);
  const domain = method === 'BC' ? [Math.min(.1, x), 30] : [-10, 30];
  const rows = sample(...domain).map(value => [value, power(value, lambda, method)]);
  const ys = rows.map(row => row[1]).filter(Number.isFinite);
  const name = method === 'BC' ? 'Box–Cox' : 'Yeo–Johnson';
  const drawing = <Plot label={`${name} transformation at λ = ${fmt(lambda)}`} xDomain={domain} yDomain={[Math.min(0, ...ys, result), Math.max(1, ...ys, result)]} xLabel="input x" yLabel={`${name} output`} paths={[{ values: rows }]} points={[{ id: `x = ${fmt(x)}`, x, y: result, shape: 'diamond' }]} />;
  const summary = <p className="prep-live" role="status">{name}, λ = {fmt(lambda)}: x = {fmt(x)} uses {branchName(method, x, lambda)} and maps to {fmt(result)}.</p>;
  const details = <Table headers={['method', 'x', 'λ', 'branch', 'output']} rows={[[name, x, lambda, branchName(method, x, lambda), result]]} />;
  if (part === 'drawing') return drawing;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <>{drawing}{details}</>;
}

export function QuantileView({ x = 3, output = 'uniform', part = 'all' }) {
  const state = quantileMap(x, output);
  const drawing = <>
    <Plot label="Fitted map from input to uniform coordinate, with the tie at 2 and the flat ends beyond the training range" xDomain={[Math.min(0, x), Math.max(105, x)]} yDomain={[-.1, 1.1]} xLabel="later query x (training range 1 to 100)" yLabel="uniform coordinate u" paths={[{ values: [[Math.min(0, x), 0], [1, 0], [2, .25]] }, { values: [[2, .5], [4, .75], [100, 1], [Math.max(105, x), 1]] }]} points={[{ id: 'tie at 2', x: 2, y: .375, color: ink.B, shape: 'square' }, { id: 'query', x, y: state.probability, shape: 'diamond' }]} />
    {output === 'normal' ? <Plot label="Normal quantile of u after clipping the ends at 10⁻⁷" xDomain={[0, 1]} yDomain={[-5.3, 5.3]} xLabel="uniform coordinate u" yLabel="normal coordinate" paths={[{ values: sample(.0000001, .9999999, 201).map(value => [value, normalQuantile(value)]) }]} points={[{ id: 'query', x: state.probability, y: state.value, shape: 'diamond' }]} /> : null}
  </>;
  const summary = <p className="prep-live" role="status">Query {fmt(x)} → u = {fmt(state.probability)}{output === 'normal' ? `, normal coordinate ${fmt(state.value)}` : ''}{state.saturated ? `; it lies beyond the training range, so it stops at the ${x < 1 ? 'lower' : 'upper'} end` : ''}.</p>;
  const details = <Matrix label="Saved landmarks; the tied value 2 occupies two probability positions" columns={['landmark', 'probability']} values={state.landmarks.map((value, i) => [value, state.references[i]])} />;
  if (part === 'drawing') return drawing;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <>{details}{drawing}<Cells names={['query x', 'u', output === 'normal' ? 'normal coordinate' : 'uniform output']} values={[x, state.probability, state.value]} /></>;
}

export function CycleView({ first = 350, second = 10, part = 'all' }) {
  const point = angle => [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)];
  const a = point(first), b = point(second), chord = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const gap = ((second - first) % 360 + 540) % 360 - 180;
  const spread = Math.abs(gap) < 40 ? (40 - Math.abs(gap)) / 2 * Math.sign(gap || 1) : 0;
  const labelAt = (angle, shift) => { let deg = angle + shift; const r = ((deg % 90) + 90) % 90; if (r < 12) deg += 12 - r; else if (r > 78) deg -= r - 78; const t = deg * Math.PI / 180; return [1.17 * Math.cos(t), 1.17 * Math.sin(t)]; };
  const la = labelAt(first, -spread), lb = labelAt(second, spread);
  const drawing = <Plot equal label="Unit circle with both angles, their projections onto the axes and the chord between them" xDomain={[-1.3, 1.3]} yDomain={[-1.3, 1.3]} xLabel="cosine coordinate" yLabel="sine coordinate" circles={[{ radius: 1 }]} points={[{ id: `A ${fmt(first)}°`, x: a[0], y: a[1], color: ink.A, shape: 'circle' }, { id: `B ${fmt(second)}°`, x: b[0], y: b[1], color: ink.B, shape: 'square' }]} paths={[{ values: [[0, 0], a], color: ink.A }, { values: [[0, 0], b], color: ink.B }, { values: [a, b], color: ink.query, width: 3 }, ...[a, b].map(row => ({ values: [[row[0], 0], row, [0, row[1]]], dashed: true, color: ink.muted, width: 1 }))]}>{({ x, y, fs }) => <><text x={x(la[0])} y={y(la[1]) + fs * 0.35} textAnchor="middle" className="prep-point-label" style={{ fill: ink.A }}>A</text><text x={x(lb[0])} y={y(lb[1]) + fs * 0.35} textAnchor="middle" className="prep-point-label" style={{ fill: ink.B }}>B</text></>}</Plot>;
  const summary = <p className="prep-live" role="status">A = ({fmt(a[0], 4)}, {fmt(a[1], 4)}), B = ({fmt(b[0], 4)}, {fmt(b[1], 4)}); chord {fmt(chord, 6)}.</p>;
  const details = <Table headers={['point', 'angle (degrees)', 'cos', 'sin']} rows={[['A', first, ...a], ['B', second, ...b]]} />;
  if (part === 'drawing') return drawing;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <>{drawing}{details}{summary}</>;
}

export function SmoothingView({ count = 1, total = count, alpha = 2, prior = .5, part = 'all' }) {
  const [ref, fs] = useSvgFont(370);
  const value = count + alpha ? (total + alpha * prior) / (count + alpha) : prior;
  const dots = <div className="prep-operation" data-drawing=""><svg ref={ref} viewBox={`0 0 370 ${Math.max(60, Math.ceil(count / 10) * 30 + 20)}`} role="img" aria-label={`${count} observed target cells, each equal to 1`} style={{ fontSize: fs }}>{count ? Array.from({ length: count }, (_entry, i) => <g key={i}><circle cx={22 + i % 10 * 36} cy={22 + Math.floor(i / 10) * 30} r="12" fill="none" stroke={ink.A} /><text x={22 + i % 10 * 36} y={22 + Math.floor(i / 10) * 30 + fs * 0.35} textAnchor="middle">1</text></g>) : <text x="6" y="34">no target cells for this category</text>}</svg></div>;
  const line = <NumberLine min={0} max={1} values={[prior, ...(count ? [total / count] : [])]} colors={[ink.B, ink.A]} marks={[{ id: 'prior μ', value: prior, color: ink.B }, ...(count ? [{ id: 'category mean', value: total / count, color: ink.A }] : []), { id: 'encoded value', value }]} label="Category mean (blue), prior (violet) and the encoded value (amber) on the target scale 0 to 1" />;
  const weights = <Bars maximum={1} label="Weights that mix the category mean and the prior" rows={[{ name: 'category n/(n+α)', value: count + alpha ? count / (count + alpha) : 0, color: ink.A }, { name: 'prior α/(n+α)', value: count + alpha ? alpha / (count + alpha) : 1, color: ink.B }]} />;
  const summary = <p className="prep-live" role="status">{count ? `${count} target ${count === 1 ? 'cell' : 'cells'} equal to 1 (sum ${total}); α = ${fmt(alpha)} gives (${total} + ${fmt(alpha)} × ${prior}) ÷ (${count} + ${fmt(alpha)}) = ${fmt(value)}.` : 'No target cells for this category, so it receives the prior .5.'}</p>;
  if (part === 'drawing') return <>{dots}{line}</>;
  if (part === 'summary') return summary;
  if (part === 'details') return weights;
  return <>{dots}{line}{weights}</>;
}

const categoryColor = label => ({ A: ink.A, B: ink.B, C: ink.rose })[label] || ink.cyan;

export function CrossFitView({ fixture = targetFixture, selected = 0, part = 'all' }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const rows = crossFit(fixture), state = rows[selected];
  const step = fs * 3.4;
  const priorY = fs * 4.4, sumY = priorY + fs * 6.6;
  const height = Math.max(sumY + fs * 5, state.donors.length * step + fs * 3);
  const drawing = <div className="prep-operation" data-drawing=""><svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label={`Row ${selected}: targets of rows ${state.donors.join(', ')} feed the prior; rows ${state.matching.join(', ') || 'none'} also feed the category sum`} style={{ fontSize: fs }}>
    <defs><Arrowhead id={`${marker}p`} color={ink.B} /><Arrowhead id={`${marker}s`} color={ink.query} /></defs>
    <text x="6" y={fs * 1.1} className="prep-point-label">Other-fold rows</text>
    {state.donors.map((row, i) => { const cy = fs * 2.8 + i * step; return <g key={row}><circle cx="34" cy={cy} r={fs * 1.05} fill="none" stroke={categoryColor(fixture.categories[row])} strokeWidth="2" /><text x="34" y={cy + fs * 0.35} textAnchor="middle">{row}</text><text x={34 + fs * 1.6} y={cy + fs * 0.35}>{fixture.categories[row] || '(empty)'} · y = {fixture.targets[row]}</text><path d={`M${150} ${cy} L${300} ${priorY}`} stroke={ink.B} fill="none" markerEnd={`url(#${marker}p)`} />{state.matching.includes(row) ? <path d={`M150 ${cy} L${300} ${sumY}`} stroke={ink.query} strokeWidth="2" fill="none" markerEnd={`url(#${marker}s)`} /> : null}</g>; })}
    <circle cx="350" cy={priorY} r={fs * 2.9} fill="#19191c" stroke={ink.B} strokeWidth="2" /><text x="350" y={priorY + fs * 0.35} textAnchor="middle">μ = {fmt(state.prior, 3)}</text>
    <circle cx="350" cy={sumY} r={fs * 2.9} fill="#19191c" stroke={ink.query} strokeWidth="2" /><text x="350" y={sumY + fs * 0.35} textAnchor="middle">Σ = {fmt(state.total, 3)}</text>
    <text x="350" y={sumY + fs * 4.3} textAnchor="middle" className="prep-dim">row {selected} → {fmt(state.value, 4)}</text>
  </svg></div>;
  const summary = <p className="prep-live" role="status">Row {selected} ({fixture.categories[selected] || 'empty label'}, fold {fixture.folds[selected]}): prior {fmt(state.prior)} from rows {state.donors.join(', ')}; same-category rows {state.matching.join(', ') || 'none'}; code ({fmt(state.total)} + 2 × {fmt(state.prior)}) ÷ ({state.count} + 2) = {fmt(state.value)}.</p>;
  const table = <Matrix columns={['category', 'target y', 'fold', 'out-of-fold code']} values={fixture.categories.map((label, i) => [<span style={{ color: categoryColor(label) }}>{label || '(empty label)'}</span>, fixture.targets[i], fixture.folds[i], rows[i].value])} highlightRows={[selected]} label="The six training rows and every row's out-of-fold code (α = 2)" />;
  if (part === 'drawing') return drawing;
  if (part === 'summary') return summary;
  if (part === 'details') return table;
  return <>{table}{drawing}<p>Violet edges carry every permitted row’s target into the prior μ. Amber edges carry only same-category targets into the category sum Σ. The held-out fold sends nothing into either.</p></>;
}

/** Tokens, their declared bucket and sign, and the signed sums that result. */
export function HashDrawing({ counts = [3, 1, 2], buckets = [0, 0, 1], signs = [1, -1, 1], title }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const tokens = ['apple', 'pear', 'banana'];
  const output = [0, 0];
  counts.forEach((count, i) => { output[buckets[i]] += signs[i] * count; });
  const top = title ? fs * 1.8 : fs * 0.6;
  const tokenY = i => top + fs * 1.2 + i * fs * 3.4;
  const bucketY = j => top + fs * 1.8 + j * fs * 5;
  const height = Math.max(tokenY(2), bucketY(1) + fs * 2.6) + fs * 1.6;
  const terms = j => counts.map((count, i) => buckets[i] === j && count ? `${signs[i] < 0 ? '−' : '+'}${count}` : null).filter(Boolean).join(' ').replace(/^\+/, '') || '0';
  return <div className="prep-operation" data-drawing=""><svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label={`Signed contributions: bucket 0 = ${output[0]}, bucket 1 = ${output[1]}`} style={{ fontSize: fs }}>
    <defs><Arrowhead id={`${marker}p`} color={ink.A} /><Arrowhead id={`${marker}n`} color={ink.B} /><Arrowhead id={`${marker}z`} color={ink.muted} /></defs>
    {title ? <text x="4" y={fs * 1.1} className="prep-point-label">{title}</text> : null}
    {tokens.map((token, i) => { const y = tokenY(i), by = bucketY(buckets[i]) + fs * 1.2, zero = counts[i] === 0, color = zero ? ink.muted : signs[i] > 0 ? ink.A : ink.B; return <g key={token}>
      <rect x="4" y={y - fs * 1.05} width="128" height={fs * 2.1} fill="none" stroke="#5a5a63" rx="3" />
      <text x="12" y={y + fs * 0.35}>{token} × {counts[i]}</text>
      <path d={`M134 ${y} L290 ${by}`} stroke={color} strokeWidth="2" strokeDasharray={zero ? '4 4' : signs[i] < 0 ? '7 4' : undefined} fill="none" markerEnd={`url(#${marker}${zero ? 'z' : signs[i] > 0 ? 'p' : 'n'})`} />
      <text x="146" y={by > y + 1 ? y + (by - y) * 0.077 - fs * 0.45 : by < y - 1 ? y + (by - y) * 0.077 + fs * 1.05 : y - fs * 0.45} style={{ fill: color }}>{zero ? '0' : `${signs[i] < 0 ? '−' : '+'}${counts[i]}`}</text>
    </g>; })}
    {[0, 1].map(j => <g key={j}><rect x="294" y={bucketY(j)} width="142" height={fs * 2.4} fill="none" stroke={ink.query} strokeWidth="2" rx="3" />
      <text x="365" y={bucketY(j) + fs * 1.55} textAnchor="middle">bucket {j} = {output[j]}</text>
      <text x="365" y={bucketY(j) + fs * 3.6} textAnchor="middle" className="prep-dim">{terms(j)}</text></g>)}
  </svg></div>;
}

export function HashView({ counts = [3, 1, 2], buckets = [0, 0, 1], signs = [1, -1, 1], title, part = 'all' }) {
  const output = [0, 0];
  counts.forEach((count, i) => { output[buckets[i]] += signs[i] * count; });
  const drawing = <HashDrawing counts={counts} buckets={buckets} signs={signs} title={title} />;
  const summary = <p className="prep-live" role="status">Output [{output.join(', ')}]: bucket 0 = {output[0]}, bucket 1 = {output[1]}.</p>;
  const details = <Table caption="Each token's declared bucket and sign; the count times the sign is its contribution" headers={['token', 'count', 'bucket', 'sign', 'contribution']} rows={['apple', 'pear', 'banana'].map((token, i) => [token, counts[i], buckets[i], signs[i] > 0 ? '+' : '−', counts[i] * signs[i]])} />;
  if (part === 'drawing') return drawing;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <>{drawing}{details}</>;
}

/** One conditional sweep: fit a from b, fill a; then fit b from the updated a. */
export function CycleTurnDrawing({ state = conditionalTrace() }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const second = state.trace[1];
  const rh = fs * 2, top = fs * 2.4, ax = 120, bx = 320, cw = 80;
  const cellY = i => top + i * rh;
  const height = top + rh * 5 + fs * 4.4;
  const valueAt = (i, j) => incomplete[i][j] === null ? second.current[i][j] : incomplete[i][j];
  return <div className="prep-operation" data-drawing=""><svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label="One sweep: model 1 predicts a from b using rows with observed a and fills row 3 a; model 2 predicts b from the updated a and fills row 2 b" style={{ fontSize: fs }}>
    <defs><Arrowhead id={`${marker}1`} color={ink.A} /><Arrowhead id={`${marker}2`} color={ink.B} /></defs>
    <text x={ax} y={top - fs * 0.6} textAnchor="middle" className="prep-dim">a</text>
    <text x={bx} y={top - fs * 0.6} textAnchor="middle" className="prep-dim">b</text>
    {incomplete.map((row, i) => <g key={i}><text x={ax - cw / 2 - 8} y={cellY(i) + rh / 2 + fs * 0.35} textAnchor="end" className="prep-dim">row {i}</text>
      {[0, 1].map(j => { const gap = row[j] === null, x = j ? bx : ax; return <g key={j}><rect x={x - cw / 2} y={cellY(i) + 2} width={cw} height={rh - 4} fill="none" stroke={gap ? ink.estimated : '#5a5a63'} strokeDasharray={gap ? '4 3' : undefined} /><text x={x} y={cellY(i) + rh / 2 + fs * 0.35} textAnchor="middle">{fmt(valueAt(i, j), 4)}</text></g>; })}</g>)}
    <rect x="182" y={cellY(0) + 4} width="76" height={rh * 2 - 8} fill="none" stroke={ink.A} strokeWidth="2" rx="4" />
    <text x="220" y={cellY(0) + rh * 0.75} textAnchor="middle">model 1</text>
    <text x="220" y={cellY(0) + rh * 1.5} textAnchor="middle">a ← b</text>
    <line x1={bx - cw / 2 - 2} x2="262" y1={cellY(1)} y2={cellY(1)} stroke={ink.A} strokeWidth="2" markerEnd={`url(#${marker}1)`} />
    <line x1="190" x2={ax + cw / 2 + 3} y1={cellY(2) - 2} y2={cellY(3) + rh / 2} stroke={ink.A} strokeWidth="2" markerEnd={`url(#${marker}1)`} />
    <rect x="182" y={cellY(3) + 4} width="76" height={rh * 2 - 8} fill="none" stroke={ink.B} strokeWidth="2" rx="4" />
    <text x="220" y={cellY(3) + rh * 0.75} textAnchor="middle">model 2</text>
    <text x="220" y={cellY(3) + rh * 1.5} textAnchor="middle">b ← a</text>
    <line x1={ax + cw / 2 + 2} x2="178" y1={cellY(4) + rh / 2} y2={cellY(4) + rh / 2} stroke={ink.B} strokeWidth="2" markerEnd={`url(#${marker}2)`} />
    <line x1="250" x2={bx - cw / 2 - 3} y1={cellY(3) + 2} y2={cellY(2) + rh / 2} stroke={ink.B} strokeWidth="2" markerEnd={`url(#${marker}2)`} />
    <text x="4" y={top + rh * 5 + fs * 1.3}>1. Model 1 fits on rows 0, 1, 2, 4; fills row 3 a.</text>
    <text x="4" y={top + rh * 5 + fs * 2.7}>2. Model 2 uses that new a; fills row 2 b.</text>
    <text x="4" y={top + rh * 5 + fs * 4.0} className="prep-dim">The next sweep refits both, in the same order.</text>
  </svg></div>;
}

export function ConditionalView({ input = incomplete, turn = 0, initialOverrides = {}, state = conditionalTrace(input, 1, initialOverrides), part = 'all' }) {
  const current = turn === 0 ? state.initial : state.trace[turn - 1].current;
  const mask = input.map(row => row.map(value => value === null));
  const model = turn ? state.trace[turn - 1] : null;
  const edited = Object.values(initialOverrides).some(value => value !== null && value !== undefined);
  const initialLabel = edited ? 'Starting values: your edited gaps replace the medians 2.5 and 6; observed cells stay fixed' : 'Starting values: gaps filled with the medians 2.5 (a) and 6 (b)';
  const gaps = model ? input.map((row, i) => row[model.target] === null ? i : -1).filter(i => i >= 0) : [];
  const predictorRange = model ? [Math.min(...current.map(row => row[model.other])) - 1, Math.max(...current.map(row => row[model.other])) + 1] : [];
  const fitAt = value => model.intercept + model.coefficient * value;
  const names = ['a', 'b'];
  const matrix = <Matrix columns={['a', 'b']} values={current} missing={mask} highlightRows={model?.observed || []} label={turn ? `After turn ${turn}: rows used to fit are outlined; gaps are hatched` : initialLabel} />;
  const plot = model ? <Plot label={`Turn ${turn}: regression of ${names[model.target]} on ${names[model.other]}, with residuals and the filled gaps`} xDomain={predictorRange} yDomain={[Math.min(...model.response, ...predictorRange.map(fitAt)) - 1, Math.max(...model.response, ...predictorRange.map(fitAt)) + 1]} xLabel={`current ${names[model.other]}`} yLabel={`${names[model.target]}: observed (blue) or filled (peach)`} paths={[{ values: predictorRange.map(value => [value, fitAt(value)]), color: ink.A }, ...model.design.map((value, i) => ({ values: [[value, model.response[i]], [value, fitAt(value)]], color: ink.B, width: 1.5 }))]} points={[...model.design.map((value, i) => ({ id: `row ${model.observed[i]} observed`, x: value, y: model.response[i], color: ink.A, shape: 'circle' })), ...gaps.map(row => ({ id: `row ${row} filled`, x: current[row][model.other], y: current[row][model.target], color: ink.estimated, shape: 'diamond' }))]} /> : null;
  const summary = <p className="prep-live" role="status">{model ? `Turn ${turn}: ${names[model.target]} = ${fmt(model.intercept)} + ${fmt(model.coefficient)} × ${names[model.other]}, fitted on rows ${model.observed.join(', ')}; ${gaps.map(row => `row ${row} ${names[model.target]} becomes ${fmt(current[row][model.target])}`).join('; ')}.` : `Starting values: medians ${fmt(state.medians[0])} (a) and ${fmt(state.medians[1])} (b), unless edited.`} {state.status}.</p>;
  const details = model ? <Table caption="Fill only the gaps in the target column with the fitted line" headers={['row', 'predictor', 'coefficient × predictor', '+ intercept', 'new value']} rows={gaps.map(row => [row, current[row][model.other], model.coefficient * current[row][model.other], model.intercept, current[row][model.target]])} /> : <Cells names={['median a', 'median b']} values={state.medians} />;
  if (part === 'drawing') return <div className="prep-columns">{matrix}{plot}</div>;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <><div className="prep-columns"><Matrix columns={['a', 'b']} values={input} label="Recorded values; the missing marker never changes" />{matrix}</div>{plot}{details}</>;
}

export function SavedConditionalView({ state, workedDefault = false }) {
  const queries = [[3, null], [null, 6], [null, null]];
  return <div data-saved-conditional="current-sequence">
    <Table caption={workedDefault ? 'Six saved models from the worked example, in the order a later row uses them' : 'Six saved models from the current training run, in order'} headers={['turn', 'target', 'predictor', 'coefficient', 'intercept']} rows={state.trace.map(row => [row.turn, ['a', 'b'][row.target], ['a', 'b'][row.other], row.coefficient, row.intercept])} />
    <Table caption="Three later rows after all six saved models; only their own gaps change" headers={['later row', 'a after turn 6', 'b after turn 6']} rows={queries.map(query => { const last = applyConditional(query, state).at(-1); return [`[${query.map(value => fmt(value)).join(', ')}]`, last[0], last[1]]; })} />
  </div>;
}

export function FullTargetFitView({ fixture = targetFixture, alpha = 2 }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const prior = fixture.targets.reduce((a, b) => a + b, 0) / fixture.targets.length;
  const aggregates = [...new Set(fixture.categories)].map(category => {
    const ids = fixture.categories.map((label, i) => label === category ? i : -1).filter(i => i >= 0);
    const total = ids.reduce((value, i) => value + fixture.targets[i], 0);
    return { category, ids, total, count: ids.length };
  });
  const apply = category => { const row = aggregates.find(item => item.category === category); return row ? (row.total + alpha * prior) / (row.count + alpha) : prior; };
  const groups = [0, 0, 1, 1, 2, 2], held = [0, 1];
  const foldDonors = fixture.folds.map((fold, i) => fold !== fixture.folds[0] ? i : -1).filter(i => i >= 0);
  const groupDonors = groups.map((group, i) => group !== groups[0] ? i : -1).filter(i => i >= 0);
  const groupPrior = groupDonors.reduce((total, i) => total + fixture.targets[i], 0) / groupDonors.length;
  const col = j => 78 + j * 142;
  const h = fs * 13.5;
  return <>
    <div className="prep-operation" data-drawing=""><svg ref={ref} viewBox={`0 0 440 ${h}`} role="img" aria-label="All six training targets reduce to the prior; each category's targets reduce to a saved sum and count" style={{ fontSize: fs }}>
      <defs><Arrowhead id={`${marker}a`} color={ink.A} /><Arrowhead id={`${marker}b`} color={ink.B} /></defs>
      {aggregates.map((row, j) => <g key={row.category}>
        <text x={col(j)} y={fs * 1.1} textAnchor="middle" className="prep-point-label">category {row.category}</text>
        {row.ids.map((i, k) => <g key={i}><circle cx={col(j) - 28 + k * 56} cy={fs * 3.1} r={fs * 1.05} fill="none" stroke={categoryColor(row.category)} strokeWidth="2" /><text x={col(j) - 28 + k * 56} y={fs * 3.45} textAnchor="middle">{fixture.targets[i]}</text><text x={col(j) - 28 + k * 56} y={fs * 5.2} textAnchor="middle" className="prep-dim">row {i}</text></g>)}
        <path d={`M${col(j)} ${fs * 5.8} V${fs * 7.1}`} stroke={ink.A} strokeWidth="2" markerEnd={`url(#${marker}a)`} />
        <text x={col(j)} y={fs * 8.3} textAnchor="middle">sum {row.total} · n {row.count}</text>
        <path d={`M${col(j)} ${fs * 8.8} L220 ${fs * 10.8}`} stroke={ink.B} strokeWidth="1.5" markerEnd={`url(#${marker}b)`} />
      </g>)}
      <text x="220" y={fs * 12.4} textAnchor="middle">all six: sum {fixture.targets.reduce((a, b) => a + b, 0)} ÷ {fixture.targets.length} = prior {fmt(prior)}</text>
    </svg></div>
    <Table caption="Saved full-training state; no later row or assessment target enters it" headers={['category', 'training rows', 'sum s', 'count n', 'prior μ', 'α', 'code (s + αμ) ÷ (n + α)']} rows={aggregates.map(row => [row.category, row.ids.join(', '), row.total, row.count, prior, alpha, apply(row.category)])} />
    <Table caption="Later rows bring a category only: no target, no refit" headers={['later row', 'category', 'saved values used', 'calculation', 'encoded feature']} rows={['A', 'unseen'].map((category, i) => { const row = aggregates.find(item => item.category === category); return [`new ${i}`, category, row ? `s = ${row.total}, n = ${row.count}, μ = ${prior}, α = ${alpha}` : `no category rows; μ = ${prior}`, row ? `(${row.total} + ${alpha} × ${prior}) ÷ (${row.count} + ${alpha})` : 'use the saved prior', apply(category)]; })} />
    <Table caption="Group IDs [0, 0, 1, 1, 2, 2] on the same six rows: an ordinary fold versus holding out a whole group" headers={['split', 'held-out rows', 'rows allowed to fit', 'group on both sides?', 'code for the held-out A rows']} rows={[
      ['ordinary fold 0', '0, 2, 4', foldDonors.join(', '), 'yes: group 0 has row 0 held out and row 1 fitting', 'refused under the group rule'],
      ['hold out group 0', held.join(', '), groupDonors.join(', '), 'no', `no A rows left; prior ${fmt(groupPrior)}`]
    ]} />
  </>;
}

export function SensitivityView() {
  return <><Plot label="Pooled mean against the assumed shift δ of the missing cells, with the random completions held fixed" xDomain={[-2, 2]} yDomain={[7.5, 10]} xLabel="assumed shift δ of the missing cells" yLabel="pooled mean" paths={[{ values: [[-2, sensitivity(-2)], [0, sensitivity(0)], [2, sensitivity(2)]] }]} points={[-2, 0, 2].map(x => ({ id: `δ = ${x}`, x, y: sensitivity(x), shape: 'diamond' }))} /></>;
}

export function PoolView({ estimates = [9, 10, 11], variances = [4, 4, 4], part = 'all' }) {
  const state = pool(estimates, variances);
  const intervals = estimates.map((value, i) => [value - Math.sqrt(variances[i]), value + Math.sqrt(variances[i])]);
  const drawing = <Plot label="Each estimate with a segment one within-analysis standard error to each side" xDomain={[Math.min(...intervals.flat()) - 1, Math.max(...intervals.flat()) + 1]} yDomain={[0, estimates.length + 1]} xLabel="estimate units; segment Q ± √U" yLabel="analysis 1, 2, 3" paths={intervals.map((values, i) => ({ values: [[values[0], i + 1], [values[1], i + 1]], color: ink.A, width: 3 }))} points={estimates.map((value, i) => ({ id: `analysis ${i + 1}`, x: value, y: i + 1, shape: 'diamond' }))} />;
  const bars = <Bars label="Variance components, in squared estimate units" rows={[{ name: 'within Ū', value: state.within }, { name: 'between B', value: state.between, color: ink.B }, { name: 'finite-m B/m', value: state.simulation, color: ink.query }]} />;
  const summary = <p className="prep-live" role="status">Pooled estimate {fmt(state.estimate)}; T = {fmt(state.within)} + {fmt(state.between)} + {fmt(state.simulation)} = {fmt(state.total)}; SE = √T = {fmt(state.standardError)}.</p>;
  const details = <Table headers={['analysis', 'Q (estimate units)', 'U (squared units)']} rows={estimates.map((value, i) => [i + 1, value, variances[i]])} />;
  if (part === 'drawing') return <>{drawing}{bars}</>;
  if (part === 'summary') return summary;
  if (part === 'details') return details;
  return <>{drawing}{bars}<Cells names={['pooled estimate', 'total variance T', 'SE = √T']} values={[state.estimate, state.total, state.standardError]} /></>;
}

export function DeeperFigure({ id }) {
  let body, caption;
  switch (id) {
    case 'D24':
      caption = 'Equal ratios 1 : 10 : 100 become equal steps of ln 10 after the logarithm. Zero and negative values have no logarithm.';
      body = <><NumberLine values={[1, 10, 100]} min={0} max={105} label="Positive values 1, 10, 100" /><NumberLine values={[0, Math.log(10), Math.log(100)]} min={-.2} max={5} label="Their logarithms 0, ln 10, ln 100: equal steps" /><Plot label="Natural logarithm for positive inputs" xDomain={[0, 105]} yDomain={[-2.5, 5]} xLabel="x > 0" yLabel="ln x" paths={[{ values: sample(.1, 100).map(x => [x, Math.log(x)]) }]} points={[1, 10, 100].map(x => ({ id: `ln ${x}`, x, y: Math.log(x), shape: 'diamond' }))} /></>;
      break;
    case 'D25':
      caption = 'Yeo–Johnson at λ = 2: the negative branch is −log(1 − x). Box–Cox is defined for positive inputs only.';
      body = <><PowerView lambda={2} /><Table headers={['case', 'result']} rows={[['Yeo–Johnson, x = −3, λ = 0', -7.5], ['Yeo–Johnson, x = −3, λ = 1', -3], ['Yeo–Johnson, x = −3, λ = 2', `−ln 4 ≈ ${fmt(-Math.log(4))}`], ['Box–Cox, x ≤ 0', 'refused'], ['Box–Cox, x = 3, λ = 1', 2]]} /></>;
      break;
    case 'D26': {
      caption = 'The profile objective for Box–Cox on five training values, with the fitted λ marked. The search covered −3 to 3 only.';
      const values = [1, 2, 4, 10, 30], lambda = -.146859;
      const curve = sample(-3, 3).map(x => [x, profile(values, x, 'BC').total]), selected = profile(values, lambda, 'BC');
      body = <><Cells label="Training values" names={values.map((_v, i) => `x${String.fromCharCode(0x2080 + i)}`)} values={values} /><Plot label="Box–Cox profile objective for λ from −3 to 3" xDomain={[-3, 3]} yDomain={[Math.min(...curve.map(row => row[1])) - 1, Math.max(...curve.map(row => row[1])) + 1]} xLabel="candidate λ" yLabel="profile objective (higher is better)" paths={[{ values: curve }]} points={[{ id: 'fitted λ', x: lambda, y: selected.total, shape: 'diamond' }]} /><Table headers={['fitted λ (rounded)', 'variance', '−(n/2) log variance', 'Jacobian term', 'objective']} rows={[[lambda, selected.variance, selected.varianceTerm, selected.jacobian, selected.total]]} /></>;
      break;
    }
    case 'D27':
      caption = 'Saved landmarks map a later 3 to .625; values beyond 100 all stop at 1, so their size is lost.';
      body = <QuantileView output="normal" />;
      break;
    case 'D28':
      caption = 'Uniform edges make four intervals; quantile edges merge at the tie, leaving three. A one-dimensional k-means places its edge midway between fitted centres.';
      body = <><NumberLine values={[1, 2, 2, 4, 100]} min={0} max={105} marks={[1, 25.75, 50.5, 75.25, 100].map((value, i) => ({ id: `edge ${i}`, value }))} label="Uniform edges: four equal-width intervals" /><NumberLine values={[1, 2, 2, 4, 100]} min={0} max={105} marks={[1, 2, 4, 100].map((value, i) => ({ id: `edge ${i}`, value }))} label="Quantile edges after merging the tie: three intervals" /><Table headers={['policy', 'edges', 'bin of x = 2', 'one-hot']} rows={[['quantile', '1, 2, 4, 100', 1, '[0, 1, 0]'], ['uniform', '1, 25.75, 50.5, 75.25, 100', 0, '[1, 0, 0, 0]']]} /><NumberLine values={[0, 1, 2, 8, 9, 10]} min={-.5} max={10.5} marks={[{ id: 'centre 0', value: 1 }, { id: 'edge', value: 5 }, { id: 'centre 1', value: 9 }]} label="k-means bins: starting centres 0 and 10 move to 1 and 9; the edge is their midpoint 5" /></>;
      break;
    case 'D29': {
      caption = 'Each degree-two column is a product of powers of a and b. The product ab makes one input’s effect depend on the other.';
      const xs = [0, 1, 2, 3, 4];
      body = <><Matrix columns={['1', 'a', 'b', 'a²', 'ab', 'b²']} rowLabels={['power of a', 'power of b', 'value at a = 2, b = 3']} values={[[0, 1, 0, 2, 1, 0], [0, 0, 1, 0, 1, 2], [1, 2, 3, 4, 6, 9]]} label="Exponent pairs and the feature row" /><Plot label="Curves where the product ab is 2, 4, 6, 8 and 12" xDomain={[0, 4.5]} yDomain={[0, 4.5]} xLabel="a" yLabel="b" paths={[2, 4, 6, 8, 12].map((value, i) => ({ values: sample(.1, 4.5).map(a => [a, value / a]).filter(row => row[1] <= 4.6), color: i % 2 ? ink.B : ink.A }))} points={[{ id: 'a = 2, b = 3: ab = 6', x: 2, y: 3, shape: 'diamond' }]} /><Table headers={['a \\ b', ...xs]} rows={xs.map(a => [a, ...xs.map(b => a * b)])} caption="Values of ab on a small grid" /></>;
      break;
    }
    case 'D30': {
      caption = 'Local basis functions overlap; at any x only neighbouring ones are nonzero, and their weights add to 1 inside the fitted interval.';
      const colors = [ink.query, ink.A, ink.B, ink.rose];
      body = <><Plot label="Degree-one response 2B₀ + 4B₁ + B₂" xDomain={[-.1, 2.1]} yDomain={[0, 4.5]} xLabel="input x" yLabel="weighted response" paths={[{ values: sample(0, 2).map(x => [x, splineRow(x, 1).row.reduce((total, value, j) => total + value * [2, 4, 1][j], 0)]) }]} points={[{ id: 'x = .5 → 3', x: .5, y: 3, shape: 'diamond' }]} />{[1, 2].map(degree => {
        const selected = splineRow(.5, degree), width = selected.row.length;
        return <div key={degree}><NumberLine values={selected.knots} min={selected.knots[0] - .2} max={selected.knots.at(-1) + .2} label={`Degree ${degree}: full knot vector ${selected.knots.join(', ')}`} /><Plot label={`All ${width} degree-${degree} basis curves on the fitted interval 0 to 2`} xDomain={[-.1, 2.1]} yDomain={[-.05, 1.1]} xLabel="x (marks at x = .5)" yLabel="basis value" paths={Array.from({ length: width }, (_, j) => ({ values: sample(0, 2).map(x => [x, splineRow(x, degree).row[j]]), color: colors[j] }))} points={selected.row.map((value, j) => ({ x: .5, y: value, color: colors[j], radius: 4, shape: 'circle' }))} keyList={false} /><Cells names={selected.row.map((_v, j) => `B${String.fromCharCode(0x2080 + j)}(.5)`)} values={selected.row} /></div>;
      })}<Table headers={['degree-one case', 'basis row', 'coefficients', 'response']} rows={[['x = .5, inside', '[.5, .5, 0]', '[2, 4, 1]', 3], ['x = 2, right end', '[0, 0, 1]', '[2, 4, 1]', 1], ['x = 2.5, constant beyond', '[0, 0, 1]', '[2, 4, 1]', 1], ['x = 2.5, linear beyond', '[0, −.5, 1.5]', '[2, 4, 1]', -.5], ['x = 2.5, error policy', 'refused', '—', 'outside the fitted interval']]} /></>;
      break;
    }
    case 'D31':
      caption = '350° and 10° are close on the circle. Sine and cosine together locate each angle.';
      body = <CycleView />;
      break;
    case 'D32':
      caption = 'A single positive target is pulled further toward the prior than 100 positive targets. Smoothing does not keep a row’s own target out.';
      body = <div className="prep-columns"><SmoothingView /><SmoothingView count={100} /></div>;
      break;
    case 'D33':
      caption = 'Every other-fold target enters the prior; only same-category targets also enter the category sum.';
      body = <CrossFitView />;
      break;
    case 'D34':
      caption = 'Out-of-fold codes for training, a full-training map for later rows, and a past-only route over time: three different sets of allowed rows.';
      body = <><Matrix columns={['category', 'out-of-fold, α = 2', 'out-of-fold, α = 0', 'full fit, α = 2', 'full fit, α = 0']} values={targetFixture.categories.map((label, i) => [label, crossFit()[i].value, crossFit(targetFixture, 0)[i].value, [.75, .75, .25, .25, .5, .5][i], [1, 1, 0, 0, .5, .5][i]])} label="The same six rows under the training and later-row contracts" /><FullTargetFitView /><Table caption="Past-only codes: each row may use only rows that came before it" headers={['row (time order)', 'has a code?', 'rows used', 'code / target']} rows={[[0, 'no', 'none', 'warm-up, dropped'], [1, 'no', 'none', 'warm-up, dropped'], [2, 'yes', '0, 1', '1 / 0'], [3, 'yes', '0, 1', '1 / 0'], [4, 'yes', '0, 1, 2, 3', '.5 / 1'], [5, 'yes', '0, 1, 2, 3', '.5 / 0']]} /></>;
      break;
    case 'D35':
      caption = 'Each token adds its count, with its sign, into its declared bucket. Opposite signs can cancel.';
      body = <HashView />;
      break;
    case 'D36':
      caption = 'Two different bags land on exactly the same output [2, 2]. The bucket sums cannot tell them apart.';
      body = <div className="prep-columns"><HashDrawing title="Bag 1: apple 3, pear 1, banana 2" /><HashDrawing title="Bag 2: apple 2, banana 2" counts={[2, 0, 2]} /></div>;
      break;
    case 'D37':
      caption = 'Only the two missing cells receive starting values; observed cells such as row 2’s a = 3 never change. One sweep fits a from b, then b from the updated a.';
      body = <><ConditionalView /><CycleTurnDrawing /></>;
      break;
    case 'D38':
      caption = 'The first regression fills the missing a; the second regression already uses that new a as a predictor.';
      body = <><ConditionalView turn={1} /><ConditionalView turn={2} /></>;
      break;
    case 'D39':
      caption = 'Six fitted models are saved in order; later rows pass through them without refitting.';
      body = <SavedConditionalView state={conditionalTrace()} workedDefault />;
      break;
    case 'D40':
      caption = 'Each completed table gets its own analysis, estimate Q and variance U. Averaging the tables first would be a different operation.';
      body = <><div className="prep-columns">{completionTables.map((values, i) => <div key={i}><Matrix columns={['value']} values={values.map(value => [value])} missing={[[false], [false], [true], [false], [true]]} label={`Completed table ${i + 1} (rounded)`} /><Cells names={['Q (mean)', 'U (variance of the mean)']} values={[completionQ[i], completionU[i]]} /></div>)}</div><Table headers={['squaring example', 'input', 'analysis result']} rows={[['completion 1', 0, 0], ['completion 2', 2, 4], ['analyse, then average', '—', 2], ['average, then square', 1, 1]]} /></>;
      break;
    case 'D41':
      caption = 'Three analyses’ estimates with their standard-error segments, and the three variance components in squared units.';
      body = <PoolView />;
      break;
    case 'D41b':
      caption = 'With the random completions fixed, shifting only the missing cells by δ moves the pooled mean along a straight line. This shows sensitivity to an assumption; it is not a confidence band.';
      body = <><SensitivityView /><Table headers={['assumed δ', 'pooled mean']} rows={[-2, 0, 2].map(delta => [delta, sensitivity(delta)])} /></>;
      break;
    default:
      throw Error(`Unknown deeper drawing ${id}`);
  }
  return <Figure id={id} caption={caption}>{body}</Figure>;
}
