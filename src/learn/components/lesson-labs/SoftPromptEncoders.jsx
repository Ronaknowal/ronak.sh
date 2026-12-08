import { useState } from 'react';
import { colors, infixLayout } from '../../data/soft-prompt-models.js';
import { Figure, Controls, Select, Range, Check, Canvas, Label, ArrowLine, wrapText, textWidth, Matrix, Lanes, Mask, Bars,
  Operation, Arrow, S, useObservation, ObservationState } from './SoftPromptShared.jsx';

const lineGap = 1.25;
const stages = ['128→32', 'ReLU', '32→32', 'ReLU', '32→128'];

function MlpDrawing({ changed }) {
  return <Canvas label="Each of three latent rows E0, E1, E2 passes through linear 128→32, ReLU, linear 32→32, ReLU and linear 32→128 to its own output row P0, P1, P2. The three matrices are shared across rows, and there is no edge between rows."
    layout={(W, fs) => {
      const pad = .5 * fs;
      const bw = textWidth('32→128', fs) + .9 * fs, bh = 1.9 * fs, gap = 1.1 * fs;
      const names = ['E', ...stages, 'P'];
      const labelW = textWidth('row 0', fs) + .8 * fs;
      const horizontal = pad * 2 + labelW + names.length * bw + (names.length - 1) * gap <= W;
      const head = wrapText('Same three weight matrices in every row; no path from E1 to P0 or P2', fs, W - 2 * pad);
      const foot = wrapText(changed ? 'Only the edited row\'s input changes; shared weights stay fixed' : 'Unedited reference: every row keeps its input', fs, W - 2 * pad);
      const top = pad + head.length * lineGap * fs + .6 * fs;
      const boxes = [];
      if (horizontal) {
        const left = pad + labelW;
        [0, 1, 2].forEach(row => names.forEach((name, k) => boxes.push({ row, k, name,
          x: left + k * (bw + gap), y: top + row * (bh + 1.4 * fs), w: bw, h: bh })));
      } else {
        const colW = (W - 2 * pad - 2 * fs) / 3;
        const w = Math.min(colW, bw + fs);
        [0, 1, 2].forEach(row => names.forEach((name, k) => boxes.push({ row, k, name,
          x: pad + row * (colW + fs) + (colW - w) / 2, y: top + 1.6 * fs + k * (bh + gap * .8), w, h: bh })));
      }
      const bottom = Math.max(...boxes.map(box => box.y + box.h));
      return { pad, head, foot, horizontal, boxes, top, footY: bottom + 1.5 * fs,
        height: bottom + 1.5 * fs + (foot.length - 1) * lineGap * fs + .6 * fs };
    }}>
    {({ pad, head, foot, horizontal, boxes, top, footY, fs }) => {
      const tone = row => changed && row === 1 ? colors.prompt : colors.fixed;
      return <g>
        <Label x={pad} y={pad + .95 * fs} lines={head} />
        {!horizontal && [0, 1, 2].map(row => { const box = boxes.find(b => b.row === row && b.k === 0);
          return <Label key={row} x={box.x + box.w / 2} y={top + .9 * fs} anchor="middle" fill={tone(row)}>row {row}</Label>; })}
        {horizontal && [0, 1, 2].map(row => { const box = boxes.find(b => b.row === row && b.k === 0);
          return <Label key={row} x={pad} y={box.y + box.h / 2 + .35 * fs} fill={tone(row)}>row {row}</Label>; })}
        {boxes.filter(box => box.k > 0).map(box => { const prev = boxes.find(b => b.row === box.row && b.k === box.k - 1);
          return horizontal ? <ArrowLine key={`${box.row}-${box.k}`} x1={prev.x + prev.w} y1={prev.y + prev.h / 2} x2={box.x} y2={box.y + box.h / 2} color={tone(box.row)} head={6} />
            : <ArrowLine key={`${box.row}-${box.k}`} x1={prev.x + prev.w / 2} y1={prev.y + prev.h} x2={box.x + box.w / 2} y2={box.y} color={tone(box.row)} head={6} />; })}
        {boxes.map(box => <g key={`b${box.row}-${box.k}`}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#222731" stroke={box.k === 0 || box.k === 6 ? (changed && box.row === 1 ? colors.prompt : colors.real) : tone(box.row)} strokeWidth={changed && box.row === 1 ? 2 : 1.2} />
          <Label x={box.x + box.w / 2} y={box.y + box.h / 2 + .35 * fs} anchor="middle"
            fill={box.k === 0 || box.k === 6 ? colors.real : undefined}>{box.name === 'E' || box.name === 'P' ? `${box.name}${box.row}` : box.name}</Label>
        </g>)}
        <Label x={pad} y={footY} lines={foot} fill={changed ? colors.prompt : '#b6bfcd'} />
      </g>;
    }}
  </Canvas>;
}

