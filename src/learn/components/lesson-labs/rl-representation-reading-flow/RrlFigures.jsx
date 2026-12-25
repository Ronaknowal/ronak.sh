import { C, Canvas, Figure, Key, L, R, T, ink, num } from './RrlShared.jsx';
import { BUTTONS, change, values } from '../../../data/rl-representation-models.js';
import { MET, PLOTS, REWARDED } from '../../../data/rl-representation-results.js';

/* Drawings of the lesson about the pond. */

const water = '#1d1b18', shore = '#7d776c';
export const f2 = v => v.toFixed(2);
export const f4 = v => v.toFixed(4);

/** The 9 x 9 picture: water, shore line, duck (full amber pixel), berry (blue pixel with a dark centre). */
export function Picture({ x, y, u, duck, berry, offset = [0, 0], frame = ink.line }) {
  const [down, right] = offset, px = i => x + i * u, py = i => y + i * u;
  return <g>
    <R x={x} y={y} w={9 * u} h={9 * u} r={0} c="none" fill={ink.fill} />
    <R x={px(2 + right)} y={py(2 + down)} w={5 * u} h={5 * u} r={0} c="none" fill={water} />
    <R x={px(1.5 + right)} y={py(1.5 + down)} w={6 * u} h={6 * u} r={0} c={shore} sw={Math.max(2, 0.9 * u)} />
    {berry && <g><R x={px(2 + berry[1] + right)} y={py(2 + berry[0] + down)} w={u} h={u} r={0} c="none" fill={ink.blue} />
      <R x={px(2.3 + berry[1] + right)} y={py(2.3 + berry[0] + down)} w={0.4 * u} h={0.4 * u} r={0} c="none" fill={ink.ground} /></g>}
    {duck && <R x={px(2 + duck[1] + right)} y={py(2 + duck[0] + down)} w={u} h={u} r={0} c="none" fill={ink.amber} />}
    <R x={x} y={y} w={9 * u} h={9 * u} r={0} c={frame} sw={1.2} />
  </g>;
}
export const PICTURE_KEY = [{ name: 'duck', shape: 'square', c: ink.amber }, { name: 'berry', shape: 'square', c: ink.blue, hollow: true }, { name: 'shore', line: true, c: shore }];

const DUCK = [2, 1], BERRY = [2, 4];

/* ------------------------------------------------------------ section 1 */

export function PondFigure() {
  const q = values(DUCK, BERRY);
  return <Figure id="rrl-pond">
    <Canvas label="A picture of 9 by 9 pixels with the duck in row 2, column 1 and the berry in row 2, column 4. The encoder turns it into 32 features, the head turns these into one value for each button: up 0.81, down 0.81, left 0.81, right 0.90." max={360} height={128}>
      {E => { const u = 9, y0 = 14, a = 4 + 9 * u, g = (E - a - 82) / 3, e1 = a + g * 0.55, e2 = e1 + 22, f = e2 + g * 0.9, out = E - 62, mid = y0 + 4.5 * u;
        return <g>
          <Picture x={4} y={y0} u={u} duck={DUCK} berry={BERRY} />
          <L p={[[a + 2, mid], [e1 - 1, mid]]} />
          <L plain close c={ink.violet} fill={ink.fill} p={[[e1, y0 + 8], [e2, y0 + 22], [e2, y0 + 59], [e1, y0 + 73]]} />
          <L p={[[e2 + 1, mid], [f - 2, mid]]} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <R key={i} x={f} y={y0 + 12.5 + i * 7} w={7} h={7} r={0} c={ink.violet} fill={ink.violet} o={[0.9, 0.2, 0.5, 0.1, 0.7, 0.3, 0.8, 0.4][i]} sw={0.8} />)}
          {q.map((v, i) => { const y = y0 + 9 + i * 21; return <g key={i}><L c={ink.line} p={[[f + 8, mid], [out - 3, y]]} /><T x={out} y={y + 3.5} a="start" c={i === 3 ? ink.point : ink.neutral} b={i === 3}>{BUTTONS[i]} {f2(v)}</T></g>; })}
          <T x={4 + 4.5 * u} y={y0 + 9 * u + 14}>picture</T><T x={E / 2 - 6} y={y0 + 9 * u + 14} a="start" c={ink.violet}>encoder</T><T x={E - 2} y={y0 + 9 * u + 28} a="end" c={ink.violet}>32 features, head</T>
        </g>; }}
    </Canvas>
    <Key items={PICTURE_KEY} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

