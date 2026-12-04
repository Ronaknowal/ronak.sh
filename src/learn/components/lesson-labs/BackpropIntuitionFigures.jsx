import { BackpropFigure, BackpropTable, Canvas, Flow, cellStyle, flowLayout, gridItem, ink, opItem, titleItem } from './BackpropShared.jsx';
import './backprop-intuition.css';

// §3: the two reuses inside Y = AB, drawn on the arrays. One entry of A reaches a whole
// row of Y; one entry of B is used by every example row. Values are a small constructed case.
const A = [[2, -1], [5, 1]];
const B = [[3, -2, 1], [1, 4, 0]];
const G = [[2, -1, 1], [-1, 3, 2]];
const Y = A.map(row => B[0].map((_, j) => row.reduce((sum, value, k) => sum + value * B[k][j], 0)));
const s = value => String(value).replace('-', '−');

function reuseItems(which) {
  return fs => {
    const c = 2.2 * fs;
    const g = spec => gridItem({ cw: c, ...spec }, fs);
    const aEntry = which === 'A';
    return [
      titleItem(aEntry ? 'A₁₁ = 2 reaches every output in row 1' : 'B₁₁ = 3 is used by every example row'),
      g({ label: 'A [N,D]', colour: ink.data, rows: 2, cols: 2, style: () => cellStyle.data, text: (r, k) => s(A[r][k]), trace: aEntry ? { cells: [[0, 0]] } : { col: 0 } }),
      opItem('×', fs),
      g({ label: 'B [D,H]', colour: ink.param, rows: 2, cols: 3, style: () => cellStyle.param, text: (r, k) => s(B[r][k]), trace: aEntry ? { row: 0 } : { cells: [[0, 0]] } }),
      opItem('=', fs),
      g({ label: 'Y [N,H]', colour: ink.computed, rows: 2, cols: 3, style: () => cellStyle.computed, text: (r, k) => s(Y[r][k]), trace: aEntry ? { row: 0 } : { col: 0 } }),
      opItem('', fs),
      g({ label: 'G = ∂L/⁠∂Y', colour: ink.grad, rows: 2, cols: 3, style: () => cellStyle.grad, text: (r, k) => s(G[r][k]), trace: aEntry ? { row: 0 } : { col: 0 } }),
    ];
  };
}

function ReuseCanvas({ which }) {
  const items = reuseItems(which);
  const describe = which === 'A'
    ? 'A is 2 by 2 with rows (2, −1) and (5, 1); B is 2 by 3 with rows (3, −2, 1) and (1, 4, 0); Y = AB has rows (5, −8, 2) and (16, −6, 5); the incoming sensitivities G have rows (2, −1, 1) and (−1, 3, 2). Outlined: entry A11, row 1 of B, row 1 of Y and row 1 of G.'
    : 'The same arrays. Outlined: entry B11, column 1 of A, column 1 of Y and column 1 of G.';
  return <Canvas label={describe} maxWidth={680} size={(width, rem) => Math.max(13, Math.min(17, 0.75 * rem, width / 30))} height={(W, fs) => flowLayout(items(fs), W - 2, fs).height}>{({ width: W, fs }) => <g transform="translate(1 0)"><Flow layout={flowLayout(items(fs), W - 2, fs)} fs={fs} /></g>}</Canvas>;
}

