import { TreeDrawing, TreeLabel, TreeValue, TreeWire, treeColors } from './DecisionTreeFlowDrawings.jsx';

export function ProtocolDrawing() {
  return <TreeDrawing name="tree-held-out-protocol" width={420} height={500} description="Training alone fits four candidates; validation chooses one; test evaluates that saved choice">
    <TreeValue x={110} y={40} width={190} role="input">train: 341</TreeValue>
    <TreeWire points={[[110,63],[110,107]]}/>
    <TreeValue x={110} y={130} width={190} role="parameter">4 fitted models</TreeValue>
    <TreeWire points={[[110,153],[110,197]]}/>
    <TreeValue x={110} y={220} width={190}>4 loss scores</TreeValue>
    <TreeValue x={320} y={220} width={170} role="input">validation: 114</TreeValue>
    <TreeWire points={[[235,220],[205,220]]}/>
    <TreeWire points={[[110,243],[110,287]]}/>
    <TreeWire points={[[15,130],[5,130],[5,310],[15,310]]}/>
    <TreeValue x={110} y={310} width={190} role="parameter">chosen model</TreeValue>
    <TreeWire points={[[110,333],[110,377]]}/>
    <TreeValue x={110} y={400} width={190}>final report</TreeValue>
    <TreeValue x={320} y={400} width={170} role="input">test: 114</TreeValue>
    <TreeWire points={[[235,400],[205,400]]}/>
    <TreeLabel x={210} y={460}>No training-plus-validation refit</TreeLabel>
    <TreeLabel x={210} y={486}>in this experiment</TreeLabel>
  </TreeDrawing>;
}

export function CategoryDrawing() {
  const names=['red','green','blue'];
  return <TreeDrawing name="tree-category-encoding" width={400} height={350} description="Ordered numeric codes allow prefix cuts; one-hot columns allow a single named category question">
    <TreeLabel x={200} y={27}>ordered code → three one-hot columns</TreeLabel>
    {names.map((name,i)=><g key={name}>
      <TreeLabel x={50} y={97+i*83}>{name}: {i}</TreeLabel>
      <TreeWire points={[[94,91+i*83],[160,91+i*83]]}/>
      {names.map((column,j)=><g key={column}><rect x={170+j*70} y={65+i*83} width={56} height={52} fill={i===j?'#253940':'#111'} stroke={treeColors.wire}/><TreeLabel x={198+j*70} y={99+i*83} role="input">{Number(i===j)}</TreeLabel></g>)}
    </g>)}
    {names.map((name,i)=><TreeLabel key={name} x={198+i*70} y={56}>{name}</TreeLabel>)}
    <TreeLabel x={200} y={340}>green ≤ 0.5 isolates green</TreeLabel>
  </TreeDrawing>;
}

export function MissingSurrogateDrawing() {
  const rows=[[1,1,0],[2,2,0],[4,4,1],[5,1,1]];
  return <TreeDrawing name="tree-primary-surrogate-routes" width={420} height={440} description="A surrogate is evaluated against the primary split's left/right route, not against the target label">
    <TreeLabel x={210} y={30}>primary: x₁ ≤ 3 | surrogate: x₂ ≤ 3</TreeLabel>
    {rows.map(([a,b,label],i)=><g key={i}>
      <TreeValue x={68} y={80+i*74} width={126} role="input">{String.fromCharCode(65+i)}: [{a},{b}]</TreeValue>
      <TreeWire points={[[131,80+i*74],[180,80+i*74]]}/>
      <TreeLabel x={240} y={86+i*74}>{a<=3?'left':'right'} / {b<=3?'left':'right'}</TreeLabel>
      <TreeLabel x={372} y={86+i*74}>y={label}</TreeLabel>
    </g>)}
    <TreeLabel x={210} y={391} role="computed">agreement: 3 / 4 primary routes</TreeLabel>
    <TreeLabel x={210} y={427}>[missing, 4] uses surrogate → right</TreeLabel>
  </TreeDrawing>;
}

export function WeightedLeafDrawing() {
  return <TreeDrawing name="tree-weighted-leaf-mass" height={345} description="Three class-zero rows carry unit mass; one class-one row carries six units, so probabilities use mass rather than row frequency">
    <TreeLabel x={160} y={27}>class 0: three rows, weights 1 each</TreeLabel>
    {[0,1,2].map(i=><rect key={i} x={42+i*29} y={52} width={26} height={36} fill={treeColors.target}/>)}
    <TreeLabel x={160} y={123}>class 1: one row, weight 6</TreeLabel>
    {[0,1,2,3,4,5].map(i=><rect key={i} x={42+i*29} y={148} width={26} height={36} fill={treeColors.target}/>)}
    <TreeWire points={[[129,89],[15,89],[15,220],[160,220],[160,242]]}/><TreeWire points={[[216,184],[216,220],[160,220],[160,242]]}/>
    <TreeValue x={160} y={265} width={210}>p(1) = 6 / 9 = 2 / 3</TreeValue>
    <TreeLabel x={160} y={329}>unit rectangles encode weight mass</TreeLabel>
  </TreeDrawing>;
}

