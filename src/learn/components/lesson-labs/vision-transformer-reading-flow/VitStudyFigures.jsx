import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { featureCosines } from '../../../data/vision-transformer-models.js';
import { inspectVisionHead, traceVisionEncoder } from '../../../data/vision-transformer-flow-models.js';
import examples from '../../../data/vision-transformer-examples.json';
import { Bars, Canvas, Figure, Grid, Label, Ledger, Outline, Panel, Panels, Select, Split, Table, Wire, WithModel, grey, hue, ink, onLight, onViolet, prob, round, signed, tw, vec, violet } from './VitShared.jsx';

const images = examples.examples;
const at = (i, side) => `(${Math.floor(i / side)}, ${i % side})`;
const cells4 = Array.from({ length: 16 }, (_, i) => [i, `patch ${i}`]);
const imageNames = images.map((item, i) => [i, `${['first', 'second', 'third'][i]}: a ${item.label}`]);
const traceOf = (asset, image, options) => traceVisionEncoder(asset.state, image, { pca: asset.pca, ...options });

/** A digit with its sixteen patches; extra marks are drawn by `children`. */
function Picture({ label, image, maxWidth = 260, numbers = false, onPick, children }) {
  return <Canvas maxWidth={maxWidth} divisor={numbers ? 20 : 17} label={label} layout={W => ({ height: W, cell: (W - 4) / 8 })}>{({ cell, fs, W }) => <g>
    <Grid x={2} y={2} cell={cell} rows={8} cols={8} fs={fs} stroke={numbers ? '#4b463f' : 'none'} onPick={onPick} names={i => `pixel ${at(i, 8)}`} fill={i => grey(image[Math.floor(i / 8)][i % 8])}
      text={numbers ? i => round(16 * image[Math.floor(i / 8)][i % 8], 0) : undefined} textFill={i => onLight(image[Math.floor(i / 8)][i % 8])} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} pointerEvents="none" d={`M${2 + i * 2 * cell},2 v${8 * cell} M2,${2 + i * 2 * cell} h${8 * cell}`} stroke="#8d877b" strokeWidth="1.2" />)}
    {children?.({ u: 2 * cell, fs, W })}
  </g>}</Canvas>;
}
const patchBox = (i, u, colour = '#fff', key = i) => <Outline key={key} x={3 + (i % 4) * u} y={3 + Math.floor(i / 4) * u} w={u - 2} colour={colour} />;

/** Number rows drawn as colour strips: every cell is one coordinate, and lengths are to scale. */
function Strips({ label, rows, skips = [], maxWidth = 620 }) {
  const n = Math.max(...rows.map(row => row.values.length));
  return <Canvas maxWidth={maxWidth} label={label} layout={(W, fs) => {
    const g = 1.8 * fs, right = skips.length ? 1.8 * fs : 2, u = (W - g - right) / n, limit = Math.floor((W - g - right) / (0.61 * fs));
    let y = 0;
    const placed = rows.map(row => {
      const lines = [''];
      row.title.split(' ').forEach(word => {
        if (lines.at(-1) && `${lines.at(-1)} ${word}`.length > limit) lines.push(word);
        else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
      });
      const yTitle = y, top = y + lines.length * 1.3 * fs + 0.35 * fs;
      y = top + 2.1 * fs;
      return { ...row, lines, yTitle, top };
    });
    return { g, u, placed, height: y };
  }}>{({ g, u, placed, W, fs }) => <g>
    {placed.map((row, i) => { const h = 1.5 * fs; return <g key={i}>
      {row.lines.map((l, k) => <Label key={k} x={g} y={row.yTitle + (k + 1) * 1.3 * fs - 0.15 * fs} fill={row.colour ?? ink.neutral}>{l}</Label>)}
      {row.values.map((v, c) => <rect key={c} x={g + c * u} y={row.top} width={Math.max(1, u - 0.7)} height={h} fill={signed(Math.sign(v) * Math.sqrt(Math.abs(v)), 1.3)} />)}
      <rect x={g} y={row.top} width={row.values.length * u} height={h} fill="none" stroke={row.colour ?? ink.axis} strokeWidth="1.2" />
      {row.parts && row.parts.map(c => <line key={c} x1={g + c * u} x2={g + c * u} y1={row.top - 2} y2={row.top + h + 2} stroke="#fff" strokeWidth="2" />)}
      {row.op === 'next' && <Wire head={6} points={[[g, placed[i - 1].top + h * 0.97], [g * 0.35, placed[i - 1].top + h * 0.97], [g * 0.35, row.top + h * 0.35], [g - 1, row.top + h * 0.35]]} />}
      {row.op === '+' && <Label x={g * 0.42} y={row.top + h * 0.75} anchor="middle" fill={ink.text} size={1.2 * fs}>+</Label>}
    </g>; })}
    {skips.map(({ from, to }, i) => { const a = placed[from], b = placed[to], x = W - 0.6 * fs, h = 1.5 * fs; return <Wire key={i} colour={ink.input} points={[[g + a.values.length * u, a.top + h / 2], [x, a.top + h / 2], [x, b.top + h / 2], [g + b.values.length * u + 1, b.top + h / 2]]} />; })}
  </g>}</Canvas>;
}

