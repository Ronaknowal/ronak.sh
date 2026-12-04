import {useState} from 'react';
import {FlowLab,FlowControls,FlowReadout,flowNumber} from "../LessonFlow.jsx";
import {GaussianDrawing,GaussianQuantity} from "./GaussianScalarFigures.jsx";
import {GaussianTable} from "./GaussianTableRegion.jsx";
import {MixtureArrow,gaussianMixtureColours} from "./GaussianMixtureFigures.jsx";
import {savedPartition,savedQuery,operationRoles} from "./gaussian-inference-models.mjs";
import {MODEL_SELECTION_SAVED} from "./gaussian-model-selection-models.mjs";
const {left:LEFT,right:RIGHT,sum:SUM,ink:INK,reference:REFERENCE}=gaussianMixtureColours,componentColours=[LEFT,RIGHT];
const speciesColours=['#d9a8d5','#e6b786','#df8f9d'];
const number=(v,digits=9)=>v!==0&&Math.abs(v)<1e-7?v.toExponential(5).replace(/-/g,'−'):flowNumber(v,digits);
function SpeciesGlyph({species,x,y}) {
  const index=['setosa','versicolor','virginica'].indexOf(species),common={fill:'none',stroke:speciesColours[index],strokeWidth:2};
  return index===0?<rect x={x-5} y={y-5} width="10" height="10" {...common}/>:index===1?<path d={`M${x},${y-6} l6,12 h-12 Z`} {...common}/>:<path d={`M${x},${y-6} l6,6 l-6,6 l-6,-6 Z`} {...common}/>;
}

export function GaussianSavedPartition() {
  const state=savedPartition(),renamed=savedPartition(true);
  return <>
    <GaussianDrawing id="D49" title="The same thirty reserved IDs have a component partition and separate species annotations" width={850} height={width=>width<700?1770:1055} adaptive description={`Saved test outcomes only. Species counts ${state.speciesCounts.join(', ')}; component counts ${state.componentCounts.join(', ')}; contingency cells ${state.contingency.flat().join(', ')}; ARI ${number(state.ari)}. Species never entered fitting. Renaming already saved component columns preserves every observation pair.`}>
      {width=>{const narrow=width<700,columns=narrow?3:6,rowHeight=98,tableY=narrow?1250:755,conclusionY=tableY+(narrow?360:175);return <>
        <text x="20" y="25">Filled circle: saved component 0/1</text>
        <text x="20" y="55" fill={LEFT}>0 teal</text><text x="135" y="55" fill={RIGHT}>1 blue</text>
        {state.speciesOrder.map((name,k)=><g key={name}><SpeciesGlyph species={name} x={27} y={90+k*30}/><text x="45" y={96+k*30} fill={speciesColours[k]}>{k+1}. {name}: {state.speciesCounts[k]}</text></g>)}
        <text x="20" y="203">Species marks: annotation only</text>
        {state.rows.map((row,i)=>{const x=30+(i%columns)*(width-50)/columns,y=242+Math.floor(i/columns)*rowHeight;return <g key={row.id} data-partition-id={row.id} data-partition-component={row.component} data-partition-species={row.species}>
          <text x={x} y={y}>ID {row.id}</text><circle cx={x+9} cy={y+26} r="5" fill={componentColours[row.component]}/><text x={x+24} y={y+32} fill={componentColours[row.component]}>{row.component}</text><SpeciesGlyph species={row.species} x={x+9} y={y+57}/><text x={x+24} y={y+63}>{state.speciesOrder.indexOf(row.species)+1}</text>
        </g>;})}
        {[state,renamed].map((table,index)=>{const left=narrow?20:20+index*width/2,top=tableY+(narrow?index*185:0),colours=index?[RIGHT,LEFT]:componentColours;return <g key={index}>
          <text x={left} y={top}>{index?'Renamed saved IDs: 0 ↔ 1':'Original saved component names'}</text>
          <text x={left+155} y={top+35} fill={colours[0]}>0</text><text x={left+220} y={top+35} fill={colours[1]}>1</text>
          {table.contingency.map((row,k)=><g key={k}><text x={left} y={top+70+k*34}>{state.speciesOrder[k]}</text>{row.map((v,j)=><text key={j} x={left+155+j*65} y={top+70+k*34} fill={colours[j]} data-contingency-cell={`${index},${k},${j}`}>{v}</text>)}</g>)}
        </g>;})}
        <text x="20" y={conclusionY}>435 pairs · ARI {number(state.ari,6)}</text>
        <text x="20" y={conclusionY+35}>Renaming moves only names.</text>
        <text x="20" y={conclusionY+70}>Pairs and ARI are unchanged.</text>
        <text x="20" y={conclusionY+105}>No prediction is recomputed.</text>
      </>;}}
    </GaussianDrawing>
    <p>The filled component circles and outlined species shapes describe the same reserved IDs in two ways. The species legend assigns squares, triangles and diamonds to its three names; the small 1/2/3 beside each shape refers to that legend. Summing the contingency cells gives 6, 9 and 15 species observations, and 6 and 24 component assignments. Purely exchanging the names of the saved component columns changes neither pair membership nor ARI. It does not repeat argmax under permuted fitted parameters.</p>
  </>;
}

