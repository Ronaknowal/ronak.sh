import { useId, useState } from 'react';
import { booleanTargets, corners, hiddenSpaceRows, nudgeFunctions, nudgeRows, perceptronTrace, pixelPresets, pixelTemplates, scorePixels, xorRampRows } from '../../data/perceptron-beginner.js';
import { activationColors, Choice, CurvePlot, fmt, Frame, NumberControl } from './PerceptronShared.jsx';
import { around, Axes, axisObstacles, boxOf, Canvas, textWidth, clipPolyline, halfPlane, ink, Label, lineInWindow, Markers, pathOf, place, planeLayout } from './PerceptronCanvas.jsx';
import './perceptron-beginner.css';

const signed = value => (value > 0 ? '+' : '') + fmt(value);
const term = value => (value < 0 ? `(${fmt(value)})` : fmt(value));
const tone = v => (v > 0 ? 'pixel-weight-positive' : v < 0 ? 'pixel-weight-negative' : 'pixel-weight-zero');

function Grid({ label, cells, render, interactive }) {
  return <div className="pixel-grid" role={interactive ? 'group' : 'img'} aria-label={label}>{cells.map(render)}</div>;
}

// §1, first view: one template, three images, bias −2.
export function TemplateExampleFigure() {
  const weights = pixelTemplates.vertical.weights, bias = -2;
  const images = ['Clean vertical bar', 'Vertical bar + stray pixel', 'Horizontal bar'];
  return <figure className="template-example" id="neuron-template-example" data-figure="template-example">
    <div className="template-example-key">
      <div><p className="grid-label">Template: one weight per pixel</p><Grid label={`Template weights ${weights.map(signed).join(', ')}`} cells={weights} render={(w, i) => <span key={i} className={tone(w)}>{signed(w)}</span>} /></div>
      <p>+1 (amber) on the middle column, −1 (blue) everywhere else.<br />Bias b = −2. Answer <strong>yes</strong> only when the score z is above 0.</p>
    </div>
    <div className="template-example-cases">{images.map(name => {
      const pixels = pixelPresets[name], r = scorePixels(pixels, weights, bias);
      return <div className="template-example-case" key={name}>
        <p className="grid-label">{name}</p>
        <div className="template-example-grids">
          <div><small>image: 1 = inked</small><Grid label={`${name}: ${pixels.join(', ')}`} cells={pixels} render={(ink, i) => <span key={i} className={ink ? 'template-ink' : 'template-blank'}>{ink}</span>} /></div>
          <span className="template-times" aria-hidden="true">×w →</span>
          <div><small>products pixel × weight</small><Grid label={`Products: ${r.contributions.map(signed).join(', ')}`} cells={r.contributions} render={(c, i) => <span key={i} className={tone(c)}>{c === 0 ? '0' : signed(c)}</span>} /></div>
        </div>
        <p className="template-sum">{fmt(r.positive)} − {fmt(-r.negative)} − {fmt(-bias)} = <strong>z = {fmt(r.score)}</strong> → <strong className={r.fires ? 'pixel-yes' : 'pixel-no'}>{r.fires ? 'yes' : 'no'}</strong></p>
      </div>;
    })}</div>
  </figure>;
}

// Investigation A: click pixels or weights; move the bias; switch the template.
export function PixelTemplateLab() {
  const [pixels, setPixels] = useState(pixelPresets['Vertical bar + stray pixel']),
    [weights, setWeights] = useState(pixelTemplates.vertical.weights),
    [bias, setBias] = useState(-2),
    r = scorePixels(pixels, weights, bias);
  const toggle = i => setPixels(old => old.map((v, j) => (j === i ? 1 - v : v)));
  const cycle = i => setWeights(old => old.map((w, j) => (j === i ? (w === 1 ? 0 : w === 0 ? -1 : 1) : w)));
  const cell = i => `row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`;
  const template = Object.entries(pixelTemplates).find(([, t]) => t.weights.every((v, i) => v === weights[i]))?.[0] ?? 'edited';
  const explanation = r.score === 0 ? 'The supporting products, the opposing products and the bias cancel exactly; the strict rule z > 0 answers no at this tie.'
    : r.fires ? 'The supporting products outweigh the opposing ones by more than the bias demands.'
      : r.positive + bias > 0 ? 'The supporting products alone would pass the bias, but inked pixels with negative weights pulled the score down.'
        : 'Not enough supporting evidence has arrived to overcome the bias.';
  return <Frame id="perceptron-pixel-template-lab" title="Investigation A: score your own 3 × 3 image">
    <div className="pixel-grids">
      <div><p className="grid-label">Image x · click a pixel</p><Grid interactive label="Image pixels" cells={pixels} render={(ink, i) =>
        <button key={i} type="button" className={ink ? 'pixel-ink' : 'pixel-blank'} aria-pressed={!!ink} aria-label={`Image pixel ${cell(i)}: ${ink ? 'inked, 1' : 'blank, 0'}`} onClick={() => toggle(i)}>{ink}</button>} /></div>
      <div><p className="grid-label">Weights w · click to change</p><Grid interactive label="Template weights" cells={weights} render={(w, i) =>
        <button key={i} type="button" className={tone(w)} aria-label={`Weight at ${cell(i)}: ${signed(w)}. Activate to cycle +1, 0, −1.`} onClick={() => cycle(i)}>{signed(w)}</button>} /></div>
      <div><p className="grid-label">Products x × w</p><Grid label={`Products: ${r.contributions.map(signed).join(', ')}`} cells={r.contributions} render={(c, i) =>
        <span key={i} className={tone(c)}>{c === 0 ? '0' : signed(c)}</span>} /></div>
    </div>
    <div className="flow-controls">
      <NumberControl name="Bias b" value={bias} onChange={setBias} min={-6} max={2} step={.5} />
      <Choice label="Template" options={[['vertical', 'Vertical stroke'], ['horizontal', 'Horizontal stroke']]} value={template} onChange={key => setWeights(pixelTemplates[key].weights)} />
    </div>
    <p className="flow-readout" data-testid="pixel-score">Supporting <strong>{signed(r.positive)}</strong>, opposing <strong>{fmt(r.negative)}</strong>, bias <strong>{fmt(bias)}</strong>: score z = <strong>{fmt(r.score)}</strong>, so the answer is <strong className={r.fires ? 'pixel-yes' : 'pixel-no'}>{r.fires ? 'yes' : 'no'}</strong>. {explanation}</p>
  </Frame>;
}

