import { C, Canvas, Figure, HornPlay, Key, L, Mark, R, T, ink, num } from './AaShared.jsx';
import { drawBoard, playHorn, threeShares } from '../../../data/any-to-any-model.js';
import results from '../../../data/any-to-any-results.json';

/* Static drawings of the any-to-any lesson, in reading order. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** A flag board of 6 x 8 cells. 1 = pale, 2 = outlined with a stroke, 3 = blue (water). Cells from `upto` on are not written yet. */
export function Board({ x, y, s, codes, upto = 48 }) {
  return <g>{codes.map((v, i) => { const cx = x + (i % 8) * s, cy = y + Math.floor(i / 8) * s;
    if (i >= upto) return <R key={i} x={cx} y={cy} w={s} h={s} c={ink.faint} fill={ink.ground} r={0} sw={0.8} />;
    return <g key={i}><R x={cx} y={cy} w={s} h={s} c="#4a463e" fill={v === 1 ? '#d9d4c7' : v === 3 ? ink.board : ink.fill} r={0} sw={0.8} />
      {v === 2 && <L plain c="#d9d4c7" sw={1.8} p={[[cx + 0.15 * s, cy + 0.85 * s], [cx + 0.85 * s, cy + 0.15 * s]]} />}</g>; })}
    <R x={x} y={y} w={8 * s} h={6 * s} c={ink.board} r={0} sw={1.4} /></g>;
}

/** A horn call: time runs to the right, higher notes stand higher. Notes are drawn apart; only the steps of the last note, which comes after three rests or more, join. */
export function Horn({ x, y, w, h = 36, codes, slots = 19 }) {
  const dx = w / slots, dy = h / 7, gap = Math.min(2.4, dx * 0.3);
  const joins = i => codes[i + 1] === codes[i] && codes.slice(0, i).filter(v => v === 7).length >= 3;
  return <g><L plain c={ink.axis} sw={1} p={[[x, y + h + 1], [x + w, y + h + 1]]} />
    {codes.map((v, i) => v < 7 && <R key={i} x={x + i * dx} y={y + (6 - v) * dy} w={dx - (joins(i) ? 0 : gap)} h={dy} c="none" sw={0} r={0} fill={ink.horn} />)}</g>;
}

const opening = [0, 0, 1, 2], other = [0, 0, 1, 3];

