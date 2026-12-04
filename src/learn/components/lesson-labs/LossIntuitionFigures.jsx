import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { flowNumber } from './LessonFlow.jsx';
import './neural-lesson-elements.css';
import './loss-intuition.css';

// Every value below is an exact constructed calculation, checked against independent
// arithmetic by scripts/verify-loss-beginner-revision.mjs (revision 5),
// scripts/verify-loss-foundations.mjs (revision 7) and scripts/verify-loss-reading-flow.mjs.
// Figures sit in the reading flow: the sentence before each one says what to look at, and
// the prose after it walks through the labelled parts. Colours follow
// docs/teaching/deep-learning-beginner/visual-vocabulary.md.
//
// Drawings measure their own column and draw in CSS pixels (one SVG unit = one pixel), so
// labels keep a real size of at least 13 px at every width and grow with the reader's text.

const minus = text => String(text).replace(/-/g, '−');
const bar = (value, largest) => `${Math.max(2, 100 * Math.abs(value) / largest)}%`;
const short = value => minus(Number(value.toFixed(2)).toString().replace(/^0\./, '.').replace(/^-0\./, '-.'));

export const LF_COLORS = { ce: '#e4b752', mse: '#83b4e8', back: '#f0a878', computed: '#c7a5ee', input: '#7dd5e9', param: '#f1c76c', op: '#e7e4df', muted: '#b9b5af', pos: '#e4b752', neg: '#83b4e8' };
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Width of the drawing's column in CSS pixels (capped) and the root text size. */
export function useDrawingWidth(maxWidth = 680) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, rem: 16 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => {
      const width = Math.max(240, Math.min(maxWidth, Math.floor(node.clientWidth)));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    update();
    return () => observer.disconnect();
  }, [maxWidth]);
  return { ref, ...size };
}

/** Label size in CSS pixels: at least 13 px, up to three quarters of the reader's text size. */
export const labelPx = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));

let measureContext = null;
/** Rendered width of a label in CSS pixels. */
export function textWidth(text, px, weight = 400) {
  if (typeof document !== 'undefined') {
    if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
    if (measureContext) {
      measureContext.font = `${weight} ${px}px ${FONT}`;
      return measureContext.measureText(String(text)).width + 1;
    }
  }
  return String(text).length * 0.62 * px;
}

/** Split text into lines no wider than maxWidth. */
export function wrapText(text, px, maxWidth, weight = 400) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, px, weight) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Multi-line SVG text centred vertically on cy. */
export function Label({ lines, x, cy, px, anchor = 'middle', color = '#ecebe6', weight = 400, className = 'lf-svg-label' }) {
  const list = Array.isArray(lines) ? lines : [lines];
  const first = cy - (list.length - 1) * 0.6 * px + 0.35 * px;
  return <text className={className} x={x} y={first} textAnchor={anchor} fill={color} style={{ fontSize: `${px}px`, fontWeight: weight }}>
    {list.map((line, i) => <tspan key={i} x={x} dy={i ? `${1.2}em` : undefined}>{line}</tspan>)}
  </text>;
}

/** A line plot with curves labelled directly on the plot. Positions are data coordinates;
 * dx and dy shift a label by a multiple of the label size. */