/* ------------------------------------------------------------ data split and validation curves */

export function DataSplitFigure() {
  const bar = (name, value, colour) => ({ name, value, colour, text: value.toLocaleString('en-US') });
  return <Figure id="vit-data-split">
    <Panel title="Training file: 3,823 images from 30 writers"><Bars limit={2323} label="The training file splits into 1,200 fitting images, 300 validation images and 2,323 unused images" rows={[bar('fit weights', 1200, hue[0]), bar('pick update', 300, hue[1]), bar('unused', 2323, '#57524a')]} /></Panel>
    <Panel title="Test file: 13 other writers"><Bars limit={2323} label="The test file has 1,797 images, used once at the end" rows={[bar('final score', 1797, hue[2])]} /></Panel>
  </Figure>;
}

const runs = [['cnn', 'CNN', hue[0]], ['vit', 'ViT', hue[1]], ['distilled', 'DeiT-style', hue[2]]];
export function ValidationLab() {
  const [run, setRun] = useState('vit');
  const record = examples.study[run], chosen = record.trace.find(row => row.step === record.chosen_step), name = runs.find(r => r[0] === run)[1];
  return <FlowLab id="vision-validation" label="Validation cross-entropy of three training runs">
    <Canvas maxWidth={640} label="Validation cross-entropy on a logarithmic axis, measured every 50 updates for three models. A ring marks each run's lowest value"
      layout={(W, fs) => ({ l: 3 * fs, r: tw('DeiT-style', fs) + 1.2 * fs, b: 3 * fs, height: 20 * fs })}>
      {({ l, r, b, W, H, fs }) => {
        const x = s => l + (s / 600) * (W - l - r), y = v => 2 * fs + (Math.log(3 / v) / Math.log(3 / 0.07)) * (H - b - 2.4 * fs);
        const ends = runs.map(([k, n, c]) => ({ n, c, k, y: y(examples.study[k].trace.at(-1).cross_entropy) })).sort((p, q) => p.y - q.y);
        ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 1.35 * fs); });
        return <g><Label x={1} y={1.1 * fs}>nats</Label>
          {[0.1, 0.3, 1, 3].map(v => <g key={v}><line x1={l} x2={W - r} y1={y(v)} y2={y(v)} stroke="#2f2b26" /><Label x={l - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{v}</Label></g>)}
          {[0, 200, 400, 600].map(s => <Label key={s} x={x(s)} y={H - 1.6 * fs} anchor="middle" fill={ink.muted}>{s}</Label>)}
          <Label x={(l + W - r) / 2} y={H - 0.3 * fs} anchor="middle" fill={ink.muted}>updates</Label>
          {[...runs].sort((p, q) => (p[0] === run) - (q[0] === run)).map(([k, , c]) => {
            const t = examples.study[k], best = t.trace.find(row => row.step === t.chosen_step);
            return <g key={k} opacity={k === run ? 1 : 0.5}>
              <polyline fill="none" stroke={c} strokeWidth={k === run ? 3 : 1.6} points={t.trace.map(row => `${x(row.step)},${y(row.cross_entropy)}`).join(' ')} />
              {t.trace.map(row => <circle key={row.step} cx={x(row.step)} cy={y(row.cross_entropy)} r={k === run ? 4 : 2.5} fill={c} />)}
              <circle cx={x(best.step)} cy={y(best.cross_entropy)} r="8" fill="none" stroke="#fff" strokeWidth="2" /></g>;
          })}
          {ends.map(e => <Label key={e.k} x={W - r + 0.9 * fs} y={e.y + 0.35 * fs} fill={e.c}>{e.n}</Label>)}</g>;
      }}
    </Canvas>
    <FlowControls><FlowChoice label="Training run" value={run} onChange={setRun} options={runs.map(([k, n]) => [k, n])} /></FlowControls>
    <FlowReadout>{name}: the lowest validation cross-entropy is <strong>{round(chosen.cross_entropy, 4)}</strong> nats at update {chosen.step}, with {chosen.correct} of 300 correct.</FlowReadout>
    <Table caption={`${name}: all 13 validation measurements`} headings={['Update', 'Cross-entropy (nats)', 'Correct of 300']} limit={5} rows={record.trace.map(row => [row.step, round(row.cross_entropy, 5), row.correct])} />
  </FlowLab>;
}

