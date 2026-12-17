import { useMemo } from 'react';
import { Canvas, Dot, Figure, Key, L, Pixels, R, T, Waiting, digitHue, ink, num } from './AeShared.jsx';
import { useAudit, useCodePlane } from './AeModel.jsx';
import { meanSquared } from '../../../data/autoencoder-models.js';

/* Static drawings of the autoencoder lesson. Drawings that show a reconstruction run the
 * saved model in the browser; the numbers of the hand trace are those of hand_trace.py. */

const fmt = (v, d = 3) => num(v, d);
const errorImage = (x, r) => x.map((v, i) => Math.min(1, Math.abs(v - r[i]) * 2));

/** The test image whose reconstruction error is the median one: a typical case. */
function typicalTest(model) {
  const order = model.test.errors.map((e, i) => [e, i]).sort((a, b) => a[0] - b[0]);
  return order[Math.floor(order.length / 2)][1];
}

/* ------------------------------------------------------------ section 1: anatomy */

export function AnatomyFigure() {
  const { model, error } = useCodePlane();
  if (!model) return <Waiting error={error} what="saved autoencoder" />;
  const i = typicalTest(model);
  const x = model.test.pixels[i], h = model.encode(x), r = model.decode(h), loss = meanSquared(x, r);
  return <Figure id="ae-anatomy">
    <Canvas label={`An autoencoder at work on one test image of the digit ${model.test.labels[i]}. The 64 pixels x go into the encoder f, which outputs the code h = (${fmt(h[0], 2)}, ${fmt(h[1], 2)}). The decoder g turns those two numbers back into 64 pixels r. Below, the error image shows where r differs from x; the loss is the mean of the 64 squared differences, ${fmt(loss, 4)}.`} height={186}>
      {W => { const o = (W - 236) / 2; return <g>
        <T x={o + 2} y={14} a="start" c={ink.input}>x, 64 pixels</T>
        <Pixels x={o + 2} y={24} values={x} c={ink.input} />
        <L plain close c={ink.param} fill={ink.param} o={0.12} p={[[o + 56, 24], [o + 92, 40], [o + 92, 56], [o + 56, 72]]} />
        <T x={o + 74} y={88} c={ink.param}>encoder f</T>
        <T x={o + 118} y={27} c={ink.computed}>code h</T>
        <R x={o + 98} y={34} w={40} h={14} c={ink.computed} r={0} />
        <R x={o + 98} y={48} w={40} h={14} c={ink.computed} r={0} />
        <T x={o + 118} y={44.6} c={ink.text}>{fmt(h[0], 2)}</T>
        <T x={o + 118} y={58.6} c={ink.text}>{fmt(h[1], 2)}</T>
        <L plain close c={ink.param} fill={ink.param} o={0.12} p={[[o + 144, 40], [o + 180, 24], [o + 180, 72], [o + 144, 56]]} />
        <T x={o + 162} y={88} c={ink.param}>decoder g</T>
        <T x={o + 234} y={14} a="end" c={ink.computed}>r, rebuilt</T>
        <Pixels x={o + 186} y={24} values={r} c={ink.computed} />
        <T x={o + 234} y={114} a="end" c={ink.neutral}>where r differs from x</T>
        <Pixels x={o + 186} y={122} values={errorImage(x, r)} c={ink.line} />
        <T x={o + 2} y={140} a="start" c={ink.neutral}>loss, the mean of the</T>
        <T x={o + 2} y={154} a="start" c={ink.neutral}>64 squared differences:</T>
        <T x={o + 2} y={170} a="start" c={ink.text} b>{fmt(loss, 4)}</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: one pass by hand */

const trace = {
  x: [2, 1, 2], w: [0.5, 0, 0.5], h: 2, v: [0.8, 0.4, 1], r: [1.6, 0.8, 2],
  dr: [-0.2667, -0.1333, 0], dh: -0.2667, dv: [-0.5333, -0.2667, 0], dw: [-0.5333, -0.2667, -0.5333],
};
const rows = [24, 56, 88];

function TraceFrame({ o, left, mid, right, heads, colour, backward }) {
  const boxes = [];
  rows.forEach((y, i) => {
    boxes.push(<g key={`l${i}`}><R x={o + 4} y={y - 9} w={42} h={18} c={ink.input} /><T x={o + 25} y={y + 3.6} c={ink.text}>{left[i]}</T></g>);
    boxes.push(<g key={`r${i}`}><R x={o + 190} y={y - 9} w={42} h={18} c={colour} /><T x={o + 211} y={y + 3.6} c={ink.text}>{right[i]}</T></g>);
  });
  const lines = rows.map((y, i) => <g key={`e${i}`}>
    {backward ? <L c={colour} p={[[o + 97, 50 + 6 * i], [o + 47, y]]} /> : <L c={ink.line} p={[[o + 47, y], [o + 97, 50 + 6 * i]]} />}
    {backward ? <L c={colour} p={[[o + 189, y], [o + 139, 50 + 6 * i]]} /> : <L c={ink.line} p={[[o + 139, 50 + 6 * i], [o + 189, y]]} />}
  </g>);
  return <g>
    <T x={o + 25} y={10.5} c={ink.input}>{heads[0]}</T><T x={o + 118} y={10.5} c={ink.computed}>{heads[1]}</T><T x={o + 211} y={10.5} c={colour}>{heads[2]}</T>
    {lines}{boxes}
    <R x={o + 98} y={47} w={40} h={18} c={backward ? colour : ink.computed} /><T x={o + 118} y={59.6} c={ink.text}>{mid}</T>
  </g>;
}

export function HandForwardFigure() {
  return <Figure id="ae-hand-forward">
    <Canvas label="Forward pass of the tiny autoencoder. Inputs x = (2, 1, 2). Encoder weights w = (0.5, 0, 0.5) give the code h = 0.5 × 2 + 0 × 1 + 0.5 × 2 = 2. Decoder weights v = (0.8, 0.4, 1) give the reconstruction r = (1.6, 0.8, 2). The errors r − x are (−0.4, −0.2, 0) and the loss, their mean square, is 0.0667." height={156}>
      {W => { const o = (W - 236) / 2; return <g>
        <TraceFrame o={o} left={trace.x} mid="2" right={trace.r} heads={['x', 'h', 'r']} colour={ink.computed} />
        <T x={o + 4} y={118} a="start" c={ink.param}>w = (0.5, 0, 0.5)</T>
        <T x={o + 232} y={118} a="end" c={ink.param}>v = (0.8, 0.4, 1)</T>
        <T x={o + 4} y={136} a="start" c={ink.neutral}>r − x = (−0.4, −0.2, 0)</T>
        <T x={o + 4} y={152} a="start" c={ink.neutral}>loss = 0.0667</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

export function HandBackwardFigure() {
  const f = v => fmt(v, 3);
  return <Figure id="ae-hand-backward">
    <Canvas label="Backward pass of the same autoencoder. The gradients of the loss with respect to the outputs are (−0.267, −0.133, 0). They reach the code as one number, −0.267, the sum of each output gradient times its decoder weight. The decoder weights get gradients (−0.533, −0.267, 0) and the encoder weights (−0.533, −0.267, −0.533)." height={156}>
      {W => { const o = (W - 236) / 2; return <g>
        <TraceFrame o={o} left={trace.x} mid={f(trace.dh)} right={trace.dr.map(f)} heads={['x', '∂L/∂h', '∂L/∂r']} colour={ink.backward} backward />
        <T x={o + 4} y={118} a="start" c={ink.backward}>∂L/∂w = (−0.533, −0.267, −0.533)</T>
        <T x={o + 4} y={136} a="start" c={ink.backward}>∂L/∂v = (−0.533, −0.267, 0)</T>
        <T x={o + 4} y={152} a="start" c={ink.neutral}>arrows point backward, loss to inputs</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: the loss per example */

export function PerExampleFigure() {
  const { model, error } = useCodePlane();
  if (!model) return <Waiting error={error} what="saved autoencoder" />;
  const order = model.test.errors.map((e, i) => [e, i]).sort((a, b) => a[0] - b[0]);
  const groups = [['lowest error', order.slice(0, 3)], ['highest error', order.slice(-3)]];
  return <Figure id="ae-per-example">
    <Canvas label={`Test images and their reconstructions by the two-number autoencoder. Lowest error: ${groups[0][1].map(([e, i]) => `digit ${model.test.labels[i]} at ${fmt(e, 4)}`).join(', ')}. Highest error: ${groups[1][1].map(([e, i]) => `digit ${model.test.labels[i]} at ${fmt(e, 4)}`).join(', ')}. Each pair shows the image first and its reconstruction second.`} height={150}>
      {W => { const o = (W - 236) / 2; return <g>
        {groups.map(([name, chosen], g) => <g key={name}>
          <T x={o + 2} y={12 + g * 72} a="start" c={ink.neutral}>{name}</T>
          {chosen.map(([e, i], j) => { const x0 = o + 2 + j * 78, y0 = 20 + g * 72; const img = model.test.pixels[i]; return <g key={i}>
            <Pixels x={x0} y={y0} values={img} cell={4} c={ink.input} />
            <Pixels x={x0 + 36} y={y0} values={model.decode(model.encode(img))} cell={4} c={ink.computed} />
            <T x={x0 + 34} y={y0 + 46} c={ink.text}>{`${model.test.labels[i]}: ${fmt(e, 4)}`}</T>
          </g>; })}
        </g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'test image (cyan frame)', shape: 'square', c: ink.input }, { name: 'its reconstruction (violet frame)', shape: 'square', c: ink.computed }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4: linear autoencoder and PCA */

const six = [[-3, -1], [-2, -2], [-1, 0], [1, 1], [2, 0], [3, 2]];
const pcaU = [0.8777, 0.4792];
const decV = [0.9752, 0.5324];
const scores = [-3.112, -2.714, -0.878, 1.357, 1.755, 3.592];
const codes = [-2.802, -2.443, -0.79, 1.221, 1.58, 3.232];

export function PcaLineFigure() {
  return <Figure id="ae-pca-line">
    <Canvas label="Six points in the plane, centred at zero. The PCA direction u, of length 1, and the trained linear autoencoder's decoder vector v, of length 1.11, lie along the same line. Each point's projection onto the line is marked. Below, two number lines: the PCA scores −3.11, −2.71, −0.88, 1.36, 1.76, 3.59, and the autoencoder's codes −2.80, −2.44, −0.79, 1.22, 1.58, 3.23, which are the scores times 0.90." height={232}>
      {W => { const o = (W - 236) / 2, s = 26, cx = o + 118, cy = 72;
        const px = v => cx + v * s, py = v => cy - v * s;
        const ends = [-3.9, 3.9].map(t => [px(t * pcaU[0]), py(t * pcaU[1])]);
        return <g>
          <L plain c={ink.axis} sw={1} p={[[px(-4.4), cy], [px(4.4), cy]]} />
          <L plain c={ink.axis} sw={1} p={[[cx, py(2.6)], [cx, py(-2.6)]]} />
          <L plain c={ink.line} sw={1.2} dash="4 3" p={ends} />
          {six.map(([a, b], i) => { const t = a * pcaU[0] + b * pcaU[1]; return <g key={i}>
            <L plain c={ink.muted} sw={1} dash="2 2" p={[[px(a), py(b)], [px(t * pcaU[0]), py(t * pcaU[1])]]} />
          </g>; })}
          {six.map(([a, b], i) => <g key={`p${i}`}><L plain close c={ink.input} fill={ink.input} p={[[px(a) - 3, py(b) - 3], [px(a) + 3, py(b) - 3], [px(a) + 3, py(b) + 3], [px(a) - 3, py(b) + 3]]} /></g>)}
          <L c={ink.param} sw={2.4} p={[[cx + 4 * pcaU[1], cy + 4 * pcaU[0]], [px(decV[0]) + 4 * pcaU[1], py(decV[1]) + 4 * pcaU[0]]]} />
          <L c={ink.computed} sw={2.4} p={[[cx - 4 * pcaU[1], cy - 4 * pcaU[0]], [px(pcaU[0]) - 4 * pcaU[1], py(pcaU[1]) - 4 * pcaU[0]]]} />
          <T x={px(-0.3)} y={py(0.95)} a="end" c={ink.computed}>u, length 1</T>
          <T x={cx + 12} y={cy + 26} a="start" c={ink.param}>v, length 1.11</T>
          {[['PCA scores', scores, ink.computed, 166], ['codes', codes, ink.param, 206]].map(([name, values, c, y]) => <g key={name}>
            <T x={o + 2} y={y - 14} a="start" c={c}>{name}</T>
            <L plain c={ink.axis} sw={1} p={[[px(-4), y], [px(4), y]]} />
            <L plain c={ink.axis} sw={1} p={[[cx, y - 4], [cx, y + 4]]} />
            {values.map((v, i) => <L key={i} plain c={c} sw={2.4} p={[[px(v), y - 6], [px(v), y + 6]]} />)}
          </g>)}
          {[-4, -2, 0, 2, 4].map(v => <T key={v} x={px(v)} y={222} c={ink.muted}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: walking between codes */

export function BetweenFigure() {
  const { model, error } = useCodePlane();
  const strip = useMemo(() => {
    if (!model) return null;
    const a = model.medians[0], b = model.medians[6];
    const ia = nearestCodeIndex(model.train.codes, model.train.labels, a, 0), ib = nearestCodeIndex(model.train.codes, model.train.labels, b, 6);
    const ca = model.train.codes[ia], cb = model.train.codes[ib];
    const xa = model.train.pixels[ia], xb = model.train.pixels[ib];
    const steps = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1];
    return {
      ca, cb,
      coded: steps.map(t => model.decode([ca[0] + t * (cb[0] - ca[0]), ca[1] + t * (cb[1] - ca[1])])),
      blended: steps.map(t => xa.map((v, i) => v + t * (xb[i] - v))),
    };
  }, [model]);
  if (!model) return <Waiting error={error} what="saved autoencoder" />;
  return <Figure id="ae-between">
    <Canvas label={`Seven steps on the straight line from the code of a training 0 at (${fmt(strip.ca[0], 1)}, ${fmt(strip.ca[1], 1)}) to the code of a training 6 at (${fmt(strip.cb[0], 1)}, ${fmt(strip.cb[1], 1)}), each decoded (upper row), and below them the same seven steps taken in pixel space by blending the two images directly.`} height={124}>
      {W => { const o = (W - 236) / 2; return <g>
        <T x={o + 2} y={12} a="start" c={ink.computed}>decoded steps along the code line</T>
        {strip.coded.map((img, j) => <Pixels key={j} x={o + 2 + j * 33} y={20} values={img} cell={3.8} c={ink.computed} />)}
        <T x={o + 2} y={72} a="start" c={ink.input}>blend the two images pixel by pixel</T>
        {strip.blended.map((img, j) => <Pixels key={j} x={o + 2 + j * 33} y={80} values={img} cell={3.8} c={ink.input} />)}
      </g>; }}
    </Canvas>
  </Figure>;
}

function nearestCodeIndex(codesList, labels, point, digit) {
  let best = Infinity, index = 0;
  codesList.forEach((c, i) => {
    if (labels[i] !== digit) return;
    const d = (c[0] - point[0]) ** 2 + (c[1] - point[1]) ** 2;
    if (d < best) { best = d; index = i; }
  });
  return index;
}

/* ------------------------------------------------------------ section 8: sampling the code space */

export const auditNames = {
  'training codes themselves': 'the training codes',
  'midpoint of two different digits': 'midpoints of two digits',
  'uniform over the box around the codes': 'uniform in the box',
  "Gaussian with the codes' mean and covariance": 'Gaussian fitted to codes',
  'standard Gaussian N(0, I)': 'standard Gaussian',
  'uniform over a box twice as wide': 'box twice as wide',
};

export function SamplingFigure() {
  const { data, error } = useAudit();
  if (!data) return <Waiting error={error} what="saved sampling results" />;
  const ways = Object.entries(data.ways);
  return <Figure id="ae-sampling">
    <Canvas label={`For each way of choosing 1,000 codes, the share whose decoded image is off the data, and how the remaining images divide among the ten digits. ${ways.map(([name, w]) => `${auditNames[name]}: ${fmt(w.off, 3)} off the data; digits 0 to 9: ${w.digits.join(', ')}`).join('. ')}.`} height={46 + ways.length * 40}>
      {W => { const o = (W - 236) / 2, bar = 78; return <g>
        <T x={o + 2} y={12} a="start" c={ink.neutral}>off the data</T>
        <T x={o + 122} y={12} a="start" c={ink.neutral}>digit shown, 0–9</T>
        {ways.map(([name, w], i) => { const y = 24 + i * 40, total = w.digits.reduce((a, b) => a + b, 0) || 1; return <g key={name}>
          <T x={o + 2} y={y + 8} a="start" c={ink.text}>{auditNames[name]}</T>
          <R x={o + 2} y={y + 14} w={bar} h={12} c={ink.line} r={0} />
          <R x={o + 2} y={y + 14} w={bar * Math.min(1, w.off / 0.5)} h={12} c={ink.bad} fill={ink.bad} o={0.55} r={0} />
          <T x={o + bar + 6} y={y + 23.6} a="start" c={ink.bad}>{fmt(w.off, 3)}</T>
          {w.digits.map((count, d) => <g key={d}>
            <R x={o + 122 + d * 11} y={y + 14} w={11} h={12} c={ink.line} fill={ink.param} o={Math.min(1, (count / total) * 2.5)} r={0} sw={1} />
          </g>)}
        </g>; })}
        {[0, 0.5].map(v => <T key={v} x={o + 2 + bar * v / 0.5} y={34 + ways.length * 40} c={ink.muted}>{num(v)}</T>)}
      </g>; }}
    </Canvas>
    <p className="ae-caption-note">Bars run from 0 to half of the codes off the data. In each row of ten cells, cell 0 is the digit 0 and cell 9 the digit 9; the brighter the cell, the larger the share of on-data images that look like that digit, and an empty cell means none did.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: what a prior would ask for */

export function PriorFigure() {
  const { model, error } = useCodePlane();
  if (!model) return <Waiting error={error} what="saved autoencoder" />;
  const codesList = model.train.codes;
  const mean = [0, 1].map(a => codesList.reduce((s, c) => s + c[a], 0) / codesList.length);
  const cov = [[0, 0], [0, 0]];
  codesList.forEach(c => { for (let a = 0; a < 2; a += 1) for (let b = 0; b < 2; b += 1) cov[a][b] += (c[a] - mean[a]) * (c[b] - mean[b]) / (codesList.length - 1); });
  const tr = cov[0][0] + cov[1][1], det = cov[0][0] * cov[1][1] - cov[0][1] ** 2;
  const l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det);
  const angle = Math.atan2(l1 - cov[0][0], cov[0][1]);
  return <Figure id="ae-prior">
    <Canvas label={`The 1,257 training codes drawn at true scale, with the circle of radius 2 around zero, which holds about 86% of standard-Gaussian draws, and the ellipse at two standard deviations of a Gaussian fitted to the codes. The circle covers a small patch near the middle of the codes; the ellipse covers most of them but also large empty regions.`} height={258}>
      {W => { const o = (W - 236) / 2, s = 6, px = v => o + 98 + v * s, py = v => 180 - v * s;
        const ellipse = Array.from({ length: 73 }, (_, j) => { const t = (j / 72) * 2 * Math.PI, a = 2 * Math.sqrt(l1) * Math.cos(t), b = 2 * Math.sqrt(l2) * Math.sin(t);
          return [px(mean[0] + a * Math.cos(angle) - b * Math.sin(angle)), py(mean[1] + a * Math.sin(angle) + b * Math.cos(angle))]; });
        const circle = Array.from({ length: 49 }, (_, j) => { const t = (j / 48) * 2 * Math.PI; return [px(2 * Math.cos(t)), py(2 * Math.sin(t))]; });
        return <g>
          <R x={px(-12)} y={py(24)} w={34 * s} h={33 * s} c={ink.axis} r={0} sw={1} />
          <CodeDots model={model} px={px} py={py} numerals={false} />
          <L plain close c={ink.text} sw={1.6} dash="5 3" p={ellipse} />
          <L plain close c={ink.probe} sw={2.4} p={circle} />
          {[-10, 0, 10, 20].map(v => <T key={`x${v}`} x={px(v)} y={py(-9) + 13} c={ink.muted}>{num(v)}</T>)}
          {[0, 10, 20].map(v => <T key={`y${v}`} x={px(-12) - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          <T x={o + 2} y={14} a="start" c={ink.muted}>code 1 →, code 2 ↑</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'circle of radius 2: holds about 86% of standard-Gaussian draws', line: true, c: ink.probe }, { name: 'two standard deviations of a Gaussian fitted to the codes', line: true, c: ink.text, dash: '5 3' }]} />
    <Key items={digitHue.map((c, d) => ({ name: `digit ${d}`, shape: 'circle', c }))} />
  </Figure>;
}

/** The training codes as small dots in their digit's hue, with the digit's numeral at its median. */
export function CodeDots({ model, px, py, numerals = true, probe }) {
  /* Each numeral sits on an opaque chip so no dot shows through it; a numeral that the probe
   * would cover is left out while the probe is there. Chips are drawn first so none covers a numeral. */
  const near = (x, y) => probe && Math.abs(probe[0] - x) < 16 && Math.abs(probe[1] - y) < 16;
  return <g>
    {model.train.codes.map((c, i) => <Dot key={i} x={px(c[0])} y={py(c[1])} c={digitHue[model.train.labels[i]]} />)}
    {numerals && model.medians.map(([a, b], d) => (near(px(a), py(b) - 8) ? null : <R key={`c${d}`} x={px(a) - 5.5} y={py(b) - 14.5} w={11} h={12.5} c="none" fill={ink.ground} o={1} r={2} sw={0} />))}
    {numerals && model.medians.map(([a, b], d) => (near(px(a), py(b) - 8) ? null : <T key={d} x={px(a)} y={py(b) - 5} c={ink.text} b>{d}</T>))}
  </g>;
}
