import './titans-reading-flow.css';

/* Drawing primitives and fixed drawings for the Titans lesson.
 * Every drawing is at most 420 units wide with 16-unit labels; the SVG scales down to the
 * column (never sideways scrolling), so labels stay at 12 CSS px or more at 390 px with a
 * 32 px default font. Sentences live in the prose or a caption, not inside the drawing. */

export const ink = { data: 'var(--titans-data)', computed: 'var(--titans-computed)', parameter: 'var(--titans-parameter)', gradient: 'var(--titans-gradient)', forward: 'var(--titans-forward)', muted: 'var(--titans-muted)', paper: 'var(--titans-paper)', text: 'currentColor' };

const subs = '₀₁₂₃₄₅₆₇₈₉';
export const sub = value => String(value).replace(/\d/g, digit => subs[digit]);
/** Printed numbers: typographic minus, at most `digits` decimals, never "−0". */
export function num(value, digits = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return 'too large';
  if (Math.abs(value) < .5 * 10 ** -digits) return '0';
  if (Math.abs(value) >= 1e4) return value.toExponential(2).replace('e+', 'e').replace(/-/g, '−');
  return Number(value.toFixed(digits)).toString().replace(/-/g, '−');
}
export const vec = (values, digits = 3) => `(${values.map(value => num(value, digits)).join(', ')})`;

