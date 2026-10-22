import { EFigure, EScene, EResponsive, ELabel, EArrow, ETable, EBars, ec, ef } from './ExponentialReadingPrimitives.jsx';
import { enumerateBits, conditionalAveraging, summaryComparison, SUFFICIENCY_REFERENCE } from '../../data/exponential-reading-models.js';

const neutral = '#ded5bf';
const countOf = bits => bits.reduce((a, b) => a + b, 0);
const binomial4 = [1, 4, 6, 4, 1];
const superscripts = ['⁰', '¹', '²', '³', '⁴'];

export function EBits({ bits, name, colour=ec[0] }) {
  return <div className="ef-bit-record"><p>{name}</p><EResponsive maximum={420}>{width=>{
    const cell=Math.min(38,(width-20)/bits.length),start=(width-cell*bits.length)/2;
    return <EScene label={name+'; ordered record '+bits.join('')} width={width} height={70}>{bits.map((bit,i)=><g key={i}><circle cx={start+(i+.5)*cell} cy={24} r={Math.min(14,cell*.36)} fill={bit?colour:'#171717'} stroke={colour}/><ELabel x={start+(i+.5)*cell} y={29} anchor="middle" colour={bit?'#171717':colour}>{bit}</ELabel><ELabel x={start+(i+.5)*cell} y={60} anchor="middle">{i+1}</ELabel></g>)}</EScene>;
  }}</EResponsive></div>;
}
// One record as four bit squares: filled for a one, hollow for a zero.
function Chip({ bits, x, y, cell = 12, colour = neutral, first = null }) {
  return <g>{bits.map((bit, i) => {
    const c = i === 0 && first ? first : colour;
    return <rect key={i} x={x + i * (cell + 2)} y={y} width={cell} height={cell} fill={bit ? c : '#171717'} stroke={c} strokeWidth={1.5} />;
  })}</g>;
}
// The sixteen four-trial records arranged by their count S, with arrows into the value of S.
// mode "fibres" selects the S=2 fibre and adds its two conditional stacks; mode "first" marks the first bit.
export function FibreMap({ mode = 'fibres' }) {
  const records = enumerateBits(), stacks = mode === 'fibres';
  const title = (stacks ? 'Sixteen records grouped by their count S into fibres of sizes 1, 4, 6, 4, 1; beside the map, the S=2 fibre under p=1/5 and p=4/5 has six equal conditional masses 1/6. '
    : 'The same sixteen records with the first bit marked; in fibre S=s the fraction of records whose first bit is 1 is s/4. ')
    + Array.from({ length: 5 }, (_, s) => 'S=' + s + ': ' + records.filter(b => countOf(b) === s).map(b => b.join('')).join(', ')).join('; ');
  return <EResponsive>{w => {
    const colW = 80, chipW = 4 * 14 - 2, rowGap = 20, colH = 6 * rowGap, stackW = 200;
    const wide = stacks ? w >= 8 + 5 * colW + 20 + stackW : w >= 8 + 5 * colW;
    const perRow = wide ? 5 : Math.max(1, Math.min(3, Math.floor((w - 8) / colW))), groups = wide ? [[0, 1, 2, 3, 4]] : perRow === 3 ? [[0, 1, 2], [3, 4]] : Array.from({ length: Math.ceil(5 / perRow) }, (_, r) => [0, 1, 2, 3, 4].slice(r * perRow, r * perRow + perRow));
    const rowH = 22 + colH + 112;
    const stackRow = stacks && !wide ? 1 : 0;
    const height = groups.length * rowH + stackRow * (colH + 110) + 6;
    const parts = [];
    groups.forEach((group, r) => {
      const top = r * rowH + 22, base = top + colH, axis = base + 44;
      const width = group.length * colW, left = wide ? 8 : Math.max(8, (w - width) / 2);
      parts.push(<line key={'axis' + r} x1={left + 6} x2={left + width - 6} y1={axis} y2={axis} stroke="#888" />);
      group.forEach((s, k) => {
        const cx = left + (k + .5) * colW, fibre = records.filter(b => countOf(b) === s);
        const selected = stacks && s === 2, colour = selected ? ec[0] : neutral;
        const ones = fibre.filter(b => b[0]).length;
        parts.push(<g key={'s' + s}>
          {fibre.map((bits, j) => <Chip key={bits.join('')} bits={bits} x={cx - chipW / 2} y={base - (fibre.length - j) * rowGap + 4} colour={colour} first={mode === 'first' ? ec[0] : null} />)}
          <EArrow x1={cx} y1={base + 8} x2={cx} y2={axis - 3} colour={selected ? ec[0] : '#aaa'} />
          <line x1={cx} x2={cx} y1={axis} y2={axis + 6} stroke="#888" />
          <ELabel x={cx} y={axis + 26} anchor="middle" colour={selected ? ec[0] : '#ddd'}>S={s}</ELabel>
          <ELabel x={cx} y={axis + 50} anchor="middle" colour={mode === 'first' ? ec[0] : '#ddd'}>{mode === 'first' ? `${ones}/${fibre.length}=${s}/4` : `C(4,${s})=${binomial4[s]}`}</ELabel>
        </g>);
      });
    });
    if (stacks) {
      const top = wide ? 22 : groups.length * rowH + 22, left = wide ? 8 + 5 * colW + 20 : Math.max(8, (w - stackW) / 2);
      ['1/5', '4/5'].forEach((p, k) => {
        const x = left + 14 + k * 92;
        parts.push(<g key={'stack' + k}>
          <ELabel x={x + 22} y={top - 6} anchor="middle" colour={ec[0]}>p={p}</ELabel>
          {Array.from({ length: 6 }, (_, j) => <g key={j}><rect x={x} y={top + j * rowGap} width={44} height={rowGap} fill={ec[0]} fillOpacity={.28} stroke={ec[0]} /><ELabel x={x + 22} y={top + j * rowGap + 15} anchor="middle">1/6</ELabel></g>)}
        </g>);
      });
      ['conditional on S=2:', 'same law for both p,', 'p cancels'].forEach((line, k) => parts.push(<ELabel key={'note' + k} x={left + 4} y={top + colH + 30 + k * 22} colour={ec[0]}>{line}</ELabel>));
    }
    return <EScene label={title} width={w} height={height}>{parts}</EScene>;
  }}</EResponsive>;
}
// A retained count regenerates a record: 1001 is summarized as S=2, and a uniform draw from the fibre replaces it.
function RegenerateDrawing() {
  const fibre = enumerateBits().filter(b => countOf(b) === 2);
  return <EResponsive>{w => {
    const perRow = w >= 460 ? 6 : 3, slot = 72, chipW = 54, rows = 6 / perRow, cx = w / 2;
    const left = (w - perRow * slot) / 2, chipTop = 150;
    const height = chipTop + rows * 60 + 10;
    return <EScene label="The recorded observation 1001 is reduced to S=2; a parameter-free draw then picks one of the six S=2 records with probability 1/6 each, so the historical record is not recovered." width={w} height={height}>
      <ELabel x={cx} y={16} anchor="middle" colour={ec[0]}>recorded X=1001</ELabel>
      <Chip bits={[1, 0, 0, 1]} x={cx - 34} y={26} cell={15} colour={ec[0]} />
      <EArrow x1={cx} y1={47} x2={cx} y2={70} />
      <circle cx={cx} cy={92} r={20} fill="none" stroke={ec[0]} strokeWidth={2} />
      <ELabel x={cx} y={97} anchor="middle">S=2</ELabel>
      {fibre.map((bits, i) => {
        const r = Math.floor(i / perRow), c = i % perRow, x = left + (c + .5) * slot, y = chipTop + r * 60;
        return <g key={bits.join('')}>
          {r === 0 && <EArrow x1={cx + (x - cx) * .25} y1={114} x2={cx + (x - cx) * .9} y2={chipTop - 8} colour="#aaa" />}
          <Chip bits={bits} x={x - chipW / 2} y={y} colour={neutral} />
          <ELabel x={x} y={y + 34} anchor="middle">1/6</ELabel>
        </g>;
      })}
    </EScene>;
  }}</EResponsive>;
}
// Completeness: E[g(S)] is a weighted sum over the five fibres; the weights are polynomial terms in t=p/(1−p).
function CompletenessDrawing() {
  const bars = [[1, '1/2'], [1 / 4, '1/5']];
  return <EResponsive>{w => {
    const left = 12, right = w - 12, span = right - left, narrow = span / 5 < 46, circleY = narrow ? 48 : 34, radius = narrow ? Math.min(16, span / 10 - 2) : 20, barH = 26;
    const barY = narrow ? [132, 228] : [118, 214];
    const pieces = bars.map(([t]) => { const terms = binomial4.map((c, s) => c * t ** s), total = terms.reduce((a, b) => a + b, 0); let at = left; return terms.map(term => { const x = at, width = span * term / total; at += width; return { x, width, term }; }); });
    const fills = [neutral, ec[0], neutral, ec[0], neutral];
    return <EScene label="Five fibres S=0 to 4 feed five terms g(s)C(4,s)tˢ of one polynomial. At t=1 (p=1/2) the terms are 1, 4, 6, 4, 1 out of 16; at t=1/4 (p=1/5) the same terms are reweighted to 256, 256, 96, 16, 1 out of 625." width={w} height={barY[1] + barH + 14}>
      {binomial4.map((c, s) => {
        const cx = left + span * (s + .5) / 5, seg = pieces[0][s];
        return <g key={s}>
          <circle cx={cx} cy={circleY} r={radius} fill="none" stroke={ec[0]} strokeWidth={2} />
          <ELabel x={cx} y={circleY + 5} anchor="middle">{narrow ? s : `g(${s})`}</ELabel>
          <EArrow x1={cx} y1={circleY + radius + 2} x2={seg.x + seg.width / 2} y2={barY[0] - 4} colour="#aaa" />
        </g>;
      })}
      {narrow && <ELabel x={left} y={16} colour={ec[0]}>circles: g(s), s=0…4</ELabel>}
      {pieces.map((row, b) => <g key={b}>
        {b===1 && <ELabel x={left} y={barY[b] - 12} colour="#ddd">t=1/4 (p=1/5)</ELabel>}
        {row.map((seg, s) => <g key={s}>
          <rect x={seg.x} y={barY[b]} width={Math.max(.5, seg.width)} height={barH} fill={fills[s]} fillOpacity={s % 2 ? .75 : .35} stroke="#171717" />
          {seg.width >= 34 && <ELabel x={seg.x + seg.width / 2} y={barY[b] + 18} anchor="middle" colour="#f2f2f2" halo>{`t${superscripts[s]}`}</ELabel>}
        </g>)}
      </g>)}
      <ELabel x={left} y={barY[0] + barH + 22} colour="#ddd">t=1 (p=1/2)</ELabel>
    </EScene>;
  }}</EResponsive>;
}
export function EstimatorDistributions({p=.2,controls=null}) {
  const s=conditionalAveraging(p),values=[0,.25,.5,.75,1];
  return <EBars label="First bit and conditional average: exact estimator distributions" columns={['Estimator value','X₁ probability','S/4 probability']} rows={values.map(v=>[v,s.first.find(r=>r.value===v)?.mass||0,s.averaged.find(r=>r.value===v)?.mass||0])} max={1} controls={controls}/>;
}
export const SUMMARY_RECORDS = [
  ['11110011', 'Reference 11110011 (A 4, B 2)'],
  ['11101110', '11101110: one success moved A→B'],
  ['11001111', '11001111: two moved A→B'],
  ['11100011', '11100011: one success removed'],
];
export function ModelRecords({bits=SUFFICIENCY_REFERENCE,grouped=false,pA=.8,pB=.3,controls=null}) {
  const s=summaryComparison(bits,pA,pB,grouped);
  return <><EBits name="Reference record: positions 1–4 are group A, positions 5–8 group B" bits={SUFFICIENCY_REFERENCE}/><EBits name={'Current record '+bits.join('')} bits={bits} colour={ec[1]}/><p>Model: {grouped?'independent groups':'one common probability'}. Current/reference likelihood ratio: {ef(s.ratio)}. Counts A/B: {s.groupCounts.join('/')}; total {s.total}.</p>{controls}<ETable label="Complete ordered likelihood comparison" columns={['Record','A count','B count','Total','Log likelihood']} rows={[[SUFFICIENCY_REFERENCE.join(''),...s.referenceCounts,6,ef(s.referenceLogLikelihood)],[bits.join(''),...s.groupCounts,s.total,ef(s.logLikelihood)]]}/></>;
}
export function FoundationDrawing({id}) {
  let child;
  if(id==='E02')child=<><p>Each record is four squares in trial order: a filled square is a one, a hollow square a zero.</p><FibreMap/></>;
  else if(id==='E04')child=<RegenerateDrawing/>;
  else if(id==='E05')child=<><EBits name="Two successes in four trials" bits={[1,1,0,0]}/><EBits name="Two successes in eight trials" bits={[1,1,0,0,0,0,0,0]}/><p>The count is 2 in each. Known n is 4 versus 8; the likelihood powers differ.</p></>;
  else if(id==='E06')child=<><p>The same map as above; the amber square in each record is its first bit X₁. Under each column: how many of its records start with a one.</p><FibreMap mode="first"/></>;
  else if(id==='E08'){const s=conditionalAveraging();child=<><EBars label="Total variance decomposed into conditional mean and residual" columns={['Term','Variance contribution at p=.2']} rows={[["Var(S/4)",s.averagedVariance],['E[(X₁−S/4)²]',s.residual],['Var(X₁)',s.firstVariance]]} max={s.firstVariance}/><ETable label="Every residual at p=.2" columns={['Record','S/4','X₁−S/4','Mass × residual²']} rows={s.rows.map(r=>[r.bits.join(''),r.count/4,r.first-r.count/4,ef(r.mass*(r.first-r.count/4)**2)])}/></>;}
  else if(id==='E09')child=<EBars label="Distinct likelihood ratios identify five minimal fibres" columns={['Count S','L(p=2/3)/L(p=1/3)']} rows={Array.from({length:5},(_,s)=>[s,2**(2*s-4)])}/>;
  else if(id==='E10')child=<><CompletenessDrawing/><p>Each fibre s supplies one term g(s)C(4,s)tˢ. At t=1 the terms have weights 1, 4, 6, 4 and 1 out of 16 (the fibre probabilities at p=1/2); at t=1/4 they become 256, 256, 96, 16 and 1 out of 625 (p=1/5). E<sub>p</sub>[g(S)]=0 must hold under every such weighting.</p></>;
  else if(id==='E11')child=<><EBits name="Six successes, two failures" bits={[1,1,1,1,0,0,1,1]}/><EBars label="The two counted likelihood exponents" columns={['Outcome','Number of factors']} rows={[["p: success",6],['1−p: failure',2]]} max={8}/></>;
  else if(id==='E12')child=<><EResponsive>{w=><EScene label="Two distinct raw Poisson datasets collect the same count" width={w} height={180}>{[[0,3,1],[2,1,1]].map((xs,r)=><g key={r}>{xs.map((x,i)=><g key={i}><circle cx={30+i*(w-60)/2} cy={25+r*90} r={20} fill="none" stroke={ec[r]}/><ELabel x={30+i*(w-60)/2} y={30+r*90} anchor="middle">{x}</ELabel></g>)}<ELabel x={12} y={70+r*90}>S=4</ELabel></g>)}</EScene>}</EResponsive><p>First factorial product 6; second product 2. Likelihood ratio first/second is 1/3 at every positive rate. Both share λ⁴ exp(−3λ).</p></>;
  else if(id==='E13')child=<><EBits name="Observation whose factors are collected" bits={[1,1,0,1]}/><EResponsive>{w=><EScene label="Observed record separates into base mass and parameter interaction" width={w} height={200}><EArrow x1={w/2} y1={12} x2={w/2} y2={45}/><circle cx={w/2} cy={78} r={26} fill="none" stroke={ec[0]}/><ELabel x={w/2} y={83} anchor="middle">S=3</ELabel><EArrow x1={w/2} y1={107} x2={w/2} y2={142}/><ELabel x={12} y={180}>h(x) × g<tspan baselineShift="sub" fontSize="72%">θ</tspan>(S(x))</ELabel></EScene>}</EResponsive><p>h supplies parameter-free relative raw weight. g carries the parameter interaction with the statistic; the declared reference measure remains part of the model.</p></>;
  else if(id==='E15')child=<><EBits name="11110011: long initial run" bits={[1,1,1,1,0,0,1,1]}/><EBits name="10101111: different runs" bits={[1,0,1,0,1,1,1,1]} colour={ec[1]}/><p>Both counts are 6. Order differs, so a serial-pattern question needs distinctions the iid count discarded.</p></>;
  else throw new Error('Unknown static foundational object '+id);
  return <EFigure id={id}>{child}</EFigure>;
}
