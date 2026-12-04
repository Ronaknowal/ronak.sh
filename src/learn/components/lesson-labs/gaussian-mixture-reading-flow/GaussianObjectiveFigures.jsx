import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber } from "../LessonFlow.jsx";
import { GaussianDrawing } from "./GaussianScalarFigures.jsx";
import { GaussianTable } from "./GaussianTableRegion.jsx";
import { MixtureArrow, gaussianMixtureColours } from "./GaussianMixtureFigures.jsx";
import { GaussianEmTraceDrawing } from "./GaussianEmFigures.jsx";
import { repeatedRowFloor, recordedScalarObjectives, objectiveTrace, objectiveState } from "./gaussian-objective-models.mjs";

const {left:LEFT,right:RIGHT,sum:SUM,ink:INK,reference:REFERENCE}=gaussianMixtureColours;
const colours=[LEFT,RIGHT],number=value=>flowNumber(value,9);

// The repeated rows and their first, fixed allocation: shared by every minimum below.
export function GaussianRepeatedRows() {
  const state=repeatedRowFloor(0.25);
  return <GaussianDrawing id="D32-rows" title="Repeated observations keep distinct IDs and receive fixed first allocations" width={850} height={430}
    description="Four observations: A and B both at minus two, C and D both at plus two. Initial Left and Right means minus two and plus two, variances one and equal weights. Each row's first allocation splits one unit of mass between Left and Right; both effective counts are two.">
    {width=>{
      const x=value=>60+(value+3)*(width-90)/6;
      return <>
        <text x="20" y="25">Four rows; repeated coordinates</text>
        <line x1={x(-3)} x2={x(3)} y1="90" y2="90" stroke={REFERENCE}/>
        {[{ids:'A / B',value:-2},{ids:'C / D',value:2}].map(group=><g key={group.ids} data-repeated-ids={group.ids} data-position={group.value}>
          <text x={x(group.value)} y="70" textAnchor="middle">{group.ids}</text><circle cx={x(group.value)} cy="90" r="5" fill={INK}/><text x={x(group.value)} y="118" textAnchor="middle">{group.value}</text>
        </g>)}
        <text x="20" y="160">Used Left / Right shares</text>
        {state.used.rows.map((row,index)=>{
          const y=198+index*52,barWidth=width-100;
          return <g key={row.id} data-repeated-allocation={row.id} data-left-share={row.components[0].share} data-right-share={row.components[1].share}>
            <text x="20" y={y}>{row.id}: {flowNumber(row.components[0].share,6)} / {flowNumber(row.components[1].share,6)}</text>
            <rect x="60" y={y+8} width={barWidth*row.components[0].share} height="12" fill={LEFT}/><rect x={60+barWidth*row.components[0].share} y={y+8} width={barWidth*row.components[1].share} height="12" fill={RIGHT}/>
          </g>;
        })}
        <text x="20" y="415">Each row totals 1; both counts = 2.</text>
      </>;
    }}
  </GaussianDrawing>;
}

export function GaussianRepeatedRowFloorLab() {
  const [floor,setFloor]=useState(0.25),state=repeatedRowFloor(floor);
  return <FlowLab id="gmm-d32" label="Change one minimum variance after the repeated observations' first fixed allocation">
    <GaussianDrawing id="D32" title="Clipping acts on variance before taking its square root" width={850} height={560}
      description={`Raw first variance ${state.components[0].rawVariance}, minimum ${floor}, used variance ${state.components[0].usedVariance}, standard deviation ${state.components[0].usedStandardDeviation}. The minimum acts through max, not addition. Brackets show each new mean plus and minus its used standard deviation on the same ruler.`}>
      {width=>{
        const x=value=>60+(value+3)*(width-90)/6;
        return <>
          <text x="20" y="25">Two symmetric component updates</text>
          {state.components.map((component,index)=>{
            const y=61+index*112;
            return <g key={component.id} data-floored-component={component.id} data-raw-variance={component.rawVariance} data-used-variance={component.usedVariance} data-used-sd={component.usedStandardDeviation}>
              <text x="20" y={y} fill={colours[index]}>{component.id}: new mean {number(component.mean)}</text>
              <text x="20" y={y+28} fill={colours[index]}>Raw variance: {number(component.rawVariance)}</text>
              <text x="20" y={y+56} fill={colours[index]}>Used variance: {number(component.usedVariance)}</text>
              <text x="20" y={y+84} fill={colours[index]}>Used SD: {number(component.usedStandardDeviation)}</text>
            </g>;
          })}
          <text x="20" y="312">max({flowNumber(state.components[0].rawVariance,6)}, {number(floor)})</text>
          <MixtureArrow points={[[width/2,324],[width/2,348]]}/>
          <text x={width/2} y="374" textAnchor="middle" fill={SUM}>variance {number(state.components[0].usedVariance)}</text>
          <MixtureArrow points={[[width/2,384],[width/2,408]]}/>
          <text x={width/2} y="434" textAnchor="middle" fill={SUM}>√ → SD {number(state.components[0].usedStandardDeviation)}</text>
          <line x1={x(-3)} x2={x(3)} y1="490" y2="490" stroke={REFERENCE}/>
          {state.components.map((component,index)=><g key={component.id} data-floor-sd-bracket={component.id} data-floor-sd={component.usedStandardDeviation}>
            <path d={`M${x(component.mean-component.usedStandardDeviation)},478 v12 H${x(component.mean+component.usedStandardDeviation)} v-12`} fill="none" stroke={colours[index]} strokeWidth="2"/>
            <circle cx={x(component.mean)} cy="490" r="4" fill={colours[index]}/>
          </g>)}
          {(width<500?[-3,-2,0,2,3]:[-3,-2,-1,0,1,2,3]).map(value=><text key={value} x={x(value)} y="518" textAnchor="middle">{value}</text>)}
          <text x="20" y="548">Brackets: mean ± used SD</text>
        </>;
      }}
    </GaussianDrawing>
    <FlowControls><FlowSlider name="Minimum variance" value={floor} onChange={setFloor} min={0.05} max={0.5} step={0.01}/><button type="button" onClick={()=>setFloor(0.25)}>Reset</button></FlowControls>
    <FlowReadout>The allocations and raw variance <strong>{number(state.components[0].rawVariance)}</strong> stay fixed. Minimum variance <strong>{number(floor)}</strong> makes each used variance <strong>{number(state.components[0].usedVariance)}</strong> and each used standard deviation <strong>{number(state.components[0].usedStandardDeviation)}</strong>. Every offered minimum is active for these repeated rows. A raw variance of 0.6 would stay 0.6: max(0.6, {number(floor)}) leaves it unchanged. Variance is in squared coordinate units; the SD is in coordinate units.</FlowReadout>
  </FlowLab>;
}

