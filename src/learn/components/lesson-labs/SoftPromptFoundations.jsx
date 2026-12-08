import { useState } from 'react';
import { Math as M } from '../content/Math.jsx';
import { colors, initialPrompt, realRows, query, WK, WV, head, inputAttention,
  promptStep, finitePrompt, inputPositions } from '../../data/soft-prompt-models.js';
import { Figure, Controls, Select, Range, Check, Matrix, Lanes, Mask, Bars, Canvas, Label, ArrowLine, SvgSub,
  wrapText, textWidth, Operation, Arrow, S, fmt, vec, useObservation, ObservationState } from './SoftPromptShared.jsx';

const rowIdentityColors = [colors.prompt, colors.taskB, colors.real, colors.value];
const lineGap = 1.25;

/** Boxes stacked down a centre line; each gets wrapped text, a height and a top. */
function stackBoxes(items, fs, inner, top, gap) {
  let y = top;
  return items.map(item => {
    const lines = item.lines || wrapText(item.text, fs, inner);
    const box = { ...item, lines, y, h: lines.length * lineGap * fs + .8 * fs };
    y += box.h + gap;
    return box;
  });
}
/** Centred multi-line label inside a box; `render` may replace a line with nodes. */
function BoxText({ box, cx, fs, fill, render }) {
  const first = box.y + .4 * fs + .92 * fs;
  return <text className="soft-label" x={cx} y={first} textAnchor="middle" style={{ fill: fill || '#dce0e7' }}>
    {box.lines.map((line, i) => <tspan key={i} x={cx} dy={i ? `${lineGap}em` : 0}>{render ? render(line) : line}</tspan>)}
  </text>;
}

function SharedBaseDrawing({ chosen }) {
  return <Canvas label="Selected task inputs pass through two frozen residual blocks to a fixed output head and loss; a dashed derivative returns to the selected task array."
    layout={(W, fs) => {
      const pad = .5 * fs;
      const railX = pad + textWidth('∂L/∂φ', fs) + .5 * fs;
      const x0 = railX + fs, skip = 1.8 * fs, x1 = W - pad - skip;
      const boxes = stackBoxes([
        { key: 'input', text: 'task vectors + real vectors' },
        { key: 'b0', text: 'frozen block θ₀', block: true },
        { key: 'b1', text: 'frozen block θ₁', block: true },
        { key: 'output', text: 'fixed output head → answer loss' },
      ], fs, x1 - x0 - fs, pad, 2.6 * fs);
      const last = boxes[boxes.length - 1];
      const note = wrapText('θ values stay fixed; activation derivatives flow', fs, W - 2 * pad);
      const noteY = last.y + last.h + 1.5 * fs;
      return { railX, x0, x1, cx: (x0 + x1) / 2, boxes, note, noteY, pad, height: noteY + (note.length - 1) * lineGap * fs + .6 * fs };
    }}>
    {({ railX, x0, x1, cx, boxes, note, noteY, pad, fs }) => {
      const [input, , , output] = boxes;
      const inMid = input.y + input.h / 2, outMid = output.y + output.h / 2;
      return <g>
        {boxes.slice(0, -1).map((box, i) => <ArrowLine key={box.key} x1={cx} y1={box.y + box.h} x2={cx} y2={boxes[i + 1].y} />)}
        {boxes.filter(box => box.block).map(box => <path key={box.key} fill="none" stroke={colors.fixed} strokeWidth="1.4"
          d={`M${cx} ${box.y - .75 * fs}H${x1 + .9 * fs}V${box.y + box.h + .75 * fs}H${cx}`} />)}
        {boxes.map(box => <rect key={box.key} x={x0} y={box.y} width={x1 - x0} height={box.h} fill="#20252d"
          stroke={box.key === 'input' ? chosen : colors.fixed} strokeWidth={box.key === 'input' ? 2 : 1.4} />)}
        {boxes.map(box => <BoxText key={box.key} box={box} cx={cx} fs={fs} fill={box.key === 'input' ? chosen : undefined} />)}
        <path d={`M${x0} ${outMid}H${railX}V${inMid}H${x0 - 8}`} fill="none" stroke={chosen} strokeWidth="2" strokeDasharray="6 4" />
        <polygon points={`${x0},${inMid} ${x0 - 9},${inMid - 5} ${x0 - 9},${inMid + 5}`} fill={chosen} />
        <Label x={railX - .4 * fs} y={(inMid + outMid) / 2 + .35 * fs} anchor="end" fill={chosen}>∂L/∂φ</Label>
        <Label x={pad} y={noteY} lines={note} />
      </g>;
    }}
  </Canvas>;
}