export function SoftMlpEncoder() {
  const [changed, setChanged] = useState(false);
  const state = useObservation('encoders.json');
  const result = state.data?.encoders.find(row => row.kind === 'MLP');
  return <Figure id="P14" caption="The native encoder applies the same 128→32→32→128 MLP independently to each of eight latent rows. Three representative lanes show the dependency; the program's separate width-4 example checks the same row independence numerically.">
    <MlpDrawing changed={changed} />
    <Controls><Check label="Precomputed edit: latent row 1, coordinate 0 += 0.25" checked={changed} onChange={setChanged} /></Controls>
    <ObservationState state={state} />
    {result && <Bars label="Observed absolute output-row changes in the small example"
      names={['small example row 0', 'small example row 1', 'small example row 2']}
      values={changed ? result.changed_row_absolute_differences : [0, 0, 0]} maximum={.12} color={colors.prompt} />}
    <p>{changed ? 'The saved small-example change is nonzero only at output row 1.' : 'The unedited reference has zero difference at every output row.'} Updating a shared weight is a different operation and can change every row.</p>
  </Figure>;
}

function RecurrentGraph({ layer, position, direction }) {
  return <Canvas label="Two bidirectional recurrent layers over three original rows. In each layer a forward chain runs row 0 to row 2 and a backward chain runs row 2 to row 0; each box carries h and c. At every original row both hidden outputs are joined; the layer 0 joins feed both chains of layer 1, and the layer 1 joins go to the output projection."
    layout={(W, fs) => {
      const pad = .5 * fs;
      const legend = [...wrapText('pink →: forward chain; violet ←: backward chain; each box carries h and c', fs, W - 2 * pad)];
      const labelW = textWidth('L1 ←', fs) + .6 * fs;
      const colW = (W - 2 * pad - labelW) / 3;
      const bw = Math.min(colW * .6, textWidth('row 0', fs) + 1.2 * fs), bh = 1.9 * fs;
      const jw = colW - .6 * fs;
      let y = pad + legend.length * lineGap * fs + .8 * fs;
      const rows = [];
      [0, 1].forEach(current => {
        rows.push({ kind: 'forward', layer: current, y }); y += bh + 1.3 * fs;
        rows.push({ kind: 'backward', layer: current, y }); y += bh + 1.6 * fs;
        rows.push({ kind: 'join', layer: current, y }); y += bh + 1.6 * fs;
      });
      const out = wrapText('layer 1 joins → concatenate → output projection', fs, W - 2 * pad);
      return { pad, legend, labelW, colW, bw, bh, jw, rows, out, outY: y + .2 * fs, height: y + .2 * fs + (out.length - 1) * lineGap * fs + .6 * fs };
    }}>
    {({ pad, legend, labelW, colW, bw, bh, jw, rows, out, outY, fs }) => {
      const left = i => pad + labelW + i * colW;
      const boxX = (kind, i) => kind === 'forward' ? left(i) : kind === 'backward' ? left(i) + colW - bw - .3 * fs : left(i) + (colW - jw) / 2 - .15 * fs;
      const width = kind => kind === 'join' ? jw : bw;
      const tone = kind => kind === 'forward' ? colors.prompt : kind === 'backward' ? colors.key : colors.fixed;
      const find = (kind, current) => rows.find(row => row.kind === kind && row.layer === current);
      const links = [];
      [0, 1].forEach(current => [0, 1, 2].forEach(i => {
        const f = find('forward', current), b = find('backward', current), j = find('join', current);
        const fx = boxX('forward', i) + .3 * bw, bxm = boxX('backward', i) + .7 * bw;
        links.push({ x1: fx, y1: f.y + bh, x2: fx, y2: j.y, color: colors.prompt });
        links.push({ x1: bxm, y1: b.y + bh, x2: bxm, y2: j.y, color: colors.key });
        if (current === 0) {
          const nf = find('forward', 1), nb = find('backward', 1);
          links.push({ x1: fx, y1: j.y + bh, x2: fx, y2: nf.y, color: colors.fixed });
          links.push({ x1: bxm, y1: j.y + bh, x2: bxm, y2: nb.y, color: colors.fixed });
        }
      }));
      return <g>
        <Label x={pad} y={pad + .95 * fs} lines={legend} fill="#b6bfcd" />
        {links.map((link, i) => <ArrowLine key={i} {...link} head={6} width={1.3} />)}
        {rows.map(row => <g key={`${row.kind}${row.layer}`}>
          <Label x={pad} y={row.y + bh / 2 + .35 * fs} fill={tone(row.kind)}>{row.kind === 'join' ? 'join' : `L${row.layer} ${row.kind === 'forward' ? '→' : '←'}`}</Label>
          {row.kind !== 'join' && [0, 1].map(i => row.kind === 'forward'
            ? <ArrowLine key={i} x1={boxX('forward', i) + bw} y1={row.y + bh / 2} x2={boxX('forward', i + 1)} y2={row.y + bh / 2} color={colors.prompt} head={6} />
            : <ArrowLine key={i} x1={boxX('backward', i + 1)} y1={row.y + bh / 2} x2={boxX('backward', i) + bw} y2={row.y + bh / 2} color={colors.key} head={6} />)}
          {[0, 1, 2].map(i => {
            const active = row.kind === direction && row.layer === layer && i === position;
            return <g key={i}><rect x={boxX(row.kind, i)} y={row.y} width={width(row.kind)} height={bh} fill="#222731"
              stroke={active ? '#f4f5f7' : tone(row.kind)} strokeWidth={active ? 3 : 1.2} />
              <Label x={boxX(row.kind, i) + width(row.kind) / 2} y={row.y + bh / 2 + .35 * fs} anchor="middle">
                {row.kind === 'join' ? 'h→ ‖ h←' : `row ${i}`}</Label></g>;
          })}
        </g>)}
        <Label x={pad} y={outY} lines={out} />
      </g>;
    }}
  </Canvas>;
}