export function LossPlot({ ariaLabel, xLabel, yLabel, rightLabel, xDomain, yDomain, rightDomain, xTicks, yTicks, rightTicks = [], tickText = minus, aspect = 0.62, series = [], points = [], labels = [], leaders = [], maxWidth = 680 }) {
  const { ref, width: W, rem } = useDrawingWidth(maxWidth);
  if (!W) return <div ref={ref} className="lf-drawing" />;
  const px = labelPx(W, rem);
  const tickW = Math.max(...yTicks.map(t => textWidth(tickText(t), px)));
  const rightW = rightTicks.length ? Math.max(...rightTicks.map(t => textWidth(tickText(t), px))) : 0;
  const left = tickW + px * 0.9, right = rightTicks.length ? rightW + px * 0.9 : px * 0.9;
  const top = px * 2.4, bottom = px * 3.3;
  const H = Math.round(Math.max(W * aspect, px * 14));
  const [x0, x1] = xDomain, [y0, y1] = yDomain;
  const X = v => left + (v - x0) / (x1 - x0) * (W - left - right);
  const Yl = v => H - bottom - (v - y0) / (y1 - y0) * (H - top - bottom);
  const Yr = rightDomain ? v => H - bottom - (v - rightDomain[0]) / (rightDomain[1] - rightDomain[0]) * (H - top - bottom) : Yl;
  const Y = (v, axis) => (axis === 'right' ? Yr(v) : Yl(v));
  return <div ref={ref} className="lf-drawing">
    <svg className="lf-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
      <line className="lf-plot-axis" x1={left} x2={W - right} y1={H - bottom} y2={H - bottom} />
      <line className="lf-plot-axis" x1={left} x2={left} y1={top} y2={H - bottom} />
      {rightTicks.length > 0 && <line className="lf-plot-axis" x1={W - right} x2={W - right} y1={top} y2={H - bottom} />}
      {xTicks.map(t => <text key={`x${t}`} className="lf-svg-tick" x={X(t)} y={H - bottom + px * 1.35} textAnchor="middle" style={{ fontSize: `${px}px` }}>{tickText(t)}</text>)}
      {yTicks.map(t => <text key={`y${t}`} className="lf-svg-tick" x={left - px * 0.5} y={Yl(t) + px * 0.35} textAnchor="end" style={{ fontSize: `${px}px` }}>{tickText(t)}</text>)}
      {rightTicks.map(t => <text key={`r${t}`} className="lf-svg-tick" x={W - right + px * 0.5} y={Yr(t) + px * 0.35} textAnchor="start" style={{ fontSize: `${px}px` }}>{tickText(t)}</text>)}
      <text className="lf-svg-tick" x={(left + W - right) / 2} y={H - px * 0.45} textAnchor="middle" style={{ fontSize: `${px}px` }}>{xLabel}</text>
      <text className="lf-svg-tick" x={4} y={px * 1.3} textAnchor="start" style={{ fontSize: `${px}px` }}>{yLabel}</text>
      {rightLabel && <text className="lf-svg-tick" x={W - 4} y={px * 1.3} textAnchor="end" style={{ fontSize: `${px}px` }}>{rightLabel}</text>}
      {series.map((line, i) => <polyline key={i} fill="none" stroke={line.color} strokeWidth={line.width || 2.5} strokeDasharray={line.dashed ? '6 5' : line.dotted ? '2 4' : undefined} points={line.values.map(([a, b]) => `${X(a)},${Y(b, line.axis)}`).join(' ')} />)}
      {leaders.map((l, i) => <line key={i} x1={X(l.from[0])} y1={Y(l.from[1], l.axis)} x2={X(l.to[0])} y2={Y(l.to[1], l.axis)} stroke={l.color} strokeWidth="1.2" />)}
      {points.map((point, i) => <circle key={i} cx={X(point.x)} cy={Y(point.y, point.axis)} r={Math.max(4.5, px * 0.36)} fill={point.color} stroke="#111" strokeWidth="1.5" />)}
      {labels.map((label, i) => <Label key={i} lines={label.lines || label.text} x={X(label.x) + (label.dx || 0) * px} cy={Y(label.y, label.axis) + (label.dy || 0) * px} px={px} anchor={label.anchor || 'start'} color={label.color} weight={label.weight || 600} />)}
    </svg>
  </div>;
}

const logLoss = z => Math.log1p(Math.exp(-z));
export function CountVersusLossFigure() {
  const marked = [-2, -1, -.5, .5, 1, 2];
  const curve = Array.from({ length: 89 }, (_, i) => { const z = -2.2 + i * 0.05; return [z, logLoss(z)]; });
  const slope = 1 / (1 + Math.exp(1)) - 1; // derivative of −log σ(z) at z = −1
  return <figure className="lf-figure" data-figure="count-versus-loss">
    <LossPlot ariaLabel="One example with correct label 1 as its logit z moves from −2 to 2. The count of correct answers is a flat step: 0 for every negative logit, 1 for every positive logit. Cross-entropy falls smoothly from 2.1269 at z = −2 through 1.3133, .9741, .4741 and .3133 to .1269 at z = 2; its tangent at z = −1 has slope −.73."
      aspect={0.7} xLabel="logit z (correct label 1)" yLabel="cross-entropy loss" rightLabel="count correct"
      xDomain={[-2.2, 2.2]} yDomain={[0, 2.6]} rightDomain={[-0.125, 1.175]} xTicks={[-2, -1, 0, 1, 2]} yTicks={[0, 1, 2]} rightTicks={[0, 1]}
      series={[
        { values: [[-2.2, 0], [0, 0]], axis: 'right', color: LF_COLORS.op },
        { values: [[0, 0], [0, 1]], axis: 'right', color: LF_COLORS.op, width: 1.5, dotted: true },
        { values: [[0, 1], [2.2, 1]], axis: 'right', color: LF_COLORS.op },
        { values: curve, color: LF_COLORS.ce },
        { values: [[-2.15, logLoss(-1) - 1.15 * slope], [0.15, logLoss(-1) + 1.15 * slope]], color: LF_COLORS.back, dashed: true, width: 2.5 },
      ]}
      points={marked.map(z => ({ x: z, y: logLoss(z), color: LF_COLORS.ce }))}
      labels={[
        { text: 'count = 0', x: -2.1, y: 0, axis: 'right', dy: -1.05, color: LF_COLORS.op },
        { text: 'count = 1', x: 0.3, y: 1, axis: 'right', dy: -1.05, color: LF_COLORS.op },
        { lines: ['cross-entropy', '−log σ(z)'], x: 0.35, y: 1.35, color: LF_COLORS.ce },
        { text: 'slope −.73', x: -2.1, y: 0.95, color: LF_COLORS.back },
      ]} />
    <p className="lf-figure-note">marked: z = −2, −1, −.5, .5, 1, 2 with cross-entropy 2.1269, 1.3133, .9741, .4741, .3133, .1269 · dashed: the tangent at z = −1</p>
  </figure>;
}

