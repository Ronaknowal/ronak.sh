import React, { useId, useRef, useState } from 'react';
import { saved, comparison } from './saved-data.js';
import { Figure, Panels, Matrix, Bars, Plot, Point, Controls, Range, Select, Result, Table, colors } from './Drawing.jsx';
import { fmt } from './nmf-model.js';
export function savedRow(source) {
  const i = saved.test.findIndex(r => r.sourceRow === Number(source));
  if (i < 0) throw Error('Unknown saved source ID');
  const row = saved.test[i],
    w = saved.activations[i],
    parts = saved.dictionary.map((h, c) => h.map(v => v * w[c])),
    prediction = Array.from({
      length: 64
    }, (_, j) => parts.reduce((s, p) => s + p[j], 0));
  return {
    row,
    w,
    parts,
    prediction,
    observed: row.pixels.map(v => v / 16)
  };
}
const mse = (a, b) => a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0) / a.length;
export function Pixels({
  values,
  label,
  min = 0,
  max = 4,
  signed = false,
  selected,
  component,
  compact = false
}) {
  if (values.some(v => !Number.isFinite(v) || v < min - 1e-10 || v > max + 1e-10)) throw Error(`Image outside declared ruler: ${label}`);
  const [address, setAddress] = useState(selected ?? 0);
  const group = useRef(null), readout = useId(), instructions = useId();
  function inspectKey(event) {
    const rowStart = 8 * Math.floor(address / 8);
    const targets = {ArrowLeft: Math.max(rowStart, address - 1), ArrowRight: Math.min(rowStart + 7, address + 1),
      ArrowUp: address < 8 ? address : address - 8, ArrowDown: address >= 56 ? address : address + 8,
      Home: event.ctrlKey ? 0 : rowStart, End: event.ctrlKey ? 63 : rowStart + 7};
    if (Object.hasOwn(targets, event.key)) { event.preventDefault(); setAddress(targets[event.key]); }
  }
  const ticks = Array.from({length: 5}, (_, i) => min + i * (max - min) / 4);
  if (min < 0 && max > 0 && !ticks.includes(0)) ticks.push(0);
  ticks.sort((a,b)=>a-b);
  return <figure className="nmf-image"><p className="nmf-object-label" style={component !== undefined ? {
      color: colors[component]
    } : undefined}>{label}</p><div className="nmf-image-addresses"><div className="nmf-column-addresses" aria-hidden="true">{Array.from({length:8}, (_, c) => <span key={c}>{c}</span>)}</div><div className="nmf-row-addresses" aria-hidden="true">{Array.from({length:8}, (_, r) => <span key={r}>{r}</span>)}</div><div className="nmf-pixels" ref={group} role="group" aria-label={`${label}; eight rows, eight columns; feature index 8r+c`} aria-describedby={`${instructions} ${readout}`} tabIndex={0} onKeyDown={inspectKey} onClick={event => {
      const pixel = event.target.closest('[data-pixel-index]');
      if (pixel) { setAddress(Number(pixel.dataset.pixelIndex)); group.current.focus({preventScroll:true}); }
    }}>{values.map((v, j) => {
        const fraction = (v - min) / (max - min),
          grey = Math.round(12 + 230 * fraction),
          background = signed ? v < 0 ? `color-mix(in srgb, #ee8faf ${100 * Math.abs(v) / Math.abs(min)}%, #101923)` : `color-mix(in srgb, #7bb7ff ${100 * v / max}%, #101923)` : `rgb(${grey},${grey},${grey})`;
        return <span key={j} data-pixel-index={j} data-addressed={address === j ? '' : undefined} role="img" aria-label={`row ${Math.floor(j / 8)}, column ${j % 8}, F${j}: ${v}`} title={`r${Math.floor(j / 8)} c${j % 8} F${j}: ${v}`} style={{
          background,
        }} />;
      })}</div></div><p className="nmf-pixel-readout" id={readout} aria-live="polite" aria-atomic="true">Row {Math.floor(address/8)}, column {address%8} → F{address}: <output>{values[address]}</output></p><p className={compact ? 'nmf-sr-only' : 'nmf-ruler'} id={instructions}>Tap a cell, or focus the image and use arrow keys. Amber outline marks the inspected cell.</p><div className="nmf-pixel-ruler" role="img" aria-label={`Shared intensity ruler ${min} to ${max}`} style={{
      background: signed ? 'linear-gradient(to right,#ee8faf,#101923 50%,#7bb7ff)' : 'linear-gradient(to right,rgb(12,12,12),rgb(242,242,242))'
    }}>{ticks.map(tick => <span key={tick} className={`nmf-ruler-tick${tick === min ? ' nmf-ruler-tick--0' : tick === max ? ' nmf-ruler-tick--4' : ''}`} style={{left:`${100*(tick-min)/(max-min)}%`}}>{fmt(tick)}</span>)}</div>{!compact && <figcaption>Intensity ruler {min} → {max}{min < 0 ? ' · zero lies at its labelled numeric position' : ''}. {signed ? 'Rose negative; blue positive.' : 'Dark low, light high.'}</figcaption>}</figure>;
}
export function Dictionary() {
  return <Figure id="D42" caption="The saved k = 8, seed 19 dictionary contains eight complete 64-bin patterns, trained on 180 rows. Each panel has the same 0–4 per-unit pattern ruler. C1–C8 are display IDs for these eight stored rows, with no semantic source label."><div className="nmf-image-grid">{saved.dictionary.map((h, c) => <Pixels key={c} label={`C${c + 1} · saved pattern`} values={h} component={c} selected={c === 0 ? 35 : undefined} />)}</div><Matrix label="Magnified C1 address neighbourhood · row 4, column 3 is F35 = 8 × 4 + 3" values={[[saved.dictionary[0][27],saved.dictionary[0][28]],[saved.dictionary[0][35],saved.dictionary[0][36]]]} rows={['r3','r4']} columns={['c3','c4']} selected={[1,0]} color={colors[0]} /></Figure>;
}
export function SavedContribution() {
  const [source, setSource] = useState('242'),
    [component, setComponent] = useState('0'),
    [gain, setGain] = useState(1),
    s = savedRow(source),
    c = Number(component),
    part = s.parts[c].map(v => v * gain),
    other = s.prediction.map((v, j) => v - s.parts[c][j]),
    prediction = other.map((v, j) => v + part[j]),
    residual = s.observed.map((v, j) => v - prediction[j]);
  return <Figure id="D43" caption="The complete contribution is amount × all 64 pattern bins. Gain changes only this saved amount; all other addends stay fixed. This is an intervention in a saved decomposition, without refitting."><div className="nmf-image-grid"><Pixels compact label={`Source ${source} · observed digit ${s.row.digit}`} values={s.observed} /><Pixels compact label={`C${c + 1} · per-unit pattern`} values={saved.dictionary[c]} component={c} /><Pixels compact label={`C${c + 1} · weighted addend`} values={part} component={c} /><Pixels compact label="Current complete reconstruction" values={prediction} /><Pixels compact label="Observed minus reconstruction" values={residual} min={-4} max={4} signed /></div><Controls onReset={() => {
      setSource('242');
      setComponent('0');
      setGain(1);
    }}><Range label="Selected amount gain" value={gain} onChange={setGain} max={2} step={.1} /><Select label="Component" value={component} onChange={setComponent} options={s.w.map((_, i) => ({
        value: String(i),
        label: `C${i + 1}`
      }))} /><Select label="Saved source ID" value={source} onChange={setSource} options={['242', '256']} /></Controls><Result>Source {source}, C{c + 1}: saved amount {fmt(s.w[c])}, edited amount {fmt(gain * s.w[c])}, contribution sum {fmt(part.reduce((a, b) => a + b, 0))}, MSE {fmt(mse(s.observed, prediction))}. {s.w[c] === 0 ? 'This saved amount is zero; its intervention remains a genuine zero-change case.' : gain === 0 ? 'Only the selected complete addend is removed.' : 'No fit or other amount changes.'}</Result><Bars label="Saved amounts · stable component IDs" values={s.w} ids={s.w.map((_, i) => `C${i + 1}`)} component max={1} /><p className="nmf-ruler">Tap a cell, or focus an image and use the arrow keys; the amber outline marks the inspected cell. Grey images run dark (low) to light (high) on the ruler under each; signed residual images run rose (negative) to blue (positive).</p></Figure>;
}
export function SavedRanking() {
  const s = savedRow(256),
    totals = s.parts.map(p => p.reduce((a, b) => a + b, 0)),
    maxTotal = Math.max(...totals);
  return <Figure id="D44" caption="Source 256 has largest raw coefficient C7 but largest total contributed intensity C8. Per-bin addends, rather than coefficients alone, determine the image. Sixteen of the 60 reserved rows have different rankings."><Panels><Bars label="Saved amounts · factor units" values={s.w} ids={s.w.map((_, i) => `C${i + 1}`)} component max={1} /><Bars label="Total addend intensity · summed 64 bins" values={totals} ids={s.w.map((_, i) => `C${i + 1}`)} component max={8} /><Pixels label="C7 weighted pattern" values={s.parts[6]} component={6} /><Pixels label="C8 weighted pattern" values={s.parts[7]} component={7} /></Panels><Table caption="Exact saved ranking values" headers={['Component', 'Amount', 'Total intensity']} rows={s.w.map((v, i) => [`C${i + 1}`, v, totals[i]])} /></Figure>;
}
export function Removal() {
  const [removedFraction, setRemovedFraction] = useState(0),
    s = savedRow(256),
    part = s.parts[7],
    removed = part.map(v => removedFraction * v),
    current = s.prediction.map((v, j) => v - removed[j]);
  return <Figure id="D45" caption="Remove or restore the complete C8 addend from source 256 with all other amounts fixed. This is the displayed decomposition's counterfactual, not retraining. Source 242's saved C8 amount is zero, so its analogous removal changes nothing."><div className="nmf-image-grid"><Pixels compact label="Source 256 observed" values={s.observed} /><Pixels compact label="Saved reconstruction" values={s.prediction} /><Pixels compact label="C8 addend actually removed · r × complete addend" values={removed} component={7} /><Pixels compact label="Current reconstruction" values={current} /><Pixels compact label="Current signed residual" values={s.observed.map((v, j) => v - current[j])} min={-4} max={4} signed /></div><Controls onReset={() => setRemovedFraction(0)}><Range label="Fraction of C8 amount removed r" value={removedFraction} onChange={setRemovedFraction} max={1} step={.1} /></Controls><Result>Removal fraction r={fmt(removedFraction)}; MSE {fmt(mse(s.observed, current))}. Before removal {fmt(mse(s.observed, s.prediction))}; fully removed {fmt(mse(s.observed, s.prediction.map((v, j) => v - part[j])))}. Removed total intensity {fmt(removed.reduce((a, b) => a + b, 0))}.</Result><p className="nmf-ruler">Tap a cell, or focus an image and use the arrow keys; the amber outline marks the inspected cell. Grey images run dark (low) to light (high) on the ruler under each; signed residual images run rose (negative) to blue (positive).</p></Figure>;
}
export function Partitions() {
  const arrow = useId().replaceAll(':', '');
  const roles = [
    {key:'train', label:'Training', color:colors[0]},
    {key:'validation', label:'Validation', color:colors[3]},
    {key:'test', label:'Reserved', color:'#e7b54a'},
  ];
  const box = (x, y, w, lines, color) => <g key={`${x}-${y}`}><rect x={x} y={y} width={w} height="50" rx="4" fill="none" stroke={color ?? 'currentColor'} strokeOpacity={color ? 1 : .55} />{lines.map((line, i) => <text key={i} x={x + 10} y={y + 21 + i * 19} fill={i === 0 && color ? color : 'currentColor'}>{line}</text>)}</g>;
  return <Figure id="D46" caption="Source IDs and digit labels are metadata, separate from the 64 fitting columns. The /16 measurement ruler is fixed. Only training rows fit dictionaries; validation compares candidates and reserved rows use transforms with H held fixed. The data carry no writer IDs.">
    <div className="nmf-split-masks" role="group" aria-label="The three disjoint source-row masks">
      {roles.map(role => <div key={role.key}>
        <p className="nmf-object-label" style={{color:role.color}}>{role.label} · {comparison.sourceIDs[role.key].length} source rows</p>
        <div className="nmf-source-mask" aria-label={`${role.label}; one tick per source row`}>
          {comparison.sourceIDs[role.key].map(id => <span key={id} style={{backgroundColor:role.color}} title={`Source ${id}`} />)}
        </div>
      </div>)}
    </div>
    <svg className="nmf-partition-dependencies" viewBox="0 0 312 568" role="img" aria-label="Training X with 180 rows fits W and H once. The one stored H feeds both the validation and the reserved transform from above; each held X enters its own transform from the left. Neither held set points back into fit.">
      <defs><marker id={arrow} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor" /></marker></defs>
      {box(10, 8, 190, ['X training: 180 × 64', 'pixel /16 units'], colors[0])}
      {box(10, 86, 190, ['fit once', 'W training and H'])}
      {box(10, 164, 190, ['one stored H: 8 × 64', 'k = 8, seed 19'])}
      {box(10, 250, 120, ['X validation', '60 × 64'], colors[3])}
      {box(145, 250, 140, ['transform', 'H fixed; solve W'])}
      {box(105, 320, 180, ['W validation: 60 × 8', 'compare candidates'], colors[3])}
      {box(10, 400, 120, ['X reserved', '60 × 64'], '#e7b54a')}
      {box(145, 400, 140, ['transform', 'H fixed; solve W'])}
      {box(105, 470, 180, ['W reserved: 60 × 8', 'final error only'], '#e7b54a')}
      <g fill="none" stroke="currentColor" strokeWidth="1.8" markerEnd={`url(#${arrow})`}>
        <path d="M105 58V84" /><path d="M105 136V162" />
        <path d="M200 189H215V246" /><path d="M215 189H302V384H215V396" />
        <path d="M130 275H141" /><path d="M130 425H141" />
        <path d="M215 300V316" /><path d="M215 450V466" />
      </g>
      <g fill="currentColor">
        <text x="20" y="236">same H reused; no refit</text>
        <text x="10" y="540">Arrows carry arrays or fitted state.</text>
        <text x="10" y="558">Only the training route enters fit.</text>
      </g>
    </svg>
    <Matrix label="The stored H reused by both held routes · eight patterns, 64 bins each" values={saved.dictionary} rows={saved.dictionary.map((_,i)=>`C${i+1}`)} componentRows excerptColumns={8} />
    <Panels><Matrix label="Reserved metadata · never fitting features" values={[[242, 8], [256, 0]]} columns={['Source ID', 'Digit label']} /><Matrix label="Reserved fitting features · first two of 60 rows" values={saved.test.slice(0, 2).map(r => r.pixels.map(v => v / 16))} rows={['Source 242', 'Source 256']} excerptColumns={8} /><Matrix label="Saved transform amounts · first two of 60 reserved rows" values={saved.activations.slice(0,2)} rows={['Source 242','Source 256']} columns={saved.dictionary.map((_,i)=>`C${i+1}`)} componentColumns max={1} /></Panels>
    <p>The dependency drawing follows the k = 8, seed 19 inspection fit. Candidate comparison repeats the same train-only boundary for each candidate; the lowest validation error belongs to k = 16, seed 7. The H above is saved data from that fit, not a fit run in your browser. The validation outputs are drawn by shape only; their row values are not listed here.</p>
    {Object.entries(comparison.sourceIDs).map(([role, ids]) => <div key={role}><p className="nmf-object-label">All {role === 'test' ? 'reserved' : role} source IDs · {ids.length} rows</p><p>{ids.join(', ')}</p></div>)}
  </Figure>;
}
export function Candidates() {
  return <Figure id="D47" caption="Every fitted training/validation pair is shown without interpolated fits or error bars. Seed 7 uses circles, seed 19 diamonds; blue training and rose validation share a zero-origin 0–.08 MSE ruler. Validation minimum 16/7 and inspectable 8/19 are different roles."><Plot label="All eight candidates" xmax={16} xticks={[1, 4, 8, 16]} ymax={.08} xlabel="component count k" ylabel="MSE">{map => <>{saved.runs.flatMap(r => [['trainMse', colors[0]], ['validationMse', colors[1]]].map(([key, color]) => {
          const p = map([r.k, r[key]]);
          return r.seed === 7 ? <circle key={r.k + key + r.seed} cx={p[0]} cy={p[1]} r="4" fill={color}><title>{`k${r.k} seed ${r.seed} ${key} ${r[key]}`}</title></circle> : <path key={r.k + key + r.seed} d={`M${p[0]} ${p[1] - 5}l5 5l-5 5l-5-5Z`} fill="none" stroke={color}><title>{`k${r.k} seed ${r.seed} ${key} ${r[key]}`}</title></path>;
        }))}</>}</Plot><p>Direct mark identities: {saved.runs.map(r => `${r.seed === 7 ? '○' : '◇'} k = ${r.k}, seed ${r.seed}`).join('; ')}. Validation minimum is ○ k = 16, seed 7; fixed inspection is ◇ k = 8, seed 19. Near-identical runs overlap at their actual coordinates.</p><Table caption="All candidate values and iteration counts" headers={['k', 'Seed', 'Training MSE', 'Validation MSE', 'Iterations']} rows={saved.runs.map(r => [r.k, r.seed, r.trainMse, r.validationMse, r.iterations])} /></Figure>;
}
export function MatchedComparison() {
  return <Figure id="D48" caption="The eight-component aggregate errors stay separate from this predeclared rank 6, seed 23 comparison. Its images are saved predictions for sources 242 and 256, on the same signed −.25…1.25 ruler with no clipping. No PCA8 images are shown because those factors were never saved."><Bars label="Eight-component reserved means · MSE 0–.08" values={[saved.baselines.meanTestMse, saved.baselines.pcaTestMse, saved.baselines.nmfTestMse]} ids={['Mean', 'PCA8', 'NMF8']} max={.08} /><Table caption="Eight-component aggregate MSE" headers={['Representation', 'MSE']} rows={Object.entries(saved.baselines)} /><p className="nmf-object-label">Predeclared six-coordinate study · rank 6, seed 23</p>{comparison.selected.map(row => <div key={row.source_row}><p>Reserved source {row.source_row}, digit {row.label} · fixed 64-bin/16 units</p><div className="nmf-image-grid">{['observed', 'mean', 'PCA6', 'NMF6'].map(key => <Pixels key={key} label={key} values={row[key]} min={-.25} max={1.25} />)}</div><Table caption={`Source ${row.source_row} row MSE`} headers={['Representation', 'MSE']} rows={['mean', 'PCA6', 'NMF6'].map(key => [key, mse(row.observed, row[key])])} /></div>)}<Table caption="Rank 6, seed 23 · all 60 reserved MSE" headers={['Representation', 'MSE']} rows={Object.entries(comparison.testMSE)} /><p>Training 180, validation 60, reserved 60. NMF nndsvda, CD/Frobenius, zero alphas, tolerance 1e−6, cap 3000; 229 iterations, no warnings, cap not reached. Selection on reserved rows: no. PCA range [{comparison.predictionRanges.PCA6.join(', ')}]. Negative values retain their signed position on the shared ruler.</p></Figure>;
}
export function PixelAddress() {
  const s = savedRow(242);
  return <Figure id="D49" caption="The k = 8 inspection keeps the measurement address and units explicit. Row 4, column 3 maps to F35 by 8r+c; raw 16 becomes 1 under the known/16 ruler, while the prediction can exceed 1."><Panels><Pixels label="Source 242 · raw measurement /16" values={s.observed} selected={35} /><Pixels label="Saved NMF8 reconstruction" values={s.prediction} selected={35} /><Matrix label="Address trace" values={[[4, 3, 35, 16, 1, s.prediction[35]]]} rows={['Source 242']} columns={['Row', 'Column', 'F', 'Raw', 'Raw/16', 'NMF8 prediction']} /></Panels><p>Source 242/F35 prediction {fmt(s.prediction[35])}. Separately, source 256's saved NMF8 maximum is F26={fmt(savedRow(256).prediction[26])}. These are not the six-coordinate study.</p></Figure>;
}