export function SoftLstmEncoder() {
  const [layer, setLayer] = useState(0);
  const [position, setPosition] = useState(1);
  const [direction, setDirection] = useState('forward');
  const [changed, setChanged] = useState(false);
  const state = useObservation('encoders.json');
  const result = state.data?.encoders.find(row => row.kind === 'LSTM');
  const chain = result?.gate_traces.find(row => row.layer === layer && row.direction === direction);
  const index = chain?.steps.findIndex(row => row.position === position);
  const cell = chain?.steps[index];
  const previous = index > 0 ? chain.steps[index - 1].cell[0] : [0, 0, 0];
  return <Figure id="P15" caption="The program's two-layer bidirectional example has hidden width 3 per direction. Gate values below inspect its unedited reference. The separate edit toggle displays observed output-row differences, without replacing reference gates with invented changed values.">
    <RecurrentGraph layer={layer} position={position} direction={direction} />
    <Controls><Select label="Recurrent layer" value={layer} options={[[0, 'Layer 0'], [1, 'Layer 1']]} onChange={value => setLayer(Number(value))} />
      <Select label="Traversal" value={direction} options={[['forward', 'Forward 0→1→2'], ['backward', 'Backward 2→1→0']]} onChange={setDirection} />
      <Range label="Original position" value={position} min={0} max={2} step={1} onChange={setPosition} /></Controls>
    <ObservationState state={state} />
    {cell && <Matrix title="Selected box: c′ = f ⊙ c + i ⊙ g, h′ = o ⊙ tanh(c′)" label="One recurrent step at the selected box"
      rows={[previous, cell.f[0], cell.g[0], cell.i[0], cell.cell[0], cell.o[0], cell.hidden[0]]}
      rowLabels={['old cell c', 'forget gate f', <>g = tanh(<S b="a" s="g" />)</>, 'input gate i', 'next cell c′', 'output gate o', 'hidden h′']}
      rowColors={[colors.key, colors.key, colors.prompt, colors.prompt, colors.value, colors.value, colors.value]} columns={['unit 0', 'unit 1', 'unit 2']} />}
    <Controls><Check label="Precomputed middle-row edit: E[1,0] += 0.25" checked={changed} onChange={setChanged} /></Controls>
    {result && <Bars label="Saved absolute differences by final output row"
      names={['output row 0', 'output row 1', 'output row 2']} maximum={.006}
      values={changed ? result.changed_row_absolute_differences : [0, 0, 0]} color={colors.prompt} />}
    <p>{changed ? 'All three final output rows changed in this example: the two traversal directions carry the edit outward.'
      : 'The reference has zero change. Select the precomputed edit to inspect cross-row dependence.'} A possible recurrent path does not guarantee a nonzero derivative for every set of weights.</p>
  </Figure>;
}