export function SoftSharedBase() {
  const [task, setTask] = useState('sentiment');
  const chosen = task === 'sentiment' ? colors.prompt : colors.taskB;
  return <Figure id="P01" caption="Two task-owned arrays share one frozen base. This routing drawing shows parameter ownership and differentiation, without invented task-quality outputs.">
    <div className="soft-comparison">
      <Matrix title={<>Sentiment task rows φ<sub>A</sub></>} label="Sentiment task rows phi A" rows={initialPrompt} rowLabels={['A0', 'A1']} color={colors.prompt} />
      <Matrix title={<>Extraction task rows φ<sub>B</sub> (constructed)</>} label="Extraction task rows phi B" rows={[[.1, .3], [-.2, .4]]} rowLabels={['B0', 'B1']} color={colors.taskB} />
    </div>
    <Controls><Select label="Task state to route" value={task} options={[
      ['sentiment', 'Sentiment φA'], ['extraction', 'Extraction φB']]} onChange={setTask} /></Controls>
    <Arrow color={chosen}>Selected {task} array ↓ joins real token vectors</Arrow>
    <SharedBaseDrawing chosen={chosen} />
    <Operation>Shared θ identity: the same frozen blocks in both routes. Only the selected task array receives its loss derivative.</Operation>
  </Figure>;
}

export function SoftThreeChoices() {
  const [cut, setCut] = useState(false);
  const [baseMoves, setBaseMoves] = useState(false);
  return <Figure id="P02" caption="Target selection, attention visibility and parameter ownership are separate decisions. A no_grad forward cuts the needed derivative even if the prompt was declared trainable.">
    <Lanes label="Targets and context aligned on one response" rows={[
      { name: 'input positions', values: ['P0', 'P1', 'BOS', 'verse', 'positive', 'EOS'], colors: [colors.prompt, colors.prompt, ...Array(4).fill(colors.real)] },
      { name: 'target loss counts', values: ['no', 'no', 'no', 'no', 'yes', 'yes'], color: colors.target },
      { name: 'visible to verse query', values: ['yes', 'yes', 'yes', 'yes', 'future ×', 'future ×'], color: colors.real },
    ]} />
    <div className="soft-comparison">
      <div><Operation color={colors.prompt}>Trainable φ → fixed forward operations → response loss</Operation>
        <Arrow color={cut ? colors.blocked : colors.prompt}>{cut ? '× no_grad removes the autograd graph' : '← derivative through fixed matrices ←'}</Arrow>
        <Operation color={colors.prompt}>{cut ? 'No loss-to-prompt derivative is available.' : 'Prompt derivative remains available.'}</Operation></div>
      <div><Operation color={colors.fixed}>θ values: {baseMoves ? 'included as trainable parameters' : 'requires_grad = false'}</Operation>
        <Arrow>optimizer parameter list</Arrow>
        <Operation color={baseMoves ? colors.target : colors.prompt}>{baseMoves ? 'θ and φ may move: a different tuning recipe' : 'Only φ may move; θ remains exact'}</Operation></div>
    </div>
    <Controls><Check label="Wrap the forward in no_grad (broken training path)" checked={cut} onChange={setCut} />
      <Check label="Also make base parameters trainable" checked={baseMoves} onChange={setBaseMoves} /></Controls>
    <p>{cut ? 'Changing the optimizer list cannot repair a graph that was never built.'
      : 'eval() can keep dropout deterministic while this derivative graph remains live.'}</p>
  </Figure>;
}