const pullCases = [
  { key: 'mse', name: 'Squared error', rule: 'pull = 2 × distance', down: 6, up: 19, verdict: 'net pull 13 upward: move c up; the pulls balance at the mean 1.429' },
  { key: 'mae', name: 'Absolute error', rule: 'pull = 1 for every measurement', down: 6, up: 1, verdict: 'net pull 5 downward: move c down; the pulls balance at the median 0' },
  { key: 'huber', name: 'Huber, δ = 1', rule: 'pull = distance, capped at 1', down: 3, up: 1, verdict: 'net pull 2 downward: move c down; the pulls balance at 1/6' },
];
export function PullBalanceFigure() {
  return <figure className="lf-figure" data-figure="pull-balance">
    <p className="lf-figure-label">Measurements 0, 0, 0, 0, 0, 0, 10 · trial answer <strong>c = 0.5</strong></p>
    {pullCases.map(row => <div className={`lf-pull lf-fn-${row.key}`} key={row.key}>
      <p className="lf-pull-name"><strong>{row.name}</strong> <span>{row.rule}</span></p>
      <div className="lf-pull-bars">
        <div><span>↓ six zeros pull down, total</span><i className="lf-bar" style={{ width: bar(row.down, 19) }} /><strong>{row.down}</strong></div>
        <div><span>↑ the 10 pulls up</span><i className="lf-bar" style={{ width: bar(row.up, 19) }} /><strong>{row.up}</strong></div>
      </div>
      <p className="lf-pull-verdict">{row.verdict}</p>
    </div>)}
  </figure>;
}

export function QuantileBalanceFigure() {
  const observations = [1, 2, 3, 4, 10];
  return <figure className="lf-figure" data-figure="quantile-balance" aria-label="A quantile balances asymmetric pulls">
    <p className="lf-figure-label">Measurements 1, 2, 3, 4, 10 · quantile level <strong>q = .75</strong> · each entry is that measurement's derivative contribution</p>
    {[3.5, 4.5].map(estimate => <div key={estimate} className="lf-quantile">
      <p className="lf-pull-name"><strong>Estimate {estimate}</strong></p>
      <div className="lf-quantile-votes">{observations.map(value => <div key={value}><span>y = {value}</span><span className="lf-quantile-arrow" aria-hidden="true">{value > estimate ? '↑' : '↓'}</span><strong>{value > estimate ? '−.75' : '+.25'}</strong><small>{value > estimate ? 'above: pulls up' : 'below: pulls down'}</small></div>)}</div>
      <p className="lf-pull-verdict">{estimate === 3.5 ? 'two above × (−.75) + three below × (+.25) = −.75: subtracting it moves the estimate up' : 'one above × (−.75) + four below × (+.25) = +.25: subtracting it moves the estimate down'}</p>
    </div>)}
  </figure>;
}

export function ProbabilityPenaltyFigure() {
  const rows = [[.9, .1054, .01, -.1, -.018], [.5, .6931, .25, -.5, -.25], [.1, 2.3026, .81, -.9, -.162], [.01, 4.6052, .9801, -.99, -.0196]];
  const squaredPush = p => 2 * p * (1 - p) ** 2;
  const marked = [.01, .1, .5, .9];
  return <figure className="lf-figure" data-figure="probability-penalty">
    <LossPlot ariaLabel="Size of the push on the logit against the probability p given to the correct label 1. Cross-entropy's push 1 − p falls in a straight line from 1 to 0. Squared probability error's push 2p(1 − p)² is zero at p = 0, peaks near .30 at p = 1/3 and falls to zero at p = 1. Marked at p = .01, .1, .5 and .9."
      aspect={0.66} xLabel="p given to the correct label" yLabel="push on the logit"
      xDomain={[0, 1]} yDomain={[0, 1.25]} xTicks={[0, .1, .5, .9, 1]} yTicks={[0, .5, 1]} tickText={v => minus(String(v).replace(/^0\./, '.'))}
      series={[
        { values: [[0, 1], [1, 0]], color: LF_COLORS.ce },
        { values: Array.from({ length: 101 }, (_, i) => [i / 100, squaredPush(i / 100)]), color: LF_COLORS.mse },
      ]}
      points={[...marked.map(p => ({ x: p, y: 1 - p, color: LF_COLORS.ce })), ...marked.map(p => ({ x: p, y: squaredPush(p), color: LF_COLORS.mse }))]}
      leaders={[{ from: [.8, .74], to: [.8, squaredPush(.8) + .04], color: LF_COLORS.mse }]}
      labels={[
        { text: 'cross-entropy: 1 − p', x: .03, y: 1.15, color: LF_COLORS.ce },
        { lines: ['squared error:', '2p(1 − p)²'], x: .99, y: .9, anchor: 'end', color: LF_COLORS.mse },
      ]} />
    <div className="lf-penalty" role="table" aria-label="Penalty and logit push for four probabilities of the correct label">
      <div role="row" className="lf-penalty-head"><span role="columnheader">p given to the correct label</span><span role="columnheader">penalty</span><span role="columnheader">push sent back to the logit</span></div>
      {rows.map(([p, ce, sq, dce, dsq]) => <div role="row" key={p}><span role="cell"><strong>{p}</strong></span>
        <span role="cell" className="lf-pair"><span><b className="lf-ce">CE</b><i className="lf-bar lf-bar-ce" style={{ width: bar(ce, 4.6052) }} />{ce.toFixed(4)}</span><span><b className="lf-sq">sq</b><i className="lf-bar lf-bar-sq" style={{ width: bar(sq, 4.6052) }} />{sq.toFixed(4)}</span></span>
        <span role="cell" className="lf-pair"><span><b className="lf-ce">CE</b><i className="lf-bar lf-bar-ce" style={{ width: bar(dce, .99) }} />{Math.abs(dce).toFixed(3)}</span><span><b className="lf-sq">sq</b><i className="lf-bar lf-bar-sq" style={{ width: bar(dsq, .99) }} />{Math.abs(dsq).toFixed(4)}</span></span></div>)}
    </div>
    <p className="lf-figure-note"><b className="lf-ce">CE</b> cross-entropy −log p · <b className="lf-sq">sq</b> squared probability error (1 − p)² · pushes are sizes of the derivative with respect to the logit; both push it upward</p>
  </figure>;
}