export function MdiDrawing() {
  // Root gain 3/32 (mass 1); the depth-two x1 questions each gain 4/9 on mass 3/8; x2 gains 1/18 on mass 6/8.
  const nodes=[{mass:1,gain:3/32,f:'x₁'}, {mass:3/8,gain:4/9,f:'x₁'}, {mass:3/8,gain:4/9,f:'x₁'}, {mass:6/8,gain:1/18,f:'x₂'}];
  const sums={x1:41/96,x2:1/24};
  const rowY=i=>64+i*62, binY={'x₁':126,'x₂':250};
  return <TreeDrawing name="tree-mdi-credit" width={420} height={370} description="Root-mass-weighted split gains flow to feature bins before normalization">
    <TreeLabel x={210} y={22}>root mass × gain for each question</TreeLabel>
    {nodes.map((node,i)=><g key={i}><TreeValue x={100} y={rowY(i)} width={180}>{node.f}: {node.mass} × {Number(node.gain.toFixed(5))}</TreeValue><TreeWire points={[[190,rowY(i)],[205,rowY(i)],[205,binY[node.f]],[228,binY[node.f]]]}/></g>)}
    <TreeValue x={318} y={binY['x₁']} width={180}>x₁ credit: {Number(sums.x1.toFixed(6))}</TreeValue>
    <TreeValue x={318} y={binY['x₂']} width={180}>x₂ credit: {Number(sums.x2.toFixed(6))}</TreeValue>
    <TreeLabel x={210} y={318}>total reduction 15/32 = 0.46875</TreeLabel>
    <TreeLabel x={210} y={352} role="computed">normalized x₁: 41/45; x₂: 4/45</TreeLabel>
  </TreeDrawing>;
}

export function HonestyDrawing() {
  return <TreeDrawing name="tree-honesty-separate-label-routes" width={420} height={480} description="Split-selection labels choose a threshold; disjoint estimation labels populate the saved leaves">
    <TreeValue x={210} y={45} width={260} role="input">split x: 0,1,2,3; y: 0,0,1,1</TreeValue>
    <TreeWire points={[[210,68],[210,112]]}/>
    <TreeValue x={210} y={135} width={175} role="parameter">saved x ≤ 1.5</TreeValue>
    <TreeWire points={[[210,158],[210,180],[40,180],[40,337]]}/>
    <TreeWire points={[[210,158],[210,180],[380,180],[380,337]]}/>
    <TreeValue x={210} y={255} width={240} role="input">estimate x: .5,2.5; y: 0,1</TreeValue>
    <TreeWire points={[[210,278],[210,300],[105,300],[105,337]]}/>
    <TreeWire points={[[210,278],[210,300],[315,300],[315,337]]}/>
    <TreeValue x={105} y={360} width={150}>left p(1) = 0</TreeValue><TreeValue x={315} y={360} width={150}>right p(1) = 1</TreeValue>
    <TreeLabel x={210} y={430}>Estimation y never chooses the threshold</TreeLabel>
    <TreeLabel x={210} y={465}>Empty estimation leaf: unavailable in this toy</TreeLabel>
  </TreeDrawing>;
}

export function MarginDrawing() {
  const fractions=[.6,.3,.1];
  return <TreeDrawing name="tree-vote-margin" height={300} description="An infinite vote calculation subtracts the largest wrong-class probability from the true-class probability">
    {fractions.map((p,i)=><g key={i}><TreeLabel x={93} y={57+i*66}>{i===0?'true class':`wrong ${i}`}</TreeLabel><rect x={170} y={33+i*66} width={p*190} height={30} fill={treeColors.computed}/><TreeLabel x={170+p*190+20} y={57+i*66}>{p}</TreeLabel></g>)}
    <TreeLabel x={160} y={272} role="computed">margin = 0.6 − 0.3 = 0.3</TreeLabel>
  </TreeDrawing>;
}

