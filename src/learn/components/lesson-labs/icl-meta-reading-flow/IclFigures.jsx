import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './IclShared.jsx';
import results from '../../../data/icl-meta-results.js';

/* Drawings of the lesson In-Context Learning as Meta-Learning. */

/** A guest: five looks, told apart by hair and mouth, with a printed name wherever it matters. */
export function Face({ x, y, look = 0, r = 7, c = ink.neutral }) {
  const hair = [[[-6.4, -2.5], [-3, -7], [3, -7], [6.4, -2.5]], [[-6.6, 2], [-6.4, -4], [0, -7.6], [6.4, -4], [6.6, 2]], [[-4, -5.6], [-2, -9.5], [0, -6.8], [2, -9.5], [4, -5.6]], [[-7.6, -4], [7.6, -4]], [[-6.8, 5], [-6, -4], [0, -7.4], [2, -3]]][look], k = r / 7;
  return <g><C x={x} y={y} r={r} c={c} sw={1.5} /><L plain c={c} sw={2.4} p={hair.map(([a, b]) => [x + a * k, y + b * k])} />
    <C x={x - 2.4 * k} y={y - 0.5 * k} r={0.8 * k} c={c} fill={c} sw={0.6} /><C x={x + 2.4 * k} y={y - 0.5 * k} r={0.8 * k} c={c} fill={c} sw={0.6} />
    <L plain c={c} sw={1.3} p={look % 2 ? [[x - 2.4 * k, y + 3.2 * k], [x + 2.4 * k, y + 3.2 * k]] : [[x - 2.6 * k, y + 2.4 * k], [x, y + 3.8 * k], [x + 2.6 * k, y + 2.4 * k]]} /></g>;
}

export function CounterFigure() {
  const list = [[0, 'tea'], [4, 'cola'], [1, 'beer']], book = [[0, 'Ana: tea'], [1, 'Bo: beer'], [2, 'Cem: wine']];
  return <Figure id="icl-counter">
    <Canvas label="On one side tonight’s list with three faces and their drinks: tea, cola, beer. On the other side the book of regulars: Ana tea, Bo beer, Cem wine. The second face on the list, a stranger, stands at the counter again. He is on the list but not in the book." height={158} max={330}>
      {E => { const w = E / 2 - 6, r = E / 2 + 6; return <g>
        <T x={2} y={10} a="start" c={ink.list} b>tonight’s list</T><T x={r} y={10} a="start" c={ink.book} b>the book</T>
        <R x={2} y={17} w={w - 4} h={82} c={ink.list} /><R x={r} y={17} w={w - 2} h={82} c={ink.book} />
        {list.map(([look, drink], i) => <g key={i}><Face x={18} y={33 + 25 * i} look={look} c={i === 1 ? ink.text : ink.neutral} /><T x={34} y={37 + 25 * i} a="start" c={i === 1 ? ink.text : ink.neutral}>{drink}</T></g>)}
        {book.map(([look, line], i) => <g key={i}><Face x={r + 15} y={33 + 25 * i} look={look} /><T x={r + 30} y={37 + 25 * i} a="start">{line}</T></g>)}
        <L c={ink.list} sw={2} p={[[E / 2 - 16, 128], [E / 2 - 30, 128], [E / 2 - 30, 62], [66, 62]]} />
        <Face x={E / 2} y={128} look={4} r={11} c={ink.text} /><T x={E / 2 + 18} y={132} a="start" c={ink.text}>“cola again?”</T>
        <T x={E / 2} y={154}>a stranger, second round</T></g>; }}
    </Canvas>
  </Figure>;
}