// §1: the score as a tilted ramp; level lines; distance along w.
export function ScoreLevelFigure() {
  const id = useId();
  const w = [1.5, -2], b = -1, point = [2, -1], win = [-4, 4], ticks = [-4, -2, 0, 2, 4];
  const norm = Math.hypot(...w), z = w[0] * point[0] + w[1] * point[1] + b;
  const foot = point.map((v, i) => v - z / norm ** 2 * w[i]);
  const arrowStart = [-2, -2], arrowEnd = [arrowStart[0] + w[0] / norm * 1.6, arrowStart[1] + w[1] / norm * 1.6];
  const layout = (width, fs) => planeLayout({ width, fs, x: win, y: win, xTicks: ticks, yTicks: ticks, maxPlotHeight: 17 * fs, tickFormat: fmt });
  return <figure className="perceptron-level-figure" id="neuron-score-levels" data-figure="score-levels">
    <Canvas maxWidth={560} label="Input plane from −4 to 4. Parallel lines mark score −4, 0 and 4 for w = (1.5, −2), b = −1. The amber side scores positive, the blue side 0 or less. The point (2, −1) lies on the score-4 line, 1.6 units from the boundary; an arrow along w shows the direction in which the score increases." height={(width, fs) => layout(width, fs).height}>{({ width, fs }) => {
      const L = layout(width, fs), { px, py, box } = L;
      const P = p => [px(p[0]), py(p[1])];
      const obstacles = { lines: [...axisObstacles(L, fs)], boxes: [], regions: [], bounds: { x0: box.x0 + 3, x1: box.x1 - 3, y0: box.y0 + 2, y1: box.y1 - 3 } };
      const levels = [-4, 0, 4].map(level => ({ level, seg: lineInWindow(w[0], w[1], b - level, win, win) }));
      levels.forEach(l => l.seg.length === 2 && obstacles.lines.push({ points: l.seg.map(P), width: l.level === 0 ? 2.4 : 1.4 }));
      obstacles.lines.push({ points: [P(point), P(foot)], width: 1.2 }, { points: [P(arrowStart), P(arrowEnd)], width: 2.2 });
      const r = Math.max(6, 0.35 * fs);
      obstacles.boxes.push({ x0: px(point[0]) - r, x1: px(point[0]) + r, y0: py(point[1]) - r, y1: py(point[1]) + r }, { x0: px(foot[0]) - 5, x1: px(foot[0]) + 5, y0: py(foot[1]) - 5, y1: py(foot[1]) + 5 });
      const regionLabel = (text, spots, sign) => ({ text, ...place(text, [spots[0][0], spots[0][1]], spots.map(([x, y, a]) => [x - spots[0][0], y - spots[0][1], a]), fs, obstacles, L.side(w[0], w[1], b, sign)) });
      const posLabel = regionLabel('z > 0: output 1', [[box.x1 - 0.4 * fs, box.y1 - 0.6 * fs, 'end'], [box.x1 - 0.4 * fs, box.y1 - 1.9 * fs, 'end'], [(box.x0 + box.x1) / 2, box.y1 - 0.6 * fs, 'middle']], 1);
      const negLabel = regionLabel('z ≤ 0: output 0', [[box.x0 + 0.4 * fs, box.y0 + 1.2 * fs, 'start'], [box.x0 + 0.4 * fs, box.y0 + 2.5 * fs, 'start'], [(box.x0 + box.x1) / 2, box.y0 + 1.2 * fs, 'middle']], -1);
      const pointLabel = place('(2, −1): z = 4', P(point), around(fs, r), fs, obstacles);
      const wLabel = place('w', P(arrowEnd), around(fs, 0.3 * fs), fs, obstacles);
      const levelLabels = levels.filter(l => l.seg.length === 2).map(l => {
        const [p, q] = l.seg.map(P), t = 0.82, at = [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
        const text = `z = ${fmt(l.level)}`;
        const near = [];
        for (const tt of [0.82, 0.7, 0.9, 0.58, 0.45]) { const a = [p[0] + tt * (q[0] - p[0]) - at[0], p[1] + tt * (q[1] - p[1]) - at[1]]; near.push([a[0] + 0.35 * fs, a[1] + 1.15 * fs, 'start'], [a[0] - 0.35 * fs, a[1] - 0.45 * fs, 'end']); }
        return { text, ...place(text, at, near, fs, obstacles) };
      });
      const posPoly = halfPlane(w[0], w[1], b, win, win), negPoly = halfPlane(-w[0], -w[1], -b, win, win);
      return <>
        <Markers id={id} />
        <defs>
          <clipPath id={`${id}-pos`}><polygon points={posPoly.map(p => P(p).join(',')).join(' ')} /></clipPath>
          <clipPath id={`${id}-neg`}><polygon points={negPoly.map(p => P(p).join(',')).join(' ')} /></clipPath>
        </defs>
        <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} className="level-positive" clipPath={`url(#${id}-pos)`} />
        <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} className="level-negative" clipPath={`url(#${id}-neg)`} />
        <Axes layout={L} fs={fs} xLabel="Input x₁" yLabel="Input x₂" />
        {levels.map(l => l.seg.length === 2 && <line key={l.level} x1={px(l.seg[0][0])} y1={py(l.seg[0][1])} x2={px(l.seg[1][0])} y2={py(l.seg[1][1])} className={l.level === 0 ? 'level-boundary' : 'level-line'} />)}
        <line x1={px(point[0])} y1={py(point[1])} x2={px(foot[0])} y2={py(foot[1])} className="pn-guide" />
        <line x1={px(arrowStart[0])} y1={py(arrowStart[1])} x2={px(arrowEnd[0])} y2={py(arrowEnd[1])} className="level-direction" markerEnd={`url(#${id}-param)`} />
        <rect x={px(foot[0]) - 4} y={py(foot[1]) - 4} width="8" height="8" fill="#f3eee2" />
        <circle cx={px(point[0])} cy={py(point[1])} r={r} className="pn-dot" />
        {[{ ...pointLabel, text: '(2, −1): z = 4' }, { ...wLabel, text: 'w' }, ...levelLabels].map(l => <Label key={l.text} x={l.x} y={l.y} anchor={l.anchor} fill="#f3d48f" weight={600}>{l.text}</Label>)}
        {[posLabel, negLabel].map(l => <Label key={l.text} x={l.x} y={l.y} anchor={l.anchor} weight={600}>{l.text}</Label>)}
      </>;
    }}</Canvas>
  </figure>;
}