export function GaussianRecordedObjectiveTrace() {
  return <GaussianDrawing id="D33-recorded" title="Six printed scalar log-likelihood states from em_1d.py" width={760} height={540}
    description="Output of em_1d.py: initial total log likelihood −7.158187, followed by −6.461856, −5.724278, −5.675743, −5.675742 and −5.675742. Both graph axes are linear. The program uses a 0.05 variance floor.">
    {width=>{
      const x=iteration=>65+iteration*(width-100)/5,y=value=>250-(value+7.4)/1.9*170;
      return <>
        <text x="20" y="25">em_1d.py output</text><text x="20" y="54">Total log likelihood · nats</text>
        <line x1="65" x2="65" y1="70" y2="250" stroke={REFERENCE}/>
        {[-7.4,-6.5,-5.5].map(value=><g key={value}><text x="53" y={y(value)+5} textAnchor="end">{flowNumber(value,1)}</text><line x1="65" x2={width-35} y1={y(value)} y2={y(value)} stroke={REFERENCE} strokeDasharray="2 6"/></g>)}
        <path d={recordedScalarObjectives.map((value,index)=>`${index?'L':'M'}${x(index)},${y(value)}`).join(' ')} fill="none" stroke={SUM} strokeWidth="2"/>
        <line x1="65" x2={width-35} y1="250" y2="250" stroke={REFERENCE}/>
        {recordedScalarObjectives.map((value,index)=><g key={index} data-recorded-state={index} data-recorded-objective={value}><circle cx={x(index)} cy={y(value)} r="4" fill={SUM}/><text x={x(index)} y="277" textAnchor="middle">{index}</text><text x="20" y={325+index*28}>State {index}: ℓ {flowNumber(value,6)}</text></g>)}
        <text x="20" y="513">Floor 0.05; six printed states.</text>
      </>;
    }}
  </GaussianDrawing>;
}

function GainDrawing({trace,selected}) {
  const gains=trace.states.map(snapshot=>snapshot.gain),finite=gains.filter(value=>value!==null),maximum=Math.max(0,...finite),minimum=Math.min(0,...finite),flat=maximum===minimum;
  const margin=flat?0.1:Math.max(0.05,(maximum-minimum)*0.1),lower=minimum-margin,upper=maximum+margin;
  return <GaussianDrawing id="D33-gain" title="Signed total-log-likelihood gain of each M-step" width={820} height={355}
    description={`Stored gains are the current total log likelihood minus the preceding state's value. State zero has no preceding-state gain. Signed gain uses an ordinary linear range from ${flowNumber(lower,4)} to ${flowNumber(upper,4)}. The selection highlights iteration ${selected}; all stored values are kept.`}>
    {width=>{
      const x=iteration=>70+iteration*(width-100)/50,y=value=>245-(value-lower)/(upper-lower)*170;
      return <><text x="20" y="25">M gain · signed nats</text>
        <line x1="70" x2="70" y1="75" y2="245" stroke={REFERENCE}/>
        {[lower,upper].map(value=><text key={value} x="58" y={y(value)+5} textAnchor="end">{flowNumber(value,2)}</text>)}
        <text x={width-30} y={y(0)-12} textAnchor="end">zero gain</text>
        <line x1="70" x2={width-30} y1={y(0)} y2={y(0)} stroke={REFERENCE} strokeDasharray="2 5"/>
        {gains.map((gain,index)=>gain===null?null:<g key={index} data-trace-gain-iteration={index} data-trace-gain={gain}><line x1={x(index)} x2={x(index)} y1={y(0)} y2={y(gain)} stroke={index===selected?INK:SUM}/><circle cx={x(index)} cy={y(gain)} r={index===selected?5:2} fill={index===selected?INK:SUM}/></g>)}
        <line x1="70" x2={width-30} y1="245" y2="245" stroke={REFERENCE}/>
        {(width<500?[0,25,50]:[0,10,20,30,40,50]).map(iteration=><text key={iteration} x={x(iteration)} y="275" textAnchor="middle">{iteration}</text>)}
        <text x="20" y="309">State 0: no preceding-state gain.</text><text x="20" y="338">Large light dot: selected state.</text>
      </>;
    }}
  </GaussianDrawing>;
}