export function ThresholdSearchDrawing() {
  const x=v=>40+240*v/6;
  return <TreeDrawing name="tree-extra-threshold-search" height={306} description="Ordinary midpoint candidates and random threshold candidates both enter a label-scored choice">
    {[[1.5,3,4.5],[.8,2.7,4.1]].map((cuts,i)=><g key={i}><line x1={40} x2={280} y1={90+i*116} y2={90+i*116} stroke={treeColors.wire}/>{[1,2,4,5].map(v=><circle key={v} cx={x(v)} cy={90+i*116} r={5} fill={treeColors.input}/>)}{cuts.map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1={73+i*116} y2={107+i*116} stroke={treeColors.parameter}/><TreeLabel x={x(v)} y={137+i*116} role="parameter">{v}</TreeLabel></g>)}<TreeLabel x={160} y={44+i*116}>{i?'stipulated random candidates':'all distinct midpoints'}</TreeLabel></g>)}
    <TreeLabel x={160} y={291}>Both score labels before selecting a split</TreeLabel>
  </TreeDrawing>;
}

export function FamilyGeometryDrawing() {
  const branches=[['red',60],['green',210],['blue',360]];
  return <TreeDrawing name="tree-axis-oblique-categorical" width={420} height={860} description="An axis-aligned staircase uses successive questions; an oblique question cuts on a sum; a categorical question can have three branches">
    <g transform="translate(50,0)">
      <TreeLabel x={160} y={30}>axis questions</TreeLabel>
      <rect x={40} y={60} width={240} height={240} fill="none" stroke={treeColors.wire}/>
      <path d="M40,180H160V60M160,240H280M160,180V300" stroke={treeColors.parameter} fill="none" strokeWidth={3}/>
      <TreeLabel x={106} y={164} role="parameter">x₂ ≤ .5</TreeLabel><TreeLabel x={220} y={220} role="parameter">x₂ ≤ .25</TreeLabel><TreeLabel x={207} y={92} role="parameter">x₁ ≤ .5</TreeLabel>
      <TreeLabel x={160} y={330} role="input">x₁ →; x₂ ↑; [0,1] × [0,1]</TreeLabel>
    </g>
    <g transform="translate(50,340)">
      <TreeLabel x={160} y={30}>oblique: x₁+x₂ ≤ 1</TreeLabel>
      <rect x={40} y={60} width={240} height={240} fill="none" stroke={treeColors.wire}/>
      <line x1={40} x2={280} y1={60} y2={300} stroke={treeColors.parameter} strokeWidth={3}/>
      <TreeLabel x={160} y={330} role="input">x₁ →; x₂ ↑; [0,1] × [0,1]</TreeLabel>
    </g>
    <TreeLabel x={210} y={718}>categorical: three branches</TreeLabel>
    <TreeValue x={210} y={760} width={160} role="parameter">category?</TreeValue>
    {branches.map(([name,x])=><g key={name}><TreeWire points={[[210,783],[210,797],[x,797],[x,815]]}/><TreeLabel x={x} y={841}>{name}</TreeLabel></g>)}
  </TreeDrawing>;
}

export function MissingCandidateDrawing() {
  return <TreeDrawing name="tree-missing-candidate-routes" width={420} height={382} description="At threshold three point five, both possible routes for the missing positive row are scored, and right has lower weighted Gini">
    <TreeLabel x={210} y={28}>x=[0,1,6,missing], y=[0,0,1,1]</TreeLabel>
    <TreeValue x={210} y={86} width={200} role="parameter">candidate x ≤ 3.5</TreeValue>
    {[['missing left',110,'[0,0,1] | [1]','1/3'],['missing right',310,'[0,0] | [1,1]','0']].map(([label,x,groups,risk])=><g key={label}>
      <TreeWire points={[[210,109],[210,140],[x,140],[x,171]]}/>
      <TreeLabel x={x} y={198}>{label}</TreeLabel><TreeLabel x={x} y={246}>{groups}</TreeLabel>
      <TreeValue x={x} y={300} width={180}>weighted Gini {risk}</TreeValue>
    </g>)}
    <TreeLabel x={210} y={366} role="computed">learn missing → right at this split</TreeLabel>
  </TreeDrawing>;
}

function RouteLeaf({ x, y, lines, chosen }) {
  return <g>
    <rect x={x - 92} y={y - 30} width={184} height={60} fill="#050505" stroke={chosen ? treeColors.target : treeColors.computed} strokeWidth={chosen ? 3 : 1.5} />
    <TreeLabel x={x} y={y - 6}>{lines[0]}</TreeLabel>
    <TreeLabel x={x} y={y + 18} role="computed">{lines[1]}</TreeLabel>
  </g>;
}