const cornerName = (x, label) => `${x.join('')} · ${label > 0 ? '+1' : '−1'}`;

function CornerPlane({ labels, coefficients, current }) {
  const id = useId(), win = [-0.5, 1.5];
  const [w1, w2, b] = coefficients;
  const seg = lineInWindow(w1, w2, b, win, win), pos = halfPlane(w1, w2, b, win, win);
  const layout = (width, fs) => planeLayout({ width, fs, x: win, y: win, xTicks: [0, 1], yTicks: [0, 1], maxPlotHeight: 14 * fs, tickFormat: fmt });
  const description = `Four corners with labels ${labels.map(l => (l > 0 ? '+1' : '−1')).join(', ')}. Current boundary ${seg.length ? `${fmt(w1)}x₁ + ${fmt(w2)}x₂ + ${fmt(b)} = 0` : 'absent'}.`;
  return <Canvas maxWidth={480} label={description} height={(width, fs) => layout(width, fs).height} className="perceptron-trace-plane">{({ width, fs }) => {
    const L = layout(width, fs), { px, py, box } = L;
    const r = Math.max(9, 0.5 * fs), ring = r + 6;
    const obstacles = { lines: [...axisObstacles(L, fs)], boxes: [], regions: [], bounds: { x0: box.x0 + 3, x1: box.x1 - 3, y0: box.y0 + 2, y1: box.y1 - 3 } };
    if (seg.length === 2) obstacles.lines.push({ points: seg.map(p => [px(p[0]), py(p[1])]), width: 2.4 });
    corners.forEach(x => obstacles.boxes.push({ x0: px(x[0]) - ring, x1: px(x[0]) + ring, y0: py(x[1]) - ring, y1: py(x[1]) + ring }));
    const placed = corners.map((x, i) => {
      const text = cornerName(x, labels[i]), d = ring + 3;
      const outward = [[0, x[1] ? -d - 0.2 * fs : d + 0.85 * fs, 'middle'], [x[0] ? d : -d, 0.3 * fs, x[0] ? 'start' : 'end'], [0, x[1] ? d + 0.85 * fs : -d - 0.2 * fs, 'middle'], [x[0] ? -d : d, 0.3 * fs, x[0] ? 'end' : 'start']];
      return { text, ...place(text, [px(x[0]), py(x[1])], [...outward, ...around(fs, ring)], fs, obstacles) };
    });
    return <>
      <defs><clipPath id={`${id}-pos`}><polygon points={pos.map(p => `${px(p[0])},${py(p[1])}`).join(' ')} /></clipPath></defs>
      <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} className="level-negative" />
      {pos.length > 2 && <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} className="level-positive" clipPath={`url(#${id}-pos)`} />}
      <Axes layout={L} fs={fs} xLabel="x₁" yLabel="x₂" />
      {seg.length === 2 && <line x1={px(seg[0][0])} y1={py(seg[0][1])} x2={px(seg[1][0])} y2={py(seg[1][1])} className="level-boundary" />}
      {corners.map((x, i) => <g key={i}>
        {current === i && <circle cx={px(x[0])} cy={py(x[1])} r={r + 5} className="trace-current" />}
        <circle cx={px(x[0])} cy={py(x[1])} r={r} className={labels[i] > 0 ? 'target-positive' : 'target-negative'} />
      </g>)}
      {placed.map(p => <Label key={p.text} x={p.x} y={p.y} anchor={p.anchor} weight={600}>{p.text}</Label>)}
    </>;
  }}</Canvas>;
}

