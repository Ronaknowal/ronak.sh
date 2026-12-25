import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './DtrShared.jsx';
import { BEST, PLACES, moving } from '../../../data/decision-transformer-model.js';

/* Drawings of the Decision Transformer lesson. */

const PLAY = 0, REST = 1, BACK = 2;

/** One evening: places from bottom to top, half-hours from left to right.
 *  steps: { place, action, coins, ask? }; torn: number of half-hours that are left on the page. */
export function Strip({ E, y, steps, title, note, c = ink.state, dash, numbers, numbersName, hours = true, coins = true, torn = 8 }) {
  const x0 = 50, w = (E - x0 - 4) / 8, row = 17, top = y + (title ? 18 : 0) + (hours ? 14 : 0), mid = t => x0 + (t + 0.5) * w, at = s => top + (2 - s) * row + row / 2;
  let line = top + 3 * row + 14;
  return <g>
    {title && <T x={2} y={y + 10} a="start" c={ink.text} b>{title}</T>}{note && <T x={E - 3} y={y + 10} a="end" c={ink.got}>{note}</T>}
    {hours && <><T x={2} y={top - 5} a="start" c={ink.muted}>half-h</T>{steps.map((_, t) => <T key={t} x={mid(t)} y={top - 5} c={ink.muted}>{t}</T>)}</>}
    {[2, 1, 0].map(s => <g key={s}><T x={2} y={at(s) + 3.5} a="start" c={ink.muted}>{PLACES[s]}</T><L plain c={ink.axis} sw={0.9} p={[[x0, at(s) + row / 2], [E - 4, at(s) + row / 2]]} /></g>)}
    {steps.slice(0, torn).map((step, t) => { const px = mid(t), py = at(step.place);
      if (step.action === PLAY || step.action === REST) return <Mark key={t} x={px} y={py} size={4.6} c={c} hollow={step.action === REST} />;
      return <L key={t} c={c} sw={2.2} dash={dash} p={[[px - 5, py + (step.action === BACK ? -4 : 4)], [px + 5, py + (step.action === BACK ? 9 : -10)]]} />; })}
    {torn < 8 && <L plain c={ink.warn} sw={2} p={[0, 1, 2, 3, 4, 5, 6].map(i => [x0 + torn * w + (i % 2 ? 3 : -1), top - 2 + i * (3 * row + 34) / 6])} />}
    {coins && <><T x={2} y={line} a="start" c={ink.got}>coins</T>{steps.map((step, t) => <T key={t} x={mid(t) + (t === torn ? 3 : 0)} y={line} c={t < torn ? ink.got : ink.warn}>{t < torn ? step.coins : '?'}</T>)}</>}
    {numbers && <><T x={2} y={line + 16} a="start" c={ink.ask}>{numbersName}</T>{numbers.slice(0, 8).map((g, t) => <T key={t} x={mid(t) + (t === torn ? 3 : 0)} y={line + 16} c={t < torn || numbersName !== 'to come' ? ink.ask : ink.warn}>{g}</T>)}</>}
  </g>;
}
export const stripKey = [{ name: 'plays', shape: 'circle', c: ink.state }, { name: 'rests', shape: 'circle', c: ink.state, hollow: true }, { name: 'an arrow: walks one place', line: true, c: ink.state }];

