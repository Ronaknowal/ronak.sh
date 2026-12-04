import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Cell, Choice, Key, Label, Markers, Slider, ink, round, textWidth } from './vision-reading-flow/VisionShared.jsx';
import { initialPixels, imageKernels, validPixelFilter, cropFlipRectangle, editedPixelIndex, flippedKernel, convolutionValue } from '../../data/vision-library-model.js';

const signFill = v => (v > 1e-9 ? ink.positiveFill : v < -1e-9 ? ink.negativeFill : 'none');
const inputFill = v => { const g = Math.round(20 + (v / 15) * 72); return `rgb(${g},${g},${g})`; };
const weightText = (kernel, w) => (kernel === 'mean' ? '1/9' : round(w));

/* ============================================================ §2 · one correlation window */

function filterLayout(width, fs) {
  const gi = textWidth('3', fs) + 0.6 * fs;
  const ci = textWidth('15', fs) + 1.1 * fs;
  const ck = textWidth('1/9', fs) + 0.9 * fs;
  const cp = textWidth('1.67', fs) + 0.9 * fs;
  const co = textWidth('11.11', fs) + 0.9 * fs;
  const hc = 1.9 * fs;
  const ow = 2.2 * fs;
  const sw = 3.2 * fs;
  const y = {};
  let at = 1.1 * fs;
  y.title1 = at; at += 1.4 * fs;
  y.colIndex = at; at += 0.6 * fs;
  y.row1 = at; at += 4 * hc + 1.6 * fs;
  y.title2 = at; at += 0.6 * fs;
  y.row2 = at; at += 3 * hc + 1.6 * fs;
  y.title3 = at; at += 0.6 * fs;
  y.row3 = at; at += 3 * hc + 0.6 * fs;
  return { gi, ci, ck, cp, co, hc, ow, sw, y, height: at };
}

function FilterDrawing({ pixels, kernel, output }) {
  const results = validPixelFilter(pixels, kernel);
  const current = results[output];
  const weights = imageKernels[kernel];
  const flipped = flippedKernel(kernel);
  const convolved = convolutionValue(pixels, kernel, output);
  return <Canvas label={`Input 4 by 4 grid with the 3 by 3 window of output row ${current.y}, column ${current.x} outlined; the ${kernel === 'mean' ? 'mean' : 'horizontal difference'} kernel; the nine products; their sum ${round(current.value, 2)} in the 2 by 2 output; and the flipped kernel, which gives ${round(convolved, 2)} as a convolution.`}
    layout={filterLayout}>{({ fs, L }) => {
      const { gi, ci, ck, cp, co, hc, ow, sw, y } = L;
      const kx = gi + 4 * ci + ow;
      const ox = gi + 3 * cp + sw;
      const oy = y.row2 + 1.5 * hc - hc;
      const sumY = y.row2 + 1.5 * hc;
      return <>
        <Markers id="vl-filter" />
        <Label x={0} y={y.title1} fill={ink.data}>input 4 × 4</Label>
        <Label x={kx} y={y.title1} fill={ink.param}>kernel 3 × 3</Label>
        {[0, 1, 2, 3].map(k => <Label key={k} x={gi + (k + 0.5) * ci} y={y.colIndex} anchor="middle" fill={ink.muted}>{k}</Label>)}
        {[0, 1, 2, 3].map(r => <Label key={r} x={gi - 0.45 * fs} y={y.row1 + (r + 0.5) * hc + 0.36 * fs} anchor="end" fill={ink.muted}>{r}</Label>)}
        {pixels.map((value, i) => <Cell key={i} x={gi + (i % 4) * ci} y={y.row1 + Math.floor(i / 4) * hc} w={ci} h={hc} fs={fs}
          value={value} stroke={ink.data} fill={inputFill(value)} />)}
        <rect x={gi + (editedPixelIndex % 4) * ci + 4} y={y.row1 + Math.floor(editedPixelIndex / 4) * hc + 4} width={ci - 8} height={hc - 8}
          fill="none" stroke={ink.data} strokeWidth="2" strokeDasharray="4 3" />
        <rect x={gi + current.x * ci - 1.5} y={y.row1 + current.y * hc - 1.5} width={3 * ci + 3} height={3 * hc + 3} fill="none" stroke={ink.trace} strokeWidth="3" />
        <Label x={gi + 4 * ci + ow / 2} y={y.row1 + 1.5 * hc + 0.36 * fs} anchor="middle" fill={ink.text}>⊙</Label>
        {weights.map((w, i) => <Cell key={i} x={kx + (i % 3) * ck} y={y.row1 + Math.floor(i / 3) * hc} w={ck} h={hc} fs={fs}
          value={weightText(kernel, w)} stroke={ink.param} fill={ink.paramFill} color={ink.param} />)}

        <Label x={0} y={y.title2} fill={ink.computed}>products</Label>
        {current.products.map((p, i) => <Cell key={i} x={gi + (i % 3) * cp} y={y.row2 + Math.floor(i / 3) * hc} w={cp} h={hc} fs={fs}
          value={round(p, 2)} stroke={ink.computed} fill={ink.computedFill} />)}
        <line x1={gi + 3 * cp + 0.3 * fs} y1={sumY} x2={ox - 0.3 * fs} y2={sumY} stroke={ink.axis} strokeWidth="2" markerEnd="url(#vl-filter-arrow)" />
        <Label x={gi + 3 * cp + sw / 2} y={sumY - 0.55 * fs} anchor="middle" fill={ink.text}>Σ</Label>
        {results.map((result, i) => <Cell key={i} x={ox + result.x * co} y={oy + result.y * hc} w={co} h={hc} fs={fs}
          value={round(result.value, 2)} stroke={ink.computed} fill={signFill(result.value)} />)}
        <rect x={ox + current.x * co - 1.5} y={oy + current.y * hc - 1.5} width={co + 3} height={hc + 3} fill="none" stroke={ink.trace} strokeWidth="3" />
        <Label x={ox} y={y.title2} fill={ink.computed}>output</Label>

        <Label x={0} y={y.title3} fill={ink.param}>convolution flips the kernel</Label>
        {flipped.map((w, i) => <Cell key={i} x={gi + (i % 3) * ck} y={y.row3 + Math.floor(i / 3) * hc} w={ck} h={hc} fs={fs}
          value={weightText(kernel, w)} stroke={ink.param} fill={ink.paramFill} color={ink.param} dash="5 3" />)}
        <Label x={gi + 3 * ck + 0.8 * fs} y={y.row3 + 1.5 * hc + 0.36 * fs} fill={ink.text}>{`Σ = ${round(convolved, 2)}`}</Label>
      </>;
    }}</Canvas>;
}