function boundaryNote([w1, w2, b], ended) {
  if (w1 === 0 && w2 === 0) return `No boundary line${ended ? '' : ' yet'}: both weights are 0, so every point scores ${fmt(b)} and is predicted ${b > 0 ? '+1' : '−1'}.`;
  if (!lineInWindow(w1, w2, b, [-0.5, 1.5], [-0.5, 1.5]).length) return 'The boundary lies outside this window: every corner shown is on the same side.';
  return `Boundary: ${term(w1)}x₁ + ${term(w2)}x₂ + ${term(b)} = 0.`;
}

// Investigation C: present one corner at a time to the perceptron rule.
export function PerceptronTraceLab() {
  // Opens at the end of AND's epoch 1, the state the prose walks through by hand; Back replays it.
  const [task, setTask] = useState('AND'), [cursor, setCursor] = useState(4);
  const labels = booleanTargets[task];
  const trace = perceptronTrace(labels), steps = trace.steps, last = steps.length;
  const shown = cursor === 0 ? null : steps[cursor - 1];
  const coefficients = shown ? shown.after : [0, 0, 0];
  const next = steps[cursor];
  const passesDone = trace.passes.filter(p => steps.slice(0, cursor).some(s => s.pass === p.pass && s.row === 3));
  return <Frame id="perceptron-trace-lab" title="Investigation C: step through perceptron training">
    <CornerPlane labels={labels} coefficients={coefficients} current={shown ? shown.row : undefined} />
    <div className="flow-controls">
      <div className="flow-choice" role="group" aria-label="Step through training">
        <button type="button" disabled={cursor === 0} onClick={() => setCursor(c => c - 1)}>Back</button>
        <button type="button" disabled={cursor === last} onClick={() => setCursor(c => c + 1)}>Present {next ? `corner ${next.x.join('')}` : 'next corner'}</button>
        <button type="button" disabled={cursor === last} onClick={() => setCursor(last)}>Run to the end</button>
        <button type="button" disabled={cursor === 0} onClick={() => setCursor(0)}>Start over</button>
      </div>
      <Choice label="Task" options={Object.keys(booleanTargets).map(name => [name, name])} value={task} onChange={name => { setTask(name); setCursor(0); }} />
    </div>
    <p className="perceptron-note" data-testid="trace-boundary">{boundaryNote(coefficients, cursor === last)} Step {cursor} of {last}.</p>
    <p className="flow-readout" data-testid="trace-step">{shown ? <>
      Epoch {shown.pass}, corner {shown.x.join('')} with label {signed(shown.label)}.<br />
      Score = {term(shown.before[0])}·{shown.x[0]} + {term(shown.before[1])}·{shown.x[1]} + {term(shown.before[2])} = <strong>{fmt(shown.score)}</strong>.<br />
      Margin y × score = <strong>{fmt(shown.margin)}</strong> {shown.updated ? '≤ 0: a mistake or tie, so update.' : '> 0: correct, so no change.'}<br />
      {shown.updated ? <>Add {signed(shown.label)} × ({shown.x[0]}, {shown.x[1]}, 1): ({shown.before.map(fmt).join(', ')}) → <strong>({shown.after.map(fmt).join(', ')})</strong>.</> : <>Coefficients stay ({shown.after.map(fmt).join(', ')}).</>}
    </> : <>Start: w₁ = w₂ = b = 0. Every corner scores 0, a tie, so the first corner presented must update.</>}</p>
    <p className="perceptron-note">Updates in each completed epoch: {passesDone.length ? passesDone.map(p => p.updates).join(', ') : 'none completed yet'}.</p>
    <p className="flow-readout" data-testid="trace-summary">{cursor < last ? `Training stops after an epoch with no update, or after 12 epochs.` : trace.converged ? `An epoch with no updates ends training at (${trace.passes[trace.passes.length - 1].coefficients.map(fmt).join(', ')}). Every corner has a positive margin: one straight line separates the labels.` : 'After 12 epochs the rule is still updating, and it always would be: no straight line separates these labels, so the corrections keep undoing each other.'}</p>
  </Frame>;
}

// §3: XOR as a function of the count s = x₁ + x₂, built from two ramps.
export function XorRampFigure() {
  const rows = xorRampRows();
  const xs = Array.from({ length: 61 }, (_, i) => -.5 + i * .05);
  return <figure id="neuron-xor-ramps" data-figure="xor-ramps">
    <CurvePlot curves={[
      { data: xs.map(s => [s, Math.max(0, s)]), color: activationColors.relu, dash: '2 4', width: 1.8, label: 'h₁ = ReLU(s)' },
      { data: xs.map(s => [s, -2 * Math.max(0, s - 1)]), color: '#e99b88', dash: '6 4', width: 1.8, label: '−2·h₂', labelAt: -2.6 },
      { data: xs.map(s => [s, Math.max(0, s) - 2 * Math.max(0, s - 1)]), color: '#f3eee2', width: 3.4, label: 'q = h₁ − 2h₂', labelAt: -.4 },
    ]} xDomain={[-.5, 2.5]} xTicks={[0, 1, 2]} yDomain={[-3, 2.5]} yTicks={[-3, -2, -1, 0, 1, 2]} points={rows.map(r => [r.s, r.target])} pointLabels={rows.map(r => r.target ? [r.s, r.target, `target ${r.target}`, 0, -12, "middle"] : [r.s, r.target, `target ${r.target}`, 0, 20, "middle"])} xLabel="Number of inputs on, s" yLabel="Value" />
    <figcaption>Dots mark XOR's targets at s = 0, 1, 2. The first ramp h₁ rises from s = 0; the second, weighted −2, starts at s = 1 and bends the total q back down through all three targets. The thin dotted and dashed lines are the two parts; the thick white line is their sum q.</figcaption>
  </figure>;
}

