import { Fragment, useEffect, useRef, useState } from 'react';
import { kfacFactorState } from '../../data/second-order-methods-models.js';
import { add, enumerateLayer, eye, kron, multiply, outer, scale, solve2, transpose } from '../../data/second-order-reading-models.js';
import { Arrow, DataTable, ExactValues, HeatThumb, Key, Line, Mark, Masses, Matrix as SignedMatrix, Mechanism, NumericControl, Plane, Readout, SelectControl, fmt, ink, vec } from './SecondOrderReadingPrimitives.jsx';

const weightNames = ['w₁₁', 'w₂₁', 'w₁₂', 'w₂₂'];
const pairNames = ['(z₁,a₁)', '(z₂,a₁)', '(z₁,a₂)', '(z₂,a₂)'];
const zNames = ['z₁', 'z₂'], aNames = ['a₁', 'a₂'];
const outputColours = [ink.violet, ink.rose], inputColours = [ink.cyan, ink.amber];
const fixed = () => kfacFactorState(1, .1);
// In this section cyan, amber, lavender and rose name inputs and outputs, so cell values use neutral shading.
const Matrix = props => <SignedMatrix neutral {...props} />;
const outcomeText = outcome => outcome.join('');
const matrixText = values => values.map(row => `[${row.map(fmt).join(', ')}]`).join(' ');
const largest = (...matrices) => Math.max(...matrices.flatMap(m => m.flat().map(Math.abs)));

