import { Arrow, Box, Canvas, Figure, Label, boxSize, clampX, ink, textWidth } from './TfShared.jsx';

/* Static drawings of the TensorFlow & Keras lesson, in reading order:
 *   StepFigure          §2  one training step: variables, tape, gradient request, optimizer, metric
 *   ShapeFigure         §2  (4, 1) predictions minus (4,) labels broadcast to a (4, 4) grid
 *   ModelGraphFigure    §4  Input → Affine layer owning kernel and bias → outputs, inside a Model
 *   GraphPatternsFigure §4  one layer called twice, two separate layers, a residual block
 *   PipelineFigure      §6  dataset order → shuffle buffer → batch(4) → prefetch beside the step
 *   CacheFigure         §6  cache before versus after a random augmentation
 *   SaveFigure          §9  weights file, .keras archive and inference export
 * Layouts are computed in CSS pixels from the measured width and label size fs.
 * Colour roles are declared in TfShared.jsx. */

const minus = value => String(value).replace('-', '−');

/** A vertical column of square cells with printed values. */
function Column({ cx, y, size, values, stroke = ink.box, colour = ink.data, colours }) {
  return <g>{values.map((value, index) => <g key={index}>
    <rect x={cx - size / 2} y={y + index * size} width={size} height={size} fill={ink.fill} stroke={stroke} strokeWidth="1.3" />
    <Label x={cx} y={y + index * size + size / 2 + 0.35 * size / 2.2} anchor="middle" fill={colours ? colours[index] : colour}>{value}</Label>
  </g>)}</g>;
}

/** A polyline without a head. */
const Path = ({ points, colour, dash, width = 1.6 }) => <polyline points={points.map(point => point.join(',')).join(' ')}
  fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} />;

/* ------------------------------------------------------------ §2 one training step */