export function SoftVectors() {
  const [coordinate, setCoordinate] = useState(.2);
  const embeddings = [[.2, .1], [-.4, .5], [.7, -.2]];
  const row = [coordinate, -.4];
  const distances = embeddings.map(values => Math.hypot(...values.map((value, i) => value - row[i])));
  const closest = distances.indexOf(Math.min(...distances));
  return <Figure id="P03" caption="A constructed vocabulary table makes the two input routes visible. Continuous rows have coordinates but no required vocabulary ID. Nearest distance is only a geometric diagnostic.">
    <div className="soft-comparison"><div>
      <Matrix title="Fixed embedding table E: ID selects a stored row" rows={embeddings} rowLabels={['ID 0', 'ID 1', 'ID 2']} color={colors.real} selectedRows={[1]} />
      <Arrow color={colors.real}>real ID 1 → E[1] = [−0.4, 0.5]</Arrow>
    </div><div><Matrix title="Learned P: values stored directly" rows={[row, initialPrompt[1]]}
      rowLabels={['P0', 'P1']} color={colors.prompt} selected={[0, 0]} />
      <Arrow color={colors.prompt}>bypass ID lookup ↓</Arrow></div></div>
    <Controls reset={() => setCoordinate(.2)}><Range label="P0 coordinate 0" value={coordinate} min={-1} max={1} onChange={setCoordinate} /></Controls>
    <Matrix title="Common input-vector interface [P; E(x)]" rows={[row, initialPrompt[1], embeddings[1]]}
      rowLabels={['virtual 0', 'virtual 1', 'real ID 1']}
      rowColors={[colors.prompt, colors.prompt, colors.real]} />
    <p>Nearest stored row: ID {closest}, Euclidean distance {fmt(distances[closest])}. Editing P0 leaves every E row unchanged; the nearest ID does not translate the learned prompt into a word.</p>
  </Figure>;
}

export function SoftPositions() {
  const [count, setCount] = useState(2);
  const layout = inputPositions(count);
  return <Figure id="P04" caption="Target-style labels belong to target positions; the immediately preceding output predicts them. White outlines mark the two predictor rows. Virtual and instruction targets are ignored, while their context remains visible.">
    <Lanes label="Expanded input and target positions" rows={[
      { name: 'expanded position', values: layout.tokens.map((_, i) => i), selected: layout.predictors },
      { name: 'input', values: layout.tokens, colors: layout.tokens.map((_, i) => i < count ? colors.prompt : colors.real) },
      { name: 'target label', values: layout.targets, color: colors.target },
    ]} />
    <Controls reset={() => setCount(2)}><Range label="Virtual input rows m" min={0} max={3} step={1} value={count} onChange={setCount} /></Controls>
    <output className="soft-result">A: target {count + 2} ← predictor {count + 1}. EOS: target {count + 3} ← predictor {count + 2}.</output>
    <Mask rows={layout.mask} columns={layout.tokens} labels={layout.tokens} active={count + 1} prefix={count} />
    <p>{count === 0 ? 'No virtual rows: this is the ordinary real-token position layout.' : 'Changing m shifts indices while preserving the identities of both selected targets.'}</p>
  </Figure>;
}

const sourceNames = ['P0', 'P1', 'real 0', 'real 1'];
export function SoftProjection() {
  const [coordinate, setCoordinate] = useState(.2);
  const prompt = [[coordinate, -.4], initialPrompt[1]];
  const result = inputAttention(prompt);
  return <Figure id="P05" caption="One fixed real query reads two prompt rows and two real rows. Editing the source coordinate updates both its key and value through their fixed matrices. The colours preserve each branch's role.">
    <div className="soft-comparison">
      <Matrix title={<>Fixed <S b="W" s="K" /></>} label="Fixed W K" rows={WK} color={colors.fixed} />
      <Matrix title={<>Fixed <S b="W" s="V" /></>} label="Fixed W V" rows={WV} color={colors.fixed} />
    </div>
    <Matrix title="Source rows: two coordinates per row" rows={[...prompt, ...realRows]} rowLabels={sourceNames} rowColors={rowIdentityColors} selected={[0, 0]} />
    <Operation color={colors.real}>q = {vec(query)}. Each score <S b="s" s="j" /> = (q₀<S b="K" s="j0" /> + q₁<S b="K" s="j1" />) / √2.</Operation>
    <Controls reset={() => setCoordinate(.2)}><Range label="P0 coordinate 0 (both K and V change)" value={coordinate} min={-1} max={1} onChange={setCoordinate} /></Controls>
    <Arrow>× <S b="W" s="K" /> → key branch; × <S b="W" s="V" /> → value branch</Arrow>
    <Matrix title={<>K = source × <S b="W" s="K" /> and V = source × <S b="W" s="V" /></>} label="K equals source times W K, and V equals source times W V"
      rows={result.keys.map((key, i) => [...key, ...result.values[i]])} columns={['K 0', 'K 1', 'V 0', 'V 1']} rowLabels={sourceNames} rowColors={rowIdentityColors} />
    <Lanes label="Scores become normalized attention weights" rows={[
      { name: 'key identity', values: sourceNames, colors: rowIdentityColors },
      { name: 'score', values: result.scores.map(value => fmt(value)), colors: rowIdentityColors },
      { name: 'softmax weight', values: result.weights.map(value => fmt(value)), colors: rowIdentityColors },
    ]} />
    <output className="soft-result">Attention mass sums to {fmt(result.weights.reduce((a, b) => a + b, 0))}.</output>
  </Figure>;
}

