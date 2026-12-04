import { useId, useLayoutEffect, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from "../LessonFlow.jsx";
import { GaussianTable } from "./GaussianTableRegion.jsx";
import { criterionComparison, densityUnitConversion, savedObservationTransform, retainedThinComponent, reservedTestComparison, savedSelectionWinners, SAVED_CANDIDATES, FAMILY_IDENTITIES, IRIS_ROLES } from "./gaussian-model-selection-models.mjs";
import "./gaussian-model-selection.css";

const INK = '#deded8', MUTED = '#aaa8ad', GOLD = '#e9b94c', LENGTH = '#edb489', WIDTH = '#87baf1';
const CANDIDATE = ['#edb489', '#c4a0e8'];
export const selectionNumber = (value, digits = 9) => (value !== 0 && Math.abs(value) < 1e-7 ? value.toExponential(4) : String(Number(value.toFixed(digits)))).replaceAll('-', '−');
const f = selectionNumber;

// Layout width follows the column in rem; the SVG then scales to the column.
function Drawing({ id, name, description, max = 800, min = 300, height, children }) {
  const unique = useId(), region = useRef(null), probe = useRef(null), [extent, setExtent] = useState(max);
  useLayoutEffect(() => {
    const measure = () => { const rem = probe.current.getBoundingClientRect().width || 16, next = Math.max(Math.min(min, max), Math.min(max, Math.floor(region.current.clientWidth * 16 / rem))); setExtent(prior => prior === next ? prior : next); };
    measure(); const observer = new ResizeObserver(measure); observer.observe(region.current); observer.observe(probe.current); return () => observer.disconnect();
  }, [max, min]);
  const h = typeof height === 'function' ? height(extent) : height;
  return <div className="gmm-selection-drawing-region" ref={region}>
    <span ref={probe} className="gmm-selection-probe" aria-hidden="true" />
    <svg data-selection-drawing={id} viewBox={`0 0 ${extent} ${h}`} style={{ maxWidth: `${extent / 16}rem`, aspectRatio: `${extent} / ${h}` }} role="img" aria-labelledby={`${unique}-t ${unique}-d`}>
      <title id={`${unique}-t`}>{name}</title><desc id={`${unique}-d`}>{description}</desc><g fontSize="16" fill={INK}>{children(extent)}</g>
    </svg>
  </div>;
}
function Table({ caption, heads, rows, excerpt }) {
  return <GaussianTable caption={caption} headers={heads} rows={rows} excerpt={excerpt} />;
}
function Cross({ x, y, color = GOLD, size = 5 }) { return <path d={`M${x - size},${y} H${x + size} M${x},${y - size} V${y + size}`} stroke={color} strokeWidth="2" />; }
function Glyph({ x, y, kind = 'circle', color = INK, fill = 'none', size = 5, children, ...props }) {
  return kind === 'square' ? <rect {...props} x={x - size} y={y - size} width={size * 2} height={size * 2} stroke={color} fill={fill}>{children}</rect>
    : kind === 'diamond' ? <path {...props} d={`M${x},${y - size} l${size},${size} l${-size},${size} l${-size},${-size} Z`} stroke={color} fill={fill}>{children}</path>
      : kind === 'triangle' ? <path {...props} d={`M${x},${y - size} L${x + size},${y + size} H${x - size} Z`} stroke={color} fill={fill}>{children}</path>
        : <circle {...props} cx={x} cy={y} r={size} stroke={color} fill={fill}>{children}</circle>;
}
function Plane({ xDomain, yDomain, width, points = [], ellipse, mean, unit, xTicks, yTicks, selected, magnified = false }) {
  const plotWidth = width - 100, sx = plotWidth / (xDomain[1] - xDomain[0]);
  const sy = magnified ? (plotWidth / 3.8) * 2.6 / (yDomain[1] - yDomain[0]) : sx;
  const X = x => 65 + (x - xDomain[0]) * sx, Y = y => 45 + (yDomain[1] - y) * sy, bottom = Y(yDomain[0]);
  const unique = useId();
  return <>
    <defs><clipPath id={`${unique}-clip`}><rect x="65" y="45" width={plotWidth} height={bottom - 45} /></clipPath></defs>
    <text x="16" y="23" fill={WIDTH}>Width ({unit})</text>
    <line x1="65" x2={X(xDomain[1])} y1={bottom} y2={bottom} stroke={LENGTH} /><line x1="65" x2="65" y1="45" y2={bottom} stroke={WIDTH} />
    {xTicks.map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={bottom} y2={bottom + 5} stroke={LENGTH} /><text x={X(t)} y={bottom + 27} textAnchor="middle" fill={LENGTH}>{f(t, 2)}</text></g>)}
    {yTicks.map(t => <g key={t}><line x1="60" x2="65" y1={Y(t)} y2={Y(t)} stroke={WIDTH} /><text x="53" y={Y(t) + 5} textAnchor="end" fill={WIDTH}>{f(t, 2)}</text></g>)}
    <text x={width / 2} y={bottom + 64} textAnchor="middle" fill={LENGTH}>Length ({unit})</text>
    <g clipPath={`url(#${unique}-clip)`}>
      {points.map(point => <circle key={point.id} data-measured-id={point.id} data-width-three={point.widthCm === 3 ? 'true' : 'false'} cx={X(point.lengthCm)} cy={Y(point.widthCm)} r={selected === point.id ? 5 : 2.8} fill={point.widthCm === 3 && !selected ? '#deded8' : MUTED} stroke={selected === point.id ? GOLD : 'none'}><title>ID {point.id}: {point.lengthCm}, {point.widthCm} {unit}; measured observation</title></circle>)}
      {selected && points.some(p => p.id === selected) && (() => { const p = points.find(p => p.id === selected); return <><line x1={X(p.lengthCm)} x2={X(p.lengthCm)} y1={bottom} y2={Y(p.widthCm)} stroke={LENGTH} strokeDasharray="3 3" /><line x1="65" x2={X(p.lengthCm)} y1={Y(p.widthCm)} y2={Y(p.widthCm)} stroke={WIDTH} strokeDasharray="3 3" /></>; })()}
      {ellipse && <path data-saved-ellipse="true" d={ellipse.map((p, i) => `${i ? 'L' : 'M'}${X(p[0])},${Y(p[1])}`).join(' ')} stroke={GOLD} strokeWidth="1.5" fill="none" />}
      {mean && <Cross x={X(mean[0])} y={Y(mean[1])} />}
    </g>
  </>;
}