export function OpeningFigure() {
  return <Figure id="aa-opening">
    <Canvas label="The typed line: north gate open, two ships, water high. Below it a flag board whose water column is three cells high, and a horn call whose last note is one step long, which stands for water level 4." height={128} max={300}>
      {E => { const s = 12, gap = (E - 96 - 118) / 3; return <g>
        <T x={E / 2} y={12} c={ink.words}>north gate open</T><T x={E / 2} y={26} c={ink.words}>two ships, water high</T>
        <Board x={gap} y={38} s={s} codes={drawBoard(opening)} />
        <Horn x={2 * gap + 96} y={62} w={118} codes={playHorn(other)} slots={14} />
        <T x={gap + 48} y={123} c={ink.board}>board: water 3</T><T x={2 * gap + 96 + 59} y={123} c={ink.horn}>horn: water 4</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

export function NoticeFigure() {
  const call = playHorn(opening);
  return <Figure id="aa-notice">
    <Canvas label="One notice in three kinds. Words: north gate open, two ships, water high. Flag board: a two by two mark whose place names the gate and whose pattern names the state, one dot for each ship in the two lower rows, and the water level as a column on the right. Horn call: two notes for the gate, three for the state, one short note for each ship, and a last note whose length names the level." height={212} max={300}>
      {E => { const d = E / 14; return <g>
        <T x={0} y={11} a="start" c={ink.words}>north gate open two ships</T><T x={0} y={25} a="start" c={ink.words}>water high</T><T x={68} y={25} a="start" c={ink.muted}>(3 or 4)</T>
        <Board x={0} y={36} s={13} codes={drawBoard(opening)} />
        <T x={112} y={53} a="start" c={ink.neutral}>mark: gate, state</T><T x={112} y={100} a="start" c={ink.neutral}>dots: ships</T><T x={112} y={114} a="start" c={ink.board}>column: water 3</T>
        <Horn x={0} y={134} w={E} h={42} codes={call} slots={14} />
        {[['gate', 0, 2], ['state', 3, 3], ['ships', 7, 3], ['water', 11, 3]].map(([name, from, n]) => <g key={name}>
          <L plain c={ink.line} p={[[from * d + 1, 182], [from * d + 1, 186], [(from + n) * d - 1, 186], [(from + n) * d - 1, 182]]} />
          <T x={(from + n / 2) * d} y={199} c={name === 'water' ? ink.horn : ink.neutral}>{name}</T></g>)}</g>; }}
    </Canvas>
    <HornPlay codes={call} />
  </Figure>;
}

function Arrows({ E, y0 = 0, ink1 = ink.neutral }) {
  const W = [E / 2, y0 + 22], B = [42, y0 + 142], H = [E - 42, y0 + 142];
  const pair = (a, b, n, dash) => { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, side = 7;
    const cut = Math.abs(uy) < 0.1 ? 40 : 18, one = (p, q, k, m) => { const sx = -uy * side * k, sy = ux * side * k, vx = (q[0] - p[0]) / len, vy = (q[1] - p[1]) / len;
      const from = [p[0] + vx * cut + sx, p[1] + vy * cut + sy], to = [q[0] - vx * cut + sx, q[1] - vy * cut + sy], t = 0.36;
      const at = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      return <g key={m}><L c={ink1} dash={dash} p={[from, to]} /><C x={at[0]} y={at[1]} r={7.5} c={ink1} fill={ink.ground} sw={1.2} /><T x={at[0]} y={at[1] + 3.6} c={ink.text}>{m}</T></g>; };
    return <g>{one(a, b, -1, n)}{one(b, a, 1, n + 1)}</g>; };
  return <g>{pair(W, B, 1)}{pair(W, H, 3)}{pair(B, H, 5, '5 4')}
    <T x={W[0]} y={W[1]} c={ink.words} b>words</T><T x={B[0]} y={B[1] + 4} c={ink.board} b>pictures</T><T x={H[0]} y={H[1] + 4} c={ink.horn} b>sound</T></g>;
}

export function ArrowsFigure() {
  return <Figure id="aa-arrows">
    <Canvas label="Three kinds, words, pictures and sound, joined by six arrows. Arrows 1 and 2 join words and pictures, 3 and 4 join words and sound. Arrows 5 and 6 between pictures and sound are dashed." height={164} max={290}>{E => <Arrows E={E} />}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

function Strip({ x, y, items, w = 13, h = 15 }) {
  return <g>{items.map(([t, c, noisy], i) => <g key={i}><R x={x + i * w} y={y} w={w} h={h} c={c} fill={ink.fill} r={0} sw={1.3} />
    {noisy ? list(5, k => <C key={k} x={x + i * w + 2.5 + ((k * 5 + i * 3) % 9)} y={y + 3 + ((k * 7 + i * 4) % 10)} r={0.9} c="none" sw={0} fill={c} />) : t && <T x={x + (i + 0.5) * w} y={y + 11} c={c}>{t}</T>}</g>)}</g>;
}

export function WaysFigure() {
  const w = ink.words, b = ink.board, pale = ink.truth;
  return <Figure id="aa-ways">
    <Canvas label="Three ways out, one request. A: inside the border of the trained model, two words, an opening mark, four picture codes and an end mark stand in one row; a decoder outside turns the codes into a picture. B: inside the border, the words and marks stand around a block of noise that the same network cleans in many runs. C: the words stay inside, and a text or a few vectors cross the border to a separate generator, which makes the picture." height={286} max={300}>
      {E => { const bw = 128; return <g>
        <T x={0} y={12} a="start" c={ink.text} b>(a) codes from one list</T>
        <R x={1} y={20} w={bw} h={42} c={pale} sw={2} /><Strip x={9} y={29} items={[['w', w], ['w', w], ['[', pale], ['c', b], ['c', b], ['c', b], ['c', b], [']', pale]]} />
        <L c={b} p={[[bw + 3, 40], [bw + 26, 40]]} /><R x={bw + 28} y={27} w={56} h={26} c={ink.line} dash="4 3" /><T x={bw + 56} y={43} c={ink.neutral}>decoder</T>
        <T x={6} y={77} a="start" c={ink.muted}>one code after another</T>
        <T x={0} y={106} a="start" c={ink.text} b>(b) noise removed inside</T>
        <R x={1} y={114} w={bw} h={42} c={pale} sw={2} /><Strip x={9} y={123} items={[['w', w], ['w', w], ['[', pale], ['', b, true], ['', b, true], ['', b, true], ['', b, true], [']', pale]]} />
        <L c={b} p={[[bw + 3, 134], [bw + 26, 134]]} /><R x={bw + 28} y={121} w={56} h={26} c={ink.line} dash="4 3" /><T x={bw + 56} y={137} c={ink.neutral}>decoder</T>
        <T x={6} y={171} a="start" c={ink.muted}>the whole block, many runs</T>
        <T x={0} y={200} a="start" c={ink.text} b>(c) handed over</T>
        <R x={1} y={208} w={64} h={42} c={pale} sw={2} /><Strip x={9} y={217} items={[['w', w], ['w', w], ['→', pale]]} />
        <L c={pale} p={[[68, 228], [bw + 12, 228]]} /><T x={(80 + bw) / 2} y={222} c={pale}>text or</T><T x={(80 + bw) / 2} y={243} c={pale}>vectors</T>
        <R x={bw + 14} y={208} w={78} h={42} c={ink.line} dash="4 3" /><T x={bw + 53} y={226} c={ink.neutral}>separate</T><T x={bw + 53} y={240} c={ink.neutral}>generator</T>
        <T x={6} y={266} a="start" c={ink.muted}>the generator has weights</T><T x={6} y={280} a="start" c={ink.muted}>of its own</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'solid border: the trained model that reads the request', line: true, c: pale }, { name: 'dashed border: a part trained separately', line: true, c: ink.line, dash: '5 4' }]} />
  </Figure>;
}

export function ReadsFigure() {
  const row = ['w', 'w', '[', 'p', 'p', 'p', ']', 'w'], color = t => (t === 'w' ? ink.words : t === 'p' ? ink.board : ink.truth);
  return <Figure id="aa-reads">
    <Canvas label="A grid of eight places: two words, an opening mark, three picture rows, an end mark and a word. Each row may read itself and everything before it. The three picture rows may also read each other in both directions." height={186} max={240}>
      {E => { const s = 19, x0 = (E - 8 * s) / 2 + 8, y0 = 18; return <g>
        {row.map((t, j) => <T key={j} x={x0 + (j + 0.5) * s} y={12} c={color(t)}>{t}</T>)}
        {row.map((t, i) => <T key={i} x={x0 - 10} y={y0 + (i + 0.5) * s + 3.6} c={color(t)}>{t}</T>)}
        {row.flatMap((t, i) => row.map((u, j) => { const back = j <= i, extra = !back && t === 'p' && u === 'p';
          return <g key={`${i}:${j}`}><R x={x0 + j * s} y={y0 + i * s} w={s} h={s} c="#4a463e" fill={back ? '#5d574c' : extra ? ink.board : ink.ground} r={0} sw={0.9} />{extra && <C x={x0 + (j + 0.5) * s} y={y0 + (i + 0.5) * s} r={3} c="none" sw={0} fill={ink.ground} />}</g>; }))}</g>; }}
    </Canvas>
    <Key items={[{ name: 'may read: itself and what stands before', shape: 'square', c: '#5d574c' }, { name: 'blue with a dot: also forwards, inside the picture block only', shape: 'square', c: ink.board }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function DecidesFigure() {
  const rows = [['words', ink.words, '7 words', 'the user'], [']', ink.truth, 'end mark', 'the user'], ['[', ink.board, 'opens a board', 'request or model'], ['board', ink.board, '48 colours', 'model'], [']', ink.truth, 'end mark', 'fixed length'],
    ['[', ink.horn, 'opens a call', 'request or model'], ['horn', ink.horn, '14 notes', 'model'], [']', ink.truth, 'end mark', 'model'], ['stop', ink.truth, 'answer ends', 'model']];
  return <Figure id="aa-decides">
    <Canvas label={`One answer from top to bottom. ${rows.map(r => `${r[2]}: decided by ${r[3]}`).join('. ')}.`} height={rows.length * 25 + 16} max={320}>
      {E => { const mid = E > 285 ? 175 : 138; return <g><T x={52} y={10} a="start" c={ink.muted}>part</T><T x={mid} y={10} a="start" c={ink.muted}>who decides</T>
        {rows.map(([t, c, name, who], i) => { const y = 18 + i * 25; return <g key={i}>
          <R x={2} y={y} w={42} h={20} c={c} r={0} fill={ink.fill} /><T x={23} y={y + 13.6} c={c}>{t}</T><T x={52} y={y + 13.6} a="start" c={ink.neutral}>{name}</T>
          <T x={mid} y={y + 13.6} a="start" c={who === 'model' ? ink.text : ink.muted} b={who === 'model'}>{who}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function ShareBars({ names, colors, kinds, titles = ['examples', 'codes to write', 'loss'], label }) {
  const rows = threeShares(kinds), round = v => `${num(100 * v, 1)}%`;
  return <Canvas label={label ?? titles.map((t, i) => `${t}: ${names.map((n, j) => `${n} ${round(rows[i][j])}`).join(', ')}`).join('. ')} height={150} max={330}>
    {E => <g>{rows.map((row, i) => { const y = i * 50; let x = 1; const w = E - 2; return <g key={i}>
      <T x={0} y={y + 11} a="start" c={ink.neutral}>{titles[i]}</T>
      {row.map((v, j) => { const part = <R key={j} x={x} y={y + 16} w={v * w} h={13} c={colors[j]} fill={colors[j]} o={j % 2 ? 0.45 : 0.9} r={0} sw={1} />; x += v * w; return part; })}
      {row.map((v, j) => <T key={j} x={names.length === 2 ? (j ? E : 0) : [0, E / 2, E][j]} y={y + 42} a={j === 0 ? 'start' : j === names.length - 1 ? 'end' : 'middle'} c={colors[j]}>{`${names.length === 3 ? names[j][0] : names[j]} ${round(v)}`}</T>)}</g>; })}</g>}
  </Canvas>;
}

export function MixFigure() {
  return <Figure id="aa-mix">
    <ShareBars names={['words', 'board', 'horn']} colors={[ink.words, ink.board, ink.horn]} kinds={[[1, 7, 5], [1, 48, 1], [1, 14.5, 1]]} />
    <Key items={[{ name: 'w: words', shape: 'square', c: ink.words }, { name: 'b: board', shape: 'square', c: ink.board }, { name: 'h: horn', shape: 'square', c: ink.horn }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function DetourFigure() {
  return <Figure id="aa-detour">
    <Canvas label="From a flag board with water level 3 to a horn call. The detour goes up to the words water high, which fits levels 3 and 4, and down to the horn, which has to play one of two lengths. The direct arrow is dashed and has a question mark: no training pair shows it." height={196} max={300}>
      {E => { const s = 9, bx = 4, hx = E - 82; return <g>
        <T x={E / 2} y={12} c={ink.words} b>“water high”</T><T x={E / 2} y={27} c={ink.muted}>fits 3 and 4</T>
        <L c={ink.words} p={[[44, 92], [E / 2 - 36, 34]]} /><L c={ink.words} p={[[E / 2 + 36, 34], [E - 44, 78]]} />
        <Board x={bx} y={98} s={s} codes={drawBoard(opening)} />
        <Horn x={hx} y={86} w={80} h={26} codes={playHorn(opening)} slots={14} /><T x={hx + 40} y={128} c={ink.muted}>or</T><Horn x={hx} y={130} w={80} h={26} codes={playHorn(other)} slots={14} />
        <L c={ink.truth} dash="5 4" p={[[80, 125], [hx - 5, 125]]} /><T x={(80 + hx) / 2} y={119} c={ink.truth} b>?</T>
        <T x={bx + 36} y={168} c={ink.board}>water 3</T><T x={hx + 40} y={172} c={ink.horn}>water 3 or 4</T>
        <T x={E / 2} y={191} c={ink.muted}>dashed: no training pair</T></g>; }}
    </Canvas>
  </Figure>;
}

const ARMS = [['words', 'words only'], ['direct', 'with direct pairs'], ['null', 'four water words']];
export function ResultsFigure() {
  return <Figure id="aa-results">
    <Canvas label={ARMS.map(([key, name]) => `Board to horn, ${name}: asked directly ${results.all[key].direct.join(' and ')} percent, through words ${results.all[key].words.join(' and ')} percent`).join('. ')} height={268} max={340}>
      {E => { const x0 = 8, w = E - 16, px = v => x0 + v / 100 * w; return <g>
        <T x={0} y={10} a="start" c={ink.muted}>board to horn, all four right, %</T>
        {[0, 50, 100].map(v => <g key={v}><L plain c={v === 50 ? ink.truth : ink.axis} dash={v === 50 ? '3 4' : undefined} sw={1} p={[[px(v), 18], [px(v), 252]]} /><T x={v === 0 ? 0 : v === 100 ? E : px(v)} y={265} a={v === 0 ? 'start' : v === 100 ? 'end' : 'middle'} c={ink.muted}>{v}</T></g>)}
        {ARMS.map(([key, name], i) => { const y = 32 + i * 76; return <g key={key}><T x={x0 + 4} y={y} a="start" c={ink.text} b>{name}</T>
          {[['direct', ink.horn, 'square'], ['words', ink.words, 'circle']].map(([route, c, shape], j) => { const yy = y + 18 + j * 25; return <g key={route}>
            <L plain c={ink.faint} sw={1} p={[[x0, yy], [x0 + w, yy]]} />
            {results.all[key][route].map((v, k) => <Mark key={k} x={px(v)} y={yy + (k ? 5.5 : -5.5)} shape={shape} c={c} size={4.5} hollow={k === 1} />)}</g>; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'asked directly (square)', shape: 'square', c: ink.horn }, { name: 'through words (circle)', shape: 'circle', c: ink.words }, { name: 'filled: run 0, hollow: run 1', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'dotted line: 50%', line: true, c: ink.truth, dash: '3 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const Tick = ({ x, y }) => <L plain c={ink.truth} sw={2.2} p={[[x - 4, y], [x - 1, y + 4], [x + 5, y - 5]]} />;
const Cross = ({ x, y }) => <g><L plain c={ink.bad} sw={2.2} p={[[x - 4, y - 4], [x + 4, y + 4]]} /><L plain c={ink.bad} sw={2.2} p={[[x - 4, y + 4], [x + 4, y - 4]]} /></g>;
export const Verdict = ({ x, y, ok, children }) => <g>{ok ? <Tick x={x + 5} y={y - 3} /> : <Cross x={x + 5} y={y - 3} />}<T x={x + 14} y={y} a="start" c={ok ? ink.neutral : ink.bad}>{children}</T></g>;

export function CasesFigure() {
  const south = [2, 0, 1, 2], cases = [['both right, and they agree', opening, opening, true, true, true], ['both fit, they disagree', opening, other, true, true, false], ['one right, one wrong', opening, [2, 0, 1, 2], true, false, false], ['the same mistake twice', south, south, false, false, true]];
  return <Figure id="aa-cases">
    <Canvas label={`Request: north gate open, two ships, water high. Four pairs of answers. ${cases.map(c => `${c[0]}: board ${c[3] ? 'fits' : 'does not fit'}, horn ${c[4] ? 'fits' : 'does not fit'}, ${c[5] ? 'agree' : 'disagree'}`).join('. ')}.`} height={cases.length * 72 + 32} max={300}>
      {E => <g><T x={0} y={11} a="start" c={ink.words}>asked: north gate open,</T><T x={0} y={25} a="start" c={ink.words}>two ships, water high</T>
        {cases.map(([name, b, h, fb, fh, same], i) => { const y = 34 + i * 72; return <g key={name}><T x={0} y={y + 12} a="start" c={ink.text} b>{name}</T>
          <Board x={0} y={y + 20} s={7} codes={drawBoard(b)} /><Horn x={64} y={y + 26} w={78} h={28} codes={playHorn(h)} slots={14} />
          <Verdict x={150} y={y + 29} ok={fb}>board fits</Verdict><Verdict x={150} y={y + 44} ok={fh}>horn fits</Verdict><Verdict x={150} y={y + 59} ok={same}>they agree</Verdict></g>; })}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function MapFigure() {
  return <Figure id="aa-map">
    <Canvas label="Above: a chain. A reader turns a picture into words, the words can be read, and a second model turns them into sound. Below: one trained model encloses words, pictures and sound with all six arrows." height={272} max={290}>
      {E => <g><T x={0} y={11} a="start" c={ink.text} b>a chain</T>
        <R x={0} y={20} w={66} h={34} c={ink.truth} sw={2} /><T x={33} y={34} c={ink.board}>picture</T><T x={33} y={48} c={ink.neutral}>reader</T>
        <R x={E - 66} y={20} w={66} h={34} c={ink.truth} sw={2} /><T x={E - 33} y={34} c={ink.horn}>sound</T><T x={E - 33} y={48} c={ink.neutral}>maker</T>
        <T x={E / 2} y={33} c={ink.words}>words</T><L c={ink.words} p={[[69, 40], [E - 69, 40]]} /><T x={E / 2} y={56} c={ink.muted}>readable</T>
        <T x={0} y={84} a="start" c={ink.text} b>one model</T><R x={1} y={92} w={E - 2} h={172} c={ink.truth} sw={2} /><Arrows E={E} y0={98} /></g>}
    </Canvas>
  </Figure>;
}