export function SoftMaterialization() {
  const [kind, setKind] = useState('mlp');
  const [view, setView] = useState('training');
  const count = kind === 'mlp' ? 10432 : 80064;
  return <Figure id="P16" caption="Materialization exports the tensor consumed by the base. This flow keeps the inference input; it does not invert the encoder or recover its optimizer state.">
    <Controls><Select label="Encoder" value={kind} options={[['mlp', 'MLP'], ['lstm', 'BiLSTM']]} onChange={setKind} />
      <Select label="State view" value={view} options={[['training', 'Training state'], ['inference', 'Materialized inference']]} onChange={setView} /></Controls>
    {view === 'training' ? <><Operation color={colors.prompt}>8 × 128 latent rows + {kind === 'mlp' ? 'rowwise MLP' : 'BiLSTM'} parameters: {count.toLocaleString('en-US')} trainable numbers</Operation>
      <Arrow color={colors.prompt}><S b="g" s="φ" />(<S b="E" s="φ" />): evaluate the encoder once ↓</Arrow></>
      : <Operation color={colors.fixed}>Encoder absent from the inference path. A separate training checkpoint is kept for resuming.</Operation>}
    <p>Materialized P contains no Adam moments, RNG state or unique reconstruction of the {count.toLocaleString('en-US')} encoder parameters. The native precision caveats are listed in section 10.</p>
    <Matrix title="Materialized prompt shape (entries schematic)" rows={Array.from({ length: 3 }, (_, i) => [`P${i},0`, '…', `P${i},127`])}
      columns={['coord 0', '…', 'coord 127']} rowLabels={['row 0', 'row 1', 'row 2 of 8']} color={colors.prompt} />
    <Arrow>same 8 × 128 values → matching frozen base → same specified inference input</Arrow>
    <Operation>1,024 FP32 values = 4,096 raw payload bytes. Observed flat/materialized-MLP tensor file: 4,216 bytes, excluding configuration and the shared base.</Operation>
  </Figure>;
}