/* ------------------------------------------------------------ edit a real digit */

const Chances = ({ trace, truth }) => <Bars limit={1} maxWidth={420} label={`Class probabilities; the highest is ${trace.predicted}`}
  rows={trace.probabilities.map((value, i) => ({ name: i === truth ? `true ${i}` : String(i), value, text: prob(value), mark: i === trace.predicted }))} />;

export function PixelLab() { return <WithModel height="40rem">{asset => <PixelLabBody asset={asset} />}</WithModel>; }
function PixelLabBody({ asset }) {
  const [which, setWhich] = useState(2), [image, setImage] = useState(images[2].image), [pixel, setPixel] = useState(19);
  const trace = useMemo(() => traceOf(asset, image), [asset, image]), truth = images[which].label;
  const r = Math.floor(pixel / 8), c = pixel % 8;
  const choose = i => { setWhich(i); setImage(images[i].image); };
  return <FlowLab id="vision-pixels" label="Change a pixel of a real digit and watch the class probabilities">
    <Split first={<Panel title="Image: counts from 0 to 16"><Picture label={`A handwritten ${truth} with pixel ${at(pixel, 8)} selected`} maxWidth={340} numbers image={image} onPick={setPixel}>{({ u }) => <Outline x={3 + (c * u) / 2} y={3 + (r * u) / 2} w={u / 2 - 2} colour={ink.param} />}</Picture></Panel>}
      second={<Panel title="Class probabilities"><Chances trace={trace} truth={truth} /></Panel>}>
    <FlowControls>
      <Select name="Image" value={which} options={imageNames} onChange={v => choose(Number(v))} />
      <Select name="Pixel (row, column)" value={pixel} options={Array.from({ length: 64 }, (_, i) => [i, at(i, 8)])} onChange={v => setPixel(Number(v))} />
      <FlowSlider name="Its count" value={Math.round(image[r][c] * 16)} min={0} max={16} step={1} format={v => round(v)} onChange={v => setImage(old => old.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v / 16 : x)) : row)))} />
      <button type="button" onClick={() => { choose(2); setPixel(19); }}>Reset</button>
    </FlowControls>
    <FlowReadout>The model says <strong>{trace.predicted}</strong>. The true class, {truth}, has probability {prob(trace.probabilities[truth], 4)}.</FlowReadout>
    </Split>
  </FlowLab>;
}

