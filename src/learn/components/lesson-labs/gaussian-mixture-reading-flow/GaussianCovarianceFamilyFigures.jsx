import { GaussianTable } from "./GaussianTableRegion.jsx";
import { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout, FlowChoice, flowNumber } from "../LessonFlow.jsx";
import { GaussianDrawing, GaussianQuantity } from "./GaussianScalarFigures.jsx";
import { MixtureArrow, gaussianMixtureColours } from "./GaussianMixtureFigures.jsx";
import { gaussianDetails } from "./gaussian-geometry-models.mjs";
import { covarianceFamilies, covarianceContour, permutationWitness, covarianceFamilyFixtures, suppliedFamilyUpdate,
  covarianceParameterCount, diagonalMixtureMoments, constructedBlockRows, constructedBlockState, twoPassCovarianceUpdate } from "./gaussian-covariance-family-models.mjs";
import "./covariance-family-runtime.css";

const C = gaussianMixtureColours, hues = [C.left, '#c4adcf', C.right], componentHues = [C.left, C.right];
const n = value => flowNumber(value, 6), exact = value => flowNumber(value, 9);
const path = (points, sx, sy) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x)},${sy(y)}`).join(' ');
const pair = values => `(${values.map(n).join(', ')})`;
const familyName = f => f === 'diag' ? 'Diagonal' : f[0].toUpperCase() + f.slice(1);
const familyOptions = covarianceFamilies.map(f => [f, familyName(f)]);
const Cross = ({ x, y, colour = C.ink }) => <path d={`M${x-5},${y-5} L${x+5},${y+5} M${x-5},${y+5} L${x+5},${y-5}`} stroke={colour} strokeWidth="2" />;

function MatrixCells({ values, x = 20, y = 30, label = 'Σ', colour = C.ink, cellWidth = 110 }) {
  x = Number(x); y = Number(y);
  return <g data-matrix={label}>
    <text x={x} y={y}>{label}</text>
    <text x={x+cellWidth/2} y={y+29} textAnchor="middle">x₁</text><text x={x+cellWidth*1.5} y={y+29} textAnchor="middle">x₂</text>
    <path d={`M${x-3},${y+37} h-7 v79 h7 M${x+cellWidth*2+3},${y+37} h7 v79 h-7`} fill="none" stroke={colour} />
    {[0,1].map(i=><text key={`row${i}`} x={x-14} y={y+64+i*37} textAnchor="end">{i+1}</text>)}
    {[0,1].map(i => [0,1].map(j => <g key={`${i}-${j}`}>
      <rect x={x+j*cellWidth} y={y+39+i*37} width={cellWidth} height="37" fill="none" stroke={C.reference} strokeOpacity=".35" />
      <text x={x+(j+.5)*cellWidth} y={y+64+i*37} textAnchor="middle" fill={colour}>{typeof values[i][j] === 'string' ? values[i][j] : n(values[i][j])}</text>
    </g>))}
  </g>;
}
function Plane({ width, y = 0, means, covariances, total, offsets = false, domain = [-4,4,-2,2], observations = [] }) {
  const [xmin,xmax,ymin,ymax] = domain, scale = (width-90)/(xmax-xmin), left = 55, top = y+25;
  const sx = x => left+(x-xmin)*scale, sy = v => top+(ymax-v)*scale, base = sy(ymin), h = (ymax-ymin)*scale;
  return <g data-plane-scale={scale} data-plane-domain={domain.join(',')}>
    <line x1={sx(xmin)} x2={sx(xmax)} y1={sy(0)} y2={sy(0)} stroke={C.reference}/>
    <line x1={sx(0)} x2={sx(0)} y1={sy(ymin)} y2={sy(ymax)} stroke={C.reference}/>
    {[xmin,0,xmax].map(v => <g key={`x${v}`}><line x1={sx(v)} x2={sx(v)} y1={base} y2={base+5} stroke={C.reference}/><text x={sx(v)} y={base+25} textAnchor="middle">{v}</text></g>)}
    {[ymin,0,ymax].map(v => <text key={`y${v}`} x="35" y={sy(v)+5} textAnchor="end">{v}</text>)}
    <text x={(sx(xmin)+sx(xmax))/2} y={base+52} textAnchor="middle">x₁ · coordinate units</text><text x="45" y={top-6}>x₂</text>
    {total && <path data-contour="moment-matching" d={path(covarianceContour(total),sx,sy)} fill="none" stroke={C.sum} strokeWidth="2" strokeDasharray="3 5"/>}
    {means.map((mean,k) => <g key={k} data-component-contour={k}>
      <path d={path(covarianceContour(covariances[k],mean),sx,sy)} fill="none" stroke={componentHues[k]} strokeWidth="2" strokeDasharray={k ? '8 4' : undefined}/>
      {offsets && <MixtureArrow points={[[sx(0),sy(0)],[sx(mean[0]),sy(mean[1])]]} color={componentHues[k]}/>}
      <Cross x={sx(mean[0])} y={sy(mean[1])} colour={componentHues[k]}/>
    </g>)}
    {observations.map((p,i) => <g key={i}><circle cx={sx(p[0])} cy={sy(p[1])} r="4" fill={C.ink}/><text x={sx(p[0])+9} y={sy(p[1])-9}>{String.fromCharCode(65+i)}</text></g>)}
    <text x="20" y={y+h+108} fill={C.left}>Left: solid contour, × centre</text><text x="20" y={y+h+136} fill={C.right}>Right: dashed contour, × centre</text>
  </g>;
}
function ExactMatrices({ label, matrices, ids = ['Left','Right'] }) {
  return <div className="gmm-family-tables">{matrices.map((m,k) => <GaussianTable key={k} caption={`${label} · ${ids[k]}`} headers={['Row', 'x₁', 'x₂']} rows={m.map((row,i) => [`x${'₁₂'[i]}`, ...row.map(exact)])} />)}</div>;
}

function PermutationCurves({ parameters }) {
  return <GaussianDrawing id="D37-curves" title="Physical component curves stay fixed while array columns exchange" width={760} height={340}
    description={`Current array order ${parameters.ids.join(', ')}. Each complete weight, mean and variance travels together. Physical Left remains at minus two, Right at two. Their summed density is unchanged.`}>
    {w => {
      const sx=x=>45+(x+5)*(w-80)/10,sy=p=>235-p*680;
      return <><line x1={sx(-5)} x2={sx(5)} y1="235" y2="235" stroke={C.reference}/>
        {[-5,-2,0,2,5].map(x=><text key={x} x={sx(x)} y="262" textAnchor="middle">{x}</text>)}
        {parameters.ids.map((id,k)=><g key={id}><text x="20" y={25+k*28} fill={id==='Left'?C.left:C.right}>position {k}: {id} · μ {flowNumber(parameters.means[k],0)}</text>
          <path d={path(Array.from({length:201},(_,i)=>{const x=-5+i/20;return[x,parameters.weights[k]*gaussianDetails(x,parameters.means[k],1).density];}),sx,sy)} fill="none" stroke={id==='Left'?C.left:C.right} strokeWidth="2" strokeDasharray={id==='Right'?'8 4':undefined}/></g>)}
        <path d={path(Array.from({length:201},(_,i)=>{const x=-5+i/20;return[x,parameters.means.reduce((s,m,k)=>s+parameters.weights[k]*gaussianDetails(x,m,1).density,0)];}),sx,sy)} fill="none" stroke={C.sum} strokeWidth="2"/>
        <text x="20" y="81" fill={C.sum}>Amber: sum of heights</text><text x={w/2} y="296" textAnchor="middle">x · coordinate units</text><text x="20" y="326">Weights 0.5 · variances 1</text>
      </>;
    }}
  </GaussianDrawing>;
}
function MembershipTable({ title, result }) {
  return <GaussianTable caption={title} headers={['Observed ID', 'x', ...result.rows[0].components.map((c,i)=>`Position ${i}: ${c.id} share`), 'First-position argmax', 'Log density']}
    rows={result.rows.map((r,i)=>[r.id, r.x, ...r.components.map(c=>exact(c.share)), result.labels[i], exact(r.logDensity)])} />;
}
export function GaussianComponentPermutation() {
  const [swapped,setSwapped]=useState(false), result=permutationWitness(swapped);
  return <FlowLab id="gmm-component-permutation" label="Swap the complete component arrays and watch hard labels, including an exact tie">
    <PermutationCurves parameters={result.parameters}/>
    <FlowControls><FlowChoice label="Complete component array order" options={[[false,'Left, Right'],[true,'Right, Left']]} value={swapped} onChange={setSwapped}/><button type="button" onClick={()=>setSwapped(false)}>Reset</button></FlowControls>
    <FlowReadout data-permutation={swapped?'swapped':'original'}>Untied labels: {result.untied.labels.join(', ')}. Exact-tie labels: {result.tied.labels.join(', ')}. Density and share-column identity survive the complete permutation; T2's chosen physical group can change.</FlowReadout>
    <MembershipTable title="Untied U batch: same physical grouping, renamed positions" result={result.untied}/>
    <MembershipTable title="Exact-tie T batch: T2 at zero follows array position 0" result={result.tied}/>
  </FlowLab>;
}

export function GaussianPartialSwaps() {
  const result=permutationWitness(false);
  return <GaussianDrawing id="D37-contrasts" title="Partial swapping and coincident component descriptions" width={760} height={460} description={`Both rulers extend from minus four to four, heights in inverse coordinate units. White solid is the original; grey dotted swaps only the means. At query 0.25, unequal priors 0.25 and 0.75 give density ${result.unequalBefore}; swapping means alone gives ${result.unequalMeansOnly}. Identical means zero and variance one keep density ${result.coincident[0].density} at query one for either prior split 0.2/0.8 or 0.8/0.2.`}>
    {w=>{
      const sx=x=>40+(x+4)*(w-75)/8,sy=(p,y)=>y-p*220;
      return <><text x="20" y="25">Means-only swap · π = .25 / .75</text>
        {[[[-2,2],C.ink],[[2,-2],C.reference]].map(([means,c],idx)=><path key={idx} d={path(Array.from({length:161},(_,i)=>{const x=-4+i/20;return[x,.25*gaussianDetails(x,means[0],1).density+.75*gaussianDetails(x,means[1],1).density];}),sx,p=>sy(p,145))} fill="none" stroke={c} strokeWidth="2" strokeDasharray={idx?'4 5':undefined}/>)}
        <line x1={sx(-4)} x2={sx(4)} y1="145" y2="145" stroke={C.reference}/><line x1={sx(.25)} x2={sx(.25)} y1="70" y2="150" stroke={C.sum}/><text x="20" y="178">x = .25: original {n(result.unequalBefore)}</text><text x="20" y="207">means only: {n(result.unequalMeansOnly)}</text>
        <text x="20" y="250">Coincident means 0 / 0, variances 1</text>
        <path d={path(Array.from({length:161},(_,i)=>{const x=-4+i/20;return[x,gaussianDetails(x,0,1).density];}),sx,p=>sy(p,375))} fill="none" stroke={C.sum} strokeWidth="2"/>
        <line x1={sx(-4)} x2={sx(4)} y1="375" y2="375" stroke={C.reference}/><text x="20" y="407">π .2/.8 or .8/.2 → same density</text><text x="20" y="437">at x = 1: {n(result.coincident[0].density)}</text>
      </>;
    }}
  </GaussianDrawing>;
}

export function GaussianCovarianceFamilies() {
  const fixtures=covarianceFamilyFixtures();
  return <div className="gmm-covariance-families">
    {covarianceFamilies.map(f=><div key={f} className="gmm-family-lane"><p className="gmm-family-key">{familyName(f)} · same means (−2,0)/(2,0), D² = 1 contours</p>
      <GaussianDrawing id={`D38-${f}`} title={`${familyName(f)} covariance cells and their actual contours`} width={760} height={w=>(w-90)/2+(w<550?550:380)} description={`${familyName(f)} matrices ${fixtures[f].map(m=>m.map(r=>r.join(', ')).join('; ')).join(' and ')}. Both axes use the same physical coordinate scale. Tied shares one full matrix, diagonal has explicit zero cross cells, spherical has different per-component radii.`}>
        {w=>{const py=(w-90)/2+180,stack=w<550;return <><Plane width={w} means={[[-2,0],[2,0]]} covariances={fixtures[f]}/>
          {f==='tied'?<><MatrixCells values={fixtures[f][0]} x={w/2-110} y={py} label="ONE shared Σ" colour={C.ink}/><path d={`M35,${py-18} H${w-35} M35,${py-18} v-12 M${w-35},${py-18} v-12`} stroke={C.ink} fill="none"/><text x="20" y={py+151}>Shared shape AND orientation</text></>: fixtures[f].map((m,k)=><g key={k}><MixtureArrow points={[[stack?w/2:w*(k?.75:.25),py+(stack?k*155:0)-27],[stack?w/2:w*(k?.75:.25),py+(stack?k*155:0)-10]]} color={componentHues[k]}/><MatrixCells values={m} x={stack?w/2-110:k?w/2+20:25} y={py+(stack?k*155:0)} label={`${k?'Right':'Left'} Σ`} colour={componentHues[k]}/></g>)}
        </>;}}
      </GaussianDrawing>
    </div>)}
  </div>;
}

// The observed points, fixed shares and full scatter numerators are the same in every restriction.
export function GaussianScatterInputs() {
  const r=suppliedFamilyUpdate('full');
  return <div>
    <GaussianDrawing id="D39-points" title="Same observed points and new means in every covariance restriction" width={650} height={w=>(w-90)+180} description={`A (0,0), B (2,0), C (0,2). Left count 1.3 and centre ${pair(r.components[0].mean)}, Right count 1.7 and centre ${pair(r.components[1].mean)}. Ellipses show the raw full covariances before restriction.`}>
      {w=><Plane width={w} means={r.components.map(c=>c.mean)} covariances={r.rawFull} domain={[-1,3,-1,3]} observations={r.points}/>}
    </GaussianDrawing>
    <GaussianTable caption="Fixed allocations; the observations do not change" headers={['ID','(x₁, x₂)','Left r','Right r']} rows={r.points.map((p,i)=>[String.fromCharCode(65+i),pair(p),r.shares[i][0],n(r.shares[i][1])])}/>
    <GaussianDrawing id="D39-numerators" title="Each component's weighted scatter numerator about its new mean" width={850} height={w=>w<560?370:190} description={`Left numerator ${r.components[0].scatter.map(row=>row.map(n).join(', ')).join('; ')} with count ${n(r.components[0].count)}; Right numerator ${r.components[1].scatter.map(row=>row.map(n).join(', ')).join('; ')} with count ${n(r.components[1].count)}.`}>
      {w=>{const stacked=w<560;return r.components.map((c,k)=><g key={k}><MatrixCells values={c.scatter} x={stacked?25:k?w/2+20:25} y={stacked?30+k*180:30} label={`${k?'Right':'Left'} numerator · N = ${n(c.count)}`} colour={componentHues[k]} cellWidth={stacked?Math.min(110,(w-60)/2):110}/></g>);}}
    </GaussianDrawing>
  </div>;
}

export function GaussianScatterRestrictions() {
  const [family,setFamily]=useState('full'), r=suppliedFamilyUpdate(family);
  const rule=family==='tied'?'pooled numerators ÷ 3':family==='spherical'?'mean of the diagonal':family==='diag'?'cross cells set to 0':'numerator ÷ own N';
  return <FlowLab id="gmm-scatter-restrictions" label="Restrict one fixed allocation's scatter four ways">
    <GaussianDrawing id="D39-restricted" title={`${familyName(family)} restriction, then the 0.05 addition, for both components`} width={850} height={w=>w<560?690:370}
      description={`Restriction ${family}: ${rule}. Left restricted ${JSON.stringify(r.restricted[0])}, used ${JSON.stringify(r.used[0])}; Right restricted ${JSON.stringify(r.restricted[1])}, used ${JSON.stringify(r.used[1])}.`}>
      {w=>{const stacked=w<560,cell=stacked?Math.min(110,(w-60)/2):Math.min(90,(w/2-60)/2);return <>
        <text x="20" y="25">{familyName(family)}: {rule}</text>
        {r.components.map((c,k)=>{const ox=stacked?25:k?w/2+20:25,oy=stacked?60+k*315:60;return <g key={k}>
          <MatrixCells values={r.restricted[k]} x={ox} y={oy} label={`${k?'Right':'Left'} restricted`} colour={componentHues[k]} cellWidth={cell}/>
          <MixtureArrow points={[[ox+cell,oy+128],[ox+cell,oy+150]]}/>
          <MatrixCells values={r.used[k]} x={ox} y={oy+175} label="+ 0.05 on the diagonal" colour={componentHues[k]} cellWidth={cell}/>
        </g>;})}
      </>;}}
    </GaussianDrawing>
    <FlowControls><FlowChoice label="Covariance restriction" options={familyOptions} value={family} onChange={setFamily}/><button type="button" onClick={()=>setFamily('full')}>Reset</button></FlowControls>
    <FlowReadout data-restriction={family}>The means and masses remain fixed. {family==='tied'?'Tied pools the numerator matrices and divides by the total mass 3; it does not average two covariance matrices equally.':'The restriction changes covariance freedom; then the named 0.05 addition acts on its diagonal.'}</FlowReadout>
    <ExactMatrices label={`Restricted ${family}, before addition`} matrices={r.restricted}/><ExactMatrices label="Used covariance after the 0.05 addition" matrices={r.used}/>
  </FlowLab>;
}

function ParameterGrid({ rows, columns, x, y, kind, colour=C.ink, cell=58 }) {
  return <g><text x={x} y={y}>{kind}</text>{Array.from({length:columns},(_,j)=><text key={j} x={x+(j+.5)*cell} y={y+31} textAnchor="middle">x{'₁₂₃₄₅'[j]}</text>)}
    {Array.from({length:rows},(_,i)=><text key={`row${i}`} x={x-6} y={y+44+(i+.5)*cell+5} textAnchor="end">{kind.startsWith('Σ')?'x':'k'}{'₁₂₃₄₅'[i]}</text>)}
    {Array.from({length:rows},(_,i)=>Array.from({length:columns},(_,j)=>{
      const covariance=kind.startsWith('Σ'), independent=!covariance||j>=i, sub=v=>'₀₁₂₃₄₅₆₇₈₉'[v], symbol=covariance?`s${sub(Math.min(i,j)+1)}${sub(Math.max(i,j)+1)}`:`μ${sub(i+1)}${sub(j+1)}`;
      return <g key={`${i}${j}`}><rect x={x+j*cell} y={y+44+i*cell} width={cell} height={cell} fill={independent?'none':C.reference} fillOpacity=".13" stroke={colour} strokeDasharray={independent?undefined:'3 4'}/><text x={x+(j+.5)*cell} y={y+44+(i+.5)*cell+5} textAnchor="middle" fill={independent?colour:C.reference}>{symbol}</text></g>;
    }))}
  </g>;
}
function countLayout(w,K,d,family){
  const cell=Math.min(58,Math.floor((w-70)/Math.max(d,1))), box=Math.min(80,Math.floor((w-60)/K)-10);
  const groups=family==='tied'?1:K, covHeight=family==='full'||family==='tied'?d*cell+90:150;
  const groupWidth=family==='spherical'?240:Math.max(d*cell+50,160), perRow=Math.max(1,Math.floor((w-40)/groupWidth)), groupRows=Math.ceil(groups/perRow);
  const covTop=207+K*cell+120;
  return {cell,box,groups,covHeight,groupWidth,perRow,groupRows,covTop,height:covTop+groupRows*covHeight+70};
}
export function GaussianParameterCounts() {
  const [K,setK]=useState(3),[d,setD]=useState(2),[family,setFamily]=useState('full'),[reset,setReset]=useState(0),r=covarianceParameterCount(K,d,family);
  return <FlowLab id="gmm-parameter-counts" label="Count the independent parameter cells for a chosen family, K and d">
    <GaussianDrawing id="D40" title="Weights, mean coordinates and independent covariance values" width={760} height={w=>countLayout(w,K,d,family).height}
      description={`${K} components and ${d} coordinates. ${r.weights} free weights after one sum constraint, ${r.means} means, ${r.covariance} covariance values; total ${r.total}. Solid covariance cells are independently adjustable; dashed mirrored cells reuse the same symbol.`}>
      {w=>{const L=countLayout(w,K,d,family);return <>
        <text x="30" y="28">K = {K} · d = {d} · {familyName(family)}</text>
        {Array.from({length:K},(_,k)=><g key={k}><rect x={40+k*(L.box+10)} y="62" width={L.box} height="42" fill="none" stroke={C.sum}/><text x={40+k*(L.box+10)+L.box/2} y="89" textAnchor="middle">π{'₁₂₃₄₅'[k]}</text></g>)}
        <path d={`M40,118 v10 H${40+K*(L.box+10)-10} v-10`} stroke={C.sum} fill="none"/><text x="40" y="156">Σ π = 1 → {r.weights} free</text>
        <ParameterGrid rows={K} columns={d} x={40} y={190} kind="Means · K × d" cell={L.cell}/>
        <text x="40" y={190+44+K*L.cell+30}>Mean coordinates: {r.means}</text>
        {Array.from({length:L.groups},(_,k)=>{
          const y=L.covTop+Math.floor(k/L.perRow)*L.covHeight,x=40+(k%L.perRow)*L.groupWidth,colour=hues[k%hues.length];
          if(family==='full'||family==='tied')return <g key={k}><ParameterGrid rows={d} columns={d} x={x} y={y} kind={family==='tied'?'Σ shared by all':`Σ component ${k+1}`} colour={colour} cell={L.cell}/></g>;
          if(family==='diag')return <g key={k}><text x={x} y={y}>Component {k+1} · diagonal</text>{Array.from({length:d},(_,j)=><g key={j}><rect x={x+j*L.cell} y={y+20} width={L.cell} height={L.cell} fill="none" stroke={colour}/><text x={x+(j+.5)*L.cell} y={y+20+L.cell/2+5} textAnchor="middle">s{'₀₁₂₃₄₅₆₇₈₉'[j+1]}{'₀₁₂₃₄₅₆₇₈₉'[j+1]}</text></g>)}<text x={x} y={y+L.cell+50}>Cross cells 0</text></g>;
          return <g key={k}><text x={x} y={y}>Component {k+1}: one variance</text><rect x={x} y={y+20} width={L.cell} height={L.cell} fill="none" stroke={colour}/><text x={x+L.cell/2} y={y+20+L.cell/2+5} textAnchor="middle">v{'₀₁₂₃₄₅₆₇₈₉'[k+1]}</text><text x={x} y={y+L.cell+50}>× identity</text></g>;
        })}
        <text x="40" y={L.height-25}>Free total: {r.weights} + {r.means} + {r.covariance} = {r.total}</text>
      </>;}}
    </GaussianDrawing>
    <FlowControls key={reset}><GaussianQuantity name="Components K" value={K} onChange={setK} min={1} max={5} step={1}/><GaussianQuantity name="Coordinates d" value={d} onChange={setD} min={1} max={5} step={1}/><FlowChoice label="Counted covariance family" options={familyOptions} value={family} onChange={setFamily}/><button type="button" onClick={()=>{setK(3);setD(2);setFamily('full');setReset(reset+1);}}>Reset</button></FlowControls>
    <FlowReadout data-count-total={r.total}>{r.weights} + {r.means} + {r.covariance} = <strong>{r.total}</strong> independent values. Mirrored cross cells repeat the same value; K = 1 has zero free weights.</FlowReadout>
    <GaussianTable caption="All four families for the current K and d" headers={['Family','Weights','Means','Covariance','Total']} rows={covarianceFamilies.map(f=>{const s=covarianceParameterCount(K,d,f);return [familyName(f),s.weights,s.means,s.covariance,s.total];})}/>
  </FlowLab>;
}

export function GaussianDiagonalDependence() {
  const r=diagonalMixtureMoments();
  return <div className="gmm-diagonal-dependence">
    <GaussianDrawing id="D41-geometry" title="Diagonal components and a separate aggregate moment ellipse" width={700} height={w=>(w-90)+275} description="Identity circles at (−2,−2) and (2,2). Arrows are mean offsets from the aggregate mean zero. The dotted amber ellipse has covariance [[5,4],[4,5]]: a moment-matching Gaussian, not the mixture's exact isodensity contour.">
      {w=><><Plane width={w} means={r.means} covariances={[r.within,r.within]} total={r.total} offsets domain={[-4,4,-4,4]}/><text x="20" y={(w-90)+184} fill={C.sum}>Dotted amber: matched moments</text><text x="20" y={(w-90)+213} fill={C.sum}>under one Gaussian</text><text x="20" y={(w-90)+246}>Not an exact mixture contour</text></>}
    </GaussianDrawing>
    {r.offsets.map((o,k)=><GaussianDrawing key={k} id={`D41-offset-${k}`} title={`${k?'Right':'Left'} mean offset outer product`} width={640} height={310} description={`Offset ${pair(o)} forms outer product [[4,4],[4,4]], multiplied by 0.5. Both components have identity within covariance.`}>
      {w=><><text x="20" y="28" fill={componentHues[k]}>{k?'Right':'Left'} offset Δμ = {pair(o)}</text><text x="20" y="63">Δμ Δμᵀ · each coordinate pair</text><MatrixCells values={r.outers[k]} x={Math.max(25,w/2-110)} y="102" label="Outer product" colour={componentHues[k]}/><text x="20" y="280">Weight .5 → half of every cell</text></>}
    </GaussianDrawing>)}
    <GaussianDrawing id="D41-sum" title="Within plus between equals aggregate covariance" width={850} height={w=>w<800?600:245} description="Within identity plus mean-offset covariance [[4,4],[4,4]] equals [[5,4],[4,5]]. Cross covariance 4 is nonzero, so the coordinates are marginally dependent although independent conditional on each source.">
      {w=>{const s=w<800;return <><MatrixCells values={r.within} x="25" y="25" label="Within · I" cellWidth={105}/><text x={s?130:250} y={s?190:104} textAnchor="middle" fill={C.sum}>+</text><MatrixCells values={r.between} x={s?25:280} y={s?235:25} label="Between · Σ π Δμ Δμᵀ" cellWidth={105}/><text x={s?130:510} y={s?400:104} textAnchor="middle" fill={C.sum}>=</text><MatrixCells values={r.total} x={s?25:540} y={s?445:25} label="Total" colour={C.sum} cellWidth={105}/></>;}}
    </GaussianDrawing>
    <p>Each source gives independent coordinates, but the shared selector moves both coordinates together. Cross covariance 4 proves marginal dependence. Zero covariance alone would not prove independence; the linked PCA example covers that converse misconception.</p>
  </div>;
}

function Buffer({ x, y, rows, columns, label, colour=C.ink, cell=12, mark }) {
  return <g data-buffer-shape={`${rows}x${columns}`}><text x={x} y={y-12}>{label}</text>{Array.from({length:rows},(_,i)=>Array.from({length:columns},(_,j)=><rect key={`${i}-${j}`} x={x+j*cell} y={y+i*cell} width={cell} height={cell} stroke={colour} strokeOpacity=".7" fill={i<mark?colour:'none'} fillOpacity=".15"/>))}<text x={x} y={y+rows*cell+27}>{rows} × {columns}</text></g>;
}
export function GaussianTwoPassBuffers() {
  const [B,setB]=useState(8),[reset,setReset]=useState(0), rows=constructedBlockRows(), old=constructedBlockState(), r=twoPassCovarianceUpdate(rows,old,B);
  const bufferHeight=Math.max(64*8,B*10), first=r.passOne[0], second=r.passTwo[0];
  return <FlowLab id="gmm-two-pass-buffers" label="Change the block size and follow two passes over one frozen old state">
    <GaussianDrawing id="D42-buffers" title="Input rows and two working responsibility blocks" width={850} height={w=>w<720?bufferHeight+B*10+740:bufferHeight+640} description={`Constructed 64 × 2 grid input; old means (−2,0), (0,0), (2,0), identity covariances, equal thirds. Block B = ${B}, responsibility buffer ${B} × 3. Pass one accumulates counts and stable means; pass two recomputes from the same old state and accumulates new-centred scatter. Every parameter updates together only after both full passes.`}>
      {w=>{const stacked=w<720,p1x=stacked?110:250,p1y=125,p2x=stacked?110:520,p2y=stacked?bufferHeight+350:125, commitY=stacked?bufferHeight+B*10+540:bufferHeight+390;return <>
        <text x="20" y="25">OLD θ₀ frozen through both passes</text><text x="20" y="56">K = 3 · d = 2 · equal weights · Σ = I</text>
        <MixtureArrow points={[[70,80],[p1x+15,80],[p1x+15,107]]} color={C.left}/>
        <MixtureArrow points={stacked?[[70,80],[w-25,80],[w-25,p2y-34],[p2x+15,p2y-34],[p2x+15,p2y-12]]:[[70,80],[p2x+15,80],[p2x+15,107]]} color={C.right}/>
        <Buffer x={20} y={125} rows={64} columns={2} cell={8} label="X input" colour={C.reference} mark={B}/>
        <Buffer x={p1x} y={p1y} rows={B} columns={3} cell={10} label="" colour={C.left}/><text x={p1x+40} y={p1y+14}>Pass 1 · r₀</text>
        <MixtureArrow points={[[55,155],[p1x-14,155]]} color={C.reference}/><text x={p1x} y={p1y+B*10+58}>B × K shares</text>
        <text x={p1x} y={bufferHeight+220}>Σ r₀ → counts N</text><text x={p1x} y={bufferHeight+251}>local centres → μ′</text>
        <MixtureArrow points={[[p1x+18,p1y+B*10+78],[p1x+18,bufferHeight+185]]} color={C.left}/>
        <Buffer x={p2x} y={p2y} rows={B} columns={3} cell={10} label="" colour={C.right}/><text x={p2x+40} y={p2y+14}>Pass 2 · SAME r₀</text>
        <text x={p2x} y={p2y+B*10+58}>recompute under θ₀</text>
        <MixtureArrow points={stacked?[[p1x,bufferHeight+280],[75,bufferHeight+280],[75,p2y-35],[p2x,p2y-35]]:[[p1x+180,bufferHeight+250],[p2x,bufferHeight+250]]}/>
        <text x={p2x} y={stacked?p2y+B*10+113:bufferHeight+310}>r₀ × (x−μ′)(x−μ′)ᵀ</text>
        <text x="20" y={commitY}>Both passes done → θ₁</text>
        <MixtureArrow points={[[p2x+16,stacked?p2y+B*10+140:bufferHeight+340],[p2x+16,commitY-35],[75,commitY-35],[75,commitY-24]]} color={C.sum}/>
        <text x="20" y={commitY+40}>Input: 64 × 2 = 128 values</text><text x="20" y={commitY+71}>Working block: B(d+K) = {B*5}</text><text x="20" y={commitY+102}>State: Kd²+Kd+K = 21</text><text x="20" y={commitY+133}>Working total: {r.storage.working}</text><text x="20" y={commitY+165}>No n × K × d residual array</text>
      </>;}}
    </GaussianDrawing>
    <FlowControls key={reset}><GaussianQuantity name="Block rows B" value={B} onChange={setB} min={1} max={64} step={1}/><button type="button" onClick={()=>{setB(8);setReset(reset+1);}}>Reset</button></FlowControls>
    <FlowReadout data-block-size={B}>{r.passOne.length} blocks in each pass. Old θ₀ stays fixed while both passes produce one update. Working storage {r.storage.working} scalar slots excludes X and the inspection tables below. These shape counts are not measured memory or timing.</FlowReadout>
    <GaussianTable caption="First block: recomputed shares match pass 1 exactly" headers={['Observed ID','(x₁, x₂)',...old.ids.map(id=>`${id} r₀`),'Pass 2 difference']} rows={first.rows.map((row,i)=>[row.id,pair(row.point),...row.shares.map(exact),exact(Math.max(...row.shares.map((v,k)=>Math.abs(v-second.rows[i].shares[k]))))])}/>
    <GaussianTable caption="Pass 1 accumulator after all 64 observed rows" headers={['Component ID','Effective N','New μ′','New weight N/64']} rows={old.ids.map((id,k)=>[id,exact(r.counts[k]),pair(r.means[k]),exact(r.updated.weights[k])])}/>
    <ExactMatrices label="Pass 2 scatter numerator" matrices={r.scatters} ids={old.ids}/><ExactMatrices label="New covariance · divide by N, then + 0.05 I" matrices={r.updated.covariances} ids={old.ids}/>
  </FlowLab>;
}

export function GaussianTwoPassNotes() {
  const rows=constructedBlockRows(), old=constructedBlockState(), empty=twoPassCovarianceUpdate(rows,{...old,weights:[.5,0,.5]},8);
  return <div>
    <GaussianTable caption="Empty-mass case · fixed inference weights .5/0/.5" headers={['Component ID','Effective N','Next state']} rows={old.ids.map((id,k)=>[id,exact(empty.counts[k]),k===1?'Unidentified mean; no division by zero':'Old state kept'])}/>
    <p>{empty.reason} This inference state lies outside the fitting-start domain, which needs positive weights.</p>
    <GaussianTable caption="All 64 constructed input rows: an 8 × 8 coordinate grid" headers={['ID','x₁','x₂']} rows={rows.map(row=>[row.id,row.point[0],row.point[1]])}/>
  </div>;
}