export function GaussianInformationCriteria() {
  const rows = criterionComparison();
  return <div className="gmm-information-criteria" data-selection-job="criteria">
    <Drawing id="D43" name="Fit cost and a different complexity penalty" height={590} description="Candidate A has log likelihood −150 and five parameters; B has −143 and eleven. AIC adds 2p, gives 310 and 308, and prefers B. BIC adds p log 100, gives 323.025851 and 336.656872, and prefers A. All stacked lengths share one 0–350 scale; the white pointer marks the smaller, preferred total, separately from candidate hue.">
      {w => { const X = x => 52 + x * (w - 85) / 350; return <>
        {['aic', 'bic'].map((criterion, lane) => { const top = 24 + lane * 285; return <g key={criterion} data-criterion={criterion}>
          <text x="20" y={top}>{criterion.toUpperCase()} · {criterion === 'aic' ? '−2ℓ + 2p' : '−2ℓ + p log(n)'}</text>
          {rows.map((row, i) => { const y = top + 60 + i * 95, penalty = row[`${criterion}Penalty`], preferred = criterion === 'aic' ? row.id === 'B' : row.id === 'A'; return <g key={row.id} data-candidate={row.id}>
            <text x="20" y={y} fill={CANDIDATE[i]}>{row.id}</text>
            <rect x={X(0)} y={y - 16} width={X(row.fitCost) - X(0)} height="20" fill={CANDIDATE[i]} opacity=".65" />
            <rect x={X(row.fitCost)} y={y - 16} width={X(row[criterion]) - X(row.fitCost)} height="20" fill="none" stroke={CANDIDATE[i]} strokeWidth="2" />
            <text x="52" y={y + 31}>Fit {row.fitCost} + penalty {f(penalty, 4)}</text>
            <text x="52" y={y + 58} fill={preferred ? INK : MUTED}>{preferred ? '▷ ' : ''}{f(row[criterion], 4)}{preferred ? ' · smaller' : ' · total'}</text>
          </g>; })}
          <line x1={X(0)} x2={X(350)} y1={top + 237} y2={top + 237} stroke={MUTED} />
          {(w < 500 ? [0, 100, 200, 350] : [0, 100, 200, 300, 350]).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={top + 237} y2={top + 242} stroke={MUTED} /><text x={X(t)} y={top + 265} textAnchor="middle">{t}</text></g>)}
        </g>; })}
      </>; }}
    </Drawing>
    <Table caption="Same constructed data: n = 100 rows" heads={['Candidate', 'Total log likelihood ℓ', 'Free parameters p', 'Fit cost −2ℓ']} rows={rows.map(r => [r.id, f(r.logLikelihood), r.parameters, r.fitCost])} />
    <p>AIC prefers B (308); BIC prefers A ({f(rows[0].bic, 6)}). The parameter and likelihood operands are the same for both rules. Filled lengths encode fit cost; outlined lengths encode penalty.</p>
  </div>;
}