export function PatchSwapLab() { return <WithModel height="40rem">{asset => <PatchSwapBody asset={asset} />}</WithModel>; }
function PatchSwapBody({ asset }) {
  const [state, setState] = useState({ which: 0, a: 5, b: 6, together: false });
  const { which, a, b, together } = state, set = change => setState(old => ({ ...old, ...change }));
  const order = Array.from({ length: 16 }, (_, i) => (i === a ? b : i === b ? a : i));
  const base = useMemo(() => traceOf(asset, images[which].image), [asset, which]);
  const trace = traceOf(asset, images[which].image, { order, movePositions: together });
  const change = Math.max(...trace.logits.map((v, i) => Math.abs(v - base.logits[i])));
  const seen = images[which].image.map((row, r) => row.map((_, c) => {
    const slot = Math.floor(r / 2) * 4 + Math.floor(c / 2), from = together ? slot : order[slot];
    return images[which].image[Math.floor(from / 4) * 2 + (r % 2)][(from % 4) * 2 + (c % 2)];
  }));
  return <FlowLab id="vision-patch-swap" label="Swap two patches with or without their positions">
    <Split first={<Panel title={together ? 'Same image, other order' : 'What the model is told'}><Picture label="The image described by the patch contents and their positions" maxWidth={300} image={seen}>{({ u }) => [patchBox(a, u, hue[1], 'a'), patchBox(b, u, hue[0], 'b')]}</Picture></Panel>}
      second={<Panel title="Class probabilities"><Chances trace={trace} truth={images[which].label} /></Panel>}>
    <FlowControls>
      <FlowChoice label="Positions" value={together} onChange={v => set({ together: v })} options={[[false, 'stay in place'], [true, 'move with patch']]} />
      <Select name="Image" value={which} options={imageNames} onChange={v => set({ which: Number(v) })} />
    </FlowControls>
    <FlowReadout>Largest change in a class score: <strong>{change < 1e-6 ? 'under 0.000001' : round(change, 4)}</strong>.</FlowReadout>
    <FlowControls>
      <Select half name="Pink patch" value={a} options={cells4.map(([i]) => [i, String(i)])} onChange={v => set({ a: Number(v) })} />
      <Select half name="Blue patch" value={b} options={cells4.map(([i]) => [i, String(i)])} onChange={v => set({ b: Number(v) })} />
    </FlowControls>
    </Split>
  </FlowLab>;
}

/* ------------------------------------------------------------ one image through the trained model */

const Traced = ({ children }) => <WithModel>{asset => children(traceOf(asset, images[2].image), asset)}</WithModel>;
export function StemTraceFigure() {
  return <Figure id="vit-trace-stem"><Traced>{(t, asset) => <>
    <Panels count={2}>
      <Panel title="Patch 5 of the third test image"><Picture label="A handwritten 2 with patch 5 outlined" image={images[2].image} maxWidth={240}>{({ u }) => patchBox(5, u, ink.param)}</Picture></Panel>
      <Panel title="Its four pixels"><Ledger maxWidth={300} label="The four pixel values of patch 5 as counts and divided by 16" rows={[
        { title: 'counts', cells: t.raw[5].map(v => round(v * 16)), colour: ink.input }, { op: 'next', title: 'divided by 16', cells: t.raw[5].map(v => round(v, 2)), colour: ink.input }]} /></Panel>
    </Panels>
    <Strips label="The 32 projected values of patch 5, the 32 values of its learned position, and their sum" rows={[
      { title: 'projected patch: 32×4 map + 32 biases', values: t.projected[5], colour: ink.computed },
      { op: '+', title: 'learned position 5', values: asset.state.patch_position[0][5], colour: ink.param },
      { op: 'next', title: 'record of patch 5', values: t.assembly[6], colour: ink.text }]} /></>}</Traced></Figure>;
}
export function WorkspaceFigure() {
  return <Figure id="vit-trace-workspace"><Traced>{t => <Canvas maxWidth={620} label="All 17 records as rows of 32 coloured cells: CLS first, then patches 0 to 15" layout={(W, fs) => ({ left: 3.2 * fs, height: 17 * 1.5 * fs + 1.8 * fs })}>{({ left, W, fs }) => {
    const u = (W - left - 1) / 32;
    return <g><Label x={left} y={1.05 * fs}>32 coordinates per record</Label>
      {t.assembly.map((row, i) => <g key={i}><Label x={left - 0.6 * fs} y={2.8 * fs + i * 1.5 * fs} anchor="end" fill={i ? ink.computed : ink.param}>{i ? `p${i - 1}` : 'CLS'}</Label>
        {row.map((v, c) => <rect key={c} x={left + c * u} y={1.7 * fs + i * 1.5 * fs} width={u - 0.7} height={1.35 * fs} fill={signed(Math.sign(v) * Math.sqrt(Math.abs(v)), 1.3)} />)}</g>)}</g>;
  }}</Canvas>}</Traced></Figure>;
}