function Cells({ n, columns, E, y, height, on, c, hollow }) {
  const w = (E - 4) / columns;
  return <g>{Array.from({ length: n }, (_, i) => { const lit = on.has(i);
    return <R key={i} x={2 + (i % columns) * w + w * 0.1} y={y + Math.floor(i / columns) * height + height * 0.1} w={w * 0.8} h={height * 0.8} r={0} c={lit ? c : hollow} fill={lit ? c : 'none'} sw={0.8} />; })}</g>;
}
export function DataFigure() {
  const rewarded = new Set(REWARDED), met = new Set(MET);
  return <Figure id="rrl-data">
    <Canvas label={`1,000 stored steps in the order of play, 50 in each row. ${REWARDED.length} of them, marked in blue, end with a reward.`} max={440} height={118}>
      {E => <g><T x={2} y={13} a="start">1,000 steps, {REWARDED.length} with a reward</T><Cells n={1000} columns={50} E={E} y={18} height={5} on={rewarded} c={ink.blue} hollow="#4a4640" /></g>}
    </Canvas>
    <Canvas label={`The 600 pictures of the pond. ${MET.length} of them, marked in amber, occur in these steps.`} max={440} height={100}>
      {E => <g><T x={2} y={13} a="start">600 pictures, {MET.length} of them met</T><Cells n={600} columns={40} E={E} y={18} height={5.4} on={met} c={ink.amber} hollow="#4a4640" /></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

/** A picture with the value of each button at its side; numbers that differ from the truth are pink and marked. */
export function ValuedPicture({ E, state, numbers, truth, title, y0 = 16 }) {
  const u = Math.min(8.6, (E - 97) / 9), w = 9 * u, x = E / 2 - w / 2, y = y0 + 14, top = Math.max(...numbers);
  const place = [[E / 2, y - 5, 'middle'], [E / 2, y + w + 12, 'middle'], [x - 5, y + w / 2 + 3.5, 'end'], [x + w + 5, y + w / 2 + 3.5, 'start']];
  return <g><T x={E / 2} y={11} c={ink.text}>{title}</T>
    <Picture x={x} y={y} u={u} {...state} />
    {numbers.map((v, i) => { const wrong = truth && Math.abs(v - truth[i]) > 1e-9, high = v > top - 1e-9;
      return <T key={i} x={place[i][0]} y={place[i][1]} a={place[i][2]} c={wrong ? ink.bad : high ? ink.point : ink.neutral} b={high}>{f4(v)}{wrong ? '×' : ''}</T>; })}
  </g>;
}
export function FourFigure() {
  const panels = [['as stored', change('shift', DUCK, BERRY, 0), true], ['shifted', change('shift', DUCK, BERRY, 0)], ['mirrored, label kept', change('mirror', DUCK, BERRY, 0)], ['mirrored, exchanged', change('exchange', DUCK, BERRY, 0)]];
  return <Figure id="rrl-four"><div className="rrl-grid">{panels.map(([title, made, first]) =>
    <Canvas key={title} max={236} height={122} label={`${title}: up ${f4(made.label[0])}, down ${f4(made.label[1])}, left ${f4(made.label[2])}, right ${f4(made.label[3])}. ${made.label.some((v, i) => Math.abs(v - made.truth[i]) > 1e-9) ? 'Left and right are wrong for this picture.' : 'All four are true for this picture.'}`}>
      {E => <ValuedPicture E={E} title={title} state={{ duck: made.duck, berry: made.berry, offset: first ? [0, 0] : made.offset }} numbers={made.label} truth={made.truth} />}
    </Canvas>)}</div>
    <Key items={[...PICTURE_KEY, { name: 'number beside the picture: value of the button that swims this way; × means wrong for this picture', shape: 'cross', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function UpdateFigure() {
  return <Figure id="rrl-update">
    <Canvas label="One update. Left: the stored picture is shifted and goes through the learner's network, which gives the value of the pressed button. Right: the next picture gets a shift of its own and goes through the slow copy; its highest value times gamma plus the reward is the target. Both meet in the loss. Only the left branch is trained." max={320} height={276}>
      {E => { const a = E * 0.25, b = E * 0.75, u = 5.2, w = 9 * u;
        const column = (x, c, name, state, offset, net, out) => <g>
          <T x={x} y={10} c={c}>{name}</T>
          <Picture x={x - w / 2} y={16} u={u} {...state} />
          <L c={c} p={[[x, 18 + w], [x, 34 + w]]} /><T x={x + 6} y={29 + w} a="start" c={ink.neutral}>shift</T>
          <Picture x={x - w / 2} y={36 + w} u={u} {...state} offset={offset} frame={c} />
          <L c={c} p={[[x, 38 + 2 * w], [x, 51 + 2 * w]]} />
          <R x={x - 48} y={52 + 2 * w} w={96} h={18} c={c} fill={ink.fill} /><T x={x} y={64.5 + 2 * w} c={ink.text}>{net}</T>
          <L c={c} p={[[x, 71 + 2 * w], [x, 84 + 2 * w]]} /><T x={x} y={95 + 2 * w} c={ink.text}>{out}</T></g>;
        const y = 200;
        return <g>
          {column(a, ink.amber, 'picture', { duck: DUCK, berry: BERRY }, [1, 0], 'learner', 'its button')}
          {column(b, ink.blue, 'next picture', { duck: [2, 2], berry: BERRY }, [0, -1], 'slow copy', 'highest')}
          <L c={ink.blue} p={[[b, y], [b, y + 14]]} /><T x={b} y={y + 26} c={ink.blue}>reward + 0.95 ×</T>
          <L c={ink.amber} p={[[a, y], [a, y + 48], [E / 2 - 22, y + 48]]} /><L c={ink.blue} p={[[b, y + 31], [b, y + 48], [E / 2 + 22, y + 48]]} />
          <T x={E / 2} y={y + 51.5} c={ink.point} b>loss</T><T x={E / 2} y={y + 70} c={ink.muted}>trains the learner only</T>
        </g>; }}
    </Canvas>
    <Key items={PICTURE_KEY} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function ViewsFigure() {
  return <Figure id="rrl-views">
    <Canvas label="One next picture is shifted twice. The slow copy gives a highest value of 0.86 for one view and 0.90 for the other. Their mean, 0.88, goes into the target." max={340} height={136}>
      {E => { const u = 5.6, w = 9 * u, m = E * 0.44, n = E * 0.76, state = { duck: [2, 2], berry: BERRY };
        return <g>
          <Picture x={2} y={40} u={u} {...state} /><T x={2 + w / 2} y={106}>next</T><T x={2 + w / 2} y={121}>picture</T>
          {[[10, [0, -1], '0.86'], [74, [-1, 1], '0.90']].map(([y, offset, v]) => <g key={v}>
            <L c={ink.blue} p={[[5 + w, 40 + w / 2], [m - w / 2 - 2, y + w / 2]]} /><Picture x={m - w / 2} y={y} u={u} {...state} offset={offset} frame={ink.blue} />
            <L c={ink.blue} p={[[m + w / 2 + 2, y + w / 2], [n - 15, y + w / 2]]} /><T x={n} y={y + w / 2 + 3.5} c={ink.text}>{v}</T>
            <L c={ink.blue} p={[[n, y + w / 2 + (y < 40 ? 7 : -10)], [E - 22, y < 40 ? 57 : 76]]} /></g>)}
          <T x={E - 2} y={70} a="end" c={ink.point} b>0.88</T><T x={E - 2} y={94} a="end" c={ink.muted}>mean</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const SCORES = [[1.8, 0.4, 2.0], [0.2, 1.6, 1.8], [2.0, 2.0, 3.8]];
const TRIO = [{ duck: [2, 1], berry: [2, 4] }, { duck: [0, 3], berry: [4, 0] }, { duck: [3, 4], berry: [1, 2] }];
export function MatchingFigure() {
  return <Figure id="rrl-matching">
    <Canvas label={`Three pictures, each shifted twice. Rows: first views. Columns: second views. Scores: ${SCORES.map(r => r.map(v => v.toFixed(1)).join(', ')).join('; ')}. The right partners lie on the diagonal.`} max={300} height={186}>
      {E => { const u = 4.2, w = 9 * u, x0 = 52, c = (E - x0 - 2) / 3, h = 42, y0 = 58;
        return <g>
          <T x={E - 2} y={10} a="end" c={ink.blue}>second view, slow encoder</T>
          {TRIO.map((s, i) => <g key={i}><Picture x={x0 + (i + 0.5) * c - w / 2} y={16} u={u} {...s} offset={[[0, 1], [1, 0], [-1, -1]][i]} frame={ink.blue} /><Picture x={6} y={y0 + i * h + 2} u={u} {...s} offset={[[1, 0], [-1, 1], [0, 1]][i]} frame={ink.amber} /></g>)}
          {SCORES.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}><R x={x0 + j * c + 2} y={y0 + i * h + 2} w={c - 4} h={h - 4} c={i === j ? ink.point : '#4a4640'} sw={i === j ? 2.2 : 1} fill={ink.violet} o={v / 6} /><T x={x0 + (j + 0.5) * c} y={y0 + (i + 0.5) * h + 3.5} c={ink.text} b={i === j}>{v.toFixed(1)}</T></g>))}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'rows: first view, trained encoder', shape: 'square', c: ink.amber, hollow: true }, { name: 'columns: second view of the same three pictures', shape: 'square', c: ink.blue, hollow: true }, { name: 'white frame: the right partner', shape: 'square', c: ink.point, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ results */

const print = (v, signed) => `${signed && v > 0 ? '+' : ''}${v.toFixed(2)}`.replace('-', '−');
/** One row for each arm: every run a dot, the middle-half mean a white stroke, its interval a bar. */
export function RowsPlot({ id, name, axis, from = 0, to = 1, ticks = [0, 0.25, 0.5, 0.75, 1], signed = false, marks }) {
  const { rows, refs = [] } = PLOTS[name], step = 34;
  const said = rows.map(r => `${r.name} ${print(r.mid, signed)}, interval ${print(r.low, signed)} to ${print(r.high, signed)}`).join('; ');
  return <Figure id={id}>
    <Canvas label={`${axis}. ${said}.`} max={440} height={rows.length * step + 36}>
      {E => { const X = v => 12 + ((v - from) / (to - from)) * (E - 24), end = rows.length * step + 4;
        return <g>
          {rows.map((r, i) => { const y = i * step + 4, m = y + 23;
            return <g key={r.name}><T x={2} y={y + 9} a="start" c={ink.text}>{r.name}</T><T x={E - 2} y={y + 9} a="end">{print(r.mid, signed)} [{print(r.low, signed)}, {print(r.high, signed)}]</T>
              <L plain c="#3a3631" sw={1} p={[[X(from), m], [X(to), m]]} />
              {refs.map(ref => <L key={ref.name} plain c={ref.c} dash={ref.dash} sw={1.8} p={[[X(ref.at), y + 14], [X(ref.at), y + 32]]} />)}
              <L plain c={ink.point} sw={5} p={[[X(r.low), m], [X(r.high), m]]} />
              {r.runs.map((v, k) => <C key={k} x={X(v)} y={m} r={2.7} c={r.c || ink.amber} fill="none" sw={1.4} />)}
              <L plain c={ink.point} sw={2.6} p={[[X(r.mid), m - 7], [X(r.mid), m + 7]]} /></g>; })}
          {ticks.map(t => <g key={t}><L plain c={ink.axis} p={[[X(t), end + 1], [X(t), end + 6]]} /><T x={X(t)} y={end + 16} a={t === from ? 'start' : t === to ? 'end' : 'middle'}>{signed ? print(t, true) : num(t)}</T></g>)}
          <T x={E / 2} y={end + 29} c={ink.muted}>{axis}</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.amber, hollow: true }, { name: 'middle-half mean; the numbers in brackets and the thick bar are its 95% interval', line: true, c: ink.point }, ...(marks || refs.map(ref => ({ name: `${ref.name} ${ref.at.toFixed(2)}`, line: true, c: ref.c, dash: ref.dash })))]} />
  </Figure>;
}
