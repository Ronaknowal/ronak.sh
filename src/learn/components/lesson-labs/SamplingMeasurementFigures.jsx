import { finiteProof, inclusionDesignState, jointInclusion, replacementState, calibration } from "../../data/sampling-measurement-flow-models.js";
import { useId } from "react";
import { probabilityMass } from "../../data/sampling-measurement-flow-models.js";
import { Figure, Compare, Table, Scene, Label, Arrow, Unit, UnitArray, NumberLine, Contributions, fmt } from "./SamplingMeasurementDrawings.jsx";
const population = finiteProof(),
  weighted = inclusionDesignState(),
  joint = jointInclusion();
export function CollectionTraceFigure() {
  const at = i => 42 + (i - 1) % 4 * 82;
  const arms = [["Method A", [1, 4], 85, "gold"], ["Method B", [3, 6], 255, "cyan"]];
  return <Figure job="C01" caption="Pale circles are units before assignment; a white ring marks a sampled unit. After assignment, amber circles receive method A and dashed cyan circles method B, and the records keep the same IDs. U7 and U8 are in the target but not in the frame, so no selection route reaches them. The drawing shows a process, not sample probabilities."><Scene label="Target, frame, sample, assigned conditions and records" height={590}><Label x={20} y={24} anchor="start">Target</Label>{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <Unit key={i} x={at(i)} y={i > 4 ? 115 : 57} id={`U${i}`} r={17} />)}<Arrow x1={170} y1={138} x2={170} y2={156} /><Label x={20} y={176} anchor="start">Frame</Label>{[1, 2, 3, 4, 5, 6].map(i => <Unit key={i} x={at(i)} y={i > 4 ? 267 : 209} id={`U${i}`} r={17} />)}<Arrow x1={170} y1={290} x2={170} y2={308} /><Label x={20} y={328} anchor="start">Sample</Label>{[1, 3, 4, 6].map((i, k) => <Unit key={i} x={42 + k * 82} y={361} id={`U${i}`} r={17} selected />)}{arms.map(([name, ids, x, tone], a) => <g key={name}><Arrow x1={170} y1={384} x2={x} y2={414} tone={tone} dashed={a === 1} /><Label x={x} y={436} tone={tone}>{name}</Label>{ids.map((i, k) => <Unit key={i} x={x - 30 + k * 60} y={472} id={`U${i}`} r={17} tone={tone} dashed={a === 1} />)}<Arrow x1={x} y1={495} x2={x} y2={530} tone={tone} dashed={a === 1} /><Label x={x} y={556}>Records: {ids.map(i => `U${i}`).join(", ")}</Label></g>)}</Scene></Figure>;
}
export function UnitRolesFigure() {
  return <Figure job="C02" caption="A class can be selected and assigned once while its students supply several readings. The hierarchy identifies the operation; it does not make its leaves independent."><Scene label="Class, student and reading hierarchy" height={370}><Unit x={170} y={43} id="C1" r={25} /><Label x={170} y={92}>Class selection / assignment</Label>{[80, 260].map((x, i) => <g key={x}><Arrow x1={170} y1={111} x2={x} y2={143} tone={i ? "cyan" : "gold"} /><Unit x={x} y={172} id={`S${i + 1}`} tone={i ? "cyan" : "gold"} /><Label x={x} y={217}>Student</Label>{[-35, 35].map((dx, j) => <g key={dx}><Arrow x1={x} y1={230} x2={x + dx} y2={271} tone={i ? "cyan" : "gold"} /><circle cx={x + dx} cy={282} r={6} className={`sm-${i ? "cyan" : "gold"}`} /><Label x={x + dx} y={318}>t{j + 1}</Label></g>)}</g>)}<Label x={170} y={363}>Reading at a stated time</Label></Scene></Figure>;
}
export function SelectionAssignmentFigure() {
  const rows = [["Sampled by chance", [0, 2, 4]], ["Chosen: volunteers", [0, 1, 2]]];
  const cols = [["Assigned by", "chance"], ["Condition", "observed"]];
  const names = [[["Selected", "experiment"], ["Selected", "observation"]], [["Volunteer", "experiment"], ["Convenience", "observation"]]];
  const own = k => ["gold", "cyan", "cyan", "gold", "cyan"][k],
    coin = j => j % 2 ? "cyan" : "gold";
  const dot = (key, cx, cy, tone, picked = false) => <g key={key}>{picked && <circle cx={cx} cy={cy} r={11} className="sm-ring" />}<circle cx={cx} cy={cy} r={7} className={`sm-unit sm-${tone} ${tone === "cyan" ? "sm-dashed" : ""}`} /></g>;
  return <Figure job="C03" caption="Rows say how units enter the study: a chance draw or chosen volunteers. Columns say how a unit's condition arises: a chance assignment, or the condition it already had, which we merely observe. Pale dots have no condition yet; amber dots receive method A and dashed cyan dots method B; white rings mark the sampled units. In the observed column the units arrive already carrying their own condition."><Scene label="Two-by-two grid of sampling and assignment mechanisms" height={362}>{cols.map(([a, b], c) => <g key={c}><Label x={91 + c * 162} y={22}>{a}</Label><Label x={91 + c * 162} y={41}>{b}</Label></g>)}{rows.map(([rowName, picked], r) => {
      const top = 58 + r * 152;
      return <g key={r}><Label x={16} y={top + 14} anchor="start">{rowName}</Label>{cols.map((_, c) => {
          const x0 = 16 + c * 162,
            y0 = top + 24;
          return <g key={c}><rect x={x0} y={y0} width={150} height={120} className="sm-cell" />{[0, 1, 2, 3, 4].map(k => dot(k, x0 + 27 + k * 24, y0 + 20, c ? own(k) : "pale", picked.includes(k)))}<Arrow x1={x0 + 75} y1={y0 + 34} x2={x0 + 75} y2={y0 + 50} />{picked.map((k, j) => dot(`s${k}`, x0 + 51 + j * 24, y0 + 62, c ? own(k) : coin(j)))}<Label x={x0 + 75} y={y0 + 92}>{names[r][c][0]}</Label><Label x={x0 + 75} y={y0 + 111}>{names[r][c][1]}</Label></g>;
        })}</g>;
    })}</Scene></Figure>;
}
export function EstimandWeightsFigure() {
  return <Figure job="C05" caption="Equal-student weights give 56/8=7. Equal-class weights give each class one half, and hence (4+8)/2=6."><Compare><Scene label="Two and six students: class and student weights" height={355}>{[[2, 4], [6, 8]].map(([n, v], g) => <g key={g}><Label x={20} y={25 + g * 160} anchor="start">Class {g + 1}: mean {v}</Label>{Array.from({
            length: n
          }, (_, i) => <Unit key={i} x={42 + i % 4 * 82} y={62 + g * 160 + Math.floor(i / 4) * 62} id={`S${i + 1}`} r={16} tone={g ? "cyan" : "gold"} />)}<Label x={320} y={145 + g * 160} anchor="end">Class mass 1/2</Label></g>)}</Scene><Table label="Weight attached to each student" headers={["Class", "Students", "Student target", "Class target"]} rows={[[1, 2, "1/8", "1/4"], [2, 6, "1/8", "1/12"]]} /></Compare></Figure>;
}
export function RecordIdentityFigure() {
  return <Figure job="C06" caption="Both records refer to one student in one assigned class; time and assessment version distinguish observations without inventing new assignment units."><Compare><Scene label="One identity connected to multiple records" height={330}><Unit x={170} y={43} id="C1" /><Arrow x1={170} y1={67} x2={170} y2={104} /><Unit x={170} y={133} id="S1" tone="cyan" />{[75, 265].map((x, i) => <g key={x}><Arrow x1={170} y1={162} x2={x} y2={230} tone="cyan" /><circle cx={x} cy={248} r={8} className="sm-cyan" /><Label x={x} y={286}>Record {i + 1}</Label></g>)}</Scene><Table label="Record fields retain the unit key" headers={["Class", "Student", "Method", "Time", "Rubric", "Value"]} rows={[["C1", "S1", "A", "t1", "v1", "r1"], ["C1", "S1", "A", "t2", "v1", "r2"]]} /></Compare></Figure>;
}
export function OperationalQuantityFigure() {
  const X = d => 30 + d * 10;
  return <Figure job="C07" caption="One learner, three operational measurements placed at their times after the lesson: an immediate quiz on day 0, and a delayed retention test and a new transfer task on day 28. The amber retention test is the outcome named in the opening question. These are defined tasks and times; no observed scores are supplied."><Scene label="Timeline of immediate quiz, delayed retention test and transfer task" height={215}><line x1={X(0)} x2={X(28)} y1={150} y2={150} className="sm-axis" />{[0, 7, 14, 21, 28].map(d => <g key={d}><line x1={X(d)} x2={X(d)} y1={145} y2={155} className="sm-axis" /><Label x={X(d)} y={174}>{d}</Label></g>)}<Label x={170} y={204}>days after the lesson</Label><line x1={X(0)} x2={X(0)} y1={62} y2={150} className="sm-line sm-pale" /><circle cx={X(0)} cy={150} r={7} className="sm-unit sm-pale" /><Label x={X(0) + 10} y={58} anchor="start">Immediate quiz</Label><Label x={X(0) + 10} y={78} anchor="start">recall, day 0</Label><line x1={X(28)} x2={X(28)} y1={62} y2={150} className="sm-line sm-gold" /><circle cx={X(28)} cy={150} r={7} className="sm-unit sm-gold" /><Label x={X(28) - 10} y={58} anchor="end" tone="gold">Retention test</Label><Label x={X(28) - 10} y={78} anchor="end">recall, day 28</Label><rect x={X(28) - 7} y={108} width={14} height={14} className="sm-unit sm-pale" /><Label x={X(28) - 14} y={114} anchor="end">Transfer task</Label><Label x={X(28) - 14} y={134} anchor="end">new problem</Label></Scene></Figure>;
}
export function MeasurementTraceFigure() {
  const s = calibration(0);
  return <Figure job="C08" caption="Six constructed readings sum to 72 mV. Their realized mean 12 mV is 2 mV above the 10 mV reference."><NumberLine label="Declared instrument readings" values={s.original} range={[8, 14]} ticks={[8, 10, 12, 14]} target={10} mean={12} units="mV" height={250} /></Figure>;
}
export function SharedCorrectionFigure() {
  return <Figure job="C10" caption="One correction error enters every adjusted reading. Its coefficient in the mean stays 1; independent reading errors have coefficients 1/n."><Compare><Scene label="Shared correction versus independent reading errors" height={320}><circle cx={170} cy={44} r={23} className="sm-unit sm-rose" /><Label x={170} y={49} tone="rose">C</Label>{[70, 170, 270].map((x, i) => <g key={x}><Arrow x1={170} y1={75} x2={x} y2={135} tone="rose" /><Unit x={x} y={163} id={`r${i + 1}`} tone="cyan" /><Arrow x1={x} y1={190} x2={170} y2={246} tone="cyan" /></g>)}<Label x={170} y={280}>Mean: shared C survives</Label></Scene><Contributions label="Variance of a corrected mean" rows={[{
        label: "Shared",
        value: 1,
        tone: "rose"
      }, {
        label: "Reading",
        value: 1 / 3,
        tone: "cyan"
      }]} range={[0, 1]} units="Shown for u²=σ²=1, n=3" /></Compare></Figure>;
}
export function UncertaintyRolesFigure() {
  return <Figure job="C11" caption="Type A and Type B name evaluation methods. Both can express components as variances; neither is a synonym for random or systematic error."><Scene label="Two evaluation routes feeding variance components" height={350}><Label x={85} y={25}>Repeated data</Label><Label x={255} y={25}>Other information</Label>{[85, 255].map((x, i) => <g key={x}><circle cx={x} cy={83} r={27} className={`sm-unit sm-${i ? "cyan" : "gold"}`} /><Label x={x} y={88}>{i ? "B" : "A"}</Label><Arrow x1={x} y1={117} x2={x} y2={180} tone={i ? "cyan" : "gold"} /><Label x={x} y={208}>{i ? "Reference u²" : "Repeated s²"}</Label><Arrow x1={x} y1={224} x2={170} y2={282} tone={i ? "cyan" : "gold"} /></g>)}<Label x={170} y={320}>Uncertainty components</Label></Scene></Figure>;
}
export function RubricAgreementFigure() {
  return <Figure job="C12" caption="Two blinded scorers judge the same response under one rubric. Agreement on that rubric and measurement of the intended construct are separate relationships."><Scene label="Same response to two scorers, with a separate construct link" height={360}><Unit x={170} y={40} id="R1" tone="violet" /><Label x={170} y={91}>Same response / rubric</Label>{[80, 260].map((x, i) => <g key={x}><Arrow x1={170} y1={108} x2={x} y2={154} tone={i ? "cyan" : "gold"} /><circle cx={x} cy={181} r={24} className={`sm-unit sm-${i ? "cyan" : "gold"}`} /><Label x={x} y={186}>S{i + 1}</Label></g>)}<line x1={106} x2={234} y1={181} y2={181} className="sm-line sm-violet" /><Label x={170} y={237}>Scorer agreement</Label><Arrow x1={170} y1={260} x2={170} y2={300} tone="rose" dashed /><Label x={170} y={335}>Intended ability?</Label></Scene></Figure>;
}
export function FixedPopulationFigure() {
  return <Figure job="C13" caption="All eight population values stay fixed. Total 72 divided by 8 gives target 9; randomness will enter only through selection."><UnitArray values={population.state.population} /></Figure>;
}
export function SampleStatisticFigure() {
  return <Figure job="C14" caption="The selected U1/U2 supply values 2/4: sum 6, divide by 2, realized mean 3. The full-population target remains 9."><Compare><UnitArray values={population.state.population} selected={[0, 1]} /><Scene label="Realized sample arithmetic" height={260}><Unit x={65} y={47} id="U1" value="2" tone="gold" /><Unit x={265} y={47} id="U2" value="4" tone="cyan" /><Arrow x1={65} y1={95} x2={170} y2={136} tone="gold" /><Arrow x1={265} y1={95} x2={170} y2={136} tone="cyan" /><Label x={170} y={173}>2+4 = 6</Label><Arrow x1={170} y1={186} x2={170} y2={213} /><Label x={170} y={246}>6/2 = 3</Label></Scene></Compare></Figure>;
}
export function InclusionIndicatorFigure() {
  return <Figure job="C16" caption="Only the two selected membership entries equal 1. Multiplying each entry by its fixed population value reconstructs the selected sum."><Table label="Membership and contribution" headers={["Unit", "Fixed y", "Indicator I", "Iy"]} rows={population.state.population.map((v, i) => [`U${i + 1}`, v, i < 2 ? 1 : 0, i < 2 ? v : 0])} /></Figure>;
}
export function MeanExpectationFigure() {
  return <Figure job="C17" caption="Each unit appears in 7 of 28 permitted subsets. Every fixed value therefore has expectation coefficient (7/28)/2=1/8; the contributions sum to 9."><Compare><Scene label="Seven included samples for U1" height={365}>{population.state.samples.filter(s => s.indices.includes(0)).map((s, i) => <g key={i}><Unit x={70} y={34 + i * 44} id="U1" r={15} /><Arrow x1={94} y1={34 + i * 44} x2={207} y2={34 + i * 44} /><Unit x={235} y={34 + i * 44} id={`U${s.indices[1] + 1}`} r={15} /></g>)}<Label x={170} y={360}>7 included / 28 allowed</Label></Scene><Table label="Expectation contributions" headers={["Unit", "y", "Included", "y/8"]} rows={population.state.population.map((v, i) => [`U${i + 1}`, v, population.inclusionCounts[i], fmt(v / 8)])} /></Compare></Figure>;
}
export function IndicatorDependenceFigure() {
  return <Figure job="C18" caption="At fixed sample size 2, learning that U1 is selected leaves one slot among seven other units. Joint chance 1/28 differs from the independent product 1/16."><Scene label="Fixed-size inclusion changes the second chance" height={340}><Unit x={75} y={54} id="U1" tone="gold" /><Label x={252} y={60}>P=2/8</Label><Arrow x1={75} y1={86} x2={75} y2={145} tone="gold" /><Unit x={75} y={179} id="U2" tone="cyan" /><Label x={250} y={185}>P(U2|U1)=1/7</Label><Arrow x1={75} y1={215} x2={170} y2={272} tone="cyan" /><Label x={170} y={301}>Joint: (2/8)(1/7)=1/28</Label><Label x={170} y={330} tone="rose">Cov = −3/112</Label></Scene></Figure>;
}
export function FiniteVarianceFigure() {
  return <Figure job="C19" caption="The centered cross-product sum is −168. Multiplying it by negative indicator covariance produces +4.5; (31.5+4.5)/4=9."><Compare><Table label="Centered fixed-population ledger" headers={["Unit", "y−9", "(y−9)²"]} rows={population.residuals.map((v, i) => [`U${i + 1}`, v, population.squares[i]])} /><Contributions label="Variance of selected sum" rows={[{
        label: "Diagonal",
        value: population.diagonal
      }, {
        label: "Cross",
        value: population.cross,
        tone: "cyan"
      }, {
        label: "Total",
        value: population.diagonal + population.cross,
        tone: "violet"
      }]} range={[0, 40]} units="Divide total 36 by n²=4" /></Compare></Figure>;
}
export function FrameBiasFigure() {
  return <Figure job="C20" caption="The incomplete-frame census fixes the estimate at 5. Variance 0 cannot remove its −4 discrepancy from target 9; MSE is 16."><Compare><NumberLine label="Census of the wrong frame" values={[5]} range={[0, 18]} target={9} mean={5} height={250} /><Contributions label="MSE decomposition" rows={[{
        label: "Variance",
        value: 0,
        tone: "cyan"
      }, {
        label: "Bias²",
        value: 16,
        tone: "rose"
      }]} range={[0, 18]} /></Compare></Figure>;
}
export function SubsetLawFigure() {
  const cx = i => 158 + i * 40,
    cy = k => 52 + k * 36;
  return <Figure job="C21" caption="Rows are the six possible samples and columns the four fixed units; a filled cell means that unit is in that sample. The bar and number at the left of each row give that sample's probability, and the six probabilities sum to 1. Adding the probabilities of the filled cells down a column gives the unit's inclusion chance π (amber): 7/10, 3/5, 2/5 and 3/10. A sample's chance and a unit's chance are different objects."><Scene label="Six-by-four sample-by-unit incidence matrix with sample probabilities and column inclusion sums" height={318}><Label x={20} y={30} anchor="start">P(sample)</Label>{[0, 1, 2, 3].map(i => <Label key={i} x={cx(i) + 18} y={30}>U{i + 1}</Label>)}{weighted.samples.map((r, k) => <g key={k}><Label x={52} y={cy(k) + 23} anchor="end">{fmt(r.probability)}</Label><rect x={60} y={cy(k) + 8} width={r.probability * 200} height={20} className="sm-bar" />{[0, 1, 2, 3].map(i => <rect key={i} x={cx(i)} y={cy(k)} width={36} height={32} className={r.indices.includes(i) ? "sm-cell-on" : "sm-cell"} />)}</g>)}<Label x={150} y={286} anchor="end" tone="gold">π</Label>{weighted.inclusion.map((p, i) => <Label key={i} x={cx(i) + 18} y={286} tone="gold">{fmt(p)}</Label>)}<Label x={20} y={312} anchor="start">column sums of probability</Label></Scene></Figure>;
}
export function InclusionCancellationFigure() {
  return <Figure job="C23" caption="For U1, 0.7×(2/0.7)+0.3×0=2. Summing the same cancellation across all units recovers total 24 without assuming independent inclusion."><Scene label="Included or absent contribution for U1" height={330}><Unit x={170} y={44} id="U1" value="y=2" />{[75, 265].map((x, i) => <g key={x}><Arrow x1={170} y1={103} x2={x} y2={160} tone={i ? "cyan" : "gold"} /><Label x={x} y={181}>p {i ? "0.3" : "0.7"}</Label><Label x={x} y={201}>{i ? "0" : "2/0.7"}</Label><Arrow x1={x} y1={222} x2={170} y2={275} tone={i ? "cyan" : "gold"} /></g>)}<Label x={170} y={314}>Expected contribution 2</Label></Scene></Figure>;
}
export function DenominatorTargetFigure() {
  return <Figure job="C24" caption="One expanded numerator 200/21 takes two distinct paths: a fixed denominator 4 or a selected-weight denominator 65/21."><Scene label="Fixed denominator versus realized normalized denominator" height={355}><Label x={170} y={35}>Expanded numerator 200/21</Label>{[85, 255].map((x, i) => <g key={x}><Arrow x1={170} y1={62} x2={x} y2={126} tone={i ? "cyan" : "gold"} /><Label x={x} y={166}>{i ? "÷65/21" : "÷4"}</Label><Arrow x1={x} y1={190} x2={x} y2={241} tone={i ? "cyan" : "gold"} /><Label x={x} y={278} tone={i ? "cyan" : "gold"}>{i ? "40/13" : "50/21"}</Label><Label x={x} y={320}>{i ? "Ratio mean" : "Fixed-N HT"}</Label></g>)}</Scene></Figure>;
}
function JointInclusionGrid() {
  const hatch = useId().replaceAll(":", "");
  const X = j => 92 + j * 54,
    Y = i => 46 + i * 50;
  return <Scene label="Four-by-four joint-inclusion grid with the U1 and U2 cells outlined" height={372}><defs><pattern id={hatch} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={8} height={8} className="sm-cell" /><line x1={0} y1={0} x2={0} y2={8} className="sm-hatch" /></pattern></defs>{[0, 1, 2, 3].map(j => <Label key={j} x={X(j) + 25} y={36}>U{j + 1}</Label>)}{joint.pair.map((row, i) => <g key={i}><Label x={82} y={Y(i) + 30} anchor="end">U{i + 1}</Label>{row.map((v, j) => <g key={j}><rect x={X(j)} y={Y(i)} width={50} height={46} className={v - joint.pi[i] * joint.pi[j] > 0 ? "sm-cell-on" : "sm-hatched"} fill={v - joint.pi[i] * joint.pi[j] > 0 ? undefined : `url(#${hatch})`} />{i < 2 && j < 2 && <rect x={X(j) + 2} y={Y(i) + 2} width={46} height={42} className="sm-cell-pick" />}<rect x={X(j) + 9} y={Y(i) + 13} width={32} height={21} rx={3} className="sm-cell" /><Label x={X(j) + 25} y={Y(i) + 29}>{fmt(v)}</Label></g>)}</g>)}<rect x={20} y={262} width={18} height={18} className="sm-cell-on" /><Label x={46} y={277} anchor="start">solid: <tspan className="sm-prop">πᵢⱼ − πᵢπⱼ</tspan> &gt; 0</Label><rect x={20} y={294} width={18} height={18} className="sm-hatched" fill={`url(#${hatch})`} /><Label x={46} y={309} anchor="start">hatched: <tspan className="sm-prop">πᵢⱼ − πᵢπⱼ</tspan> &lt; 0</Label><rect x={20} y={326} width={18} height={18} className="sm-cell-pick" /><Label x={46} y={341} anchor="start">white outline: U1, U2 cells</Label></Scene>;
}
export function JointInclusionVarianceFigure() {
  return <Figure job="C25" caption="The grid holds every πᵢⱼ. Its diagonal is πᵢ itself (7/10, 3/5, 2/5, 3/10), where the covariance πᵢ − πᵢ² is positive; every off-diagonal entry here is below the product πᵢπⱼ, so each pair of indicators is negatively correlated. Known-law variance uses all sixteen ordered terms; the selected-pair estimator uses the four outlined U1/U2 terms divided by joint inclusion. They share an expectation, while a realized estimate may be negative."><Compare><JointInclusionGrid /><Table label="Complete covariance-weighted contributions" headers={["i / j", "U1", "U2", "U3", "U4"]} rows={joint.terms.map((r, i) => [`U${i + 1}`, ...r.map(v => fmt(v))])} /></Compare><Compare><Table label="Observed U1/U2: four ordered selected terms" headers={["i", "j", "Term / πᵢⱼ"]} rows={joint.selectedTerms.map(r => [`U${r.i + 1}`, `U${r.j + 1}`, fmt(r.value)])} /><Table label="Whole-design observed-pair variance estimates" headers={["Subset", "p", "Estimated total variance"]} rows={joint.selected.map(r => [r.indices.map(i => `U${i + 1}`).join("+"), fmt(r.probability), fmt(r.estimate)])} /></Compare><p className="sm-caption">Known total variance {fmt(joint.known)}; mean variance {fmt(joint.meanVariance)}. First observed-pair estimate 8080/441. These are rounded views of the exact Fraction calculation below.</p></Figure>;
}
export function ReplacementHistoriesFigure() {
  const s = replacementState();
  return <Figure job="C26" caption="HH counts every draw; HT counts distinct selected units. Draw probabilities 3/4, 1/4 imply distinct-unit chances 15/16, 7/16. Both full expectations are 10."><Compare><Scene label="Two draws with replacement" height={310}><Label x={170} y={25}>First draw</Label>{[75, 265].map((x, i) => <g key={i}><Unit x={x} y={66} id={i ? "B" : "A"} value={i ? "p=1/4" : "p=3/4"} tone={i ? "cyan" : "gold"} />{[-35, 35].map((dx, j) => <g key={dx}><Arrow x1={x} y1={115} x2={x + dx} y2={180} tone={j ? "cyan" : "gold"} /><Unit x={x + dx} y={208} id={j ? "B" : "A"} tone={j ? "cyan" : "gold"} r={16} /></g>)}</g>)}<Label x={170} y={289}>Repeated IDs remain repeated draws</Label></Scene><Table label="Complete ordered histories" headers={["Draws", "Probability", "HH total", "HT total"]} rows={s.histories.map(r => [r.ids.map(i => i ? "B" : "A").join(""), fmt(r.probability), fmt(r.hh), fmt(r.ht)])} /></Compare></Figure>;
}
export function ResponsePathFigure() {
  return <Figure job="C27" caption="Selection and usable-outcome gates act successively. A response adjustment requires its own assumptions; a zero-chance target unit has no selectable path."><Scene label="Selected ID can still have a missing outcome" height={380}><Unit x={170} y={40} id="U1" />{[0, 1].map(i => <g key={i}><Arrow x1={170} y1={70 + i * 120} x2={170} y2={108 + i * 120} /><circle cx={170} cy={142 + i * 120} r={30} className={`sm-unit sm-${i ? "rose" : "gold"}`} /><Label x={170} y={147 + i * 120}>{i ? "R" : "I"}</Label><Label x={300} y={146 + i * 120} anchor="end">{i ? "Usable?" : "Selected?"}</Label></g>)}<Arrow x1={170} y1={298} x2={170} y2={327} tone="cyan" /><Label x={170} y={359}>Recorded only if I=R=1</Label></Scene></Figure>;
}
export function EstimatorSpreadFigure() {
  const X = v => 30 + v / 14 * 290,
    probabilities = weighted.samples.map(r => r.probability);
  const rows = [["Raw mean", "raw"], ["Fixed-N HT mean", "ht"], ["Normalized ratio", "ratio"]].map(([name, key]) => {
    const moments = weighted[key],
      sd = Math.sqrt(moments.variance),
      placed = [];
    probabilityMass(weighted.samples.map(r => r[key]), probabilities).forEach(m => {
      const r = 13 * Math.sqrt(m.mass);
      let lane = 0;
      while (placed.some(q => q.lane === lane && Math.abs(X(q.value) - X(m.value)) < q.r + r + 2)) lane += 1;
      placed.push({ ...m, r, lane });
    });
    return { name, mean: moments.mean, sd, dots: placed };
  });
  return <Figure job="C24b" caption="Each dot is one of the six possible pairs, placed at the estimate that pair produces; its area is proportional to the pair's probability (0.4 for U1+U2, 0.2 for U1+U3, 0.1 for each other pair). The amber triangle marks each estimator's expectation and the amber bar spans one standard deviation either side; the dashed rose segments mark the target 6 in each row. The fixed-N HT row is centred on 6 but spreads from about 2.38 to 13.33. The normalized ratio is tighter but centred at about 5.51, and the raw mean is centred at 5."><Scene label="Sampling distributions of the raw mean, fixed-N HT mean and normalized ratio over the six possible pairs" height={352}>{rows.map((row, k) => {
      const top = 30 + k * 90;
      return <g key={row.name}><line x1={X(6)} x2={X(6)} y1={top + 12} y2={top + 76} className="sm-line sm-rose" strokeDasharray="5 4" /><Label x={16} y={top} anchor="start">{row.name}: E {fmt(row.mean, 2)}, SD {row.sd.toFixed(2)}</Label>{row.dots.map(d => <circle key={d.value} cx={X(d.value)} cy={top + 28 + d.lane * 18} r={d.r} className="sm-unit sm-pale" />)}<line x1={X(row.mean - row.sd)} x2={X(row.mean + row.sd)} y1={top + 66} y2={top + 66} className="sm-line sm-gold" /><line x1={X(row.mean - row.sd)} x2={X(row.mean - row.sd)} y1={top + 61} y2={top + 71} className="sm-line sm-gold" /><line x1={X(row.mean + row.sd)} x2={X(row.mean + row.sd)} y1={top + 61} y2={top + 71} className="sm-line sm-gold" /><path d={`M${X(row.mean) - 6} ${top + 62}L${X(row.mean) + 6} ${top + 62}L${X(row.mean)} ${top + 52}Z`} className="sm-gold" /></g>;
    })}<line x1={X(6)} x2={X(6)} y1={292} y2={308} className="sm-line sm-rose" strokeDasharray="5 4" /><line x1={X(0)} x2={X(14)} y1={300} y2={300} className="sm-axis" />{[0, 2, 4, 6, 8, 10, 12, 14].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={295} y2={305} className="sm-axis" /><Label x={X(v)} y={322}>{v}</Label></g>)}<Label x={X(6)} y={346} tone="rose">target 6</Label><Label x={320} y={346} anchor="end">score</Label></Scene></Figure>;
}
