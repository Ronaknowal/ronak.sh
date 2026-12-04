import {useState} from 'react';
import {FlowLab,FlowControls,FlowSlider,FlowReadout,flowNumber} from "../LessonFlow.jsx";
import {GaussianDrawing} from "./GaussianScalarFigures.jsx";
import {GaussianTable} from "./GaussianTableRegion.jsx";
import {MixtureArrow,gaussianMixtureColours} from "./GaussianMixtureFigures.jsx";
import {distanceMembership,hardSoftCentreUpdate} from "./gaussian-distance-models.mjs";
const {left:LEFT,right:RIGHT,sum:SUM,ink:INK,reference:REFERENCE}=gaussianMixtureColours,colour=[LEFT,RIGHT];
const number=v=>v!==0&&Math.abs(v)<1e-7?v.toExponential(6).replace(/-/g,'−'):flowNumber(v,9);

export function GaussianDistanceMembershipLab() {
  const [query,setQuery]=useState(1),[variance,setVariance]=useState(1),state=distanceMembership(query,variance);
  return <FlowLab id="gmm-d55" label="Move a query and change a fixed shared variance to see its distance-based membership">
    <GaussianDrawing id="D55" title="Squared distance penalties and fixed equal priors feed one membership softmax" width={850} height={520}
      description={`Fixed centres 0 and 3, query ${number(query)}, shared variance ${number(variance)}, equal prior weights. Squared distances ${state.terms.map(t=>number(t.square)).join(' and ')}, penalties ${state.terms.map(t=>number(t.penalty)).join(' and ')}, shares ${state.terms.map(t=>number(t.share)).join(' and ')}.`}>
      {width=>{
        const x=v=>45+(v+1)*(width-85)/5,barWidth=width-70;
        return <>
          <text x="20" y="25">Fixed centres 0 and 3</text><text x="20" y="54" fill={SUM}>◇ query · equal priors</text>
          <line x1={x(-1)} x2={x(4)} y1="117" y2="117" stroke={REFERENCE}/>
          {state.terms.map((term,k)=><g key={term.id}><circle cx={x(term.mean)} cy="117" r="5" fill={colour[k]}/><text x={x(term.mean)} y="90" textAnchor="middle" fill={colour[k]}>{term.id}</text></g>)}
          <path data-distance-query={query} d={`M${x(query)},107 l7,10 l-7,10 l-7,-10 Z`} fill="none" stroke={SUM} strokeWidth="2"/>
          {[-1,0,1,2,3,4].map(v=><text key={v} x={x(v)} y="153" textAnchor="middle">{v}</text>)}
          {state.terms.map((term,k)=>{const y=176+k*30;return <g key={term.id} stroke={colour[k]}>
            <line x1={x(term.mean)} x2={x(query)} y1={y} y2={y}/>
            <line x1={x(term.mean)} x2={x(term.mean)} y1={y-5} y2={y+5}/>
            <line x1={x(query)} x2={x(query)} y1={y-5} y2={y+5}/>
          </g>;})}
          {state.terms.map((term,k)=><g key={term.id} data-distance-term={term.id} data-distance-square={term.square} data-distance-penalty={term.penalty} data-distance-share={term.share}>
            <text x="20" y={268+k*62} fill={colour[k]}>{term.id}: distance² = {number(term.square)}</text>
            <text x="20" y={296+k*62}>−distance² / (2v) = {number(term.penalty)}</text>
          </g>)}
          <text x="20" y="410">Shares after one shared softmax</text>
          <rect x="35" y="425" width={barWidth*state.terms[0].share} height="16" fill={LEFT}/><rect x={35+barWidth*state.terms[0].share} y="425" width={barWidth*state.terms[1].share} height="16" fill={RIGHT}/>
          <text x="20" y="476" fill={LEFT}>{state.terms[0].id}: {number(state.terms[0].share)}</text><text x="20" y="506" fill={RIGHT}>{state.terms[1].id}: {number(state.terms[1].share)}</text>
        </>;
      }}
    </GaussianDrawing>
    <FlowControls><FlowSlider name="Query coordinate x" value={query} onChange={setQuery} min={-1} max={4} step={0.1}/><FlowSlider name="Fixed shared variance v" value={variance} onChange={setVariance} min={0.05} max={4} step={0.05}/><button type="button" onClick={()=>{setQuery(1);setVariance(1);}}>Reset</button></FlowControls>
    <FlowReadout>At query <strong>{number(query)}</strong> and shared variance <strong>{number(variance)}</strong>, {state.terms[0].id} receives <strong>{number(state.terms[0].share)}</strong> and {state.terms[1].id} <strong>{number(state.terms[1].share)}</strong>; with the centres and priors fixed, the distance gap alone drives this change.</FlowReadout>
    <GaussianDrawing id="D55-squares" title="Each squared distance is the area of a square on the coordinate grid" width={850} height={w=>w<700?560:300}
      description={`Squares with sides ${state.terms.map(t=>number(Math.abs(query-t.mean))).join(' and ')} coordinate units have areas ${state.terms.map(t=>number(t.square)).join(' and ')}. One grid step is one coordinate unit.`}>
      {width=>{const narrow=width<700;return state.terms.map((term,k)=>{const left=narrow?20:20+k*width/2,top=narrow?k*275:0,side=Math.abs(query-term.mean)*20;return <g key={term.id}>
        <text x={left} y={top+25} fill={colour[k]}>{term.id}: side {number(Math.abs(query-term.mean))}</text>
        <rect x={left} y={top+45} width={side} height={side} fill={colour[k]} fillOpacity="0.18" stroke={colour[k]} data-distance-area={term.square}/>
        {Array.from({length:Math.floor(Math.abs(query-term.mean))},(_,i)=>(i+1)*20).filter(offset=>offset<side).map(offset=><g key={offset} stroke={colour[k]} opacity="0.4"><line x1={left+offset} x2={left+offset} y1={top+45} y2={top+45+side}/><line x1={left} x2={left+side} y1={top+45+offset} y2={top+45+offset}/></g>)}
        {side===0&&<text x={left} y={top+75}>Zero side: zero area</text>}
        <text x={left} y={top+45+Math.max(side,40)+30} fill={colour[k]}>Area = {number(term.square)}</text>
      </g>;});}}
    </GaussianDrawing>
    <GaussianTable caption="Stable softmax for the current query" headers={['Centre','Distance²','Penalty','Log prior','Logit','Minus largest','Exponential','Share']}
      rows={state.terms.map(term=>[term.id,number(term.square),number(term.penalty),number(term.logPrior),number(term.logit),number(term.shift),number(term.shiftedExponential),number(term.share)])}/>
  </FlowLab>;
}