export function GaussianDensityUnits() {
  const [factor, setFactor] = useState(10), state = densityUnitConversion(factor);
  return <FlowLab id="gmm-d44" label="Convert the same physical observations under every candidate">
    <Drawing id="D44" name="Coordinate scaling changes density and likelihood units" height={w => ((w < 600 ? w : w / 2) - 85) * 4 / 6 * (w < 600 ? 2 : 1) + (w < 600 ? 320 : 160)} description={`The same observed ID 34 becomes (${state.converted.join(', ')}) ${state.unit}. Both coordinates scale by ${factor}; determinant ${state.determinant}. Each model receives the same per-row log shift ${f(state.perRowLogShift)} and total shift ${f(state.totalLogShift)} over the constructed 100 rows. Likelihood products multiply by the determinant to the power −100.`}>
      {w => { const narrow = w < 600, planeWidth = narrow ? w : w / 2, stride = (planeWidth - 85) * 4 / 6 + 160; return [1, factor].map((s, i) => { const offsetX = narrow ? 0 : i * w / 2, offsetY = narrow ? i * stride : 0, X = x => 48 + (x / s - 3) * (planeWidth - 85) / 6, Y = y => 50 + (5 - y / s) * (planeWidth - 85) / 6; return <g key={i} transform={`translate(${offsetX},${offsetY})`}>
        <text x="20" y="24">ID 34 · {i ? state.unit : 'cm'}</text>
        <line x1={X(3 * s)} x2={X(9 * s)} y1={Y(s)} y2={Y(s)} stroke={LENGTH} /><line x1={X(3 * s)} x2={X(3 * s)} y1={Y(s)} y2={Y(5 * s)} stroke={WIDTH} />
        <line x1={X(5.5 * s)} x2={X(5.5 * s)} y1={Y(s)} y2={Y(4.2 * s)} stroke={LENGTH} strokeDasharray="3 3" /><line x1={X(3 * s)} x2={X(5.5 * s)} y1={Y(4.2 * s)} y2={Y(4.2 * s)} stroke={WIDTH} strokeDasharray="3 3" />
        <circle cx={X(5.5 * s)} cy={Y(4.2 * s)} r="4" fill={INK} />
        {[3, 6, 9].map(t => <text key={t} x={X(t * s)} y={Y(s) + 25} textAnchor="middle" fill={LENGTH}>{t * s}</text>)}
        {[1, 3, 5].map(t => <text key={t} x={X(3 * s) - 9} y={Y(t * s) + 5} textAnchor="end" fill={WIDTH}>{t * s}</text>)}
        <text x="20" y={Y(s) + 58}>Length / width: {i ? state.unit : 'cm'}</text>
      </g>; }); }}
    </Drawing>
    <FlowControls><label htmlFor="gmm-d44-unit">Coordinate unit <select id="gmm-d44-unit" value={factor} onChange={e => setFactor(Number(e.target.value))}><option value="1">Centimetres (factor 1)</option><option value="10">Millimetres (factor 10)</option></select></label><button type="button" onClick={() => setFactor(10)}>Reset</button></FlowControls>
    <FlowReadout>Per-row log density shifts by <strong>{f(state.perRowLogShift, 9)}</strong>; the 100-row total shifts by <strong>{f(state.totalLogShift, 6)}</strong>. Both candidates keep their seven-nat difference. Product likelihood is multiplied by <strong>{f(state.productMultiplier)}</strong>, which becomes addition after taking logs. Identity conversion changes neither the products nor the logs.</FlowReadout>
    <Drawing id="D44-Jacobian" name="The determinant divides each density, multiplies products and shifts logs" max={560} height={735} description={`A diagonal ${factor}, ${factor} coordinate map has determinant ${state.determinant}. The same physical square centimetre is ${state.determinant} square ${state.unit}. The determinant divides each density by ${state.determinant}, multiplies the 100-row product by ${f(state.productMultiplier)}, and adds ${f(state.totalLogShift)} to the log total. Identity factor one leaves all three unchanged.`}>
      {w => { const cx = w / 2, grid = Array.from({ length: factor - 1 }, (_, i) => (i + 1) * 100 / factor); return <>
        <text x="20" y="25">D: same map on every row</text>
        <path d={`M${cx - 65},45 h-8 v70 h8 M${cx + 65},45 h8 v70 h-8`} stroke={INK} fill="none" />
        <text x={cx - 32} y="70" textAnchor="middle" fill={LENGTH}>{factor}</text><text x={cx + 32} y="70" textAnchor="middle">0</text>
        <text x={cx - 32} y="101" textAnchor="middle">0</text><text x={cx + 32} y="101" textAnchor="middle" fill={WIDTH}>{factor}</text>
        <path d={`M${cx},119 v23 m-5,-7 l5,7 l5,-7`} stroke={INK} fill="none" /><text x={cx} y="169" textAnchor="middle">det D = {state.determinant}</text>
        <rect x="30" y="195" width="100" height="100" stroke={INK} fill="none" /><rect x={w - 130} y="195" width="100" height="100" stroke={INK} fill="none" />
        {grid.map(t => <g key={t} stroke={MUTED}><line x1={w - 130 + t} x2={w - 130 + t} y1="195" y2="295" /><line x1={w - 130} x2={w - 30} y1={195 + t} y2={195 + t} /></g>)}
        <text x="80" y="320" textAnchor="middle">1 cm²</text><text x={w - 80} y="320" textAnchor="middle">{state.determinant} {state.unit}²</text>
        <text x={cx} y="350" textAnchor="middle">Same physical area</text>
        <path d={`M${cx},363 v20 m-5,-7 l5,7 l5,-7`} stroke={INK} fill="none" /><text x="30" y="410">Density: p′(Dx) = p(x) ÷ {state.determinant}</text>
        <path d="M22,423 v251 M22,454 h18 m-6,-5 l6,5 l-6,5 M22,587 h18 m-6,-5 l6,5 l-6,5" stroke={INK} fill="none" />
        <text x="44" y="458">Product of 100 densities</text><text x="44" y="491">L′ = L × {state.determinant}⁻¹⁰⁰</text><text x="44" y="524">Multiplier: {f(state.productMultiplier)}</text>
        <text x="44" y="591">Sum of 100 log densities</text><text x="44" y="624">ℓ′ = ℓ − 100 log {state.determinant}</text><text x="44" y="657">Add: {f(state.totalLogShift, 4)}</text>
        <text x="20" y="707" fill={MUTED}>log(product) = sum(logs)</text>
      </>; }}
    </Drawing>
    <Table caption="Constructed n = 100 candidates: the same conversion acts on every model" heads={['Candidate', 'L in cm coordinates', `L in ${state.unit} coordinates`, 'ℓ before', 'ℓ after']} rows={state.rows.map(row => [row.id, f(row.productCm), f(row.productConverted), f(row.logLikelihood), f(row.logConverted, 6)])} />
  </FlowLab>;
}

