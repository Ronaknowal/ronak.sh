import { C, Canvas, Clip, Figure, Key, L, R, T, ink } from './PomShared.jsx';
import { LEAVE, at, best, edges, lookLines } from '../../../data/pomdp-models.js';
import { LADDER, RUNS } from '../../../data/pomdp-results.js';

const NAME = { N: 'north', S: 'south', F: 'fog', '–': 'road', '≈': 'river' };
export const say = readings => [...readings].map(r => NAME[r]).join(', ');
export const f2 = v => v.toFixed(2).replace('-', '−');
const TONE = { N: ink.north, S: ink.south, F: ink.fog, '–': ink.line, '≈': ink.line };

/** One observation: N, S, F (fog), – (road) or ≈ (river). */
export function Cell({ x, y, w = 24, h = 22, seen, dim = false }) {
  const c = TONE[seen];
  return <g>
    <R x={x} y={y} w={w} h={h} r={2} c={dim ? ink.axis : c} fill={dim ? ink.ground : c} o={dim ? 1 : seen === 'F' ? 0.1 : 0.24} dash={dim ? '2 3' : undefined} sw={dim ? 1.2 : 1.6} />
    {seen === 'F' && !dim && [0.25, 0.8].map(f => <L key={f} plain c={ink.axis} sw={1} p={[[x + w * f - 4, y + h - 2], [x + w * f + 4, y + 2]]} />)}
    <T x={x + w / 2} y={y + h / 2 + 3.6} c={dim ? ink.muted : ink.text} b={!dim}>{seen}</T></g>;
}
const READ_KEY = [{ name: 'N: flash north', shape: 'square', c: ink.north }, { name: 'S: flash south', shape: 'square', c: ink.south }, { name: 'F: only fog', shape: 'square', c: ink.fog, hollow: true }];

/* ------------------------------------------------------------ opening and section 1 */

export function PlaceFigure() {
  return <Figure id="place"><Canvas label="A river with two swing bridges. The north bridge lies across the water, so it is open. The south bridge is turned along the river, so it is closed. The courier stands on the left bank beside a signal lamp in the fog and cannot see the bridges." max={360} height={150}>
    {E => { const r0 = E * 0.56, r1 = E * 0.8;
      return <g><R x={r0} y={4} w={r1 - r0} h={120} r={0} c="none" fill={ink.water} />
        <R x={r0 - 7} y={24} w={r1 - r0 + 14} h={11} c={ink.north} fill={ink.north} o={0.45} /><T x={r0 - 12} y={33} a="end" c={ink.north}>north: open</T>
        <R x={(r0 + r1) / 2 - 5.5} y={70} w={11} h={46} c={ink.south} fill={ink.south} o={0.35} dash="4 3" /><T x={r0 - 12} y={106} a="end" c={ink.south}>south: closed</T>
        <C x={50} y={64} r={15} c={ink.axis} fill={ink.fill} /><C x={50} y={64} r={5} c={ink.north} fill={ink.north} /><L plain c={ink.line} p={[[50, 79], [50, 90]]} /><T x={70} y={68} a="start">lamp</T>
        <C x={22} y={72} r={4} c={ink.point} fill={ink.point} /><L plain c={ink.point} p={[[22, 76], [22, 90]]} /><L plain c={ink.line} p={[[6, 90], [64, 90]]} /><T x={4} y={140} a="start">courier</T><L plain c={ink.axis} sw={1} p={[[22, 94], [22, 128]]} />
        <T x={(r0 + r1) / 2} y={140}>river</T></g>; }}
  </Canvas></Figure>;
}