export function SoftReadout() {
  const [target, setTarget] = useState(0);
  const result = inputAttention(initialPrompt, target);
  const contributions = result.values.map((row, i) => row.map(value => value * result.weights[i]));
  return <Figure id="P06" caption="Each output coordinate adds the four corresponding weighted value coordinates. The fixed head finishes this constructed two-class calculation; changing the target changes the loss and derivative, not the forward probabilities.">
    <Matrix title={<>Contributions <S b="a" s="j" /> × <S b="V" s="j" /> to the output</>} label="Contributions a j times V j to the output"
      rows={contributions} rowLabels={sourceNames} rowColors={rowIdentityColors} />
    <Arrow>sum down each coordinate ↓</Arrow>
    <Operation color={colors.value}>o = {vec(result.output)}</Operation>
    <Matrix title="Fixed classifier C: output coordinates × classes" rows={head} columns={['class 0', 'class 1']} />
    <Arrow>o C → logits {vec(result.logits)} → softmax</Arrow>
    <Bars label="Two class probabilities" names={['class 0', 'class 1']} values={result.probabilities} />
    <Controls><Select label="Target class" value={target} options={[[0, 'Class 0'], [1, 'Class 1']]} onChange={value => setTarget(Number(value))} /></Controls>
    <output className="soft-result">Loss = −log({fmt(result.probabilities[target])}) = {fmt(result.loss)}.</output>
    <p>Logit derivative p − onehot(target) = {vec(result.dLogits)}.</p>
  </Figure>;
}