export function HeadLab() { return <WithModel height="60rem">{asset => <HeadLabBody asset={asset} />}</WithModel>; }
const rowNames = Array.from({ length: 17 }, (_, i) => [i, i ? `patch ${i - 1}` : 'CLS']);
function HeadLabBody({ asset }) {
  const trace = useMemo(() => traceOf(asset, images[2].image), [asset]);
  const [s, setS] = useState({ block: 0, head: 0, reader: 0, source: 12 }), set = change => setS(old => ({ ...old, ...change }));
  const read = inspectVisionHead(trace, s.block, s.head, s.reader), top = Math.max(...read.shares), name = i => rowNames[i][1];
  const short = row => row.map(v => round(v, 1));
  return <FlowLab id="vision-head" label="What one attention head reads">
    <div className="vt-reach"><Split first={<Panel title="Reader (white) and source (amber)"><Picture label={`Reader ${name(s.reader)}, source ${name(s.source)}`} image={images[2].image} maxWidth={300}>{({ u }) => [s.reader > 0 && patchBox(s.reader - 1, u, '#fff', 'r'), s.source > 0 && patchBox(s.source - 1, u, ink.param, 's')]}</Picture></Panel>}
      second={<Panel title="Weight of each record"><Canvas maxWidth={300} divisor={20} label="Attention weights: one cell for CLS and sixteen for the patches" layout={(W, fs) => ({ height: W + 2.6 * fs, cell: (W - 4) / 4 })}>{({ cell, fs, W }) => <g>
        <rect x={2} y={2} width={W - 4} height={2 * fs} fill={violet(0.85 * (read.shares[0] / top))} stroke={s.source === 0 ? ink.param : '#4b463f'} strokeWidth={s.source === 0 ? 3 : 1} className="vt-hit" onClick={() => set({ source: 0 })} />
        <Label plain x={W / 2} y={1.45 * fs} anchor="middle" fill={ink.text}>CLS {prob(read.shares[0])}</Label>
        <Grid x={2} y={2.5 * fs} cell={cell} rows={4} cols={4} fs={fs} fill={i => violet(0.85 * (read.shares[i + 1] / top))} textFill={i => onViolet(0.85 * (read.shares[i + 1] / top))} text={i => prob(read.shares[i + 1])} onPick={i => set({ source: i + 1 })} names={i => `patch ${i}`} />
        {s.source > 0 && <Outline x={3 + ((s.source - 1) % 4) * cell} y={2.5 * fs + 1 + Math.floor((s.source - 1) / 4) * cell} w={cell - 2} colour={ink.param} />}</g>}</Canvas></Panel>}>
    <FlowReadout>{name(s.reader)} gives {name(s.source)} a weight of <strong>{prob(read.shares[s.source], 4)}</strong>.</FlowReadout>
    </Split></div>
    <FlowControls>
      <Select inline name="Reader" value={s.reader} options={rowNames} onChange={v => set({ reader: Number(v) })} />
      <Select inline name="Source" value={s.source} options={rowNames} onChange={v => set({ source: Number(v) })} />
      <FlowChoice label="Block" value={s.block} options={[[0, 'first'], [1, 'second']]} onChange={v => set({ block: v })} />
      <FlowChoice label="Head" value={s.head} options={[0, 1, 2, 3].map(i => [i, String(i)])} onChange={v => set({ head: v })} />
    </FlowControls>
    <Ledger maxWidth={620} label="Eight query numbers times eight key numbers give the score; the weight then multiplies the eight value numbers" rows={[
      { title: `query of ${name(s.reader)}`, cells: short(read.query), colour: '#fff' },
      { op: '×', title: `key of ${name(s.source)}`, cells: short(read.keys[s.source]), colour: ink.param },
      { op: 'Σ', title: 'add the 8 products, divide by √8', cells: [round(read.scores[s.source], 3)], colour: ink.computed },
      { op: 'next', title: 'softmax over all 17 scores', cells: [prob(read.shares[s.source], 4)], colour: ink.computed },
      { op: '×', title: `value of ${name(s.source)}`, cells: short(read.values[s.source]), colour: ink.param },
      { op: 'Σ', title: 'add weight × value over all 17 records', cells: short(read.output), colour: ink.computed },
    ]} />
  </FlowLab>;
}