export function GaussianSavedTrainingTransform() {
  const [id, setId] = useState(34), [draft, setDraft] = useState('34'), state = savedObservationTransform(id), unique = useId();
  const valid = /^\d+$/.test(draft) && Number(draft) >= 1 && Number(draft) <= 150;
  const update = text => { setDraft(text); if (/^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= 150) setId(Number(text)); };
  const rawPoint = { id, lengthCm: state.raw[0], widthCm: state.raw[1] }, zPoint = { id, lengthCm: state.standardized[0], widthCm: state.standardized[1] };
  const rawHeight = w => (w - 100) * 4 / 6 + 150, zHeight = w => w + 50;
  return <FlowLab id="gmm-d45" label="Follow one measured ID through the saved training transform">
    <Drawing id="D45-planes" name={`Measured ID ${id} in raw centimetres and after the saved training standardization`} max={980}
      height={w => w < 600 ? rawHeight(w) + zHeight(w) + 30 : Math.max(rawHeight(w / 2), zHeight(w / 2))}
      description={`Raw point ${state.raw.join(', ')} cm, role ${state.role}, on equal centimetre axes. Standardized point ${state.standardized.map(v => f(v, 6)).join(', ')} on equal standardized axes from −4 to 4, which contain all 150 measured rows.`}>
      {w => { const narrow = w < 600, half = narrow ? w : w / 2; return <>
        <g><Plane width={half} xDomain={[3, 9]} yDomain={[1, 5]} xTicks={[3, 6, 9]} yTicks={[1, 3, 5]} points={[rawPoint]} selected={id} unit="cm" /></g>
        <g transform={`translate(${narrow ? 0 : half},${narrow ? rawHeight(w) + 30 : 0})`}><Plane width={half} xDomain={[-4, 4]} yDomain={[-4, 4]} xTicks={[-4, 0, 4]} yTicks={[-4, 0, 4]} points={[zPoint]} selected={id} unit="training SD" /></g>
      </>; }}
    </Drawing>
    <FlowControls><label htmlFor={`${unique}-id`}>Observed ID <input id={`${unique}-id`} className="gmm-selection-id" type="number" min="1" max="150" step="1" inputMode="numeric" value={draft} onChange={e => update(e.target.value)} aria-invalid={!valid} aria-describedby={!valid ? `${unique}-error` : undefined} /></label><button type="button" onClick={() => { setId(34); setDraft('34'); }}>Reset</button></FlowControls>
    {!valid && <p id={`${unique}-error`} className="gmm-selection-error" role="status">Enter a whole-number observed ID from 1 to 150. Both planes keep ID {id}.</p>}
    <FlowReadout>ID <strong>{id}</strong> is a measured <strong>{state.role}</strong> observation: length {state.raw[0]} cm, width {state.raw[1]} cm. The saved training state maps it to <strong>({f(state.standardized[0])}, {f(state.standardized[1])})</strong>. Selecting it changes neither the training means nor the scales.</FlowReadout>
    <Drawing id="D45-operations" name="Each coordinate uses its own saved training mean and scale" height={370} description="Both observed coordinates go through subtraction of their saved training means, then division by their own training population SD. The ID and role do not change; no scaler is refitted.">{w => <>
      {[0, 1].map(i => { const y = 35 + i * 175, color = i ? WIDTH : LENGTH; return <g key={i} fill={color}>
        <text x="20" y={y}>{i ? 'Width' : 'Length'} · ID {id}</text>
        <text x="20" y={y + 35}>{f(state.raw[i])} − {f(state.mean[i], 6)}</text>
        <path d={`M40,${y + 47} V${y + 69} H${w - 38}`} fill="none" stroke={color} />
        <text x="20" y={y + 102}>{f(state.residual[i], 6)} ÷ {f(state.scale[i], 6)}</text>
        <text x="20" y={y + 135}>= {f(state.standardized[i], 6)} training SD</text>
      </g>; })}
    </>}</Drawing>
    <Table caption={`Saved transform operands for observed ID ${id}; no scaler refit`} heads={['Coordinate', 'Measured cm', 'Saved training mean', 'Saved population SD', 'Residual cm', 'Standardized coordinate']} rows={['Length', 'Width'].map((name, i) => [name, String(state.raw[i]), f(state.mean[i]), f(state.scale[i]), f(state.residual[i]), f(state.standardized[i])])} />
    <div className="gmm-selection-covariance-transfer"><span className="gmm-selection-matrix" aria-label="Saved diagonal scale D"><span>{f(state.scale[0], 6)}</span><span>0</span><span>0</span><span>{f(state.scale[1], 6)}</span></span><span>×</span><span className="gmm-selection-matrix" aria-label="Standardized covariance cells"><span>Σ₁₁</span><span>Σ₁₂</span><span>Σ₂₁</span><span>Σ₂₂</span></span><span>× Dᵀ</span><span>→ Σ raw</span></div>
    <p>Coordinates convert back by multiplying their saved scales and adding their saved means. Covariance cells convert by multiplying row and column scales: Σ raw<sub>ij</sub> = s<sub>i</sub> Σ standardized<sub>ij</sub> s<sub>j</sub>. Mean offsets do not enter that scatter.</p>
    <Table caption="All observation IDs by role; label-blind seed 16" heads={['Role', 'Count', 'IDs in split order']} rows={Object.entries(IRIS_ROLES).map(([role, ids]) => [role, ids.length, ids.join(', ')])} />
  </FlowLab>;
}