export function SoftBackward() {
  const [target, setTarget] = useState(0);
  const [rate, setRate] = useState(.2);
  const [coordinate, setCoordinate] = useState('0,0');
  const [row, column] = coordinate.split(',').map(Number);
  const result = promptStep(initialPrompt, rate, target);
  const finite = finitePrompt(initialPrompt, row, column, target);
  return <Figure id="P07" caption={<>The prompt receives two derivative paths. Fixed matrices <S b="W" s="K" />, <S b="W" s="V" /> and C participate in this chain without changing their values. One computed step, not a fitted performance claim. The single-query calculation has no prompt-query path; a full decoder later includes that additional dependence.</>}>
    <Operation color={colors.target}>class error z̄ = {vec(result.before.dLogits)} → fixed Cᵀ → ō = {vec(result.before.dOutput)}</Operation>
    <div className="soft-comparison"><div><Arrow color={colors.key}>ō → ā → softmax derivative → <M>{"\\bar s"}</M> → <M>{"\\bar K"}</M></Arrow>
      <Matrix title={<>Key path <M>{"\\bar K_P W_K^\\top"}</M></>} label="Key path K bar P times W K transpose"
        rows={result.before.keyPath} rowLabels={['P0', 'P1']} color={colors.key} selected={[row, column]} />
    </div><div><Arrow color={colors.value}>ō → attention-weighted <M>{"\\bar V"}</M></Arrow>
      <Matrix title={<>Value path <M>{"\\bar V_P W_V^\\top"}</M></>} label="Value path V bar P times W V transpose"
        rows={result.before.valuePath} rowLabels={['P0', 'P1']} color={colors.value} selected={[row, column]} /></div></div>
    <Controls reset={() => { setRate(.2); setTarget(0); setCoordinate('0,0'); }}>
      <Select label="Target" value={target} options={[[0, 'Class 0'], [1, 'Class 1']]} onChange={value => setTarget(Number(value))} />
      <Select label="Derivative coordinate" value={coordinate} options={['0,0', '0,1', '1,0', '1,1'].map(key => [key, `P[${key}]`])} onChange={setCoordinate} />
      <Range label="Learning rate η" value={rate} min={0} max={1} step={.05} onChange={setRate} />
    </Controls>
    <Arrow>add the two coordinate derivatives, then step ↓</Arrow>
    <Matrix title={<>Total derivative <M>{"\\bar P"}</M> and one update <M>{"P' = P - \\eta\\bar P"}</M> (4 decimals)</>} label="Total derivative and one update" rows={result.before.gradient.map((values, i) => [...values, ...result.updated[i]])}
      columns={[<><M>{"\\bar P"}</M> 0</>, <><M>{"\\bar P"}</M> 1</>, <><M>{"P'"}</M> 0</>, <><M>{"P'"}</M> 1</>]} rowLabels={['P0', 'P1']} color={colors.prompt} digits={4}
      selectedCells={[[row, column], [row, column + 2]]} />
    <output className="soft-result">Loss {fmt(result.before.loss)} → {fmt(result.after.loss)}{rate === 0 ? ': a zero rate keeps every prompt value' : ''}. Central difference at ε = 10⁻⁶: {fmt(finite, 8)}; manual: {fmt(result.before.gradient[row][column], 8)}.</output>
  </Figure>;
}

const attentionText = 'causal attention → WO';
const withOutputSub = line => line.includes('WO') ? <>{line.replace('WO', '')}<SvgSub b="W" s="O" /></> : line;

