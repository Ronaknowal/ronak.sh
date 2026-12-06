import { flowNumber as number } from './LessonFlow.jsx';
import { fit, StateDrawing as Drawing, StateLabel as Label, StateWire as Wire, StateCells as Cells, StateOperation as Operation, StateValue as Value } from './StateSpaceDrawings.jsx';

// Cutaways always retain the array axes. Three displayed channels are a
// representative slice, not an assertion that the model width is three.
function Features({
  x = 114,
  y,
  name,
  role = 'computed',
  width = 3
}) {
  return <><Label x={12} y={y - 14} role={role}>{name}</Label>
    <Cells x={x} y={y} cell={44} role={role} values={[Array.from({
      length: width
    }, (_, i) => `f${i}`)]} />
  </>;
}
export function StateScanDrawing() {
  return <Drawing name="affine-scan" height={626} label="Two successive affine memory updates are combined without knowing their incoming state. Advance coefficients multiply, and the first write advances before the second is added. Four updates then combine in pairs without changing temporal order.">
    <Label x={12} y={22}>Combine updates; keep their order in time</Label>
    <Value x={54} y={83} value="h" role="input" /><Wire points={[[79, 83], [104, 83]]} />
    <Operation x={104} y={67} width={124} text="× 0.5, then + 1" />
    <Wire points={[[228, 83], [247, 83]]} /><Value x={272} y={83} value="h′" />
    <Wire points={[[272, 108], [272, 162]]} /><Operation x={204} y={162} width={136} text="× 0.2, then + 3" />
    <Wire points={[[272, 194], [272, 233]]} /><Value x={272} y={258} value="h″" />
    <Label x={12} y={181}>the first write, 1,</Label><Label x={12} y={203}>becomes 0.2</Label>
    <Label x={12} y={315}>One summary: × 0.1, then + 3.2</Label>
    <Cells x={12} y={351} cell={72} values={[["0.5, 1", "0.2, 3", "0.8, 2", "0.3, 4"]]} role="parameter" />
    <Label x={156} y={452} anchor="middle">neighbours pair up</Label>
    <Wire points={[[60, 423], [60, 490]]} /><Wire points={[[252, 423], [252, 490]]} />
    <Operation x={12} y={490} width={96} text="first pair" /><Operation x={202} y={490} width={100} text="second pair" />
    <Wire points={[[60, 522], [60, 557], [107, 557]]} /><Wire points={[[252, 522], [252, 557], [205, 557]]} />
    <Operation x={107} y={541} width={98} text="combine" />
    <Label x={12} y={612}>Every ordered prefix is still available.</Label>
  </Drawing>;
}
export function StateSSDFactorDrawing({
  influence
}) {
  const full = influence || [[1, 0, 0, 0], [.5, 1, 0, 0], [0, .25, 1, 0], [.2, .4, -.8, -1]];
  const values = full.slice(0, 4).map(row => row.slice(0, 4));
  return <Drawing name="ssd-influence" height={668} label="A causal influence matrix has output positions down its rows and input positions across its columns. Each allowed entry multiplies a signed read-write inner product by every later decay. Entries for future inputs are zero.">
    <Label x={12} y={22}>Write at j; advance; read at i</Label>
    <Label x={12} y={56} role="computed">write bⱼ</Label><Cells x={12} y={68} cell={56} values={[["b₀"], ["b₁"]]} />
    <Label x={329} y={56} role="computed" anchor="end">read cᵢ</Label><Cells x={273} y={68} cell={56} values={[["c₀"], ["c₁"]]} />
    <Wire points={[[68, 124], [135, 124]]} /><Wire points={[[273, 124], [225, 124]]} />
    <Operation x={135} y={108} width={90} text="c · b" />
    <Wire points={[[180, 140], [180, 212]]} /><Operation x={106} y={212} width={148} text="× later decays" />
    <Wire points={[[180, 244], [180, 350]]} /><Label x={196} y={284}>one cell</Label>
    <Label x={12} y={316}>input j →</Label><Label x={12} y={344}>out i ↓</Label>
    {values.map((_, i) => <Label key={i} x={101.5 + 57 * i} y={344} anchor="middle">{i}</Label>)}
    <Cells x={73} y={354} cell={57} values={values} />
    {values.map((_, i) => <Label key={i} x={56} y={388 + 57 * i} anchor="end">{i}</Label>)}
    <Label x={12} y={614}>Diagonal: no later decay, so × 1.</Label>
    <Label x={12} y={642}>Multiply each column by its input value.</Label>
  </Drawing>;
}
export function StateSSDChunkDrawing({
  chunk,
  length,
  chunkSize
}) {
  const local = (chunk?.local || [[1, 2], [4.4, 3.8]]).slice(0, 2);
  const incoming = (chunk?.incoming || [[.75, -.25], [1.4, -.3]]).slice(0, 2);
  const total = local.map((row, i) => row.map((value, j) => value + incoming[i][j]));
  const rows = local.length,
    tall = rows * 64,
    top = length ? 92 : 0;
  return <Drawing name="ssd-chunk" height={290 + 2 * tall + top} label={`${length ? `${length} positions are split into chunks of ${chunkSize}; the outlined chunk covers positions ${chunk.start} to ${chunk.stop - 1}. ` : ''}Memory arriving from earlier chunks is advanced and read into one output row per position. Writes inside this chunk give a second set of output rows. Matching cells add into the outputs.`}>
    {length && <ChunkStrip length={length} chunkSize={chunkSize} chunk={chunk} y={34} />}
    <Label x={12} y={22 + top}>{rows === 1 ? 'Output row' : 'First two output rows'} of this chunk</Label>
    <Operation x={12} y={46 + top} width={152} text="earlier memory" /><Operation x={196} y={46 + top} width={152} text="writes in chunk" />
    <Wire points={[[88, 78 + top], [88, 108 + top]]} /><Wire points={[[272, 78 + top], [272, 108 + top]]} />
    <Cells x={24} y={108 + top} cell={64} values={incoming} /><Cells x={208} y={108 + top} cell={64} values={local} />
    <Label x={24} y={132 + tall + top} role="computed">incoming</Label><Label x={336} y={132 + tall + top} role="computed" anchor="end">local</Label>
    <Wire points={[[140, 108 + tall + top], [140, 184 + tall + top], [155, 184 + tall + top]]} /><Wire points={[[220, 108 + tall + top], [220, 184 + tall + top], [205, 184 + tall + top]]} />
    <Value x={180} y={184 + tall + top} value="⊕" role="ink" />
    <Wire points={[[180, 209 + tall + top], [180, 240 + tall + top]]} /><Cells x={116} y={240 + tall + top} cell={64} values={total} />
    <Label x={12} y={278 + tall + top} role="computed">outputs</Label>
    <Label x={12} y={272 + 2 * tall + top}>Rows are positions; columns are values.</Label>
  </Drawing>;
}
export function StateCacheDrawing() {
  return <Drawing name="cache-continuation" height={525} label="A full Mamba1 or Mamba2 continuation carries both short-convolution history and recurrent state to the next token. Resetting a new sequence clears both. State-only continuation omits the local convolution boundary.">
    <Label x={12} y={22}>Carry the whole block boundary</Label>
    <Cells x={16} y={59} cell={51} values={[["t−2", "t−1"], ["x₀", "x₀"], ["x₁", "x₁"]]} />
    <Label x={146} y={86}>local convolution history</Label><Label x={146} y={117}>per channel</Label>
    <Cells x={16} y={253} cell={51} values={[["s₀₀", "s₀₁"], ["s₁₀", "s₁₁"]]} />
    <Label x={146} y={274}>recurrent state</Label><Label x={187} y={334}>channel / head</Label>
    <Wire points={[[118, 135], [335, 135], [335, 416], [249, 416]]} /><Wire points={[[118, 304], [180, 304], [180, 400]]} />
    <Operation x={111} y={400} width={138} text="next-token block" />
    <Wire points={[[180, 432], [180, 472]]} /><Label x={12} y={504}>A new sequence resets both arrays.</Label>
  </Drawing>;
}
export function StateLayerDrawing() {
  return <Drawing name="layer-residual-width" height={883} label="A two-feature input is saved in full and separately normalized. The state-space block expands two features into four, mixes them through time, and projects four back to two. Its update is added to the saved input, not to the normalized input.">
    <Label x={12} y={22}>Save input; return to its width</Label>
    <Cells x={104} y={60} cell={52} values={[["x₀", "x₁"]]} role="input" />
    <Wire points={[[156, 112], [156, 155]]} /><Operation x={100} y={155} width={112} text="normalize" />
    <Wire points={[[208, 86], [337, 86], [337, 765], [205, 765]]} />
    <Label x={222} y={110}>saved input</Label>
    <Wire points={[[156, 187], [156, 234]]} /><Operation x={100} y={234} width={112} text="expand ×2" />
    <Wire points={[[156, 266], [156, 309]]} /><Cells x={52} y={309} cell={52} values={[["u₀", "u₁", "u₂", "u₃"]]} />
    <Label x={12} y={401}>Four channels</Label>
    <Wire points={[[156, 361], [156, 440]]} /><Operation x={72} y={440} width={168} text="state-space block" />
    <Wire points={[[156, 472], [156, 521]]} /><Cells x={52} y={521} cell={52} values={[["m₀", "m₁", "m₂", "m₃"]]} />
    <Wire points={[[156, 573], [156, 616]]} /><Operation x={90} y={616} width={132} text="project 4 → 2" />
    <Wire points={[[156, 648], [156, 681]]} /><Cells x={104} y={681} cell={52} values={[["δ₀", "δ₁"]]} />
    <Wire points={[[130, 733], [130, 765], [155, 765]]} /><Value x={180} y={765} value="⊕" role="ink" />
    <Wire points={[[180, 790], [180, 823]]} /><Cells x={128} y={823} cell={52} values={[["x′₀", "x′₁"]]} />
  </Drawing>;
}
export function StateSSDCarryDrawing({
  chunk
}) {
  const old = chunk?.carry || [[1, .5], [3, -1]],
    own = chunk?.ownFinal || [[-1.2, 2.6], [2.8, .6]];
  const decay = chunk?.totalDecay ?? .2;
  const advanced = old.map(row => row.map(value => value * decay));
  const next = own.map((row, i) => row.map((value, j) => value + advanced[i][j]));
  return <Drawing name="ssd-boundary" height={574} label={`The incoming matrix is multiplied by ${number(decay)}, the product of every decay in the chunk. Separately, all writes made inside the chunk advance to its end. The two matrices add cell by cell into the memory handed to the next chunk.`}>
    <Label x={12} y={22}>Carry every write to the chunk boundary</Label>
    <Label x={12} y={58} role="input">incoming memory</Label><Cells x={12} y={70} cell={64} values={old} role="input" />
    <Wire points={[[140, 134], [204, 134]]} /><Operation x={204} y={118} width={118} text={`× ${fit(decay)}`} />
    <Label x={204} y={84}>all decays</Label><Label x={204} y={104}>in this chunk</Label>
    <Wire points={[[263, 150], [263, 238]]} /><Label x={248} y={228} role="computed" anchor="end">advanced</Label>
    <Cells x={199} y={238} cell={64} values={advanced} />
    <Label x={12} y={228} role="computed">own writes</Label><Cells x={12} y={238} cell={64} values={own} />
    <Wire points={[[76, 366], [76, 400], [145, 400]]} /><Wire points={[[263, 366], [263, 400], [195, 400]]} /><Value x={170} y={400} value="⊕" role="ink" />
    <Wire points={[[170, 425], [170, 438]]} /><Cells x={106} y={438} cell={64} values={next} />
    <Label x={12} y={492} role="computed">to next</Label><Label x={12} y={512} role="computed">chunk</Label>
  </Drawing>;
}
export function StateSystemLedgerDrawing({
  system,
  result,
  selected
}) {
  const columnSum = result.contributions.reduce((sum, row) => sum + row[selected], 0);
  return <Drawing name="system-contributions" height={703} label={`Each row follows one input; each column is one output. Output ${selected} adds its column, ${number(columnSum)}, the starting-memory response ${number(result.initialResponse[selected])} and the direct input ${number(system.direct * system.inputs[selected])}.`}>
    <Label x={12} y={22}>Follow an input row; add an output column</Label>
    <Label x={79} y={48}>output position →</Label>
    {system.inputs.map((_, i) => <Label key={i} x={112.5 + 67 * i} y={76} anchor="middle">{i}</Label>)}
    <Cells x={79} y={86} cell={67} values={result.contributions.map((row, i) => row.map((value, j) => j < i ? '—' : value))} />
    <rect x={79 + 67 * selected} y="86" width="67" height="268" fill="none" stroke="#dedede" strokeWidth="3" />
    {system.inputs.map((_, i) => <Label key={i} x={12} y={124 + i * 67} role="input">input {i}</Label>)}
    <Label x={12} y={392}>Output {selected} adds three parts:</Label>
    <Label x={12} y={426}>column</Label><Label x={140} y={426}>start</Label><Label x={268} y={426}>direct</Label>
    <Cells x={12} y={438} cell={72} values={[[columnSum]]} /><Cells x={140} y={438} cell={72} values={[[result.initialResponse[selected]]]} /><Cells x={268} y={438} cell={72} values={[[system.direct * system.inputs[selected]]]} />
    <Wire points={[[48, 510], [48, 572], [151, 572]]} /><Wire points={[[176, 510], [176, 547]]} /><Wire points={[[304, 510], [304, 572], [201, 572]]} />
    <Value x={176} y={572} value="⊕" role="ink" /><Wire points={[[176, 597], [176, 640]]} />
    <Label x={176} y={668} anchor="middle" role="computed">output {selected}: {number(result.recurrent[selected])}</Label>
  </Drawing>;
}
export function StateEventDrawing({
  settings,
  trace,
  selected = 1
}) {
  return <Drawing name="marked-events" height={48 + trace.length * 108} label="Events in time order. A filled diamond marks a calibration value; a hollow circle is a distraction. The value to remember is always the latest marked one.">
    <Label x={12} y={22}>Which value should survive a distraction?</Label>
    {trace.map((row, i) => {
      const y = 44 + i * 108;
      return <g key={i}>
        <Label x={12} y={y + 32}>event {i}</Label>
        <rect x={90} y={y} width={84} height={53} fill="none" stroke={selected === i ? '#dedede' : '#79c5d8'} strokeWidth={selected === i ? 3 : 1} />
        <Label x={132} y={y + 32} anchor="middle" role="input">{number(row.input)}</Label>
        {settings.marked[i] ? <path d={`M 196,${y + 18} L 205,${y + 27} L 196,${y + 36} L 187,${y + 27} Z`} fill="#79c5d8" /> : <circle cx="196" cy={y + 27} r="8" fill="none" stroke="#79c5d8" strokeWidth="1.5" />}
        <Label x={214} y={y + 32} role="input">{settings.marked[i] ? 'marked' : 'distraction'}</Label>
        <Label x={146} y={y + 80} role="computed">remember {row.target === null ? 'nothing yet' : number(row.target)}</Label>
        {i < trace.length - 1 && <Wire points={[[132, y + 55], [132, y + 106]]} />}
      </g>;
    })}
  </Drawing>;
}
function ChunkStrip({
  length,
  chunkSize,
  chunk,
  y
}) {
  const x = i => 12 + 37 * i + 5 * Math.floor(i / chunkSize);
  return <g><Label x={12} y={y - 12}>Touching boxes form one chunk</Label>
    {Array.from({
      length
    }, (_, i) => <Cells key={i} x={x(i)} y={y} cell={37} values={[[String(i)]]} />)}
    {chunk && <rect x={x(chunk.start)} y={y} width={37 * (chunk.stop - chunk.start)} height="37" fill="none" stroke="#dedede" strokeWidth="3" />}
  </g>;
}
export function StateChunkExtentDrawing({
  result,
  chunkSize
}) {
  const length = result.recurrent.length;
  return <Drawing name="ssd-extent" height={110 + 34 * length} label={`${length} positions in chunks of ${chunkSize}. Output rows: ${result.recurrent.map(row => row.map(value => number(value, 3)).join(' and ')).join('; ')}.`}>
    <ChunkStrip length={length} chunkSize={chunkSize} y={34} />
    <Label x={200} y={100} anchor="end">value 0</Label><Label x={300} y={100} anchor="end">value 1</Label>
    {result.recurrent.map((row, i) => <g key={i}><Label x={12} y={130 + 34 * i}>output {i}</Label><Label x={200} y={130 + 34 * i} role="computed" anchor="end">{number(row[0], 3)}</Label><Label x={300} y={130 + 34 * i} role="computed" anchor="end">{number(row[1], 3)}</Label></g>)}
  </Drawing>;
}