export function GaussianSavedQueryLab() {
  const [length,setLength]=useState(5.5),[width,setWidth]=useState(4.2),[reset,setReset]=useState(0),state=savedQuery(length,width);
  return <FlowLab id="gmm-d50" label="Change an unlabelled raw query under a fixed saved Gaussian mixture">
    <GaussianDrawing id="D50" title="An unlabelled query under the fixed training transform and two saved Gaussian components" width={850} height={600} description={`Separate unlabelled query ${number(length)}, ${number(width)} cm. Measured ID 34 stays at 5.5 by 4.2 cm with its test role. Standardized query ${state.standardized.map(v=>number(v,6)).join(', ')}; standardized log density ${number(state.logDensity,6)}; component shares ${state.terms.map(t=>number(t.share,6)).join(' and ')}. The NLL threshold 10 is illustrative and uncalibrated; no species prediction or fitting happens here.`}>
      {extent=>{const plotLeft=55,plotRight=extent-28,x=v=>plotLeft+(v-3)*(plotRight-plotLeft)/6,y=v=>323-(v-1)*46,barWidth=extent-70;return <>
        <text x="20" y="25">Fixed model and training transform</text>
        <text x="20" y="55">● ID 34 stays at 5.5 / 4.2 cm</text>
        <text x="20" y="85" fill={SUM}>◇ Query: no species, no role</text>
        <line x1={plotLeft} x2={plotRight} y1="323" y2="323" stroke={REFERENCE}/><line x1={plotLeft} x2={plotLeft} y1="139" y2="323" stroke={REFERENCE}/>
        {[3,5,7,9].map(v=><text key={v} x={x(v)} y="350" textAnchor="middle">{v}</text>)}
        {[1,3,5].map(v=><text key={v} x="39" y={y(v)+5} textAnchor="end">{v}</text>)}
        <text x="20" y="120">Sepal width / cm</text><text x="20" y="382">Sepal length / cm</text>
        <circle cx={x(5.5)} cy={y(4.2)} r="5" fill={INK}/><text x={x(5.5)+12} y={y(4.2)-12}>34</text>
        <path d={`M${x(length)},${y(width)-9} l9,9 l-9,9 l-9,-9 Z`} fill="none" stroke={SUM} strokeWidth="2" data-query-raw={`${length},${width}`}/>
        <text x="20" y="425">Component shares for the query</text>
        <rect x="35" y="440" width={barWidth*state.terms[0].share} height="17" fill={LEFT}/><rect x={35+barWidth*state.terms[0].share} y="440" width={barWidth*state.terms[1].share} height="17" fill={RIGHT}/>
        <text x="20" y="488" fill={LEFT}>0: {number(state.terms[0].share,6)}</text><text x="20" y="516" fill={RIGHT}>1: {number(state.terms[1].share,6)}</text>
        <text x="20" y="552">Log density {number(state.logDensity,6)}</text>
        <text x="20" y="582" fill={SUM}>NLL &gt; 10 rule: {state.illustrativeAction?'act':'no action'}</text>
      </>;}}
    </GaussianDrawing>
    <FlowControls key={reset}><GaussianQuantity name="Query sepal length / cm" value={length} onChange={setLength} min={3} max={9} step={0.1}/><GaussianQuantity name="Query sepal width / cm" value={width} onChange={setWidth} min={1} max={5} step={0.1}/><button type="button" onClick={()=>{setLength(5.5);setWidth(4.2);setReset(v=>v+1);}}>Reset</button></FlowControls>
    <FlowReadout>For the separate query <strong>{number(length)} / {number(width)} cm</strong>, standardized log density is <strong>{number(state.logDensity,6)}</strong>, NLL is <strong>{number(state.nll,6)}</strong>, and component shares are <strong>{number(state.terms[0].share,6)} / {number(state.terms[1].share,6)}</strong>. The measured ID 34 and the fitted parameters stay fixed.</FlowReadout>
    <GaussianTable caption="Training transform for the current query" headers={['Coordinate','Raw / cm','Training mean','Residual','Training scale','Standardized']}
      rows={['Length','Width'].map((name,k)=>[name,number(state.raw[k]),number(state.scaleMean[k],6),number(state.residual[k],6),number(state.scale[k],6),number(state.standardized[k],6)])}/>
    <GaussianTable caption={`Stable log-sum-exp: subtract the largest term ${number(state.maximum,6)}, exponentiate, add`} headers={['Component','Weight','Gaussian log height','+ log weight','Log weighted height','Shifted exp','Share']}
      rows={state.terms.map(term=>[term.id,number(term.weight,6),number(term.logDensity,6),number(term.logPrior,6),number(term.logWeightedDensity,6),number(term.shiftedExponential,6),number(term.share,6)])}/>
    <p>Shifted sum {number(state.denominator,6)}; its log plus the largest term gives log density {number(state.logDensity,6)} in standardized coordinates. Membership is not a species probability, and the illustrative NLL rule was not calibrated by the Iris collection.</p>
  </FlowLab>;
}

