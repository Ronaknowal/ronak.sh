import { useState } from 'react';
import { FlowReadout } from '../LessonFlow.jsx';
import { Drawing, Lifelines, QuantityControl, RiskMembers, CurvePlot, MassStrip, Operation, Arrow, Value, NumberBars, colors, formatNumber as n } from './SurvivalPrimitives.jsx';
import { METRIC_ROWS,concordanceFixture,horizonRows,weightedLosses,knownObservationBranches,integratedLoss } from './metric-models.js';

export function ConcordancePairsFigure() {
  const [score,setScore]=useState(2),model=concordanceFixture(score);
  return <Drawing id="D34a" label="Concordance counts only observable endpoint comparisons">
    <Lifelines rows={model.rows.map(row=>({...row,note:`${row.event?'Failure':'Censor'} at ${row.time}; risk score ${n(row.score)}`}))} max={4} ticks={[0,1,2,4]}/>
    <QuantityControl label="M2 risk score" value={score} onChange={setScore} min={0} max={4} step={.1} reset={()=>setScore(2)}/>
    <FlowReadout><strong>{n(model.credit)} credits / {model.count} comparable pairs = {n(model.concordance)}</strong>. At the starting score 2, the M2/M3 score tie contributes half, giving 0.9. Increasing risk score means predicting an earlier event.</FlowReadout>
    <div className="survival-metric-pairs">{model.pairs.map(pair=><div key={pair.a.id+pair.b.id}><strong>{pair.a.id} ↔ {pair.b.id}</strong><span>{pair.credit===null?'Not comparable: the earlier endpoint is censored':`${pair.event.id} is the observed earlier event${pair.event.time===pair.other.time?' (equal-time censor convention)':''}`}</span><strong>{pair.credit===null?'Excluded':`Credit ${pair.credit}`}</strong></div>)}</div>
  </Drawing>;
}