function LayerPicture({ state }) {
  const input = state.cases[0].input;
  const products = state.weights.map(row => row.map((v, j) => v * input[j]));
  return <><Plane schematic label="Complete two-input, two-output layer" domain={[-.6, 1.6]} yDomain={[-.4, 1.4]} xLabel="node arrangement, not numeric coordinates" yLabel="inputs above; output sums below">{map => <>
    {[0, 1].flatMap(j => [0, 1].map(k => <g key={`${j}-${k}`}><Line points={[[k, 1], [j, 0]]} map={map} colour={outputColours[j]} dash={k ? '6 4' : undefined} /><text x={map.x(j === k ? j + (j ? .15 : -.15) : .72)} y={map.y(j === k ? .5 : (k ? .72 : .28))} fill={outputColours[j]} textAnchor="middle" fontSize={map.font} stroke="#121212" strokeWidth="4" paintOrder="stroke">{fmt(state.weights[j][k])}</text></g>))}
    {[0, 1].map(k => <g key={`a${k}`}><Mark point={[k, 1]} map={map} colour={inputColours[k]} shape={k ? 'square' : 'circle'} size={8} /><text x={map.x(k)} y={map.y(1.2)} textAnchor="middle" fill={inputColours[k]} fontSize={map.font}>{aNames[k]}</text></g>)}
    {[0, 1].map(j => <g key={`z${j}`}><Mark point={[j, 0]} map={map} colour={outputColours[j]} shape={j ? 'triangle' : 'diamond'} size={8} /><text x={map.x(j)} y={map.y(-.25)} textAnchor="middle" fill={outputColours[j]} fontSize={map.font}>{zNames[j]}</text></g>)}
  </>}</Plane><Key items={[["a₁=1, bias; solid outgoing edges", ink.cyan, '●'], ['a₂=−1; dashed outgoing edges', ink.amber, '■'], ['output z₁', ink.violet, '◆'], ['output z₂', ink.rose, '▲']]} /><DataTable label="Each edge contributes its actual product" columns={['Output', 'a₁ edge', 'a₂ edge', 'Logit sum']} rows={products.map((row, j) => [zNames[j], `${fmt(state.weights[j][0])} × 1 = ${fmt(row[0])}`, `${fmt(state.weights[j][1])} × (−1) = ${fmt(row[1])}`, fmt(row[0] + row[1])])} /><div className="so-columns">{state.cases[0].probabilities.map((p, j) => <Masses key={j} neutral label={`Output ${zNames[j]}: independent conditional Bernoulli`} p={p} />)}</div><p>The outcome bars use pale and hatched fills, not cyan and amber: in this section cyan and amber name the inputs a₁ and a₂, so an outcome needs its own neutral marks.</p></>;
}
export function S38() {
  return <Mechanism id="S38" label="All four weight edges define two independent Bernoulli output models"><LayerPicture state={fixed()} /></Mechanism>;
}
export function S39() {
  const state = fixed(), one = state.cases[0], u = one.probabilities.map((p, j) => (j ? 0 : 1) - p), score = outer(u, one.input);
  return <Mechanism id="S39" label="The output score multiplies each connected input"><LayerPicture state={state} /><p>Inspect the model outcome y=(1,0). Its output score u=y−p is {vec(u)}.</p><div className="so-columns"><Matrix label="Weight score uaᵀ" values={score} rows={['z₁ score', 'z₂ score']} columns={['a₁=1', 'a₂=−1']} rowColours={outputColours} columnColours={inputColours} /><Matrix label="Negative log-likelihood gradient = −uaᵀ" values={scale(score, -1)} rows={['z₁ gradient', 'z₂ gradient']} columns={aNames} rowColours={outputColours} columnColours={inputColours} /></div><figcaption>The sign changes because negative log likelihood negates log probability.</figcaption></Mechanism>;
}
export function S40() {
  const state = fixed(), one = state.cases[0], u = one.probabilities.map((p, j) => (j ? 0 : 1) - p), score = outer(u, one.input), flat = transpose(score).flat();
  return <Mechanism id="S40" label="Column-major weight addresses determine the Kronecker order"><Matrix label="W: take the first column top to bottom, then the second" values={state.weights} rows={zNames} columns={aNames} rowColours={outputColours} columnColours={inputColours} /><Plane schematic label="Traverse each column downward, then wrap to the next column" domain={[-.6,3.2]} yDomain={[-1.05,1.8]} xLabel="a₁ column left, a₂ column right" yLabel="z₁ row above z₂ row">{map=><><Arrow start={[0,.85]} end={[0,.15]} map={map} colour={ink.neutral} endpoint={false}/><path d={`M${map.x(0)},${map.y(-.08)}C${map.x(.5)},${map.y(-.65)} ${map.x(2.9)},${map.y(-.65)} ${map.x(2.9)},${map.y(.6)}Q${map.x(2.9)},${map.y(1.65)} ${map.x(2.3)},${map.y(1.2)}`} fill="none" stroke={ink.neutral} strokeWidth="2"/><Arrow start={[2.3,1.2]} end={[2.08,1.02]} map={map} colour={ink.neutral} endpoint={false}/><Arrow start={[2,.85]} end={[2,.15]} map={map} colour={ink.neutral} endpoint={false}/>{[[0,1],[0,0],[2,1],[2,0]].map(([x,y],i)=><g key={i}><Mark point={[x,y]} map={map} colour={inputColours[Math.floor(i/2)]} shape={i%2 ? "triangle" : "diamond"} size={8}/><text x={map.x(x)} y={map.y(y===1 ? 1.4 : -.8)} textAnchor="middle" fill={inputColours[Math.floor(i/2)]} stroke="#111111" strokeWidth="4" paintOrder="stroke" fontSize={map.font}>{weightNames[i]} · {i}</text></g>)}</>}</Plane><ol className="so-address-list">{weightNames.map((name,i)=><li key={name}>{name} = {pairNames[i]} → vector index {i}</li>)}</ol><Matrix label="vec(uaᵀ) = a ⊗ u" values={flat.map(v => [v])} rows={pairNames} columns={['score']} /><Matrix label="Weight-score outer product" values={outer(flat)} rows={pairNames} columns={pairNames} selected={[0, 2]} /><p>The outlined entry uses the w₁₁ score times the w₁₂ score. The paired address is carried on both matrix axes.</p></Mechanism>;
}

function OutcomeTree({ probabilities, traced }) {
  const [p, q] = probabilities;
  const masses = [(1 - p) * (1 - q), (1 - p) * q, p * (1 - q), p * q];
  const zero = ink.muted, one = ink.neutral;
  return <div><svg viewBox="0 0 320 190" className="so-tree" role="img" aria-label="Two binary levels enumerate outcomes 00,01,10,11, with conditional branch masses"><circle cx="160" cy="12" r="7" fill="none" stroke={ink.neutral} strokeWidth="2" /><path d="M160,20L80,80" stroke={zero} strokeWidth={18 * (1 - p)} /><path d="M160,20L240,80" stroke={one} strokeWidth={18 * p} /><circle cx="80" cy="83" r="6" fill="#121212" stroke={zero} strokeWidth="2.5" /><rect x="234" y="77" width="12" height="12" fill={one} />{[35, 115, 205, 285].map((x, i) => <g key={i}><path d={`M${i < 2 ? 80 : 240},90L${x},165`} stroke={i % 2 ? one : zero} strokeWidth={18 * masses[i]} />{i % 2 ? <rect x={x - 6} y="165" width="12" height="12" fill={one} /> : <circle cx={x} cy="171" r="6" fill="#121212" stroke={zero} strokeWidth="2.5" />}{traced === i && <circle cx={x} cy="171" r="13" fill="none" stroke={ink.neutral} strokeWidth="2" />}</g>)}</svg><div className="so-leaf-labels">{['00', '01', '10', '11'].map(outcome => <span key={outcome}>{outcome}</span>)}</div><dl className="so-leaf-masses" aria-label="Joint probability at each labelled leaf">{['00', '01', '10', '11'].map((outcome, i) => <div key={outcome}><dt>Outcome {outcome}</dt><dd>{fmt(masses[i])}</dd></div>)}</dl><p>First level is y₁; second is y₂. Hollow circle = 0, filled square = 1, in neutral tones because cyan and amber name the inputs here. Edge width encodes the joint mass reaching its child; a ring marks a traced outcome.</p></div>;
}