export function HeadTableFigure() {
  return <Figure id="vit-head-table"><Traced>{t => { const read = inspectVisionHead(t, 0, 0, 0); return <Table caption="First block, head 0: what CLS reads from every record" headings={['Source', 'Score', 'Weight', 'First three value numbers']} limit={5}
    rows={read.shares.map((w, i) => [rowNames[i][1], round(read.scores[i], 3), prob(w, 4), vec(read.values[i].slice(0, 3), 2)])} />; }}</Traced></Figure>;
}
export function BlockTraceFigure() {
  return <Figure id="vit-trace-block"><Traced>{t => { const b = t.blocks[0]; return <>
    <Panel title="Attention half of the first block, CLS record"><Strips skips={[{ from: 0, to: 4 }]} label="CLS record through the attention half of the first block; the incoming record is carried past and added back" rows={[
      { title: 'incoming record, saved', values: b.input[0], colour: ink.input },
      { op: 'next', title: 'normalized over its 32 numbers', values: b.firstNorm.output[0], colour: ink.computed },
      { op: 'next', title: 'outputs of heads 0–3, joined: 4 × 8', values: b.concatenated[0], colour: ink.computed, parts: [8, 16, 24] },
      { op: 'next', title: '32×32 output map + biases', values: b.attentionWrite[0], colour: ink.computed },
      { op: 'next', title: 'add the saved record', values: b.residual[0], colour: ink.text }]} /></Panel>
    <Panel title="Feed-forward half, same record"><Strips skips={[{ from: 0, to: 5 }]} label="CLS record through the feed-forward half; it widens to 64 numbers, narrows to 32, and the incoming record is added back" rows={[
      { title: 'incoming record, saved', values: b.residual[0], colour: ink.input },
      { op: 'next', title: 'normalized', values: b.secondNorm.output[0], colour: ink.computed },
      { op: 'next', title: '64×32 map + biases: twice as wide', values: b.hiddenPre[0], colour: ink.computed },
      { op: 'next', title: 'GELU', values: b.hidden[0], colour: ink.computed },
      { op: 'next', title: '32×64 map + biases', values: b.feedForwardWrite[0], colour: ink.computed },
      { op: 'next', title: 'add the saved record', values: b.output[0], colour: ink.text }]} /></Panel></>; }}</Traced></Figure>;
}
export function ReadoutTraceFigure() {
  return <Figure id="vit-trace-readout"><Traced>{t => <>
    <Strips label="The CLS record after the second block, then normalized" rows={[
      { title: 'CLS after the second block', values: t.blocks[1].output[0], colour: ink.text },
      { op: 'next', title: 'final normalization', values: t.features[0], colour: ink.computed }]} />
    <Panel title="10×32 map + 10 biases: class scores"><Bars signedBars limit={Math.max(...t.logits.map(Math.abs))} label="Ten class scores; the largest wins" rows={t.logits.map((value, i) => ({ name: i === 2 ? 'true 2' : String(i), value, text: round(value, 2), colour: value < 0 ? '#6396e2' : ink.param, mark: i === t.predicted }))} /></Panel>
    <Table caption="First three numbers of the CLS record at each stage" headings={['Stage', 'Width', 'First three numbers']} rows={[
      ['Assembled record', t.assembly[0]], ['Block 1, after attention', t.blocks[0].residual[0]], ['Block 1, hidden layer', t.blocks[0].hidden[0]], ['Block 1, output', t.blocks[0].output[0]],
      ['Block 2, after attention', t.blocks[1].residual[0]], ['Block 2, output', t.blocks[1].output[0]], ['Final normalization', t.features[0]]].map(([stage, row]) => [stage, row.length, vec(row.slice(0, 3), 3)])} /></>}</Traced></Figure>;
}