export function SoftInfix() {
  const [insertion, setInsertion] = useState(1);
  const [bidirectional, setBidirectional] = useState(false);
  const layout = infixLayout(insertion, bidirectional);
  return <Figure id="P17" caption="The selected real predictor is original row 1 (‘context’). Inserting soft rows changes its expanded position. The task explicitly attaches a loss to that predictor; an ordinary next-token map across an infix can define a different operation.">
    <Lanes label="Infix construction and causal visibility" rows={[
      { name: 'expanded index', values: layout.tokens.map((_, i) => i), selected: [layout.predictor] },
      { name: 'input identity', values: layout.tokens, colors: layout.tokens.map(token => token[0] === 'P' ? colors.prompt : colors.real) },
      { name: 'visible to selected predictor', values: layout.visible.map(value => value ? 'yes' : 'future ×'), color: colors.target },
    ]} />
    <Lanes label="Original real position to expanded position" rows={[
      { name: 'original real row', values: [0, 1, 2, 3] },
      { name: 'expanded real row', values: layout.map, selected: [1] },
    ]} />
    <Controls reset={() => { setInsertion(1); setBidirectional(false); }}>
      <Range label="Insert two prompt rows before original index" value={insertion} min={0} max={4} step={1} onChange={setInsertion} />
      <Check label="Use bidirectional visibility instead" checked={bidirectional} onChange={setBidirectional} />
    </Controls>
    <output className="soft-result">{layout.promptVisible ? 'A prompt-to-predictor path is allowed.' : 'Both prompt rows are in the future: this selected loss gives exactly zero prompt gradient.'}</output>
    <p>{layout.promptVisible ? 'Allowed dependence can still have a zero numerical derivative for particular weights.' : 'Moving the prompt before the selected predictor restores a possible causal path.'}
      {bidirectional ? ' This is a separately labelled encoder visibility rule, not the causal decoder used in the program.' : ''}</p>
  </Figure>;
}

function TokenHeads({ position }) {
  return <Canvas label="Five hidden token vectors each pass through the same trainable 16-to-3 classifier." layout={(W, fs) => {
    const pad = .5 * fs, col = (W - 2 * pad) / 5;
    const bw = Math.min(col - .4 * fs, textWidth('16 → 3', fs) + .8 * fs);
    const compact = textWidth('token 4', fs) > col - .2 * fs;
    return { pad, col, bw, compact, height: pad + 6.4 * fs + (compact ? 1.4 * fs : 0) };
  }}>
    {({ pad, col, bw, compact, fs }) => <g>
      {[0, 1, 2, 3, 4].map(index => {
        const cx = pad + col * (index + .5);
        const r = .55 * fs, cy = pad + r + 1;
        return <g key={index}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.real} />
          <ArrowLine x1={cx} y1={cy + r} x2={cx} y2={pad + 2.6 * fs} color={colors.real} head={6} />
          <rect x={cx - bw / 2} y={pad + 2.6 * fs} width={bw} height={1.9 * fs} fill="#222731"
            stroke={index === position ? '#f4f5f7' : colors.target} strokeWidth={index === position ? 3 : 1.2} />
          <Label x={cx} y={pad + 3.9 * fs} anchor="middle">16 → 3</Label>
          <Label x={cx} y={pad + 5.8 * fs} anchor="middle">{compact ? index : `token ${index}`}</Label>
        </g>;
      })}
      {compact && <Label x={pad} y={pad + 7.3 * fs} fill="#b6bfcd">token position</Label>}
    </g>}
  </Canvas>;
}