export function PixelFilterLab() {
  const [kernel, setKernel] = useState('mean');
  const [output, setOutput] = useState(0);
  const [edited, setEdited] = useState(initialPixels[editedPixelIndex]);
  const pixels = initialPixels.map((v, i) => (i === editedPixelIndex ? edited : v));
  const results = validPixelFilter(pixels, kernel);
  const current = results[output];
  const weightHere = imageKernels[kernel][(1 - current.y) * 3 + (1 - current.x)];
  const convolved = convolutionValue(pixels, kernel, output);
  const reset = () => { setKernel('mean'); setOutput(0); setEdited(initialPixels[editedPixelIndex]); };
  return <Investigation id="pixel-filter" kicker="Investigation" title="Which nine pixels and weights make one filtered value?">
    <Key items={[
      { name: 'input pixel values', colour: ink.data, fill: ink.dataFill, mark: 'box' },
      { name: 'kernel weights', colour: ink.param, fill: ink.paramFill, mark: 'box' },
      { name: 'the window of the chosen output', colour: ink.trace, mark: 'box' },
      { name: 'the pixel the slider edits', colour: ink.data, dash: '4 3', mark: 'box' },
    ]} />
    <FilterDrawing pixels={pixels} kernel={kernel} output={output} />
    <div className="vl-controls">
      <Slider label="Pixel at row 1, column 1:" value={edited} onChange={setEdited} min={0} max={15} format={v => round(v)} />
      <Choice label="Kernel" value={kernel} onChange={setKernel} options={[['mean', 'Mean'], ['difference', 'Difference']]} />
      <Choice label="Output cell (row, column)" value={String(output)} onChange={value => setOutput(Number(value))}
        options={[['0', '(0, 0)'], ['1', '(0, 1)'], ['2', '(1, 0)'], ['3', '(1, 1)']]} />
      <button type="button" className="vl-reset" onClick={reset}>Reset</button>
    </div>
    <p className="vl-readout" aria-live="polite">
      Output ({current.y}, {current.x}) is the sum of the nine products: <strong>{round(current.value, 2)}</strong>.{' '}
      {kernel === 'mean'
        ? <>Every weight is 1/9, so the edited pixel adds {round(edited)}/9 to each of the four outputs; changing it by 9 moves every output by 1.</>
        : <>The left column of the window is subtracted, the right column added and the middle column ignored. The edited pixel has weight {round(weightHere)} in this window. Flipping the kernel reverses those roles: convolution gives {round(convolved, 2)} here.</>}
    </p>
  </Investigation>;
}

/* ============================================================ §3 · crop and flip the pixels and the box */

const SOURCE_BOX = [1, 1, 4, 3];
const isObjectColumn = x => x >= 1 && x < 4;

function geometryLayout(width, fs) {
  const gi = textWidth('4', fs) + 0.9 * fs;
  const gap = 1.6 * fs;
  const sideC = Math.min(2.6 * fs, (width - 2 * gi - gap - 0.6 * fs) / 12);
  const side = sideC >= 1.8 * fs;
  const c = side ? sideC : Math.min(3 * fs, (width - gi - 0.6 * fs) / 6);
  const panelH = 3.3 * fs + 4 * c + 1.9 * fs;
  return { gi, gap, c, side, panelH, height: side ? panelH + 0.4 * fs : 2 * panelH + 1.2 * fs };
}