function ArrayDrawing({rows,x,y,width,colour=INK,digits=4}) {
  const columns=rows[0].length,cellWidth=width/columns;
  return <g><path d={`M${x+7},${y-18} H${x} V${y+(rows.length-1)*35+10} H${x+7} M${x+width-7},${y-18} H${x+width} V${y+(rows.length-1)*35+10} H${x+width-7}`} fill="none" stroke={REFERENCE}/>
    {rows.map((row,i)=>row.map((value,j)=><text key={`${i},${j}`} x={x+(j+0.5)*cellWidth} y={y+i*35} textAnchor="middle" fill={typeof colour==='function'?colour(j):colour}>{number(value,digits)}</text>))}
  </g>;
}

export function GaussianOperationRoles() {
  const state=operationRoles();
  return <><p>For generation, the categorical selector z chooses component k. The separate noise vector ε has two independent standard-normal coordinates, each with mean 0 and variance 1. The fixed ε coordinates below illustrate those draws. Select k first, then form x = μₖ + Lₖ ε using that component’s mean and covariance factor.</p>
  <GaussianDrawing id="D51" title="One fixed mixture supports density scoring, conditional membership, component decisions and categorical-first generation" width={850} height={2710} adaptive description={`A constructed batch of four separate unlabelled queries produces four log densities, scalar mean ${number(state.score)}, a 4 by 2 responsibility matrix and four argmax component IDs. A separate fixed categorical uniform and standard-normal-coordinate trace uses ε for its two-coordinate noise vector; z is the categorical component selector. Select component k first, then generate each row as μ_k + L_k ε. Constructed three-component rows .4/.35/.25 and .35/.4/.25 choose 0 then 1 although all shares are below 0.5. These are not Iris three-component predictions.`}>
    {width=>{const arrayWidth=Math.min(300,width-70),x=35;return <>
      <text x="20" y="25">Fixed saved state: 2 components</text><text x="20" y="55">Query batch: q = 4, d = 2</text>
      <text x="20" y="95">Raw query coordinates / cm</text>
      <ArrayDrawing rows={state.queries} x={x} y={135} width={arrayWidth}/>
      <MixtureArrow points={[[width/2,259],[width/2,284]]}/>
      <text x="20" y="315">Apply the same training transform</text>
      <ArrayDrawing rows={state.standardized} x={x} y={355} width={arrayWidth}/>
      <text x="20" y="508">These rows enter scoring.</text>
      <text x="20" y="555" fill={SUM}>score_samples → q log densities</text>
      <ArrayDrawing rows={state.scores.map(v=>[v])} x={x} y={595} width={arrayWidth}/>
      <MixtureArrow points={[[width/2,725],[width/2,750]]}/>
      <text x="20" y="785" fill={SUM}>score → their scalar mean</text>
      <text x="35" y="823" fill={SUM}>{number(state.score)}</text>
      <text x="20" y="888">predict_proba → 4 × 2 shares</text>
      <text x="90" y="921" fill={LEFT}>0</text><text x={35+arrayWidth*0.75} y="921" fill={RIGHT}>1</text>
      <ArrayDrawing rows={state.shares} x={x} y={957} width={arrayWidth} colour={j=>componentColours[j]}/>
      <MixtureArrow points={[[width/2,1086],[width/2,1111]]}/>
      <text x="20" y="1147">predict → largest share's ID</text>
      <ArrayDrawing rows={state.componentIds.map(v=>[v])} x={x} y={1187} width={arrayWidth}/>
      <text x="20" y="1344">Separate generation: sample(q)</text>
      <text x="20" y="1378">First a uniform u picks a source:</text>
      <text x="20" y="1412">0 if u &lt; {number(state.weights[0],4)}, else 1</text>
      {state.generated.map((row,i)=><text key={i} x="35" y={1452+i*31} fill={componentColours[row.componentId]}>u {row.u} → source {row.componentId}; ε [{row.z.join(', ')}]</text>)}
      <MixtureArrow points={[[width/2,1570],[width/2,1595]]}/>
      <text x="20" y="1630">Use source k: μₖ + Lₖ ε.</text>
      <ArrayDrawing rows={state.generated.map(r=>r.row)} x={x} y={1670} width={arrayWidth}/>
      <text x="20" y="1825">4 × 2 generated rows</text>
      <text x="20" y="1857">Constructed noise, not a study.</text>
      <text x="20" y="1890">Not an average of the means.</text>
      <text x="20" y="1940">A constructed K = 3 contrast</text>
      {state.constructedRows.map((row,i)=>{const y=1990+i*275,best=row.indexOf(Math.max(...row)),colours=[LEFT,RIGHT,'#c4a0e8'],barWidth=width-70,baseline=y+180,plotHeight=80;let offset=0;return <g key={i}>
        <text x="20" y={y}>Largest share selects component {best}.</text>
        {row.map((v,k)=>{const xx=35+offset*barWidth;offset+=v;return <g key={k}><rect x={xx} y={y+20} width={v*barWidth} height="16" fill={colours[k]}/><text x={35+k*(width-60)/3} y={y+70} fill={colours[k]}>ID {k}: {v}</text></g>;})}
        <line x1="35" x2={width-35} y1={baseline} y2={baseline} stroke={REFERENCE}/>
        <line x1="35" x2="35" y1={baseline-plotHeight} y2={baseline} stroke={REFERENCE}/>
        <text x="28" y={baseline-plotHeight+5} textAnchor="end">1</text><text x="28" y={baseline+5} textAnchor="end">0</text>
        <line x1="35" x2={width-35} y1={baseline-0.5*plotHeight} y2={baseline-0.5*plotHeight} stroke={REFERENCE} strokeDasharray="4 4"/>
        <text x={width-35} y={baseline-plotHeight-8} textAnchor="end">dotted: 0.5</text>
        {row.map((v,k)=><g key={k}><rect x={52+k*(width-80)/3} y={baseline-v*plotHeight} width="24" height={v*plotHeight} fill={colours[k]} data-individual-share={v}/><text x={64+k*(width-80)/3} y={baseline+24} textAnchor="middle">{k}</text></g>)}
        <text x="20" y={y+242}>A &gt; 0.5 rule would abstain.</text>
      </g>;})}
      <text x="20" y="2590">Bars: individual shares from 0</text>
      <text x="20" y="2625">Each bar uses a 0–1 scale.</text>
      <text x="20" y="2660">Dotted 0.5: a separate rule</text>
      <text x="20" y="2695">It is not the NLL &gt; 10 rule.</text>
    </>;}}
  </GaussianDrawing></>;
}

// Every reserved test row with its species annotation and saved outputs, rounded for reading.
export function SavedTestRows() {
  const iris=MODEL_SELECTION_SAVED.iris;
  return <GaussianTable caption="Reserved test rows: species annotation and saved model outputs (scikit-learn 1.9.1 fit)" headers={['Observed ID','Species annotation','Component ID','Standardized log density','Share 0','Share 1']}
    rows={iris.test_ids_in_order.map((id,i)=>[id,iris.test_labels[i],iris.test_component_labels[i],number(iris.test_log_density[i],6),number(iris.test_responsibilities[i][0],6),number(iris.test_responsibilities[i][1],6)])}/>;
}