export function FenwickConcordanceFigure() {
  return <Drawing id="D34b" label="A descending endpoint scan asks prefix counts rather than every pair">
    <div className="survival-suffix-scan"><div><strong>Day 4</strong><span>M4 queries the empty pool, then enters at score 0.</span></div><div><strong>Day 2</strong><span>Insert censored M2 at score 2 before querying failing M3 at score 2. Then insert M3.</span></div><div><strong>Day 1</strong><span>M1 at score 3 finds three lower-score competitors.</span></div></div>
    <div className="survival-dp-cells">{[{score:0,count:1},{score:2,count:1},{score:3,count:0}].map(row=><div key={row.score}><span>Score coordinate {row.score}</span><strong>{row.count}</strong><span>before M3's query</span></div>)}</div>
    <div className="survival-fenwick-tree" role="group" aria-label="Fenwick nodes over score coordinates 1 to 3"><div style={{gridColumn:'1'}}><span>Node 1</span><span>covers 1</span><strong>1</strong></div><div style={{gridColumn:'1 / 3'}}><span>Node 2</span><span>covers 1–2</span><strong>2</strong></div><div style={{gridColumn:'3'}}><span>Node 3</span><span>covers 3</span><strong>0</strong></div></div>
    <p>Each node sits under the score coordinates it covers, so node 2 spans coordinates 1 and 2.</p>
    <Operation><Value label="M3 lower count">1</Value><Arrow label="plus half × equal count"/><Value label="M3 credit">1 + ½ × 1 = 1.5</Value><Arrow label="plus M1's three credits"/><Value label="Total">4.5 / 5</Value></Operation>
    <p>A node covers the interval ending at its index with length given by its lowest set bit. For index 6 (binary 110), that interval is 5–6; the next prefix node is index 4 (100), covering 1–4. These are index ranges, not extra subjects.</p>
  </Drawing>;
}

export function HorizonClassificationFigure() {
  const [horizon,setHorizon]=useState(3),rows=horizonRows(horizon);
  return <Drawing id="D35" label="The observation determines whether a horizon outcome is known">
    <Lifelines rows={rows} max={4} ticks={[0,1,2,4]} cursor={horizon}/>
    <div className="survival-metric-pairs">{rows.map(row=><div key={row.id}><strong>{row.id}: {row.role}</strong><span>{row.target===null?'No observable binary target':`I(T > u) = ${row.target}`}</span></div>)}</div>
    <QuantityControl label="Evaluation horizon" value={horizon} onChange={setHorizon} min={0} max={4} reset={()=>setHorizon(3)} unit="days"/>
    <FlowReadout>{rows.filter(row=>row.role==='case').length} observed cases and {rows.filter(row=>row.role==='control').length} controls. {rows.filter(row=>row.target===null).length} records do not supply this binary outcome. Exactly censored at the horizon is excluded under this declared convention.</FlowReadout>
  </Drawing>;
}

export function CensorWeightedLossFigure() {
  const [forecast,setForecast]=useState(.6),model=weightedLosses(forecast),branches=knownObservationBranches(forecast);
  return <Drawing id="D36" label="Inverse observation weights reconstruct a known population loss">
    <p className="survival-ctree-legend">Each leaf records Y = min(T, C) and δ = 1 if T ≤ C; its day-5 target I(T &gt; 5) is known only when that record settles it, and “target ?” marks a path whose record cannot.</p>
    <div className="survival-ctree" role="group" aria-label="Known population law: lifetime branches T = 2 (0.4) and T = 8 (0.6), each splitting into follow-up limits C = 3 and C = 10 (0.5 each)">
      <div className="survival-ctree-root"><strong>Known law</strong><span>T and C independent</span></div>
      <svg className="survival-ctree-fork" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M50,0 V4 M25,4 H75 M25,4 V10 M75,4 V10" fill="none" stroke="#999" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg>
      <div className="survival-ctree-columns">{[2,8].map(life=><div key={life} className="survival-ctree-column" style={{'--law-color':life===2?colors.event:colors.survivor}}>
        <div className="survival-ctree-life"><strong>T = {life}</strong><span>prob. {life===2?'0.4':'0.6'}</span></div>
        <ul>{branches.filter(row=>row.life===life).map(row=><li key={row.follow} className="survival-ctree-leaf" data-law-leaf={`${row.life}-${row.follow}`}>
          <strong>C = {row.follow}</strong><span>prob. 0.5</span>
          <span>mass {n(row.mass)}</span>
          <span><span className="survival-nowrap">Y = {row.observedTime},</span> <span className="survival-nowrap">δ = {row.event?1:0}</span></span>
          <span>{row.target===null?'target ?':`target ${row.target}`}</span>
          <span>{row.chance===null?'not scored':`chance ${n(row.chance)}`}</span>
        </li>)}</ul>
      </div>)}</div>
    </div>
    <QuantityControl label="Day-5 survival forecast" value={forecast} onChange={setForecast} min={0} max={1} step={.01} reset={()=>setForecast(.6)}/>
    <div className="survival-path-tiles" role="group" aria-label={`Loss terms at forecast p = ${n(forecast)}, one tile per path of the tree above`}>{branches.map(row=><div key={`${row.life}-${row.follow}`} style={{'--law-color':row.life===2?colors.event:colors.survivor}}><strong>T {row.life}, C {row.follow}</strong><span>loss {row.loss===null?'none':n(row.loss)}</span><span>weighted {row.contribution===null?'excluded':n(row.contribution)}</span></div>)}</div>
    <NumberBars rows={[{label:'Full-law error',value:model.full},{label:'Known-G IPCW',value:model.ipcw,color:colors.computed},{label:'Complete case',value:model.completeCase,color:'#df9e77'},{label:'Censor as failure',value:model.censorAsFailure,color:colors.danger}]} max={1}/>
    <FlowReadout>Full-law error 0.4 × {n(forecast)}² + 0.6 × (1 − {n(forecast)})² = <strong>{n(model.full)}</strong> = weighted sum {branches.filter(row=>row.contribution!==null).map(row=>n(row.contribution)).join(' + ')}. Weight 2 on the observed survivor mass 0.3 restores its population mass 0.6.</FlowReadout>
    <p>The connected branches are a given probability law, not four sampled records. In the observed-target sum, the unknown path supplies no target or weighted term; its loss is not replaced by zero.</p>
  </Drawing>;
}

export function ReverseKmFigure() {
  const rows=[{id:'F1',time:1,event:true},{id:'C1',time:1,event:false},{id:'F3',time:3,event:true},{id:'C4',time:4,event:false}];
  return <Drawing id="D37" label="At a tied failure and censor clock, reverse KM removes the failure first">
    <Lifelines rows={rows} max={4} ticks={[0,1,3,4]}/>
    <div className="survival-columns"><RiskMembers rows={rows} eventIds={['F1']} caption="Incoming day-1 roster: four; F1 is the genuine failure"/><RiskMembers rows={rows.slice(1).map(row=>({...row,color:row.id==='C1'?colors.computed:colors.observed}))} caption="Remove F1 first: C1 is the one logging endpoint among three"/></div>
    <Operation><Value label="Just before day 1">4 subjects</Value><Arrow label="remove the observed failure first"/><Value label="Censor-risk denominator">3</Value><Arrow label="one censor loss"/><Value label="Observation survivor">1 − 1/3 = 2/3</Value></Operation>
    <NumberBars rows={[{label:'Declared reverse-KM step',value:2/3},{label:'Naive flag flip with all four in risk set',value:3/4,color:colors.danger}]} max={1}/>
    <Operation><Value label="One day-1 logging endpoint among three">G factor = 1 − 1/3</Value><Arrow label="multiply previous G = 1"/><Value label="Post-step G(1)">2/3</Value><Arrow label="locate the filled endpoint below"/></Operation>
    <CurvePlot lines={[{points:[[0,1],[1,1],[1,2/3],[3,2/3],[4,2/3],[4,0]],color:colors.computed,label:'Observation survival G: event-first, right-continuous'}]} xMax={4} xTicks={[0,1,3,4]} yTicks={[0,2/3,1]} yLabel="observation survival G(t)" points={[[1,1,colors.computed,'open'],[1,2/3,colors.computed],[3,2/3,colors.computed],[4,2/3,colors.computed,'open'],[4,0,colors.computed]]}/>
    <div className="survival-area-products"><div><span>Before day 1</span><strong>G = 1</strong></div><div><span>At day 1 through just before 4</span><strong>G = 2/3</strong></div><div><span>Exactly day 4</span><strong>G = 0 · inverse unavailable</strong></div></div>
    <p>Filled points give the declared right-continuous endpoint values; open points show the height just before a drop. F3's genuine failure at day 3 changes the eligible roster but makes no censor-survival drop. At day 4, C4 is the last observation endpoint: one of one makes G zero. The curve stops there; it supplies no additional recording evidence beyond day 4.</p>
  </Drawing>;
}

export function ObservationSupportFigure() {
  const [chance,setChance]=useState(.5),model=weightedLosses(.6,chance);
  return <Drawing id="D38a" label="Rarely observed outcomes have large inverse contributions and unstable loss estimates">
    <MassStrip label="Population probability mass" segments={[{label:'Early event',value:.4,color:colors.event},{label:'Long survivor observed',value:model.survivingRecordedMass},{label:'Long survivor unobserved',value:.6-model.survivingRecordedMass,color:'#777'}]}/>
    <Operation><Value label="Recorded survivor mass">0.6 × {n(chance)} = {n(model.survivingRecordedMass)}</Value><Arrow label="× inverse-weighted loss"/><Value label="Contribution per observed survivor">{chance>0?`0.16 / ${n(chance)} = ${n(model.survivingContribution)}`:'Unavailable: G = 0'}</Value><Arrow/><Value label="Expected survivor contribution">{chance>0?'0.096':'Not identified from these observations'}</Value></Operation>
    <QuantityControl label="Long-follow-up chance" value={chance} onChange={setChance} min={0} max={1} step={.05} reset={()=>setChance(.5)}/>
    <FlowReadout>{chance>0?`Expected total IPCW loss stays ${n(model.ipcw)}, but the single-record variance is ${n(model.variance)}.`:'No long survivors can be observed. The inverse-weight calculation is unavailable; knowing the stipulated population law does not restore observed support.'} Starting recording chance: 0.5.</FlowReadout>
  </Drawing>;
}

export function ConditionalObservationFigure() {
  return <Drawing id="D38b" label="A pooled observation law can misweight groups with different follow-up chances">
    <div className="survival-columns">{[{name:'A',survival:.8,record:.2},{name:'B',survival:.2,record:.8}].map(group=><div key={group.name}><MassStrip label={`Group ${group.name}: half the population`} segments={[{label:'Day-5 survivors',value:group.survival},{label:'Earlier failures',value:1-group.survival,color:colors.event}]}/><Operation><Value label="Survivor observation chance">{group.record}</Value><Arrow label="recorded survivor mass"/><Value label="Within this group">{n(group.survival*group.record)}</Value></Operation><p>At forecast 0.6, the true expected loss is {n((1-group.survival)*.36+group.survival*.16)}.</p></div>)}</div>
    <NumberBars rows={[{label:'Full and group-conditional IPCW loss',value:.26},{label:'Pooled G = 0.5 loss',value:.2312,color:colors.danger}]} max={.4}/>
    <p>Both groups leave the same recorded survivor mass 0.16, yet represent different original survivor masses. Weight by the relevant conditional observation chance, not by a pooled value chosen because it is easier.</p>
  </Drawing>;
}

export function UnoPairWeightFigure() {
  return <Drawing id="D39a" label="A comparable pair requires observation of both members at the earlier event">
    <div className="survival-probability-tree"><div><strong>M1, earlier event at 1</strong><span>3 comparable pairs; all receive credit 1</span><span>G(1) = 1</span><strong>Pair weight 1</strong></div><div><strong>M3, earlier event at 2</strong><span>2 pairs; credits 1/2 and 1</span><span>G(2) = 3/4</span><strong>Pair weight 1/(3/4)² = 16/9</strong></div></div>
    <Operation><Value label="Weighted credit">3 + (1/2 + 1)×16/9 = 51/9</Value><Arrow label="divide by weighted pair count"/><Value label="Weighted denominator">3 + 2×16/9 = 59/9</Value><Arrow/><Value label="Uno-type estimate">51/59 = {n(51/59)}</Value></Operation>
    <p>The earlier event must be strictly before the declared truncation τ = 4. The squared observation term belongs to this pair target; it is not the single-outcome Brier weight.</p>
  </Drawing>;
}

export function HorizonRocFigure() {
  return <Drawing id="D39b" label="A horizon ROC compares cases by that horizon against subjects known to survive beyond it">
    <Lifelines rows={METRIC_ROWS.map(row=>({...row,note:`Risk ${row.id==='M4'?2.5:row.score}; ${row.id==='M2'?'unknown':'observable'} at day 2.5`}))} max={4} ticks={[0,1,2.5,4]} cursor={2.5}/>
    <div className="survival-score-rows"><div><Value label="Case M1">score 3; weight 1</Value><Value label="Case M3">score 2; weight 4/3</Value><Value label="Control M4">score 2.5</Value></div></div>
    <CurvePlot lines={[{points:[[0,0],[0,3/7],[1,3/7],[1,1]],label:'Weighted cumulative/dynamic ROC'}]} xMax={1} xLabel="false-positive fraction" yLabel="weighted true-positive fraction" rectangles={[{start:0,end:1,height:3/7}]}/>
    <p>The area is 3/7. At the earlier horizon 1.5, only M1 is a case and its higher score gives area 1. A changing horizon changes the question and eligible case/control membership.</p>
  </Drawing>;
}

export function NearTieBlocksFigure() {
  return <Drawing id="D39c" label="Adjacent score grouping can connect endpoints that are not pairwise tied">
    <div className="survival-near-ties"><span>Score 0</span><span className="survival-near-edge">← difference .75 →</span><span>Score .75<br/>unscored middle record</span><span className="survival-near-edge">← difference .75 →</span><span>Score 1.5</span></div>
    <p>At tolerance 1, adjacent grouping joins all three into one threshold block. The endpoint difference 1.5 is nevertheless greater than 1.</p>
    <Operation><Value label="Case at score 0 vs control at 1.5">Exact ordering: area 0</Value><Arrow label="adjacent block convention"/><Value label="Both grouped together">Area 1/2</Value></Operation>
    <p>The middle row can connect the block without contributing case/control mass. Tie tolerance and grouping rules must match before comparing libraries.</p>
  </Drawing>;
}

export function IntegratedBrierFigure() {
  const [index,setIndex]=useState(2),model=integratedLoss(index),times=[2,4,8],end=times[index];
  return <Drawing id="D40a" label="Integrate supported error values over their actual time widths">
    <CurvePlot lines={[{points:[[2,.2],[4,.4],[8,.1]],label:'Named grid values, connected for trapezoidal integration'}]} xMin={2} xMax={8} xTicks={[2,4,8]} yMax={.5} yLabel="Brier score" cursor={end} points={[[2,.2],[4,.4],[8,.1]]} areas={model.pieces.map(row=>({points:[[row.start,0],[row.start,row.left],[row.end,row.right],[row.end,0]]}))}/>
    <div className="survival-area-products">{model.pieces.map(row=><div key={row.start}><span>Days {row.start}–{row.end}</span><span>width {row.end-row.start} × mean height {n((row.left+row.right)/2)}</span><strong>area {n(row.area)}</strong></div>)}</div>
    <QuantityControl label="Upper grid index" value={index} onChange={setIndex} min={0} max={2} step={1} integer reset={()=>setIndex(2)}/>
    <FlowReadout>{model.value===null?'A single time point has zero interval width; the integrated average is unavailable.':`Area ${n(model.area)} / interval width ${end-2} = ${n(model.value)}.`} The starting interval is days 2 through 8, not 0 through 8. Equal averaging of the three values would ignore their spacing.</FlowReadout>
  </Drawing>;
}

export function ProbabilityErrorFigure() {
  return <Drawing id="D40b" label="Ranking and calibrated probabilities answer different questions">
    <MassStrip label="Known day-5 population" segments={[{label:'Event free',value:.6},{label:'Failed',value:.4,color:colors.event}]}/>
    <NumberBars rows={[{label:'Forecast 0.6: irreducible loss',value:.24},{label:'Forecast 0.9: same noise plus 0.09 mismatch',value:.33,color:colors.computed}]} max={.4}/>
    <Operation><Value label="Population uncertainty">0.6×0.4 = 0.24</Value><Arrow label="plus (forecast − 0.6)²"/><Value label="At forecast 0.9">0.24 + 0.09 = 0.33</Value></Operation>
    <p>A ranking score can preserve order while giving badly scaled probabilities. A probability-loss report inspects a different property from concordance.</p>
  </Drawing>;
}
