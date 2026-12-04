import { Canvas, Label, Box, Key, Figure, ink, textWidth, placeLabel, round } from './TransferShared.jsx';
import { transferStrategy } from '../../../data/transfer-learning-strategy.js';
import featureMap from '../../../data/transfer-learning-feature-map.json';
import featureMapUrl from '../../../assets/transfer-learning/feature-map.py?url';

export { featureMapUrl };

/* ------------------------------------------------------------ the copied network */

/** Vertical slots of one column: nodes, with a three-dot gap standing for hidden neurons. */
function slots(count, centre, step, gapAt) {
  return Array.from({ length: count }, (_, i) => ({ y: centre + (i - (count - 1) / 2) * step, dots: i === gapAt }));
}

function Dots({ x, y, colour = ink.muted }) {
  return <g>{[-1, 0, 1].map(k => <circle key={k} cx={x} cy={y + k * 4.5} r="1.7" fill={colour} />)}</g>;
}

/** Section 1: the source network drawn as neurons and weights, split into backbone and heads. */
export function TransferNetworkFigure() {
  const layout = (W, fs) => {
    const r = Math.max(5, 0.3 * fs);
    const s = Math.max(1.3 * fs, 2.6 * r + 4);
    const m = 0.4 * fs;
    const baseA = 4.8 * fs, baseH = 7.2 * fs, edgeL = 1.7 * fs, edgeR = 1.4 * fs;
    const k = Math.max(1, Math.min(1.7, (W - 2 * m - edgeL - edgeR) / (2 * baseA + baseH)));
    const gapA = baseA * k, gapH = baseH * k;
    const used = edgeL + 2 * gapA + gapH + edgeR;
    const x0 = Math.max(m, (W - used) / 2) + edgeL;
    const cols = [x0, x0 + gapA, x0 + 2 * gapA, x0 + 2 * gapA + gapH];
    const tagY = 1.0 * fs;
    const top = tagY + 0.35 * fs + r + 0.45 * fs;
    const groupGap = 1.6 * s;
    const headSpan = 8 * s + groupGap;
    const centre = top + headSpan / 2;
    const columns = [slots(7, centre, s, 5), slots(6, centre, s, 4), slots(5, centre, s, 3)];
    const source = Array.from({ length: 5 }, (_, i) => top + i * s);
    const target = Array.from({ length: 5 }, (_, i) => top + 4 * s + groupGap + i * s);
    const bottom = top + headSpan;
    const layerY = bottom + r + 1.15 * fs;
    const weightY = layerY + 1.4 * fs;
    const newY = weightY + 1.4 * fs;
    return { r, s, cols, columns, source, target, tagY, layerY, weightY, newY, centre, height: newY + 0.5 * fs };
  };
  const nodeRole = [ink.input, ink.computed, ink.computed];
  return <Figure id="transfer-network-anatomy" caption={<>Read left to right: the 64 pixels of one image enter on the left, each column of circles is one layer’s outputs, and every line is one learned weight. Only a few neurons of each layer are drawn; three dots stand for the rest. The dotted outline is the backbone: both tanh layers and the weights that feed them. The 16 outputs of its upper layer are the feature vector h. Two alternative heads read h, five scores each: the old head (grey wires, scores for 0–4) is kept aside unchanged, and the new head f<sub>θ</sub> (dashed amber wires, scores for 5–9) starts from random weights and is trained. Weight shapes are written outputs × inputs, as in PyTorch.</>}>
    <Canvas label="The source network: 64 input pixels, a lower layer of 32 tanh neurons and an upper layer of 16 tanh neurons inside a dotted backbone outline, then two alternative five-output heads reading the 16 features: the old head for digits 0 to 4 and a new head for digits 5 to 9" layout={layout}>
      {({ r, s, cols, columns, source, target, tagY, layerY, weightY, newY, fs }) => {
        const nodes = c => columns[c].filter(slot => !slot.dots);
        const wires = [];
        for (let c = 0; c < 2; c += 1) for (const a of nodes(c)) for (const b of nodes(c + 1)) wires.push(<line key={`w${c}-${a.y}-${b.y}`} x1={cols[c]} y1={a.y} x2={cols[c + 1]} y2={b.y} stroke={ink.param} strokeOpacity="0.55" strokeWidth="1" />);
        for (const a of nodes(2)) {
          for (const y of source) wires.push(<line key={`s${a.y}-${y}`} x1={cols[2]} y1={a.y} x2={cols[3]} y2={y} stroke={ink.frozen} strokeOpacity="0.6" strokeWidth="1" />);
          for (const y of target) wires.push(<line key={`t${a.y}-${y}`} x1={cols[2]} y1={a.y} x2={cols[3]} y2={y} stroke={ink.param} strokeOpacity="0.8" strokeWidth="1" strokeDasharray="4 3" />);
        }
        const outline = { left: (cols[0] + cols[1]) / 2, right: cols[2] + r + 0.5 * fs, top: columns[1][0].y - 0.95 * s, bottom: columns[1][columns[1].length - 1].y + 0.95 * s };
        return <g>
          {wires}
          <rect x={outline.left} y={outline.top} width={outline.right - outline.left} height={outline.bottom - outline.top} rx="8" fill="none" stroke={ink.neutral} strokeWidth="1.5" strokeDasharray="1.5 4" />
          <text className="tr-label" x={outline.left} y={outline.top - 0.4 * fs} style={{ fill: ink.text }}>backbone g<tspan fontSize="0.75em" dy="0.3em">ψ</tspan></text>
          {columns.map((column, c) => column.map((slot, i) => slot.dots
            ? <Dots key={`d${c}-${i}`} x={cols[c]} y={slot.y} />
            : <circle key={`n${c}-${i}`} cx={cols[c]} cy={slot.y} r={r} fill={ink.fill} stroke={nodeRole[c]} strokeWidth="1.8" />))}
          {source.map((y, i) => <g key={`so${i}`}><circle cx={cols[3]} cy={y} r={r} fill={ink.fill} stroke={ink.computed} strokeWidth="1.8" /><Label x={cols[3] + r + 0.35 * fs} y={y + 0.35 * fs} fill={ink.neutral}>{i}</Label></g>)}
          {target.map((y, i) => <g key={`ta${i}`}><circle cx={cols[3]} cy={y} r={r} fill={ink.fill} stroke={ink.computed} strokeWidth="1.8" /><Label x={cols[3] + r + 0.35 * fs} y={y + 0.35 * fs} fill={ink.param}>{i + 5}</Label></g>)}
          <Label x={cols[3] + r + 0.35 * fs + 0.75 * fs} y={tagY} anchor="end" fill={ink.frozen}>old head</Label>
          <Label x={cols[3] + r + 0.35 * fs + 0.75 * fs} y={newY} anchor="end" fill={ink.param}>new head</Label>
          <Label x={cols[0]} y={layerY} anchor="middle" fill={ink.input}>x: 64</Label>
          <Label x={cols[1]} y={layerY} anchor="middle" fill={ink.computed}>32 tanh</Label>
          <Label x={cols[2]} y={layerY} anchor="middle" fill={ink.computed}>h: 16</Label>
          <Label x={(cols[0] + cols[1]) / 2} y={weightY} anchor="middle" fill={ink.param}>W 32×64</Label>
          <Label x={(cols[1] + cols[2]) / 2} y={weightY} anchor="middle" fill={ink.param}>W 16×32</Label>
          <Label x={(cols[2] + cols[3]) / 2} y={weightY} anchor="middle" fill={ink.neutral}>W 5×16</Label>
        </g>;
      }}
    </Canvas>
    <Key items={[
      { mark: 'dot', colour: ink.input, fill: ink.fill, name: 'pixel values supplied' },
      { mark: 'dot', colour: ink.computed, fill: ink.fill, name: 'neuron outputs, computed' },
      { mark: 'line', colour: ink.param, name: 'learned weights' },
      { mark: 'line', colour: ink.frozen, name: 'old head, kept aside' },
      { mark: 'line', colour: ink.param, dash: '4 3', name: 'new head, random start' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ strategies as states of that network */

const presets = {
  scratch: { start: 'random', lower: true, upper: true, lora: false, adapter: false, slowLower: false },
  probe: { start: 'learned', lower: false, upper: false, lora: false, adapter: false, slowLower: false },
  partial: { start: 'learned', lower: false, upper: true, lora: false, adapter: false, slowLower: false },
  full: { start: 'learned', lower: true, upper: true, lora: false, adapter: false, slowLower: false },
  discriminative: { start: 'learned', lower: true, upper: true, lora: false, adapter: false, slowLower: true },
  lora2: { start: 'learned', lower: false, upper: false, lora: true, adapter: false, slowLower: false },
  adapter4: { start: 'learned', lower: false, upper: false, lora: false, adapter: true, slowLower: false },
};
const names = { scratch: 'Train from scratch', probe: 'Linear probe', partial: 'Partial fine-tuning', full: 'Full fine-tuning', discriminative: 'Discriminative rates', lora2: 'LoRA rank 2', adapter4: 'Adapter width 4' };
const retentionWords = {
  scratch: 'old digits 0–4: not applicable, nothing was learned on them',
  probe: 'old digits 0–4: identical answers, guaranteed',
};

/** One strategy as a strip of the network: node columns with the weight bands between them. */
function bandsFor(key, withAdapterSlot) {
  const plan = transferStrategy(presets[key]);
  const block = name => plan.blocks.find(b => b.name === name);
  const scratch = key === 'scratch';
  const layer = name => {
    const b = block(name);
    if (b.state === 'added') return { kind: 'lora', word: 'frozen', count: `0 + ${b.trainable}` };
    if (b.state === 'frozen') return { kind: 'frozen', word: 'frozen', count: '0' };
    if (scratch) return { kind: 'random', word: 'random', count: b.trainable.toLocaleString('en-US') };
    if (key === 'discriminative' && name === 'lower') return { kind: 'trains', word: 'slow', count: b.trainable.toLocaleString('en-US') };
    return { kind: 'trains', word: 'trains', count: b.trainable.toLocaleString('en-US') };
  };
  const bands = [layer('lower'), layer('upper')];
  if (withAdapterSlot) bands.push(block('adapter') ? { kind: 'random', word: 'added', count: String(block('adapter').trainable), narrow: true } : { kind: 'pass', word: '', count: '' });
  bands.push({ kind: 'random', word: 'random', count: String(block('head').trainable) });
  return { plan, bands };
}

function stripLayout(count) {
  return (W, fs) => {
    const m = 0.3 * fs;
    const colGap = 0.9 * fs;
    const bandW = Math.min(9 * fs, (W - 2 * m - (count + 1) * colGap) / count);
    const used = count * bandW + (count + 1) * colGap;
    const x0 = Math.max(m, (W - used) / 2);
    const bandH = 2.1 * fs;
    return { x0, colGap, bandW, bandH, top: 0.15 * fs, countY: 0.15 * fs + bandH + 0.75 * fs + 1.05 * fs, height: 0.15 * fs + bandH + 0.75 * fs + 1.45 * fs };
  };
}

function StrategyStrip({ bands, label }) {
  return <Canvas label={label} layout={stripLayout(bands.length)} divisor={26}>
    {({ x0, colGap, bandW, bandH, top, countY, fs }) => <g>
      {bands.map((band, i) => {
        const x = x0 + colGap + i * (bandW + colGap);
        const colX = x - colGap / 2;
        const style = band.kind === 'frozen' || band.kind === 'lora'
          ? { fill: ink.frozenFill, stroke: ink.frozen, colour: ink.frozen }
          : band.kind === 'trains'
            ? { fill: '#3a3020', stroke: ink.param, colour: ink.param }
            : { fill: ink.fill, stroke: ink.param, colour: ink.param, dash: '5 3' };
        return <g key={i}>
          {[-0.55, 0, 0.55].map(k => <circle key={k} cx={colX} cy={top + bandH / 2 + k * fs} r={Math.max(2.2, 0.16 * fs)} fill={ink.computed} />)}
          {band.kind === 'pass'
            ? <line x1={x} x2={x + bandW} y1={top + bandH / 2} y2={top + bandH / 2} stroke={ink.muted} strokeWidth="1.5" />
            : <Box x={x} y={top} w={bandW} h={bandH} fs={fs} lines={[band.word]} fill={style.fill} stroke={style.stroke} colour={style.colour} dash={style.dash} />}
          {band.kind === 'lora' && <rect x={x + 0.15 * bandW} y={top + bandH + 0.2 * fs} width={0.7 * bandW} height={0.4 * fs} rx="2" fill={ink.fill} stroke={ink.param} strokeWidth="1.5" strokeDasharray="4 3" />}
          {band.count && <Label x={x + bandW / 2} y={countY} anchor="middle" fill={band.kind === 'frozen' ? ink.frozen : ink.param}>{band.count}</Label>}
          {i === bands.length - 1 && [-0.55, 0, 0.55].map(k => <circle key={`e${k}`} cx={x + bandW + colGap / 2} cy={top + bandH / 2 + k * fs} r={Math.max(2.2, 0.16 * fs)} fill={ink.computed} />)}
        </g>;
      })}
    </g>}
  </Canvas>;
}

function StripHeader({ titles }) {
  return <Canvas label={`Weight groups from input to output: ${titles.join(', ')}`} layout={(W, fs) => ({ ...stripLayout(titles.length)(W, fs), height: 1.5 * fs })} divisor={26}>
    {({ x0, colGap, bandW, fs }) => <g>{titles.map((title, i) => <Label key={title} x={x0 + colGap + i * (bandW + colGap) + bandW / 2} y={1.05 * fs} anchor="middle" fill={ink.text}>{title}</Label>)}</g>}
  </Canvas>;
}

/** Sections 2 and 7: each strategy drawn as the same network with its weights frozen, trained or new. */
export function TransferStrategyMap({ stage = 'layers' }) {
  const all = stage === 'all';
  const keys = all ? ['scratch', 'probe', 'full', 'discriminative', 'lora2', 'adapter4'] : ['probe', 'partial', 'full', 'scratch'];
  const titles = all ? ['64→32', '32→16', 'adapter', '16→5'] : ['64→32', '32→16', '16→5'];
  return <Figure id={`transfer-strategy-${stage}`} caption={all
    ? <>Each row is the same 64 → 32 → 16 → 5 network; the bands are its weight groups, the violet dots the layer outputs between them, and the number under a band is how many values in it train. Rank-2 LoRA leaves both layers frozen and trains the small dashed factors drawn under them (192 and 96 values). The adapter is a new 16 → 4 → 16 module between the backbone and the head; every other row passes the 16 features straight through. Measured results for each row are in the table below.</>
    : <>Each row is the same 64 → 32 → 16 → 5 network; the bands are its weight groups and the number under a band is how many values in it train. Weights and biases are both counted. The head band is always new: it starts from random weights because its outputs must mean 5–9.</>}>
    <StripHeader titles={titles} />
    <ol className="tr-strategies">{keys.map(key => {
      const { plan, bands } = bandsFor(key, all);
      const retention = retentionWords[key] || 'old digits 0–4: must be measured again, because the features change';
      return <li key={key}>
        <p><strong>{names[key]}</strong> trains {plan.trainable.toLocaleString('en-US')} of {plan.total.toLocaleString('en-US')} values · {retention}</p>
        <StrategyStrip bands={bands} label={`${names[key]}: ${bands.filter(b => b.word).map((b, i) => `${titles[i]} ${b.word}${b.count ? `, ${b.count} trainable` : ''}`).join('; ')}`} />
      </li>;
    })}</ol>
    <Key items={[
      { mark: 'box', colour: ink.frozen, fill: ink.frozenFill, name: 'frozen: copied weights, never updated' },
      { mark: 'box', colour: ink.param, fill: '#3a3020', name: 'trains, starting from the copied weights' },
      { mark: 'box', colour: ink.param, dash: '5 3', name: 'trains, starting from random (or new) weights' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ where the new digits land */

function MapPanel({ view, title }) {
  const points = featureMap[view].validation;
  const means = featureMap[view].means;
  const xs = points.map(p => p.x).concat(means.map(p => p.x));
  const ys = points.map(p => p.y).concat(means.map(p => p.y));
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const layout = (W, fs) => {
    const pad = 1.1 * fs;
    const span = Math.max(maxX - minX, maxY - minY);
    const size = Math.min(W - 2 * pad, 22 * fs);
    const unit = size / span;
    const ox = (W - (maxX - minX) * unit) / 2;
    const plotH = (maxY - minY) * unit;
    const px = x => ox + (x - minX) * unit;
    const py = y => pad + 0.6 * fs + (maxY - y) * unit;
    const r = Math.max(4, 0.27 * fs);
    const obstacles = points.map(p => ({ left: px(p.x) - r - 1, right: px(p.x) + r + 1, top: py(p.y) - r - 1, bottom: py(p.y) + r + 1 }))
      .concat(means.map(p => ({ left: px(p.x) - 0.45 * fs, right: px(p.x) + 0.45 * fs, top: py(p.y) - 0.45 * fs, bottom: py(p.y) + 0.45 * fs })));
    const bounds = { left: 1, right: W - 1, top: 1, bottom: pad + 1.2 * fs + plotH + pad };
    const labels = [];
    for (const digit of [5, 9]) {
      const mean = means.find(p => p.digit === digit);
      const text = `mean ${digit}`;
      const spot = placeLabel({ x: px(mean.x), y: py(mean.y), w: textWidth(text, fs), fs, obstacles: obstacles.concat(labels.map(l => l.box)), bounds, gap: 0.5 });
      labels.push({ ...spot, text, digit });
    }
    return { px, py, r, labels, height: bounds.bottom };
  };
  return <div>
    <p className="tr-panel-title">{title}</p>
    <Canvas label={`${title}: the 60 validation codes projected onto two directions; fives and nines highlighted with their class averages`} layout={layout} divisor={22}>
      {({ px, py, r, labels, fs }) => <g>
        {points.filter(p => p.digit !== 5 && p.digit !== 9).map((p, i) => <circle key={`o${i}`} cx={px(p.x)} cy={py(p.y)} r={r * 0.6} fill="#6f6a62" />)}
        {points.filter(p => p.digit === 9).map((p, i) => <circle key={`n${i}`} cx={px(p.x)} cy={py(p.y)} r={r} fill="none" stroke={ink.blue} strokeWidth="2" />)}
        {points.filter(p => p.digit === 5).map((p, i) => <circle key={`f${i}`} cx={px(p.x)} cy={py(p.y)} r={r} fill={ink.param} fillOpacity="0.85" />)}
        {means.filter(p => p.digit === 5 || p.digit === 9).map(p => { const x = px(p.x), y = py(p.y), d = 0.38 * fs; return <g key={`m${p.digit}`}>
          <line x1={x - d} y1={y - d} x2={x + d} y2={y + d} stroke={ink.text} strokeWidth="3" /><line x1={x - d} y1={y + d} x2={x + d} y2={y - d} stroke={ink.text} strokeWidth="3" /></g>; })}
        {labels.map(l => <Label key={l.text} x={l.x} y={l.y} fill={l.digit === 5 ? ink.param : ink.blue}>{l.text}</Label>)}
      </g>}
    </Canvas>
  </div>;
}

/** Section 1: the validation codes of both backbones, projected to two dimensions. */
export function FeatureMapFigure() {
  const random = featureMap.random_backbone, learned = featureMap.learned_backbone;
  const pct = value => `${Math.round(100 * value)}%`;
  return <Figure id="transfer-feature-map" caption={<>Each point is one of the 60 validation images, placed by its 16 features squeezed onto the two directions along which that backbone’s 40 training codes vary most (their first two principal components). The two maps keep {pct(random.variance_shown)} and {pct(learned.variance_shown)} of that variation and each uses its own scale, because the learned features are about ten times larger. A × marks the average of a digit’s 8 training codes. With the random backbone the nines form a tight group away from most of the fives, and no five is nearer the 9 average than its own; with the learned backbone the two clouds touch and interleave, and four fives fall nearer the 9 average. The map is a shadow of 16 numbers, so distances in it are only a guide; the counts above use all 16. Computed by <a href={featureMapUrl} download="feature-map.py">feature-map.py</a>.</>}>
    <div className="tr-pair is-wide-pair">
      <MapPanel view="random_backbone" title="Untrained random backbone" />
      <MapPanel view="learned_backbone" title="Backbone learned on digits 0–4" />
    </div>
    <Key items={[
      { mark: 'dot', colour: ink.param, name: 'a validation 5' },
      { mark: 'dot', colour: ink.blue, fill: ink.fill, name: 'a validation 9' },
      { mark: 'dot', colour: '#6f6a62', name: 'a 6, 7 or 8' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ nearest-mean toy */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];

/** Section 1: two classes of two-number codes, their averages and one new code's two distances. */
export function NearestMeanToyFigure() {
  const P = [[1, 3], [3, 1]], Q = [[5, 5], [7, 7]], mP = [2, 2], mQ = [6, 6], query = [2, 4];
  const dP = Math.hypot(...sub(query, mP)), dQ = Math.hypot(...sub(query, mQ));
  const layout = (W, fs) => {
    const left = 1.8 * fs, bottomPad = 2.6 * fs, topPad = 0.8 * fs;
    const unit = Math.min((W - left - 1.2 * fs) / 8, 2.6 * fs);
    const plot = 8 * unit;
    const px = x => left + x * unit, py = y => topPad + plot - y * unit;
    const r = Math.max(5, 0.32 * fs);
    const mark = ([x, y], size) => ({ left: px(x) - size, right: px(x) + size, top: py(y) - size, bottom: py(y) + size });
    const segment = (a, b) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return mark([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], 3); });
    const obstacles = [...P.map(p => mark(p, r + 2)), ...Q.map(p => mark(p, r + 2)), mark(mP, 0.45 * fs), mark(mQ, 0.45 * fs), mark(query, r + 4), ...segment(query, mP), ...segment(query, mQ)];
    const bounds = { left: px(0) + 3, right: W - 2, top: 1, bottom: py(0) - 3 };
    const labels = [];
    const add = (text, at, colour, gap = 0.5) => {
      const spot = placeLabel({ x: px(at[0]), y: py(at[1]), w: textWidth(text, fs), fs, obstacles: obstacles.concat(labels.map(l => l.box)), bounds, gap });
      labels.push({ ...spot, text, colour });
    };
    add('P mean', mP, ink.text);
    add('Q mean', mQ, ink.text);
    add('new', query, ink.text);
    add(round(dP, 2), [(query[0] + mP[0]) / 2, (query[1] + mP[1]) / 2], ink.computed, 0.3);
    add(round(dQ, 2), [(query[0] + mQ[0]) / 2, (query[1] + mQ[1]) / 2], ink.computed, 0.3);
    return { px, py, r, unit, labels, height: py(0) + bottomPad };
  };
  return <Figure id="transfer-nearest-mean-toy" caption={<>Constructed two-number example, with equal units on both axes so the drawn lengths are the true distances. Filled circles are class P’s training codes and outlined squares class Q’s; each × is a class average, the ringed point is the new code, and the violet segments are its distances to the two averages: {round(dP, 2)} to P’s and about {round(dQ, 2)} to Q’s, so the rule answers P.</>}>
    <Canvas label={`Class P codes (1, 3) and (3, 1) average to (2, 2); class Q codes (5, 5) and (7, 7) average to (6, 6); the new code (2, 4) is ${round(dP, 2)} from P's average and about ${round(dQ, 2)} from Q's`} layout={layout} maxWidth={720}>
      {({ px, py, r, labels, fs }) => <g>
        <line x1={px(0)} x2={px(8)} y1={py(0)} y2={py(0)} stroke={ink.axis} strokeWidth="1.5" />
        <line x1={px(0)} x2={px(0)} y1={py(0)} y2={py(8)} stroke={ink.axis} strokeWidth="1.5" />
        {[0, 2, 4, 6, 8].map(t => <g key={t}>
          <line x1={px(t)} x2={px(t)} y1={py(0)} y2={py(0) + 5} stroke={ink.axis} />
          <Label x={px(t)} y={py(0) + 1.3 * fs} anchor="middle" fill={ink.muted}>{t}</Label>
          {t > 0 && <line x1={px(0) - 5} x2={px(0)} y1={py(t)} y2={py(t)} stroke={ink.axis} />}
          {t > 0 && <Label x={px(0) - 0.4 * fs} y={py(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{t}</Label>}
        </g>)}
        <line x1={px(query[0])} y1={py(query[1])} x2={px(mP[0])} y2={py(mP[1])} stroke={ink.computed} strokeWidth="2.5" />
        <line x1={px(query[0])} y1={py(query[1])} x2={px(mQ[0])} y2={py(mQ[1])} stroke={ink.computed} strokeWidth="2" strokeDasharray="6 4" />
        {P.map(([x, y]) => <circle key={`p${x}`} cx={px(x)} cy={py(y)} r={r} fill={ink.neutral} />)}
        {Q.map(([x, y]) => <rect key={`q${x}`} x={px(x) - r} y={py(y) - r} width={2 * r} height={2 * r} fill="none" stroke={ink.neutral} strokeWidth="2" />)}
        {[mP, mQ].map(([x, y]) => { const d = 0.38 * fs; return <g key={`m${x}`}><line x1={px(x) - d} y1={py(y) - d} x2={px(x) + d} y2={py(y) + d} stroke={ink.text} strokeWidth="2.6" /><line x1={px(x) - d} y1={py(y) + d} x2={px(x) + d} y2={py(y) - d} stroke={ink.text} strokeWidth="2.6" /></g>; })}
        <circle cx={px(query[0])} cy={py(query[1])} r={r + 2} fill="none" stroke={ink.text} strokeWidth="2.6" />
        {labels.map(l => <Label key={l.text} x={l.x} y={l.y} fill={l.colour}>{l.text}</Label>)}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ restricted head vs lost information */

const minus = value => String(value).replace('-', '−');

function PanelA() {
  const points = [[-1, -1, 'same'], [-1, 1, 'different'], [1, -1, 'different'], [1, 1, 'same']];
  const layout = (W, fs) => {
    const labelW = textWidth('different', fs);
    const unit = Math.max(1.6 * fs, Math.min(4 * fs, (W - 2 * (labelW + 1.6 * fs)) / 2.6));
    const cx = W / 2, cy = 1.4 * unit + 0.6 * fs;
    return { cx, cy, unit, height: cy + 1.4 * unit + 0.6 * fs };
  };
  return <Canvas label="Opposite corners have the same label, so no straight line separates the two classes" layout={layout}>
    {({ cx, cy, unit, fs }) => { const r = Math.max(6, 0.38 * fs); return <g>
      <line x1={cx - 1.4 * unit} x2={cx + 1.4 * unit} y1={cy} y2={cy} stroke={ink.axis} strokeWidth="1.5" />
      <line x1={cx} x2={cx} y1={cy - 1.4 * unit} y2={cy + 1.4 * unit} stroke={ink.axis} strokeWidth="1.5" />
      {points.map(([x, y, label]) => { const X = cx + x * unit, Y = cy - y * unit, anchor = x < 0 ? 'end' : 'start', tx = X + (x < 0 ? -1 : 1) * (r + 0.5 * fs); return <g key={`${x},${y}`}>
        {label === 'same' ? <circle cx={X} cy={Y} r={r} fill={ink.param} /> : <circle cx={X} cy={Y} r={r} fill="none" stroke={ink.blue} strokeWidth="2.5" />}
        <Label x={tx} y={Y - 0.4 * fs} anchor={anchor} fill={ink.text}>({minus(x)}, {minus(y)})</Label>
        <Label x={tx} y={Y + 1.05 * fs} anchor={anchor} fill={label === 'same' ? ink.param : ink.blue}>{label}</Label>
      </g>; })}
    </g>; }}
  </Canvas>;
}

function PanelB() {
  const layout = (W, fs) => {
    const r = Math.max(6, 0.38 * fs);
    const unit = Math.max(3.5 * fs, Math.min(7 * fs, W / 2 - r - 0.4 * fs - textWidth('different', fs) - 4));
    const cx = W / 2, lineY = 3.9 * fs;
    return { cx, unit, lineY, height: lineY + 3.8 * fs };
  };
  return <Canvas label="Keeping only the first coordinate puts a same case and a different case on each of the values minus one and one" layout={layout}>
    {({ cx, unit, lineY, fs }) => { const r = Math.max(6, 0.38 * fs); return <g>
      <line x1={cx - 1.45 * unit} x2={cx + 1.45 * unit} y1={lineY} y2={lineY} stroke={ink.axis} strokeWidth="1.5" />
      {[-1, 1].map(v => { const X = cx + v * unit; return <g key={v}>
        <line x1={X} x2={X} y1={lineY - 4} y2={lineY + 4} stroke={ink.axis} strokeWidth="1.5" />
        <circle cx={X} cy={lineY - 1.4 * fs} r={r} fill={ink.param} />
        <Label x={X + v * (r + 0.4 * fs)} y={lineY - 1.05 * fs} anchor={v < 0 ? 'end' : 'start'} fill={ink.param}>same</Label>
        <circle cx={X} cy={lineY - 2.9 * fs} r={r} fill="none" stroke={ink.blue} strokeWidth="2.5" />
        <Label x={X + v * (r + 0.4 * fs)} y={lineY - 2.55 * fs} anchor={v < 0 ? 'end' : 'start'} fill={ink.blue}>different</Label>
        <Label x={X} y={lineY + 1.4 * fs} anchor="middle" fill={ink.text}>feature {minus(v)}</Label>
      </g>; })}
    </g>; }}
  </Canvas>;
}

/** Section 1: a failed linear probe need not mean the representation lost the answer. */
export function ProbeInformationFigure() {
  return <Figure id="transfer-probe-information" caption="Constructed four-row example. The task is to say whether the two signs agree: filled amber means “same”, a blue ring means “different”. Panel A keeps both coordinates; opposite corners share a label, so no single straight line separates the classes, but a nonlinear head can use the sign of x₁x₂. Panel B keeps only the first coordinate; each feature value now carries one “same” case and one “different” case, so no head that sees only this number can tell them apart.">
    <div className="tr-pair is-wide-pair">
      <div><p className="tr-panel-title">Panel A: both coordinates kept</p><PanelA /></div>
      <div><p className="tr-panel-title">Panel B: only the first coordinate kept</p><PanelB /></div>
    </div>
  </Figure>;
}

/* ------------------------------------------------------------ co-adaptation sketch */

/** Yosinski et al.'s cut-and-lock procedure, sketched on an eight-layer network. */
export function CoAdaptationFigure() {
  const rows = [
    { name: 'baseB', groups: [['trains', 8, 'all 8 trained on task B']] },
    { name: 'B4B', groups: [['frozen', 4, 'copied, locked'], ['random', 4, 'new, retrained']] },
    { name: 'B4B+', groups: [['trains', 4, 'copied, fine-tuned'], ['random', 4, 'new, retrained']] },
  ];
  const layout = (W, fs) => {
    const m = 0.3 * fs;
    const gap = 0.25 * fs;
    const cell = Math.min(3 * fs, (W - 2 * m - 7 * gap - 0.8 * fs) / 8);
    const rowH = 1.3 * fs + cell + 1.6 * fs + 0.5 * fs;
    return { m, gap, cell, rowH, height: rows.length * rowH + 0.2 * fs };
  };
  return <Figure id="transfer-coadaptation" caption={<>A sketch of the procedure on Yosinski et al.’s eight-layer ImageNet network; no measured values are drawn. Each square is one layer, input on the left; the white bar is the cut after layer 4. Grey squares are copied and locked, solid amber squares train from their current weights, and dashed amber squares restart from random weights.</>}>
    <Canvas label="Three rows of eight layers: baseB all trained; B4B with layers 1 to 4 copied and locked and layers 5 to 8 new; B4B+ with layers 1 to 4 copied and fine-tuned and layers 5 to 8 new" layout={layout}>
      {({ m, gap, cell, rowH, fs }) => <g>{rows.map((row, r) => {
        const y0 = r * rowH;
        const boxY = y0 + 1.3 * fs;
        let index = 0;
        return <g key={row.name}>
          <Label x={m} y={y0 + 1.0 * fs} fill={ink.text} weight="600">{row.name}</Label>
          {row.groups.map(([state, count, text], g) => {
            const start = index;
            index += count;
            const xAt = i => m + i * (cell + gap) + (i >= 4 && row.groups.length > 1 ? 0.8 * fs : 0);
            const style = state === 'frozen' ? { fill: ink.frozenFill, stroke: ink.frozen, dash: undefined } : state === 'trains' ? { fill: '#3a3020', stroke: ink.param } : { fill: ink.fill, stroke: ink.param, dash: '5 3' };
            const left = xAt(start), right = xAt(start + count - 1) + cell;
            return <g key={g}>
              {Array.from({ length: count }, (_, i) => <g key={i}>
                <rect x={xAt(start + i)} y={boxY} width={cell} height={cell} rx="3" fill={style.fill} stroke={style.stroke} strokeWidth="1.6" strokeDasharray={style.dash} />
                {cell > 1.4 * fs && <Label x={xAt(start + i) + cell / 2} y={boxY + cell / 2 + 0.35 * fs} anchor="middle" fill={state === 'frozen' ? ink.frozen : ink.param}>{start + i + 1}</Label>}
              </g>)}
              <Label x={(left + right) / 2} y={boxY + cell + 1.2 * fs} anchor="middle" fill={state === 'frozen' ? ink.frozen : ink.param}>{text}</Label>
            </g>;
          })}
          {row.groups.length > 1 && <line x1={m + 4 * (cell + gap) - gap / 2 + 0.4 * fs} x2={m + 4 * (cell + gap) - gap / 2 + 0.4 * fs} y1={boxY - 0.2 * fs} y2={boxY + cell + 0.2 * fs} stroke={ink.text} strokeWidth="3" />}
        </g>;
      })}</g>}
    </Canvas>
  </Figure>;
}