export function DecoderDiagram({ layer = 0, prefix = false }) {
  const label = prefix ? 'Real-token decoder with separate per-layer key and value memory: four real rows enter two pre-normalized blocks; each block\'s attention also reads its own 2 × 8 prefix keys and values; final normalization and the vocabulary head follow.'
    : 'Complete two-block decoder: two virtual rows and four real rows enter two pre-normalized Transformer blocks, each with attention and feed-forward residual paths, then final normalization and the output head; four real predictor rows are gathered.';
  return <Canvas label={label} layout={(W, fs) => {
    const pad = .5 * fs;
    const memW = prefix ? Math.max(textWidth('Kᵖ₀ / Vᵖ₀', fs), textWidth('2×8 each', fs)) + .8 * fs : 0;
    const memGap = prefix ? 1.4 * fs : 0;
    const skipW = textWidth('skip', fs) + .6 * fs;
    const bx0 = pad + memW + memGap, bx1 = W - pad - skipW;
    const ox0 = bx0 + .5 * fs, ox1 = bx1 - 1.6 * fs, rail = bx1 - .8 * fs;
    const cx = (ox0 + ox1) / 2, inner = ox1 - ox0 - .6 * fs;
    const top = wrapText(prefix ? '4 real rows × width 8' : 'P0 P1 + 4 real rows → 6 × 8', fs, W - 2 * pad);
    let y = pad + top.length * lineGap * fs + .9 * fs;
    const [embed] = stackBoxes([{ text: 'embeddings + positions' }], fs, inner, y, 0);
    y = embed.y + embed.h + 1.4 * fs;
    const blocks = [0, 1].map(index => {
      const title = wrapText(`block ${index}: ${prefix ? 'real rows only' : 'all 6 rows'}`, fs, bx1 - bx0 - fs);
      const titleY = y + 1.15 * fs;
      const ops = stackBoxes([{ text: 'LN₁ → Q/K/V' }, { text: attentionText }, { text: '+ residual' }, { text: 'LN₂ → FFN' }, { text: '+ residual' }],
        fs, inner, titleY + (title.length - 1) * lineGap * fs + 1.2 * fs, .8 * fs);
      const last = ops[ops.length - 1];
      const block = { index, y, title, titleY, ops, bottom: last.y + last.h + .6 * fs };
      y = block.bottom + 1.4 * fs;
      return block;
    });
    const [final] = stackBoxes([{ text: 'final LN → vocabulary head' }], fs, inner, y, 0);
    const notes = [
      ...wrapText('gather 4 real predictor rows → [1,\u00a04,\u00a011]', fs, W - 2 * pad),
      ...wrapText('fixed block weights; live activation derivatives', fs, W - 2 * pad)];
    const notesY = final.y + final.h + 1.3 * fs;
    return { pad, top, embed, blocks, final, notes, notesY, bx0, bx1, ox0, ox1, rail, cx, memW,
      height: notesY + (notes.length - 1) * lineGap * fs + .6 * fs };
  }}>
    {({ pad, top, embed, blocks, final, notes, notesY, bx0, bx1, ox0, ox1, rail, cx, memW, fs }) => <g>
      <Label x={pad} y={pad + .95 * fs} lines={top} fill={colors.real} />
      <ArrowLine x1={cx} y1={embed.y + embed.h} x2={cx} y2={blocks[0].y} />
      <rect x={ox0} y={embed.y} width={ox1 - ox0} height={embed.h} fill="#20252d" stroke={colors.real} />
      <BoxText box={embed} cx={cx} fs={fs} />
      {blocks.map(block => <g key={block.index}>
        <rect x={bx0} y={block.y} width={bx1 - bx0} height={block.bottom - block.y} fill="none"
          stroke={block.index === layer ? '#f0f2f5' : '#596374'} strokeWidth={block.index === layer ? 2.4 : 1} />
        <Label x={bx0 + .5 * fs} y={block.titleY} lines={block.title} />
        {block.ops.slice(0, -1).map((op, i) => <ArrowLine key={i} x1={cx} y1={op.y + op.h} x2={cx} y2={block.ops[i + 1].y} head={6} />)}
        {[[0, 2], [2, 4]].map(([from, to]) => {
          const start = from === 0 ? block.ops[0].y - .55 * fs : block.ops[from].y + block.ops[from].h + .4 * fs;
          const end = block.ops[to].y + block.ops[to].h / 2;
          return <g key={from}><path d={`M${cx} ${start}H${rail}V${end}H${ox1 + 8}`} fill="none" stroke={colors.real} strokeWidth="1.4" />
            <polygon points={`${ox1},${end} ${ox1 + 9},${end - 5} ${ox1 + 9},${end + 5}`} fill={colors.real} /></g>;
        })}
        <Label x={bx1 + .3 * fs} y={(block.ops[0].y + block.ops[2].y + block.ops[2].h / 2) / 2 + .35 * fs} fill={colors.real}>skip</Label>
        {block.ops.map((op, i) => <g key={`box${i}`}><rect x={ox0} y={op.y} width={ox1 - ox0} height={op.h} fill="#20252d" stroke="#4a5363" />
          <BoxText box={op} cx={cx} fs={fs} render={withOutputSub} /></g>)}
        {prefix && (() => {
          const attention = block.ops[1];
          const mid = attention.y + attention.h / 2;
          const boxH = 2 * lineGap * fs + .8 * fs;
          return <g>
            <rect x={pad} y={mid - boxH / 2} width={memW} height={boxH} fill="#20252d" stroke={colors.prompt} />
            <Label x={pad + memW / 2} y={mid - boxH / 2 + 1.32 * fs} anchor="middle" fill={colors.prompt}
              lines={[`Kᵖ${'₀₁'[block.index]} / Vᵖ${'₀₁'[block.index]}`, '2×8 each']} />
            <ArrowLine x1={pad + memW} y1={mid} x2={ox0} y2={mid} color={colors.prompt} />
          </g>;
        })()}
        {block.index === 0 && <ArrowLine x1={cx} y1={block.bottom} x2={cx} y2={blocks[1].y} />}
      </g>)}
      <ArrowLine x1={cx} y1={blocks[1].bottom} x2={cx} y2={final.y} />
      <rect x={ox0} y={final.y} width={ox1 - ox0} height={final.h} fill="#20252d" stroke={colors.fixed} />
      <BoxText box={final} cx={cx} fs={fs} />
      <Label x={pad} y={notesY} lines={notes} />
    </g>}
  </Canvas>;
}

