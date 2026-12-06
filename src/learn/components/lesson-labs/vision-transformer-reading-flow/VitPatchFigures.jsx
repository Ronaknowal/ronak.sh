import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider, FlowChoice } from '../LessonFlow.jsx';
import { patchProjection, softmax, visionMACs } from '../../../data/vision-transformer-models.js';
import examples from '../../../data/vision-transformer-examples.json';
import { Bars, Box, Canvas, Figure, Grid, Label, Ledger, Outline, Panel, Panels, Plus, Select, Split, Wire, grey, hue, ink, onLight, round, tw, vec } from './VitShared.jsx';

const digit = examples.examples[2].image;
export const pixel = (image, i, side = 8) => image[Math.floor(i / side)][i % side];

/* ------------------------------------------------------------ the four models side by side */

function Digit({ x, y, size, from = [0, 0], cells = 8, flip = false }) {
  const c = size / cells;
  return <Grid x={x} y={y} cell={c} rows={cells} cols={cells} fs={10} stroke="none"
    fill={i => grey(digit[from[0] + Math.floor(i / cells)][from[1] + (flip ? cells - 1 - (i % cells) : i % cells)])} />;
}
const frame = (W, fs) => ({ s: Math.min(8.4 * fs, 0.42 * W), height: Math.min(8.4 * fs, 0.42 * W) + 4.6 * fs });
/** The row of tokens under a picture: special tokens in amber, then sixteen patches. */
function Tokens({ W, y, fs, special }) {
  const n = 16 + special.length * 2.2, u = Math.min(1.1 * fs, (W - 2) / n);
  return <g>{special.map((name, i) => <Box key={name} x={1 + i * 2.2 * u} y={y} w={2 * u} h={1.5 * fs} fs={fs} lines={[]} stroke={ink.param} />)}
    {special.map((name, i) => <Label key={`t${name}`} x={1 + i * 2.2 * u} y={y + 2.9 * fs} fill={ink.param}>{i ? name : name}</Label>).slice(0, 1)}
    {special.length > 1 && <Label x={1 + 2.2 * u + Math.max(0, tw('CLS ', fs) - 2.2 * u)} y={y + 2.9 * fs} fill={ink.param}>DIST</Label>}
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={1 + (special.length * 2.2 + i) * u} y={y + 0.2 * fs} width={u * 0.82} height={1.1 * fs} fill={ink.computed} />)}
    <Label x={W - 1} y={y + 2.9 * fs} anchor="end" fill={ink.computed}>16 patches</Label></g>;
}
function Lines({ x, y, s, n, colour = '#fff', width = 1.4 }) {
  return <g>{Array.from({ length: n + 1 }, (_, i) => <path key={i} d={`M${x + (i * s) / n},${y} v${s} M${x},${y + (i * s) / n} h${s}`} stroke={colour} strokeWidth={width} />)}</g>;
}
export function FourModelsFigure() {
  return <Figure id="vit-four-models">
    <Panels count={4}>
      <Panel title="ViT" note="One plain grid of patches. Every patch can read every other patch.">
        <Canvas label="ViT: a digit image cut into a four by four grid, then one CLS token and sixteen patch tokens in a row" layout={frame} maxWidth={230}>
          {({ W, fs, s }) => <g><Digit x={1} y={1} size={s - 2} /><Lines x={1} y={1} s={s - 2} n={4} /><Tokens W={W} y={s + 1 * fs} fs={fs} special={['CLS']} /></g>}
        </Canvas></Panel>
      <Panel title="DeiT" note="The same grid plus a DIST token that learns to copy a trained teacher.">
        <Canvas label="DeiT: the same patch grid with a second special token, DIST, which is trained towards a teacher's answer" layout={frame} maxWidth={230}>
          {({ W, fs, s }) => { const u = Math.min(1.1 * fs, (W - 2) / 20.4), bx = s + 1.2 * fs; return <g><Digit x={1} y={1} size={s - 2} /><Lines x={1} y={1} s={s - 2} n={4} />
            <Box x={bx} y={0.2 * fs} w={W - bx - 1} h={2.2 * fs} fs={fs} lines={['teacher']} />
            <Wire points={[[bx + 1.4 * fs, 2.4 * fs], [bx + 1.4 * fs, s + 0.45 * fs], [1 + 3.2 * u, s + 0.45 * fs], [1 + 3.2 * u, s + 1 * fs]]} head={5} />
            <Tokens W={W} y={s + 1 * fs} fs={fs} special={['CLS', 'DIST']} /></g>; }}
        </Canvas></Panel>
      <Panel title="Swin" note="Patches read inside windows; later layers merge them into a coarser grid.">
        <Canvas label="Swin: the patch grid divided into four coloured windows, followed by a coarser grid with a quarter of the cells" layout={frame} maxWidth={230}>
          {({ W, fs, s }) => { const h = (s - 2) / 2, x2 = W - h - 2; return <g><Digit x={1} y={1} size={s - 2} /><Lines x={1} y={1} s={s - 2} n={4} width={0.8} />
            {hue.map((c, i) => <Outline key={c} x={3 + (i % 2) * h} y={3 + Math.floor(i / 2) * h} w={h - 4} colour={c} />)}
            <Wire points={[[s + 4, s / 2], [x2 - 4, s / 2]]} />
            <Grid x={x2} y={s / 2 - h / 2} cell={h / 2} rows={2} cols={2} fs={fs} fill={i => hue[i]} />
            <Label x={1} y={s + 1.5 * fs}>4 windows</Label><Label x={W - 1} y={s + 1.5 * fs} anchor="end">merged grid</Label></g>; }}
        </Canvas></Panel>
      <Panel title="DINOv2" note="No class labels. Two crops of one image should get matching descriptions.">
        <Canvas label="DINOv2: a whole image and a smaller crop from it, joined by a double arrow because their descriptions should match" layout={frame} maxWidth={230}>
          {({ W, fs, s }) => { const h = (s - 2) / 2, x2 = W - h * 1.3 - 2; return <g><Digit x={1} y={1} size={s - 2} /><Outline x={1 + h / 2} y={1} w={h} colour={hue[1]} dash="5 3" />
            <Digit x={x2} y={s / 2 - h * 0.65} size={h * 1.3} cells={4} from={[0, 2]} /><Outline x={x2} y={s / 2 - h * 0.65} w={h * 1.3} colour={hue[1]} dash="5 3" />
            <Wire points={[[s + 10, s / 2], [x2 - 5, s / 2]]} /><Wire points={[[x2 - 12, s / 2], [s + 3, s / 2]]} />
            <Label x={1} y={s + 1.5 * fs}>image</Label><Label x={W - 1} y={s + 1.5 * fs} anchor="end">crop</Label></g>; }}
        </Canvas></Panel>
    </Panels>
  </Figure>;
}

