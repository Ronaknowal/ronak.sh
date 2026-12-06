import { flowNumber as number } from './LessonFlow.jsx';
import './state-space-flow.css';
const colours = {
  input: '#79c5d8',
  parameter: '#e2b55a',
  computed: '#baa1e3',
  ink: '#dedede',
  wire: '#898989',
  credit: '#e99369'
};
function Label({
  x,
  y,
  children,
  role = 'ink',
  anchor = 'start',
  size = 14
}) {
  return <text x={x} y={y} textAnchor={anchor} fill={colours[role]} fontSize={size}>{children}</text>;
}
function Wire({
  points,
  credit = false
}) {
  const end = points.at(-1),
    previous = points.at(-2);
  const angle = Math.atan2(end[1] - previous[1], end[0] - previous[0]);
  const tip = sign => [end[0] - 7 * Math.cos(angle) + sign * 3 * Math.sin(angle), end[1] - 7 * Math.sin(angle) - sign * 3 * Math.cos(angle)];
  return <g fill="none" stroke={credit ? colours.credit : colours.wire} strokeWidth="1.5" strokeDasharray={credit ? '5 4' : undefined}>
    <polyline points={points.map(point => point.join(',')).join(' ')} />
    <polyline points={[tip(-1), end, tip(1)].map(point => point.join(',')).join(' ')} />
  </g>;
}
function Value({
  x,
  y,
  value,
  role = 'computed',
  radius = 25
}) {
  const strokes = {
    '⊕': 'M -11,0 H 11 M 0,-11 V 11',
    '⊗': 'M -8,-8 L 8,8 M -8,8 L 8,-8',
    '−': 'M -11,0 H 11'
  }[value];
  return <g><circle cx={x} cy={y} r={radius} fill="none" stroke={colours[role]} />
    {strokes ? <path d={strokes} transform={`translate(${x} ${y})`} stroke={colours[role]} strokeWidth="1.8" fill="none" />
      : <Label x={x} y={y + 5} role={role} anchor="middle">{typeof value === 'number' ? fit(value) : value}</Label>}
  </g>;
}
function Operation({
  x,
  y,
  text,
  width = 78,
  height = 32
}) {
  return <g><rect x={x} y={y} width={width} height={height} rx="5" fill="none" stroke={colours.ink} /><Label x={x + width / 2} y={y + height / 2 + 5} anchor="middle">{text}</Label></g>;
}
function Cells({
  x,
  y,
  values,
  role = 'computed',
  cell = 43,
  selected
}) {
  return <g>{values.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`}>
    <rect x={x + j * cell} y={y + i * cell} width={cell} height={cell} fill="rgba(220,220,220,.035)" stroke={colours[role]} strokeWidth="1" />
    <Label x={x + (j + .5) * cell} y={y + (i + .5) * cell + 5} role={role} anchor="middle" size={13}>{typeof value === 'number' ? fit(value, Math.max(4, Math.floor((cell - 3) / 7.8))) : value}</Label>
  </g>))}
  {selected && <rect x={x + selected[1] * cell} y={y + selected[0] * cell} width={cell} height={cell} fill="none" stroke={colours.ink} strokeWidth="3" />}</g>;
}
function Drawing({
  name,
  height,
  label,
  children,
  caption,
  width = 360
}) {
  return <figure className="state-flow-drawing" data-figure={`state-space-${name}`}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>{children}</svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
export { Drawing as StateDrawing, Label as StateLabel, Wire as StateWire, Cells as StateCells, Operation as StateOperation, Value as StateValue };
export function StateRetentionDrawing({
  previous = 1,
  input = 0,
  retention = .8,
  writeFraction = 1 - retention,
  step = 1,
  title = `Step ${step}: keep, write, then add`
}) {
  const carried = retention * previous,
    written = writeFraction * input;
  return <Drawing name="retention" height={400} label={`${title}. Kept old memory ${number(carried)} and new write ${number(written)} add to ${number(carried + written)}.`}>
    <Label x={12} y={20}>{title}</Label>
    <Label x={12} y={55} role="input">old summary</Label><Label x={226} y={55} role="input">new reading</Label>
    <Value x={69} y={93} value={previous} role="input" /><Value x={286} y={93} value={input} role="input" />
    <Wire points={[[69, 118], [69, 151]]} /><Wire points={[[286, 118], [286, 151]]} />
    <Operation x={22} y={151} width={94} text={`× ${number(retention, 3)}`} /><Operation x={239} y={151} width={94} text={`× ${number(writeFraction, 3)}`} />
    <Label x={89} y={209}>kept</Label><Label x={211} y={209}>written</Label>
    <Wire points={[[69, 183], [69, 235]]} /><Wire points={[[286, 183], [286, 235]]} />
    <Value x={69} y={260} value={carried} /><Value x={286} y={260} value={written} />
    <Wire points={[[69, 285], [69, 320], [155, 320]]} /><Wire points={[[286, 285], [286, 320], [205, 320]]} />
    <Value x={180} y={320} value="⊕" role="ink" />
    <Wire points={[[180, 345], [180, 372]]} /><Label x={180} y={395} role="computed" anchor="middle">new summary {number(carried + written)}</Label>
  </Drawing>;
}
export function StatePathsDrawing({
  read = 2,
  direct = .25
}) {
  const state = .5 * 1 + 1 * 3,
    output = read * state + direct * 3;
  return <Drawing name="four-jobs" height={659} label={`Advance half of old state one, write input three, read new state ${state} with coefficient ${number(read)}, and add direct input ${number(direct * 3)} to produce ${number(output)}.`}>
    <Label x={12} y={20}>Advance / write / read / direct</Label>
    <Value x={66} y={84} value={1} role="input" /><Label x={12} y={48} role="input">old state</Label>
    <Value x={245} y={84} value={3} role="input" /><Label x={220} y={48} role="input">input</Label>
    <Wire points={[[66, 109], [66, 135]]} /><Wire points={[[245, 109], [245, 135]]} />
    <Operation x={25} y={135} text="× 0.5" /><Operation x={206} y={135} text="× 1" />
    <Label x={112} y={156} role="parameter">advance</Label><Label x={291} y={156} role="parameter">write</Label>
    <Wire points={[[66, 167], [66, 240], [155, 240]]} /><Wire points={[[245, 167], [245, 240], [205, 240]]} />
    <Value x={180} y={240} value="⊕" role="ink" />
    <Wire points={[[180, 265], [180, 298]]} /><Value x={180} y={323} value={state} /><Label x={218} y={328} role="computed">new state</Label>
    <Wire points={[[155, 323], [15, 323]]} /><Label x={12} y={349}>carry to</Label><Label x={12} y={369}>next step</Label>
    <Wire points={[[180, 348], [180, 385]]} /><Operation x={141} y={385} text={`× ${number(read, 2)}`} />
    <Label x={98} y={406} role="parameter">read</Label>
    <Wire points={[[270, 84], [344, 84], [344, 411], [302, 411], [302, 437]]} /><Operation x={263} y={437} text={`× ${number(direct, 2)}`} />
    <Label x={207} y={458} role="parameter">direct</Label>
    <Wire points={[[180, 417], [180, 519]]} /><Wire points={[[302, 469], [302, 544], [205, 544]]} />
    <Value x={180} y={544} value="⊕" role="ink" />
    <Wire points={[[180, 569], [180, 596]]} /><Value x={180} y={621} value={output} /><Label x={66} y={626} role="computed">output y</Label>
  </Drawing>;
}
export function StateMatrixWriteDrawing({
  old = [[2, 1], [0, 0]],
  decay = .5,
  write = [0, 1],
  values = [3, -1],
  read = [1, 1],
  outputs,
  position
}) {
  const retained = old.map(row => row.map(value => decay * value));
  const incoming = write.map(weight => values.map(value => weight * value));
  const state = retained.map((row, i) => row.map((value, j) => value + incoming[i][j]));
  const output = values.map((_, j) => read.reduce((sum, weight, i) => sum + weight * state[i][j], 0));
  return <Drawing name="matrix-write" height={outputs ? 850 : 664} label={`Two memory rows by two value columns. The old memory is multiplied by ${number(decay)}. The write column beside the new-write grid and the value row above it multiply: each cell is its row weight times its column value. The kept memory and the new write add cell by cell into the new memory. Reading with weights ${read.map(value => number(value)).join(' and ')} gives output ${output.map(value => number(value)).join(', ')}.`}>
    <Label x={12} y={20}>Rows are memory; columns are values</Label>
    <Label x={12} y={52} role="input">old S</Label><Cells x={12} y={62} cell={54} values={old} role="input" />
    <Wire points={[[120, 116], [138, 116]]} /><Operation x={138} y={100} width={66} text={`× ${number(decay, 2)}`} /><Wire points={[[204, 116], [225, 116]]} />
    <Label x={225} y={52} role="computed">kept</Label><Cells x={225} y={62} cell={54} values={retained} />
    <Label x={136} y={244} role="input">value v</Label><Cells x={225} y={212} cell={54} values={[values]} role="input" />
    <Label x={60} y={334} role="parameter">write b</Label><Cells x={146} y={282} cell={54} values={write.map(value => [value])} role="parameter" />
    <Cells x={225} y={282} cell={54} values={incoming} />
    <Label x={12} y={372} role="computed">each cell</Label><Label x={12} y={392} role="computed">is b × v</Label>
    <Wire points={[[333, 116], [347, 116], [347, 443], [304, 443]]} /><Wire points={[[279, 390], [279, 418]]} />
    <Value x={279} y={443} value="⊕" role="ink" />
    <Label x={134} y={482} role="computed">new S</Label><Wire points={[[254, 443], [120, 443]]} /><Cells x={12} y={416} cell={54} values={state} />
    <Wire points={[[66, 524], [66, 548]]} /><Operation x={12} y={548} width={108} text="c × S" />
    <Cells x={168} y={537} cell={54} values={[read]} role="parameter" /><Wire points={[[168, 564], [120, 564]]} /><Label x={288} y={569} role="parameter">read c</Label>
    <Wire points={[[66, 580], [66, 604]]} /><Cells x={12} y={604} cell={54} values={[output]} /><Label x={136} y={636} role="computed">output y</Label>
    {outputs && <><Label x={12} y={694}>Output at every position</Label>
      {outputs.map((_, i) => <Label key={i} x={42 + 60 * i} y={718} anchor="middle">{i}</Label>)}
      <Cells x={12} y={726} cell={60} values={[0, 1].map(j => outputs.map(row => row[j]))} />
      <rect x={12 + 60 * position} y="726" width="60" height="120" fill="none" stroke={colours.ink} strokeWidth="3" /></>}
  </Drawing>;
}
export function StateVectorDrawing() {
  return <Drawing name="vector-anatomy" height={1127} label="Separate operands feed every multiplication: A-bar times old state gives half and 1.6; B-bar times input three gives three and zero. These vectors add into 3.5 and 1.6; independent read row two minus one dots that new vector into 5.4.">
    <Label x={12} y={22}>Two coordinates; operands stay separate</Label>
    <Label x={12} y={56} role="parameter">A-bar: 2 × 2</Label><Cells x={12} y={76} values={[[.5, 0], [0, .8]]} role="parameter" />
    <Label x={237} y={56} role="input">old h: 2 × 1</Label><Cells x={279} y={76} values={[[1], [2]]} role="input" />
    <Wire points={[[55, 162], [55, 218], [141, 218]]} /><Wire points={[[300, 162], [300, 218], [237, 218]]} />
    <Operation x={141} y={202} text="A-bar × h" width={96} />
    <Wire points={[[189, 234], [189, 267]]} /><Cells x={168} y={267} values={[[.5], [1.6]]} />
    <Label x={12} y={296} role="computed">carried vector</Label>
    <Wire points={[[211, 310], [347, 310], [347, 763], [207, 763]]} />
    <Label x={12} y={399} role="parameter">B-bar: 2 × 1</Label><Cells x={12} y={419} values={[[1], [0]]} role="parameter" />
    <Label x={252} y={399} role="input">input u</Label><Cells x={279} y={419} values={[[3]]} role="input" />
    <Wire points={[[34, 505], [34, 550], [141, 550]]} /><Wire points={[[300, 462], [300, 550], [237, 550]]} />
    <Operation x={141} y={534} text="B-bar × u" width={96} />
    <Wire points={[[189, 566], [189, 603]]} /><Cells x={168} y={603} values={[[3], [0]]} />
    <Label x={12} y={631} role="computed">written vector</Label>
    <Wire points={[[189, 689], [189, 718], [180, 718], [180, 738]]} /><Value x={180} y={763} value="⊕" role="ink" />
    <Wire points={[[180, 788], [180, 823]]} /><Cells x={159} y={823} values={[[3.5], [1.6]]} />
    <Label x={12} y={851} role="computed">new h</Label>
    <Label x={12} y={947} role="parameter">read C: 1 × 2</Label><Cells x={12} y={968} values={[[2, -1]]} role="parameter" />
    <Wire points={[[180, 909], [180, 984]]} /><Wire points={[[98, 989], [119, 989], [119, 1000], [141, 1000]]} />
    <Operation x={141} y={984} width={78} text="dot" />
    <Wire points={[[180, 1016], [180, 1054]]} /><Value x={180} y={1079} value={5.4} />
    <Label x={12} y={1120}>Output 7 − 1.6; reading does not change h.</Label>
  </Drawing>;
}
export function StateReachDrawing() {
  return <Drawing name="reach-read" height={362} label="Input reaches only state coordinate zero. Independent coordinate one has no write or read path. Changing that hidden coordinate does not change the output.">
    <Label x={12} y={22}>What can enter, and what can be seen?</Label>
    <Value x={54} y={83} value="u" role="input" /><Value x={204} y={83} value="h₀" /><Value x={204} y={226} value="h₁" />
    <Wire points={[[79, 83], [179, 83]]} /><Label x={94} y={68} role="parameter">write 1</Label>
    <Wire points={[[229, 83], [320, 83], [320, 245]]} /><Value x={320} y={270} value="y" />
    <Label x={252} y={118} role="parameter">read 1</Label>
    <path d="M 54,108 V 226 H 175 M 229,226 H 290 V 254" stroke="#8a8a8a" fill="none" strokeDasharray="4 5" />
    <path d="M 108,219 L 122,233 M 108,233 L 122,219 M 253,219 L 267,233 M 253,233 L 267,219" stroke="#dedede" strokeWidth="2" fill="none" />
    <Label x={82} y={258} role="parameter">write 0</Label><Label x={222} y={282} role="parameter">read 0</Label>
    <Label x={12} y={340}>Nothing reaches h₁, and y never sees it.</Label>
  </Drawing>;
}
export function StateHeldDrawing({
  interval = 1,
  input = 1,
  rate = -1,
  bilinear = false
}) {
  const exactAt = time => rate === 0 ? time * input : Math.expm1(rate * time) / rate * input;
  const bilinearAt = time => time * input / (1 - time * rate / 2);
  const scaleX = 270 / 3,
    top = bilinear ? 108 : 78,
    height = 210,
    base = top + height;
  // The axis is tight around both curves and moves only between round limits.
  const largest = Math.max(exactAt(3), bilinear ? bilinearAt(3) : 0);
  const limit = [.2, .5, 1, 1.5, 2, 3, 4, 6].find(value => value >= largest - 1e-9);
  const times = Array.from({
    length: 61
  }, (_, i) => i / 20);
  const at = (time, value) => `${52 + scaleX * time},${base - height * value / limit}`;
  const sampled = [52 + scaleX * interval, base - height * exactAt(interval) / limit],
    approximate = base - height * bilinearAt(interval) / limit;
  return <Drawing name={bilinear ? 'sampling-comparison' : 'held-input'} height={base + 74} label={`The input is held at ${number(input)} and the memory starts at zero. After ${number(interval)} time ${interval === 1 ? 'unit' : 'units'} the exact memory is ${number(exactAt(interval))}${bilinear ? ` and the bilinear rule gives ${number(bilinearAt(interval))}` : ''}. The horizontal axis is elapsed time, not a step number.`}>
    <Label x={12} y={21}>Input held at {number(input)}; memory starts at 0</Label>
    <circle cx="22" cy="43" r="8" fill="none" stroke={colours.computed} strokeWidth="2.5" /><Label x={40} y={48} role="computed">{bilinear ? 'exact hold, solid curve' : 'memory after the interval'}</Label>
    {bilinear && <><rect x="18" y="66" width="8" height="8" fill={colours.ink} /><Label x={40} y={75}>bilinear rule, dashed curve</Label></>}
    <path d={`M 52,${top - 8} V ${base} H 332`} fill="none" stroke={colours.wire} />
    {[0, 1, 2, 3].map(t => <g key={t}><line x1={52 + scaleX * t} x2={52 + scaleX * t} y1={base - 4} y2={base + 4} stroke={colours.wire} /><Label x={52 + scaleX * t} y={base + 22} anchor="middle">{t}</Label></g>)}
    {[0, .5, 1].map(fraction => <g key={fraction}><line x1="48" x2="56" y1={base - height * fraction} y2={base - height * fraction} stroke={colours.wire} /><Label x={42} y={base - height * fraction + 5} anchor="end">{number(limit * fraction, 2)}</Label></g>)}
    <polyline points={times.map(t => at(t, exactAt(t))).join(' ')} fill="none" stroke={colours.computed} strokeWidth="2" />
    {bilinear && <polyline points={times.map(t => at(t, bilinearAt(t))).join(' ')} fill="none" stroke={colours.ink} strokeWidth="1.5" strokeDasharray="5 4" />}
    <path d={`M ${sampled[0]},${sampled[1]} V ${base}`} stroke={colours.wire} fill="none" strokeDasharray="4 4" />
    <circle cx={sampled[0]} cy={sampled[1]} r="8" fill="none" stroke={colours.computed} strokeWidth="2.5" />
    {bilinear && <rect x={sampled[0] - 4} y={approximate - 4} width="8" height="8" fill={colours.ink} />}
    <Label x={187} y={base + 44} anchor="middle">elapsed time Δ</Label>
    <Label x={12} y={base + 67}>Now at Δ = {number(interval)}</Label>
  </Drawing>;
}
export function StateIntegralDrawing() {
  return <Drawing name="held-integral" height={384} label="Three equally spaced input contributions are born during one held interval. The first evolves for the whole interval, the second for half of it and the last for none of it. Summing all such contributions gives the integrated write.">
    <Label x={12} y={22}>Earlier writes decay for longer</Label>
    {['start', 'middle', 'end'].map((name, i) => <Label key={name} x={58 + 122 * i} y={54} anchor="middle">{name}</Label>)}
    {[0, 1, 2].map(index => <g key={index}>
      {index < 2 && <line x1={81 + index * 122} x2={157 + index * 122} y1="92" y2="92" stroke={colours.wire} />}
      <Value x={58 + index * 122} y={92} value="B u" role="input" radius={23} />
      <Wire points={[[58 + index * 122, 115], [58 + index * 122, 172]]} />
      <Operation x={10 + index * 122} y={172} width={96} text={['× exp(AΔ)', '× exp(AΔ/2)', '× 1'][index]} />
    </g>)}
    <Wire points={[[58, 204], [58, 265], [155, 265]]} /><Wire points={[[180, 204], [180, 240]]} /><Wire points={[[302, 204], [302, 265], [205, 265]]} />
    <Value x={180} y={265} value="⊕" role="ink" />
    <Wire points={[[180, 290], [180, 318]]} /><Label x={180} y={338} role="computed" anchor="middle">write over the whole interval</Label>
    <Label x={12} y={370}>The exact rule adds every instant.</Label>
  </Drawing>;
}
export function StateBlockExponentialDrawing() {
  return <Drawing name="block-exponential" height={358} label="The upper left rate block A and upper right write block B enter one lifted exponential. Its output's upper blocks are the discrete transition and integrated write. Bottom blocks are zero and identity.">
    <Label x={12} y={21}>One lifted matrix, both coefficients</Label>
    <Cells x={15} y={51} cell={44} role="parameter" values={[["A₀₀", "A₀₁", "B₀"], ["A₁₀", "A₁₁", "B₁"], [0, 0, 0]]} />
    <Wire points={[[81, 183], [81, 217]]} /><Operation x={27} y={217} width={108} text="exp(Δ × ·)" />
    <Wire points={[[135, 233], [181, 233], [181, 180], [210, 180]]} />
    <Cells x={210} y={137} cell={44} values={[["Ā₀₀", "Ā₀₁", "B̄₀"], ["Ā₁₀", "Ā₁₁", "B̄₁"], [0, 0, 1]]} />
    <Label x={12} y={300}>Upper left: advance. Upper right: write.</Label>
    <Label x={12} y={332}>A = 0 is allowed; no inverse of A appears.</Label>
  </Drawing>;
}
export function StateOutputRoutesDrawing() {
  return <Drawing name="output-routes" height={355} label="Initial memory advances independently; input history convolves with strictly proper taps; current input uses the direct path. All three contribute once to output.">
    <Label x={12} y={22}>Three separate contributions to y</Label>
    <Cells x={12} y={52} values={[["h₋₁"]]} role="input" /><Cells x={145} y={52} values={[["u past"]]} role="input" cell={63} /><Cells x={281} y={52} values={[["u now"]]} role="input" cell={63} />
    <Wire points={[[34, 95], [34, 135]]} /><Wire points={[[176, 115], [176, 135]]} /><Wire points={[[312, 115], [312, 135]]} />
    <Operation x={5} y={135} width={112} text="C Āᵗ⁺¹ h₋₁" /><Operation x={135} y={135} width={95} text="kernel × u" /><Operation x={279} y={135} width={68} text="D × u" />
    <Wire points={[[61, 167], [61, 241], [152, 241]]} /><Wire points={[[182, 167], [182, 216]]} /><Wire points={[[313, 167], [313, 241], [207, 241]]} />
    <Value x={180} y={241} value="⊕" role="ink" /><Wire points={[[180, 266], [180, 302]]} /><Value x={180} y={327} value="y" />
  </Drawing>;
}
export function StateImpulseDrawing({
  inputs = [2, 0, 1, 0],
  retention = .5,
  selected = 2
}) {
  const rows = inputs.map((_, output) => inputs.map((input, birth) => birth > output ? '—' : input * retention ** (output - birth)));
  return <Drawing name="impulse-triangle" height={409} label="Rows are output positions and columns are input positions. Future inputs have no path to earlier outputs. Each column fades down the triangle; rows add into outputs.">
    <Label x={12} y={22}>One input travels down its column</Label>
    <Label x={12} y={97} role="input">input</Label>
    {inputs.map((_, i) => <Label key={i} x={105.5 + 53 * i} y={58} anchor="middle">{i}</Label>)}
    <Cells x={79} y={68} values={[inputs]} cell={53} role="input" />
    {inputs.map((_, i) => <Wire key={i} points={[[105.5 + 53 * i, 121], [105.5 + 53 * i, 154]]} />)}
    <Cells x={79} y={160} values={rows} cell={53} />
    <rect x="79" y={160 + 53 * selected} width="212" height="53" fill="none" stroke={colours.ink} strokeWidth="3" />
    {inputs.map((_, i) => <Label key={i} x={12} y={191 + 53 * i}>out {i}</Label>)}
    <Label x={12} y={400}>— has not arrived yet; 0 did arrive.</Label>
  </Drawing>;
}
export function StateOscillatorDrawing({
  damping = .2,
  frequency = 2,
  interval = .25
}) {
  const angle = frequency * interval,
    radius = Math.exp(-damping * interval);
  const next = [radius * Math.cos(angle), radius * Math.sin(angle)];
  return <Drawing name="rotating-state" height={346} label={`Equal horizontal and vertical scales. The old coordinate pair (1, 0) turns by ${number(angle)} radians and its length becomes ${number(radius)}.`}>
    <Label x={12} y={22}>A two-number memory turns and shrinks</Label>
    <path d="M 20,172 H 340 M 140,48 V 296" fill="none" stroke={colours.wire} />
    <circle cx="140" cy="172" r="100" fill="none" stroke="#777" strokeDasharray="4 5" />
    <line x1="140" y1="172" x2="240" y2="172" stroke={colours.input} strokeWidth="3" /><circle cx="240" cy="172" r="4" fill={colours.input} />
    <Label x={254} y={160} role="input">old (1, 0)</Label>
    <line x1="140" y1="172" x2={140 + 100 * next[0]} y2={172 - 100 * next[1]} stroke={colours.computed} strokeWidth="3" />
    <circle cx={140 + 100 * next[0]} cy={172 - 100 * next[1]} r="5" fill={colours.computed} />
    <Label x={330} y={194}>x</Label><Label x={150} y={60}>y</Label>
    <Label x={12} y={331} role="computed">new ({next.map(value => number(value, 3)).join(', ')}); length {number(radius, 3)}</Label>
  </Drawing>;
}
export function fit(value, limit = 6) {
  if (Math.abs(value) > 1e-12 && Math.abs(value) < .0005) return '≈0';
  for (let digits = 3; digits > 0; digits -= 1) {
    const text = number(value, digits);
    if (text.length <= limit) return text;
  }
  return number(value, 0);
}