function CandidateChart({ criterion }) {
  const validation = criterion === 'validation', [low, high] = validation ? [-3.35, -2.60] : [450, 550], winners = savedSelectionWinners();
  const key = validation ? 'validation_mean_log_density' : 'bic';
  return <Drawing id={`D46-${criterion}`} name={validation ? 'All saved validation densities: higher is better' : 'All saved training BIC values: smaller is better'} max={720} height={465} description={`All sixteen saved candidates appear. Four family hues, dashes and point shapes have the same identity in both plots. ${validation ? 'Validation selects full K = 2' : 'Training BIC selects full K = 4'}. Lines connect saved candidates only; no intermediate candidate is computed.`}>
    {w => { const X = k => 72 + (k - 1) * (w - 122) / 3, Y = value => 340 - (value - low) * 280 / (high - low), ticks = validation ? [-3.3, -3.1, -2.9, -2.7] : [450, 475, 500, 525, 550], win = validation ? winners.validation : winners.bic; return <>
      <text x="20" y="25">{validation ? 'Validation · higher ↑' : 'Training BIC · smaller ↓'}</text>
      {ticks.map(t => <g key={t}><line x1="72" x2={w - 50} y1={Y(t)} y2={Y(t)} stroke="#303033" /><text x="61" y={Y(t) + 5} textAnchor="end">{f(t, 1)}</text></g>)}
      <line x1="72" x2="72" y1="60" y2="340" stroke={MUTED} /><line x1="72" x2={w - 50} y1="340" y2="340" stroke={MUTED} />
      {Object.entries(FAMILY_IDENTITIES).map(([family, identity]) => { const points = SAVED_CANDIDATES.filter(r => r.covariance_type === family); return <g key={family} data-family={family}>
        <path d={points.map((p, i) => `${i ? 'L' : 'M'}${X(p.components)},${Y(p[key])}`).join(' ')} fill="none" stroke={identity.color} strokeDasharray={identity.dash} />
        {points.map(p => <Glyph key={p.components} x={X(p.components)} y={Y(p[key])} kind={identity.glyph} color={identity.color} fill={p === win ? identity.color : '#070707'} data-grid-candidate={`${family}-${p.components}`}><title>{family} K = {p.components}: {f(p[key], 6)}</title></Glyph>)}
      </g>; })}
      {validation ? <path d={`M${X(win.components)},${Y(win[key]) - 13} l-7,-10 h14 Z`} fill={INK} data-selection-winner="validation" /> : <rect x={X(win.components) - 10} y={Y(win[key]) - 10} width="20" height="20" fill="none" stroke={INK} data-selection-winner="bic" />}
      {[1, 2, 3, 4].map(k => <text key={k} x={X(k)} y="372" textAnchor="middle">{k}</text>)}
      <text x={w / 2} y="405" textAnchor="middle">Component count K</text>
      <text x="20" y="440">{validation ? '▼ full K = 2 selected' : '□ full K = 4 diagnostic'}</text>
    </>; }}
  </Drawing>;
}
export function GaussianSavedModelGrid() {
  return <div className="gmm-saved-grid">
    <div className="gmm-selection-family-key">{Object.entries(FAMILY_IDENTITIES).map(([family, identity]) => <span key={family} style={{ color: identity.color }}>{({ circle: '○', square: '□', diamond: '◇', triangle: '△' })[identity.glyph]} {family}</span>)}</div>
    <CandidateChart criterion="validation" /><CandidateChart criterion="bic" />
    <Table caption="All sixteen saved candidates in standardized coordinates; no new fit" heads={['Candidate', 'Validation mean log density', 'Train mean log density', 'AIC', 'Training BIC', 'Converged / iterations']} rows={SAVED_CANDIDATES.map(r => [<span style={{ color: FAMILY_IDENTITIES[r.covariance_type].color }}>{({ full: '○', tied: '□', diag: '◇', spherical: '△' })[r.covariance_type]} {r.covariance_type} K = {r.components}</span>, f(r.validation_mean_log_density), f(r.train_mean_log_density), f(r.aic, 6), f(r.bic, 6), `${r.converged} / ${r.iterations}`])} />
    <p>Validation selects full K = 2 (−2.668799818); training BIC is smallest at full K = 4 (461.595168). Full K = 3's validation score is close (−2.671121581). These are different decision rules on the same 90 training and 30 validation IDs. The connecting lines identify a family across K values; they do not interpolate new fits.</p>
  </div>;
}