/* ------------------------------------------------------------ image to patch vectors */

const patches = [[0, 1, 4, 5], [2, 3, 6, 7], [8, 9, 12, 13], [10, 11, 14, 15]];
const patchOf = i => (Math.floor(i / 4) >= 2 ? 2 : 0) + (i % 4 >= 2 ? 1 : 0);
export function ImagePatchFigure() {
  const layout = (W, fs) => { const c = Math.min(2.6 * fs, (W - 2.4 * fs) / 8.1); return { c, gx: 1.3 * fs, gy: 3 * fs, vx: W - 4 * c - 1, height: Math.max(3.2 * fs + 4 * c, 4 * (c + 1.5 * fs) + 0.4 * fs) }; };
  return <Figure id="vit-image-patches"><Canvas label="A four by four image split into four two by two patches. Each patch's four pixel values are written as one vector, in the same colour" layout={layout} maxWidth={520}>
    {({ c, gx, gy, vx, fs }) => <g>
      <Label x={gx} y={1.1 * fs} fill={ink.input}>4×4 image</Label>
      {[0, 1, 2, 3].map(i => <g key={i}><Label x={gx + (i + 0.5) * c} y={gy - 0.45 * fs} anchor="middle" fill={ink.muted}>{i}</Label><Label x={gx - 0.45 * fs} y={gy + (i + 0.5) * c + 0.35 * fs} anchor="end" fill={ink.muted}>{i}</Label></g>)}
      <Grid x={gx} y={gy} cell={c} rows={4} cols={4} fs={fs} fill={i => grey(0.1 + i / 18)} text={i => i} textFill={i => onLight(0.1 + i / 18)} />
      {hue.map((h, i) => <Outline key={h} x={gx + (i % 2) * 2 * c + 1.5} y={gy + Math.floor(i / 2) * 2 * c + 1.5} w={2 * c - 3} colour={h} />)}
      {patches.map((values, p) => { const y = p * (c + 1.5 * fs); return <g key={p}>
        <Label x={vx} y={y + 1.1 * fs} fill={hue[p]}>patch {p}</Label>
        <Grid x={vx} y={y + 1.45 * fs} cell={c} rows={1} cols={4} fs={fs} stroke={hue[p]} fill={i => grey(0.1 + values[i] / 18)} text={i => values[i]} textFill={i => onLight(0.1 + values[i] / 18)} /></g>; })}
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ the shared projection */

function FeatureRule({ feature, pixels, weights, bias, mark = -1, markWeight = -1, biasMark = false }) {
  const products = pixels.map((value, i) => value * weights[i]);
  const total = products.reduce((a, b) => a + b, 0) + bias;
  return <Ledger maxWidth={340} label={`Feature ${feature}: each pixel times its weight, summed, plus the bias, gives ${round(total)}`} rows={[
    { title: 'pixels', cells: pixels.map(v => round(v, 2)), colour: ink.input, mark },
    { op: '×', title: `weights of feature ${feature}`, cells: weights.map(v => round(v, 2)), colour: ink.param, mark: markWeight },
    { op: '=', title: 'products', cells: products.map(v => round(v, 2)), colour: ink.computed },
    { op: 'Σ', title: 'sum of products', cells: [round(total - bias, 2)], colour: ink.computed },
    { op: '+', title: 'bias', cells: [round(bias, 2)], colour: ink.param, mark: biasMark ? 0 : -1 },
    { op: '=', title: `feature ${feature}`, cells: [round(total, 2)], colour: ink.computed },
  ]} />;
}
const firstMap = { weights: [[1, 0, 0, 1], [0, 1, -1, 0]], biases: [0.5, 1] };
export function PatchProjectionFigure() {
  return <Figure id="vit-patch-projection"><Panels count={2}>{[0, 1].map(f => <FeatureRule key={f} feature={f} pixels={patches[0]} weights={firstMap.weights[f]} bias={firstMap.biases[f]} />)}</Panels></Figure>;
}
const patchStart = () => ({ pixels: [2, 1, 4, 0], weights: firstMap.weights.map(row => [...row]), biases: [...firstMap.biases] });
const patchNumbers = [...[0, 1, 2, 3].map(i => [`p${i}`, `pixel ${i}`]), ...[0, 1].flatMap(f => [0, 1, 2, 3].map(i => [`w${f}${i}`, `weight ${f},${i}`])), ['b0', 'bias 0'], ['b1', 'bias 1']];
export function PatchLab() {
  const [state, setState] = useState(patchStart);
  const [edit, setEdit] = useState('p2');
  const kind = edit[0], a = Number(edit[1]), b = Number(edit[2]);
  const value = kind === 'p' ? state.pixels[a] : kind === 'w' ? state.weights[a][b] : state.biases[a];
  const change = next => setState(old => {
    const copy = { pixels: [...old.pixels], weights: old.weights.map(row => [...row]), biases: [...old.biases] };
    if (kind === 'p') copy.pixels[a] = next; else if (kind === 'w') copy.weights[a][b] = next; else copy.biases[a] = next;
    return copy;
  });
  const output = patchProjection(state.pixels, state.weights, state.biases).output;
  const range = { p: [0, 16, 1], w: [-4, 4, 0.5], b: [-8, 8, 0.5] }[kind];
  const rule = f => <FeatureRule feature={f} pixels={state.pixels} weights={state.weights[f]} bias={state.biases[f]}
    mark={kind === 'p' ? a : -1} markWeight={kind === 'w' && a === f ? b : -1} biasMark={kind === 'b' && a === f} />;
  return <FlowLab id="vision-patch" label="Change one pixel, weight or bias of a patch projection">
    <Split first={rule(0)} second={rule(1)}>
    <FlowControls>
      <Select name="Number to change" value={edit} options={patchNumbers} onChange={setEdit} />
      <FlowSlider name="Its value" value={value} min={range[0]} max={range[1]} step={range[2]} format={v => round(v, 1)} onChange={change} />
      <button type="button" onClick={() => setState(patchStart())}>Reset</button>
    </FlowControls>
    <FlowReadout>The patch becomes <strong>{vec(output, 2)}</strong>. It started at {vec([2.5, -2], 2)}, so the two features have changed by {vec([output[0] - 2.5, output[1] + 2], 2)}.</FlowReadout>
    </Split>
  </FlowLab>;
}

/* ------------------------------------------------------------ content plus position */

export function RecordAssemblyFigure() {
  const content = [[0, 0], [5.5, -2], [9.5, -2], [21.5, -2], [25.5, -2]], position = [[0.1, 0.1], [0, 0], [0.2, 0], [0, 0.2], [0.2, 0.2]];
  const layout = (W, fs) => { const sign = 1.5 * fs, c = Math.min(4.6 * fs, (W - 2 * sign - 2) / 6); return { c, sign, step: 3.5 * fs, height: 1.6 * fs + 5 * 3.5 * fs }; };
  return <Figure id="vit-record-assembly"><Canvas label="Five rows. Each row adds a content vector and a position vector to give one record of the sequence" layout={layout} maxWidth={560}>
    {({ c, sign, step, fs }) => { const X = [1, 1 + 2 * c + sign, 1 + 4 * c + 2 * sign]; return <g>
      {['content', 'position', 'record'].map((name, i) => <Label key={name} x={X[i]} y={1.1 * fs} fill={[ink.computed, ink.param, ink.text][i]}>{name}</Label>)}
      {content.map((row, r) => { const y = 1.6 * fs + r * step, colour = r ? hue[r - 1] : ink.param; return <g key={r}>
        <Label x={X[0]} y={y + 1.15 * fs} fill={colour}>{r ? `patch ${r - 1}` : 'CLS'}</Label>
        {[row, position[r], row.map((v, i) => v + position[r][i])].map((pair, k) => pair.map((v, i) => <Box key={`${k}${i}`} x={X[k] + i * c} y={y + 1.45 * fs} w={c} h={1.7 * fs} fs={fs} lines={[round(v, 2)]} stroke={k === 1 ? ink.param : colour} />))}
        <Label x={X[1] - sign / 2} y={y + 2.65 * fs} anchor="middle" fill={ink.text}>+</Label><Label x={X[2] - sign / 2} y={y + 2.65 * fs} anchor="middle" fill={ink.text}>=</Label></g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ one attention read */

export function AttentionReadFigure() {
  const keys = [[1, 0], [0, 1], [-1, 0]], values = [[2, 0], [0, 2], [1, 1]];
  const scores = [1, 0, -1].map(v => v / Math.SQRT2), amounts = scores.map(v => Math.exp(v - scores[0])), weights = softmax(scores);
  const parts = values.map((row, i) => row.map(v => v * weights[i]));
  const hues = hue.slice(0, 3);
  return <Figure id="vit-attention-read"><Ledger maxWidth={520} label="One attention read. Three source columns run from key to score, weight and weighted value, and the weighted values add up to the output" rows={[
    { title: 'query of the reading patch', cells: ['[1, 0]'], colour: ink.text },
    { title: 'keys of three sources', cells: keys.map(k => vec(k)), hues },
    { op: '·', title: 'query · key', cells: ['1', '0', '−1'], hues },
    { op: '÷', title: 'divide by √2: scores', cells: scores.map(v => round(v, 3)), hues },
    { op: 'next', title: 'exp(score − largest)', cells: amounts.map(v => round(v, 3)), hues },
    { op: '÷', title: `divide by their sum, ${round(amounts.reduce((a, b) => a + b), 3)}: weights`, cells: weights.map(v => round(v, 3)), hues, bars: weights },
    { op: '×', title: 'values of the sources', cells: values.map(v => vec(v)), hues },
    { op: '=', title: 'weight × value', cells: parts.map(v => `[${v.map(x => round(x, 2)).join(',')}]`), hues },
    { op: 'Σ', title: 'output: add the three columns', cells: [vec([0, 1].map(i => parts.reduce((t, v) => t + v[i], 0)), 3)], colour: ink.computed },
  ]} /></Figure>;
}

/* ------------------------------------------------------------ the whole encoder */

export function EncoderFigure() {
  const layout = (W, fs) => {
    const rail = 2 * fs, w = Math.min(21 * fs, W - 2 * rail - 4 * fs), x = (W - w) / 2, u = Math.min(0.42 * fs, w / 34);
    let y = 1.5 * fs; const at = {};
    const put = (k, h, gap = 1.7 * fs) => { at[k] = { y, h }; y += h + gap; };
    put('image', 6.4 * fs); put('sheet', 17 * u + 1.6 * fs, 2.8 * fs);
    put('n1', 2 * fs); put('attn', 3.3 * fs); put('p1', 1.8 * fs, 2.6 * fs); put('n2', 2 * fs); put('ffn', 3.3 * fs); put('p2', 1.8 * fs, 2.8 * fs);
    put('norm', 2 * fs); put('head', 3.3 * fs); put('out', 3.4 * fs, 0.3 * fs);
    return { x, w, u, at, rail, cx: W / 2, height: y };
  };
  return <Figure id="vit-encoder"><Canvas label="The digit classifier from top to bottom: image, a 17 by 32 sheet of records, two Transformer blocks with two bypass wires each, a final normalization, the CLS row, and ten class scores" layout={layout} maxWidth={560}>
    {({ x, w, u, at, cx, rail, W, fs }) => {
      const mid = k => at[k].y + at[k].h / 2, end = k => at[k].y + at[k].h, r = 0.9 * fs, rx = x + w + rail, s = 6 * fs;
      const down = (a, b, dy = 0) => <Wire key={a + b} points={[[cx, end(a) + dy], [cx, at[b].y - 1]]} />;
      const t1 = at.n1.y - 1.2 * fs, t2 = at.n2.y - 1.1 * fs;
      return <g>
        <Digit x={cx - s / 2} y={at.image.y - fs} size={s} /><Lines x={cx - s / 2} y={at.image.y - fs} s={s} n={4} />
        <Label x={cx + s / 2 + 0.6 * fs} y={at.image.y + 1.2 * fs}>8×8</Label><Label x={cx + s / 2 + 0.6 * fs} y={at.image.y + 2.6 * fs}>image</Label>
        <Wire points={[[cx, at.image.y - fs + s + 2], [cx, at.sheet.y + 1.5 * fs]]} />
        <Label x={x - 1 * fs} y={at.sheet.y + 1.1 * fs} fill={ink.param}>CLS row</Label><Label x={x + w + fs} y={at.sheet.y + 1.1 * fs} anchor="end">32 wide</Label>
        {Array.from({ length: 17 }, (_, i) => <rect key={i} x={cx - 16 * u} y={at.sheet.y + 1.6 * fs + i * u} width={32 * u} height={u * 0.8} fill={i ? ink.computed : ink.param} />)}
        <Label x={cx + 16 * u + 0.6 * fs} y={at.sheet.y + 1.6 * fs + 8.5 * u + 0.35 * fs}>17</Label>
        <rect x={Math.max(1, x - 1.6 * fs)} y={at.n1.y - 2 * fs} width={Math.min(W - 2, w + 1.6 * fs + rail + 1.2 * fs)} height={end('p2') - at.n1.y + 3 * fs} fill="none" stroke={ink.axis} strokeDasharray="4 4" />
        <Wire points={[[cx, end('sheet') + 2], [cx, at.n1.y - 1]]} />
        <Label x={Math.max(1, x - 1.6 * fs) + 0.5 * fs} y={at.n1.y - 0.75 * fs} fill={ink.muted}>two blocks</Label>
        <Box x={x} y={at.n1.y} w={w} h={at.n1.h} fs={fs} lines={['normalize each row']} />{down('n1', 'attn')}
        <Box x={x} y={at.attn.y} w={w} h={at.attn.h} fs={fs} lines={['4 attention heads:', 'rows read each other']} />{down('attn', 'p1')}
        <Plus x={cx} y={mid('p1')} r={r} />
        <Wire colour={ink.input} points={[[cx, t1], [rx, t1], [rx, mid('p1')], [cx + r + 1, mid('p1')]]} />
        {down('p1', 'n2')}
        <Box x={x} y={at.n2.y} w={w} h={at.n2.h} fs={fs} lines={['normalize each row']} />{down('n2', 'ffn')}
        <Box x={x} y={at.ffn.y} w={w} h={at.ffn.h} fs={fs} lines={['feed-forward per row:', '32 → 64 → 32']} />{down('ffn', 'p2')}
        <Plus x={cx} y={mid('p2')} r={r} />
        <Wire colour={ink.input} points={[[cx, t2], [rx, t2], [rx, mid('p2')], [cx + r + 1, mid('p2')]]} />
        {down('p2', 'norm')}
        <Box x={x} y={at.norm.y} w={w} h={at.norm.h} fs={fs} lines={['normalize each row']} />{down('norm', 'head')}
        <Box x={x} y={at.head.y} w={w} h={at.head.h} fs={fs} lines={['CLS row only:', '10×32 map + 10 biases']} stroke={ink.param} />{down('head', 'out')}
        {Array.from({ length: 10 }, (_, i) => <Box key={i} x={cx + (i - 5) * Math.min(w / 10, 2 * fs)} y={at.out.y} w={Math.min(w / 10, 2 * fs)} h={1.7 * fs} fs={fs} lines={[String(i)]} stroke={ink.computed} />)}
        <Label x={cx} y={at.out.y + 3 * fs} anchor="middle">ten class scores</Label>
      </g>;
    }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ resizing the position table */

export function PositionResizeFigure() {
  const layout = (W, fs) => { const c = Math.min(3 * fs, (W - 4.4 * fs) / 7); return { c, gap: W - 7 * c - 2, height: 8.6 * fs + 3 * c }; };
  return <Figure id="vit-position-resize"><Canvas label="Two prefix position vectors are copied unchanged. The two by three grid of patch positions is interpolated to a three by four grid" layout={layout} maxWidth={520}>
    {({ c, gap, fs }) => { const x2 = 1 + 3 * c + gap, y = 7 * fs; return <g>
      <Label x={1} y={1.1 * fs} fill={ink.param}>2 prefix vectors</Label>
      {[1, x2].map(x => <Grid key={x} x={x} y={1.6 * fs} cell={Math.min(c, 2.4 * fs)} rows={1} cols={2} fs={fs} stroke={ink.param} text={i => `a${'₀₁'[i]}`} />)}
      <Wire points={[[2 * Math.min(c, 2.4 * fs) + 6, 2.8 * fs], [x2 - 4, 2.8 * fs]]} /><Label x={x2 + 2 * Math.min(c, 2.4 * fs) + 0.5 * fs} y={3.1 * fs}>copied</Label>
      <Label x={1} y={y - 0.5 * fs} fill={hue[0]}>2×3 grid</Label><Label x={x2} y={y - 0.5 * fs} fill={hue[0]}>3×4 grid</Label>
      <Grid x={1} y={y} cell={c} rows={2} cols={3} fs={fs} stroke={hue[0]} fill={i => `rgba(111,177,255,${0.12 + 0.12 * i})`} text={i => `p${'₀₁₂₃₄₅'[i]}`} />
      <Grid x={x2} y={y} cell={c} rows={3} cols={4} fs={fs} stroke={hue[0]} fill={i => `rgba(111,177,255,${(0.12 + 0.36 * Math.max(0, Math.min(1, ((Math.floor(i / 4) + 0.5) * 2) / 3 - 0.5)) + 0.12 * Math.max(0, Math.min(2, (((i % 4) + 0.5) * 3) / 4 - 0.5))).toFixed(3)})`} />
      <Wire points={[[3 * c + 6, y + c], [x2 - 4, y + c]]} />
      <Label x={x2} y={y + 3 * c + 1.3 * fs}>interpolated</Label>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ cost against resolution */

export function ResolutionLab() {
  const [side, setSide] = useState(224);
  const m = visionMACs(side, side), billion = v => `${round(v / 1e9, v < 1e9 ? 4 : 2)}`;
  const parts = [['patch map', m.patches * 768 * 768], ['Q, K, V, output', 12 * m.projection], ['pair products', 12 * m.pairs], ['feed-forward', 12 * m.ffn], ['class map', 768000]];
  return <FlowLab id="vision-resolution" label="Multiply-accumulates of a ViT-B/16 at four image sizes">
    <Bars label={`Billions of multiply-accumulates at ${side} pixels, by part of the model`} limit={Math.max(...parts.map(p => p[1]))}
      rows={parts.map(([name, value]) => ({ name, value, text: billion(value), colour: name === 'pair products' ? hue[1] : ink.computed }))} />
    <FlowControls><FlowChoice label="Image side in pixels" value={side} onChange={setSide} options={[224, 384, 512, 1024].map(v => [v, String(v)])} /></FlowControls>
    <FlowReadout>{side}×{side} pixels give {m.patches.toLocaleString('en-US')} patches. The bars are in billions of multiply–accumulates and add up to <strong>{round(m.total / 1e9, 2)}</strong>; pair products are {round(100 * m.pairFraction, 1)}% of the work in each block.</FlowReadout>
  </FlowLab>;
}