// §3: the hidden layer moves the corners so that one straight line is enough.
// Input space is drawn above hidden space on the same horizontal scale; an arrow carries
// each corner to its hidden point, so 01 and 10 visibly merge.
export function HiddenSpaceFigure() {
  const id = useId();
  const rows = hiddenSpaceRows();
  const hidden = [{ ids: ['00'], h: [0, 0], target: 0 }, { ids: ['01', '10'], h: [1, 0], target: 1 }, { ids: ['11'], h: [2, 1], target: 0 }];
  const inX = [-0.3, 1.3], inY = [-0.3, 1.3], hX = [-0.3, 2.4], hY = [-0.3, 1.4];
  const layout = (width, fs) => {
    const left = 1.6 * fs, right = 0.8 * fs;
    const unit = Math.min((width - left - right) / (hX[1] - hX[0]), 6.5 * fs);
    const x0 = left + Math.max(0, (width - left - right - unit * (hX[1] - hX[0])) / 2);
    const px = v => x0 + (v - hX[0]) * unit;
    const inTop = 1.9 * fs, inBottom = inTop + unit * (inY[1] - inY[0]);
    const hTop = inBottom + Math.max(0.95 * unit, 3.2 * fs), hBottom = hTop + unit * (hY[1] - hY[0]);
    return { px, unit, x0, inTop, inBottom, hTop, hBottom, inPy: v => inTop + (inY[1] - v) * unit, hPy: v => hTop + (hY[1] - v) * unit, height: hBottom + 4.3 * fs };
  };
  return <figure id="neuron-hidden-space" data-figure="hidden-space">
    <Canvas maxWidth={560} label="Input space above, hidden space below. The four input corners: targets 1 at 01 and 10 sit on one diagonal, targets 0 at 00 and 11 on the other, so no single line separates them. Arrows carry each corner to its hidden coordinates: 00 to (0, 0), both 01 and 10 to (1, 0), 11 to (2, 1). In hidden space the line h1 − 2 h2 = 0.5 puts (1, 0) alone on its positive side." height={(width, fs) => layout(width, fs).height}>{({ width, fs }) => {
      const L = layout(width, fs), { px, inPy, hPy, unit } = L;
      const r = Math.max(8, 0.45 * fs);
      const inBox = { x0: px(inX[0]), x1: px(inX[1]), y0: L.inTop, y1: L.inBottom };
      const hBox = { x0: px(hX[0]), x1: px(hX[1]), y0: L.hTop, y1: L.hBottom };
      const seg = lineInWindow(1, -2, -0.5, hX, hY), pos = halfPlane(1, -2, -0.5, hX, hY);
      const arrows = rows.map(row => {
        const from = [px(row.x[0]), inPy(row.x[1])], to = [px(row.h1), hPy(row.h2)];
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]), u = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
        return { id: row.id, points: [[from[0] + u[0] * (r + 2), from[1] + u[1] * (r + 2)], [to[0] - u[0] * (r + 4), to[1] - u[1] * (r + 4)]] };
      });
      const obstacles = { lines: [], boxes: [], regions: [], bounds: { x0: 2, x1: width - 2, y0: 2, y1: L.height - 2 } };
      arrows.forEach(a => obstacles.lines.push({ points: a.points, width: 1.6 }));
      // Arrowheads are wider than their shaft: reserve a padded box around each tip.
      // The head (7 stroke widths, about 11 px) ends at the tip; centre a box 6 px back along the shaft, half-size 10 for 4 px clearance.
      arrows.forEach(a => { const [[sx, sy], [tx, ty]] = a.points, l = Math.hypot(tx - sx, ty - sy), cx = tx - (tx - sx) / l * 6, cy = ty - (ty - sy) / l * 6; obstacles.boxes.push({ x0: cx - 10, x1: cx + 10, y0: cy - 10, y1: cy + 10 }); });
      obstacles.lines.push({ points: [[inBox.x0, inBox.y0], [inBox.x0, inBox.y1], [inBox.x1, inBox.y1]], width: 1.2 });
      obstacles.lines.push({ points: [[hBox.x0, hBox.y0], [hBox.x0, hBox.y1], [hBox.x1, hBox.y1]], width: 1.2 });
      if (seg.length === 2) obstacles.lines.push({ points: seg.map(p => [px(p[0]), hPy(p[1])]), width: 2.4 });
      rows.forEach(row => obstacles.boxes.push({ x0: px(row.x[0]) - r - 1, x1: px(row.x[0]) + r + 1, y0: inPy(row.x[1]) - r - 1, y1: inPy(row.x[1]) + r + 1 }));
      hidden.forEach(p => obstacles.boxes.push({ x0: px(p.h[0]) - r - 1, x1: px(p.h[0]) + r + 1, y0: hPy(p.h[1]) - r - 1, y1: hPy(p.h[1]) + r + 1 }));
      // Tick labels of hidden space and the two panel names are fixed; reserve their boxes.
      const hTicksY = hBox.y1 + 1.2 * fs, titleIn = L.inTop - 0.6 * fs, titleH = hBox.y1 + 2.6 * fs;
      [0, 1, 2].forEach(t => obstacles.boxes.push(boxOf(px(t), hTicksY, String(t), fs, 'middle')));
      [0, 1].forEach(t => obstacles.boxes.push(boxOf(hBox.x0 - 0.45 * fs, hPy(t) + 0.32 * fs, String(t), fs, 'end')));
      obstacles.boxes.push(boxOf(inBox.x0, titleIn, 'Input space: x₁ across, x₂ up', fs), boxOf(hBox.x0, titleH, 'Hidden space: h₁ across, h₂ up', fs));
      const cand = d => [[d, 0.3 * fs, 'start'], [-d, 0.3 * fs, 'end'], [0, -d - 0.2 * fs, 'middle'], [0, d + 0.85 * fs, 'middle'], ...around(fs, d)];
      // Each corner label sits beside its own mark, inside its own plot (never across an axis);
      // when arrows leave no room right beside the mark, a thin leader joins label and mark.
      const near = d => [[d, 0.3 * fs, 'start'], [-d, 0.3 * fs, 'end'], [0, -d - 0.2 * fs, 'middle'], [0, d + 1.0 * fs, 'middle'], [d, -d, 'start'], [-d, -d, 'end'], [d, d + 0.9 * fs, 'start'], [-d, d + 0.9 * fs, 'end']];
      const beside = (text, at, inner) => {
        obstacles.bounds = { x0: inner.x0 + 4, x1: inner.x1 - 2, y0: inner.y0 + 2, y1: inner.y1 - 4 };
        const p = place(text, at, near(r + 3), fs, obstacles);
        const w = textWidth(text, fs), cx = p.anchor === 'middle' ? p.x : p.anchor === 'end' ? p.x - w / 2 : p.x + w / 2, cy = p.y - 0.32 * fs;
        const gap = Math.hypot(cx - at[0], cy - at[1]) - (Math.abs(cx - at[0]) > Math.abs(cy - at[1]) ? w / 2 : 0.6 * fs);
        return { text, ...p, leader: gap > r + 0.9 * fs ? [at, [Math.min(Math.max(at[0], cx - w / 2), cx + w / 2), cy + (cy > at[1] ? -0.62 * fs : 0.5 * fs)]] : null };
      };
      const inLabels = rows.map(row => beside(`${row.id} → ${row.target}`, [px(row.x[0]), inPy(row.x[1])], inBox));
      const hLabels = hidden.map(p => beside(`${p.ids.join(', ')} → ${p.target}`, [px(p.h[0]), hPy(p.h[1])], hBox));
      obstacles.bounds = { x0: 2, x1: width - 2, y0: 2, y1: L.height - 2 };
      const qLabel = seg.length === 2 ? (() => { const a = [px(seg[1][0]), hPy(seg[1][1])], m = [px((seg[0][0] + seg[1][0]) / 2), hPy((seg[0][1] + seg[1][1]) / 2)];
        return { text: 'q = 0.5', ...place('q = 0.5', m, [[0.5 * fs, 1.2 * fs, 'start'], [-0.5 * fs, -0.5 * fs, 'end'], ...[0.25, 0.35, 0.65, 0.75].flatMap(t => { const d = [(a[0] - m[0]) * (2 * t - 1), (a[1] - m[1]) * (2 * t - 1)]; return [[d[0] + 0.5 * fs, d[1] + 1.2 * fs, 'start'], [d[0] - 0.5 * fs, d[1] - 0.5 * fs, 'end']]; })], fs, obstacles) }; })() : null;
      const dot = (cx, cy, target, key) => <circle key={key} cx={cx} cy={cy} r={r} className={target ? 'target-positive' : 'target-negative'} />;
      return <>
        <Markers id={id} />
        <defs><clipPath id={`${id}-pos`}><polygon points={pos.map(p => `${px(p[0])},${hPy(p[1])}`).join(' ')} /></clipPath></defs>
        <rect x={hBox.x0} y={hBox.y0} width={hBox.x1 - hBox.x0} height={hBox.y1 - hBox.y0} className="level-positive" clipPath={`url(#${id}-pos)`} />
        <line className="pn-axis" x1={inBox.x0} x2={inBox.x0} y1={inBox.y0} y2={inBox.y1} /><line className="pn-axis" x1={inBox.x0} x2={inBox.x1} y1={inBox.y1} y2={inBox.y1} />
        <line className="pn-axis" x1={hBox.x0} x2={hBox.x0} y1={hBox.y0} y2={hBox.y1} /><line className="pn-axis" x1={hBox.x0} x2={hBox.x1} y1={hBox.y1} y2={hBox.y1} />
        {[0, 1, 2].map(t => <g key={`hx${t}`}><line className="pn-axis" x1={px(t)} x2={px(t)} y1={hBox.y1} y2={hBox.y1 + 5} /><Label x={px(t)} y={hTicksY} anchor="middle" fill={ink.muted}>{t}</Label></g>)}
        {[0, 1].map(t => <g key={`hy${t}`}><line className="pn-axis" x1={hBox.x0 - 5} x2={hBox.x0} y1={hPy(t)} y2={hPy(t)} /><Label x={hBox.x0 - 0.45 * fs} y={hPy(t) + 0.32 * fs} anchor="end" fill={ink.muted}>{t}</Label></g>)}
        <Label x={inBox.x0} y={titleIn} fill={ink.muted}>Input space: x₁ across, x₂ up</Label>
        <Label x={hBox.x0} y={titleH} fill={ink.muted}>Hidden space: h₁ across, h₂ up</Label>
        {seg.length === 2 && <line x1={px(seg[0][0])} y1={hPy(seg[0][1])} x2={px(seg[1][0])} y2={hPy(seg[1][1])} className="level-boundary" />}
        {arrows.map(a => <path key={a.id} d={pathOf(a.points)} className="pn-leader" style={{ stroke: ink.axis, strokeWidth: 1.6 }} markerEnd={`url(#${id}-fwd)`} />)}
        {rows.map(row => dot(px(row.x[0]), inPy(row.x[1]), row.target, row.id))}
        {hidden.map(p => dot(px(p.h[0]), hPy(p.h[1]), p.target, p.ids.join('')))}
        {[...inLabels, ...hLabels].filter(l => l.leader).map(l => <path key={`ld${l.text}`} d={pathOf(l.leader)} className="pn-leader" style={{ stroke: ink.muted }} />)}
        {[...inLabels, ...hLabels].map(l => <Label key={l.text} x={l.x} y={l.y} anchor={l.anchor} weight={600}>{l.text}</Label>)}
        {qLabel && <Label x={qLabel.x} y={qLabel.y} anchor={qLabel.anchor} fill="#f3d48f" weight={600}>{qLabel.text}</Label>}
      </>;
    }}</Canvas>
    <figcaption>Filled amber dots are target 1, blue rings target 0, in both spaces. In input space no straight line separates the targets. The arrows carry each corner to its hidden point: 01 and 10 land on the same point (1, 0), and in hidden space the line q = h₁ − 2h₂ = 0.5 puts that point alone on the amber side.</figcaption>
  </figure>;
}

