import { C, Canvas, Clip, Figure, Key, L, R, T, Waiting, ink, num, useSaved } from './DqnShared.jsx';

/* Drawings of the DQN lesson. */

const cell = '#3a3631', BUTTONS = ['left', 'right', 'stay'];
/** A Catch picture: 10 rows, 5 columns, one lit ball pixel and one lit bat pixel. */
export function Picture({ x, y, u, ball, bat }) {
  return <g><R x={x} y={y} w={5 * u} h={10 * u} r={0} c={ink.line} fill={ink.fill} sw={1} />
    {[1, 2, 3, 4].map(i => <L key={`c${i}`} plain c={cell} sw={0.7} p={[[x + i * u, y], [x + i * u, y + 10 * u]]} />)}
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <L key={`r${i}`} plain c={cell} sw={0.7} p={[[x, y + i * u], [x + 5 * u, y + i * u]]} />)}
    <R x={x + ball[1] * u} y={y + ball[0] * u} w={u} h={u} r={0} c="none" fill={ink.point} />
    <R x={x + bat * u} y={y + 9 * u} w={u} h={u} r={0} c="none" fill={ink.neutral} /></g>;
}

/* ------------------------------------------------------------ opening */

export function PairFigure({ values = false }) {
  return <Figure id={values ? 'dqn-pair-values' : 'dqn-pair'}>
    <Canvas label={`Two states. s1 leads to s2. s2 leads back to itself with chance 0.9 and ends the episode with chance 0.1. Every reward is 0.${values ? ' The guesses are w at s1 and 2w at s2.' : ''}`} max={320} height={values ? 104 : 88}>
      {E => { const y = 50, a = E * 0.16, b = E * 0.55, end = E - 14, r = 14;
        return <g>
          <L c={ink.line} p={[[a + r, y], [b - r - 1, y]]} /><T x={(a + b) / 2} y={y - 7} c={ink.muted}>always</T>
          <C x={a} y={y} r={r} c={ink.neutral} /><T x={a} y={y + 3.6} c={ink.text}>s1</T>
          <C x={b} y={y} r={r} c={ink.neutral} /><T x={b} y={y + 3.6} c={ink.text}>s2</T>
          <L c={ink.line} p={[[b - 7, y - 13], [b - 9, y - 27], [b + 9, y - 27], [b + 7, y - 14]]} /><T x={b + 15} y={y - 25} a="start" c={ink.muted}>0.9</T>
          <L c={ink.line} p={[[b + r, y], [end - 9, y]]} /><T x={(b + r + end - 9) / 2} y={y - 7} c={ink.muted}>0.1</T>
          <R x={end - 8} y={y - 8} w={16} h={16} r={0} c={ink.neutral} fill={ink.neutral} o={0.5} />
          <T x={end + 10} y={y + 22} a="end" c={ink.muted}>end</T>
          {values ? <g><T x={a} y={y + 30} c={ink.online}>guess w</T><T x={b} y={y + 30} c={ink.online}>guess 2w</T><T x={(a + b) / 2} y={y + 50} c={ink.muted}>one shared weight w</T></g>
            : <T x={(a + b) / 2} y={y + 32} c={ink.muted}>every reward is 0</T>}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

export function NetworkFigure() {
  return <Figure id="dqn-network">
    <Canvas label="A picture of 10 rows and 5 columns with a ball in row 3, column 1 and a bat in the bottom row, column 2. Its 50 pixels enter a network with two hidden layers of 64 units. The network returns three numbers at once: the values of left, right and stay." max={400} height={136}>
      {E => { const u = 9.6, x0 = 4, y0 = 14, xa = x0 + 5 * u, out = E - 58, h1 = xa + (out - xa) * 0.36, h2 = xa + (out - xa) * 0.7, ys = [34, 48, 62, 76, 90], yo = [38, 62, 86];
        return <g>
          <Picture x={x0} y={y0} u={u} ball={[3, 1]} bat={2} />
          {ys.map(y => <g key={y}>{[24, 62, 100].map(z => <L key={z} plain c={cell} sw={0.8} p={[[xa + 1, z], [h1, y]]} />)}{ys.map(z => <L key={`h${z}`} plain c={cell} sw={0.6} p={[[h1, y], [h2, z]]} />)}{yo.map(z => <L key={`o${z}`} plain c={cell} sw={0.8} p={[[h2, y], [out, z]]} />)}</g>)}
          {ys.map(y => <g key={y}><C x={h1} y={y} r={4} c={ink.online} /><C x={h2} y={y} r={4} c={ink.online} /></g>)}
          {yo.map((y, i) => <g key={y}><C x={out} y={y} r={4.6} c={ink.online} fill={ink.online} /><T x={out + 9} y={y + 3.5} a="start" c={ink.text}>{BUTTONS[i]}</T></g>)}
          <T x={(h1 + h2) / 2} y={14} c={ink.online}>weights w</T>
          <T x={x0 + 2.5 * u + 1} y={124} c={ink.muted}>50 pixels</T><T x={(h1 + h2) / 2} y={124} c={ink.muted}>2 × 64</T><T x={E - 2} y={124} a="end" c={ink.muted}>3 values</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/** Shade for a change of size v, on a fixed scale up to 0.1. */
const shade = v => Math.min(1, Math.abs(v) / 0.1);
export function SpreadFigure() {
  const { data, error } = useSaved('one-update.json');
  if (!data) return <Waiting error={error} what="changes after one update" />;
  const grids = [['a table', (r, c) => (r === 2 && c === 1 ? data[2][1] : 0)], ['a network', (r, c) => data[r][c]]], five = [0, 1, 2, 3, 4];
  return <Figure id="dqn-spread"><div className="dqn-pair">{grids.map(([name, value]) => <Canvas key={name} max={236} height={192}
    label={`${name}: change of the value of stay in 25 pictures after one correction, in hundredths. ${five.map(r => `Bat column ${r}: ${five.map(c => num(value(r, c) * 100, 0)).join(', ')}`).join('. ')}.`}>
    {E => { const u = 30, x = 44, y = 24;
      return <g><T x={x + 2.5 * u} y={12} c={ink.text}>{name}</T>
        {five.map(r => five.map(c => { const v = value(r, c), small = Math.abs(v) < 0.005;
          return <g key={`${r}${c}`}><R x={x + c * u} y={y + r * u} w={u} h={u} r={0} c={cell} sw={0.8} fill={v < 0 ? ink.other : ink.online} o={0.62 * shade(v)} /><T x={x + (c + 0.5) * u} y={y + (r + 0.5) * u + 3.6} c={small ? ink.muted : ink.text}>{small ? '0' : num(v * 100, 0)}</T></g>; }))}
        <R x={x + u} y={y + 2 * u} w={u} h={u} r={0} c={ink.point} sw={2.4} />
        {five.map(r => <T key={r} x={x - 6} y={y + (r + 0.5) * u + 3.6} a="end" c={ink.muted}>{r === 0 ? 'bat 0' : r}</T>)}
        <T x={x + 2.5 * u} y={y + 5 * u + 12} c={ink.muted}>ball column 0 to 4</T></g>; }}
  </Canvas>)}</div>
  <Key items={[{ name: 'the corrected picture', shape: 'square', c: ink.point, hollow: true }, { name: 'value rose', shape: 'square', c: ink.online }]} /></Figure>;
}

/* ------------------------------------------------------------ section 3 */

const SCATTER = [2, 5, 7, 11, 13, 16, 18, 21];
export function RingFigure() {
  return <Figure id="dqn-ring">
    <Canvas label="A replay buffer as a row of 24 slots. The newest step was stored in slot 9; the next one will overwrite slot 10, which holds the oldest. Eight slots scattered over the whole buffer are read for one batch. Without replay, the batch would be the eight newest slots, 2 to 9." max={420} height={124}>
      {E => { const w = (E - 6) / 24, X = i => 3 + i * w, y = 44;
        return <g>
          <T x={X(9) + w / 2} y={12} c={ink.online}>newest step</T><L c={ink.online} p={[[X(9) + w / 2, 17], [X(9) + w / 2, y - 3]]} />
          {Array.from({ length: 24 }, (_, i) => <R key={i} x={X(i)} y={y} w={w} h={18} r={0} c={ink.axis} sw={0.9} fill={i === 9 ? ink.online : ink.fill} o={i === 9 ? 0.7 : 1} />)}
          {SCATTER.map(i => <g key={i}><L plain c={ink.target} sw={1.2} p={[[X(i) + w / 2, y + 18], [X(i) + w / 2, y + 30]]} /><C x={X(i) + w / 2} y={y + 9} r={Math.min(3, w * 0.32)} c={ink.target} fill={ink.target} /></g>)}
          <L plain c={ink.target} sw={1.2} p={[[X(2) + w / 2, y + 30], [X(21) + w / 2, y + 30]]} />
          <T x={E / 2} y={y + 43} c={ink.target}>with replay: read anywhere</T>
          <L plain c={ink.bad} sw={2} dash="4 3" p={[[X(2), y + 54], [X(10), y + 54]]} />
          <T x={X(2)} y={y + 68} a="start" c={ink.bad}>without: the latest ones</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ results: every run */

/** One row per arm: a dot for each run, the middle-half mean and its interval. */
export function RunsFigure({ id, arms, label }) {
  const { data, error } = useSaved('results.json');
  if (!data) return <Waiting error={error} what="results of the runs" />;
  return <Figure id={id}>
    <Canvas max={430} height={arms.length * 34 + 34} label={`${label} ${arms.map(([key, name]) => `${name}: ${num(data[key].iqm, 2)}, interval ${num(data[key].interval[0], 2)} to ${num(data[key].interval[1], 2)}`).join('. ')}.`}>
      {E => { const X = v => 10 + (v + 0.7) / 1.75 * (E - 20), base = arms.length * 34;
        return <g>{[-0.6, 0, 0.5, 1].map(v => <g key={v}><L plain c={v === -0.6 ? ink.bad : cell} dash={v === -0.6 ? '4 3' : undefined} sw={0.9} p={[[X(v), 14], [X(v), base + 4]]} /><T x={X(v)} y={base + 17} c={v === -0.6 ? ink.bad : ink.muted}>{num(v, 1)}</T></g>)}
          {arms.map(([key, name], i) => { const y = 25 + i * 34, r = data[key];
            return <g key={key}><R x={0} y={y - 22} w={name.length * 6.1 + 6} h={12} r={0} c="none" fill={ink.ground} /><T x={2} y={y - 13} a="start" c={ink.text}>{name}</T>
              {r.speed.map((v, j) => <C key={j} x={X(v)} y={y + (j % 5 - 2) * 1.7} r={2} c={ink.target} fill={ink.target} sw={0.5} />)}
              <L plain c={ink.online} sw={2.2} p={[[X(r.interval[0]), y + 9], [X(r.interval[1]), y + 9]]} /><L plain c={ink.online} sw={3} p={[[X(r.iqm), y + 5], [X(r.iqm), y + 13]]} /></g>; })}
          <T x={E / 2} y={base + 31} c={ink.muted}>average evaluation return</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.target }, { name: 'mean of the middle half, with its 95% interval', line: true, c: ink.online }, { name: 'random buttons', line: true, dash: '4 3', c: ink.bad }]} />
  </Figure>;
}

/** Largest |Q| of every run: how far the values rose above anything Catch can pay. */
export function LargestFigure({ id, arms, limit }) {
  const { data, error } = useSaved('results.json');
  if (!data) return <Waiting error={error} what="largest values of the runs" />;
  const top = limit, beyond = key => data.values[key].filter(v => v > limit);
  return <Figure id={id}>
    <Canvas max={430} height={arms.length * 28 + 34} label={`Largest value reached in each run; no true value exceeds 1. ${arms.map(([key, name]) => `${name}: ${num(Math.min(...data.values[key]), 2)} to ${num(Math.max(...data.values[key]), 2)}`).join('. ')}.`}>
      {E => { const X = v => 10 + v / top * (E - 20), base = arms.length * 28, marks = [0, 1, ...(top > 2 ? [Math.round(top / 2)] : []), top].filter((v, i, all) => all.indexOf(v) === i);
        return <g>{marks.map(v => <g key={v}><L plain c={v === 1 ? ink.text : cell} dash={v === 1 ? '5 4' : undefined} sw={v === 1 ? 1.3 : 0.9} p={[[X(v), 14], [X(v), base + 4]]} /><T x={X(v)} y={base + 17} c={v === 1 ? ink.text : ink.muted}>{v}</T></g>)}
          {arms.map(([key, name], i) => { const y = 25 + i * 28;
            return <g key={key}><R x={0} y={y - 22} w={name.length * 6.1 + 6} h={12} r={0} c="none" fill={ink.ground} /><T x={2} y={y - 13} a="start" c={ink.text}>{name}</T>{beyond(key).length > 0 && <T x={E - 2} y={y - 13} a="end" c={ink.bad} halo={5}>{beyond(key).length} runs, up to {num(Math.max(...beyond(key)), 0)} →</T>}{data.values[key].map((v, j) => v <= limit && <C key={j} x={X(v)} y={y + (j % 5 - 2) * 1.7} r={2} c={ink.target} fill={ink.target} sw={0.5} />)}</g>; })}
          <T x={E / 2} y={base + 31} c={ink.muted}>largest |Q| in a run</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.target }, { name: 'the largest return in Catch, 1', line: true, dash: '5 4', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function CopiesFigure() {
  const value = t => 1 - Math.exp(-t / 34), jumps = [0, 25, 50, 75, 100];
  return <Figure id="dqn-copies">
    <Canvas label="Above: the online network w learns at every update; the target network w minus is a frozen copy that supplies the next value; every C updates w is copied into it. Below: the value learned by the online network moves smoothly, the value read from the target network moves in steps, once every C updates." max={400} height={214}>
      {E => { const b = 82, x2 = E - b - 2, X = t => 12 + t / 100 * (E - 24), Y = v => 192 - v * 66;
        return <g>
          <R x={2} y={6} w={b} h={42} c={ink.online} fill={ink.fill} sw={1.8} /><T x={2 + b / 2} y={23} c={ink.online}>online, w</T><T x={2 + b / 2} y={38} c={ink.muted}>learns</T>
          <R x={x2} y={6} w={b} h={42} c={ink.target} fill={ink.fill} sw={1.8} dash="5 3" /><T x={x2 + b / 2} y={23} c={ink.target}>target, w⁻</T><T x={x2 + b / 2} y={38} c={ink.muted}>frozen</T>
          <L c={ink.neutral} p={[[b + 3, 18], [x2 - 1, 18]]} /><T x={E / 2} y={12} c={ink.neutral}>copy</T><T x={E / 2} y={31} c={ink.muted}>every C</T>
          <L c={ink.target} p={[[x2 + b / 2, 49], [x2 + b / 2, 60], [2 + b / 2, 60], [2 + b / 2, 50]]} /><T x={E / 2} y={73} c={ink.target}>next value for the target</T>
          <T x={12} y={96} a="start" c={ink.muted}>a value, as each network has it</T>
          <Clip x={0} y={98} w={E} h={112}>
            <L plain c={ink.axis} sw={1} p={[[12, 192], [E - 10, 192]]} />
            <L plain c={ink.online} sw={2.4} p={Array.from({ length: 51 }, (_, i) => [X(i * 2), Y(value(i * 2))])} />
            <L plain c={ink.target} sw={2} dash="5 3" p={jumps.slice(0, 4).flatMap(t => [[X(t), Y(value(t))], [X(t + 25), Y(value(t))]])} />
            {jumps.slice(1, 4).map(t => <L key={t} plain c={ink.axis} sw={1} p={[[X(t), 192], [X(t), 197]]} />)}
          </Clip>
          <T x={E / 2} y={208} c={ink.muted}>updates; a tick at each copy</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const Box = ({ x, y, w, h, c, dash, text, tc = ink.text }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} sw={1.7} dash={dash} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={tc}>{text}</T></g>;
export function LoopFigure() {
  return <Figure id="dqn-loop">
    <Canvas label="The loop of DQN. The game sends a picture to the online network w, which picks an action; the step is stored in the replay buffer. A batch from the buffer goes to the online network, for the value of the action taken, and to the target network w minus, for the next value. Their difference is the error, which corrects w. Every C updates, w is copied into w minus." max={360} height={262}>
      {E => { const b = 84, r = E - b - 2, m = E / 2;
        return <g>
          <Box x={2} y={6} w={b} h={34} c={ink.neutral} text="the game" />
          <Box x={r} y={6} w={b} h={34} c={ink.online} text="online, w" tc={ink.online} />
          <L c={ink.line} p={[[b + 3, 15], [r - 1, 15]]} /><T x={m} y={11} c={ink.muted}>picture</T>
          <L c={ink.line} p={[[r - 1, 32], [b + 3, 32]]} /><T x={m} y={45} c={ink.muted}>action</T>
          <L c={ink.line} p={[[2 + b / 2, 41], [2 + b / 2, 79]]} /><T x={2 + b / 2 + 5} y={64} a="start" c={ink.muted}>one step</T>
          <Box x={2} y={80} w={b} h={34} c={ink.neutral} text="buffer" />
          <L c={ink.line} p={[[b + 3, 97], [r - 1, 97]]} /><T x={m} y={92} c={ink.muted}>batch</T>
          <Box x={r} y={80} w={b} h={34} c={ink.target} dash="5 3" text="target, w⁻" tc={ink.target} />
          <L c={ink.neutral} dash="2 3" p={[[r + b - 14, 41], [r + b - 14, 79]]} /><T x={r + b - 19} y={64} a="end" c={ink.muted}>copy</T>
          <L c={ink.online} p={[[2 + b / 2, 115], [2 + b / 2, 143]]} /><L c={ink.target} p={[[r + b / 2, 115], [r + b / 2, 143]]} />
          <Box x={2} y={144} w={b + 14} h={32} c={ink.online} text="value by w" tc={ink.online} />
          <Box x={r - 14} y={144} w={b + 14} h={32} c={ink.target} text="learning target" tc={ink.target} />
          <L plain c={ink.line} p={[[2 + b / 2, 177], [2 + b / 2, 196], [m - 28, 196]]} /><L plain c={ink.line} p={[[r + b / 2, 177], [r + b / 2, 196], [m + 28, 196]]} />
          <T x={m} y={200} c={ink.point} b>error δ</T>
          <L c={ink.online} p={[[m, 206], [m, 226]]} /><T x={m} y={240} c={ink.online}>one update of w</T>
          <T x={m} y={256} c={ink.muted}>then play on</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function ClocksFigure() {
  const rows = [['frames', 32, ink.neutral, 1], ['agent steps', 8, ink.online, 4], ['updates', 2, ink.target, 16]];
  return <Figure id="dqn-clocks">
    <Canvas label="Three clocks over the same 32 frames: 32 frames, 8 agent steps, 2 updates." max={400} height={112}>
      {E => <g>{rows.map(([name, n, c, every], j) => { const y = 24 + j * 36, X = i => 6 + (i + 0.5) * (E - 12) / 32;
        return <g key={name}><T x={6} y={y - 9} a="start" c={c}>{n} {name}</T><L plain c={cell} p={[[6, y + 4], [E - 6, y + 4]]} />{Array.from({ length: n }, (_, i) => <L key={i} plain c={c} sw={j ? 2.6 : 1.3} p={[[X(i * every + every - 1), y - 4], [X(i * every + every - 1), y + 9]]} />)}</g>; })}</g>}
    </Canvas>
  </Figure>;
}

export function LossFigure() {
  const kinds = [['squared error', ink.neutral, undefined, d => d * d / 2], ['Huber: slope at most 1', ink.online, undefined, d => (Math.abs(d) <= 1 ? d * d / 2 : Math.abs(d) - 0.5)], ['the loss itself cut at 1', ink.bad, '4 3', d => Math.min(1, d * d / 2)]];
  return <Figure id="dqn-loss">
    <Canvas label="Three losses against the error from minus 3 to 3. The squared error rises ever more steeply. The Huber loss follows it up to 1 and then rises as a straight line. A loss cut off at 1 is flat for errors beyond about 1.4, so it has no slope there." max={360} height={172}>
      {E => { const X = d => 24 + (d + 3) / 6 * (E - 34), Y = v => 142 - v / 4.6 * 116, xs = Array.from({ length: 121 }, (_, i) => -3 + i / 20);
        return <g><T x={4} y={11} a="start" c={ink.muted}>loss</T>{[0, 2, 4].map(v => <g key={v}><L plain c={cell} sw={0.8} p={[[24, Y(v)], [E - 10, Y(v)]]} /><T x={18} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          {kinds.map(([name, c, dash, f]) => <L key={name} plain c={c} dash={dash} sw={2.3} p={xs.map(d => [X(d), Y(f(d))])} />)}
          {[-3, -1, 0, 1, 3].map(d => <T key={d} x={X(d)} y={156} c={ink.muted}>{num(d)}</T>)}<T x={E / 2 + 7} y={169} c={ink.muted}>error δ</T></g>; }}
    </Canvas>
    <Key items={kinds.map(([name, c, dash]) => ({ name, c, dash, line: true }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function StreamsFigure() {
  return <Figure id="dqn-streams">
    <Canvas label="The dueling network. The hidden layers split into two streams. One gives a single number V for the picture, the other one advantage for each action. V plus the advantage minus the mean advantage gives the value of each action." max={400} height={136}>
      {E => { const x2 = E * 0.42, x3 = E * 0.72, out = E - 46, ya = [70, 86, 102], yo = [36, 60, 84];
        return <g>
          <R x={4} y={26} w={40} h={76} c={ink.neutral} fill={ink.fill} /><T x={24} y={61} c={ink.text}>hidden</T><T x={24} y={74} c={ink.text}>layers</T>
          <L c={ink.line} p={[[45, 48], [x2 - 9, 26]]} /><L c={ink.line} p={[[45, 78], [x2 - 9, 86]]} />
          <C x={x2} y={26} r={6} c={ink.point} fill={ink.point} /><T x={x2} y={12} c={ink.point}>V</T>
          {ya.map(y => <C key={y} x={x2} y={y} r={4.6} c={ink.online} fill={ink.online} />)}<T x={x2} y={122} c={ink.online}>advantages</T>
          <L c={ink.line} p={[[x2 + 8, 28], [x3 - 11, 54]]} />{ya.map(y => <L key={y} plain c={ink.line} p={[[x2 + 6, y], [x3 - 10, 61]]} />)}
          <C x={x3} y={60} r={10} c={ink.neutral} /><T x={x3} y={63.8} c={ink.text}>+</T><T x={x3 + 12} y={102} c={ink.muted}>mean</T><T x={x3 + 12} y={115} c={ink.muted}>taken out</T>
          {yo.map((y, i) => <g key={y}><L c={ink.line} p={[[x3 + 11, 60 + (y - 60) * 0.35], [out - 6, y]]} /><C x={out} y={y} r={4.6} c={ink.online} fill={ink.ground} /><T x={out + 9} y={y + 3.5} a="start" c={ink.text}>{BUTTONS[i]}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function SiblingsFigure() {
  const parts = [['separate outputs', [1, 0, 0, 0]], ['dueling outputs', [1.75, 0.75, 0.75, 0.75]]];
  return <Figure id="dqn-siblings"><div className="dqn-pair">{parts.map(([name, change]) => <Canvas key={name} max={236} height={118} label={`${name}: change of the four action values after one unit step on action 1: ${change.join(', ')}.`}>
    {E => { const X = i => E * (i + 0.5) / 4;
      return <g><T x={E / 2} y={11} c={ink.text}>{name}</T><T x={E / 2} y={25} c={ink.muted}>change of each Q</T><L plain c={ink.axis} p={[[6, 98], [E - 6, 98]]} />
        {change.map((v, i) => <g key={i}><R x={X(i) - 13} y={98 - v * 32} w={26} h={Math.max(0.8, v * 32)} r={0} c={i ? ink.target : ink.online} fill={i ? ink.target : ink.online} o={0.55} /><T x={X(i)} y={98 - v * 32 - 4} c={ink.text}>{v ? `+${v}` : '0'}</T><T x={X(i)} y={112} c={i ? ink.muted : ink.text}>{`a${i + 1}`}</T></g>)}</g>; }}
  </Canvas>)}</div></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function TreeFigure() {
  const rows = [[10], [4, 6], [3, 1, 4, 2]], path = [0, 1, 2];
  return <Figure id="dqn-tree">
    <Canvas label="A sum tree with four leaves holding the priorities 3, 1, 4 and 2. Their parents hold 4 and 6, the root 10. A draw at 5.5 is not below 4, so it goes to the second parent with 1.5 left; 1.5 is below 4, so it ends at the third leaf." max={340} height={152}>
      {E => { const X = (j, i) => E * (i + 0.5) / 2 ** j, Y = j => 16 + j * 48;
        return <g>
          {rows.slice(1).flatMap((row, j) => row.map((_, i) => { const on = path[j + 1] === i;
            return <L key={`${j}${i}`} plain={!on} c={on ? ink.point : cell} sw={on ? 2 : 1.2} p={[[X(j, Math.floor(i / 2)), Y(j) + 12], [X(j + 1, i), Y(j + 1) - (on ? 13 : 12)]]} />; }))}
          {rows.map((row, j) => row.map((v, i) => { const on = path[j] === i; return <g key={`${j}${i}`}><R x={X(j, i) - 14} y={Y(j) - 12} w={28} h={24} c={on ? ink.point : ink.axis} fill={ink.fill} sw={on ? 2 : 1.2} /><T x={X(j, i)} y={Y(j) + 3.6} c={ink.text}>{v}</T></g>; }))}
          <T x={X(0, 0) + 20} y={Y(0) + 3.6} a="start" c={ink.muted}>draw 5.5</T><T x={E - 1} y={Y(1) - 16} a="end" c={ink.muted}>1.5 left</T>
          <T x={E / 2} y={147} c={ink.muted}>priorities of four stored steps</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function PathFigure() {
  return <Figure id="dqn-path">
    <Canvas label="A stored path of three steps. The first action is the one whose value is corrected. The second and third actions were chosen by the old policy that collected the data. After the third reward, the largest value of the target network stands for everything that follows." max={420} height={122}>
      {E => { const X = i => 14 + i * (E - 40) / 3, y = 46;
        return <g>{[0, 1, 2].map(i => <g key={i}><L c={i ? ink.bad : ink.online} dash={i ? '4 3' : undefined} sw={2} p={[[X(i) + 8, y], [X(i + 1) - 9, y]]} /><T x={(X(i) + X(i + 1)) / 2} y={y - 9} c={i ? ink.bad : ink.online}>{['given', 'old', 'old'][i]}</T><T x={(X(i) + X(i + 1)) / 2} y={y + 16} c={ink.neutral}>{`r${i + 1}`}</T></g>)}
          {[0, 1, 2, 3].map(i => <C key={i} x={X(i)} y={y} r={8} c={i === 3 ? ink.target : ink.neutral} fill={i === 3 ? ink.target : ink.fill} />)}
          <T x={E - 2} y={y - 18} a="end" c={ink.target}>max Q</T>
          <L plain c={ink.neutral} sw={1.4} p={[[X(0), 74], [X(0), 82], [X(3), 82], [X(3), 74]]} />
          <T x={E / 2} y={97} c={ink.text}>r1 + γ r2 + γ² r3 + γ³ max Q</T><T x={E / 2} y={114} c={ink.muted}>the target for n = 3</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

/** shares: percent of choices that change, from the smallest gaps to the largest. */
export function GapFigure({ shares }) {
  return <Figure id="dqn-gap">
    <Canvas label={`Share of noisy choices that differ from the choice without noise, for pictures grouped by the gap between best and second-best value: ${shares.map(v => `${num(v, 1)} percent`).join(', ')}, from the smallest gaps to the largest.`} max={360} height={152}>
      {E => { const w = (E - 40) / 4, Y = v => 112 - v / 50 * 78;
        return <g><T x={4} y={11} a="start" c={ink.online}>choices changed by the noise</T>{[0, 25, 50].map(v => <g key={v}><L plain c={cell} sw={0.8} p={[[34, Y(v)], [E - 4, Y(v)]]} /><T x={30} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}%</T></g>)}
          {shares.map((v, i) => <g key={i}><R x={40 + i * w} y={Y(v)} w={w - 12} h={Math.max(0.8, 112 - Y(v))} r={0} c={ink.online} fill={ink.online} o={0.55} /><T x={40 + i * w + (w - 12) / 2} y={Y(v) - 4} c={ink.text}>{`${num(v, v < 1 ? 1 : 0)}%`}</T></g>)}
          <T x={40} y={127} a="start" c={ink.muted}>smallest gap</T><T x={E - 4} y={127} a="end" c={ink.muted}>largest</T><T x={(34 + E) / 2} y={146} c={ink.muted}>best minus second-best value</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 11 */

export function MapFigure() {
  return <Figure id="dqn-map">
    <Canvas label="Where each part acts. Noisy layers act where the action is chosen. Prioritised replay acts where the batch is drawn. The n-step target and double DQN act on the target. Dueling and the return distribution change the network and its output." max={420} height={192}>
      {E => { const w = E * 0.44, r = E - w - 2, item = (x, y, title, extra) => <g key={title}><R x={x} y={y} w={w} h={26 + extra.length * 14} c={ink.axis} fill={ink.fill} /><T x={x + w / 2} y={y + 16} c={ink.text}>{title}</T>{extra.map((text, i) => <T key={text} x={x + w / 2} y={y + 31 + i * 14} c={ink.online}>{text}</T>)}</g>;
        return <g>
          {item(2, 4, 'network', ['dueling', 'distribution'])}{item(r, 4, 'action', ['noisy layers'])}
          {item(r, 92, 'stored steps', ['prioritised'])}{item(2, 92, 'target', ['double', 'n steps'])}
          <L c={ink.line} p={[[w + 3, 26], [r - 1, 26]]} /><L c={ink.line} p={[[r + w / 2, 45], [r + w / 2, 91]]} /><L c={ink.line} p={[[r - 1, 114], [w + 3, 114]]} /><L c={ink.line} p={[[2 + w / 2, 91], [2 + w / 2, 59]]} />
          <T x={E / 2} y={170} c={ink.muted}>the DQN loop, with the parts</T><T x={E / 2} y={184} c={ink.muted}>that change each station</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function JudgeFigure() {
  const online = [0.2, 0.4, 0.5], target = [0.7, 0.4, 0.3];
  return <Figure id="dqn-judge">
    <Canvas label="Values of the next picture for left, right and stay. The online network says 0.2, 0.4, 0.5; its largest is stay. The target network says 0.7, 0.4, 0.3; its largest is left. Plain DQN reads 0.7, the target network's value of left. Double DQN reads 0.3, the target network's value of stay." max={360} height={222}>
      {E => { const w = (E - 16) / 3, X = i => 8 + (i + 0.5) * w;
        return <g>{[['online w: value of each action', online, ink.online, 2], ['target w⁻: value of each action', target, ink.target, 0]].map(([name, values, c, chosen], j) => { const top = 6 + j * 110, base = top + 72;
          return <g key={name}><T x={8} y={top + 7} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[8, base], [E - 8, base]]} />
            {values.map((v, i) => { const read = j === 1 && i === 0 ? 'plain reads' : j === 1 && i === 2 ? 'double reads' : j === 0 && i === 2 ? 'chosen' : null;
              return <g key={i}><R x={X(i) - 15} y={base - v * 44} w={30} h={v * 44} r={0} c={c} fill={c} o={read ? 0.7 : 0.18} /><T x={X(i)} y={base - v * 44 - 5} c={read ? ink.text : ink.muted} b={!!read}>{v}</T><T x={X(i)} y={base + 13} c={ink.neutral}>{BUTTONS[i]}</T>{read && <T x={X(i)} y={base + 26} c={ink.muted}>{read}</T>}</g>; })}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}