export function GaussianNarrowFittedComponent() {
  const component = retainedThinComponent(), context = { x: [4.2, 8], y: [1.8, 4.4] }, zoom = { x: [4.2, 8], y: [2.94, 3.06] };
  const inZoom = component.training.filter(p => p.widthCm >= zoom.y[0] && p.widthCm <= zoom.y[1]);
  return <div className="gmm-narrow-component">
    <Drawing id="D47-context" name="Ninety training measurements and one saved thin contour" max={820} height={w => (w - 100) * 2.6 / 3.8 + 150} description="All 90 training measurements are points in centimetres. Amber is the D² = 1 contour of component 0 in the saved full K = 4 fit, not hard membership. Both axes have equal centimetre scale. Points at width 3 cm are measurement facts.">{w => <Plane width={w} xDomain={context.x} yDomain={context.y} xTicks={w < 500 ? [4.5, 6.5] : [4.5, 5.5, 6.5, 7.5]} yTicks={[2, 3, 4]} points={component.training} ellipse={component.ellipse} mean={component.mean} unit="cm" />}</Drawing>
    <p>Amber contour: <strong>full K = 4, component 0, D² = 1</strong>, weight {f(component.weight)}. It uses the saved mean and covariance, with width SD <strong>{f(component.sd[1])} cm</strong>. Neutral points are observed training measurements, not inferred members.</p>
    <Drawing id="D47-magnified" name="The same width geometry in an explicitly magnified window" max={820} height={w => (w - 100) * 2.6 / 3.8 + 150} description="Length uses the same 4.2 to 8 cm domain. Width alone is magnified: the 2.6 cm context extent becomes 0.12 cm, a factor of 21.6667. Only training widths between 2.94 and 3.06 cm appear. The ellipse is transformed without widening.">{w => <Plane width={w} xDomain={zoom.x} yDomain={zoom.y} xTicks={w < 500 ? [4.5, 6.5] : [4.5, 5.5, 6.5, 7.5]} yTicks={[2.94, 3, 3.06]} points={inZoom} ellipse={component.ellipse} mean={component.mean} unit="cm" magnified />}</Drawing>
    <p>Width-only magnification: <strong>0.12 cm window versus 2.6 cm context</strong> (21⅔×); the length domain stays 4.2–8 cm. Different axis scales are explicit here. It is the same contour and the same measured IDs; no fitted spread was inflated.</p>
    <Drawing id="D47-correspondence" name="Every inset observation keeps its measured ID across both windows" max={820} height={w => { const perRow = Math.max(1, Math.floor((w - 40) / 48)); return 60 + Math.ceil(inZoom.length / perRow) * 100 + 10; }} description={`The training IDs with width 3 cm, in split order, are ${inZoom.map(p => p.id).join(', ')}. Each ID has a connector between its context mark and its magnified mark. These are ID columns, not a feature axis or a component-assignment list.`}>
      {w => { const perRow = Math.max(1, Math.floor((w - 40) / 48)), column = (w - 40) / perRow; return <>
        <text x="20" y="25">Measured IDs at width 3 cm</text><text x="20" y="52" fill={MUTED}>Context ● → ID → magnified ●</text>
        {inZoom.map((point, i) => { const x = 20 + column * (i % perRow + 0.5), y = 60 + Math.floor(i / perRow) * 100; return <g key={point.id} data-corresponding-measured-id={point.id}><circle cx={x} cy={y + 24} r="3" fill={INK} /><path d={`M${x},${y + 27} V${y + 41} M${x},${y + 66} V${y + 83}`} stroke={MUTED} fill="none" /><circle cx={x} cy={y + 86} r="3" fill={INK} /><text x={x} y={y + 61} textAnchor="middle">{point.id}</text></g>; })}
      </>; }}
    </Drawing>
    <Table caption="Saved component geometry, converted by the saved training scales" heads={['Quantity', 'Length', 'Width']} rows={[
      ['Standardized mean', f(component.standardizedMean[0]), f(component.standardizedMean[1])],
      ['Raw mean (cm)', f(component.mean[0]), f(component.mean[1])],
      ['Raw variance (cm²)', f(component.covariance[0][0]), f(component.covariance[1][1])],
      ['Raw SD (cm)', f(component.sd[0]), f(component.sd[1])],
      ['Recording resolution (cm)', '0.1', '0.1'],
    ]} />
    <p>Width SD is <strong>{f(component.sd[1])} cm</strong>, while measurements are recorded at <strong>0.1 cm</strong> resolution. There are <strong>{component.recordedWidth3.length}</strong> training measurements at width 3 cm; these are measurements, not assignments to the component. Thin fitted geometry and quantized data can raise training density without improving generalization.</p>
    <Table caption="All ninety training measurements; the inset selects width 3 cm only" heads={['ID', 'Length (cm)', 'Width (cm)', 'Width 3 cm?']} rows={component.training.map(r => [r.id, r.lengthCm, r.widthCm, r.widthCm === 3 ? 'yes · in inset' : 'no'])} />
  </div>;
}