export function MissingRouteDrawing() {
  const panel = (top, title, question, leftLines, rightLines, leftEdge, rightEdge, goesRight) => <g>
    <TreeLabel x={210} y={top + 22}>{title}</TreeLabel>
    <TreeLabel x={210} y={top + 50} role="input">query x = missing</TreeLabel>
    <TreeValue x={210} y={top + 90} width={250} role="parameter">{question}</TreeValue>
    <TreeWire points={[[210, top + 113], [210, top + 130], [107, top + 130], [107, top + 178]]} selected={!goesRight} />
    <TreeWire points={[[210, top + 113], [210, top + 130], [313, top + 130], [313, top + 178]]} selected={goesRight} />
    <TreeLabel x={117} y={top + 160} anchor="start">{leftEdge}</TreeLabel>
    <TreeLabel x={303} y={top + 160} anchor="end">{rightEdge}</TreeLabel>
    <RouteLeaf x={107} y={top + 208} lines={leftLines} chosen={!goesRight} />
    <RouteLeaf x={313} y={top + 208} lines={rightLines} chosen={goesRight} />
  </g>;
  return <TreeDrawing name="tree-missing-prediction-routes" width={420} height={540} description="At prediction time a missing value follows the direction stored during training; without one, it follows the child that held more training samples"
    caption="White routes are the paths a missing query takes in scikit-learn 1.7.2. Upper panel: the stored direction learned in the fit above. Lower panel: x=[0,1,2,6] with labels [0,0,0,1] has no missing values, so the split at 4 has no learned direction and a missing value goes to the child with more training samples.">
    {panel(0, 'missing seen in training', 'x ≤ 3.5? missing → right', ['x = 0, 1', 'p(1) = 0'], ['x = 6, missing', 'p(1) = 1'], '≤ 3.5', '> 3.5, missing', true)}
    {panel(270, 'no missing seen in training', 'x ≤ 4? no stored direction', ['3 training rows', 'p(1) = 0'], ['1 training row', 'p(1) = 1'], '≤ 4, missing', '> 4', false)}
  </TreeDrawing>;
}

export function NumericalObjectiveDrawing() {
  const x=value=>42+23*value;
  return <TreeDrawing name="tree-mean-median-objectives" height={325} description="The same three targets have different optimal constant answers under squared and absolute loss"
    caption="White dots are the targets 0, 1 and 10. Each thin violet horizontal segment is one target's deviation from the answer; the thick violet mark is the answer each loss chooses.">
    {[[11/3,'mean: squared loss',90],[1,'median: absolute loss',235]].map(([answer,title,y])=><g key={title}>
      <TreeLabel x={160} y={y-54}>{title}</TreeLabel><line x1={42} x2={272} y1={y} y2={y} stroke={treeColors.wire}/>
      {[0,1,10].map((value,i)=><g key={value}><line x1={x(value)} x2={x(answer)} y1={y-13-i*7} y2={y-13-i*7} stroke={treeColors.computed}/><circle cx={x(value)} cy={y} r={5} fill={treeColors.target}/><TreeLabel x={x(value)} y={y+35}>{value}</TreeLabel></g>)}
      <line x1={x(answer)} x2={x(answer)} y1={y-40} y2={y+9} stroke={treeColors.computed} strokeWidth={3}/>
      <TreeLabel x={160} y={y+69} role="computed">answer {answer===1?'1':'11/3'}</TreeLabel>
    </g>)}
  </TreeDrawing>;
}

export function MonotonicDrawing() {
  const ys=[[0,1,0,1,1],[0,.5,.5,1,1]];
  return <TreeDrawing name="tree-monotonic-actual-outputs" width={420} height={392} description="Executed library outputs on one-dimensional ordered queries show the constrained probability never decreases">
    {[0,1].map(i=><g key={i}>
      <TreeLabel x={210} y={24+i*177}>{i?'nondecreasing constraint':'unconstrained fit'}</TreeLabel>
      <polyline points={ys[i].map((v,j)=>`${50+j*80},${132+i*177-v*65}`).join(' ')} fill="none" stroke={treeColors.computed} strokeWidth={2}/>
      {ys[i].map((v,j)=><g key={j}><circle cx={50+j*80} cy={132+i*177-v*65} r={5} fill={treeColors.computed}/><TreeLabel x={50+j*80} y={164+i*177} role="input">{j}</TreeLabel><TreeLabel x={50+j*80} y={117+i*177-v*65}>{v}</TreeLabel></g>)}
    </g>)}
    <TreeLabel x={210} y={376}>Query x →; outputs are p(1), not labels</TreeLabel>
  </TreeDrawing>;
}