function Panel({ x, y, c, gi, fs, columns, left, flip, crop, box, title }) {
  const X = e => x + gi + e * c;
  const top = y + 3.3 * fs;
  const cells = [];
  for (let r = 0; r < 4; r += 1) for (let k = 0; k < columns; k += 1) {
    const source = left + (flip ? columns - 1 - k : k);
    const object = r >= 1 && r < 3 && isObjectColumn(source);
    cells.push(<rect key={`${r}-${k}`} x={X(k)} y={top + r * c} width={c} height={c} fill={object ? ink.object : ink.background} stroke={ink.grid} strokeWidth=".7" />);
  }
  return <g>
    <Label x={x} y={y + 1.1 * fs} weight={600}>{title}</Label>
    {Array.from({ length: columns + 1 }, (_, e) => <g key={e}>
      <line x1={X(e)} x2={X(e)} y1={top - 0.4 * fs} y2={top} stroke={ink.axis} strokeWidth="1.2" />
      <Label x={X(e)} y={top - 0.65 * fs} anchor="middle" fill={ink.muted}>{e}</Label>
    </g>)}
    {Array.from({ length: 5 }, (_, e) => <g key={e}>
      <line x1={x + gi - 0.35 * fs} x2={x + gi} y1={top + e * c} y2={top + e * c} stroke={ink.axis} strokeWidth="1.2" />
      <Label x={x + gi - 0.55 * fs} y={top + e * c + 0.36 * fs} anchor="end" fill={ink.muted}>{e}</Label>
    </g>)}
    {cells}
    {crop && <rect x={X(crop[0]) + 2} y={top + 2} width={crop[1] * c - 4} height={4 * c - 4} fill="none" stroke={ink.trace} strokeWidth="2.5" strokeDasharray="6 4" />}
    {box && <rect x={X(box[0])} y={top + box[1] * c} width={(box[2] - box[0]) * c} height={(box[3] - box[1]) * c} fill="none" stroke={ink.data} strokeWidth="3" />}
    <Label x={x} y={top + 4 * c + 1.6 * fs} fill={box ? ink.data : ink.invalid}>{box ? `box [${box.join(', ')}]` : 'no box: object removed'}</Label>
  </g>;
}

function GeometryDrawing({ left, width, flip, box }) {
  return <Canvas label={`Source image 6 by 4 with the crop from x ${left} to ${left + width} dashed and the object box 1, 1, 4, 3; result image ${width} by 4${flip ? ', flipped horizontally' : ''}, ${box ? `with box ${box.join(', ')}` : 'with no object left'}.`}
    layout={geometryLayout}>{({ fs, L }) => {
      const { gi, gap, c, side, panelH } = L;
      const resultX = side ? gi + 6 * c + gap : 0;
      const resultY = side ? 0 : panelH + 1.2 * fs;
      return <>
        <Panel x={0} y={0} c={c} gi={gi} fs={fs} columns={6} left={0} flip={false} crop={[left, width]} box={SOURCE_BOX} title="source, 6 × 4" />
        <Panel x={resultX} y={resultY} c={c} gi={gi} fs={fs} columns={width} left={left} flip={flip} box={box}
          title={`${flip ? 'crop, flip' : 'crop'}: ${width} × 4`} />
      </>;
    }}</Canvas>;
}

export function ImageGeometryLab() {
  const [left, setLeft] = useState(2);
  const [width, setWidth] = useState(3);
  const [flip, setFlip] = useState(false);
  const box = cropFlipRectangle(left, width, flip);
  const area = box ? (box[2] - box[0]) * (box[3] - box[1]) : 0;
  const editLeft = value => { setLeft(value); setWidth(old => Math.min(old, 6 - value)); };
  const reset = () => { setLeft(2); setWidth(3); setFlip(false); };
  return <Investigation id="image-geometry" kicker="Investigation" title="Where does the box go when the pixels are cropped and flipped?">
    <Key items={[
      { name: 'the crop', colour: ink.trace, dash: '6 4', mark: 'box' },
      { name: 'the object box', colour: ink.data, mark: 'box' },
    ]} />
    <GeometryDrawing left={left} width={width} flip={flip} box={box} />
    <div className="vl-controls">
      <Slider label="Crop left edge:" value={left} onChange={editLeft} min={0} max={5} format={v => round(v)} />
      <Slider label="Crop width:" value={width} onChange={setWidth} min={1} max={6 - left} format={v => round(v)} />
      <Choice label="After cropping" value={flip ? 'flip' : 'keep'} onChange={value => setFlip(value === 'flip')} options={[['keep', 'Keep'], ['flip', 'Flip']]} />
      <button type="button" className="vl-reset" onClick={reset}>Reset</button>
    </div>
    <p className="vl-readout" aria-live="polite">
      Subtract the crop's left edge {left} from both x edges and clip them to [0, {width}]{flip ? <>, then map (x₁, x₂) to ({width} − x₂, {width} − x₁)</> : null}.{' '}
      {box
        ? <>The box becomes <strong>[{box.join(', ')}]</strong> and covers {area} pixels; its label stays with it.</>
        : <>Nothing of the object is left: the intersection has zero area, so remove the box and its label together.</>}
    </p>
  </Investigation>;
}