function ThumbSum({ items, result, scale: magnitude, operator = '+' }) {
  return <div className="so-thumb-row">{items.map((item, i) => <Fragment key={item.label}><HeatThumb {...item} scale={magnitude} />{i < items.length - 1 && <span className="so-thumb-op" aria-hidden="true">{operator}</span>}</Fragment>)}<span className="so-thumb-op" aria-hidden="true">=</span><HeatThumb {...result} scale={magnitude} /></div>;
}
const thumbKey = (magnitude, where = 'in this row') => <p className="so-scale">Thumbnails {where} share one scale: shading grows with size up to {fmt(magnitude)}, a dashed inner square marks a negative entry, and zero cells are empty. Grey lines split each 4 × 4 thumbnail into its four input blocks.</p>;

export function S41() {
  const state = fixed();
  const leaves = state.cases.map(c => enumerateLayer(c.input, c.probabilities));
  const weighted = leaves.map(group => group.map(leaf => scale(leaf.outer, leaf.mass)));
  const blocks = state.cases.map(c => kron(c.inputOuter, c.scoreCovariance));
  const rowScale = weighted.map((group, i) => largest(...group, blocks[i]));
  const averageScale = largest(state.exactFisher, ...blocks.map(b => scale(b, .5)));
  const traced = leaves[0][2];
  return <Mechanism id="S41" label="Enumerate model outcomes at each input, trace one branch, then sum the weighted branches">
    {state.cases.map((one, i) => <div key={i}>
      <p className="so-object-label">Input {i + 1}: a={vec(one.input)}; p={vec(one.probabilities)}</p>
      <OutcomeTree probabilities={one.probabilities} traced={i === 0 ? 2 : undefined} />
      {i === 0 && <>
        <p>Trace outcome 10 completely. Its scores are u = y − p = {vec(traced.u)}, and its mass is {fmt(traced.mass)}.</p>
        <div className="so-columns"><Matrix label="Weight score vector a ⊗ u" values={traced.flat.map(v => [v])} rows={pairNames} columns={['score']} /><Matrix label="Its 4 × 4 outer product" values={traced.outer} rows={pairNames} columns={pairNames} /></div>
        <p className="so-operation">× mass {fmt(traced.mass)} → the outlined thumbnail below</p>
      </>}
      <ThumbSum scale={rowScale[i]} items={leaves[i].map((leaf, k) => ({ label: `${outcomeText(leaf.outcome)}: mass ${fmt(leaf.mass)} × outer`, values: weighted[i][k], outlined: i === 0 && k === 2 }))} result={{ label: `(aaᵀ) ⊗ S(a) for input ${i + 1}`, values: blocks[i] }} />
      {thumbKey(rowScale[i])}
    </div>)}
    <p className="so-operation">Only now average the two input blocks, with weights .5 and .5</p>
    <ThumbSum scale={averageScale} items={blocks.map((values, i) => ({ label: `.5 × input ${i + 1} block`, values: scale(values, .5) }))} result={{ label: 'exact Fisher F', values: state.exactFisher }} />
    {thumbKey(averageScale)}
    <Matrix label="Exact Fisher after both expectations" values={state.exactFisher} rows={pairNames} columns={pairNames} />
    <ExactValues summary="Exact values of every weighted branch">
      <DataTable label="Each branch: outcome, mass, weight score vector and mass × outer product (rows in paired order)" columns={['Input', 'Outcome', 'Mass', 'a ⊗ u', 'Mass × outer product']} rows={leaves.flatMap((group, i) => group.map((leaf, k) => [i + 1, outcomeText(leaf.outcome), fmt(leaf.mass), vec(leaf.flat), matrixText(weighted[i][k])]))} />
      <DataTable label="Each input's summed block (aaᵀ) ⊗ S(a)" columns={['Input', 'S(a)', '(aaᵀ) ⊗ S(a)']} rows={state.cases.map((c, i) => [i + 1, matrixText(c.scoreCovariance), matrixText(blocks[i])])} />
    </ExactValues>
  </Mechanism>;
}

