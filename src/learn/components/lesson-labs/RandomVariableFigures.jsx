import { asymmetricLaw, outcomeState, jointState, conditionalState, noiseRows, withoutReplacement, fourBitStrings, sampleResiduals, cauchyMomentCutoff, paretoMomentCutoff, squareDensity, mixedCdf, curveSamples } from '../../data/random-variable-visual-models.js';
import { Figure, Compare, Values, Table, Scene, Label, Arrow, Plane, Point, MappingDrawing, PushforwardStrips, LawDrawing, MassRuler, ResidualSquares, JointGrid, MatrixDrawing, ProductRectangles, SignedChain, CellGrid, Sub, fmt, dec } from './RandomVariableDrawings.jsx';
const fair = outcomeState(),
  asymmetricMean = .25;
function NumberLine({
  label,
  values,
  mean = null,
  range = [-3, 4],
  units = 'value',
  residuals = false
}) {
  const X = x => 38 + (x - range[0]) / (range[1] - range[0]) * 264;
  const arrowsTop = 150,
    height = residuals ? arrowsTop + values.length * 22 + 40 : 170;
  return <Scene label={label} height={height}><line x1={38} x2={302} y1={90} y2={90} className="rv-axis" />{values.map((v, i) => <g key={i}><circle cx={X(v.value)} cy={90} r={5 + 12 * Math.sqrt(v.mass ?? 0)} className={`rv-area rv-${i % 2 ? 'blue' : 'gold'}`} /><Label x={X(v.value)} y={128}>{fmt(v.value)}</Label><Label x={X(v.value)} y={35}>p {v.massLabel ?? fmt(v.mass ?? 0)}</Label></g>)}{mean !== null && <><path d={`M${X(mean) - 8},85L${X(mean) + 8},85L${X(mean)},72Z`} className="rv-area rv-rose" /><Label x={X(mean)} y={61} tone="rose">μ {fmt(mean)}</Label></>}{residuals && mean !== null && values.map((v, i) => {
      const y = arrowsTop + i * 22,
        r = v.value - mean;
      return <g key={`r${i}`}><Arrow x1={X(mean)} y1={y} x2={X(v.value)} y2={y} tone={r < 0 ? 'rose' : 'gold'} dashed={r < 0} /><Label x={r < 0 ? X(v.value) - 8 : X(v.value) + 8} y={y + 5} anchor={r < 0 ? 'end' : 'start'} tone={r < 0 ? 'rose' : 'gold'}>{r > 0 ? '+' : ''}{fmt(r)}</Label></g>;
    })}<Label x={170} y={height - 6}>{units}</Label></Scene>;
}