export function T({ x, y, children, role, color, anchor = 'start', bold = false }) {
  return <text x={x} y={y} textAnchor={anchor} fill={color || (role ? ink[role] : 'currentColor')} fontWeight={bold ? 600 : undefined}>{children}</text>;
}
export function Box({ x, y, w, h, role = 'forward', dash, fill = 'none', opacity, thick = false, r = 3 }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} stroke={ink[role]} fill={fill} fillOpacity={opacity} strokeWidth={thick ? 3 : 1.4} strokeDasharray={dash} />;
}
/** One cell with centred text. */
export function Cell({ x, y, w = 50, h = 28, role = 'computed', text, textRole, dash, thick, fill = 'none', opacity }) {
  return <g><Box x={x} y={y} w={w} h={h} role={role} dash={dash} thick={thick} fill={fill} opacity={opacity} r={0} />{text !== undefined && text !== '' && <T x={x + w / 2} y={y + h / 2 + 5.5} anchor="middle" role={textRole}>{text}</T>}</g>;
}
/** A grid of printed values; numbers are formatted with `num`. */
export function Grid({ x, y, rows, w = 50, h = 28, role = 'computed', digits = 3, textRole }) {
  return <g>{rows.map((row, i) => row.map((value, j) => <Cell key={`${i}-${j}`} x={x + j * w} y={y + i * h} w={w} h={h} role={role} textRole={textRole} text={typeof value === 'number' ? num(value, digits) : value} />))}</g>;
}
export function Wire({ x1, y1, x2, y2, role = 'forward', dashed = false, width = 1.5 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), bx = x2 - 7 * Math.cos(angle), by = y2 - 7 * Math.sin(angle), color = ink[role] || ink.forward;
  return <g data-wire-role={role}><line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeDasharray={dashed || role === 'gradient' ? '5 4' : undefined} />
    <polygon points={`${x2},${y2} ${bx - 3.6 * Math.sin(angle)},${by + 3.6 * Math.cos(angle)} ${bx + 3.6 * Math.sin(angle)},${by - 3.6 * Math.cos(angle)}`} fill={color} /></g>;
}
export function Route({ points, role = 'forward', dashed = false }) {
  const end = points.at(-1), prior = points.at(-2), color = ink[role] || ink.forward;
  return <g><polyline points={points.slice(0, -1).map(p => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray={dashed || role === 'gradient' ? '5 4' : undefined} /><Wire x1={prior[0]} y1={prior[1]} x2={end[0]} y2={end[1]} role={role} dashed={dashed} /></g>;
}
export function Line({ points, role = 'forward', dash, width = 1.5 }) {
  return <polyline points={points.map(p => p.join(',')).join(' ')} fill="none" stroke={ink[role] || role} strokeWidth={width} strokeDasharray={dash} />;
}
/** An operation box, centred on (x, y). */
export function Op({ x, y, label, w = 34, h = 26, role = 'forward' }) {
  return <g data-operation={label}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="5" stroke={ink[role]} fill={ink.paper} strokeWidth="1.4" /><T x={x} y={y + 5.5} anchor="middle">{label}</T></g>;
}
export function Drawing({ title, width = 420, height, caption, children }) {
  return <figure className="titans-drawing"><svg role="img" aria-label={title} viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem` }}><title>{title}</title>{children}</svg>{caption && <figcaption>{caption}</figcaption>}</figure>;
}

/* ------------------------------------------------------------------ §1 */

function PlacesPanel({ position }) {
  const cell = 34, x = i => 10 + i * cell, older = position - 3, windowStart = position - 3;
  return <Drawing title={`Position ${position}: the recent window holds x${sub(position - 2)} and x${sub(position - 1)}; x${sub(1)} to x${sub(older)} have been written into the fast weights; the prefix is unchanged`} height={244}>
    <T x={10} y={20} bold>Position {position}: x{sub(position)} arrives</T>
    <T x={410} y={20} anchor="end" role="parameter">prefix P: fixed</T>
    {Array.from({ length: position }, (_, i) => <Cell key={i} x={x(i)} y={40} w={cell} h={36} role="data" text={`x${sub(i + 1)}`} thick={i === position - 1} />)}
    <Box x={330} y={40} w={40} h={36} role="parameter" /><T x={350} y={63} anchor="middle" role="parameter">p{sub(1)}</T>
    <Box x={370} y={40} w={40} h={36} role="parameter" /><T x={390} y={63} anchor="middle" role="parameter">p{sub(2)}</T>
    <Line points={[[x(windowStart) + 2, 81], [x(windowStart) + 2, 87], [x(windowStart + 2) - 2, 87], [x(windowStart + 2) - 2, 81]]} role="data" width={2} />
    <T x={x(windowStart + 1)} y={106} anchor="middle" role="data">recent window</T>
    {Array.from({ length: older }, (_, i) => <Wire key={i} x1={x(i) + cell / 2} y1={80} x2={70 + (i - (older - 1) / 2) * 6} y2={146} />)}
    <Route points={[[x(windowStart + 2) + 2, 84], [290, 84], [290, 170], [298, 170]]} role="data" />
    <Wire x1={370} y1={80} x2={370} y2={148} role="parameter" />
    <Op x={350} y={170} w={100} h={40} label="attention" />
    {[0, 1].map(i => [0, 1].map(j => <Cell key={`f${i}${j}`} x={40 + j * 40} y={150 + i * 30} w={40} h={30} role="parameter" fill={ink.parameter} opacity={(position === 7 ? [.18, .45, .3, .1] : [.32, .5, .18, .26])[i * 2 + j]} />))}
    {[0, 1].map(i => [0, 1].map(j => <Cell key={`s${i}${j}`} x={170 + j * 40} y={150 + i * 30} w={40} h={30} role="computed" />))}
    <T x={80} y={232} anchor="middle" role="parameter">{position === 8 ? 'φ (changed)' : 'fast weights φ'}</T>
    <T x={210} y={232} anchor="middle" role="computed">momentum S</T>
  </Drawing>;
}
export function PlacesDrawing() {
  return <><PlacesPanel position={7} /><PlacesPanel position={8} /></>;
}

/* ------------------------------------------------------------------ §2 */

export function WriteDirectionDrawing() {
  const ox = 100, oy = 110, s = 36;
  return <Drawing title="Key (1, 0) points along the first axis, so only the first weight changes; the answer moves from 0 to 1 toward target 2" height={318}>
    <Line points={[[ox - 2 * s, oy], [ox + 2 * s, oy]]} role="muted" width={1} /><Line points={[[ox, oy - 2 * s], [ox, oy + 2 * s]]} role="muted" width={1} />
    <T x={ox + 2 * s + 6} y={oy + 5} role="muted">k{sub(1)} axis</T><T x={ox + 6} y={oy - 2 * s - 2} role="muted">k{sub(2)} axis</T>
    <Wire x1={ox} y1={oy} x2={ox + s} y2={oy} role="data" width={3.5} />
    <T x={ox + s} y={oy - 14} anchor="middle" role="data">k = (1, 0)</T>
    <Cell x={232} y={50} w={64} h={30} role="data" text="k₁ = 1" textRole="data" />
    <Wire x1={298} y1={65} x2={316} y2={65} role="data" />
    <Cell x={318} y={50} w={94} h={30} role="parameter" text="w₁: 0 → 1" textRole="parameter" thick />
    <Cell x={232} y={100} w={64} h={30} role="data" text="k₂ = 0" textRole="data" />
    <Line points={[[298, 115], [318, 115]]} role="muted" dash="2 4" />
    <Cell x={318} y={100} w={94} h={30} role="parameter" text="w₂: 0 → 0" textRole="parameter" />
    <T x={232} y={154} role="muted">k₂ = 0: no gradient</T>
    <T x={20} y={218}>answer to the query (1, 0)</T>
    <Line points={[[60, 280], [360, 280]]} role="muted" width={1} />
    {[0, 1, 2].map(n => <g key={n}><Line points={[[60 + n * 150, 274], [60 + n * 150, 286]]} role="muted" width={1} /><T x={60 + n * 150} y={304} anchor="middle" role="muted">{n}</T></g>)}
    <T x={44} y={256}>old read</T><T x={210} y={256} anchor="middle" role="computed">after one write</T><T x={376} y={256} anchor="end" role="data">target v</T>
    <Wire x1={68} y1={267} x2={201} y2={267} role="computed" />
    <circle cx={60} cy={280} r={6} fill={ink.paper} stroke={ink.computed} strokeWidth="2" />
    <circle cx={210} cy={280} r={6} fill={ink.computed} />
    <polygon points="360,272 368,280 360,288 352,280" fill={ink.data} />
  </Drawing>;
}

/* ------------------------------------------------------------------ §3 */

export function ZeroKeyDrawing() {
  return <Drawing title="A zero key blocks both backward products: residual −10 still gives gradient (0, 0)" height={250}>
    <Cell x={20} y={24} w={80} h={30} role="data" text="k₁ = 0" textRole="data" /><Cell x={110} y={24} w={80} h={30} role="data" text="k₂ = 0" textRole="data" />
    <T x={410} y={45} anchor="end" role="data">target v = 10</T>
    <T x={20} y={84} role="computed">read M(k) = 0, half-loss ½r² = 50</T>
    <Cell x={160} y={98} w={100} h={30} role="gradient" text="r = −10" textRole="gradient" dash="5 4" />
    <Route points={[[160, 113], [90, 113], [90, 148]]} role="gradient" />
    <Route points={[[260, 113], [330, 113], [330, 148]]} role="gradient" />
    <Op x={90} y={163} w={70} label="× k₁" /><Op x={330} y={163} w={70} label="× k₂" />
    <Wire x1={90} y1={176} x2={90} y2={192} role="gradient" /><Wire x1={330} y1={176} x2={330} y2={192} role="gradient" />
    <T x={90} y={210} anchor="middle" role="gradient">g₁ = 0</T><T x={330} y={210} anchor="middle" role="gradient">g₂ = 0</T>
    <T x={210} y={240} anchor="middle" role="muted">no weight receives a step</T>
  </Drawing>;
}

export function SensitivityDrawing() {
  const panel = (y, r, g, loss) => <g>
    <Grid x={20} y={y} rows={[[1, 0], [0, 0]]} w={40} h={34} role="computed" />
    <T x={116} y={y + 40} anchor="middle">×</T>
    <Grid x={132} y={y} rows={r.map(v => [v])} w={40} h={34} role="gradient" textRole="gradient" />
    <T x={190} y={y + 40} anchor="middle">=</T>
    <Grid x={206} y={y} rows={g.map(v => [v])} w={40} h={34} role="gradient" textRole="gradient" />
    <T x={266} y={y + 40} role="computed">½‖r‖² = {loss}</T>
  </g>;
  return <Drawing title="The Jacobian transpose routes residual (1, 0) to gradient (1, 0) and residual (0, 2) to gradient (0, 0)" height={210}>
    <T x={60} y={18} anchor="middle" role="computed">Jᵀ</T><T x={152} y={18} anchor="middle" role="gradient">r</T><T x={226} y={18} anchor="middle" role="gradient">g</T>
    {panel(28, [1, 0], [1, 0], '0.5')}{panel(124, [0, 2], [0, 0], '2')}
  </Drawing>;
}

/** Signed contributions to one write, on one common axis per drawing. */
export function UpdateLedger({ weight, momentum, gradient, rate, retention, decay, title }) {
  const parts = weight.map((w, i) => [retention * momentum[i], -rate * gradient[i], -decay * w]).map(row => [...row, row.reduce((a, b) => a + b, 0)]);
  const scale = Math.max(.5, ...parts.flat().map(Math.abs)), unit = 105 / scale, zero = 220, group = 170, one = weight.length === 1;
  const names = ['ηS', '−θg', '−αw', 'Δw'];
  return <Drawing title={title || 'Retained momentum, fresh step and shrinkage add to the change in each weight'} height={weight.length * group + 6}>
    {parts.map((row, i) => { const y0 = i * group, after = weight[i] + row[3], nextS = row[0] + row[1]; return <g key={i}>
      <T x={10} y={y0 + 18} role="muted">{one ? 'one weight' : `coordinate ${i + 1}`}</T>
      <Line points={[[zero, y0 + 26], [zero, y0 + 140]]} role="muted" width={1} />
      {row.map((c, j) => { const y = y0 + 42 + j * 28, len = c * unit; return <g key={j}>
        <T x={10} y={y + 5} role={j === 2 ? 'parameter' : 'computed'} bold={j === 3}>{names[j]}</T>
        {Math.abs(len) >= 2 ? <Wire x1={zero} y1={y} x2={zero + len} y2={y} role={j === 2 ? 'parameter' : 'computed'} width={j === 3 ? 3 : 2} /> : <circle cx={zero} cy={y} r={3} fill={ink.muted} />}
        <T x={412} y={y + 5} anchor="end" role={j === 2 ? 'parameter' : 'computed'} bold={j === 3}>{num(c)}</T>
      </g>; })}
      <T x={10} y={y0 + 162}>w: {num(weight[i])} → {num(after)}   S: {num(momentum[i])} → {num(nextS)}</T>
    </g>; })}
  </Drawing>;
}

export function ResetDrawing() {
  const rows = [['weights w', 'S′ only', 'initial w₀'], ['momentum S', 'ηS − θg', '0'], ['recent rows', 'kept', 'empty'], ['conv history', 'kept', 'cleared'], ['position, chunk', 'kept', '0']];
  return <Drawing title="One gate at α = 1 changes only w; a new request restores every part of the state" height={238}>
    <T x={226} y={20} anchor="middle" bold>after α = 1</T><T x={358} y={20} anchor="middle" bold>new request</T>
    {rows.map(([name, gate, reset], i) => { const y = 32 + i * 40, kept = gate === 'kept'; return <g key={name}>
      <T x={10} y={y + 24}>{name}</T>
      <Cell x={166} y={y} w={120} h={34} role={kept ? 'muted' : i === 0 ? 'parameter' : 'computed'} dash={kept ? '4 4' : undefined} text={gate} textRole={kept ? 'muted' : undefined} />
      <Cell x={298} y={y} w={120} h={34} role={i === 0 ? 'parameter' : 'computed'} text={reset} thick />
    </g>; })}
  </Drawing>;
}

export function FixedFactorsDrawing() {
  return <Drawing title="Residual factors 0.5, −0.5, −1 and −1.5 over six steps: shrinking, alternating and shrinking, alternating at constant size, growing" height={336}>
    {[.5, -.5, -1, -1.5].map((factor, panel) => {
      const extent = panel === 3 ? 12 : 1, x0 = 10 + (panel % 2) * 210, y0 = 4 + Math.floor(panel / 2) * 166, mid = y0 + 92;
      return <g key={factor}>
        <T x={x0} y={y0 + 16}>factor {num(factor)}: y ±{extent}</T>
        <Line points={[[x0 + 4, mid], [x0 + 196, mid]]} role="muted" width={1} /><Line points={[[x0 + 4, y0 + 30], [x0 + 4, y0 + 154]]} role="muted" width={1} />
        <polyline points={Array.from({ length: 7 }, (_, i) => `${x0 + 4 + i * 31},${mid - factor ** i / extent * 58}`).join(' ')} stroke={ink.computed} strokeWidth="2" fill="none" />
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={x0 + 4 + i * 31} cy={mid - factor ** i / extent * 58} r={3.5} fill={ink.computed} />)}
      </g>; })}
  </Drawing>;
}

/* ------------------------------------------------------------------ §4 */

export function XorDrawing() {
  const c = [210, 150], s = 90, points = [[-1, -1, '+1'], [-1, 1, '−1'], [1, -1, '−1'], [1, 1, '+1']];
  return <Drawing title="Four corners: (1, 1) and (−1, −1) need +1, (1, −1) and (−1, 1) need −1" height={300}>
    <Line points={[[c[0] - 150, c[1]], [c[0] + 150, c[1]]]} role="muted" width={1} /><Line points={[[c[0], 30], [c[0], 270]]} role="muted" width={1} />
    <T x={c[0] + 154} y={c[1] + 5} role="muted">k₁</T><T x={c[0] + 6} y={26} role="muted">k₂</T>
    {points.map(([a, b, label]) => { const x = c[0] + a * s, y = c[1] - b * s, plus = label === '+1'; return <g key={`${a}${b}`}>
      {plus ? <circle cx={x} cy={y} r={8} fill={ink.data} /> : <circle cx={x} cy={y} r={8} fill={ink.paper} stroke={ink.data} strokeWidth="2.5" />}
      <T x={a < 0 ? x - 14 : x + 14} y={y + 5} anchor={a < 0 ? 'end' : 'start'} role="data">{`(${num(a)}, ${num(b)}) → ${label}`}</T>
    </g>; })}
  </Drawing>;
}

export function NonlinearForwardDrawing() {
  return <Drawing title="Forward pass at key (1, 1): W₁k + b₁ gives z = (0, 0, 0), SiLU gives h = (0, 0, 0), and the read is 0" height={290}>
    <T x={60} y={20} anchor="middle" role="parameter">W₁</T><T x={167} y={20} anchor="middle" role="data">k</T><T x={249} y={20} anchor="middle" role="parameter">b₁</T><T x={336} y={20} anchor="middle" role="computed">z</T>
    <Grid x={10} y={28} rows={[[1, -1], [0, 0], [0, 0]]} role="parameter" />
    <T x={126} y={75} anchor="middle">×</T>
    <Grid x={142} y={42} rows={[[1], [1]]} role="data" />
    <T x={208} y={75} anchor="middle">+</T>
    <Grid x={224} y={28} rows={[[0], [0], [0]]} role="parameter" />
    <T x={290} y={75} anchor="middle">=</T>
    <Grid x={306} y={28} rows={[[0], [0], [0]]} w={60} role="computed" />
    <Wire x1={336} y1={114} x2={336} y2={150} /><T x={326} y={138} anchor="end">SiLU</T>
    <T x={384} y={176} anchor="middle" role="computed">h</T>
    <Grid x={306} y={152} rows={[[0], [0], [0]]} w={60} role="computed" />
    <T x={10} y={170} role="parameter">W₂</T>
    <Grid x={10} y={178} rows={[[2, 0, 0]]} role="parameter" />
    <T x={170} y={198} role="parameter">b₂ = 0</T>
    <Wire x1={85} y1={208} x2={150} y2={246} /><Wire x1={304} y1={222} x2={262} y2={246} />
    <T x={206} y={268} anchor="middle" role="computed">M(k) = W₂h + b₂ = 0</T>
  </Drawing>;
}

/* ------------------------------------------------------------------ §5 */

function Row({ x, y, cells, w = 46, h = 28 }) {
  return <g>{cells.map(([text, role], i) => <Cell key={i} x={x + i * w} y={y} w={w} h={h} role={role} textRole={role} text={text} />)}</g>;
}
export function MacDrawing() {
  return <Drawing title="Memory as context: the segment queries the old memory, the retrieved rows join the prefix and segment in attention, and the attention output writes and reads the memory before a gate" height={420}>
    <T x={10} y={18} bold>MAC: memory as context</T>
    <Row x={20} y={36} cells={[['p₁', 'parameter'], ['p₂', 'parameter']]} />
    <T x={60} y={88} role="parameter">prefix</T>
    <Row x={240} y={36} cells={[['x₁', 'data'], ['x₂', 'data'], ['x₃', 'data']]} w={50} />
    <T x={232} y={56} anchor="end" role="data">segment</T>
    <Wire x1={315} y1={66} x2={315} y2={96} role="data" />
    <Op x={315} y={113} w={150} h={30} label="memory, old φ" role="parameter" />
    <Wire x1={315} y1={130} x2={315} y2={156} />
    <Row x={240} y={158} cells={[['h₁', 'computed'], ['h₂', 'computed'], ['h₃', 'computed']]} w={50} />
    <T x={232} y={178} anchor="end" role="computed">retrieved</T>
    <Wire x1={42} y1={66} x2={42} y2={214} role="parameter" />
    <Wire x1={300} y1={188} x2={190} y2={214} role="computed" />
    <Route points={[[392, 50], [410, 50], [410, 200], [325, 200], [325, 214]]} role="data" />
    <Row x={26} y={216} cells={[['p₁', 'parameter'], ['p₂', 'parameter'], ['h₁', 'computed'], ['h₂', 'computed'], ['h₃', 'computed'], ['x₁', 'data'], ['x₂', 'data'], ['x₃', 'data']]} />
    <Wire x1={210} y1={246} x2={210} y2={268} />
    <Op x={210} y={284} w={200} h={30} label="causal attention" />
    <Wire x1={210} y1={300} x2={210} y2={322} />
    <Cell x={190} y={324} w={40} h={28} role="computed" text="y" textRole="computed" />
    <Wire x1={232} y1={338} x2={250} y2={338} role="computed" />
    <Op x={330} y={338} w={160} h={28} label="write φ, read M(y)" role="parameter" />
    <Wire x1={210} y1={354} x2={210} y2={378} role="computed" /><Wire x1={320} y1={354} x2={221} y2={386} role="computed" />
    <circle cx={210} cy={392} r={13} fill={ink.paper} stroke={ink.forward} strokeWidth="1.4" /><T x={210} y={398} anchor="middle">⊗</T>
    <Wire x1={196} y1={392} x2={150} y2={392} /><T x={142} y={397} anchor="end">output</T>
  </Drawing>;
}
export function MagDrawing() {
  return <Drawing title="Memory as gate: the prefix and input together feed a window-attention lane and a neural-memory lane, which run side by side and meet at a coordinate-wise product" height={316}>
    <T x={10} y={18} bold>MAG: memory as gate</T>
    <Row x={95} y={36} cells={[['p₁', 'parameter'], ['p₂', 'parameter'], ['x₁', 'data'], ['x₂', 'data'], ['x₃', 'data']]} />
    <Line points={[[210, 66], [210, 82]]} />
    <Wire x1={210} y1={82} x2={130} y2={110} /><Wire x1={210} y1={82} x2={290} y2={110} />
    <Op x={110} y={130} w={160} h={36} label="window attention" />
    <Op x={310} y={130} w={160} h={36} label="neural memory M" role="parameter" />
    <Wire x1={110} y1={150} x2={110} y2={172} /><Wire x1={310} y1={150} x2={310} y2={172} />
    <Cell x={80} y={174} w={60} h={28} role="computed" text="a" textRole="computed" />
    <Cell x={270} y={174} w={80} h={28} role="computed" text="tanh(m)" textRole="computed" />
    <Wire x1={118} y1={204} x2={198} y2={234} role="computed" /><Wire x1={300} y1={204} x2={222} y2={234} role="computed" />
    <circle cx={210} cy={244} r={13} fill={ink.paper} stroke={ink.forward} strokeWidth="1.4" /><T x={210} y={250} anchor="middle">⊗</T>
    <Wire x1={210} y1={258} x2={210} y2={280} />
    <T x={210} y={302} anchor="middle">output a ⊙ tanh(m)</T>
  </Drawing>;
}
export function MalDrawing() {
  return <Drawing title="Memory as layer: prefix and input pass through the memory layer first, then its output rows pass through window attention" height={300}>
    <T x={10} y={18} bold>MAL: memory as layer</T>
    <Row x={95} y={36} cells={[['p₁', 'parameter'], ['p₂', 'parameter'], ['x₁', 'data'], ['x₂', 'data'], ['x₃', 'data']]} />
    <Wire x1={210} y1={66} x2={210} y2={92} />
    <Op x={210} y={109} w={240} h={30} label="neural memory layer" role="parameter" />
    <Wire x1={210} y1={126} x2={210} y2={152} />
    <Row x={95} y={154} cells={[['z₁', 'computed'], ['z₂', 'computed'], ['z₃', 'computed'], ['z₄', 'computed'], ['z₅', 'computed']]} />
    <Wire x1={210} y1={184} x2={210} y2={210} />
    <Op x={210} y={227} w={240} h={30} label="window attention" />
    <Wire x1={210} y1={244} x2={210} y2={268} />
    <T x={210} y={290} anchor="middle">output</T>
  </Drawing>;
}

export function CausalDrawing() {
  const panel = (y0, future, result) => <g>
    <T x={10} y={y0 + 16}>receiver q₁ = 1, future q₂ = {future}</T>
    <Grid x={20} y={y0 + 28} rows={[[1], [future], [1]]} w={60} h={30} role="data" textRole="data" />
    <Box x={20} y={y0 + 58} w={60} h={30} role="gradient" dash="5 4" thick />
    <T x={92} y={y0 + 49} role="data">row retrieved by q₁</T><T x={92} y={y0 + 79} role="gradient">row retrieved by future q₂</T><T x={92} y={y0 + 109} role="data">token x₁</T>
    <T x={20} y={y0 + 144} role="computed">q₁'s weighted value = {result}</T>
  </g>;
  return <Drawing title="Changing only the future query changes position 1's attention result from 2.573972 to 0.963701" height={318}>
    {panel(0, '3', '2.573972')}{panel(160, '−3', '0.963701')}
  </Drawing>;
}

/* ------------------------------------------------------------------ §6 */

function TimePanel({ training }) {
  const phi = [10, 108, 206, 304], steps = [82, 180, 278];
  return <Drawing title={training ? 'Training: slow parameters feed every inner write, and the outer gradient from the task loss runs back through every fast state' : 'Inference: the slow row is frozen while new fast states are still written'} height={training ? 296 : 212}>
    <T x={10} y={18} bold>{training ? 'training' : 'inference'}</T>
    <Cell x={60} y={30} w={340} h={28} role={training ? 'parameter' : 'muted'} dash={training ? undefined : '4 4'} text={training ? 'slow: Wₖ, Wᵥ, θ' : 'slow: Wₖ, Wᵥ, θ (frozen)'} textRole={training ? 'parameter' : 'muted'} />
    {steps.map((x, i) => <g key={x}>
      <Wire x1={x} y1={60} x2={x} y2={96} role={training ? 'parameter' : 'muted'} />
      <circle cx={x} cy={110} r={13} fill={ink.paper} stroke={ink.forward} strokeWidth="1.4" /><T x={x} y={116} anchor="middle">∇</T>
      <T x={x} y={146} anchor="middle" role="data">x{sub(i + 1)}</T>
    </g>)}
    {phi.map((x, i) => <g key={x}>
      <Cell x={x} y={96} w={44} h={28} role="parameter" text={`φ${sub(i)}`} textRole="parameter" />
      {i < 3 && <Wire x1={x + 46} y1={110} x2={steps[i] - 15} y2={110} />}
      {i > 0 && <Wire x1={steps[i - 1] + 15} y1={110} x2={x - 2} y2={110} />}
      {i > 0 && <><Wire x1={x + 22} y1={126} x2={x + 22} y2={160} /><T x={x + 22} y={180} anchor="middle" role="computed">ŷ{sub(i)}</T></>}
    </g>)}
    {training && <>
      {phi.slice(1).map(x => <Wire key={x} x1={x + 22} y1={186} x2={x + 22} y2={204} role="computed" />)}
      <Op x={228} y={220} w={240} h={28} label="task loss" />
      <Route points={[[348, 226], [396, 226], [396, 130], [351, 130]]} role="gradient" />
      {phi.slice(1).map(x => <Wire key={`back-${x}`} x1={x - 1} y1={130} x2={x - 51} y2={130} role="gradient" />)}
      <Route points={[[396, 226], [414, 226], [414, 44], [403, 44]]} role="gradient" />
      <T x={210} y={284} anchor="middle" role="gradient">outer gradient, back through every φ</T>
    </>}
    {!training && <T x={210} y={204} anchor="middle" role="muted">no outer loss; φ still changes</T>}
  </Drawing>;
}
export function InnerOuterTimeDrawing() { return <><TimePanel training /><TimePanel /></>; }

/* ------------------------------------------------------------------ §8 */

export function ScanDrawing() {
  return <Drawing title="Two affine maps compose into one: S₀ = 0 gives S₂ = −0.5 either way; a coupled weight-momentum map has the same form" height={346}>
    <Cell x={10} y={20} w={80} h={30} role="computed" text="S₀ = 0" textRole="computed" />
    <Wire x1={92} y1={35} x2={118} y2={35} /><Op x={175} y={35} w={110} h={30} label="×0.5 + 2" />
    <Wire x1={232} y1={35} x2={258} y2={35} /><Cell x={260} y={20} w={80} h={30} role="computed" text="S₁ = 2" textRole="computed" />
    <Route points={[[300, 52], [300, 66], [50, 66], [50, 80]]} />
    <Cell x={10} y={82} w={80} h={30} role="computed" text="S₁ = 2" textRole="computed" />
    <Wire x1={92} y1={97} x2={118} y2={97} /><Op x={175} y={97} w={110} h={30} label="×0.25 − 1" />
    <Wire x1={232} y1={97} x2={258} y2={97} /><Cell x={260} y={82} w={80} h={30} role="computed" text="S₂ = −0.5" textRole="computed" />
    <Cell x={10} y={142} w={80} h={30} role="computed" text="S₀ = 0" textRole="computed" />
    <Wire x1={92} y1={157} x2={111} y2={157} /><Op x={175} y={157} w={124} h={30} label="×0.125 − 0.5" />
    <Wire x1={239} y1={157} x2={258} y2={157} /><Cell x={260} y={142} w={80} h={30} role="computed" text="S₂ = −0.5" textRole="computed" />
    <T x={10} y={200} role="muted">composed map: (0.25 × 0.5, 0.25 × 2 − 1)</T>
    <T x={60} y={232} anchor="middle" role="computed">A</T><T x={177} y={232} anchor="middle" role="parameter">z = (φ, S)</T><T x={265} y={232} anchor="middle" role="computed">b</T><T x={360} y={232} anchor="middle" role="parameter">z′</T>
    <Grid x={10} y={242} rows={[[.9, .5], [0, .5]]} role="computed" />
    <T x={126} y={287} anchor="middle">×</T>
    <Grid x={152} y={242} rows={[[1], [.2]]} role="parameter" />
    <T x={220} y={287} anchor="middle">+</T>
    <Grid x={240} y={242} rows={[[.2], [.2]]} role="computed" />
    <T x={310} y={287} anchor="middle">=</T>
    <Grid x={330} y={242} rows={[[1.2], [.3]]} w={60} role="parameter" />
    <T x={10} y={334} role="muted">(1.2, 0.3) = (0.9 + 0.1 + 0.2, 0.1 + 0.2)</T>
  </Drawing>;
}

/* ------------------------------------------------------------------ §9 */

export function BudgetDrawing() {
  return <Drawing title="Two weight slabs of 2048 × 512 and 512 × 2048 with a momentum copy give 16 MiB per layer per request; 1.5 GiB of fast state beside 0.75 GiB of local K/V" height={316}>
    <T x={10} y={18} role="muted">one layer, one request (to scale)</T>
    <rect x={10} y={30} width={128} height={32} fill={ink.parameter} fillOpacity=".25" stroke={ink.parameter} />
    <T x={148} y={52} role="parameter">2048 × 512</T>
    <rect x={300} y={30} width={32} height={128} fill={ink.parameter} fillOpacity=".25" stroke={ink.parameter} />
    <T x={342} y={88} role="parameter">512 ×</T><T x={342} y={108} role="parameter">2048</T>
    <T x={10} y={90}>w and its momentum S:</T>
    <T x={10} y={114}>2 × 1,048,576 × 2 × 4 B</T>
    <T x={10} y={138} role="parameter" bold>= 16 MiB</T>
    <T x={10} y={190}>fast w + S, 24 layers × 4 requests</T>
    <rect x={10} y={198} width={240} height={22} fill={ink.parameter} fillOpacity=".55" stroke={ink.parameter} /><T x={258} y={215} role="parameter">1.5 GiB</T>
    <T x={10} y={246}>local K/V, 2048-row window</T>
    <rect x={10} y={254} width={120} height={22} fill={ink.data} fillOpacity=".45" stroke={ink.data} /><T x={138} y={271} role="data">0.75 GiB</T>
    <T x={10} y={304} role="muted">together 2.25 GiB; other state is extra</T>
  </Drawing>;
}

/* ------------------------------------------------------------------ §10 */

export function WindowObjectiveDrawing() {
  return <Drawing title="Two arrived targets 1 and 3 give gradients −1 and −3; their mean −2 with rate 0.25 gives 0.5, latest only gives 0.75" height={214}>
    <Cell x={10} y={30} w={130} h={30} role="data" text="k = 1, v = 1" textRole="data" />
    <Cell x={10} y={74} w={130} h={30} role="data" text="k = 1, v = 3" textRole="data" />
    <Wire x1={142} y1={45} x2={168} y2={45} role="gradient" /><Wire x1={142} y1={89} x2={168} y2={89} role="gradient" />
    <T x={172} y={50} role="gradient">r = −1, g = −1</T><T x={172} y={94} role="gradient">r = −3, g = −3</T>
    <Wire x1={292} y1={45} x2={320} y2={62} role="gradient" /><Wire x1={292} y1={89} x2={320} y2={74} role="gradient" />
    <Op x={360} y={68} w={76} h={30} label="mean" />
    <T x={360} y={106} anchor="middle" role="gradient">−2</T>
    <T x={10} y={144} role="parameter">window: w′ = 0 − 0.25 × (−2) = 0.5</T>
    <T x={10} y={170} role="parameter">latest only: w′ = 0 − 0.25 × (−3) = 0.75</T>
    <T x={10} y={198} role="muted">targets 3 and 3: both give 0.75</T>
  </Drawing>;
}

export function FrequencyDrawing() {
  const xs = [120, 200, 280, 360];
  return <Drawing title="The fast bank writes at arrivals 1, 2, 3 and 4; the slow bank writes only at arrival 4" height={232}>
    <T x={10} y={42} role="data">arrival</T>
    {xs.map((x, i) => <g key={x}>
      <Cell x={x - 20} y={22} w={40} h={28} role="data" text={String(i + 1)} textRole="data" />
      <Wire x1={x} y1={52} x2={x} y2={84} role="data" />
      <rect x={x - 14} y={86} width={28} height={28} fill={ink.parameter} fillOpacity=".55" stroke={ink.parameter} />
      {i === 3 ? <><Wire x1={x + 16} y1={100} x2={x + 16} y2={160} role="data" /><rect x={x - 14} y={162} width={28} height={28} fill={ink.parameter} fillOpacity=".55" stroke={ink.parameter} /></>
        : <rect x={x - 14} y={162} width={28} height={28} fill="none" stroke={ink.muted} strokeDasharray="4 4" />}
    </g>)}
    <T x={10} y={106} role="parameter">fast bank</T><T x={10} y={182} role="parameter">slow bank</T>
    <T x={10} y={222} role="muted">filled square: a write; dashed: no write</T>
  </Drawing>;
}

export function DistillationDrawing() {
  return <Drawing title="Teacher with rows x₁ to x₄ outputs 2; student with x₃ and x₄ and w = 0 outputs 0; residual −2 and rate 0.1 give w′ = 0.2" height={272}>
    <T x={10} y={20} role="data">teacher context at position 4</T>
    <Row x={10} y={30} cells={[['x₁', 'data'], ['x₂', 'data'], ['x₃', 'data'], ['x₄', 'data']]} w={40} />
    <Wire x1={172} y1={44} x2={228} y2={44} /><T x={236} y={50} role="parameter">output 2, held fixed</T>
    <T x={90} y={100} role="data">student context</T>
    <Row x={90} y={110} cells={[['x₃', 'data'], ['x₄', 'data']]} w={40} />
    <Wire x1={172} y1={124} x2={228} y2={124} /><T x={236} y={130} role="computed">w = 0: output 0</T>
    <Route points={[[396, 56], [410, 56], [410, 180], [314, 180]]} />
    <Wire x1={300} y1={136} x2={300} y2={166} />
    <Op x={300} y={180} w={28} label="−" />
    <T x={300} y={220} anchor="middle" role="gradient">r = 0 − 2 = −2</T>
    <T x={300} y={248} anchor="middle" role="parameter">θ = 0.1: w′ = 0.2</T>
  </Drawing>;
}

export function VisionDrawing() {
  return <Drawing title="A known 90° rotation of the visible image supplies the auxiliary target; the shared features adapt; the class label stays withheld" height={236}>
    <path d="M24 92 V30 H72" stroke={ink.data} strokeWidth="8" fill="none" />
    <Wire x1={90} y1={60} x2={140} y2={60} /><T x={115} y={84} anchor="middle" role="muted">rotate 90°</T>
    <path d="M156 34 H218 V82" stroke={ink.data} strokeWidth="8" fill="none" />
    <Wire x1={188} y1={98} x2={188} y2={120} />
    <Op x={188} y={137} w={240} h={30} label="shared features (adapt)" role="parameter" />
    <Wire x1={130} y1={154} x2={100} y2={180} /><Wire x1={246} y1={154} x2={276} y2={180} />
    <T x={100} y={200} anchor="middle">rotation: 90°</T><T x={276} y={200} anchor="middle">class: predicted</T>
    <T x={100} y={224} anchor="middle" role="data">target known</T><T x={276} y={224} anchor="middle" role="muted">label withheld</T>
  </Drawing>;
}