const three = v => v === 0 ? '0' : Number.isInteger(v) ? String(v).replace('-', '−') : `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(3).replace(/^0/, '')}`;
function KroneckerAnatomy({ a, S }) {
  const host = useRef(null), probe = useRef(null);
  const [box, setBox] = useState({ width: 640, font: 16 });
  useEffect(() => {
    const update = () => setBox({ width: Math.max(240, host.current?.clientWidth || 640), font: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 });
    update();
    const observer = new ResizeObserver(update); observer.observe(host.current); observer.observe(probe.current);
    return () => observer.disconnect();
  }, []);
  const aa = outer(a), block = (bi, bj) => scale(S, aa[bi][bj]);
  const magnitude = largest(kron(aa, S));
  const fill = v => v === 0 ? 'transparent' : `rgb(222 219 212 / ${.08 + .3 * Math.min(1, Math.abs(v) / magnitude)})`;
  const neg = (x, y, w, h, v) => v < 0 ? <rect x={u(x + .25)} y={u(y + .25)} width={u(w - .5)} height={u(h - .5)} fill="none" stroke={ink.neutral} strokeWidth="1.2" strokeDasharray="4 3" /> : null;
  const aW = 11.4, aH = 9.2, bW = 17.8, bH = 14.8, cW = 17.6, cH = 12.2;
  const wideNeed = aW + 3 + bW;
  const wide = box.width >= wideNeed * box.font;
  const A = wide ? { x: 0, y: 0 } : { x: 1.6 + (bW - aW) / 2, y: 0 };
  const B = wide ? { x: aW + 3, y: 2 } : { x: 1.6, y: aH + 2.4 };
  const C = { x: B.x - 1.4, y: B.y + bH + 2 };
  const needW = wide ? Math.max(B.x + bW, C.x + cW) : Math.max(B.x + bW, C.x + cW) + .2;
  const needH = C.y + cH + .4;
  const f = Math.min(box.font, box.width / needW);
  const u = v => v * f;
  const t = (x, y, children, { size = wide ? .85 : 1, anchor = 'middle', fill: colour = ink.neutral, weight } = {}) => <text x={u(x)} y={u(y)} fontSize={u(size)} textAnchor={anchor} fill={colour} fontWeight={weight}>{children}</text>;
  const pair = (i, j) => <><tspan fill={inputColours[i]}>{aNames[i]}</tspan><tspan fill={inputColours[j]}>{aNames[j]}</tspan></>;
  const cellA = (i, j) => ({ x: A.x + 2.2 + 4.6 * j, y: A.y + 3.2 + 3 * i });
  const blockXY = (bi, bj) => ({ x: B.x + 1.8 + 8.8 * bj, y: B.y + 3 + 6.4 * bi });
  const cellB = (bi, bj, si, sj) => { const p = blockXY(bi, bj); return { x: p.x + 3.6 * sj, y: p.y + 1.4 + 2 * si }; };
  const cellC = (r, c) => ({ x: C.x + 3.2 + 3.6 * c, y: C.y + 4.2 + 2 * r });
  const selectedB = cellB(1, 0, 1, 1), selectedC = cellC(3, 1), sourceA = cellA(1, 0);
  const labelY = blockXY(1, 0).y + .7;
  const leaderA = wide
    ? [[sourceA.x + 2.3, sourceA.y + 3], [sourceA.x + 2.3, labelY], [B.x + 1.5, labelY]]
    : [[sourceA.x + 2.3, sourceA.y + 3], [sourceA.x + 2.3, aH + 1.2], [B.x - .5, aH + 1.2], [B.x - .5, labelY], [B.x + 1.5, labelY]];
  const leaderC = [[selectedB.x + 1.8, selectedB.y + 2], [selectedB.x + 1.8, C.y + 2.85]];
  const path = points => points.map(([x, y], i) => `${i ? 'L' : 'M'}${u(x)},${u(y)}`).join('');
  const value = (bi, bj, si, sj) => aa[bi][bj] * S[si][sj];
  return <div ref={host} className="so-kron"><span ref={probe} className="so-rem-probe" aria-hidden="true" />
    <svg width={u(needW)} height={u(needH)} viewBox={`0 0 ${u(needW)} ${u(needH)}`} role="img" aria-label={`Kronecker block anatomy. The 2 by 2 grid aa transpose has entries ${aa.flat().map(three).join(', ')}. Each entry becomes a 2 by 2 block equal to that entry times S(a) = diag(${three(S[0][0])}, ${three(S[1][1])}). The block in row a₂, column a₁ is −1 times S(a); its lower-right entry ${three(value(1, 0, 1, 1))} is the flat matrix entry in row (z₂,a₂), column (z₂,a₁).`}>
      <defs><marker id="so-kron-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0,0L7,3.5L0,7Z" fill={ink.neutral} /></marker></defs>
      {t(A.x, A.y + 1.1, 'aaᵀ', { anchor: 'start', size: .95, weight: 650 })}
      {[0, 1].map(j => <g key={`ah${j}`}>{t(A.x + 2.2 + 4.6 * j + 2.3, A.y + 2.75, aNames[j], { size: .9, fill: inputColours[j] })}{t(A.x + 1.1, A.y + 3.2 + 3 * j + 1.8, aNames[j], { size: .9, fill: inputColours[j] })}</g>)}
      {[0, 1].flatMap(i => [0, 1].map(j => { const c = cellA(i, j); return <g key={`a${i}${j}`}><rect x={u(c.x)} y={u(c.y)} width={u(4.6)} height={u(3)} fill={fill(aa[i][j] * magnitude)} stroke={i === 1 && j === 0 ? ink.neutral : '#77716a'} strokeWidth={i === 1 && j === 0 ? 2.5 : 1} />{!(i === 1 && j === 0) && neg(c.x, c.y, 4.6, 3, aa[i][j])}{t(c.x + 2.3, c.y + 1.25, pair(i, j))}{t(c.x + 2.3, c.y + 2.45, `= ${three(aa[i][j])}`)}</g>; }))}
      {t(B.x, B.y + 1.1, 'blocks aᵢaⱼ · S(a)', { anchor: 'start', size: .95, weight: 650 })}
      {[0, 1].flatMap(bj => [0, 1].map(sj => <g key={`bc${bj}${sj}`}>{t(B.x + 1.8 + 8.8 * bj + 3.6 * sj + 1.8, B.y + 2.6, zNames[sj], { fill: outputColours[sj] })}</g>))}
      {[0, 1].flatMap(bi => [0, 1].map(si => <g key={`br${bi}${si}`}>{t(B.x + .9, blockXY(bi, 0).y + 1.4 + 2 * si + 1.35, zNames[si], { fill: outputColours[si] })}</g>))}
      {[0, 1].flatMap(bi => [0, 1].map(bj => { const p = blockXY(bi, bj); const chosen = bi === 1 && bj === 0; return <g key={`b${bi}${bj}`}>{t(p.x + .3, p.y + 1.05, <>{pair(bi, bj)}<tspan> · S</tspan></>, { anchor: 'start' })}{[0, 1].flatMap(si => [0, 1].map(sj => { const c = cellB(bi, bj, si, sj), v = value(bi, bj, si, sj); return <g key={`${si}${sj}`}><rect x={u(c.x)} y={u(c.y)} width={u(3.6)} height={u(2)} fill={fill(v)} stroke="#55514a" />{!(bi === 1 && bj === 0 && si === 1 && sj === 1) && neg(c.x, c.y, 3.6, 2, v)}{t(c.x + 1.8, c.y + 1.35, three(v))}</g>; }))}<rect x={u(p.x)} y={u(p.y + 1.4)} width={u(7.2)} height={u(4)} fill="none" stroke={chosen ? ink.neutral : '#94928d'} strokeWidth={chosen ? 2.5 : 1.5} /></g>; }))}
      <rect x={u(selectedB.x + .2)} y={u(selectedB.y + .2)} width={u(3.2)} height={u(1.6)} fill="none" stroke={ink.neutral} strokeWidth="2.5" />
      {t(C.x + 7.9, C.y + 1.1, 'flat 4 × 4', { anchor: 'end', size: .95, weight: 650 })}
      {[0, 1].map(k => <g key={`ca${k}`}>{t(C.x + 3.2 + 7.2 * k + 3.6, C.y + 2.55, aNames[k], { fill: inputColours[k], size: .9 })}{t(C.x + .8, C.y + 4.2 + 4 * k + 2.35, aNames[k], { fill: inputColours[k], size: .9 })}</g>)}
      {[0, 1, 2, 3].map(k => <g key={`cz${k}`}>{t(C.x + 3.2 + 3.6 * k + 1.8, C.y + 3.85, zNames[k % 2], { fill: outputColours[k % 2] })}{t(C.x + 2.4, C.y + 4.2 + 2 * k + 1.35, zNames[k % 2], { fill: outputColours[k % 2] })}</g>)}
      {[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => { const p = cellC(r, c), v = value(r >> 1, c >> 1, r % 2, c % 2); return <g key={`c${r}${c}`}><rect x={u(p.x)} y={u(p.y)} width={u(3.6)} height={u(2)} fill={fill(v)} stroke="#55514a" />{!(r === 3 && c === 1) && neg(p.x, p.y, 3.6, 2, v)}{t(p.x + 1.8, p.y + 1.35, three(v))}</g>; }))}
      <path d={`M${u(C.x + 3.2 + 7.2)},${u(C.y + 4.2)}V${u(C.y + 12.2)}M${u(C.x + 3.2)},${u(C.y + 8.2)}H${u(C.x + 17.6)}`} stroke="#94928d" strokeWidth="2" />
      <rect x={u(C.x + 3.2)} y={u(C.y + 4.2)} width={u(14.4)} height={u(8)} fill="none" stroke="#94928d" strokeWidth="1.5" />
      <rect x={u(selectedC.x + .2)} y={u(selectedC.y + .2)} width={u(3.2)} height={u(1.6)} fill="none" stroke={ink.neutral} strokeWidth="2.5" />
      <path d={path(leaderA)} fill="none" stroke={ink.neutral} strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#so-kron-arrow)" />
      <path d={path(leaderC)} fill="none" stroke={ink.neutral} strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#so-kron-arrow)" />
    </svg></div>;
}
export function S42() {
  const one = fixed().cases[0];
  return <Mechanism id="S42" label="Each entry of aaᵀ becomes a whole scaled copy of S(a)"><div className="so-columns"><Matrix label="aaᵀ for a = (1, −1)" values={one.inputOuter} rows={aNames} columns={aNames} rowColours={inputColours} columnColours={inputColours} /><Matrix label="S(a)" values={one.scoreCovariance} rows={zNames} columns={zNames} rowColours={outputColours} columnColours={outputColours} /></div><KroneckerAnatomy a={one.input} S={one.scoreCovariance} /><p className="so-scale">Cell shading grows with an entry's size; a dashed inner border marks a negative entry; zero cells are empty. Hues name identities only. Cell values are rounded to three decimals; the full values are in S(a) above. Outer labels a₁, a₂ (cyan, amber) choose the block; inner labels z₁, z₂ (lavender, rose) choose the entry inside it.</p></Mechanism>;
}
export function S43() {
  const state = fixed();
  const [first, second] = state.cases;
  const paired = state.cases.map(c => scale(kron(c.inputOuter, c.scoreCovariance), .5));
  const crossed = state.cases.flatMap((x, i) => state.cases.map((s, j) => ({ i, j, values: scale(kron(x.inputOuter, s.scoreCovariance), .25) })));
  const magnitude = largest(state.exactFisher, state.factoredFisher, ...paired, ...crossed.map(c => c.values));
  return <Mechanism id="S43" label="Factoring expectations introduces cross-pair combinations">
    <div className="so-columns">{[first, second].map((c, i) => <div key={i}><Matrix label={`Input ${i + 1}: A${i ? '₂' : '₁'} = aaᵀ`} values={c.inputOuter} rows={aNames} columns={aNames} rowColours={inputColours} columnColours={inputColours} /><Matrix label={`Its own S${i ? '₂' : '₁'}`} values={c.scoreCovariance} rows={zNames} columns={zNames} rowColours={outputColours} columnColours={outputColours} /></div>)}</div>
    <p className="so-object-label">Exact: keep each A with its own S, then average</p>
    <ThumbSum scale={magnitude} items={paired.map((values, i) => ({ label: `.5 A${i ? '₂' : '₁'} ⊗ S${i ? '₂' : '₁'}`, values }))} result={{ label: 'exact F', values: state.exactFisher }} />
    <p className="so-object-label">Factored: average A and S separately, then multiply. Expanding the product pairs every A with every S, each with weight .25</p>
    <ThumbSum scale={magnitude} items={crossed.map(c => ({ label: `.25 A${c.i ? '₂' : '₁'} ⊗ S${c.j ? '₂' : '₁'}${c.i !== c.j ? ' · cross pair' : ''}`, values: c.values, dashed: c.i !== c.j }))} result={{ label: 'factored A ⊗ S', values: state.factoredFisher }} />
    {thumbKey(magnitude, 'in both rows above')}<p className="so-scale">Dashed frames mark the two cross pairs that the exact expectation never forms.</p>
    <div className="so-columns"><Matrix label="Exact paired sum" values={state.exactFisher} rows={pairNames} columns={pairNames} scale={magnitude} /><Matrix label="Factored sum" values={state.factoredFisher} rows={pairNames} columns={pairNames} scale={magnitude} /></div>
    <ExactValues summary="Exact values of the six weighted contributions">{paired.map((values, i) => <Matrix key={`p${i}`} label={`.5 A${i ? '₂' : '₁'} ⊗ S${i ? '₂' : '₁'}`} values={values} rows={pairNames} columns={pairNames} scale={magnitude} />)}{crossed.map(c => <Matrix key={`c${c.i}${c.j}`} label={`.25 A${c.i ? '₂' : '₁'} ⊗ S${c.j ? '₂' : '₁'}`} values={c.values} rows={pairNames} columns={pairNames} scale={magnitude} />)}</ExactValues>
    <figcaption>If S₁ = S₂, the cross pairs equal the original pairs and the factored sum is exact. With these input-dependent probabilities, they differ and change the block.</figcaption>
  </Mechanism>;
}
export function S44() {
  const initial = { strength: 1, damping: .1, view: 'exact' };
  const [input, setInput] = useState(initial);
  const state = kfacFactorState(input.strength, input.damping), matrix = { exact: state.exactFisher, factored: state.factoredFisher, difference: state.difference }[input.view];
  const commonScale = largest(state.exactFisher, state.factoredFisher);
  let peak = [0, 0];
  state.difference.forEach((row, i) => row.forEach((v, j) => { if (Math.abs(v) > Math.abs(state.difference[peak[0]][peak[1]]) + 1e-15) peak = [i, j]; }));
  const peakValue = Math.abs(state.difference[peak[0]][peak[1]]);
  const edit = patch => setInput(v => ({ ...v, ...patch }));
  return <Mechanism id="S44" label="Live exact and factored Fisher blocks at the same layer" state={{ ...input, ...state, peak }}><Matrix label="Current layer W" values={state.weights} rows={zNames} columns={aNames} rowColours={outputColours} columnColours={inputColours} /><p>At input {vec(state.cases[0].input)}, current model probabilities are {vec(state.cases[0].probabilities)}; at input {vec(state.cases[1].input)}, they are {vec(state.cases[1].probabilities)}.</p><Matrix label={`${input.view} undamped matrix; common exact/factored fill scale`} values={matrix} rows={pairNames} columns={pairNames} selected={peakValue > 1e-12 ? peak : undefined} scale={commonScale} /><div className="so-controls"><NumericControl label="Layer strength" value={input.strength} onChange={strength => edit({ strength })} min={0} max={2} step={.1} /><NumericControl label="Full-block damping λ" value={input.damping} onChange={damping => edit({ damping })} min={.01} max={1} step={.01} /><SelectControl label="Matrix view" value={input.view} options={['exact', 'factored', 'difference'].map(v => [v, v])} onChange={view => edit({ view })} /></div><button onClick={() => setInput(initial)}>Reset</button><Readout rows={[['Largest difference entry', peakValue > 1e-12 ? `${pairNames[peak[0]]} × ${pairNames[peak[1]]} (outlined)` : 'none: exact and factored agree'], ['Exact / factored there', `${fmt(state.exactFisher[peak[0]][peak[1]])} / ${fmt(state.factoredFisher[peak[0]][peak[1]])}`], ['Approximation Frobenius norm', fmt(state.approximationError)]]} /><DataTable label="Damped directions: both matrices shifted by the same λI" columns={['Weight', 'Exact + λI', 'Factored + λI']} rows={weightNames.map((name, i) => [name, fmt(state.exactDirection[i]), fmt(state.factoredDirection[i])])} /><p>Damping changes these directions, not the undamped matrices above. The difference view keeps the common scale; its numbers stay readable even when a difference is visually small.</p></Mechanism>;
}
export function S45() {
  const state = fixed(), S = state.outputFactor, A = state.inputFactor, G = state.gradient;
  const T = transpose(transpose(G).map(column => solve2(S, column)));
  const D = T.map(row => solve2(A, row));
  return <Mechanism id="S45" label="Two small solves apply an undamped factored inverse"><div className="so-columns"><Matrix label="S · T = G: S" values={S} rows={zNames} columns={zNames} /><Matrix label="Right-hand side G" values={G} rows={zNames} columns={aNames} /><Matrix label="First solution T" values={T} rows={zNames} columns={aNames} /></div><p className="so-operation">Second solve: A · Dᵀ = Tᵀ</p><div className="so-columns"><Matrix label="A" values={A} rows={aNames} columns={aNames} /><Matrix label="Tᵀ; the same entries with transposed addresses" values={transpose(T)} rows={aNames} columns={zNames} /><Matrix label="D after transposing the solution back" values={D} rows={zNames} columns={aNames} /></div><Matrix label="Equivalent 4×4 coefficient A⊗S" values={kron(A, S)} rows={pairNames} columns={pairNames} /><Matrix label="Check S D A − G" values={add(multiply(multiply(S, D), A), scale(G, -1))} /><figcaption>This explanation uses undamped S and A. The solve action D is subtracted from parameters; it is not already a negative direction.</figcaption></Mechanism>;
}
export function S46() {
  const state = fixed(), root = Math.sqrt(.1), A = state.inputFactor, S = state.outputFactor;
  const terms = [kron(A, S), scale(kron(A, eye(2)), root), scale(kron(eye(2), S), root), scale(eye(4), .1)];
  const labels = ['A ⊗ S', '√λ (A ⊗ I)', '√λ (I ⊗ S)', 'λI'];
  const shifted = add(state.factoredFisher, terms[3]);
  const magnitude = largest(state.factorDampedFisher, shifted);
  return <Mechanism id="S46" label="Factor damping includes two structured cross terms">
    <p className="so-object-label">Factor damping, λ = .1: expand (A + √λI) ⊗ (S + √λI)</p>
    <ThumbSum scale={magnitude} items={terms.map((values, i) => ({ label: labels[i], values, selected: i === 1 ? [0, 2] : undefined, outlined: i === 1 || i === 2 }))} result={{ label: '(A+√λI) ⊗ (S+√λI)', values: state.factorDampedFisher }} />
    <p className="so-object-label">Full-block shift: only the first and last terms</p>
    <ThumbSum scale={magnitude} items={[{ label: labels[0], values: terms[0] }, { label: labels[3], values: terms[3] }]} result={{ label: 'A ⊗ S + λI', values: shifted }} />
    {thumbKey(magnitude, 'in both rows above')}<p className="so-scale">Outlined thumbnails are the two structured cross terms that only factor damping adds.</p>
    <div className="so-columns"><Matrix label="Four-term sum: factor damping" values={state.factorDampedFisher} rows={pairNames} columns={pairNames} scale={magnitude} selected={[0, 2]} /><Matrix label="Two-term sum: full-block shift" values={shifted} rows={pairNames} columns={pairNames} scale={magnitude} selected={[0, 2]} /></div>
    <p>The outlined entry, (z₁,a₁) × (z₁,a₂), is off the diagonal. The cross term √λ(A ⊗ I) puts {fmt(terms[1][0][2])} there, so the two policies differ in that entry by exactly that amount.</p>
    <DataTable label="The three damped directions, λ = .1" columns={['Weight', 'Exact + λI', 'Factored + λI', 'Factor-damped']} rows={weightNames.map((name, i) => [name, fmt(state.exactDirection[i]), fmt(state.factoredDirection[i]), fmt(state.factorDampedDirection[i])])} />
    <ExactValues summary="Exact values of the four terms">{terms.map((values, i) => <Matrix key={i} label={labels[i]} values={values} rows={pairNames} columns={pairNames} scale={magnitude} />)}</ExactValues>
  </Mechanism>;
}
export function S47() {
  return <Mechanism id="S47" label="Block diagonal structure omits cross-layer couplings"><p className="so-object-label">Schematic full network parameter block</p><div className="so-network-blocks"><div>Layer 1 rows × layer 1 columns<br />retained d₁ × d₁ block</div><div className="so-hatched">Layer 1 rows × layer 2 columns<br />omitted cross-layer coupling</div><div className="so-hatched">Layer 2 rows × layer 1 columns<br />omitted cross-layer coupling</div><div>Layer 2 rows × layer 2 columns<br />retained d₂ × d₂ block</div></div><p>This square is a schematic partition, with symbolic coordinate counts d₁ and d₂. Hatching marks omitted blocks; it does not encode measured strengths.</p><Matrix label="The concrete one-layer 4×4 exact block studied above" values={fixed().exactFisher} rows={pairNames} columns={pairNames} /><figcaption>The within-layer factor approximation is a second operation after omitting cross-layer blocks.</figcaption></Mechanism>;
}