function ObjectiveReduction({state}) {
  return <GaussianDrawing id="D33-reduction" title="Same-state row logs sum into total log likelihood, then divide into mean" width={820} height={620}
    description={`At parameter state θ${state.parameterTimestamp}, observed IDs A to D each supply their log mixture density. The sum over observed IDs gives ${state.total} nats; dividing by the row count ${state.count} gives ${state.mean} nats per row. All row logs and reductions share one parameter state, distinct from the used-allocation state θ${state.usedAllocationTimestamp}.`}>
    {width=><>
      <text x="20" y="25">Current parameters θ{state.parameterTimestamp}</text>
      <text x="20" y="54">Row mixture logs · natural log</text>
      {state.rowLogs.map((row,index)=><text key={row.id} data-objective-row={row.id} data-objective-row-log={row.value} x="20" y={96+index*28}>{row.id}: {number(row.value)}</text>)}
      <MixtureArrow points={[[width/2,205],[width/2,233]]}/>
      <text x={width/2} y="260" textAnchor="middle">Σ over observed IDs</text>
      <MixtureArrow points={[[width/2,270],[width/2,298]]}/>
      <text x={width/2} y="326" textAnchor="middle" fill={SUM}>Total ℓ = {number(state.total)}</text>
      <text x={width/2} y="354" textAnchor="middle">nats · θ{state.parameterTimestamp}</text>
      <MixtureArrow points={[[width/2,365],[width/2,393]]}/>
      <text x={width/2} y="420" textAnchor="middle">÷ row count {state.count}</text>
      <MixtureArrow points={[[width/2,430],[width/2,458]]}/>
      <text x={width/2} y="486" textAnchor="middle" fill={SUM}>Mean ℓ / n = {number(state.mean)}</text>
      <text x={width/2} y="514" textAnchor="middle">nats / row · θ{state.parameterTimestamp}</text>
      <text x="20" y="563">Used allocations: θ{state.usedAllocationTimestamp}</text>
      <text x="20" y="592">Current score: θ{state.parameterTimestamp}</text>
    </>}
  </GaussianDrawing>;
}

export function GaussianObjectiveTraceLab() {
  const trace=useMemo(()=>objectiveTrace(),[]),[iteration,setIteration]=useState(0),state=objectiveState(trace,iteration);
  return <FlowLab id="gmm-d33" label="Choose a stored scalar parameter state and follow its likelihood reductions and signed gain">
    <GaussianEmTraceDrawing trace={trace} selectedIteration={iteration} id="D33-current"/>
    <FlowControls><FlowSlider name="Stored parameter state" value={iteration} onChange={setIteration} min={0} max={trace.states.length-1} step={1}/><button type="button" onClick={()=>setIteration(0)}>Reset</button></FlowControls>
    <FlowReadout>Parameter state <strong>θ{iteration}</strong> has total log likelihood <strong>{number(state.total)}</strong> nats and mean <strong>{number(state.mean)}</strong> nats per row across <strong>{state.count}</strong> observations. {state.gain===null?'State zero has no preceding-state gain.':`Its M-step changed the total by ${state.gain!==0&&Math.abs(state.gain)<1e-6?state.gain.toExponential(4).replace(/-/g,'−'):number(state.gain)} nats.`} Used allocations belong to <strong>θ{state.usedAllocationTimestamp}</strong>; the score is recomputed under <strong>θ{iteration}</strong>. Moving this control selects stored values; it does not refit the model.</FlowReadout>
    <GainDrawing trace={trace} selected={iteration}/>
    <ObjectiveReduction state={state}/>
    <GaussianTable caption="All stored states; thinned tick labels drop no data" headers={['State','Total ℓ / nats','Mean ℓ/n / nats per row','Signed M gain / nats']}
      rows={trace.states.map(snapshot=>[`θ${snapshot.iteration}`,number(snapshot.objective.totalLogLikelihood),number(snapshot.objective.meanLogLikelihood),snapshot.gain===null?'—':snapshot.gain.toExponential(4).replace(/-/g,'−')])}/>
  </FlowLab>;
}

export function GaussianFlatObjectiveReference() {
  const trace=useMemo(()=>objectiveTrace(undefined,{ids:['Left','Right'],weights:[0.5,0.5],means:[0,0],variances:[2.5,2.5]}),[]);
  return <GaussianEmTraceDrawing trace={trace} id="D33-flat"/>;
}