export function StepFigure() {
  const describe = 'One training step on the calibration data. At the top, the data X, a (4, 1) column holding −2, −1, 1, 2, and the labels y, a (4, 1) column holding −3, −1, 3, 5, sit beside the variables W of shape (1, 1) and b of shape (1,), both 0 now and 0.5 and 0.1 after the step. Both feed a dashed region the GradientTape records: ŷ = X @ W + b, which is 0, 0, 0, 0; the residual r = ŷ − y, which is 3, 1, −3, −5; and L = mean(r²) / 2 = 5.5. A violet arrow leads from L to the request tape.gradient(L, [W, b]), which returns ∂L/∂W = −5 and ∂L/∂b = −1 and leaves W and b at 0; dashed violet arrows carry these derivatives back to W and b. The gradients go to optimizer.apply_gradients, which writes W ← 0 − 0.1 × (−5) = 0.5 and b ← 0 − 0.1 × (−1) = 0.1; an amber arrow returns to the variables. A dotted line takes L to a loss metric, update_state(5.5), which keeps its own state.';
  const ops = [
    ['ŷ = X @ W + b', ['(4, 1): 0, 0, 0, 0', ink.muted]],
    ['r = ŷ − y', ['3, 1, −3, −5', ink.residual]],
    ['L = mean(r²) / 2', ['5.5', ink.data]],
  ];
  const request = ['tape.gradient(L, [W, b])', ['∂L/∂W = −5, ∂L/∂b = −1', ink.reverse], ['W and b still 0', ink.muted]];
  const optimizer = ['optimizer.apply_gradients', ['W ← 0 − 0.1 × (−5) = 0.5', ink.focus], ['b ← 0 − 0.1 × (−1) = 0.1', ink.focus]];
  const metric = ['loss metric', ['update_state(5.5)', ink.neutral]];
  const wLines = [['W (1, 1)', ink.w], ['now 0', ink.neutral], ['next 0.5', ink.focus]];
  const bLines = [['b (1,)', ink.b], ['now 0', ink.neutral], ['next 0.1', ink.focus]];
  return <Figure id="one-step">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const ch = 2 * fs;
      const area = W - 2 * ch;
      const cell = 2.2 * fs;
      const colW = Math.max(cell, textWidth('(4, 1)', fs));
      const dataW = 2 * colW + 0.8 * fs;
      const dataH = 1.4 * fs + 4 * cell + 0.3 * fs + 1.3 * fs;
      const wBox = boxSize(wLines, fs);
      const bBox = boxSize(bLines, fs);
      const varW = Math.max(wBox.w, bBox.w);
      const varsH = wBox.h + 0.6 * fs + bBox.h;
      const together = dataW + 1.4 * fs + varW <= area;
      const top = 1.8 * fs;
      let dataX; let dataY; let varX; let varY; let row1Bottom;
      if (together) {
        const total = dataW + 1.4 * fs + varW;
        dataX = ch + (area - total) / 2;
        varX = dataX + dataW + 1.4 * fs;
        const rowH = Math.max(dataH, varsH);
        dataY = top + (rowH - dataH) / 2;
        varY = top + (rowH - varsH) / 2;
        row1Bottom = top + rowH;
      } else {
        dataX = ch + (area - dataW) / 2;
        dataY = top;
        varX = ch + (area - varW) / 2;
        varY = top + dataH + 2 * fs;
        row1Bottom = varY + varsH;
      }
      const opBoxes = ops.map(lines => boxSize(lines, fs));
      const opW = Math.max(...opBoxes.map(box => box.w));
      const title = 'GradientTape records';
      const rectW = Math.max(opW, textWidth(title, fs)) + 1.6 * fs;
      const tapeTop = row1Bottom + 2.4 * fs;
      const opTops = [];
      let y = tapeTop + 2.1 * fs;
      opBoxes.forEach(box => { opTops.push(y); y += box.h + 1.6 * fs; });
      const tapeBottom = y - 1.6 * fs + 0.8 * fs;
      const req = boxSize(request, fs);
      const reqY = tapeBottom + 2.2 * fs;
      const opt = boxSize(optimizer, fs);
      const optY = reqY + req.h + 2.2 * fs;
      const met = boxSize(metric, fs);
      const metY = optY + opt.h + 1.8 * fs;
      return { ch, cell, colW, dataW, dataH, wBox, bBox, varW, together, dataX, dataY, varX, varY, opBoxes, opW, title, rectW, tapeTop, opTops, tapeBottom, req, reqY, opt, optY, met, metY, height: metY + met.h + 0.4 * fs };
    }}>{({ width: W, fs, cell, colW, dataW, dataH, wBox, bBox, varW, together, dataX, dataY, varX, varY, opBoxes, opW, title, rectW, tapeTop, opTops, tapeBottom, req, reqY, opt, optY, met, metY }) => {
      const cx = W / 2;
      const c1 = dataX + colW / 2;
      const c2 = dataX + colW + 0.8 * fs + colW / 2;
      const cellsY = dataY + 1.4 * fs;
      const bY = varY + wBox.h + 0.6 * fs;
      const rectL = cx - rectW / 2;
      const rectR = cx + rectW / 2;
      const op3 = opTops[2];
      const op3Mid = op3 + opBoxes[2].h / 2;
      const reqMid = reqY + req.h / 2;
      const optMid = optY + opt.h / 2;
      const metMid = metY + met.h / 2;
      const wMid = varY + wBox.h / 2;
      const bMid = bY + bBox.h / 2;
      const xr = W - 0.9 * fs;
      const xl = 0.9 * fs;
      const amberY = varY - 1.0 * fs;
      const wCx = varX + varW / 2;
      const lefts = [cx - opBoxes[2].w / 2, cx - req.w / 2, cx - opt.w / 2, cx - met.w / 2];
      const xc = Math.max(xl + 0.5 * fs, Math.min(...lefts) - 0.8 * fs);
      const into = x => Math.min(rectR - fs, Math.max(rectL + fs, x));
      const dataArrowX = dataX + dataW / 2;
      return <>
        {/* data */}
        <Label x={c1} y={dataY + 1.0 * fs} anchor="middle" fill={ink.data}>X</Label>
        <Label x={c2} y={dataY + 1.0 * fs} anchor="middle" fill={ink.data}>y</Label>
        <Column cx={c1} y={cellsY} size={cell} values={['−2', '−1', '1', '2']} />
        <Column cx={c2} y={cellsY} size={cell} values={['−3', '−1', '3', '5']} />
        <Label x={c1} y={cellsY + 4 * cell + 0.3 * fs + 1.0 * fs} anchor="middle" fill={ink.muted}>(4, 1)</Label>
        <Label x={c2} y={cellsY + 4 * cell + 0.3 * fs + 1.0 * fs} anchor="middle" fill={ink.muted}>(4, 1)</Label>
        {/* variables */}
        <Box x={varX} y={varY} w={varW} h={wBox.h} lines={wLines} fs={fs} stroke={ink.w} />
        <Box x={varX} y={bY} w={varW} h={bBox.h} lines={bLines} fs={fs} stroke={ink.b} />
        {/* into the tape */}
        {together && <Arrow x1={dataArrowX} y1={dataY + dataH + 0.2 * fs} x2={into(dataArrowX)} y2={tapeTop} />}
        <Arrow x1={wCx} y1={bY + bBox.h + 0.2 * fs} x2={into(wCx)} y2={tapeTop} />
        {/* tape region */}
        <rect x={rectL} y={tapeTop} width={rectW} height={tapeBottom - tapeTop} rx="6" fill="none" stroke={ink.tape} strokeWidth="1.5" strokeDasharray="7 5" />
        <Label x={cx} y={tapeTop + 1.3 * fs} anchor="middle" fill={ink.tape}>{title}</Label>
        {ops.map((lines, index) => <Box key={index} x={cx - opW / 2} y={opTops[index]} w={opW} h={opBoxes[index].h} lines={lines} fs={fs} stroke={ink.tape} />)}
        {[0, 1].map(index => <Arrow key={`f${index}`} x1={cx} y1={opTops[index] + opBoxes[index].h} x2={cx} y2={opTops[index + 1]} colour={ink.tape} />)}
        {/* gradient request */}
        <Arrow x1={cx} y1={op3 + opBoxes[2].h} x2={cx} y2={reqY} colour={ink.reverse} />
        <Box x={cx - req.w / 2} y={reqY} w={req.w} h={req.h} lines={request} fs={fs} stroke={ink.reverse} />
        <Path points={[[cx + req.w / 2, reqMid], [xr, reqMid], [xr, wMid]]} colour={ink.reverse} dash="6 4" />
        <Arrow x1={xr} y1={wMid} x2={varX + varW} y2={wMid} colour={ink.reverse} dash="6 4" />
        <Arrow x1={xr} y1={bMid} x2={varX + varW} y2={bMid} colour={ink.reverse} dash="6 4" />
        {/* optimizer */}
        <Arrow x1={cx} y1={reqY + req.h} x2={cx} y2={optY} />
        <Box x={cx - opt.w / 2} y={optY} w={opt.w} h={opt.h} lines={optimizer} fs={fs} stroke={ink.focus} />
        <Path points={[[cx - opt.w / 2, optMid], [xl, optMid], [xl, amberY], [wCx, amberY]]} colour={ink.focus} />
        <Arrow x1={wCx} y1={amberY} x2={wCx} y2={varY} colour={ink.focus} />
        {/* metric */}
        <Path points={[[cx - opBoxes[2].w / 2, op3Mid], [xc, op3Mid], [xc, metMid]]} colour={ink.neutral} dash="2 4" />
        <Arrow x1={xc} y1={metMid} x2={cx - met.w / 2} y2={metMid} colour={ink.neutral} dash="2 4" />
        <Box x={cx - met.w / 2} y={metY} w={met.w} h={met.h} lines={metric} fs={fs} />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §2 shape mismatch */

const predictions = [-0.9, -0.4, 0.6, 1.1];
const labels = [-3, -1, 3, 5];
const fmt1 = value => minus(Number(value.toFixed(1)).toString());

export function ShapeFigure() {
  const grid = predictions.map(p => labels.map(t => p - t));
  const describe = `After one step the predictions ŷ are a (4, 1) column: −0.9, −0.4, 0.6, 1.1. The labels y were stored with shape (4,): −3, −1, 3, 5. ŷ − y broadcasts to a (4, 4) grid whose cell in row i and column j is ŷ of row i minus y of example j: ${grid.map(row => row.map(fmt1).join(', ')).join('; ')}. Only the diagonal compares each prediction with its own label: 2.1, 0.6, −2.4, −3.9. Half the mean of all sixteen squared cells is 5.7175. With y reshaped to (4, 1) the residual is the (4, 1) column 2.1, 0.6, −2.4, −3.9, and half its mean square is 3.2175.`;
  const bLabels = [['y as (4, 1)', ink.data], ['ŷ − y → (4, 1)', ink.residual], ['half-MSE 3.2175', ink.data]];
  return <Figure id="shape-mismatch">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const cell = Math.max(2.4 * fs, textWidth('−5.9', fs) + 0.6 * fs);
      const aW = cell + 1.6 * fs + 4 * cell;
      const bW = Math.max(cell, ...bLabels.map(([text]) => textWidth(text, fs)));
      const side = aW + 2 * fs + bW <= W;
      const x0 = side ? (W - (aW + 2 * fs + bW)) / 2 : (W - aW) / 2;
      const yRow = 1.8 * fs;
      const gridTop = yRow + cell + 0.5 * fs;
      const gridBottom = gridTop + 4 * cell;
      const aH = gridBottom + 3.0 * fs;
      const bx = side ? x0 + aW + 2 * fs : (W - bW) / 2;
      const bLabelY = side ? yRow + cell / 2 + 0.35 * fs : aH + 1.6 * fs;
      const bTop = side ? gridTop : bLabelY + 0.8 * fs;
      const bBottom = bTop + 4 * cell;
      return { cell, aW, bW, side, x0, yRow, gridTop, gridBottom, bx, bLabelY, bTop, bBottom, height: Math.max(aH, bBottom + 3.0 * fs) };
    }}>{({ fs, cell, x0, yRow, gridTop, gridBottom, bx, bW, bLabelY, bTop, bBottom }) => {
      const gx = x0 + cell + 1.6 * fs;
      const colX = j => gx + j * cell;
      const rowY = i => gridTop + i * cell;
      const text = (x, y, value, fill) => <Label x={x} y={y + cell / 2 + 0.35 * fs} anchor="middle" fill={fill}>{value}</Label>;
      const bcx = bx + bW / 2;
      return <>
        <Label x={gx + 2 * cell} y={yRow - 0.45 * fs} anchor="middle" fill={ink.data}>y (4,)</Label>
        {labels.map((value, j) => <g key={`y${j}`}>
          <rect x={colX(j)} y={yRow} width={cell} height={cell} fill={ink.fill} stroke={ink.box} strokeWidth="1.3" />
          {text(colX(j) + cell / 2, yRow, minus(value), ink.data)}
        </g>)}
        <Label x={x0 + cell / 2} y={yRow + cell / 2 + 0.35 * fs} anchor="middle" fill={ink.data}>ŷ (4, 1)</Label>
        {predictions.map((value, i) => <g key={`p${i}`}>
          <rect x={x0} y={rowY(i)} width={cell} height={cell} fill={ink.fill} stroke={ink.box} strokeWidth="1.3" />
          {text(x0 + cell / 2, rowY(i), fmt1(value), ink.data)}
        </g>)}
        {grid.map((row, i) => row.map((value, j) => <g key={`g${i}${j}`}>
          <rect x={colX(j)} y={rowY(i)} width={cell} height={cell} fill={ink.fill} stroke={i === j ? ink.residual : ink.box} strokeWidth={i === j ? 2.2 : 1} />
          {text(colX(j) + cell / 2, rowY(i), fmt1(value), i === j ? ink.residual : ink.muted)}
        </g>))}
        <Label x={gx} y={gridBottom + 1.3 * fs} fill={ink.residual}>ŷ − y → (4, 4)</Label>
        <Label x={gx} y={gridBottom + 2.6 * fs} fill={ink.muted}>half-MSE 5.7175</Label>
        <Label x={bcx} y={bLabelY} anchor="middle" fill={ink.data}>y as (4, 1)</Label>
        {grid.map((row, i) => <g key={`b${i}`}>
          <rect x={bcx - cell / 2} y={bTop + i * cell} width={cell} height={cell} fill={ink.fill} stroke={ink.residual} strokeWidth="2.2" />
          {text(bcx, bTop + i * cell, fmt1(row[i]), ink.residual)}
        </g>)}
        <Label x={bcx} y={bBottom + 1.3 * fs} anchor="middle" fill={ink.residual}>ŷ − y → (4, 1)</Label>
        <Label x={bcx} y={bBottom + 2.6 * fs} anchor="middle" fill={ink.data}>half-MSE 3.2175</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §4 layer and model graph */

export function ModelGraphFigure() {
  const describe = 'A Keras model as a graph. keras.Input(shape=(1,)) has batch shape (None, 1): the batch size is left open. An arrow leads into the Affine layer, which owns two weights, kernel of shape (1, 1) and bias of shape (1,), both made by build((None, 1)); its call computes x @ kernel + bias. An arrow leads to the outputs, shape (None, 1). A dashed outline labelled keras.Model(inputs, outputs) encloses the whole graph.';
  const input = ['keras.Input(shape=(1,))', ['batch shape (None, 1)', ink.muted]];
  const output = ['outputs', ['shape (None, 1)', ink.muted]];
  const kernel = [['kernel', ink.w], ['(1, 1)', ink.w]];
  const bias = [['bias', ink.b], ['(1,)', ink.b]];
  const notes = [['made by build((None, 1))', ink.muted], ['call: x @ kernel + bias', ink.neutral]];
  const modelTitle = 'keras.Model(inputs, outputs)';
  return <Figure id="model-graph">
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const inBox = boxSize(input, fs);
      const outBox = boxSize(output, fs);
      const kBox = boxSize(kernel, fs);
      const bBox = boxSize(bias, fs);
      const chipW = Math.max(kBox.w, bBox.w);
      const chipsW = 2 * chipW + fs;
      const layerW = Math.max(chipsW, ...notes.map(([text]) => textWidth(text, fs)), textWidth('Affine layer', fs)) + 1.4 * fs;
      const layerH = 1.8 * fs + kBox.h + 0.6 * fs + notes.length * 1.3 * fs + 0.5 * fs;
      const innerW = Math.max(inBox.w, outBox.w, layerW);
      const modelW = Math.min(W - 2, Math.max(innerW, textWidth(modelTitle, fs)) + 1.6 * fs);
      const y0 = 0.3 * fs;
      const inY = y0 + 2.2 * fs;
      const layerY = inY + inBox.h + 2 * fs;
      const outY = layerY + layerH + 2 * fs;
      const bottom = outY + outBox.h + 0.8 * fs;
      return { inBox, outBox, kBox, chipW, layerW, layerH, modelW, y0, inY, layerY, outY, bottom, height: bottom + 0.4 * fs };
    }}>{({ width: W, fs, inBox, outBox, kBox, chipW, layerW, layerH, modelW, y0, inY, layerY, outY, bottom }) => {
      const cx = W / 2;
      const layerX = cx - layerW / 2;
      const chipY = layerY + 1.8 * fs;
      const notesY = chipY + kBox.h + 0.6 * fs + 0.95 * fs;
      return <>
        <rect x={cx - modelW / 2} y={y0} width={modelW} height={bottom - y0} rx="6" fill="none" stroke={ink.neutral} strokeWidth="1.3" strokeDasharray="7 5" />
        <Label x={cx} y={y0 + 1.3 * fs} anchor="middle" fill={ink.neutral}>{modelTitle}</Label>
        <Box x={cx - inBox.w / 2} y={inY} w={inBox.w} h={inBox.h} lines={input} fs={fs} colour={ink.data} />
        <Arrow x1={cx} y1={inY + inBox.h} x2={cx} y2={layerY} />
        <rect x={layerX} y={layerY} width={layerW} height={layerH} rx="5" fill={ink.fill} stroke={ink.neutral} strokeWidth="1.5" />
        <Label x={cx} y={layerY + 1.25 * fs} anchor="middle" fill={ink.data}>Affine layer</Label>
        <Box x={cx - chipW - 0.5 * fs} y={chipY} w={chipW} h={kBox.h} lines={kernel} fs={fs} stroke={ink.w} />
        <Box x={cx + 0.5 * fs} y={chipY} w={chipW} h={kBox.h} lines={bias} fs={fs} stroke={ink.b} />
        {notes.map(([text, colour], index) => <Label key={index} x={cx} y={notesY + index * 1.3 * fs} anchor="middle" fill={colour}>{text}</Label>)}
        <Arrow x1={cx} y1={layerY + layerH} x2={cx} y2={outY} />
        <Box x={cx - outBox.w / 2} y={outY} w={outBox.w} h={outBox.h} lines={output} fs={fs} colour={ink.data} />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §4 sharing and residual patterns */

const patterns = [
  {
    title: 'one layer object, called twice',
    nodes: [
      { id: 'a', col: 0.25, row: 0, lines: ['input a', ['(None, 4)', ink.muted]] },
      { id: 'b', col: 0.75, row: 0, lines: ['input b', ['(None, 4)', ink.muted]] },
      { id: 's', col: 0.5, row: 1, lines: ['shared', ['one kernel', ink.w], ['(4, 8)', ink.w]], stroke: ink.w },
      { id: 'oa', col: 0.25, row: 2, lines: ['shared(a)', ['(None, 8)', ink.muted]] },
      { id: 'ob', col: 0.75, row: 2, lines: ['shared(b)', ['(None, 8)', ink.muted]] },
    ],
    edges: [['a', 's'], ['b', 's'], ['s', 'oa'], ['s', 'ob']],
  },
  {
    title: 'two Dense(8) objects',
    nodes: [
      { id: 'a', col: 0.25, row: 0, lines: ['input a', ['(None, 4)', ink.muted]] },
      { id: 'b', col: 0.75, row: 0, lines: ['input b', ['(None, 4)', ink.muted]] },
      { id: 'l1', col: 0.25, row: 1, lines: ['Dense(8)', ['own kernel', ink.w], ['(4, 8)', ink.w]], stroke: ink.w },
      { id: 'l2', col: 0.75, row: 1, lines: ['Dense(8)', ['own kernel', ink.w], ['(4, 8)', ink.w]], stroke: ink.w },
      { id: 'oa', col: 0.25, row: 2, lines: ['output a', ['(None, 8)', ink.muted]] },
      { id: 'ob', col: 0.75, row: 2, lines: ['output b', ['(None, 8)', ink.muted]] },
    ],
    edges: [['a', 'l1'], ['b', 'l2'], ['l1', 'oa'], ['l2', 'ob']],
  },
  {
    title: 'residual block with a projection',
    nodes: [
      { id: 'x', col: 0.5, row: 0, lines: ['x', ['(None, 4)', ink.muted]] },
      { id: 'm', col: 0.25, row: 1, lines: ['Dense(8)', ['relu', ink.muted]], stroke: ink.w },
      { id: 'p', col: 0.75, row: 1, lines: ['projection', ['Dense(8)', ink.muted]], stroke: ink.w },
      { id: 'add', col: 0.5, row: 2, lines: ['Add()', ['(None, 8)', ink.muted]] },
    ],
    edges: [['x', 'm'], ['x', 'p'], ['m', 'add'], ['p', 'add']],
  },
];

export function GraphPatternsFigure() {
  const describe = 'Three small Keras graphs, one under another. First, one layer object called twice: inputs a and b, each (None, 4), both pass through the same layer, shared, which owns one kernel of shape (4, 8); the outputs shared(a) and shared(b) are (None, 8) and training either path updates that one kernel. Second, two Dense(8) objects: input a goes through one and input b through the other; each owns its own (4, 8) kernel. Third, a residual block: x of shape (None, 4) goes through Dense(8) with relu and, on the shortcut, through a projection Dense(8) so that both paths are (None, 8); Add() sums them into (None, 8).';
  return <Figure id="graph-patterns">
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const panels = [];
      let y = 0.3 * fs;
      patterns.forEach(pattern => {
        const sizes = Object.fromEntries(pattern.nodes.map(node => [node.id, boxSize(node.lines, fs)]));
        const rows = Math.max(...pattern.nodes.map(node => node.row)) + 1;
        const rowH = Array.from({ length: rows }, (_, row) => Math.max(...pattern.nodes.filter(node => node.row === row).map(node => sizes[node.id].h)));
        const titleY = y + 1.0 * fs;
        const tops = [];
        let t = titleY + 0.9 * fs;
        rowH.forEach(h => { tops.push(t); t += h + 2.0 * fs; });
        panels.push({ sizes, rowH, titleY, tops });
        y = t - 2.0 * fs + 2.0 * fs;
      });
      return { panels, height: y - 1.4 * fs };
    }}>{({ width: W, fs, panels }) => <>{patterns.map((pattern, index) => {
      const { sizes, rowH, titleY, tops } = panels[index];
      const pos = Object.fromEntries(pattern.nodes.map(node => {
        const size = sizes[node.id];
        const x = clampX(W * node.col, size.w, W);
        const top = tops[node.row] + (rowH[node.row] - size.h) / 2;
        return [node.id, { x, top, bottom: top + size.h, w: size.w, h: size.h }];
      }));
      return <g key={pattern.title}>
        {index > 0 && <line className="tf-guide" x1={0} x2={W} y1={titleY - 1.4 * fs} y2={titleY - 1.4 * fs} />}
        <Label x={0} y={titleY} fill={ink.data}>{pattern.title}</Label>
        {pattern.edges.map(([from, to]) => <Arrow key={`${from}${to}`} x1={pos[from].x} y1={pos[from].bottom} x2={pos[to].x} y2={pos[to].top} colour={ink.neutral} />)}
        {pattern.nodes.map(node => <Box key={node.id} x={pos[node.id].x - pos[node.id].w / 2} y={pos[node.id].top} w={pos[node.id].w} h={pos[node.id].h}
          lines={node.lines} fs={fs} stroke={node.stroke ?? ink.box} colour={ink.data} />)}
      </g>;
    })}</>}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §6 tf.data pipeline */

const shuffled = [1, 3, 0, 4, 2, 6, 5, 7];

export function PipelineFigure() {
  const describe = 'A tf.data pipeline over eight elements, each an (x, y) pair, numbered 0 to 7 in dataset order. shuffle(buffer_size=3) holds only three elements at a time, outlined around 0, 1 and 2, so the first element out can only be 0, 1 or 2. One possible shuffled epoch is 1, 3, 0, 4, 2, 6, 5, 7; batch(4) groups it into batch 1 = 1, 3, 0, 4 and batch 2 = 2, 6, 5, 7. Below, prefetch keeps batch 2 ready while the training step runs on batch 1.';
  const prefetch = ['prefetch(AUTOTUNE)', ['batch 2 ready', ink.focus]];
  const step = ['training step', ['runs on batch 1', ink.data]];
  const bufferNote = ['shuffle(buffer_size=3): the first', 'pick can only be 0, 1 or 2'];
  return <Figure id="data-pipeline">
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const gap = 0.3 * fs;
      const batchGap = 1.0 * fs;
      const chip = Math.min(2.4 * fs, (W - 7 * gap - batchGap) / 8);
      const pre = boxSize(prefetch, fs);
      const st = boxSize(step, fs);
      const beside = pre.w + 3.2 * fs + st.w <= W;
      const y1 = 1.0 * fs;
      const chips1 = y1 + 0.6 * fs;
      const note = chips1 + chip + 0.4 * fs + 1.2 * fs;
      const y2 = note + 1.3 * fs + 3.0 * fs;
      const chips2 = y2 + 0.6 * fs;
      const batchLabel = chips2 + chip + 0.4 * fs + 1.2 * fs;
      const y3 = batchLabel + 2.6 * fs;
      const rowH = beside ? Math.max(pre.h, st.h) : pre.h + 2.2 * fs + st.h;
      return { gap, batchGap, chip, pre, st, beside, y1, chips1, note, y2, chips2, batchLabel, y3, height: y3 + rowH + 0.4 * fs };
    }}>{({ width: W, fs, gap, batchGap, chip, pre, st, beside, y1, chips1, note, y2, chips2, batchLabel, y3 }) => {
      const rowW = 8 * chip + 7 * gap + batchGap;
      const x0 = (W - rowW) / 2;
      const plainX = index => x0 + index * (chip + gap) + (index >= 4 ? batchGap : 0);
      const chipEl = (x, y, value, stroke = ink.box, colour = ink.data) => <g key={`${x}-${y}`}>
        <rect x={x} y={y} width={chip} height={chip} rx="3" fill={ink.fill} stroke={stroke} strokeWidth="1.3" />
        <Label x={x + chip / 2} y={y + chip / 2 + 0.35 * fs} anchor="middle" fill={colour}>{value}</Label>
      </g>;
      const groupX = index => plainX(index * 4) - 0.25 * fs;
      const groupW = 4 * chip + 3 * gap + 0.5 * fs;
      const cx = W / 2;
      const preX = beside ? (W - (pre.w + 3.2 * fs + st.w)) / 2 : cx - pre.w / 2;
      const stX = beside ? preX + pre.w + 3.2 * fs : cx - st.w / 2;
      const stY = beside ? y3 : y3 + pre.h + 2.2 * fs;
      return <>
        <Label x={x0} y={y1} fill={ink.data}>dataset order: (x, y) elements</Label>
        {[0, 1, 2, 3, 4, 5, 6, 7].map(index => chipEl(plainX(index), chips1, index))}
        <rect x={plainX(0) - 0.2 * fs} y={chips1 - 0.2 * fs} width={3 * chip + 2 * gap + 0.4 * fs} height={chip + 0.4 * fs} rx="4" fill="none" stroke={ink.focus} strokeWidth="1.6" strokeDasharray="5 3" />
        {bufferNote.map((line, index) => <Label key={index} x={x0} y={note + index * 1.3 * fs} fill={ink.focus}>{line}</Label>)}
        <Arrow x1={cx} y1={note + 1.3 * fs + 0.6 * fs} x2={cx} y2={y2 - 1.1 * fs} />
        <Label x={x0} y={y2} fill={ink.data}>one shuffled epoch, then batch(4)</Label>
        {[0, 1].map(group => <rect key={`g${group}`} x={groupX(group)} y={chips2 - 0.25 * fs} width={groupW} height={chip + 0.5 * fs} rx="4" fill="none" stroke={ink.neutral} strokeWidth="1.3" />)}
        {shuffled.map((value, index) => chipEl(plainX(index), chips2, value))}
        {[0, 1].map(group => <Label key={`l${group}`} x={groupX(group) + groupW / 2} y={batchLabel} anchor="middle" fill={ink.neutral}>{`batch ${group + 1}`}</Label>)}
        <Arrow x1={cx} y1={batchLabel + 0.6 * fs} x2={beside ? preX + pre.w / 2 : cx} y2={y3} />
        <Box x={preX} y={y3} w={pre.w} h={pre.h} lines={prefetch} fs={fs} stroke={ink.focus} />
        {beside
          ? <Arrow x1={preX + pre.w} y1={y3 + pre.h / 2} x2={stX} y2={stY + st.h / 2} colour={ink.focus} />
          : <Arrow x1={cx} y1={y3 + pre.h} x2={cx} y2={stY} colour={ink.focus} />}
        <Box x={stX} y={stY} w={st.w} h={st.h} lines={step} fs={fs} />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §6 cache placement */

const cachePanels = [
  {
    title: 'cache before the random augmentation',
    stages: ['decode', 'cache', 'augment'],
    outcomes: [['epoch 1 → image 0 flipped', ink.data], ['epoch 2 → image 0 cropped', ink.data]],
  },
  {
    title: 'cache after the random augmentation',
    stages: ['decode', 'augment', 'cache'],
    outcomes: [['epoch 1 → image 0 flipped', ink.data], ['epoch 2 → the same flip, reused', ink.residual]],
  },
];

export function CacheFigure() {
  const describe = 'Two pipelines, one under the other. First: decode, then cache, then a random augmentation. The cache stores decoded images, so the augmentation runs again every epoch: epoch 1 flips image 0, epoch 2 crops it. Second: decode, then the random augmentation, then cache. The cache stores the augmented images, so epoch 2 reuses the same flip of image 0.';
  return <Figure id="cache-placement">
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const stage = boxSize(['augment'], fs);
      const arrowW = 1.8 * fs;
      const inRow = 3 * stage.w + 2 * arrowW <= W;
      const pipeH = inRow ? stage.h : 3 * stage.h + 2 * 1.6 * fs;
      const panelH = 1.0 * fs + 0.9 * fs + pipeH + 1.1 * fs + 2 * 1.3 * fs;
      return { stage, arrowW, inRow, pipeH, panelH, height: 2 * panelH + 2.2 * fs };
    }}>{({ width: W, fs, stage, arrowW, inRow, pipeH, panelH }) => <>{cachePanels.map((panel, index) => {
      const top = 0.3 * fs + index * (panelH + 2.2 * fs);
      const titleY = top + 1.0 * fs;
      const pipeY = titleY + 0.9 * fs;
      const rowW = 3 * stage.w + 2 * arrowW;
      const x0 = inRow ? (W - rowW) / 2 : (W - stage.w) / 2;
      const at = i => (inRow ? { x: x0 + i * (stage.w + arrowW), y: pipeY } : { x: x0, y: pipeY + i * (stage.h + 1.6 * fs) });
      const outY = pipeY + pipeH + 1.1 * fs + 0.2 * fs;
      return <g key={panel.title}>
        {index > 0 && <line className="tf-guide" x1={0} x2={W} y1={top - 1.1 * fs} y2={top - 1.1 * fs} />}
        <Label x={0} y={titleY} fill={ink.data}>{panel.title}</Label>
        {panel.stages.map((name, i) => {
          const p = at(i);
          return <Box key={name} x={p.x} y={p.y} w={stage.w} h={stage.h} lines={[name]} fs={fs}
            stroke={name === 'cache' ? ink.focus : ink.box} colour={name === 'cache' ? ink.focus : ink.data} />;
        })}
        {[0, 1].map(i => {
          const p = at(i);
          const q = at(i + 1);
          return inRow
            ? <Arrow key={`a${i}`} x1={p.x + stage.w} y1={p.y + stage.h / 2} x2={q.x} y2={q.y + stage.h / 2} />
            : <Arrow key={`a${i}`} x1={p.x + stage.w / 2} y1={p.y + stage.h} x2={q.x + stage.w / 2} y2={q.y} />;
        })}
        {panel.outcomes.map(([text, colour], i) => <Label key={i} x={0} y={outY + i * 1.3 * fs} fill={colour}>{text}</Label>)}
      </g>;
    })}</>}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §9 save artifacts */

const artifacts = [
  {
    head: 'save_weights("m.weights.h5")',
    items: [['✓ layer weights', ink.data], ['✗ architecture config', ink.used], ['✗ optimizer state', ink.used]],
    outcomes: [{ lines: ['predict', 'after rebuilding in code'], ok: true }, { lines: ['resume', 'velocity lost'], ok: false }],
  },
  {
    head: 'model.save("m.keras")',
    items: [['✓ architecture config', ink.data], ['✓ layer weights', ink.data], ['✓ optimizer iterations, slots', ink.data], ['✓ names of custom classes', ink.data]],
    outcomes: [{ lines: ['predict', 'load_model, then call'], ok: true }, { lines: ['resume', 'next update matches'], ok: true }],
  },
  {
    head: 'model.export("m_export")',
    items: [['✓ inference function', ink.data], ['✓ layer weights', ink.data], ['✗ optimizer state', ink.used]],
    outcomes: [{ lines: ['predict', 'serving runtimes'], ok: true }, { lines: ['resume', 'not a training restart'], ok: false }],
  },
];

/** x of the vertical spine that feeds stacked outcome chips from an artifact box. */
const spineX = (block, boxX, chipX, fs) => Math.max(boxX + 0.5 * fs, chipX - 1.0 * fs);

export function SaveFigure() {
  const describe = 'Three saved artifacts and what each can do next. save_weights("m.weights.h5") stores layer weights but not the architecture config or optimizer state: predict works after rebuilding the model in code; resuming loses the optimizer velocity. model.save("m.keras") stores the architecture config, layer weights, optimizer iterations and slots, and the registered names of custom classes: load_model then predict, and the next update after reloading matches. model.export("m_export") stores an inference function and the weights but no optimizer state: serving runtimes can predict, but it is not a training restart.';
  return <Figure id="save-artifacts">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const blocks = artifacts.map(artifact => {
        const head = textWidth(artifact.head, fs);
        const items = artifact.items.map(([text]) => textWidth(text, fs));
        const boxW = Math.max(head, ...items) + 1.4 * fs;
        const boxH = 1.6 * fs + artifact.items.length * 1.3 * fs + 0.6 * fs;
        const chips = artifact.outcomes.map(outcome => boxSize(outcome.lines, fs));
        const chipW = Math.max(...chips.map(chip => chip.w));
        const chipH = Math.max(...chips.map(chip => chip.h));
        const chipsRow = 2 * chipW + fs <= W;
        const colW = Math.max(boxW, chipsRow ? 2 * chipW + fs : chipW);
        const h = boxH + 2.0 * fs + (chipsRow ? chipH : 2 * chipH + 0.8 * fs);
        return { boxW, boxH, chipW, chipH, chipsRow, colW, h };
      });
      const gapX = 1.6 * fs;
      const totalW = blocks.reduce((sum, block) => sum + block.colW, 0) + 2 * gapX;
      const across = totalW <= W;
      const tops = [];
      let y = 0.3 * fs;
      blocks.forEach(block => { tops.push(across ? 0.3 * fs : y); y += block.h + 2.0 * fs; });
      const height = across ? Math.max(...blocks.map(block => block.h)) + 0.7 * fs : y - 1.6 * fs;
      return { blocks, gapX, totalW, across, tops, height };
    }}>{({ width: W, fs, blocks, gapX, totalW, across, tops }) => {
      let left = (W - totalW) / 2;
      return <>{artifacts.map((artifact, index) => {
        const block = blocks[index];
        const colX = across ? left : (W - block.colW) / 2;
        if (across) left += block.colW + gapX;
        const cx = colX + block.colW / 2;
        const top = tops[index];
        const boxX = cx - block.boxW / 2;
        const chipTop = top + block.boxH + 2.0 * fs;
        const chipAt = i => (block.chipsRow
          ? { x: cx - block.chipW - 0.5 * fs + i * (block.chipW + fs), y: chipTop }
          : { x: Math.min(W - block.chipW - 1, Math.max(cx - block.chipW / 2 + 0.6 * fs, boxX + 1.5 * fs)), y: chipTop + i * (block.chipH + 0.8 * fs) });
        return <g key={artifact.head}>
          {!across && index > 0 && <line className="tf-guide" x1={0} x2={W} y1={top - 1.0 * fs} y2={top - 1.0 * fs} />}
          <rect x={boxX} y={top} width={block.boxW} height={block.boxH} rx="5" fill={ink.fill} stroke={ink.neutral} strokeWidth="1.4" />
          <Label x={cx} y={top + 1.25 * fs} anchor="middle" fill={ink.data}>{artifact.head}</Label>
          {artifact.items.map(([text, colour], i) => <Label key={i} x={boxX + 0.7 * fs} y={top + 1.6 * fs + 0.95 * fs + i * 1.3 * fs} fill={colour}>{text}</Label>)}
          {!block.chipsRow && <Path points={[[spineX(block, boxX, chipAt(0).x, fs), top + block.boxH], [spineX(block, boxX, chipAt(0).x, fs), chipAt(1).y + block.chipH / 2]]} colour={ink.neutral} width={1.3} />}
          {artifact.outcomes.map((outcome, i) => {
            const p = chipAt(i);
            const colour = outcome.ok ? ink.focus : ink.used;
            const dash = outcome.ok ? undefined : '5 4';
            const sx = spineX(block, boxX, p.x, fs);
            return <g key={i}>
              {block.chipsRow
                ? <Arrow x1={p.x + block.chipW / 2} y1={top + block.boxH} x2={p.x + block.chipW / 2} y2={p.y} colour={colour} dash={dash} />
                : <Arrow x1={sx} y1={p.y + block.chipH / 2} x2={p.x} y2={p.y + block.chipH / 2} colour={colour} dash={dash} />}
              <Box x={p.x} y={p.y} w={block.chipW} h={block.chipH} fs={fs} lines={outcome.lines.map((line, row) => (row === 0 ? [line, colour] : [line, ink.neutral]))}
                stroke={colour} dash={outcome.ok ? undefined : '5 4'} />
            </g>;
          })}
        </g>;
      })}</>;
    }}</Canvas>
  </Figure>;
}