export function SoftmaxTraceFigure({ ariaLabel, nameLabel = 'class', names, logits, target, temperature = 1, figure }) {
  const scaled = logits.map(value => value / temperature);
  // Unshifted exponentials are shown because they are what a learner computes by hand;
  // these small logits cannot overflow. Shares are identical to the shifted form.
  const weights = scaled.map(value => Math.exp(value)), total = weights.reduce((a, b) => a + b, 0);
  const shares = weights.map(value => value / total);
  const loss = -Math.log(shares[target]);
  const exponent = temperature === 1 ? 'eᶻ' : 'exp(s ÷ τ)';
  return <figure className="lf-figure" data-figure={figure} id={figure}>
    <div className="lf-softmax" role="table" aria-label={ariaLabel}>
      <div role="row" className="lf-softmax-head"><span role="columnheader">{nameLabel}</span><span role="columnheader">{temperature === 1 ? '1 · logit z' : '1 · logit s ÷ τ'}</span><span role="columnheader">2 · exponentiate {exponent}</span><span role="columnheader">3 · share = {exponent} ÷ total</span><span role="columnheader">4 · gradient p − target</span></div>
      {names.map((name, i) => <div role="row" key={name} className={i === target ? 'lf-softmax-target' : ''}><span role="cell"><strong>{name}</strong>{i === target && <em> correct answer</em>}</span><span role="cell">{minus(scaled[i].toFixed(2))}</span><span role="cell">{weights[i].toFixed(3)}</span><span role="cell" className="lf-bar-cell"><i className="lf-bar lf-bar-share" style={{ width: `${Math.max(1, shares[i] * 100)}%` }} />{shares[i].toFixed(4)}</span><span role="cell" className="lf-grad">{minus((shares[i] - (i === target ? 1 : 0)).toFixed(4))}</span></div>)}
      <div role="row" className="lf-softmax-total"><span role="cell">total</span><span role="cell" /><span role="cell">{total.toFixed(3)}</span><span role="cell">1.0000</span><span role="cell">0</span></div>
    </div>
    <p className="lf-softmax-result">Loss = −log of the correct share = −log {shares[target].toFixed(4)} = <strong>{loss.toFixed(4)}</strong> nats.</p>
  </figure>;
}