/* ------------------------------------------------------------ patch features */

export function PatchMapLab() { return <WithModel height="40rem">{asset => <PatchMapBody asset={asset} />}</WithModel>; }
function PatchMapBody({ asset }) {
  const [which, setWhich] = useState(2), [patch, setPatch] = useState(5);
  const trace = useMemo(() => traceOf(asset, images[which].image), [asset, which]), { training_min: lo, training_max: hi, training_mean: mean } = asset.pca;
  const feature = trace.features[patch + 1], part = (v, k) => (v - lo[k]) / (hi[k] - lo[k]);
  return <FlowLab id="vision-patch-map" label="Three principal components of the patch features">
    <Panels count={4} tight>
      <Panel title="Image"><Picture maxWidth={170} label={`A handwritten ${images[which].label}`} image={images[which].image}>{({ u }) => patchBox(patch, u, ink.param)}</Picture></Panel>
      {[0, 1, 2].map(k => <Panel key={k} title={`PC${k + 1}`}><Canvas maxWidth={170} divisor={17} label={`Principal component ${k + 1} of each patch, darker for lower values`} layout={W => ({ height: W, cell: (W - 4) / 4 })}>{({ cell, fs }) => <g>
        <Grid x={2} y={2} cell={cell} rows={4} cols={4} fs={fs} onPick={setPatch} names={i => `patch ${i}`} fill={i => violet(part(trace.patchPCA[i][k], k))} text={i => round(trace.patchPCA[i][k], 1)} textFill={i => onViolet(part(trace.patchPCA[i][k], k))} />
        <Outline x={3 + (patch % 4) * cell} y={3 + Math.floor(patch / 4) * cell} w={cell - 2} colour={ink.param} /></g>}</Canvas></Panel>)}
    </Panels>
    <FlowReadout>Patch {patch} has principal coordinates <strong>{vec(trace.patchPCA[patch], 3)}</strong>.</FlowReadout>
    <Strips label={`The 32 feature numbers of patch ${patch} and the same numbers minus the training mean`} rows={[
      { title: `final feature of patch ${patch}`, values: feature, colour: ink.computed },
      { op: 'next', title: 'minus the training mean; then 3 projections', values: feature.map((v, i) => v - mean[i]), colour: ink.computed }]} />
    <FlowControls>
      <Select inline name="Patch" value={patch} options={cells4} onChange={v => setPatch(Number(v))} />
      <Select inline name="Image" value={which} options={imageNames} onChange={v => setWhich(Number(v))} />
    </FlowControls>
  </FlowLab>;
}