export function CostFigure() {
  const groups = [['usuals never change', [2.079, 1.155, 0, 0]], ['something else one night in five', [2.079, 1.155, 0.89, 0.494]]], names = [['guess', ink.muted], ['only the list', ink.list], ['only the book', ink.book], ['both', ink.both]];
  return <Figure id="icl-cost">
    <Canvas label="Cost per order. If usuals never change: guess 2.079, only the list 1.155, only the book 0, both 0. If one night in five brings something else: 2.079, 1.155, 0.890 and 0.494." height={174} max={330}>
      {E => { const x0 = 90, w = E - x0 - 38; return <g>{groups.map(([title, values], g) => <g key={title}><T x={2} y={11 + 88 * g} a="start" c={ink.text} b>{title}</T>
        {values.map((v, i) => { const y = 18 + 88 * g + 16 * i; return <g key={i}><T x={2} y={y + 9.5} a="start">{names[i][0]}</T><R x={x0} y={y} w={w * v / 2.079} h={11} c="none" r={0} fill={names[i][1]} /><L plain c={ink.axis} p={[[x0, y - 1], [x0, y + 12]]} /><T x={x0 + w * v / 2.079 + 5} y={y + 9.5} a="start" c={ink.text}>{v ? fixed(v, 2) : '0'}</T></g>; })}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

const at = (step, w) => (Math.log10(Math.max(step, 30)) - Math.log10(30)) / 2 * w;                  // steps on a logarithmic scale, 30 to 3,000
const mean = rows => rows[0].map((_, j) => rows.reduce((sum, r) => sum + r[j], 0) / rows.length);
const shown = arm => arm.steps.map((s, j) => [s, j]).filter(([s]) => s >= 30);

function Plot({ x, y, w, h, arm, lines, seeds = [], small = false }) {
  const X = s => x + at(s, w), Y = v => y + h * (1 - v / 100), cols = shown(arm);
  return <g>{[0, 50, 100].map(v => <L key={v} plain c={v ? '#35322d' : ink.axis} sw={1} p={[[x, Y(v)], [x + w, Y(v)]]} />)}
    {seeds.flatMap(([key, c]) => arm[key].map((row, i) => <L key={key + i} plain c={c} sw={small ? 1.1 : 0.9} o={0} p={cols.map(([s, j]) => [X(s), Y(row[j])])} />))}
    {lines.map(([key, c, dash]) => <L key={key} plain c={c} dash={dash} sw={2.6} p={cols.map(([s, j]) => [X(s), Y(mean(arm[key])[j])])} />)}</g>;
}

const panels = [['A', '1,024 regulars'], ['B', '4,096 regulars'], ['C', '16,384 regulars'], ['H', 'few come often'], ['D', 'no 2nd rounds'], ['E', 'few 2nd rounds'], ['F', '1 in 5 changes'], ['G', 'drawn afresh']];
export function PanelsFigure() {
  const end = (k, r) => { const v = results.arms[k][r]; return fixed(v.reduce((s, row) => s + row.at(-1), 0) / v.length / 100, 2); };
  return <Figure id="icl-panels">
    <Canvas label={`Eight small plots over training. Share right at the last step for new guests and for the usual: ${panels.map(([k, name]) => `${name} ${end(k, 'new')} and ${end(k, 'usual')}`).join('; ')}.`} max={490} height={E => (E > 440 ? 216 : 428)}>
      {E => { const cols = E > 440 ? 4 : 2, gap = 12, left = 22, w = (E - left - 4 - gap * (cols - 1)) / cols; return <g>{panels.map(([k, name], i) => { const c = i % cols, row = Math.floor(i / cols), x = left + c * (w + gap), y = 18 + row * 106; return <g key={k}>
        <T x={x} y={y - 7} a="start" c={ink.text}>{name}</T><Plot x={x} y={y} w={w} h={62} arm={results.arms[k]} lines={[]} seeds={[['usual', ink.book], ['new', ink.list]]} small />
        {!c && [0, 1].map(v => <T key={v} x={x - 5} y={y + 62 * (1 - v) + 3.5} a="end">{v}</T>)}
        <T x={x} y={y + 76} a="start">30</T><T x={x + w / 2} y={y + 76}>300</T><T x={x + w} y={y + 76} a="end">3,000</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'new guests: only the list helps', line: true, c: ink.list }, { name: 'the usual: only memory helps', line: true, c: ink.book }]} />
    <p className="icl-caption-note">Up: share right (guessing: 0.13). Across: training steps, each equal distance ten times as many. One line for each network: ten for “4,096 regulars” and for “1 in 5 changes”, five for the others. From “few come often” on, every town has 4,096 regulars. The written rule “list if similar enough, else book” would be a flat line at 1.00 for both readings in every town.</p>
  </Figure>;
}

export function MatchFigure() {
  const { first, second } = results.attention;
  return <Figure id="icl-match">
    <Canvas label={`Nine guests on one evening, each a face followed by a drink. Guest 3 comes back as the ninth. Step 1: from drink 3 a head of the first layer looks one step back at face 3, weight ${fixed(first[4], 2)}. Step 2: from the last face the second layer looks at drink 3, weight ${fixed(second[5], 2)}; at the very first face ${fixed(second[0], 2)}; at each other place at most ${fixed(Math.max(...second.filter((_, i) => i !== 5 && i !== 0)), 2)}.`} height={156} max={340}>
      {E => { const s = (E - 4) / 17, x = i => 2 + s * (i + 0.5), y = 96; return <g>
        <T x={E - 2} y={11} a="end" c={ink.net} b>2: find it, copy</T>
        {second.map((v, i) => i < 16 && <R key={i} x={x(i) - s * 0.36} y={74 - 50 * v} w={s * 0.72} h={50 * v} c="none" r={0} fill={ink.net} />)}
        <L plain c={ink.axis} p={[[2, 75], [E - 2, 75]]} /><T x={x(5) + s * 0.8} y={40} a="start">{fixed(second[5], 2)}</T><T x={x(0) - s * 0.3} y={59} a="start">{fixed(second[0], 2)}</T>
        <L c={ink.net} sw={2} p={[[x(16), 84], [x(16), 26], [x(5) + 7, 26]]} />
        {Array.from({ length: 17 }, (_, i) => (i % 2 ? <Mark key={i} x={x(i)} y={y} shape="square" size={s * 0.3} c={i === 5 ? ink.list : ink.muted} /> : <C key={i} x={x(i)} y={y} r={s * 0.36} c={i === 4 || i === 16 ? ink.text : ink.muted} fill={i === 4 || i === 16 ? ink.text : ink.ground} />))}
        <L c={ink.net} sw={2} p={[[x(5), 104], [x(5), 116], [x(4), 116], [x(4), 105]]} /><T x={x(5) + 7} y={120} a="start" c={ink.net} b>1: whose drink is it?</T>
        <T x={x(4) + s / 2} y={136}>3</T><T x={x(16)} y={136}>9</T><T x={x(0) + s / 2} y={136}>1</T><T x={E / 2} y={153}>guest number</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'face', shape: 'circle', c: ink.muted, hollow: true }, { name: 'drink', shape: 'square', c: ink.muted }, { name: 'guest 3 and guest 9: the same person', shape: 'circle', c: ink.text }, { name: 'weight of the look', shape: 'square', c: ink.net }]} />
  </Figure>;
}

export function FadeFigure() {
  const two = [['B', 'usuals never change'], ['F', '1 in 5 changes']];
  return <Figure id="icl-fade">
    <Canvas label={`Two towns of 4,096 regulars, means of ten networks. Usuals never change: strangers rise to about 0.85 and fall to 0.50, returning regulars rise to 0.96, regulars with an empty list rise to 0.83, cost falls to about 0.3. One order in five changes: strangers rise to about 0.95 and end at 0.89, returning regulars 0.98, empty list 0.65, cost about 0.8.`} max={490} height={E => (E > 440 ? 194 : 388)}>
      {E => { const wide = E > 440, left = 26, w = wide ? (E - 2 * left - 8) / 2 : E - left - 6; return <g>{two.map(([k, name], i) => { const x = left + (wide ? i * (w + left + 4) : 0), y = 20 + (wide ? 0 : i * 194), arm = results.arms[k], low = y + 100, n = arm.loss.length; return <g key={k}>
        <T x={x} y={y - 8} a="start" c={ink.text} b>{name}</T><Plot x={x} y={y} w={w} h={88} arm={arm} seeds={[['new', ink.list]]} lines={[['returning', ink.both, '7 3'], ['empty', ink.book], ['new', ink.list]]} />
        {[0, 0.5, 1].map(v => <T key={v} x={x - 5} y={y + 88 * (1 - v) + 3.5} a="end">{v ? String(v).replace('0.', '.') : 0}</T>)}
        <L plain c={ink.axis} sw={1} p={[[x, low + 38], [x + w, low + 38]]} /><L plain c={ink.neutral} sw={2} p={arm.loss.map((v, j) => [x + at(100 * j + 50, w), low + 38 - 36 * v / 2.1])} /><T x={x + 2} y={low + 34} a="start">cost</T><T x={x + w} y={low + 26 - 36 * arm.loss[n - 1] / 2.1} a="end">{fixed(arm.loss[n - 1], 1)}</T>
        <T x={x} y={low + 51} a="start">30</T><T x={x + w / 2} y={low + 51}>300</T><T x={x + w} y={low + 51} a="end">3,000</T><T x={x + w / 2} y={low + 65}>training steps</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'strangers on their second round (thin: each network)', line: true, c: ink.list }, { name: 'returning regulars', line: true, dash: '7 3', c: ink.both }, { name: 'regulars, empty list', line: true, c: ink.book }, { name: 'training cost', line: true, c: ink.neutral }]} />
    <p className="icl-caption-note">Upper part: share right, steps as in the figure of section 3. Lower part: training cost. The written rule “list if similar enough, else book” would lie at 1.00 on all three upper lines, from the first step.</p>
  </Figure>;
}