export function SoftFullDecoder() {
  const [layer, setLayer] = useState(0);
  const [row, setRow] = useState(1);
  const state = useObservation('/learn-assets/p-tuning-soft-prompt-methods/native-batch.json');
  const trace = state.data?.decoder;
  return <Figure id="P08" caption="The exact random TinyLM model has two full residual blocks, width 8 and vocabulary 11. Two virtual rows travel through every normalization, attention and FFN operation before real logits are gathered.">
    <DecoderDiagram layer={layer} />
    <Controls><Select label="Inspect block" value={layer} options={[[0, 'Block 0'], [1, 'Block 1']]} onChange={value => setLayer(Number(value))} />
      <Range label="Real row" value={row} min={0} max={3} step={1} onChange={setRow} /></Controls>
    <ObservationState state={state} />
    {trace && <Matrix title={`Block ${layer} input for the selected real row: activation and loss derivative`}
      rows={trace.layers[layer].hidden[row + 2].map((value, j) => [value, trace.layers[layer].derivative[row + 2][j]])}
      columns={['h', '∂L/∂h']} rowLabels={trace.layers[layer].hidden[row + 2].map((_, j) => `coord ${j}`)} color={colors.real} />}
    <Operation color={colors.real}>Real row {row} occupies expanded row {row + 2}. At block {layer}, its query reads the two prompt rows and real rows 0–{row}. Heads have shape [1, 2, 6, 4]; the residual stream is [1, 6, 8].</Operation>
    {trace && <Matrix title="Full loss derivative reaching the two input prompt rows"
      rows={trace.prompt_gradient[0].map((value, j) => [value, trace.prompt_gradient[1][j]])}
      columns={['P0', 'P1']} rowLabels={trace.prompt_gradient[0].map((_, j) => `coord ${j}`)} color={colors.prompt} />}
    <p>Prompt derivatives include key/value paths and the virtual rows' own query/FFN paths across blocks. The full prompt-gradient norm is 0.0200727. Intermediate activation derivatives describe different points on the same chain; adding their norms would not give a valid decomposition.</p>
  </Figure>;
}

export function SoftTrainingGeneration() {
  const state = useObservation('decoder.json');
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState('both');
  const observed = state.data?.cases.find(row => row.route === 'input');
  const sequence = observed?.generated_ids[0] || [];
  return <Figure id="P09" caption="Training supplies true earlier tokens and selects explicit predictor labels. The separate saved random-model generation starts from [1, 2], receives no supplied answer and appends its own IDs; no new model runs in this browser.">
    <Lanes label="Real-predictor training convention" rows={[
      { name: 'real input row', values: [1, 2, 3, 4] },
      { name: 'expanded row (m = 2)', values: [2, 3, 4, 5] },
      { name: 'already aligned target', values: ['−100', '−100', selected === 'none' ? '−100' : 4, selected === 'both' ? 5 : '−100'], color: colors.target },
    ]} />
    <Controls><Select label="Inspect selected training targets" value={selected} options={[
      ['both', 'Targets 4 and 5'], ['first', 'Only target 4'], ['none', 'No targets (no defined objective)']]} onChange={setSelected} /></Controls>
    <p>{selected === 'none' ? 'There is no positive target count; this state cannot define the intended mean loss.' : `${selected === 'both' ? 2 : 1} selected predictor rows. These labels must not be shifted again.`}</p>
    <ObservationState state={state} />
    {observed && <><Lanes label="Saved free-generation prefix" rows={[
      { name: 'available prefix', values: sequence.slice(0, 2 + step), color: colors.real },
    ]} /><Arrow>recompute current prefix → select next ID {sequence[2 + step]}</Arrow>
      <Controls><Range label="Generation step" value={step} min={0} max={2} step={1} onChange={setStep} /></Controls>
      <p>Observed full sequence: {vec(sequence)}. This small model uses three fixed steps; the scientific evaluator later handles actual EOS and per-example lengths.</p></>}
  </Figure>;
}