export function MatchingLab() { return <WithModel height="40rem">{asset => <MatchingBody asset={asset} />}</WithModel>; }
function MatchingBody({ asset }) {
  const [s, setS] = useState({ from: 0, patch: 5, to: 1 }), set = change => setS(old => ({ ...old, ...change }));
  const all = useMemo(() => images.map(item => traceOf(asset, item.image)), [asset]);
  const cosines = featureCosines(all[s.from].features[s.patch + 1], all[s.to].features.slice(1));
  const top = cosines.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]).slice(0, 3);
  return <FlowLab id="vision-matching" label="Find the most similar patches in another image">
    <Panels count={3} tight>
      <Panel title="Query patch"><Picture label={`Query patch ${s.patch}`} image={images[s.from].image}>{({ u }) => patchBox(s.patch, u, ink.param)}</Picture></Panel>
      <Panel title="Best matches"><Picture label="The three most similar patches, numbered" image={images[s.to].image}>{({ u, fs }) => top.map(([, i], k) => <g key={i}>{patchBox(i, u)}
        <circle cx={2 + ((i % 4) + 0.5) * u} cy={2 + (Math.floor(i / 4) + 0.5) * u} r={0.85 * fs} fill="#0a0a0a" /><Label plain x={2 + ((i % 4) + 0.5) * u} y={2 + (Math.floor(i / 4) + 0.5) * u + 0.35 * fs} anchor="middle" fill="#fff">{k + 1}</Label></g>)}</Picture></Panel>
      <Panel title="Cosines"><Canvas maxWidth={260} divisor={17} label="Cosine similarity between the query patch and each of the sixteen candidate patches" layout={W => ({ height: W, cell: (W - 4) / 4 })}>{({ cell, fs }) => <Grid x={2} y={2} cell={cell} rows={4} cols={4} fs={fs} fill={i => signed(cosines[i], 1)} text={i => round(cosines[i], 2)} textFill={i => (cosines[i] > 0.62 ? '#0c0b0a' : '#f0ece2')} />}</Canvas></Panel>
    </Panels>
    <FlowControls>
      <Select name="Query patch" value={s.patch} options={cells4} onChange={v => set({ patch: Number(v) })} />
      <Select name="Query image" value={s.from} options={imageNames} onChange={v => set({ from: Number(v) })} />
      <Select name="Searched image" value={s.to} options={imageNames} onChange={v => set({ to: Number(v) })} />
    </FlowControls>
    <FlowReadout>Best match: patch {top[0][1]} with cosine <strong>{round(top[0][0], 4)}</strong>, then {top[1][1]} and {top[2][1]}.{s.from === s.to && ' The two images are the same, so the query patch finds itself.'}</FlowReadout>
  </FlowLab>;
}

export function DenseHeadFigure() {
  const features = [[1, 0], [0, 1], [1, 1], [0, 0]], scores = features.map(([a, b]) => 2 * a - b + 0.5), w = [0, 0.25, 0.75, 1];
  const fine = w.flatMap(y => w.map(x => (1 - y) * ((1 - x) * scores[0] + x * scores[1]) + y * ((1 - x) * scores[2] + x * scores[3])));
  const board = (label, n, fill, text) => <Canvas maxWidth={230} divisor={17} label={label} layout={W => ({ height: W, cell: (W - 4) / n })}>{({ cell, fs }) => <Grid x={2} y={2} cell={cell} rows={n} cols={n} fs={fs} fill={fill} text={text} />}</Canvas>;
  return <Figure id="vit-dense-head"><Panels count={3}>
    <Panel title="Four patch features" note="Two numbers each.">{board('Two by two grid of two-number features', 2, () => ink.fill, i => vec(features[i]))}</Panel>
    <Panel title="One score per patch" note="2 × first − second + 0.5, the same rule everywhere.">{board('Two by two grid of scores', 2, i => signed(scores[i], 4), i => round(scores[i], 2))}</Panel>
    <Panel title="Resized to 4×4" note="Sixteen scores, still from four features.">{board('Four by four grid of interpolated scores', 4, i => signed(fine[i], 4), i => round(fine[i], 2))}</Panel>
  </Panels></Figure>;
}