// §4 opening: the three activations from §1 drawn as curves, each marked score with its tangent.
export function SlopeCurveFigure() {
  const rows = nudgeRows(), at = name => rows.filter(r => r.name === name);
  const tangent = (r, half) => ({ data: [[r.z - half, r.before - r.slope * half], [r.z + half, r.before + r.slope * half]], color: '#f3eee2', dash: '5 4', width: 1.4 });
  const zs = range => Array.from({ length: 121 }, (_, i) => range[0] + i * (range[1] - range[0]) / 120);
  const step = at('step'), relu = at('relu'), sig = at('sigmoid');
  const panels = [
    { title: 'Step', x: [-3, 3], y: [-.2, 1.2], yTicks: [0, 1], curves: [{ data: [[-3, 0], [0, 0]], color: activationColors.step }, { data: [[0, 1], [3, 1]], color: activationColors.step }, tangent(step[0], .8)], points: step.filter(r => !r.crossesJump).map(r => [r.z, r.before]), hollow: [[0, 1]],
      labels: [[2, 1, 'slope 0'], [0, 0, 'jump: no slope']] },
    { title: 'ReLU', x: [-3, 3], y: [-.5, 3], yTicks: [0, 1, 2, 3], curves: [{ data: zs([-3, 3]).map(z => [z, Math.max(0, z)]), color: activationColors.relu }, ...relu.map(r => tangent(r, .8))], points: relu.map(r => [r.z, r.before]),
      labels: [[2, 2, 'slope 1'], [-2, 0, 'slope 0']] },
    { title: 'Sigmoid', x: [-6, 6], y: [0, 1], yTicks: [0, .5, 1], curves: [{ data: zs([-6, 6]).map(z => [z, 1 / (1 + Math.exp(-z))]), color: activationColors.sigmoid }, tangent(sig[0], 1.6), tangent(sig[1], 1.2)], points: sig.map(r => [r.z, r.before]),
      labels: [[0, .5, `slope ${fmt(sig[0].slope, 2)}`], [5, sig[1].before, `slope ${fmt(sig[1].slope, 4)}`]] },
  ];
  return <figure id="neuron-slope-curves" data-figure="slope-curves">
    <div className="flow-columns-3">{panels.map(p => <CurvePlot key={p.title} title={p.title} curves={p.curves} xDomain={p.x} yDomain={p.y} yTicks={p.yTicks} points={p.points} hollowPoints={p.hollow ?? []} pointLabels={p.labels} xLabel="Score z" yLabel="Output" />)}</div>
    <figcaption>Each dot is one score magnified in the panels below. The thin white dashed segment through it is the tangent: the straight line the curve follows near that score. Its steepness, the slope, is how far the output moves per unit of score.</figcaption>
  </figure>;
}