export function MatrixSensitivityFigure() {
  return <BackpropFigure id="matrix-sensitivity" title="One entry of A reaches a row of outputs; one entry of B is used by every row">
    <ReuseCanvas which="A" />
    <p className="bp-equation">Collect at A₁₁ along row 1: <span className="bp-c-grad">∂L/⁠∂A₁₁</span> = G₁₁B₁₁ + G₁₂B₁₂ + G₁₃B₁₃ = 2 × 3 + (−1) × (−2) + 1 × 1 = <strong className="bp-c-grad">9</strong>. The sum runs over the output column j.</p>
    <ReuseCanvas which="B" />
    <p className="bp-equation">Collect at B₁₁ down column 1: <span className="bp-c-grad">∂L/⁠∂B₁₁</span> = A₁₁G₁₁ + A₂₁G₂₁ = 2 × 2 + 5 × (−1) = <strong className="bp-c-grad">−1</strong>. The sum runs over the example row i.</p>
    <figcaption>A small constructed case: N = 2 example rows, D = 2 inputs, H = 3 outputs. The sensitivities G already include everything downstream of Y. Nudging A₁₁ by ε moves row 1 of Y by ε times row 1 of B, (3, −2, 1)ε, so the loss moves by 9ε. Nudging B₁₁ moves column 1 of Y by ε times column 1 of A, (2, 5)ε, so the loss moves by −ε. Those are the two sums that the next paragraph writes as GBᵀ and AᵀG.</figcaption>
  </BackpropFigure>;
}

// §3: cross-entropy's logit sensitivity, p − target, for one example with true class B.
export function CrossEntropySignalFigure() {
  const probabilities = [.2, .3, .5];
  return <BackpropFigure id="ce-signal" title="Cross-entropy compares the allocated probability with the target allocation">
    <div className="backprop-intuition-shares" role="img" aria-label="Predicted probability: A 20%, B 30%, C 50%; B is the true class">{probabilities.map((probability, index) => <span key={index} className={index === 1 ? 'is-true' : ''} style={{ flex: probability }}>{['A', 'B (true)', 'C'][index]} · {probability}</span>)}</div>
    <BackpropTable caption="Probability minus target (1 for the true class, 0 otherwise), for each class" headers={['Class', 'p − target', 'Logit sensitivity', 'A gradient-descent step']} rows={[['A', '.2 − 0', '+.2', 'lowers this logit'], ['B (true)', '.3 − 1', '−.7', 'raises this logit'], ['C', '.5 − 0', '+.5', 'lowers this logit more']]} />
    <figcaption>One example, no batch average. The three sensitivities add to zero (.2 − .7 + .5 = 0): shifting every logit by the same amount changes no probability, so the loss has no sensitivity in that common direction.</figcaption>
  </BackpropFigure>;
}

// §6: each example's coefficient in the objective under three ways of combining two microbatches.
export function MicrobatchWeightFigure() {
  const schemes = [
    { name: 'Desired full-batch mean', weights: [.2, .2, .2, .2, .2], equation: '(ℓ₁ + ℓ₂ + ℓ₃ + ℓ₄ + ℓ₅) / 5' },
    { name: 'Unweighted sum of the two group means', weights: [.5, .5, 1 / 3, 1 / 3, 1 / 3], equation: '(ℓ₁ + ℓ₂) / 2 + (ℓ₃ + ℓ₄ + ℓ₅) / 3' },
    { name: 'Group means weighted by group size', weights: [.2, .2, .2, .2, .2], equation: '(2/5) × mean(first 2) + (3/5) × mean(last 3)' },
  ];
  return <BackpropFigure id="microbatch-weights" title="Each example should keep the same share of the objective">
    {schemes.map(scheme => <div className="backprop-intuition-weight-row" key={scheme.name}><h4>{scheme.name}</h4><p className="backprop-small">{scheme.equation}</p><div className="backprop-intuition-weight-bars">{scheme.weights.map((weight, index) => <div key={index}><span className="backprop-intuition-weight-number">{weight === 1 / 3 ? '⅓' : weight}</span><span className="backprop-intuition-weight-track"><span style={{ height: `${weight / .5 * 100}%` }} /></span><span>ℓ{index + 1}</span></div>)}</div></div>)}
    <figcaption>Five examples split into groups of two and three. Each bar's height is that example's coefficient in the objective, on a common 0–0.5 scale. In the unweighted sum, an example in the small group counts 1.5 times as much as one in the large group; weighting each group mean by its share of the five examples restores equal weights.</figcaption>
  </BackpropFigure>;
}