export function SoftTokenHead() {
  const [batch, setBatch] = useState(0);
  const [position, setPosition] = useState(1);
  const state = useObservation('token-head.json');
  const data = state.data;
  const valid = data?.attention_mask[batch];
  return <Figure id="P18" caption="A bidirectional encoder returns one vector per real token, then the same trainable three-class head acts at each position. Prefix K/V enters both encoder layers; special-label exclusion is distinct from padded-key exclusion.">
    <Operation color={colors.prompt}>Layer 0 Kᵖ/Vᵖ → bidirectional attention + residual + FFN</Operation><Arrow>5 real token vectors</Arrow>
    <Operation color={colors.prompt}>Layer 1 Kᵖ/Vᵖ → bidirectional attention + residual + FFN</Operation><Arrow>5 × 16 final vectors</Arrow>
    <TokenHeads position={position} />
    <Controls><Range label="Inspect token position" value={position} min={0} max={4} step={1} onChange={setPosition} /></Controls>
    <ObservationState state={state} />
    {data && <><output className="soft-result">Selected label: {data.labels[batch][position] === -100 ? 'ignored' : data.labels[batch][position]}. Key: {valid[position] ? 'visible context' : 'padding, blocked'}. Exactly 5 supervised positions across both records.</output>
      <Controls><Select label="Batch record" value={batch} options={[[0, 'Record 0'], [1, 'Record 1']]} onChange={value => setBatch(Number(value))} /></Controls>
      <Lanes label="Actual token classifier diagnostic batch" rows={[
        { name: `batch ${batch} input IDs`, values: data.input_ids[batch], selected: [position] },
        { name: 'valid key', values: valid, color: colors.real },
        { name: 'class label', values: data.labels[batch].map(value => value === -100 ? '−100' : value), color: colors.target },
      ]} />
      <p className="soft-small">Bidirectional attention gives every real query the same visible keys:</p>
      <Mask rows={[[...Array(3).fill(true), ...valid.map(Boolean)]]}
        columns={['P0', 'P1', 'P2', 'r0', 'r1', 'r2', 'r3', 'r4']} labels={['any real query']} prefix={3} /></>}
  </Figure>;
}

export function SoftHeadGradient() {
  const [headMoves, setHeadMoves] = useState(true);
  const state = useObservation('token-head.json');
  const native = state.data?.native_bert;
  return <Figure id="P19" caption="The declared diagnostic trains both prefix memory and the classifier. Disabling head updates below is an optimizer-ownership illustration, not a second fitted outcome.">
    <Operation color={colors.target}>Selected token losses → classifier derivatives and hidden-state derivatives</Operation>
    <div className="soft-comparison"><div><Arrow color={colors.target}>direct parameter derivative ↓</Arrow>
      <Operation color={headMoves ? colors.target : colors.fixed}>Classifier: W [16, 3] + bias [3] = 51 values. {headMoves ? 'Included in optimizer.' : 'Excluded from optimizer.'}</Operation></div>
      <div><Arrow color={colors.prompt}>through fixed encoder operations ↓</Arrow>
        <Operation color={colors.prompt}>Prefix [2 layers, 2 K/V, 3 rows, 16 width] = 192 values. Included in optimizer.</Operation></div></div>
    <Arrow>Fixed encoder parameters stay exact; their activation derivatives still transmit the signal.</Arrow>
    <Controls><Check label="Include the classifier in the optimizer" checked={headMoves} onChange={setHeadMoves} /></Controls>
    <output className="soft-result">Selected optimizer budget: {headMoves ? 243 : 192} parameters.</output>
    <ObservationState state={state} />
    {state.data && <p>Saved random-model run: both groups trained for 30 updates. Explicit loss ends at 0.01324659; native loss ends at 0.01131616. {headMoves ? 'These are the declared executed routes.' : 'No quality or loss result is claimed for this head-disabled alternative.'}</p>}
    {native?.first_gradient_norms && <Matrix title="Native first-update gradient norms (saved)" rows={Object.values(native.first_gradient_norms).map(value => [value])}
      rowLabels={Object.keys(native.first_gradient_norms)} columns={['norm']} color={colors.target} />}
  </Figure>;
}