/* ------------------------------------------------ section 1 */
export function PageFigure() {
  return <Figure id="page">
    <Canvas label="One page of the notebook. Half-hours 0 to 7 run from left to right, the three places from bottom to top. The busker plays at the Station in half-hours 0, 1 and 2, walks on in 3 and plays at the Bridge in 4 to 7. Coins: 3, 3, 3, 0, 3, 3, 3, 3. Coins still to come: 21, 18, 15, 12, 12, 9, 6, 3." height={102} max={300}>
      {E => <Strip E={E} y={2} steps={BEST} numbers={moving(21, 1)} numbersName="to come" />}
    </Canvas>
    <Key items={stripKey} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */
const pile = { 6: ink.got, 3: ink.state, 30: ink.ask, 0: ink.axis };
export function Cards({ E, groups, ask }) {
  const w = (E - 16) / 3, per = 6, size = Math.min(11, (w - 6) / per);
  return <g>{groups.map(([name, cards], g) => { const x = 4 + g * (w + 4); return <g key={name}>
    <T x={x} y={11} a="start" c={ink.text}>{name}</T>
    {cards.map((coins, i) => { const lit = coins === ask; return <R key={i} x={x + (i % per) * size} y={18 + Math.floor(i / per) * 15} w={size - 2} h={12.5} r={1} c={pile[coins]} fill={lit ? pile[coins] : ink.ground} sw={lit ? 2 : 1.1} o={lit ? 0.95 : 1} />; })}
  </g>; })}</g>;
}
export const cardGroups = pages => ['play', 'rest', 'on'].map((name, a) => [name, pages.filter(p => p[0] === a).flatMap(([, g, n]) => Array(n).fill(g))]);
export const cardKey = [{ name: '6 coins', shape: 'square', c: pile[6], hollow: true }, { name: '3 coins', shape: 'square', c: pile[3], hollow: true }, { name: '30 coins', shape: 'square', c: pile[30], hollow: true }, { name: '0 coins', shape: 'square', c: pile[0], hollow: true }];
export function CardsFigure() {
  const pages = [[0, 6, 18], [0, 3, 12], [1, 3, 4], [2, 30, 1], [2, 0, 29]];
  return <Figure id="cards">
    <Canvas label="64 pages as cards in three heaps. Play: 18 cards with 6 coins and 12 with 3. Rest: 4 cards with 3 coins. On: 1 card with 30 coins and 29 with none. The 16 cards with 3 coins are filled: 12 in the first heap, 4 in the second." height={96} max={280}>
      {E => <Cards E={E} groups={cardGroups(pages)} ask={3} />}
    </Canvas>
    <Key items={cardKey} />
    <p className="dtr-caption-note">Each card is a page, standing under its first action. Filled: the pages picked out by asking for 3.</p>
  </Figure>;
}

/* ------------------------------------------------ section 4 */
const early = Array.from({ length: 8 }, (_, t) => ({ place: 0, action: 0, coins: t < 3 ? 3 : 0 }));
const late = BEST.map((step, t) => (t < 3 ? { place: 0, action: 1, coins: 0 } : step));
export function HalvesFigure() {
  return <Figure id="halves">
    <Canvas label="Three evenings under each other. Early: plays at the Station all evening, 9 coins. Late: rests, walks on in half-hour 3 and plays at the Bridge, 12 coins. The joined evening, which stands on no page: plays at the Station, walks on, plays at the Bridge, 21 coins." height={242} max={300}>
      {E => <g>
        <Strip E={E} y={2} steps={early} title="early" note="9 coins" coins={false} />
        <Strip E={E} y={92} steps={late} title="late" note="12 coins" hours={false} coins={false} />
        <R x={1} y={165} w={E - 2} h={75} c={ink.warn} dash="5 4" />
        <Strip E={E} y={167} steps={BEST} title=" joined, on no page" note="21 coins" hours={false} coins={false} c={ink.warn} />
      </g>}
    </Canvas>
    <Key items={stripKey} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */
export function TokensFigure() {
  const rows = [[0, 'asks 21', 'Station', 'play'], [1, 'asks 18', 'Station', 'play'], [2, 'asks 15', 'Station', '?']];
  return <Figure id="tokens">
    <Canvas label="Three half-hours, one under the other, each with three tokens: the number asked for, the state and the action. Half-hour 0: 21, Station, play. Half-hour 1: 18, Station, play. Half-hour 2: 15, Station, and the action still open. An arrow leads from each state token to its action. The same time vector is added to all three tokens of a row." height={150} max={290}>
      {E => { const x0 = 40, gap = 16, w = (E - x0 - 4 - 2 * gap) / 3, x = i => x0 + i * (w + gap); return <g>
        <T x={2} y={11} a="start" c={ink.muted}>time</T>{['number', 'state', 'action'].map((name, i) => <T key={name} x={x(i) + w / 2} y={11} c={[ink.ask, ink.state, ink.got][i]}>{name}</T>)}
        {rows.map(([t, ...cells], r) => { const y = 20 + r * 44; return <g key={t}>
          <T x={14} y={y + 19} c={ink.text}>{t}</T>
          <L plain c={ink.axis} p={[[24, y + 1], [30, y + 1], [30, y + 29], [24, y + 29]]} />
          {cells.map((text, i) => <g key={i}><R x={x(i)} y={y} w={w} h={30} c={[ink.ask, ink.state, ink.got][i]} fill={ink.fill} dash={text === '?' ? '4 3' : undefined} /><T x={x(i) + w / 2} y={y + 19} c={ink.text}>{text}</T></g>)}
          <L c={ink.text} sw={1.8} p={[[x(1) + w + 1, y + 15], [x(2) - 1, y + 15]]} />
        </g>; })}
      </g>; }}
    </Canvas>
    <p className="dtr-caption-note">Read row by row, as a text: 21, Station, play, 18, Station, play, 15, Station. The arrow shows where each action is predicted. The bracket: one time vector for the three tokens of a half-hour.</p>
  </Figure>;
}
export function MaskFigure() {
  const names = ['number 0', 'state 0', 'action 0', 'number 1', 'state 1', 'action 1'], short = ['n0', 's0', 'a0', 'n1', 's1', 'a1'];
  return <Figure id="mask">
    <Canvas label="A table of six by six tokens. Each row is a token that looks, each column a token that is looked at. A token sees itself and all earlier tokens. The rows state 0 and state 1, from which actions are read, are framed: state 0 sees number 0 and itself, not action 0. State 1 sees everything of half-hour 0, number 1 and itself, not action 1." height={148} max={260}>
      {E => { const w = 27, h = 20, x0 = (E - 56 - 6 * w) / 2 + 56, y0 = 18; return <g>
        {short.map((name, j) => <T key={name} x={x0 + (j + 0.5) * w} y={12} c={ink.muted}>{name}</T>)}
        {names.map((name, i) => <g key={name}><T x={x0 - 6} y={y0 + (i + 0.5) * h + 3.5} a="end" c={i % 3 === 1 ? ink.state : ink.muted}>{name}</T>
          {names.map((_, j) => <R key={j} x={x0 + j * w} y={y0 + i * h} w={w} h={h} r={0} c={ink.axis} fill={j <= i ? ink.got : ink.ground} o={j <= i ? 0.55 : 1} sw={1} />)}
          {i % 3 === 1 && <Mark x={x0 + (i + 1.5) * w} y={y0 + (i + 0.5) * h} shape="cross" c={ink.warn} size={4.5} />}</g>)}
        {[1, 4].map(i => <R key={i} x={x0} y={y0 + i * h} w={6 * w} h={h} r={0} c={ink.state} sw={2.4} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'row sees column', shape: 'square', c: ink.got }, { name: 'framed: an action is read in this row', line: true, c: ink.state }, { name: 'its own action, not seen', shape: 'cross', c: ink.warn }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */
export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="A loop of four boxes. The number asked for and the state go into the network with everything before. The network gives an action. The street answers with coins and the next place. The coins are taken off the number, and the loop begins again." height={128} max={290}>
      {E => { const w = (E - 34) / 2, x = [3, 3 + w + 28], box = (i, y, c, a, b) => <g key={a}><R x={x[i]} y={y} w={w} h={42} c={c} fill={ink.fill} /><T x={x[i] + w / 2} y={y + 18} c={ink.text}>{a}</T><T x={x[i] + w / 2} y={y + 33} c={c}>{b}</T></g>; return <g>
        {box(0, 4, ink.ask, 'number, state', 'put in front')}{box(1, 4, ink.state, 'network', 'picks action')}{box(1, 82, ink.got, 'street', 'pays coins')}{box(0, 82, ink.ask, 'subtract', 'number − coins')}
        <L c={ink.text} p={[[x[0] + w + 3, 25], [x[1] - 3, 25]]} /><L c={ink.text} p={[[x[1] + w / 2, 49], [x[1] + w / 2, 79]]} /><L c={ink.text} p={[[x[1] - 3, 103], [x[0] + w + 3, 103]]} /><L c={ink.text} p={[[x[0] + w / 2, 79], [x[0] + w / 2, 49]]} />
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 7 */
export function TornFigure() {
  return <Figure id="torn">
    <Canvas label="The best evening on a page that was torn off after five half-hours. Coins 3, 3, 3, 0, 3 can be read. The last three half-hours are unknown, and so is every number of coins still to come." height={102} max={300}>
      {E => <Strip E={E} y={2} steps={BEST} torn={5} numbers={['?', '?', '?', '?', '?', '?', '?', '?']} numbersName="to come" />}
    </Canvas>
    <Key items={stripKey} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */
/** All runs of one notebook: a circle for each score that occurred, with the number of runs in it. */
export function RunsFigure({ id, rows, runs, asked }) {
  const label = rows.map(([name, got]) => `${name}: ${got.map(v => fixed(v, 1)).join(', ')}`).join('. ');
  return <Figure id={id}>
    <Canvas label={`Coins received in each of ${runs} runs, asked for ${asked}. ${label}.`} height={rows.length * 45 + 32} max={300}>
      {E => { const xs = v => 14 + (v / 21) * (E - 28), end = rows.length * 45 + 4; return <g>
        {[0, 6, 12, 18, 21].map(v => <g key={v}>{rows.map((_, i) => <L key={i} plain c={ink.axis} sw={1} p={[[xs(v), i * 45 + 41], [xs(v), i * 45 + 45]]} />)}<T x={xs(v)} y={end + 13} c={ink.muted}>{v}</T></g>)}
        <T x={E - 3} y={end + 26} a="end" c={ink.muted}>coins received</T>
        {rows.map(([name, got], i) => { const y = i * 45, groups = []; [...got].sort((a, b) => a - b).forEach(v => { const last = groups.at(-1); if (last && Math.abs(last[0] - v) < 0.75) last[1]++; else groups.push([v, 1]); });
          let up = false; return <g key={name}><L plain c={ink.axis} sw={1} p={[[xs(0), y + 43], [xs(21), y + 43]]} /><T x={2} y={y + 11} a="start" c={ink.text}>{name}</T>
            {groups.map(([v, n], j) => { up = j > 0 && v - groups[j - 1][0] < 1.6 && !up; return <g key={v}><C x={xs(v)} y={y + (up ? 24 : 32)} r={7.6} c={ink.got} fill={ink.fill} sw={2} /><T x={xs(v)} y={y + (up ? 27.6 : 35.6)} c={ink.text}>{n}</T></g>; })}</g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}