function ArrowDefs({ id }) {
  return <defs>
    <marker id={`${id}-fwd`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#bcbcbc" /></marker>
    <marker id={`${id}-back`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={LF_COLORS.back} /></marker>
  </defs>;
}
const Arrow = ({ id, x1, y1, x2, y2, back }) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={back ? LF_COLORS.back : '#bcbcbc'} strokeWidth={back ? 1.8 : 1.8} strokeDasharray={back ? '5 4' : undefined} markerEnd={`url(#${id}-${back ? 'back' : 'fwd'})`} />;

/** A box with wrapped lines of text; returns its drawing and height. */
function textBox({ x, y, w, rows, px, stroke, dashed, radius = 6 }) {
  const lh = px * 1.25;
  const wrapped = rows.flatMap(row => wrapText(row.text, px, w - px * 1.2, row.weight || 400).map(line => ({ ...row, line })));
  const h = wrapped.length * lh + px * 0.9;
  const node = <g>
    <rect x={x} y={y} width={w} height={h} rx={radius} fill="none" stroke={stroke} strokeWidth="1.8" strokeDasharray={dashed ? '5 4' : undefined} />
    {wrapped.map((row, i) => <text key={i} className="lf-svg-label" x={x + w / 2} y={y + px * 0.45 + lh * i + px * 0.95} textAnchor="middle" fill={row.color} style={{ fontSize: `${px}px`, fontWeight: row.weight || 400 }}>{row.line}</text>)}
  </g>;
  return { node, h };
}

// Structure diagram of where an embedding loss sits. Photos are given inputs (cyan), the
// encoder is an operation whose weights θ are learned (amber), the embeddings land as points
// in a plane (the board's colours: white anchor, amber positive, blue negative), squared
// distances are computed values (violet), backward flow is orange and dashed.
export function EmbeddingEncoderFigure() {
  const { ref, width: W, rem } = useDrawingWidth(640);
  return <figure className="lf-figure" data-figure="embedding-encoder" id="embedding-encoder">
    <p className="lf-figure-label">Data moves down the page · <span className="lf-tag lf-tag-input">given</span> <span className="lf-tag lf-tag-param">learned</span> <span className="lf-tag lf-tag-computed">computed</span> <span className="lf-tag lf-tag-back">backward</span></p>
    <div ref={ref} className="lf-drawing">{W > 0 && <EmbeddingDrawing W={W} rem={rem} />}</div>
  </figure>;
}
function EmbeddingDrawing({ W, rem }) {
  const px = labelPx(W, rem), gap = px * 0.8, bw = (W - 2 * gap) / 3;
  const photos = [['Ana, photo 1', 'anchor'], ['Ana, photo 2', 'positive'], ['Ben, photo 3', 'negative']];
  const cx = i => bw / 2 + i * (bw + gap);
  const boxes = photos.map(([name, role], i) => textBox({ x: i * (bw + gap) + 1, y: 1, w: bw - 2, rows: [{ text: name, color: LF_COLORS.input, weight: 600 }, { text: role, color: LF_COLORS.muted }], px, stroke: LF_COLORS.input }));
  const photoH = Math.max(...boxes.map(b => b.h));
  const encTop = photoH + px * 2.4;
  const encoder = textBox({ x: 1, y: encTop, w: W - 2, rows: [{ text: 'encoder fθ: one network, used three times', color: '#ecebe6', weight: 600 }, { text: 'learned weights θ, shared by all three', color: LF_COLORS.param }, { text: 'backward: the three gradients add up in θ', color: LF_COLORS.back }], px, stroke: LF_COLORS.op, radius: 3 });
  const planeTop = encTop + encoder.h + px * 2.6;
  const u = Math.min((W - 8) / 2, px * 9);
  const x0 = (W - 2 * u) / 2;
  const P = ([x, y]) => [x0 + (x + 0.45) * u, planeTop + (1.25 - y) * u];
  const [a, p, n] = [P([0, 0]), P([1, 0]), P([.72, .96])];
  const mid = [(a[0] + n[0]) / 2, (a[1] + n[1]) / 2];
  const H = planeTop + 1.25 * u + px * 2.2;
  const off = px * 0.45, r = Math.max(5, px * 0.42);
  const id = 'lf-embed';
  return <svg className="lf-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Three photos, two of Ana and one of Ben, pass through the same encoder with shared learned weights θ. The encoder places them as points in a plane: anchor a at (0, 0), positive p at (1, 0), negative n at (.72, .96). The squared distance from a to p is 1 and from a to n is 1.44. Orange dashed arrows carry the three gradients back into the shared θ, where they add up.">
        <ArrowDefs id={id} />
        {boxes.map((b, i) => <Fragment key={i}>{b.node}<Arrow id={id} x1={cx(i)} y1={photoH + 2} x2={cx(i)} y2={encTop - 3} /></Fragment>)}
        {encoder.node}
        {[0, 1, 2].map(i => <Fragment key={i}>
          <Arrow id={id} x1={cx(i) - off} y1={encTop + encoder.h + 2} x2={cx(i) - off} y2={planeTop - px * 0.6} />
          <Arrow id={id} back x1={cx(i) + off} y1={planeTop - px * 0.6} x2={cx(i) + off} y2={encTop + encoder.h + 3} />
        </Fragment>)}
        <line x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} stroke={LF_COLORS.computed} strokeWidth="2" strokeDasharray="5 4" />
        <line x1={a[0]} y1={a[1]} x2={n[0]} y2={n[1]} stroke={LF_COLORS.computed} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={a[0]} cy={a[1]} r={r} fill="#f2efe7" stroke="#111" strokeWidth="1.5" />
        <circle cx={p[0]} cy={p[1]} r={r} fill={LF_COLORS.pos} stroke="#111" strokeWidth="1.5" />
        <circle cx={n[0]} cy={n[1]} r={r} fill={LF_COLORS.neg} stroke="#111" strokeWidth="1.5" />
        <Label lines="a (0, 0)" x={a[0]} cy={a[1] + px * 1.35} px={px} weight={600} />
        <Label lines="D² = 1" x={(a[0] + p[0]) / 2} cy={a[1] + px * 1.35} px={px} color={LF_COLORS.computed} weight={600} />
        <Label lines="p (1, 0)" x={p[0]} cy={p[1] + px * 1.35} px={px} weight={600} color={LF_COLORS.pos} />
        <Label lines="n (.72, .96)" x={n[0] - px * 0.85} cy={n[1]} px={px} anchor="end" weight={600} color={LF_COLORS.neg} />
        <Label lines="D² = 1.44" x={mid[0] - px * 0.75} cy={mid[1]} px={px} anchor="end" color={LF_COLORS.computed} weight={600} />
      </svg>;
}

// Four views as unit vectors. Angles are chosen so that row A₁ has the cosine similarities
// .9, .3 and .2 used in the prose; every other cell is the cosine of the drawn angle.
const viewNames = ['A₁', 'A₂', 'B₁', 'B₂'];
const viewAngles = (() => { const base = -20, deg = c => Math.acos(c) * 180 / Math.PI; return [base, base + deg(.9), base + deg(.3), base + deg(.2)]; })();
const cosine = (i, j) => Math.cos((viewAngles[i] - viewAngles[j]) * Math.PI / 180);
const viewRole = (i, j) => (i === j ? 'self' : Math.floor(i / 2) === Math.floor(j / 2) ? 'positive' : 'negative');

/** A role matrix drawn as cells: positive outlined amber, negative blue, self dimmed and marked ×. */
export function MaskMatrix({ ariaLabel, corner, rows, columns, cell, maxWidth = 420 }) {
  const { ref, width: W, rem } = useDrawingWidth(maxWidth);
  if (!W) return <div ref={ref} className="lf-drawing" />;
  let px = labelPx(W, rem);
  const fit = size => {
    const headW = Math.max(textWidth(corner, size, 600), ...rows.map(r => textWidth(r, size, 600))) + size * 1.1;
    const cellW = Math.max(size * 2.6, ...columns.map(c => textWidth(c, size, 600) + size * 1.1), ...rows.flatMap((_, i) => columns.map((_, j) => textWidth(cell(i, j).text, size, 600) + size * 1.1)));
    return { headW, cellW, total: headW + cellW * columns.length + 2 };
  };
  let size = fit(px);
  while (size.total > W && px > 13) { px = Math.max(13, px - 0.5); size = fit(px); }
  const { headW, cellW } = size, ch = px * 2.1;
  const H = ch * (rows.length + 1) + 2;
  const fills = { positive: '#3a2f14', negative: '#17212c', self: '#1b1a18' };
  const colors = { positive: '#f0cd7c', negative: '#9cc3ee', self: '#8a857a' };
  return <div ref={ref} className="lf-drawing">
    <svg className="lf-svg" width={Math.min(W, size.total)} height={H} viewBox={`0 0 ${Math.min(W, size.total)} ${H}`} role="img" aria-label={ariaLabel}>
      <text className="lf-svg-tick" x={headW / 2} y={ch / 2 + px * 0.35} textAnchor="middle" style={{ fontSize: `${px}px` }}>{corner}</text>
      {columns.map((c, j) => <text key={c} className="lf-svg-tick" x={headW + cellW * (j + 0.5)} y={ch / 2 + px * 0.35} textAnchor="middle" style={{ fontSize: `${px}px`, fontWeight: 600 }}>{c}</text>)}
      {rows.map((r, i) => <g key={r}>
        <text className="lf-svg-tick" x={headW / 2} y={ch * (i + 1.5) + px * 0.35} textAnchor="middle" style={{ fontSize: `${px}px`, fontWeight: 600 }}>{r}</text>
        {columns.map((c, j) => { const { kind, text } = cell(i, j); return <g key={c}>
          <rect x={headW + cellW * j + 1} y={ch * (i + 1) + 1} width={cellW - 2} height={ch - 2} fill={fills[kind]} stroke={kind === 'positive' ? LF_COLORS.pos : kind === 'self' ? '#6b675f' : '#2c3a4a'} strokeWidth={kind === 'positive' ? 2.2 : 1} strokeDasharray={kind === 'self' ? '4 3' : undefined} />
          <text className="lf-svg-cell" x={headW + cellW * (j + 0.5)} y={ch * (i + 1.5) + px * 0.35} textAnchor="middle" fill={colors[kind]} style={{ fontSize: `${px}px`, fontWeight: kind === 'positive' ? 700 : 400 }}>{text}</text>
        </g>; })}
      </g>)}
    </svg>
  </div>;
}

function ViewCircle({ px }) {
  const R = px * 5.2, labelR = R + px * 1.15;
  const labelAngles = [viewAngles[0], viewAngles[1], viewAngles[2] - 9, viewAngles[3] + 9];
  const labelW = Math.max(...viewNames.map(v => textWidth(v, px, 700)));
  const cx = px, cy = labelR + px * 0.9;
  const W = cx + labelR + labelW + px * 0.5, H = cy + Math.sin(35 * Math.PI / 180) * R + px * 1.6;
  const tip = (deg, radius) => [cx + radius * Math.cos(deg * Math.PI / 180), cy - radius * Math.sin(deg * Math.PI / 180)];
  const colors = [LF_COLORS.op, LF_COLORS.pos, LF_COLORS.neg, LF_COLORS.neg];
  const [arcX0, arcY0] = tip(-35, R), [arcX1, arcY1] = tip(85, R);
  return { W, H, node: <g>
    <path d={`M ${arcX0} ${arcY0} A ${R} ${R} 0 0 0 ${arcX1} ${arcY1}`} fill="none" stroke="#5d584e" strokeWidth="1.2" />
    {viewAngles.map((deg, i) => { const [x, y] = tip(deg, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={colors[i]} strokeWidth={i === 0 ? 3.2 : 2.2} />; })}
    {viewAngles.map((deg, i) => { const [x, y] = tip(deg, R); return <circle key={i} cx={x} cy={y} r={Math.max(3.5, px * 0.28)} fill={colors[i]} stroke="#111" strokeWidth="1" />; })}
    <circle cx={cx} cy={cy} r="3" fill="#bcbcbc" />
    {labelAngles.map((deg, i) => { const [x, y] = tip(deg, labelR); return <Label key={i} lines={viewNames[i]} x={x - (i === 3 ? px * 0.2 : 0)} cy={y} px={px} anchor="start" weight={700} color={colors[i]} />; })}
  </g> };
}

export function SimClrPipelineFigure() {
  const { ref, width: W, rem } = useDrawingWidth(680);
  return <figure className="lf-figure" data-figure="simclr-pipeline" id="simclr-pipeline">
    <p className="lf-figure-label">Data moves down the page · no labels: two photos, A and B (N = 2)</p>
    <div ref={ref} className="lf-drawing">{W > 0 && <SimClrDrawing W={W} rem={rem} />}</div>
    <MaskMatrix ariaLabel="Cosine similarity of every pair of views. Row A₁: A₂ .9 positive, B₁ .3 and B₂ .2 negatives, itself excluded. Positive cells pair the two views of one photo."
      corner="row" rows={viewNames} columns={viewNames}
      cell={(i, j) => ({ kind: viewRole(i, j), text: i === j ? '×' : short(cosine(i, j)) })} />
    <p className="lf-figure-note">each cell: cosine of the angle between two drawn vectors · <b className="lf-pos">amber outline: positive</b>, the other view of the same photo · <b className="lf-neg">blue: negative</b> · ×: the view itself, similarity 1, excluded</p>
  </figure>;
}
function SimClrDrawing({ W, rem }) {
  const id = 'lf-simclr';
  const px = labelPx(W, rem), gap = px * 0.8;
  const hw = (W - gap) / 2, vw = (W - 3 * gap) / 4;
  const photos = ['A', 'B'].map((name, i) => textBox({ x: i * (hw + gap) + 1, y: 1, w: hw - 2, rows: [{ text: `photo ${name}`, color: LF_COLORS.input, weight: 600 }, { text: 'augmented twice', color: LF_COLORS.muted }], px, stroke: LF_COLORS.input }));
  const photoH = Math.max(...photos.map(b => b.h));
  const viewTop = photoH + px * 2.6;
  const views = viewNames.map((name, i) => textBox({ x: i * (vw + gap) + 1, y: viewTop, w: vw - 2, rows: [{ text: name, color: LF_COLORS.input, weight: 700 }], px, stroke: LF_COLORS.input }));
  const viewH = views[0].h;
  const encTop = viewTop + viewH + px * 2.2;
  const encoder = textBox({ x: 1, y: encTop, w: W - 2, rows: [{ text: 'the same encoder fθ, then projection head g', color: '#ecebe6', weight: 600 }, { text: 'learned θ and g', color: LF_COLORS.param }, { text: 'each view becomes a unit vector z', color: LF_COLORS.computed }], px, stroke: LF_COLORS.op, radius: 3 });
  const circle = ViewCircle({ px });
  const circleTop = encTop + encoder.h + px * 2.4;
  const H = circleTop + circle.H;
  const photoCx = i => i * (hw + gap) + hw / 2, viewCx = i => i * (vw + gap) + vw / 2;
  return <svg className="lf-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Two unlabelled photos A and B are each augmented twice into views A₁, A₂, B₁ and B₂. The same encoder and projection head turn every view into a unit vector. Drawn on a circle, A₁ and A₂ point in nearby directions, and B₁ and B₂ point in nearby directions further round.">
        <ArrowDefs id={id} />
        {photos.map((b, i) => <Fragment key={i}>{b.node}
          <Arrow id={id} x1={photoCx(i)} y1={photoH + 2} x2={viewCx(2 * i)} y2={viewTop - 3} />
          <Arrow id={id} x1={photoCx(i)} y1={photoH + 2} x2={viewCx(2 * i + 1)} y2={viewTop - 3} />
        </Fragment>)}
        {views.map((v, i) => <Fragment key={i}>{v.node}<Arrow id={id} x1={viewCx(i)} y1={viewTop + viewH + 2} x2={viewCx(i)} y2={encTop - 3} /></Fragment>)}
        {encoder.node}
        <Arrow id={id} x1={W / 2} y1={encTop + encoder.h + 2} x2={W / 2} y2={circleTop - 3} />
        <g transform={`translate(${Math.max(0, (W - circle.W) / 2)} ${circleTop})`}>{circle.node}</g>
      </svg>;
}

export function FocalFactorFigure() {
  const rows = [[.99, .01005, .0001, .000001005], [.9, .1054, .01, .00105], [.5, .6931, .25, .1733], [.1, 2.3026, .81, 1.8651]];
  return <figure className="lf-figure" data-figure="focal-factor">
    <div className="lf-focal" role="table" aria-label="Cross-entropy, modulating factor and focal loss at four confidences, gamma 2">
      <div role="row" className="lf-focal-head"><span role="columnheader">pₜ (probability of the correct label)</span><span role="columnheader">cross-entropy −log pₜ</span><span role="columnheader">× factor (1 − pₜ)²</span><span role="columnheader">= focal loss</span></div>
      {rows.map(([pt, ce, factor, focal]) => <div role="row" key={pt}><span role="cell"><strong>{pt}</strong> {pt > .5 ? 'easy' : 'hard'}</span><span role="cell">{ce < .02 ? ce.toFixed(5) : ce.toFixed(4)}</span><span role="cell">{factor}</span><span role="cell" className="lf-bar-cell"><i className="lf-bar lf-bar-focal" style={{ width: bar(focal, 2.3026) }} />{focal < .001 ? '1.0 × 10⁻⁶' : focal.toPrecision(3)}</span></div>)}
    </div>
    <div className="lf-crowd flow-columns-2">
      <p><strong>1000 easy examples at pₜ = .99</strong><br />cross-entropy total 10.05 · focal total 0.001</p>
      <p><strong>1 hard example at pₜ = .1</strong><br />cross-entropy 2.30 · focal 1.87</p>
    </div>
  </figure>;
}

export function PairPenaltyFigure() {
  const distances = Array.from({ length: 41 }, (_, i) => i / 20);
  return <figure className="lf-figure" data-figure="pair-penalty" id="pair-penalty">
    <LossPlot ariaLabel="Pair loss against distance D, margin 1. Matching pair: D squared, .04 at D = .2. Different pair: max(0, 1 − D) squared, .64 at D = .2 and 0 from D = 1 onward, including D = 1.2."
      aspect={0.66} xLabel="distance D between the two embeddings" yLabel="pair loss" xDomain={[0, 2]} yDomain={[0, 1.25]} xTicks={[0, .2, 1, 1.2, 2]} yTicks={[0, .5, 1]} tickText={v => minus(String(v).replace(/^0\./, '.'))}
      series={[
        { color: LF_COLORS.pos, values: distances.filter(d => d <= 1).map(d => [d, d * d]) },
        { color: LF_COLORS.neg, dashed: true, values: distances.map(d => [d, Math.max(0, 1 - d) ** 2]) },
      ]}
      points={[{ x: .2, y: .04, color: LF_COLORS.pos }, { x: .2, y: .64, color: LF_COLORS.neg }, { x: 1.2, y: 0, color: LF_COLORS.neg }]}
      leaders={[{ from: [.205, .19], to: [.2, .075], color: LF_COLORS.pos }]}
      labels={[
        { text: 'same pair: D²', x: 1.06, y: 1, color: LF_COLORS.pos },
        { lines: ['different pair:', 'max(0, 1 − D)²'], x: 1.15, y: .54, color: LF_COLORS.neg },
        { text: '.04', x: .22, y: .26, color: LF_COLORS.pos },
        { text: '.64', x: .28, y: .66, color: LF_COLORS.neg },
        { text: '0 beyond the margin', x: 1.95, y: .16, anchor: 'end', color: LF_COLORS.neg },
      ]} />
  </figure>;
}

export function SimClrMaskFigure() {
  const captionCell = (i, j) => ({ kind: i === j ? 'positive' : 'negative', text: i === j ? 'pos' : 'neg' });
  return <figure className="lf-figure" data-figure="simclr-masks" id="simclr-masks">
    <div className="lf-mask-pair flow-columns-2">
      <div><p className="lf-pull-name"><strong>Photo–caption pairs, N × N</strong></p>
        <MaskMatrix ariaLabel="Photo–caption matrix: each photo's own caption is the positive, the other caption a negative" corner="query" rows={['photo A', 'photo B']} columns={['caption A', 'caption B']} cell={captionCell} />
        <p className="lf-figure-note">N = 2 candidates per row</p></div>
      <div><p className="lf-pull-name"><strong>Two views per image, 2N × 2N</strong></p>
        <MaskMatrix ariaLabel="Two-view matrix: each view's other view is the positive, the two views of the other image are negatives, the view itself is excluded" corner="view" rows={viewNames} columns={viewNames} cell={(i, j) => ({ kind: viewRole(i, j), text: i === j ? '×' : viewRole(i, j) === 'positive' ? 'pos' : 'neg' })} />
        <p className="lf-figure-note">2N − 1 = 3 candidates per row</p></div>
    </div>
    <p className="lf-figure-note"><b className="lf-pos">pos (amber outline): positive</b> · <b className="lf-neg">neg (blue): negative</b> · ×: the view itself, excluded</p>
  </figure>;
}

export function AngularMarginFigure() {
  const point = degrees => [150 + 100 * Math.cos(degrees * Math.PI / 180), 150 - 100 * Math.sin(degrees * Math.PI / 180)];
  const [x30, y30] = point(30), [x40, y40] = point(40);
  return <figure className="lf-figure" data-figure="angular-margin" aria-label="Angular margin lowers the target score without moving the feature">
    <svg className="lf-angle" viewBox="0 0 310 235" role="img" aria-label="True-class direction at zero degrees, feature at thirty degrees, scoring angle at forty degrees"><path d="M 250 150 A 100 100 0 0 0 150 50" fill="none" stroke="#817868" /><line x1="150" y1="150" x2="260" y2="150" stroke="#d4d0c8" /><line x1="150" y1="150" x2={x30} y2={y30} stroke="#c7a5ee" strokeWidth="3" /><line x1="150" y1="150" x2={x40} y2={y40} stroke="#c7a5ee" strokeDasharray="5 4" /><path d="M 205 150 A 55 55 0 0 0 197.63 122.5" stroke="#d4d0c8" fill="none" /><circle cx={x30} cy={y30} r="4" fill="#c7a5ee" /><text x="149" y="177">class direction · 0°</text><text x="16" y="205">solid: feature at φ = 30°</text><text x="16" y="226">dashed: scored at φ + m = 40°</text></svg>
  </figure>;
}

/** A table that becomes one labelled card per row when its columns would not fit. */
export function LossTable({ caption, headers, rows }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [mode, setMode] = useState('table');
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width]);
  return <div ref={ref} className="lf-table">
    <p className="lf-table-caption">{caption}</p>
    {mode === 'table'
      ? <table><thead><tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>)}</tbody></table>
      : <ul className="lf-cards" aria-label={caption}>{rows.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul>}
  </div>;
}

/** Inline code that may break after dots, underscores, brackets, operators and commas, and between joined words. */
export const BreakCode = ({ children }) => <code>{String(children).split(/(?<=[._(\[=*,])|(?<=[a-z])(?=[A-Z])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</code>;
