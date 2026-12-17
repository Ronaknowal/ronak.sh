import { TEST, GPT2, ORDERS, UNIFORM_TUNE, CURVE, TEST_BYTES, TEST_TARGETS } from '../../data/small-lm-model.js';
import './small-lm.css';

// Visual vocabulary for this lesson.
// Splits: train blue, tune violet, test orange. Models: transformer sky, count model violet,
// uniform/unigram grey, pretrained GPT-2 pink with hatching (different training data).
// Checkpoint parts: weights sky, optimizer moments orange, step amber, random states pink.
export const COLOR = {
  train: '#60a5fa', tune: '#c084fc', test: '#fb923c',
  transformer: '#38bdf8', ngram: '#c084fc', plain: '#9ca3af', gpt2: '#f472b6',
  weights: '#38bdf8', moments: '#fb923c', step: '#e4b752', rng: '#f472b6',
  text: '#ececec', muted: '#c9c9c9', value: '#f3d48f', line: '#6b6b6b',
};
const MINUS = '−';
export const num = (value, digits = 2) => value.toFixed(digits).replace('-', MINUS);

export function Figure({ name, label, children, caption }) {
  return <figure className="slm-figure" data-slm-figure={name} aria-label={label}>
    {children}{caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// A label with a dark halo so it stays readable over any mark.
export function T({ x, y, children, size = 13, anchor = 'middle', fill = COLOR.text, weight = 400, mono = false, ...rest }) {
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={weight}
    className={mono ? 'slm-mono' : undefined} paintOrder="stroke" stroke="#101010" strokeWidth={3} strokeLinejoin="round" {...rest}>{children}</text>;
}

export function Arrow({ x1, y1, x2, y2, color = COLOR.line, dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = (a) => [x2 - 7 * Math.cos(angle + a), y2 - 7 * Math.sin(angle + a)];
  const [ax, ay] = head(0.45);
  const [bx, by] = head(-0.45);
  return <g>
    <line x1={x1} y1={y1} x2={x2 - 5 * Math.cos(angle)} y2={y2 - 5 * Math.sin(angle)} stroke={color} strokeWidth={1.6} strokeDasharray={dashed ? '4 3' : undefined} />
    <polygon points={`${x2},${y2} ${ax},${ay} ${bx},${by}`} fill={color} />
  </g>;
}

// ------------------------------------------------------------ 1. the experiment as stages and artifacts
export const STAGES = [
  { stage: 'Freeze the corpus', artifact: 'manifest.json', detail: 'split files + hashes' },
  { stage: 'Tokenize', artifact: 'byte rule + EOS', detail: 'in lm_common.py' },
  { stage: 'Check shapes', artifact: 'shape printout', detail: 'loss ≈ ln 257' },
  { stage: 'Train', artifact: 'config + code hash', detail: 'train-summary.json' },
  { stage: 'Checkpoint', artifact: 'step-1000.pt', detail: 'weights + training state' },
  { stage: 'Evaluate once', artifact: 'evaluation.json', detail: 'test bits per byte' },
  { stage: 'Sample', artifact: 'samples', detail: 'prompt, temperature, seed' },
  { stage: 'Report', artifact: 'experiment-report.md', detail: 'claims + limits' },
];

export function ExperimentFlowFigure() {
  const rowH = 52, top = 30, w = 360;
  return <Figure name="flow" label="The experiment as eight stages, each writing an artifact"
    caption="Each stage on the left writes the artifact beside it, and later stages read those artifacts. The rest of the lesson builds the stages in this order.">
    <svg viewBox={`0 0 ${w} ${top + STAGES.length * rowH}`} className="slm-svg slm-svg--flow" role="img"
      aria-label={`Stages: ${STAGES.map(s => `${s.stage} writes ${s.artifact}`).join('; ')}.`}>
      <T x={72} y={16} fill={COLOR.muted}>stage</T>
      <T x={262} y={16} fill={COLOR.muted}>artifact it writes</T>
      {STAGES.map((s, i) => {
        const y = top + i * rowH;
        return <g key={s.stage}>
          <rect x={4} y={y} width={136} height={36} rx={6} fill="#1c1c1c" stroke={COLOR.value} strokeWidth={1.3} />
          <T x={72} y={y + 23} size={13}>{s.stage}</T>
          <Arrow x1={142} y1={y + 18} x2={174} y2={y + 18} />
          <path d={`M178 ${y} h162 l12 10 v34 h-174 z`} fill="#161616" stroke={COLOR.muted} strokeWidth={1} />
          <T x={262} y={y + 17} size={13} mono fill={COLOR.value}>{s.artifact}</T>
          <T x={262} y={y + 35} size={12.5} fill={COLOR.muted}>{s.detail}</T>
          {i < STAGES.length - 1 && <Arrow x1={72} y1={y + 37} x2={72} y2={y + rowH - 1} />}
        </g>;
      })}
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 2. bytes of one sentence
export function ByteChipsFigure() {
  const chars = Array.from('“Où est ma chatte?”');
  const enc = new TextEncoder();
  const hue = (n) => (n === 1 ? COLOR.train : n === 2 ? COLOR.tune : COLOR.test);
  return <Figure name="bytes" label="A sentence from Alice as characters and their UTF-8 byte IDs"
    caption="Each chip is one character with its UTF‑8 bytes below. Plain letters, spaces and ? are one byte (blue); ù is two bytes (violet); each curly quotation mark is three (orange). The dashed chip is the end‑of‑paragraph ID 256, which is not a byte of the text. 19 characters become 24 byte IDs plus EOS.">
    <ol className="slm-chars" aria-label="Characters with byte IDs">
      {chars.map((ch, i) => {
        const bytes = Array.from(enc.encode(ch));
        return <li key={i} className="slm-char" style={{ '--slm-color': hue(bytes.length) }}>
          <span className="slm-char-glyph">{ch === ' ' ? '␣' : ch}</span>
          <span className="slm-char-bytes">{bytes.map((b, j) => <span key={j}>{b}</span>)}</span>
        </li>;
      })}
      <li className="slm-char" data-eos="" style={{ '--slm-color': COLOR.value }}>
        <span className="slm-char-glyph">EOS</span><span className="slm-char-bytes"><span>256</span></span>
      </li>
    </ol>
  </Figure>;
}

// ------------------------------------------------------------ 3. stream, training window, scoring windows
export function StreamFigure() {
  const w = 360, x0 = 10, x1 = 350;
  const seg = [['EOS', 14, true], ['paragraph 70', 120], ['EOS', 14, true], ['paragraph 71', 150], ['EOS', 14, true], ['…', 28]];
  let x = x0;
  const parts = seg.map(([label, width, eos]) => { const p = { label, x, width, eos }; x += width + 2; return p; });
  const win = { x: 150, w: 150 };
  return <Figure name="stream" label="Paragraphs joined into one stream, one training window, and strided scoring windows"
    caption="Top: the training split as one stream of IDs, with EOS between paragraphs. A training window takes 129 consecutive IDs from a random start; it may cross an EOS and read the end of the previous paragraph. Its first 128 IDs are the inputs and its last 128 the targets. Bottom: held-out scoring. Windows of 128 inputs start every 64 IDs; each window scores only the targets no earlier window scored (solid), so every target is counted once and, after the first window, has at least 65 IDs of context.">
    <svg viewBox={`0 0 ${w} 278`} className="slm-svg slm-svg--wide" role="img"
      aria-label="A stream of paragraphs separated by EOS. A training window of 129 IDs crosses one EOS. Inputs are its first 128 IDs and targets its last 128. Scoring windows overlap by half and each scores only its new half.">
      <T x={x0} y={14} anchor="start" fill={COLOR.muted}>training stream: 83,168 IDs</T>
      {parts.map(p => <g key={p.x}>
        <rect x={p.x} y={22} width={p.width} height={26} rx={4} fill={p.eos ? 'none' : COLOR.train} fillOpacity={0.22}
          stroke={p.eos ? COLOR.value : COLOR.train} strokeDasharray={p.eos ? '3 2' : undefined} />
        {p.width > 30 && <T x={p.x + p.width / 2} y={40} size={12.5}>{p.label}</T>}
      </g>)}
      <rect x={win.x} y={18} width={win.w} height={34} rx={5} fill="none" stroke="#ffffff" strokeWidth={2} />
      <T x={180} y={68} size={13} fill="#ffffff">one window: 129 IDs from a random start</T>
      <rect x={win.x} y={78} width={win.w - 6} height={18} rx={3} fill={COLOR.transformer} fillOpacity={0.25} stroke={COLOR.transformer} />
      <T x={win.x - 6} y={92} anchor="end" size={12.5} fill={COLOR.muted}>inputs 128</T>
      <rect x={win.x + 6} y={102} width={win.w - 6} height={18} rx={3} fill={COLOR.value} fillOpacity={0.2} stroke={COLOR.value} />
      <T x={win.x - 6} y={116} anchor="end" size={12.5} fill={COLOR.muted}>targets 128</T>
      <T x={win.x + win.w / 2 + 3} y={136} size={12.5} fill={COLOR.muted}>shifted by 1</T>

      <T x={x0} y={166} anchor="start" fill={COLOR.muted}>held-out scoring: windows every 64 IDs</T>
      {[0, 1, 2, 3].map(i => {
        const left = x0 + i * 68, y = 176 + i * 24;
        return <g key={i}>
          <rect x={left} y={y} width={136} height={16} rx={3} fill="none" stroke={COLOR.test} strokeDasharray="3 2" />
          <rect x={i === 0 ? left : left + 68} y={y} width={i === 0 ? 136 : 68} height={16} rx={3} fill={COLOR.test} fillOpacity={0.45} stroke={COLOR.test} />
          <T x={(i === 0 ? left : left + 68) + (i === 0 ? 68 : 34)} y={y + 12.5} size={12.5}>{i === 0 ? 'scores 128' : 'scores 64'}</T>
        </g>;
      })}
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 4. tensor shapes
function Slab({ x, y, w, h, d, color, label, shape }) {
  return <g>
    {d > 0 && <path d={`M${x} ${y} l${d} ${-d * 0.6} h${w} l${-d} ${d * 0.6} z`} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={1} />}
    {d > 0 && <path d={`M${x + w} ${y} l${d} ${-d * 0.6} v${h} l${-d} ${d * 0.6} z`} fill={color} fillOpacity={0.08} stroke={color} strokeWidth={1} />}
    <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.3} />
    <T x={x + w + d + 10} y={y + h / 2 - 2} anchor="start" size={13}>{label}</T>
    <T x={x + w + d + 10} y={y + h / 2 + 15} anchor="start" size={13} mono fill={COLOR.value}>{shape}</T>
  </g>;
}

export function ShapeFigure() {
  const rows = [
    { label: 'byte IDs', shape: '(16, 128)', d: 0, color: COLOR.train },
    { label: 'embedding + position', shape: '(16, 128, 128)', d: 22, color: COLOR.transformer },
    { label: 'block 1', shape: '(16, 128, 128)', d: 22, color: COLOR.transformer },
    { label: 'block 2', shape: '(16, 128, 128)', d: 22, color: COLOR.transformer },
    { label: 'logits', shape: '(16, 128, 257)', d: 44, color: COLOR.value },
  ];
  const h = 34, gap = 30, top = 40;
  return <Figure name="shapes" label="Tensor shapes from a batch of byte IDs to the loss"
    caption="Read downward. A batch is 16 windows of 128 byte IDs. Each ID becomes a 128-number vector (the slab's depth), the two blocks keep that shape, and the head turns each position into 257 scores, one per possible next ID: the deeper slab. Cross-entropy against the 16 × 128 targets reduces everything to one number.">
    <svg viewBox={`0 0 360 ${top + rows.length * (h + gap) + 30}`} className="slm-svg slm-svg--mid" role="img"
      aria-label="Shapes: byte IDs (16, 128); embedding plus position (16, 128, 128); block 1 and block 2 (16, 128, 128); logits (16, 128, 257); loss, one number.">
      {rows.map((r, i) => {
        const y = top + i * (h + gap);
        return <g key={r.label}>
          <Slab x={20} y={y} w={110} h={h} d={r.d} color={r.color} label={r.label} shape={r.shape} />
          <Arrow x1={75} y1={y + h + 4} x2={75} y2={y + h + gap - 8} />
        </g>;
      })}
      <circle cx={75} cy={top + rows.length * (h + gap) + 6} r={9} fill={COLOR.value} fillOpacity={0.3} stroke={COLOR.value} />
      <T x={100} y={top + rows.length * (h + gap) + 11} anchor="start" size={13}>loss: one number (mean over 2,048 targets)</T>
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 5. count-model orders on tune
export function OrdersFigure() {
  const rows = [{ name: 'uniform', value: UNIFORM_TUNE }, ...ORDERS.map(o => ({ name: `order ${o.order}`, value: o.tune, k: o.k }))];
  const left = 78, right = 330, max = 8.5, rowH = 30, top = 26;
  const sx = v => left + (v / max) * (right - left);
  const best = ORDERS.reduce((a, b) => (b.tune < a.tune ? b : a));
  return <Figure name="orders" label="Tune bits per byte of the uniform model and add-k count models of order 1 to 5"
    caption={`Bits per byte on the tune split; shorter is better. Each count model uses the k that scored best for its order. Order ${best.order} is best; order 5 is worse again: it reads four bytes, and 30% of tune targets follow a four-byte context seen fewer than five times in 83 KB of training text, so those predictions rest on a handful of counts.`}>
    <svg viewBox={`0 0 360 ${top + rows.length * rowH + 30}`} className="slm-svg slm-svg--mid" role="img"
      aria-label={`Tune bits per byte: ${rows.map(r => `${r.name} ${num(r.value)}`).join(', ')}.`}>
      <line x1={left} y1={top + rows.length * rowH} x2={right} y2={top + rows.length * rowH} stroke="#4a4a4a" />
      {[0, 2, 4, 6, 8].map(v => <g key={v}>
        <line x1={sx(v)} y1={top + rows.length * rowH} x2={sx(v)} y2={top + rows.length * rowH + 4} stroke="#6b6b6b" />
        <T x={sx(v)} y={top + rows.length * rowH + 17} size={12.5} fill={COLOR.muted}>{v}</T>
      </g>)}
      <T x={right} y={14} anchor="end" size={12.5} fill={COLOR.muted}>bits per byte (tune)</T>
      {rows.map((r, i) => {
        const y = top + i * rowH;
        const isBest = r.name === `order ${best.order}`;
        const color = r.name === 'uniform' ? COLOR.plain : COLOR.ngram;
        return <g key={r.name}>
          <T x={left - 8} y={y + 16} anchor="end" size={13}>{r.name}</T>
          <rect x={left} y={y + 4} width={sx(r.value) - left} height={18} rx={3} fill={color} fillOpacity={isBest ? 0.6 : 0.3}
            stroke={isBest ? '#ffffff' : color} strokeWidth={isBest ? 2 : 1} />
          <T x={sx(r.value) > right - 36 ? sx(r.value) - 6 : sx(r.value) + 6} y={y + 17} anchor={sx(r.value) > right - 36 ? 'end' : 'start'} size={13} fill={COLOR.value}>{num(r.value)}</T>
        </g>;
      })}
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 6. learning curves
export function CurvesFigure() {
  const L = 44, R = 344, T0 = 24, B0 = 210, lrTop = 262, lrB = 330;
  const ymin = 2.0, ymax = 4.0;
  const sx = u => L + (u / 1500) * (R - L);
  const sy = v => B0 - ((v - ymin) / (ymax - ymin)) * (B0 - T0);
  const train = CURVE.trainMean50.map((v, i) => ({ u: i * 50 + 25, b: v / Math.LN2 })).filter(p => p.b <= ymax);
  const tune = Object.entries(CURVE.tune).map(([u, v]) => ({ u: Number(u), b: v }));
  const gram = ORDERS.find(o => o.order === 4).tune;
  const path = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.u).toFixed(1)} ${sy(p.b).toFixed(1)}`).join(' ');
  const lrMax = 0.002;
  const lrPath = CURVE.lr10.map((v, i) => `${i ? 'L' : 'M'}${sx(i * 10).toFixed(1)} ${(lrB - (v / lrMax) * (lrB - lrTop)).toFixed(1)}`).join(' ');
  return <Figure name="curves" label="Training loss, tune score and learning rate over 1,500 updates"
    caption="Upper panel: the training loss (grey, the mean of each 50 updates, converted to bits per target) and the tune score (blue dots, every 100 updates, bits per byte) against the tuned 4-gram's tune score (violet dashed line). The first 50 updates average 5.93 bits, above the plotted range. Lower panel: the learning rate the update used: 100 warm-up updates, then cosine decay.">
    <svg viewBox="0 0 360 352" className="slm-svg slm-svg--wide" role="img"
      aria-label={`Tune score falls from ${num(tune[0].b)} at update 100 to ${num(tune.at(-1).b)} at update 1500, crossing the 4-gram line ${num(gram)} between updates 600 and 700. Learning rate rises to 0.002 over 100 updates then decays to 0.0002.`}>
      {[2, 2.5, 3, 3.5, 4].map(v => <g key={v}>
        <line x1={L} y1={sy(v)} x2={R} y2={sy(v)} stroke="#2e2e2e" />
        <T x={L - 6} y={sy(v) + 4} anchor="end" size={12.5} fill={COLOR.muted}>{num(v, 1)}</T>
      </g>)}
      {[0, 500, 1000, 1500].map(u => <T key={u} x={sx(u)} y={B0 + 16} size={12.5} fill={COLOR.muted} anchor={u === 1500 ? 'end' : 'middle'}>{u}</T>)}
      <T x={L} y={14} anchor="start" size={12.5} fill={COLOR.muted}>bits</T>
      <line x1={L} y1={sy(gram)} x2={R} y2={sy(gram)} stroke={COLOR.ngram} strokeWidth={1.6} strokeDasharray="6 4" />
      <T x={L + 4} y={sy(gram) + 16} anchor="start" size={12.5} fill={COLOR.ngram}>4-gram on tune {num(gram)}</T>
      <path d={path(train)} fill="none" stroke={COLOR.plain} strokeWidth={1.8} />
      <T x={sx(1500) - 2} y={sy(train.at(-1).b) + 18} anchor="end" size={12.5} fill={COLOR.plain}>train</T>
      <path d={path(tune)} fill="none" stroke={COLOR.transformer} strokeWidth={1.2} strokeOpacity={0.6} />
      {tune.map(p => <circle key={p.u} cx={sx(p.u)} cy={sy(p.b)} r={3.2} fill={COLOR.transformer} />)}
      <T x={sx(200)} y={sy(tune[1].b) - 10} anchor="start" size={12.5} fill={COLOR.transformer}>tune</T>
      <T x={(L + R) / 2} y={B0 + 32} size={12.5} fill={COLOR.muted}>update</T>

      <T x={L} y={lrTop - 10} anchor="start" size={12.5} fill={COLOR.muted}>learning rate</T>
      <line x1={L} y1={lrB} x2={R} y2={lrB} stroke="#2e2e2e" />
      <path d={lrPath} fill="none" stroke={COLOR.step} strokeWidth={1.8} />
      <T x={sx(500)} y={lrTop + 2} anchor="start" size={12.5} fill={COLOR.step}>peak 0.002 at update 100</T>
      <T x={R} y={lrB - 16} anchor="end" size={12.5} fill={COLOR.step}>0.0002</T>
      {[0, 500, 1000, 1500].map(u => <T key={u} x={sx(u)} y={lrB + 16} size={12.5} fill={COLOR.muted} anchor={u === 1500 ? 'end' : 'middle'}>{u}</T>)}
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 7. what a checkpoint holds
export const CKPT_PARTS = [
  { name: 'weights', bytes: 1780224, color: COLOR.weights, reader: 'forward pass' },
  { name: 'Adam first moments', bytes: 1780224, color: COLOR.moments, reader: 'update direction' },
  { name: 'Adam second moments', bytes: 1780224, color: COLOR.moments, reader: 'update size' },
  { name: 'step = 1000', bytes: 8, color: COLOR.step, reader: 'learning rate' },
  { name: 'batch-position RNG', bytes: 5056, color: COLOR.rng, reader: 'next windows' },
  { name: 'dropout RNG', bytes: 5056, color: COLOR.rng, reader: 'next dropout masks' },
];

export function CheckpointFigure() {
  const left = 8, maxW = 168, rowH = 42, top = 24;
  const sx = b => Math.max(2, (b / 1780224) * maxW);
  const size = b => (b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1000 ? `${(b / 1000).toFixed(1)} kB` : `${b} B`);
  return <Figure name="checkpoint" label="The parts of the update-1000 checkpoint drawn to scale by size"
    caption="Bar lengths are drawn to scale by the bytes each part takes in step-1000.pt. The optimizer's two moment tensors are each as large as the weights, so a training checkpoint is about three times the size of the model. The step counter and the two random-number states are tiny, and the next update reads every one of them.">
    <svg viewBox={`0 0 360 ${top + CKPT_PARTS.length * rowH + 8}`} className="slm-svg slm-svg--mid" role="img"
      aria-label={`Checkpoint parts: ${CKPT_PARTS.map(p => `${p.name} ${size(p.bytes)}, read by ${p.reader}`).join('; ')}.`}>
      <T x={left} y={14} anchor="start" size={12.5} fill={COLOR.muted}>part and size</T>
      <T x={352} y={14} anchor="end" size={12.5} fill={COLOR.muted}>next update reads it for</T>
      {CKPT_PARTS.map((p, i) => {
        const y = top + i * rowH;
        return <g key={p.name}>
          <T x={left} y={y + 14} anchor="start" size={13}>{p.name}</T>
          <rect x={left} y={y + 20} width={sx(p.bytes)} height={13} rx={2} fill={p.color} fillOpacity={0.55} stroke={p.color} />
          <T x={left + sx(p.bytes) + 6} y={y + 31} anchor="start" size={12.5} fill={COLOR.value}>{size(p.bytes)}</T>
          <T x={352} y={y + 31} anchor="end" size={12.5} fill={COLOR.muted}>{p.reader}</T>
        </g>;
      })}
    </svg>
  </Figure>;
}

// ------------------------------------------------------------ 8. test scores and the unit trap
export function TestScoresFigure() {
  const rows = [
    { name: 'uniform', value: TEST.uniform, color: COLOR.plain },
    { name: 'unigram', value: TEST.unigram, color: COLOR.plain },
    { name: '4-gram', value: TEST['4-gram'], color: COLOR.ngram },
    { name: 'our model', value: TEST.transformer, color: COLOR.transformer },
  ];
  const left = 86, right = 330, max = 8.5, rowH = 30, top = 26;
  const sx = v => left + (v / max) * (right - left);
  return <Figure name="test-scores" label="Test bits per byte of the uniform, unigram, 4-gram and trained models"
    caption={`Test split, ${TEST_TARGETS_TEXT} targets scored once by every model; shorter is better. The trained model reaches ${num(TEST.transformer)} bits per byte against the 4-gram's ${num(TEST['4-gram'])}: about ${Math.round(100 * (1 - TEST.transformer / TEST['4-gram']))}% less information to encode the same unseen text.`}>
    <svg viewBox={`0 0 360 ${top + rows.length * rowH + 30}`} className="slm-svg slm-svg--mid" role="img"
      aria-label={`Test bits per byte: ${rows.map(r => `${r.name} ${num(r.value)}`).join(', ')}.`}>
      <line x1={left} y1={top + rows.length * rowH} x2={right} y2={top + rows.length * rowH} stroke="#4a4a4a" />
      {[0, 2, 4, 6, 8].map(v => <g key={v}>
        <line x1={sx(v)} y1={top + rows.length * rowH} x2={sx(v)} y2={top + rows.length * rowH + 4} stroke="#6b6b6b" />
        <T x={sx(v)} y={top + rows.length * rowH + 17} size={12.5} fill={COLOR.muted}>{v}</T>
      </g>)}
      <T x={right} y={14} anchor="end" size={12.5} fill={COLOR.muted}>bits per byte (test)</T>
      {rows.map((r, i) => {
        const y = top + i * rowH;
        return <g key={r.name}>
          <T x={left - 8} y={y + 16} anchor="end" size={13}>{r.name}</T>
          <rect x={left} y={y + 4} width={sx(r.value) - left} height={18} rx={3} fill={r.color} fillOpacity={0.45} stroke={r.color} />
          <T x={sx(r.value) > right - 36 ? sx(r.value) - 6 : sx(r.value) + 6} y={y + 17} anchor={sx(r.value) > right - 36 ? 'end' : 'start'} size={13} fill={COLOR.value}>{num(r.value)}</T>
        </g>;
      })}
    </svg>
  </Figure>;
}
const TEST_TARGETS_TEXT = TEST_TARGETS.toLocaleString('en-US');
/** Our model's perplexity per byte target on test: exp of the mean nats per target. */
export const OUR_PPL = Math.exp(TEST.transformer * Math.LN2 * TEST_BYTES / TEST_TARGETS);

export function UnitTrapFigure() {
  const ours = { ppl: OUR_PPL, bpb: TEST.transformer };
  const panels = [
    { title: 'perplexity per own token', note: 'lower looks better', ours: ours.ppl, gpt2: GPT2.perplexity, max: 60, digits: 1 },
    { title: 'bits per byte of the same text', note: 'lower is better', ours: ours.bpb, gpt2: GPT2.bpb, max: 3, digits: 2 },
  ];
  const left = 92, right = 300, rowH = 28, panelH = 108;
  return <Figure name="unit-trap" label="Per-token perplexity and bits per byte for our byte model and pretrained GPT-2"
    caption={`The same test text in two units. Upper: each model's perplexity per its own token. Our model predicts one byte at a time (${num(OUR_PPL)}); GPT‑2 predicts subword tokens, ${GPT2.tokens.toLocaleString('en-US')} of them for the same ${TEST_BYTES.toLocaleString('en-US')} bytes (${num(GPT2.perplexity)}), so it looks ten times worse. Lower: bits per byte divides each model's total information by the same byte count, and the order reverses. GPT‑2 (hatched) has 124 million parameters and was trained on web text that may include these books, so it is a unit lesson, not a fair contest.`}>
    <svg viewBox={`0 0 360 ${panels.length * panelH + 6}`} className="slm-svg slm-svg--mid" role="img"
      aria-label={`Perplexity per own token: our model ${num(OUR_PPL)}, GPT-2 ${num(GPT2.perplexity)}. Bits per byte: our model ${num(TEST.transformer)}, GPT-2 ${num(GPT2.bpb)}.`}>
      <defs><pattern id="slm-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill={COLOR.gpt2} fillOpacity="0.2" /><line x1="0" y1="0" x2="0" y2="6" stroke={COLOR.gpt2} strokeWidth="2" /></pattern></defs>
      {panels.map((p, k) => {
        const y0 = k * panelH;
        const sx = v => left + (v / p.max) * (right - left);
        return <g key={p.title}>
          <T x={8} y={y0 + 16} anchor="start" size={13} weight={600}>{p.title}</T>
          <T x={352} y={y0 + 16} anchor="end" size={12.5} fill={COLOR.muted}>{p.note}</T>
          {[['our model', p.ours, COLOR.transformer, false], ['GPT-2', p.gpt2, COLOR.gpt2, true]].map(([name, v, color, hatch], i) => {
            const y = y0 + 28 + i * rowH;
            return <g key={name}>
              <T x={left - 8} y={y + 16} anchor="end" size={13}>{name}</T>
              <rect x={left} y={y + 4} width={sx(v) - left} height={18} rx={3} fill={hatch ? 'url(#slm-hatch)' : color} fillOpacity={hatch ? 1 : 0.45} stroke={color} />
              <T x={sx(v) + 6} y={y + 17} anchor="start" size={13} fill={COLOR.value}>{num(v, p.digits)}</T>
            </g>;
          })}
        </g>;
      })}
    </svg>
  </Figure>;
}