export function SameFlashFigure() {
  const rows = [['first courier', 'FFN', 'rides north', ink.north], ['second courier', 'SSN', 'rides south', ink.south]];
  return <Figure id="same-flash"><Canvas label="First courier: fog, fog, north, then rides north. Second courier: south, south, north, then rides south. The last look is the same." max={330} height={104}>
    {E => rows.map(([who, seen, act, c], i) => { const y = 16 + i * 50;
      return <g key={who}><T x={2} y={y - 5} a="start">{who}</T>
        {[...seen].map((s, k) => <Cell key={k} x={2 + k * 29} y={y} seen={s} />)}
        <L c={ink.neutral} p={[[92, y + 11], [118, y + 11]]} /><T x={124} y={y + 14.6} a="start" c={c} b>{act}</T></g>; })}
  </Canvas><Key items={READ_KEY} /></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function LanesFigure() {
  const hidden = ['N', 'N', 'S'], seen = ['F', 'N', 'F'], acts = ['wait', 'wait'];
  return <Figure id="lanes"><Canvas label="Two lanes over time. In the upper lane, which the agent never sees, the open bridge is north, north, south. Each hidden state produces one observation below it: fog, a flash north, fog. The agent's acts, wait and wait, lie between them." max={380} height={168}>
    {E => { const X = [0.16, 0.5, 0.84].map(f => f * E);
      return <g><R x={2} y={2} w={E - 4} h={62} r={4} c={ink.axis} fill={ink.fill} dash="5 4" /><T x={8} y={15} a="start" c={ink.muted}>never seen by the agent</T>
        {hidden.map((s, t) => <g key={t}><C x={X[t]} y={43} r={14} c={TONE[s]} fill={ink.ground} /><T x={X[t]} y={46.6} c={ink.text}>S{'₀₁₂'[t]}</T><T x={X[t] + 17} y={36} a="start" c={TONE[s]}>{s}</T>
          <L c={ink.neutral} p={[[X[t], 58], [X[t], 87]]} /><Cell x={X[t] - 12} y={89} seen={seen[t]} /><T x={X[t]} y={124}>O{'₀₁₂'[t]}</T></g>)}
        {[0, 1].map(t => { const m = (X[t] + X[t + 1]) / 2; return <g key={t}><L c={ink.neutral} p={[[X[t] + 15, 46], [X[t + 1] - 15, 46]]} /><T x={m} y={146} c={ink.text}>A{'₀₁'[t]}: {acts[t]}</T><T x={m} y={161}>R{'₁₂'[t]} = −1</T><L dash="3 3" c={ink.line} p={[[m, 134], [m, 50]]} /></g>; })}</g>; }}
  </Canvas><Key items={READ_KEY} /></Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function UpdateFigure() {
  return <Figure id="update"><Canvas label="One update drawn as areas. Before: north 0.75, south 0.25. Move: 0.0375 crosses from north to south and 0.0125 from south to north, which gives 0.725 and 0.275. Weigh by a flash north: 45 percent of the north part and 15 percent of the south part remain, 0.326 and 0.041. Stretched to full width again: 0.888 and 0.112." max={400} height={250}>
    {E => { const w = E - 4, X = f => 2 + f * w, box = (a, b, y, h, c, o) => <R x={X(a)} y={y} w={(b - a) * w} h={h} r={0} c={c} fill={c} o={o} />;
      const band = (a, b, a2, b2, c) => <L plain close c="none" fill={c} o={0.35} p={[[X(a), 36], [X(b), 36], [X(b2), 66], [X(a2), 66]]} />;
      return <g><T x={2} y={11} a="start">before</T>{box(0, 0.75, 16, 20, ink.north, 0.25)}{box(0.75, 1, 16, 20, ink.south, 0.25)}<T x={X(0.375)} y={30} c={ink.text}>north 0.75</T><T x={X(0.875)} y={30} c={ink.text}>0.25</T>
        {band(0, 0.7125, 0, 0.7125, ink.north)}{band(0.7625, 1, 0.7625, 1, ink.south)}{band(0.7125, 0.75, 0.725, 0.7625, ink.north)}{band(0.75, 0.7625, 0.7125, 0.725, ink.south)}
        <T x={X(0.3)} y={55} c={ink.text}>move</T>
        {box(0, 0.725, 66, 40, ink.north, 0.08)}{box(0.725, 1, 66, 40, ink.south, 0.08)}
        <R x={X(0)} y={88} w={0.725 * w} h={18} r={0} c="none" fill={ink.north} o={0.6} /><R x={X(0.725)} y={100} w={0.275 * w} h={6} r={0} c="none" fill={ink.south} o={0.6} />
        <T x={X(0.36)} y={81} c={ink.text}>north 0.725</T><T x={X(0.8625)} y={81} c={ink.text}>0.275</T><T x={X(0.36)} y={101} c={ink.text}>45% fits</T><T x={X(0.8625)} y={97} c={ink.text}>15%</T>
        <T x={2} y={124} a="start">weigh: keep what fits the flash N</T>
        {box(0, 0.32625, 132, 20, ink.north, 0.6)}{box(0.32625, 0.3675, 132, 20, ink.south, 0.6)}<T x={X(0.38)} y={146} a="start" c={ink.text}>0.326 + 0.041 = 0.368</T>
        <L dash="3 3" plain c={ink.line} p={[[X(0), 153], [X(0), 180]]} /><L dash="3 3" plain c={ink.line} p={[[X(0.32625), 153], [X(0.8878), 180]]} /><L dash="3 3" plain c={ink.line} p={[[X(0.3675), 153], [X(1), 180]]} />
        {box(0, 0.8878, 181, 20, ink.north, 0.25)}{box(0.8878, 1, 181, 20, ink.south, 0.25)}<T x={X(0.44)} y={195} c={ink.text}>north 0.888</T>
        <T x={2} y={216} a="start">stretch to 1 again: divide by 0.368</T><T x={E - 2} y={236} a="end" c={ink.south}>south 0.112</T><L plain c={ink.south} sw={1} p={[[X(0.944), 202], [X(0.944), 226]]} /></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function FilterLoopFigure() {
  return <Figure id="filter-loop"><Canvas label="A loop. The world, whose state is hidden, sends a reading to the filter. The filter sends the belief to the policy. The policy sends an act to the world, and the same act also goes back to the filter." max={340} height={150}>
    {E => { const w = 78, x2 = E - w - 34;
      const Box = ({ x, y, name, note, c, dash }) => <g><R x={x} y={y} w={w} h={38} r={4} c={c} fill={ink.fill} dash={dash} /><T x={x + w / 2} y={y + 16} c={ink.text} b>{name}</T><T x={x + w / 2} y={y + 31}>{note}</T></g>;
      return <g><Box x={2} y={12} name="world" note="hidden S" c={ink.axis} dash="5 4" /><Box x={x2} y={12} name="filter" note="P and Z" c={ink.north} /><Box x={x2} y={104} name="policy" note="b → act" c={ink.south} />
        <L c={ink.neutral} p={[[82, 31], [x2 - 2, 31]]} /><T x={(82 + x2) / 2} y={25}>reading</T>
        <L c={ink.north} p={[[x2 + w / 2, 51], [x2 + w / 2, 102]]} /><T x={x2 + w / 2 - 6} y={80} a="end" c={ink.north}>belief b</T>
        <L c={ink.neutral} p={[[x2 - 1, 123], [41, 123], [41, 52]]} /><T x={(41 + x2) / 2} y={138}>act</T>
        <L c={ink.neutral} dash="4 3" p={[[x2 + w + 1, 123], [E - 12, 123], [E - 12, 31], [x2 + w + 2, 31]]} /><T x={E - 16} y={80} a="end">act</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** Value against belief: `lines` faint, their upper edge strong, the waiting range shaded. */
export function ValuePlot({ E, height, lines = [], edge, waits, b, top = 37, bottom = -8 }) {
  const x0 = 28, x1 = E - 8, y0 = height - 29, y1 = 22, X = v => x0 + v * (x1 - x0), Y = v => y0 - (v - bottom) / (top - bottom) * (y0 - y1);
  const xs = Array.from({ length: 201 }, (_, i) => i / 200);
  return <g><T x={2} y={12} a="start">expected return</T>
    {waits && <><R x={X(waits[0])} y={y1} w={X(waits[1]) - X(waits[0])} h={y0 - y1} r={0} c="none" fill={ink.point} o={0.07} /><T x={X((waits[0] + waits[1]) / 2)} y={y1 + 11} c={ink.text}>look again</T></>}
    {[0, 15, 30].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash={v ? '2 4' : undefined} p={[[x0, Y(v)], [x1, Y(v)]]} /><T x={x0 - 7} y={Y(v) + 3.6} a="end">{v}</T></g>)}
    <Clip x={x0} y={y1} w={x1 - x0} h={y0 - y1}>
      {lines.map((l, i) => <L key={i} plain sw={l.act === 'wait' ? 1 : 1.4} c={l.act === 'wait' ? ink.line : l.act === 'north' ? ink.north : ink.south} dash={l.act === 'wait' ? '3 3' : undefined} p={[[X(0), Y(at(l, 0))], [X(1), Y(at(l, 1))]]} />)}
      <L plain c={ink.point} sw={2.4} p={xs.map(v => [X(v), Y(best(edge, v))])} />
    </Clip>
    {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={y0 + 12} a={v === 1 ? 'end' : v ? 'middle' : 'start'}>{v}</T>)}
    <T x={X(0.5)} y={y0 + 24}>chance north is open</T>
    {b !== undefined && <><L plain c={ink.memory} sw={1.6} p={[[X(b), y1 + 16], [X(b), y0]]} /><C x={X(b)} y={Y(best(edge, b))} r={4.5} c={ink.memory} fill={ink.memory} /></>}</g>;
}
export const waitRange = edge => {
  let low = null, high = null;
  for (let i = 0; i <= 2000; i += 1) if (best(edge, i / 2000) > best(LEAVE, i / 2000) + 1e-9) { low ??= i / 2000; high = i / 2000; }
  return low === null ? null : [low, high];
};
export function LinesFigure() {
  const table = edges(1), plans = lookLines(table[0], 1, false);
  return <Figure id="lines"><div className="pom-pair">
    <div><p className="pom-name"><strong>No look left</strong>: ride north, or ride south</p><Canvas label="Two straight lines over the chance b that north is open. Riding north is worth 60 b minus 30, riding south 30 minus 60 b. The upper edge falls from 30 to 0 at one half and rises to 30." max={260} height={186}>{E => <ValuePlot E={E} height={186} lines={LEAVE} edge={table[0]} />}</Canvas></div>
    <div><p className="pom-name"><strong>One look left</strong>: eight more plans, dashed</p><Canvas label="The same two lines and the eight plans that look once more, as dashed lines. The upper edge now has its lowest value, 8, at one half. Looking again is best between 0.292 and 0.708." max={260} height={186}>{E => <ValuePlot E={E} height={186} lines={[...plans, ...LEAVE]} edge={table[1]} waits={waitRange(table[1])} />}</Canvas></div>
  </div><Key items={[{ name: 'the best value of a belief', line: true, c: ink.point }, { name: 'ride north', line: true, c: ink.north }, { name: 'ride south', line: true, c: ink.south }]} /></Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function WindowFigure() {
  const rows = [['NN––≈', 'north'], ['SS––≈', 'south']];
  return <Figure id="window"><Canvas label="Two histories that end at the river: north, north, road, road, river and south, south, road, road, river. A window of three observations holds road, road, river in both. A window of four also holds the last flash." max={300} height={146}>
    {E => { const u = 34, x0 = Math.max(4, (E - 5 * u - 46) / 2);
      return <g>{rows.map(([seen, act], i) => <g key={act}>{[...seen].map((s, k) => <Cell key={k} x={x0 + k * u} y={6 + i * 32} w={28} seen={s} />)}<T x={x0 + 5 * u + 4} y={20 + i * 32} a="start" c={i ? ink.south : ink.north} b>{act}</T></g>)}
        {[[3, 80], [4, 108]].map(([k, y]) => <g key={k}><L plain c={ink.point} p={[[x0 + (5 - k) * u - 2, y - 6], [x0 + (5 - k) * u - 2, y], [x0 + 5 * u - 4, y], [x0 + 5 * u - 4, y - 6]]} /><T x={x0 + (5 - k / 2) * u} y={y + 13} c={ink.text}>window of {k}</T></g>)}</g>; }}
  </Canvas><Key items={[{ name: '–: road, nothing to see', shape: 'square', c: ink.line, hollow: true }, { name: '≈: the river, where the bridge must be chosen', shape: 'square', c: ink.line, hollow: true }]} /></Figure>;
}

/** Horizontal bars: [name, value, colour]. */
export function Bars({ E, rows, low, high, marked }) {
  const x0 = 88, x1 = E - 40, X = v => x0 + (v - low) / (high - low) * (x1 - x0);
  return <g><T x={2} y={12} a="start">memory</T><T x={x0} y={12} a="start">expected return, exact</T>{rows.map(([name, v, c], i) => <g key={name}><T x={2} y={34 + i * 17} a="start" c={marked === i ? ink.point : ink.neutral} b={marked === i}>{name}</T>
    <R x={Math.min(X(0), X(v))} y={25 + i * 17} w={Math.abs(X(v) - X(0))} h={11} r={0} c={c} fill={c} o={marked === undefined || marked === i ? 0.6 : 0.2} />
    <T x={Math.max(X(v), X(0)) + 4} y={34 + i * 17} a="start" c={marked === i ? ink.point : ink.text}>{f2(v)}</T></g>)}</g>;
}
export const ladderRows = road => [...[1, 2, 3, 4, 5, 6, 7].map(k => [`last ${k}`, LADDER[road].window[k], ink.south]), ['belief', LADDER[road].cutoff, ink.north], ['and count', LADDER[road].belief, ink.north]];
export function LadderFigure() {
  return <Figure id="ladder"><div className="pom-pair">{[0, 3].map(road => <div key={road}><p className="pom-name"><strong>road = {road}</strong>: {road ? 'the lamp stands three steps before the river' : 'the lamp stands at the river'}</p>
    <Canvas label={`Exact best returns with road ${road}. ${ladderRows(road).map(([n, v]) => `${n}: ${f2(v)}`).join('; ')}.`} max={300} height={182}>{E => <Bars E={E} rows={ladderRows(road)} low={road ? -3 : 0} high={road ? 8.5 : 17.1} />}</Canvas></div>)}</div>
    <Key items={[{ name: 'the last few observations', shape: 'square', c: ink.south }, { name: 'the belief, without and with the count of looks', shape: 'square', c: ink.north }]} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function UnrolledFigure() {
  return <Figure id="unrolled"><Canvas label="A recurrent network over three looks. The readings south, south, north enter one after another. The memory passes from step to step: h0, h1, h2. From each memory come two chances: wait, and north. The chance of still being at the lamp shrinks from step to step." max={380} height={190}>
    {E => { const X = [0.2, 0.53, 0.86].map(f => f * E), seen = ['S', 'S', 'N'], still = [1, 0.8, 0.5];
      return <g>{X.map((x, t) => <g key={t}><Cell x={x - 12} y={4} seen={seen[t]} /><L c={ink.neutral} p={[[x, 27], [x, 46]]} />
        <R x={x - 21} y={48} w={42} h={30} r={4} c={ink.memory} fill={ink.memory} o={0.18} /><T x={x} y={66.5} c={ink.text} b>h{'₀₁₂'[t]}</T>
        <L c={ink.neutral} p={[[x - 9, 79], [x - 9, 98]]} /><L c={ink.neutral} p={[[x + 9, 79], [x + 9, 98]]} />
        <T x={x} y={112} c={ink.text}>wait?</T><T x={x} y={127} c={ink.text}>north?</T>
        <R x={x - 21} y={148} w={42} h={9} r={0} c={ink.axis} /><R x={x - 21} y={148} w={42 * still[t]} h={9} r={0} c={ink.point} fill={ink.point} o={0.7} />
        {t < 2 && <L c={ink.memory} sw={2.2} p={[[x + 22, 63], [X[t + 1] - 23, 63]]} />}</g>)}
        <L c={ink.memory} sw={2.2} p={[[X[0] - 42, 63], [X[0] - 23, 63]]} /><T x={X[0] - 36} y={54} c={ink.memory}>0</T>
        <T x={E / 2} y={176}>chance of still being at the lamp</T></g>; }}
  </Canvas></Figure>;
}

export function RunsFigure() {
  const arms = [['trained on road 3 directly', RUNS['road-3'], ink.bad], ['short road first', RUNS['short-road-first'], ink.memory]], lines = [['one flash', 7.262], ['last 4', LADDER[3].window[4]], ['best', LADDER[3].belief]];
  return <Figure id="runs"><Canvas label={`Exact expected return of ten networks per arm, road 3, when each takes its likelier act. ${arms.map(([n, x]) => `${n}: ${x.map(f2).join(', ')}`).join('. ')}. For comparison: remembering one flash 7.26, the best window of four 8.22, the best policy 8.50.`} max={400} height={222}>
    {E => { const X = v => 12 + (v - 7.1) / 1.5 * (E - 24), rows = [[30, 94], [116, 180]];
      return <g>{lines.map(([name, v], i) => <g key={name}><T x={X(v) + [0, 6, 0][i]} y={12} a={i ? 'end' : 'middle'}>{name}</T>{rows.map(([top, foot]) => <L key={top} plain dash="3 3" c={ink.line} p={[[X(v), top + 12], [X(v), foot]]} />)}</g>)}
        {arms.map(([name, x, c], i) => { const count = {}, foot = rows[i][1]; return <g key={name}><T x={2} y={rows[i][0] + 4} a="start" c={c}>{name}</T>
          {x.map((v, r) => { const bin = Math.round(X(v) / 7), n = (count[bin] = (count[bin] ?? 0) + 1); return <C key={r} x={X(v)} y={foot - 4 - (n - 1) * 5.4} r={3} c={c} fill={i ? c : ink.ground} />; })}
          <L plain c={ink.axis} p={[[2, foot], [E - 2, foot]]} /></g>; })}
        {[7.25, 7.5, 7.75, 8, 8.25, 8.5].filter((_, i) => i % 2 === 1 || E > 330).map(v => <T key={v} x={X(v)} y={196}>{v}</T>)}<T x={E / 2} y={214}>exact return with the likelier acts</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function StartsFigure() {
  const rows = [['zero start', 'forgets what came before'], ['stored state', 'written by older weights'], ['lead-in', 'read again, not scored']];
  return <Figure id="starts"><Canvas label="A long episode: north, north, north, then the road and the river. A piece is cut out that begins with the road. Three ways to start its memory: at zero; from a stored copy of the memory; or by first replaying the two readings in front of it." max={360} height={214}>
    {E => { const u = 27, x0 = E - 6 * u - 4, seen = 'NNN––≈';
      return <g><T x={2} y={20} a="start">episode</T>{[...seen].map((s, k) => <Cell key={k} x={x0 + k * u} y={6} w={22} seen={s} />)}
        {[[0, 32], [54, 81], [110, 137], [166, 193]].map(([a, b]) => <L key={a} plain c={ink.point} sw={2} dash="4 3" p={[[x0 + 3 * u - 2.5, a], [x0 + 3 * u - 2.5, b]]} />)}
        {rows.map(([name, note], i) => { const y = 58 + i * 56; return <g key={name}><T x={2} y={y - 7} a="start" c={ink.text} b>{name}</T><T x={x0 + 6 * u - 5} y={y + 33} a="end">{note}</T>
          {[3, 4, 5].map(k => <Cell key={k} x={x0 + k * u} y={y} w={22} seen={seen[k]} />)}
          {i === 2 && [1, 2].map(k => <Cell key={k} x={x0 + k * u} y={y} w={22} seen="N" dim />)}
          {i === 1 ? <g><C x={x0 + 2 * u + 11} y={y + 11} r={9} c={ink.memory} fill={ink.memory} /><L plain c={ink.memory} p={[[x0 + 2 * u + 20, y + 11], [x0 + 3 * u, y + 11]]} /></g>
            : <g><C x={x0 + (i ? 0 : 2) * u + 11} y={y + 11} r={9} c={ink.memory} fill={ink.ground} /><T x={x0 + (i ? 0 : 2) * u + 11} y={y + 14.6} c={ink.memory}>0</T></g>}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'memory where the reading starts: 0 is empty, filled is a stored copy', shape: 'circle', c: ink.memory }]} /></Figure>;
}

export function BatchFigure() {
  const T_ = 8, lead = 2, rows = [{ begins: null, last: 7 }, { begins: 5, last: 7 }, { begins: null, last: 5 }];
  return <Figure id="batch"><Canvas label="Three stored pieces of eight steps, one per row. Each starts from its stored memory. The first two steps of each are the lead-in, without loss. In the second piece a new episode begins at the sixth step, and the memory is emptied there. The third piece has only six real steps; the last two are padding and do not count. A dot marks one observation more, stored where an episode or the piece ends: the last one of the old episode." max={380} height={150}>
    {E => { const x0 = 24, u = (E - x0 - 6) / T_;
      return <g>{rows.map(({ begins, last }, i) => { const y = 24 + i * 36; return <g key={i}><C x={11} y={y + 12} r={7} c={ink.memory} fill={ink.memory} />
        {Array.from({ length: T_ }, (_, k) => { const pad = k > last, warm = k < lead; return <g key={k}><R x={x0 + k * u + 1} y={y} w={u - 3} h={24} r={2} c={pad ? ink.axis : warm ? ink.line : ink.north} fill={pad || warm ? ink.ground : ink.north} o={pad || warm ? 1 : 0.28} dash={pad ? '2 3' : warm ? '4 3' : undefined} />
          {pad && <T x={x0 + (k + 0.5) * u} y={y + 16} c={ink.muted}>×</T>}</g>; })}
        {begins !== null && <g><L plain c={ink.south} sw={3} p={[[x0 + begins * u, y - 5], [x0 + begins * u, y + 25]]} /></g>}{[begins, last + 1].filter(Boolean).map(k => <C key={k} x={x0 + k * u - (k === begins ? 1 : 0)} y={y + 30} r={3.4} c={ink.point} fill={ink.point} />)}</g>; })}
        <T x={x0} y={14} a="start">lead-in</T><T x={x0 + (lead + 3) * u} y={14} c={ink.north}>enters the loss</T><T x={x0 + 4 * u} y={145}>time →</T></g>; }}
  </Canvas><Key items={[{ name: 'memory stored with the piece', shape: 'circle', c: ink.memory }, { name: 'a new episode begins: empty the memory', line: true, c: ink.south }, { name: 'one observation more: the last of the episode, or the one after the piece', shape: 'circle', c: ink.point }, { name: '×: padding, masked out', shape: 'square', c: ink.axis, hollow: true }]} /></Figure>;
}