export function GaussianDistanceTie() {
  const tie=distanceMembership(1.5,1,[0.2,0.8]);
  return <GaussianDrawing id="D55-tie" title="At the exact midpoint the distances tie, so the shares equal the priors" width={850} height={200}
    description={`Query 1.5 is equally far from centres 0 and 3. With unequal priors 0.2 and 0.8 its shares are ${tie.terms.map(t=>number(t.share)).join(' and ')} at every positive variance.`}>
    {width=>{const barWidth=width-70;return <>
      <text x="20" y="25">Midpoint 1.5; priors 0.2 / 0.8</text>
      <rect x="35" y="45" width={barWidth*tie.terms[0].share} height="16" fill={LEFT}/><rect x={35+barWidth*tie.terms[0].share} y="45" width={barWidth*tie.terms[1].share} height="16" fill={RIGHT}/>
      <text x="20" y="96" fill={LEFT}>{tie.terms[0].id}: {number(tie.terms[0].share)}</text><text x="20" y="126" fill={RIGHT}>{tie.terms[1].id}: {number(tie.terms[1].share)}</text>
      <text x="20" y="166">Same at every positive v</text>
    </>;}}
  </GaussianDrawing>;
}

export function GaussianHardSoftCentreComparison() {
  const state=hardSoftCentreUpdate();
  return <GaussianDrawing id="D56" title="The same observations contribute whole hard membership or fractional soft membership to one centre update" width={850} height={1220} adaptive
    description="Observations A to D stay at −2, −1, 1 and 2, with initial centres −1 and +1. Hard membership sends the first two wholly Left and the last two Right, giving means −1.5 and +1.5. Finite-soft membership at fixed variance 1 gives means −1.344824658 and +1.344824658. Each lane has count 2; signed weighted contributions are divided by count. A hard exact tie chooses first ID, soft equal-prior tie shares equally. No whole trainer or learned-covariance equivalence is claimed.">
    {width=>{
      const x=v=>45+(v+3)*(width-85)/6,barWidth=width-135;
      return <>
        <text x="20" y="25">Same rows and initial centres −1/+1</text>
        <line x1={x(-3)} x2={x(3)} y1="102" y2="102" stroke={REFERENCE}/>
        {state.observations.map(row=><g key={row.id}><text x={x(row.x)} y="81" textAnchor="middle">{row.id}</text><circle cx={x(row.x)} cy="102" r="5" fill={INK}/><text x={x(row.x)} y="133" textAnchor="middle">{row.x}</text></g>)}
        <text x="20" y="173">Teal Left, blue Right; bars total 1</text>
        {state.observations.map((row,n)=>{const y=218+n*137,hard=state.hardRows[n].shares,soft=state.softRows[n].components.map(c=>c.share);return <g key={row.id}>
          <text x="20" y={y}>{row.id} at {row.x}</text>
          <text x="20" y={y+32}>Hard</text><rect x="95" y={y+20} width={barWidth*hard[0]} height="14" fill={LEFT}/><rect x={95+barWidth*hard[0]} y={y+20} width={barWidth*hard[1]} height="14" fill={RIGHT}/>
          <text x="20" y={y+65}>Soft</text><rect x="95" y={y+53} width={barWidth*soft[0]} height="14" fill={LEFT}/><rect x={95+barWidth*soft[0]} y={y+53} width={barWidth*soft[1]} height="14" fill={RIGHT}/>
          <text x="20" y={y+99}>Soft {flowNumber(soft[0],6)} / {flowNumber(soft[1],6)}</text>
        </g>;})}
        <text x="20" y="777">Sum signed products; divide by 2</text>
        {state.hard.map((hard,k)=>{const soft=state.soft[k],y=817+k*86;return <g key={hard.id}>
          <text x="20" y={y} fill={colour[k]}>{hard.id} hard: {flowNumber(hard.numerator,4)} / 2 = {flowNumber(hard.mean,4)}</text>
          <text x="20" y={y+30} fill={colour[k]}>{hard.id} soft: {flowNumber(soft.numerator,4)} / 2 = {flowNumber(soft.mean,4)}</text>
          <text x="20" y={y+58}>Both start at {state.parameters.means[k]}.</text>
        </g>;})}
        <line x1={x(-3)} x2={x(3)} y1="1047" y2="1047" stroke={REFERENCE}/>
        {state.hard.map((hard,k)=><g key={hard.id} data-centre-update={hard.id} data-hard-mean={hard.mean} data-soft-mean={state.soft[k].mean}>
          <circle cx={x(hard.mean)} cy="1047" r="6" fill="none" stroke={colour[k]} strokeWidth="2"/><circle cx={x(state.soft[k].mean)} cy="1047" r="4" fill={colour[k]}/>
          <MixtureArrow color={colour[k]} points={[[x(state.parameters.means[k]),1015],[x(hard.mean),1015]]}/>
        </g>)}
        {[-3,-2,-1,0,1,2,3].map(v=><text key={v} x={x(v)} y="1080" textAnchor="middle">{v}</text>)}
        <text x="20" y="1117">Open: hard mean; filled: soft mean.</text>
        <text x="20" y="1147">Arrow: initial centre → hard update.</text>
        <text x="20" y="1181">Tie at 0: hard Left; soft 0.5/0.5.</text>
        <text x="20" y="1209">One update; variance held fixed.</text>
      </>;
    }}
  </GaussianDrawing>;
}