// §4: nudge each marked score by 0.01 and measure how far the output moves. Each panel
// magnifies a window 0.022 wide around the score, with equal units on both axes, so the
// drawn rise over the run 0.01 has the true slope.
function NudgePanel({ row }) {
  const id = useId();
  const { z, before, after, ratio, slope, crossesJump } = row, fn = nudgeFunctions[row.name].f;
  const span = 0.022, x = [z - 0.006, z + 0.016];
  const yMid = crossesJump ? 0.005 : (before + after) / 2, y = [yMid - span / 2, yMid + span / 2];
  const layout = (width, fs) => {
    const side = Math.min(width - 1.6 * fs, 8.5 * fs);
    const x0 = (width - side) / 2, top = 0.6 * fs;
    return { x0, top, side, height: top + side + 2.2 * fs };
  };
  const description = `${row.title} near z = ${fmt(z)}: output ${fmt(before, 6)} at z and ${fmt(after, 6)} at z + 0.01.`;
  return <Canvas maxWidth={360} label={description} height={(width, fs) => layout(width, fs).height}>{({ width, fs }) => {
    const L = layout(width, fs), unit = L.side / span;
    const px = v => L.x0 + (v - x[0]) * unit, py = v => L.top + (y[1] - v) * unit;
    const box = { x0: L.x0, x1: L.x0 + L.side, y0: L.top, y1: L.top + L.side };
    const samples = Array.from({ length: 89 }, (_, i) => x[0] + i * span / 88);
    const stepPieces = [...(x[0] < 0 ? [[[x[0], 0], [Math.min(0, x[1]), 0]]] : []), ...(x[1] > 0 ? [[[Math.max(0, x[0]), 1], [x[1], 1]]] : [])];
    const curvePieces = row.name === 'step'
      ? stepPieces.map(seg => seg.map(([a, b]) => [px(a), py(b)]))
      : [samples.map(v => [px(v), py(fn(v))])];
    const curves = curvePieces.flatMap(points => clipPolyline(points, box));
    const tangentLine = clipPolyline([[px(x[0]), py(before + slope * (x[0] - z))], [px(x[1]), py(before + slope * (x[1] - z))]], box);
    const A = [px(z), py(before)], B = [px(z + 0.01), py(before)], C = [px(z + 0.01), crossesJump ? box.y0 + 2 : py(after)];
    const riseVisible = Math.abs(C[1] - B[1]) > 6;
    const obstacles = { lines: [{ points: [[box.x0, box.y0], [box.x0, box.y1], [box.x1, box.y1]], width: 1.2 }, ...curves.map(points => ({ points, width: 2.4 })), ...tangentLine.map(points => ({ points, width: 1.4 })), { points: [A, B], width: 1.6 }, { points: [B, C], width: 3 }], boxes: [], regions: [], bounds: { x0: box.x0 + 2, x1: box.x1 - 2, y0: box.y0 + 2, y1: box.y1 - 2 } };
    const r = 4.5;
    obstacles.boxes.push({ x0: A[0] - r, x1: A[0] + r, y0: A[1] - r, y1: A[1] + r });
    if (!crossesJump) obstacles.boxes.push({ x0: C[0] - r, x1: C[0] + r, y0: C[1] - r, y1: C[1] + r });
    const riseText = crossesJump ? 'rises to 1' : riseVisible ? 'rise' : 'no visible rise';
    const mid = [B[0], (B[1] + C[1]) / 2];
    const riseLabel = riseVisible || crossesJump
      ? place(riseText, mid, [[0.4 * fs, 0.3 * fs, 'start'], [-0.4 * fs, 0.3 * fs, 'end'], ...around(fs, 0.6 * fs)], fs, obstacles)
      : place(riseText, [(A[0] + B[0]) / 2, A[1]], [[0, -0.9 * fs, 'middle'], [0, 1.5 * fs, 'middle'], [0, -2 * fs, 'middle'], [0, 2.6 * fs, 'middle']], fs, obstacles);
    return <>
      <Markers id={id} />
      <line className="pn-axis" x1={box.x0} x2={box.x0} y1={box.y0} y2={box.y1} /><line className="pn-axis" x1={box.x0} x2={box.x1} y1={box.y1} y2={box.y1} />
      {[[z, 'z', 'end'], [z + 0.01, 'z + 0.01', 'start']].map(([t, text, anchor]) => <g key={text}><line className="pn-axis" x1={px(t)} x2={px(t)} y1={box.y1} y2={box.y1 + 5} />
        <Label x={px(t) + (anchor === 'end' ? 0.25 * fs : -0.25 * fs)} y={box.y1 + 1.25 * fs} anchor={anchor} fill={ink.muted}>{text}</Label></g>)}
      {curves.map((points, i) => <path key={`c${i}`} d={pathOf(points)} className="pn-curve" style={{ stroke: activationColors[row.name] }} />)}
      {tangentLine.map((points, i) => <path key={`t${i}`} d={pathOf(points)} className="pn-curve" style={{ stroke: '#f3eee2', strokeWidth: 1.4 }} strokeDasharray="5 4" />)}
      <path d={pathOf([A, B])} className="pn-curve" style={{ stroke: ink.muted, strokeWidth: 1.6 }} />
      {(riseVisible || crossesJump) && <path d={pathOf([B, C])} className="pn-curve" style={{ stroke: '#f3d48f', strokeWidth: 3 }} markerEnd={crossesJump ? `url(#${id}-param)` : undefined} />}
      <circle cx={A[0]} cy={A[1]} r={r} className="pn-dot" />
      {!crossesJump && <circle cx={C[0]} cy={C[1]} r={r} className="pn-dot" />}
      <Label x={riseLabel.x} y={riseLabel.y} anchor={riseLabel.anchor} fill="#f3d48f" weight={600}>{riseText}</Label>
    </>;
  }}</Canvas>;
}

export function NudgeSlopeFigure() {
  const rows = nudgeRows();
  return <figure id="neuron-nudge-slope" data-figure="nudge-slope">
    <div className="pn-multiples">{rows.map((r, i) => <div key={i}>
      <p className="pn-panel-title"><strong>{r.title}</strong> at z = {fmt(r.z)}</p>
      <NudgePanel row={r} />
      <p className="pn-panel-note">output {fmt(r.before, 6)} → {fmt(r.after, 6)}<br />rise ÷ 0.01 = <b>{fmt(r.ratio, 6)}</b>; exact slope <b>{r.crossesJump ? '0 (the nudge crosses the jump at 0)' : fmt(r.slope, 6)}</b></p>
    </div>)}</div>
    <figcaption>Each panel magnifies a window 0.022 wide around one marked score, with the same scale on both axes, so the drawn slopes are true. The grey segment is the nudge 0.01; the amber segment is the rise of the output; the white dashed line, drawn on top of the curve, is the tangent with the exact slope; at this magnification it lies along the smooth curves.</figcaption>
  </figure>;
}