export function PreimageFigure() {
  return <Figure job="C02" caption="The amber outline is the preimage of the event X ≤ 1: the outcomes TT, TH and HT, whose own masses add to 3/4. Two of its arrows, from TH and HT, converge on the single value 1. The dashed cyan HH route is excluded. The white ring marks the realized outcome TH; every other arrow and its probability remain part of the fixed rule."><MappingDrawing rows={fair.outcomes} threshold={1} selected="TH" /></Figure>;
}
export function FairCopiedFigure() {
  const copied = {
    xs: [0, 1],
    ys: [0, 1],
    rows: [{
      x: 0,
      y: 0,
      mass: .5
    }, {
      x: 1,
      y: 1,
      mass: .5
    }],
    cells: [{
      x: 0,
      y: 0,
      mass: .5
    }, {
      x: 0,
      y: 1,
      mass: 0
    }, {
      x: 1,
      y: 0,
      mass: 0
    }, {
      x: 1,
      y: 1,
      mass: .5
    }]
  };
  const independent = {
    ...copied,
    rows: copied.cells.map(c => ({
      ...c,
      mass: .25
    })),
    cells: copied.cells.map(c => ({
      ...c,
      mass: .25
    }))
  };
  return <Figure job="C03" caption="0 means tails and 1 heads. Independent coins assign 1/4 to every paired cell. A copied fair bit assigns 1/2 to TT and HH, zero to the two cross pairs. Both individual coins remain fair."><Compare><div><JointGrid state={independent} /><p>Independent fair coins</p></div><div><JointGrid state={copied} /><p>Copied fair coins</p></div></Compare></Figure>;
}
export function GroupingFigure() {
  return <Figure job="C04" caption="Top: each outcome's own probability, drawn as a strip whose width is its mass. Bottom: the same strips regrouped by the value of X. The TH and HT strips both flow into the one X = 1 strip, so P(X = 1) = 1/4 + 1/4 = 1/2; no mass is duplicated or lost, and the four strips still total 1."><PushforwardStrips rows={fair.outcomes} /></Figure>;
}
export function PmfSupportFigure() {
  return <Figure job="C05" caption="The stems are masses at the numerical support points 0,1,2: 1/4,1/2,1/4. Their heights sum to one; widths and intervals do not encode probabilities here."><LawDrawing law={fair.distribution} /><Values><span>p(0)=1/4</span><span>p(1)=1/2</span><span>p(2)=1/4</span></Values></Figure>;
}
export function EndpointFigure() {
  return <Figure job="C07" caption="The first interval excludes the atom at 0 and includes 1: probability 1/2. Closing 0 includes its extra 1/4, making 3/4. The choice determines whether the lower CDF level is F(0) or F(0−)."><Scene label="Two actual number-line intervals, with excluded and included endpoint atoms" height={200}>{[0, 1].map(i => <g key={i}><line x1={65} x2={275} y1={65 + i * 90} y2={65 + i * 90} className="rv-axis" /><line x1={65} x2={170} y1={65 + i * 90} y2={65 + i * 90} className="rv-line rv-gold" /><circle cx={65} cy={65 + i * 90} r={6} className={`rv-dot rv-gold ${i === 0 ? 'open' : ''}`} /><circle cx={170} cy={65 + i * 90} r={6} className="rv-dot rv-gold" /><Label x={65} y={95 + i * 90}>0</Label><Label x={170} y={95 + i * 90}>1</Label><Label x={275} y={45 + i * 90}>p {i === 0 ? '1/2' : '3/4'}</Label><Label x={170} y={35 + i * 90}>{i === 0 ? '0 < X ≤ 1' : '0 ≤ X ≤ 1'}</Label></g>)}</Scene></Figure>;
}
export function ThresholdContributionFigure() {
  return <Figure job="C08" caption="The restricted event X≥1 keeps masses 1/2 and 1/8, totaling 5/8. Its weighted value contribution is 1/2+1/4=3/4. Dividing both surviving masses by 5/8 gives 4/5 and 1/5; their conditional average is 6/5."><LawDrawing law={[{
      value: 0,
      mass: 3 / 8
    }, {
      value: 1,
      mass: 1 / 2
    }, {
      value: 2,
      mass: 1 / 8
    }]} threshold={1} /><Compare><div><MassRuler label="Original probability mass" rows={[{
          label: 'Excluded X=0',
          mass: 3 / 8
        }, {
          label: 'Included X=1',
          mass: 1 / 2
        }, {
          label: 'Included X=2',
          mass: 1 / 8
        }]} /></div><div><MassRuler label="Conditional probability after division by 5/8" rows={[{
          label: 'X=1',
          mass: 4 / 5
        }, {
          label: 'X=2',
          mass: 1 / 5
        }]} /></div></Compare></Figure>;
}
export function WeightedBalanceFigure() {
  return <Figure job="C09" caption="Each support value sits on the lever with a disc sized by its probability; the rose pivot is the mean 1/4. The arrows below add the weighted values p·x tip to tail: −1/2, then 0, then +3/4, ending at 1/4. About that pivot the weighted signed residuals are −9/16, −1/8 and 11/16, which sum to zero. Equal weights would answer a different question, with mean 1/3."><NumberLine label="Asymmetric probability-weighted lever with pivot 1/4" values={asymmetricLaw} mean={asymmetricMean} /><SignedChain label="Weighted values added tip to tail reach the mean" range={[-.8, 1.05]} total={.25} totalLabel="E[X] = 1/4" terms={[{
      label: '¼ × (−2) = −1/2',
      value: -.5
    }, {
      label: '½ × 0 = 0',
      value: 0
    }, {
      label: '¼ × 3 = 3/4',
      value: .75
    }]} /><Table label="Distances about the probability-weighted pivot" headers={['Value x', 'p', 'x − 1/4', 'p(x − 1/4)']} rows={asymmetricLaw.map(r => [fmt(r.value), fmt(r.mass), fmt(r.value - .25), fmt(r.mass * (r.value - .25))])} /></Figure>;
}
export function NonlinearAverageFigure() {
  return <Figure job="C10" caption="Both inputs −1 and +1 send their mass 1/2 into the single value 1 of x². Averaging the inputs gives 0, whose square is 0; averaging the squared values gives 1."><MappingDrawing rows={[{
      label: '−1',
      value: 1,
      mass: .5
    }, {
      label: '+1',
      value: 1,
      mass: .5
    }]} outcomeName="input x" valueName="value line x²" valueTicks={[0, 1]} label="Two inputs under squaring converge on one output value" /><Values><span>E[X] = 0</span><span>E[X²] = 1</span><span>(E[X])² = 0</span></Values></Figure>;
}
export function LinearityFigure() {
  const s = 120,
    base = 150,
    col = i => 52 + i * 80;
  const columns = [-1, 0, 1].map(x => ({
    name: `X=${fmt(x)}`,
    px: x / 3,
    py: x * x / 3
  }));
  columns.push({
    name: 'sum',
    px: 0,
    py: 2 / 3
  });
  return <Figure job="C11" caption="Each column is one equally likely outcome. The amber arrow is its weighted X value p·X; the dashed cyan arrow, starting at the amber tip, is its weighted Y value p·Y; the white dot is p·(X+Y). The last column adds the columns: E[X] = 0 and E[Y] = 2/3 stack to E[X+Y] = 2/3, the same total as adding the three white dots. Here Y = X², so linearity does not need independent coordinates."><Scene label="Weighted X and Y contributions of each outcome, stacked tip to tail" height={250}><line x1={20} x2={322} y1={base} y2={base} className="rv-axis" />{columns.map((c, i) => {
        const x = col(i),
          yA = base - c.px * s,
          yB = yA - c.py * s;
        return <g key={c.name}><Arrow x1={x - 8} y1={base} x2={x - 8} y2={yA} /><Arrow x1={x + 8} y1={yA} x2={x + 8} y2={yB} tone="blue" dashed /><circle cx={x} cy={yB} r={5} className="rv-dot rv-selected-mean" /><Label x={x} y={yB - 13}>{fmt(c.px + c.py)}</Label><Label x={x} y={226}>{c.name}</Label>{i === 2 && <><Label x={x - 14} y={(base + yA) / 2 + 5} anchor="end" tone="gold">p·X</Label><Label x={x + 18} y={(yA + yB) / 2 + 12} anchor="start" tone="blue">p·Y</Label></>}</g>;
      })}<line x1={col(3) - 40} x2={col(3) - 40} y1={40} y2={236} className="rv-grid" /></Scene><Table label="Literal distributivity in three equally likely outcomes" headers={['X', 'Y=X²', 'p·X', 'p·Y', 'p·(X+Y)']} rows={[['−1', 1, '−1/3', '1/3', 0], [0, 0, 0, 0, 0], [1, 1, '1/3', '1/3', '2/3']]} /></Figure>;
}
export function IndicatorCountFigure() {
  return <Figure job="C12" caption="The twelve nodes are actual ordered draws without replacement from M1,M2,U1,U2. Each position is marked in six of twelve outcomes, giving expected total one. Double-marked outcomes occur in only two of twelve, showing dependence."><Scene label="All twelve ordered distinct-ball arrangements" height={310}>{withoutReplacement.map((r, i) => {
        const x = 55 + i % 3 * 110,
          y = 50 + Math.floor(i / 3) * 70;
        return <g key={i}><circle cx={x - 17} cy={y} r={15} className={`rv-area rv-${r.firstMarked ? 'gold' : 'blue'}`} /><circle cx={x + 17} cy={y} r={15} className={`rv-area rv-${r.secondMarked ? 'gold' : 'blue'}`} /><Label x={x} y={y + 36}>{r.first},{r.second}</Label></g>;
      })}</Scene><Table label="Indicator outcomes, each with probability 1/12" headers={['First ball', 'Second ball', 'I₁', 'I₂', 'I₁+I₂']} rows={withoutReplacement.map(r => [r.first, r.second, r.firstMarked, r.secondMarked, r.firstMarked + r.secondMarked])} /></Figure>;
}
export function CenteredSquaresFigure() {
  return <Figure job="C13" caption="About mean 1/4, weighted squared residuals are 81/64,1/32,121/64, totaling variance 51/16. Squared units differ from the standard deviation √51/4 in the original units."><ResidualSquares pieces={asymmetricLaw} center={.25} centerName="μ" /><Table label="Every variance contribution" headers={['Value', 'p', 'Residual', 'p × residual²']} rows={asymmetricLaw.map(r => [r.value, r.mass, fmt(r.value - .25), fmt(r.mass * (r.value - .25) ** 2)])} /></Figure>;
}
export function AffineUnitsFigure() {
  return <Figure job="C14" caption="Y=−2X+10 maps −2,0,3 to 14,10,4 while preserving their masses. The negative scale reverses order and doubles distances; adding 10 translates the mean. Mean 19/2, variance 51/4, standard deviation √51/2."><NumberLine label="Original weighted support" values={asymmetricLaw} mean={.25} /><Scene label="Each same mass follows the reflected affine map" height={285}>{asymmetricLaw.map((r, i) => <g key={i}><Label x={35} y={50 + i * 85}>{r.value}</Label><Arrow x1={60} y1={45 + i * 85} x2={245} y2={45 + i * 85} /><Label x={150} y={30 + i * 85}>p={r.mass}</Label><Label x={285} y={50 + i * 85}>{-2 * r.value + 10}</Label></g>)}</Scene><NumberLine label="Reflected and shifted support, same probabilities" values={asymmetricLaw.map(r => ({
      ...r,
      value: -2 * r.value + 10
    }))} mean={9.5} range={[3, 15]} units="Y units" /></Figure>;
}
export function LossDecompositionFigure() {
  return <Figure job="C16" caption="For c = 0, each residual splits into the amber centered part x − μ and the cyan offset μ − c = 1/4. The weighted cross terms 2p(x − μ)(μ − c) are −9/32, −1/16 and +11/32; added tip to tail they return to 0. So variance 51/16 plus squared offset 1/16 gives risk 13/4."><Scene label="Actual residual segments split about mean 1/4" height={270}>{asymmetricLaw.map((r, i) => {
        const X = x => 160 + x * 42,
          y = 50 + i * 85;
        return <g key={i}><Arrow x1={X(.25)} y1={y} x2={X(r.value)} y2={y} /><Arrow x1={X(0)} y1={y + 16} x2={X(.25)} y2={y + 16} tone="blue" /><Label x={25} y={y + 40} anchor="start">x={fmt(r.value)}; centered {fmt(r.value - .25)} + offset 1/4</Label></g>;
      })}</Scene><SignedChain label="Weighted cross terms added tip to tail" range={[-.45, .45]} total={0} totalLabel="cross terms sum to 0" terms={asymmetricLaw.map(r => {
      const value = 2 * r.mass * (r.value - .25) * .25;
      return {
        label: `x=${fmt(r.value)}: ${value > 0 ? '+' : ''}${fmt(value)}`,
        value
      };
    })} /></Figure>;
}
export function SameMomentsFigure() {
  return <Figure job="C17" caption="Both laws have mean zero and variance one on the same support/probability axes. The probability of |X|≥2 differs: zero versus 1/4. The first two moments therefore do not determine the complete law."><Compare><div><LawDrawing law={[{
          value: -1,
          mass: .5
        }, {
          value: 1,
          mass: .5
        }]} range={[-2.5, 2.5]} ticks={[-2, 0, 2]} /></div><div><LawDrawing law={[{
          value: -2,
          mass: .125
        }, {
          value: 0,
          mass: .75
        }, {
          value: 2,
          mass: .125
        }]} range={[-2.5, 2.5]} ticks={[-2, 0, 2]} tone="blue" /></div></Compare></Figure>;
}
export function ConditionalRowFigure() {
  const cells = [{
    x: 0,
    y: 0,
    mass: .3
  }, {
    x: 0,
    y: 1,
    mass: .2
  }, {
    x: 1,
    y: 0,
    mass: .1
  }, {
    x: 1,
    y: 1,
    mass: .4
  }];
  const state = {
    xs: [0, 1],
    ys: [0, 1],
    rows: cells,
    cells
  };
  return <Figure job="C19" caption="The X=0 row has mass .5. Normalization gives conditional masses .6 and .4, while the marginal Y masses are .4 and .6. A separate added zero row would require dividing by zero: its conditional law is undefined."><JointGrid state={state} selectedX={0} format={dec} /><MassRuler label="Conditional Y law given X=0" format={dec} rows={[{
      label: 'Y=0',
      mass: .6
    }, {
      label: 'Y=1',
      mass: .4
    }]} /><Table label="Zero-probability extension" headers={['X row', 'Y=0 joint', 'Y=1 joint', 'Row mass', 'Conditional law']} rows={[[2, 0, 0, 0, 'not defined: 0/0']]} /></Figure>;
}
export function ProductFactorizationFigure() {
  return <Figure job="C20" caption="For independent coordinates, each of the nine cells is exactly (1/3)(1/3)=1/9. In the matching law the cell (−1,0) is zero, although its marginal product is 1/9: one failed cell disproves independence."><JointGrid state={jointState('independent')} /><Table label="Compare every independent cell with its marginal product" headers={['X', 'Y', 'Joint', <>p<sub>X</sub>p<sub>Y</sub></>]} rows={jointState('independent').cells.map(c => [fmt(c.x), fmt(c.y), '1/9', '1/9'])} /><Table label="One actual matching-law witness" headers={['Cell', 'Joint', 'Marginal product']} rows={[["X=−1,Y=0", 0, '1/9']]} /></Figure>;
}
export function CenteredProductFigure() {
  const panel = (points, name) => <ProductRectangles label={`${name} law: each pair spans a rectangle to the mean point`} points={points} xRange={[-1.6, 1.6]} yRange={[-1.6, 1.6]} ticks={[[-1, 0, 1], [-1, 0, 1]]} xLabel={<>X − μ<Sub>X</Sub></>} yLabel={<>Y − μ<Sub>Y</Sub></>} />;
  const law = sign => [-1, 0, 1].map(x => ({
    x,
    y: sign * x,
    mass: 1 / 3
  }));
  return <Figure job="C22" caption="Both means are 0, so the dashed cross-hairs meet at the mean point (0, 0). Each paired outcome spans a rectangle to that point; its label is the rectangle's signed area times the probability 1/3. Amber filled rectangles are positive products (quadrants I and III); rose dashed ones are negative (quadrants II and IV). The pair (0, 0) spans no rectangle and contributes 0. Units are the product of the two channel units."><Compare><div>{panel(law(1), 'Matching')}<p>Matching: +1/3 + 0 + 1/3, so Cov = 2/3.</p></div><div>{panel(law(-1), 'Opposite')}<p>Opposite: −1/3 + 0 − 1/3, so Cov = −2/3.</p></div></Compare></Figure>;
}
export function CorrelationUnitsFigure() {
  return <Figure job="C23" caption="Replacing the matched Y by 100Y scales covariance and Y standard deviation by 100. Their ratio stays one. Constant Y has standard deviation zero, so its correlation is undefined rather than zero."><Scene label="Same paired outcomes under a unit conversion" height={260}>{[-1, 0, 1].map((x, i) => <g key={x}><circle cx={65} cy={50 + i * 80} r={18} className="rv-area rv-gold" /><Label x={65} y={55 + i * 80}>{x}</Label><Arrow x1={90} y1={50 + i * 80} x2={250} y2={50 + i * 80} tone="blue" /><Label x={286} y={55 + i * 80}>{100 * x}</Label></g>)}</Scene><Table label="Covariance versus normalized correlation" headers={['Y representation', 'Cov(X,Y)', <>σ<sub>Y</sub></>, 'Correlation']} rows={[["Y=X", '2/3', '√(2/3)', 1], ["Y=100X", '200/3', '100√(2/3)', 1], ["Y=constant", 0, 0, 'not defined (σ = 0)']]} /></Figure>;
}
function WeightedBars({
  a,
  b,
  products,
  label
}) {
  const base = 120,
    s = 95,
    gx = i => 70 + i * 100;
  return <Scene label={label} height={250}><line x1={20} x2={320} y1={base} y2={base} className="rv-axis" />{a.map((av, i) => {
      const bv = b[i],
        x = gx(i);
      const bar = (v, dx, tone, dashed) => <rect x={x + dx} y={Math.min(base, base - v * s)} width={18} height={Math.max(1, Math.abs(v * s))} className={`rv-area rv-${tone} ${dashed ? 'rv-dashed' : ''}`} />;
      return <g key={i}>{bar(av, -20, 'gold', false)}{bar(bv, 2, 'blue', true)}{i === 2 && <><Label x={x - 11} y={av >= 0 ? base - av * s - 8 : base - av * s + 20} tone="gold">a</Label><Label x={x + 11} y={bv >= 0 ? base - bv * s - 8 : base - bv * s + 20} tone="blue">b</Label></>}<Label x={x} y={204}>x = {['−1', '0', '1'][i]}</Label><Label x={x} y={236} tone={products[i].startsWith('−') ? 'rose' : 'gold'}>{products[i]}</Label></g>;
    })}</Scene>;
}
export function WeightedCauchyFigure() {
  const r3 = Math.sqrt(3),
    a = [-1, 0, 1].map(x => x / r3),
    nonlinear = [-1, 0, 1].map(x => (x * x - 2 / 3) / r3);
  return <Figure job="C24" caption="Each outcome x = −1, 0, 1 is one coordinate. The amber bar is the weighted centered X value a = √p (x − μ); the dashed cyan bar is the weighted centered Y value b. The number under each pair is the product a·b for that coordinate, and the dot product a·b adds them. For matching Y the bars agree, the products are 1/3, 0, 1/3 and a·b = 2/3 = Cov(X,Y). For Y = X², b is nonzero but the products −1/9, 0, +1/9 cancel: a·b = 0 even though Y depends on X."><Compare><div><WeightedBars label="Matching law: weighted residual vectors a and b coordinate by coordinate" a={a} b={a} products={['1/3', '0', '1/3']} /><p>Matching: a·b = 2/3; ‖a‖² = ‖b‖² = 2/3.</p></div><div><WeightedBars label="Nonlinear law Y = X²: weighted residual vectors a and b" a={a} b={nonlinear} products={['−1/9', '0', '+1/9']} /><p>Y = X²: a·b = 0; ‖a‖² = 2/3, ‖b‖² = 2/9.</p></div></Compare></Figure>;
}
export function NonlinearWitnessFigure() {
  return <Figure job="C25" caption="Top: the rule Y = X² sends −1 and +1 to the same value 1, so Y is completely determined by X. The joint grid shows the forbidden pair (0, 1) with probability zero, although its marginal product is 2/9. Bottom: about the mean point (0, 2/3), the centered rectangles contribute −1/9, 0 and +1/9, which cancel; covariance zero coexists with dependence."><MappingDrawing rows={[0, -1, 1].map(x => ({
      label: x < 0 ? '−1' : x > 0 ? '+1' : '0',
      value: x * x,
      mass: 1 / 3
    }))} outcomeName="value of X" valueName="value line Y = X²" label="Three equally likely X values converge on two Y values" /><JointGrid state={jointState('nonlinear')} /><ProductRectangles label="Centered products of the nonlinear law about its mean point" points={[-1, 0, 1].map(x => ({
      x,
      y: x * x,
      mass: 1 / 3
    }))} mean={[0, 2 / 3]} xRange={[-1.5, 1.5]} yRange={[-.4, 1.4]} ticks={[[-1, 0, 1], [0, 2 / 3, 1]]} xLabel="X" yLabel="Y = X²" labelAbove /></Figure>;
}
export function CalibratedEstimandFigure() {
  return <Figure job="C27" caption={<>Both calibrated channels measure the same θ and share S. Weights a and 1−a preserve θ and S; local variances 1 and 4 give the optimum a = 4/5 and total variance 49/5, marked on the curve. B−A cancels θ as well as S and has variance 5.</>}><Scene label="Actual shared parameter and noise paths into calibrated channels" height={280}><Label x={170} y={25}>θ + S; Var(S)=9</Label><Arrow x1={150} y1={40} x2={70} y2={105} /><Arrow x1={190} y1={40} x2={270} y2={105} /><Label x={70} y={130}>A = θ+S+e<Sub>A</Sub></Label><Label x={270} y={130}>B = θ+S+e<Sub>B</Sub></Label><Label x={70} y={165}>Var(e<Sub>A</Sub>)=1</Label><Label x={270} y={165}>Var(e<Sub>B</Sub>)=4</Label><Arrow x1={70} y1={182} x2={150} y2={228} /><Arrow x1={270} y1={182} x2={190} y2={228} tone="blue" /><Label x={170} y={255}>(4/5) A + (1/5) B</Label></Scene><Plane label="Variance over the calibrated coefficient a" xRange={[0, 1]} yRange={[9, 13]} yTicks={[9, 11, 13]} xLabel="weight a; other weight 1−a" yLabel="variance (units²)" curves={[{
      fn: a => 9 + a * a + 4 * (1 - a) ** 2
    }]}>{({
        X,
        Y
      }) => <Point x={.8} y={9.8} X={X} Y={Y} />}</Plane></Figure>;
}
export function OuterProductPsdFigure() {
  const signed = v => v > 0 ? `+${v}` : fmt(v);
  return <Figure job="C28" caption={<>The eight actual centered vectors produce Σ = [[5,4],[4,5]]. In the drawing, amber arrows are the outcomes with S = −2 and cyan arrows those with S = +2. Projection onto w = [1,−1] gives e<sub>A</sub> − e<sub>B</sub>: four projections are 0 and four have magnitude 2, so the weighted squares total 2. This is wᵀΣw, a nonnegative variance.</>}><MatrixDrawing rows={noiseRows} /><Plane equalScale label="Each centered channel vector, from the mean point" xRange={[-3.5, 3.5]} yRange={[-3.5, 3.5]} xTicks={[-3, 0, 3]} yTicks={[-3, 0, 3]} xLabel="centered A (mV)" yLabel="centered B (mV)">{({
        X,
        Y
      }) => noiseRows.map((r, i) => <Arrow key={i} x1={X(0)} y1={Y(0)} x2={X(r.x - 10)} y2={Y(r.y - 20)} tone={r.s < 0 ? 'gold' : 'blue'} />)}</Plane><Table label="Actual projected deviations and their weighted squares" headers={[<>S, e<sub>A</sub>, e<sub>B</sub></>, <>w·z = e<sub>A</sub> − e<sub>B</sub></>, 'p(w·z)²']} rows={noiseRows.map(r => [`${signed(2 * r.s)}, ${signed(r.e)}, ${signed(r.f)}`, fmt(r.e - r.f), fmt((r.e - r.f) ** 2 / 8)])} /></Figure>;
}
export function LinearMapFigure() {
  return <Figure job="C29" caption="The 2×2 map takes each paired 2×1 channel vector into a 2×1 average/difference vector. The same eight outcomes give mean [15,10] and covariance [[4.5,0],[0,2]]. The covariance transformation is AΣAᵀ; raw means transform separately."><Compare><div><Plane equalScale label="Original eight paired channel outcomes" xRange={[6, 14]} yRange={[16, 24]} xTicks={[7, 10, 13]} yTicks={[17, 20, 23]} xLabel="A channel (mV)" yLabel="B channel (mV)">{({
            X,
            Y
          }) => noiseRows.map((r, i) => <Point key={i} x={r.x} y={r.y} X={X} Y={Y} tone={r.s < 0 ? 'gold' : 'blue'} />)}</Plane></div><div><Plane equalScale label="All eight outcomes after average and difference map" xRange={[11, 19]} yRange={[6, 14]} xTicks={[12, 15, 18]} yTicks={[7, 10, 13]} xLabel="average (A+B)/2 (mV)" yLabel="difference B−A (mV)">{({
            X,
            Y
          }) => noiseRows.map((r, i) => <Point key={i} x={(r.x + r.y) / 2} y={r.y - r.x} X={X} Y={Y} tone={r.s < 0 ? 'gold' : 'blue'} />)}</Plane></div></Compare><Table label="The actual matrix map, dimensions 2×2" headers={['Output', 'A coefficient', 'B coefficient']} rows={[["average", .5, .5], ["difference", -1, 1]]} /><Table label="Every transformed pair" headers={['A', 'B', 'Average', 'Difference']} rows={noiseRows.map(r => [r.x, r.y, (r.x + r.y) / 2, r.y - r.x])} /></Figure>;
}
export function InvalidPsdFigure() {
  return <Figure job="C30" caption="The proposed matrix drawn as cells: amber diagonal entries 1, rose off-diagonal entries −.8. For the direction w = [1,1,1], wᵀΣw adds all nine cells: three +1 and six −.8, totaling −1.8. A negative variance is impossible, so the whole proposal is rejected even though every entry lies in [−1, 1]."><CellGrid label="Proposed three-variable covariance matrix as a grid of cells" cells={[['1', '−.8', '−.8'], ['−.8', '1', '−.8'], ['−.8', '−.8', '1']]} rowNames={['Z₁', 'Z₂', 'Z₃']} colNames={['Z₁', 'Z₂', 'Z₃']} tone={(i, j) => i === j ? 'gold' : 'rose'} /><Values><span>diagonal: 3 × 1 = 3</span><span>off-diagonal: 6 × (−.8) = −4.8</span><span>wᵀΣw = 3 − 4.8 = −1.8 &lt; 0</span></Values></Figure>;
}
export function AffinePredictionFigure() {
  return <Figure job="C31" caption="For the three equally likely points Y=X², the best affine prediction is the horizontal 2/3: slope zero, risk 2/9. The conditional prediction follows all three points and has zero risk. Zero covariance does not force the best nonlinear predictor to be constant."><Plane label="Actual nonlinear outcomes and their best affine versus conditional predictions" xRange={[-1.5, 1.5]} yRange={[-.2, 1.3]} xTicks={[-1, 0, 1]} yTicks={[0, 2 / 3, 1]} xLabel="X" yLabel="Y and predictions" curves={[{
      fn: () => 2 / 3,
      tone: 'blue'
    }, {
      points: [[-1, 1], [0, 0], [1, 1]],
      tone: 'gold'
    }]}>{({
        X,
        Y
      }) => [-1, 0, 1].map(x => <g key={x}><line x1={X(x)} x2={X(x)} y1={Y(x * x)} y2={Y(2 / 3)} className="rv-reference" /><Point x={x} y={x * x} X={X} Y={Y} /></g>)}</Plane><Table label="Actual affine squared errors, versus exact conditional prediction" headers={['X', 'Y', 'Affine error', 'p × error²', 'Conditional error']} rows={[[-1, 1, '1/3', '1/27', 0], [0, 0, '−2/3', '4/27', 0], [1, 1, '1/3', '1/27', 0]]} /></Figure>;
}
export function TowerPartitionFigure() {
  return <Figure job="C33" caption="Each outcome has mass 1/4. Pooling within the two groups gives means −2 and 2, each carrying group mass 1/2. Their weighted contributions −1 and 1 pool to zero, agreeing with the direct four-outcome average."><Scene label="Four actual Y values pool through their group means into the same overall mean" height={366}>{conditionalState().rows.map((r, i) => {
        const y = 55 + i * 75,
          gy = r.g < 0 ? 93 : 243;
        return <g key={i}><Label x={35} y={y + 5}>{fmt(r.y)}</Label><Arrow x1={53} y1={y} x2={145} y2={gy} tone={r.g < 0 ? 'gold' : 'blue'} /><Label x={35} y={y + 33}>p 1/4</Label></g>;
      })}{[-2, 2].map((g, i) => <g key={g}><circle cx={170} cy={93 + i * 150} r={22} className={`rv-area rv-${i ? 'blue' : 'gold'}`} /><Label x={170} y={98 + i * 150}>{g}</Label><Arrow x1={193} y1={93 + i * 150} x2={276} y2={168} tone={i ? 'blue' : 'gold'} /><Label x={250} y={60 + i * 220}>mass 1/2</Label></g>)}<circle cx={300} cy={168} r={20} className="rv-area rv-gold" /><Label x={300} y={173}>0</Label><Label x={170} y={358}>outcomes → groups → pooled mean</Label></Scene></Figure>;
}
export function ResidualOrthogonalityFigure() {
  return <Figure job="C34" caption="Top: each outcome's Y = G − U as two segments, the cyan between part G and the amber within part −U. Bottom: each outcome as a point (G, −U); its rectangle to the origin has signed area G·(−U), and the label is that area times the probability 1/4. The amber filled rectangles (+1/2) and rose dashed rectangles (−1/2) cancel, so the cross term is zero; the weighted within squares give 1 and the between squares 4."><Scene label="Within and between segments for all four actual outcomes" height={350}>{conditionalState().rows.map((r, i) => {
        const X = x => 170 + x * 40,
          y = 45 + i * 80;
        return <g key={i}><Arrow x1={X(0)} y1={y} x2={X(r.g)} y2={y} tone="blue" /><Arrow x1={X(r.g)} y1={y + 14} x2={X(r.y)} y2={y + 14} /><Label x={25} y={y + 42} anchor="start">G={fmt(r.g)}; −U={fmt(-r.u)}; Y={fmt(r.y)}</Label></g>;
      })}</Scene><ProductRectangles label="Weighted within-times-between products as signed rectangles" points={conditionalState().rows.map(r => ({
      x: r.g,
      y: -r.u,
      mass: r.mass
    }))} xRange={[-2.6, 2.6]} yRange={[-1.6, 1.6]} ticks={[[-2, 0, 2], [-1, 0, 1]]} xLabel="between part G" yLabel="within part −U" /><p>The four weighted products +1/2, −1/2, −1/2 and +1/2 sum to 0.</p></Figure>;
}
export function InformationRefinementFigure() {
  return <Figure job="C36" caption="The same four outcomes form successively finer partitions: one pooled group, two G groups, then four individual outcomes. Population predictions 0,±2,Y have average squared risks 5,1,0. Refinement improves average risk, with the finite-L² assumptions stated in the proof."><Scene label="Actual nested partitions of the four outcomes, with their predictions" height={335}>{[['No information', [0, 0, 0, 0], 5], ['Known G', [-2, -2, 2, 2], 1], ['Known G,U', [-1, -3, 3, 1], 0]].map(([label, predictions, risk], i) => {
        const top = 45 + i * 100;
        return <g key={label}><Label x={20} y={top - 13} anchor="start">{label}; risk {risk}</Label>{predictions.map((value, j) => <g key={j}><circle cx={55 + j * 76} cy={top + 23} r={21} className={`rv-area rv-${j < 2 ? 'gold' : 'blue'}`} /><Label x={55 + j * 76} y={top + 28}>{value}</Label></g>)}{i < 2 && <path d={i === 0 ? `M30,${top + 54}H310` : `M30,${top + 54}H157 M182,${top + 54}H310`} className="rv-reference" />}</g>;
      })}</Scene><Table label="The same outcome errors under finer information" headers={['Y', 'No-info error²', 'Known-G error²', 'Full-info error²']} rows={conditionalState().rows.map(r => [r.y, r.y * r.y, 1, 0])} /></Figure>;
}
export function SubgroupCounterFigure() {
  return <Figure job="C37" caption="This separate model has group masses 3/4 and 1/4, means 2 and 6, variances 1 and 9. The pooled mean is 3, within variance 3, between variance 3, total 6. One subgroup's variance 9 exceeds the pooled 6."><Plane label="Actual subgroup versus pooled variances on a common 0..9 axis" xRange={[0, 3]} yRange={[0, 9]} xTicks={[.5, 1.5, 2.5]} yTicks={[0, 3, 6, 9]} xLabel="group A / group B / pooled" yLabel="variance (units²)">{({
        X,
        Y
      }) => [1, 9, 6].map((v, i) => <rect key={i} x={X(i + .25)} y={Y(v)} width={X(.75) - X(.25)} height={Y(0) - Y(v)} className={`rv-area rv-${i === 1 ? 'blue' : 'gold'}`} />)}</Plane><Table label="Distinct stipulated subgroup model" headers={['Group', 'Mass', 'Mean', 'Variance']} rows={[["A", .75, 2, 1], ["B", .25, 6, 9], ["Pooled", 1, 3, 6]]} /></Figure>;
}
export function DensityAreaFigure() {
  return <Figure job="C38" caption="Uniform on [0,.2] has density 5 per input unit. Height exceeds one, yet the whole area is 5×.2=1. The highlighted width .1 has probability .5; a singleton has width zero and probability zero."><Plane label="Actual density height and probability area for a narrow uniform law" xRange={[-.02, .22]} yRange={[0, 6]} xTicks={[0, .1, .2]} yTicks={[0, 3, 5]} xLabel="input (units)" yLabel="density (1/unit)" curves={[{
      points: [[0, 5], [.2, 5]]
    }]}>{({
        X,
        Y
      }) => <><rect x={X(0)} y={Y(5)} width={X(.1) - X(0)} height={Y(0) - Y(5)} className="rv-area rv-gold" /><line x1={X(.15)} x2={X(.15)} y1={Y(0)} y2={Y(5)} className="rv-reference" /></>}</Plane></Figure>;
}
export function MixedLawFigure() {
  return <Figure job="C39" caption="The atom at 0 carries probability 1/2, separately from the continuous density 1/2 on [0,1]. The CDF jumps from zero to 1/2 at zero, then rises continuously to one. A point mass is not an ordinary finite density height."><Compare><div><LawDrawing law={[{
          value: 0,
          mass: .5
        }]} range={[-.1, 1.1]} ticks={[0, .5, 1]} xLabel="atom location" /><Plane label="Continuous component of the mixed law" xRange={[-.1, 1.1]} yRange={[0, 1]} xTicks={[0, .5, 1]} xLabel="continuous value" yLabel="continuous density" curves={[{
          points: [[0, .5], [1, .5]],
          tone: 'blue'
        }]}>{({
            X,
            Y
          }) => <rect x={X(0)} y={Y(.5)} width={X(1) - X(0)} height={Y(0) - Y(.5)} className="rv-area rv-blue" />}</Plane></div><div><Plane label="CDF with the actual atom jump and continuous segment" xRange={[-.1, 1.1]} yRange={[0, 1]} xTicks={[0, .5, 1]} xLabel="threshold y" yLabel="F(y)" curves={[{
          points: [[-.1, 0], [0, 0]],
          tone: 'blue'
        }, {
          points: [[0, .5], [1, 1], [1.1, 1]],
          tone: 'blue'
        }]}>{({
            X,
            Y
          }) => <><Point x={0} y={0} X={X} Y={Y} tone="blue" open /><Point x={0} y={mixedCdf(0)} X={X} Y={Y} tone="blue" /></>}</Plane></div></Compare></Figure>;
}
export function DensityBranchesFigure() {
  return <Figure job="C41" caption="Each inverse branch ±√y contributes 1/(4√y); adding both gives 1/(2√y). The plotted portion starts at y=.04, where density is 2.5, and the arrow indicates unbounded continuation toward zero. No finite cap or atom is implied. Actual area on [.25,.81] is .4, and the full density integrates to one."><Scene label="Both true inverse branches under the square transformation" height={255}><Label x={170} y={28}>output y &gt; 0</Label><Arrow x1={150} y1={45} x2={75} y2={115} /><Arrow x1={190} y1={45} x2={265} y2={115} tone="blue" /><Label x={75} y={145}>U = −√y</Label><Label x={265} y={145}>U = +√y</Label><Label x={75} y={175}>density 1/(4√y)</Label><Label x={265} y={175}>density 1/(4√y)</Label><Arrow x1={75} y1={195} x2={150} y2={230} /><Arrow x1={265} y1={195} x2={190} y2={230} tone="blue" /></Scene><Plane label="Square density, explicitly truncated near the unbounded origin" xRange={[0, 1]} yRange={[0, 3]} xLabel="square y" yLabel="density per y unit" curves={[{
      fn: squareDensity,
      range: [.04, 1]
    }]}>{({
        X,
        Y
      }) => <><polygon points={`${X(.25)},${Y(0)} ${curveSamples(squareDensity, .25, .81).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} ${X(.81)},${Y(0)}`} className="rv-area rv-gold" /><Arrow x1={X(.04)} y1={Y(2.5)} x2={X(.015)} y2={Y(2.95)} /></>}</Plane><Values><span>E[Y]=1/3</span><span>Var(Y)=4/45</span></Values></Figure>;
}
export function CauchySidesFigure() {
  const integrand = x => x / (Math.PI * (1 + x * x));
  return <Figure job="C42" caption={`This is the truncated first-moment integrand, not the Cauchy density. The left cutoff −5 contributes −${fmt(cauchyMomentCutoff(5))}; the independent right cutoff 10 contributes +${fmt(cauchyMomentCutoff(10))}. Both magnitudes diverge logarithmically. Equal cutoffs cancel to a principal value zero, which does not define the expectation.`}><Plane label="Signed first-moment integrand with two independently chosen cutoffs" xRange={[-10, 10]} yRange={[-.2, .2]} xTicks={[-10, 0, 10]} yTicks={[-.2, 0, .2]} xLabel="x; finite displayed window" yLabel="x f(x)" curves={[{
      fn: integrand
    }]}>{({
        X,
        Y
      }) => <>{[[-5, 0, 'rose'], [0, 10, 'gold']].map(([a, b, tone]) => <polygon key={tone} points={`${X(a)},${Y(0)} ${curveSamples(integrand, a, b).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} ${X(b)},${Y(0)}`} className={`rv-area rv-${tone}`} />)}</>}</Plane><Table label="Independent cutoff magnitudes, not finite moments" headers={['Cutoff L', 'Positive side', 'Negative side at −L']} rows={[5, 10, 100].map(L => [L, fmt(cauchyMomentCutoff(L)), fmt(-cauchyMomentCutoff(L))])} /></Figure>;
}
export function ParetoThresholdFigure() {
  const alpha = 1.5,
    orders = [[1, 'k = 1', 'gold', .3], [1.5, 'k = 3/2', 'blue', .9], [2, 'k = 2', 'rose', 1.5]];
  const integrand = k => z => alpha * (10 ** z) ** (k - alpha - 1);
  return <Figure job="C43" caption={<>For α = 3/2 and x ≥ 1, the k-th moment integrand is αx<sup>k−α−1</sup>, drawn for k = 1, 3/2 and 2. The horizontal coordinate is log₁₀x, not x. Every cutoff integral is finite; the power derivation distinguishes a finite limit for k &lt; α (the mean, 3), logarithmic divergence at k = α and power divergence above α (the second moment).</>}><Plane label="Three Pareto moment integrands on a log-x coordinate" xRange={[0, 2]} yRange={[0, 2]} xTicks={[0, 1, 2]} yTicks={[0, 1, 2]} xLabel="log₁₀ x: x = 1, 10, 100" yLabel="moment integrand per dx" curves={orders.map(([k, , tone]) => ({
      fn: integrand(k),
      tone,
      dashed: tone === 'blue'
    }))} /><Values>{orders.map(([k, name, tone]) => <span key={k} className={`rv-${tone}`}>{tone === 'gold' ? 'amber solid' : tone === 'blue' ? 'cyan dashed' : 'rose solid'}: {name}</span>)}</Values><Table label="Exact analytic cutoff integrals, separate from improper limits" headers={['Moment order k', 'At cutoff 10', 'At cutoff 100', 'Improper limit']} rows={orders.map(([k, name]) => [name.slice(4), dec(paretoMomentCutoff(alpha, k, 10)), dec(paretoMomentCutoff(alpha, k, 100)), k < alpha ? 'finite: 3' : k === alpha ? 'logarithmic ∞' : 'power ∞'])} /></Figure>;
}
export function DatasetStatisticFigure() {
  return <Figure job="C44" caption="The statistic takes a whole two-row dataset as its input. The four independent fair-bit datasets each have probability 1/4; the arrows from 01 and 10 converge on the same average 1/2, which therefore has probability 1/2. The white ring marks one observed dataset. Copied bits would keep only 00 and 11, each with probability 1/2."><MappingDrawing label="Four dataset inputs converge under the sample-average rule" outcomeName="dataset (two bits)" valueName="value line: sample average" rows={[{
      label: '00',
      value: 0,
      mass: .25
    }, {
      label: '01',
      value: .5,
      mass: .25
    }, {
      label: '10',
      value: .5,
      mass: .25
    }, {
      label: '11',
      value: 1,
      mass: .25
    }]} selected="01" /></Figure>;
}
export function PairCovarianceSumFigure() {
  const tone = (i, j, v) => v === '…' ? 'pale' : i === j ? 'gold' : 'blue';
  return <Figure job="C46" caption="Every ordered pair of readings is one cell: amber diagonal cells are variances, cyan off-diagonal cells covariances. Var of the mean adds all cells and divides by n². With two fair bits, independent readings give 1/2 ÷ 4 = 1/8 and copied readings 1 ÷ 4 = 1/4. For n readings the array has n² cells, Var(Xᵢ) on the diagonal and Cov(Xᵢ, Xⱼ) off it, including both directions of each cross pair."><Compare><div><CellGrid label="Independent two-reading covariance array" cells={[['1/4', '0'], ['0', '1/4']]} rowNames={['X₁', 'X₂']} colNames={['X₁', 'X₂']} tone={tone} /><p>Independent: sum 1/2; divide by 2²: 1/8.</p></div><div><CellGrid label="Copied two-reading covariance array" cells={[['1/4', '1/4'], ['1/4', '1/4']]} rowNames={['X₁', 'X₂']} colNames={['X₁', 'X₂']} tone={tone} /><p>Copied: sum 1; divide by 2²: 1/4.</p></div></Compare><CellGrid label="General n by n ordered covariance array" cell={52} cells={[['Var', 'Cov', '…', 'Cov'], ['Cov', 'Var', '…', 'Cov'], ['…', '…', '…', '…'], ['Cov', 'Cov', '…', 'Var']]} rowNames={['X₁', 'X₂', '…', 'Xₙ']} colNames={['X₁', 'X₂', '…', 'Xₙ']} tone={tone} /></Figure>;
}
export function BinomialArrangementsFigure() {
  return <Figure job="C47" caption="The sixteen literal four-bit arrangements group by their number of ones. Six contain two ones, each carrying mass 1/16, so their common average 1/2 has probability 6/16. This is the combinatorial factor in the binomial law."><Scene label="All sixteen four-bit arrangements grouped by actual success count" height={420}>{[0, 1, 2, 3, 4].map((k, i) => {
        const rows = fourBitStrings.filter(r => r.count === k),
          top = 45 + i * 78;
        return <g key={k}><Label x={18} y={top - 15} anchor="start">k={k}; mean {k / 4}; mass {rows.length}/16</Label>{rows.map((r, j) => <Label key={r.word} x={36 + j % 3 * 110} y={top + 10 + Math.floor(j / 3) * 27} tone={k === 2 ? 'gold' : 'blue'}>{r.word}</Label>)}</g>;
      })}</Scene></Figure>;
}
export function ChebyshevFigure() {
  const law = [{
    value: -2,
    mass: .125
  }, {
    value: 0,
    mass: .75
  }, {
    value: 2,
    mass: .125
  }];
  return <Figure job="C48" caption="Mean zero, variance one. At ε=2, the two bad outcomes have total probability 1/4 and each squared value is 4. Their weighted squared contribution is 1, attaining the bound 1/4. The zero outcome contributes no square."><LawDrawing law={law} range={[-2.5, 2.5]} ticks={[-2, 0, 2]} /><ResidualSquares pieces={law} center={0} /><Table label="Literal bad-event contribution" headers={['X', 'Bad: |X|≥2', 'p', 'pX²']} rows={law.map(r => [r.value, r.value === 0 ? 'no' : 'yes', r.mass, r.mass * r.value * r.value])} /></Figure>;
}
export function SampleCenteringFigure() {
  const state = sampleResiduals([1, 2, 4]);
  return <Figure job="C49" caption="The observed values [1,2,4] have mean 7/3 (rose pivot). The arrows from the mean to each value are the residuals −4/3, −1/3 and +5/3: the rose dashed arrows to the left exactly balance the amber arrow to the right, so they sum to zero, and their squares sum to 14/3. This one linear constraint is visible; the unbiasedness proof additionally needs iid sampling and finite second moments."><NumberLine label="Observed positions, their sample mean and the residual arrows" values={[1, 2, 4].map(value => ({
      value,
      mass: 1 / 3,
      massLabel: '1/3'
    }))} mean={state.mean} range={[0, 5]} units="observed value" residuals /><Table label="Every observed residual and square" headers={['Value', 'Residual', 'Residual²']} rows={state.rows.map(r => [fmt(r.value), fmt(r.residual), fmt(r.square)])} /></Figure>;
}
export function DenominatorTargetFigure() {
  const s = 56,
    x0 = 40,
    total = 14 / 3,
    squares = [16 / 9, 1 / 9, 25 / 9];
  const bar = (y, parts, tone, dashed, partLabel) => <g>{parts.map((w, i) => {
      const start = parts.slice(0, i).reduce((a, b) => a + b, 0);
      return <g key={i}><rect x={x0 + start * s} y={y} width={w * s} height={30} className={`rv-area rv-${tone} ${dashed ? 'rv-dashed' : ''}`} />{partLabel(i, w) && <Label x={x0 + (start + w / 2) * s} y={y + 21}>{partLabel(i, w)}</Label>}</g>;
    })}</g>;
  return <Figure job="C50" caption="Top: the squared residuals 16/9, 1/9 and 25/9 of the observed X values [1,2,4] laid end to end; their total length is the numerator 14/3. Middle: the same length cut into n = 3 equal parts, each 14/9, the variance of the empirical distribution of these rows. Bottom: cut into n − 1 = 2 equal parts, each 7/3, the estimate of a population variance that is unbiased under iid sampling. The separately specified eight-outcome probability model uses population weights and ddof=0."><Scene label="One squared-residual numerator divided by two different denominators" height={290}><Label x={x0} y={30} anchor="start">Σ(x − x̄)² = 14/3</Label>{bar(42, squares, 'pale', false, (i, w) => w > .5 ? fmt(w) : '')}<Label x={x0} y={122} anchor="start" tone="gold">÷ n = 3</Label>{bar(134, [total / 3, total / 3, total / 3], 'gold', false, () => '14/9')}<Label x={x0} y={214} anchor="start" tone="blue">÷ (n − 1) = 2</Label>{bar(226, [total / 2, total / 2], 'blue', true, () => '7/3')}</Scene><Values><span>14/9: empirical-distribution variance</span><span>7/3: iid unbiased estimate</span></Values><Table label="All three paired rows, retained together" headers={['Row', 'X', 'Y']} rows={[[1, 1, 2], [2, 2, 1], [3, 4, 3]]} /></Figure>;
}
export function StreamingRecenterFigure() {
  return <Figure job="C51" caption="After [1,2], old mean is 1.5 and M₂=.5. New value 4 gives δ=2.5, new mean 7/3, and new-point residual 5/3. The update adds δ×(5/3)=25/6, making M₂=14/3; the old residuals must be recentered too."><Compare><div><NumberLine label="Old centered prefix [1,2]" values={[{
          value: 1,
          mass: .5
        }, {
          value: 2,
          mass: .5
        }]} mean={1.5} range={[0, 5]} units="old mean 1.5" /></div><div><NumberLine label="All three values around the updated mean" values={[1, 2, 4].map(value => ({
          value,
          mass: 1 / 3,
          massLabel: '1/3'
        }))} mean={7 / 3} range={[0, 5]} units="new mean 7/3" /></div></Compare><Table label="Actual old-point recentering and new point" headers={['Value', 'Old residual', 'New residual', 'New square']} rows={[[1, '−1/2', '−4/3', '16/9'], [2, '1/2', '−1/3', '1/9'], [4, 'new point', '5/3', '25/9']]} /></Figure>;
}
export function CancellationFigure() {
  return <Figure job="C52" caption="The stored values are 10¹²−1,10¹²,10¹²+1. The numerical line displays offsets from 10¹² so the residuals −1,0,1 remain visible. Centered sum 2 gives population variance 2/3. Subtracting raw second moments near 10²⁴ can lose that small difference in floating point."><NumberLine label="Literal stored readings on an explicitly translated numerical axis" values={[-1, 0, 1].map(value => ({
      value,
      mass: 1 / 3
    }))} mean={0} range={[-2, 2]} units="offset from 10¹² (same original units)" /><Table label="Centered arithmetic" headers={['Stored value', 'Residual', 'Residual²']} rows={[["10¹²−1", '−1', 1], ["10¹²", 0, 0], ["10¹²+1", 1, 1]]} /><Table label="Exact real arithmetic, before floating-point subtraction" headers={['Quantity', 'Exact value']} rows={[["E[X²]", '10²⁴ + 2/3'], ["E[X]²", '10²⁴'], ["Difference", '2/3']]} /></Figure>;
}