export function GaussianReservedTestResult() {
  const state = reservedTestComparison();
  return <div className="gmm-reserved-result">
    <p><strong>The choice is already fixed: full K = 2 by validation.</strong> The test set answers the reserved comparison; it supplies no model-selection control.</p>
    <Drawing id="D48" name="A fixed validation winner loses to the baseline on this reserved split" max={800} height={390} description={`Higher mean log density is better. The selected full K = 2 scores ${f(state.selected.value)}; the full K = 1 baseline scores ${f(state.baseline.value)}. On the axis from −3.1 to −2.8, an arrow from baseline to selected points left and gives selected minus baseline ${f(state.difference)} nats per row.`}>
      {w => { const X = score => 48 + (score + 3.1) * (w - 85) / .3, baselineX = X(state.baseline.value), selectedX = X(state.selected.value); return <>
        <text x="20" y="28">Mean log density · higher →</text>
        <line x1={X(-3.1)} x2={X(-2.8)} y1="105" y2="105" stroke={MUTED} />
        {[-3.1, -3, -2.9, -2.8].map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1="100" y2="110" stroke={MUTED} /><text x={X(t)} y="140" textAnchor="middle">{f(t, 1)}</text></g>)}
        <Glyph x={selectedX} y={105} kind="diamond" color={FAMILY_IDENTITIES.full.color} fill={FAMILY_IDENTITIES.full.color} size={7} /><Glyph x={baselineX} y={105} color={FAMILY_IDENTITIES.full.color} size={7} />
        <path d={`M${baselineX},180 H${selectedX} m9,-6 l-9,6 l9,6`} fill="none" stroke={INK} />
        <text x="20" y="225">Selected − baseline:</text><text x="20" y="257">{f(state.difference)} nats / row</text>
        <text x="20" y="293" fill={FAMILY_IDENTITIES.full.color}>◆ selected full K = 2</text>
        <text x="20" y="325" fill={FAMILY_IDENTITIES.full.color}>○ baseline full K = 1</text>
        <text x="20" y="359" fill={MUTED}>Zoomed axis −3.1 to −2.8</text>
      </>; }}
    </Drawing>
    <Table caption="Reserved aggregate outcomes from iris_density.py" heads={['Model', 'Test mean log density (nats/row)']} rows={[[state.selected.id, f(state.selected.value)], [state.baseline.id, f(state.baseline.value)], ['Selected − baseline', f(state.difference)]]} />
    <p>The selected mixture is worse by <strong>{f(-state.difference)}</strong> nats per row on these 30 reserved IDs. Keep the validation choice. This split does not establish that mixtures are universally worse; it shows that added flexibility did not help this declared comparison.</p>
    <Table caption="All thirty per-row test outcomes, in split order" heads={['ID', 'Length / width (cm)', 'Log density', 'Component ID', 'Share 0', 'Share 1']} rows={state.rows.map(r => [r.id, `${r.lengthCm} / ${r.widthCm}`, f(r.logDensity), r.componentId, f(r.responsibilities[0]), f(r.responsibilities[1])])} />
  </div>;
}
