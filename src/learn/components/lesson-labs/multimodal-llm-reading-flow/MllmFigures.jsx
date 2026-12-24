import { C, Canvas, Cells, Figure, Img, Key, L, Mark, R, T, Tc, ink, fixed } from './MllmShared.jsx';
import { COLORS, SHAPES } from '../../../data/multimodal-llms-model.js';
import results from '../../../data/multimodal-llms-results.json';

const files = '/learn-code/multimodal-llms/';
const pct = v => `${fixed(v, 1)}%`;

/* ------------------------------------------------ section 2 */

export function PathFigure() {
  const step = (y, E, name, line, c) => <g><R x={2} y={y} w={E - 4} h={34} c={c} fill={ink.fill} /><T x={10} y={y + 14} a="start" c={c} b>{name}</T><T x={10} y={y + 28} a="start">{line}</T></g>;
  const down = (x, y) => <L p={[[x, y], [x, y + 14]]} c={ink.line} />;
  return <Figure id="path">
    <Canvas label="The path from picture to answer. A picture is cut into patches. A picture encoder makes one list of numbers per patch. A connector joins neighbors and brings the lists to the width of the language model. The picture rows stand in one sequence with the rows of the words. The language model predicts the answer word by word." height={314} max={290}>
      {E => { const n = 6, w = (E - 8) / 10; return <g>
        <Img x={4} y={2} w={34} h={48} href={`${files}page.png`} />
        {[1, 2].map(i => <L key={i} plain c={ink.picture} sw={1.2} p={[[4 + i * 34 / 3, 2], [4 + i * 34 / 3, 50]]} />)}
        {[1, 2, 3].map(i => <L key={i} plain c={ink.picture} sw={1.2} p={[[4, 2 + i * 12], [38, 2 + i * 12]]} />)}
        <T x={48} y={22} a="start" c={ink.picture} b>picture</T><T x={48} y={37} a="start">cut into patches</T>
        {down(21, 53)}
        {step(68, E, 'picture encoder', 'one list of numbers per patch', ink.picture)}
        {down(21, 103)}
        {step(118, E, 'connector', 'joins neighbors, fits the width', ink.picture)}
        {down(21, 153)}
        {Array.from({ length: 10 }, (_, i) => <R key={i} x={4 + i * w} y={169} w={w - 3} h={18} r={1} c={i < n ? ink.picture : ink.words} fill={ink.fill} sw={2} dash={i < n ? undefined : '4 2'} />)}
        <T x={4} y={201} a="start" c={ink.picture}>picture rows</T><T x={E - 4} y={201} a="end" c={ink.words}>your words</T>
        {down(21, 206)}
        {step(222, E, 'language model', 'scores every possible next word', ink.words)}
        {down(21, 257)}
        <R x={2} y={273} w={E - 4} h={34} c={ink.words} dash="4 2" fill={ink.fill} />
        <T x={10} y={287} a="start" c={ink.words} b>answer</T><T x={10} y={301} a="start">one word after another</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

export function SceneFigure() {
  return <Figure id="scene">
    <Canvas label="Our drawing: a bicycle inside a box named bicycle, and a bucket to its right inside a box named bucket." height={122} max={250}>
      {E => { const q = E / 250, X = v => v * q; return <g>
        <L plain c={ink.axis} p={[[0, 106], [E, 106]]} />
        <C x={X(48)} y={84} r={21} c={ink.neutral} fill="none" sw={2.4} /><C x={X(130)} y={84} r={21} c={ink.neutral} fill="none" sw={2.4} />
        <L plain sw={3} c={ink.text} p={[[X(48), 84], [X(72), 48], [X(114), 48], [X(86), 84], [X(48), 84]]} />
        <L plain sw={3} c={ink.text} p={[[X(86), 84], [X(68), 40]]} /><L plain sw={3} c={ink.text} p={[[X(130), 84], [X(110), 36], [X(122), 33]]} /><L plain sw={4} c={ink.text} p={[[X(60), 40], [X(77), 40]]} />
        <L plain close sw={2.4} c={ink.text} fill={ink.faint} p={[[X(184), 74], [X(222), 74], [X(216), 105], [X(190), 105]]} /><L plain sw={2} c={ink.neutral} p={[[X(184), 74], [X(203), 56], [X(222), 74]]} />
        <R x={X(20)} y={22} w={X(138)} h={90} c={ink.picture} dash="5 3" sw={2} /><T x={X(22)} y={15} a="start" c={ink.picture}>bicycle</T>
        <R x={X(176)} y={48} w={X(54)} h={64} c={ink.picture} dash="5 3" sw={2} /><Tc x={X(203)} y={41} hi={E} c={ink.picture}>bucket</Tc>
      </g>; }}
    </Canvas>
  </Figure>;
}

export function ContextFigure() {
  const turns = [1, 2, 3, 4, 5];
  return <Figure id="context">
    <Canvas label="What the model reads in each of five turns: 3,796 picture rows every time, and 60, 200, 340, 480 and 620 rows of words." height={138} max={330}>
      {E => { const x0 = 44, w = E - x0 - 34, k = w / 4416; return <g>
        <T x={0} y={11} a="start" c={ink.muted}>turn</T><T x={x0} y={11} a="start" c={ink.picture}>3,796 picture rows</T><T x={E} y={11} a="end" c={ink.words}>words</T>
        {turns.map(t => { const y = 18 + (t - 1) * 24, words = 60 + 140 * (t - 1); return <g key={t}>
          <T x={12} y={y + 13} c={ink.neutral}>{t}</T>
          <R x={x0} y={y} w={3796 * k} h={17} c={ink.picture} fill={ink.picture} o={0.28} r={0} />
          <R x={x0 + 3796 * k} y={y} w={words * k} h={17} c={ink.words} fill={ink.words} o={0.55} r={0} />
          <T x={E} y={y + 13} a="end" c={ink.words}>{words}</T></g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ sections 3 and 4 */

export function PageFigure() {
  return <Figure id="page"><img className="mllm-page" src={`${files}page.png`} width="496" height="702" alt="Our drawn price list of an invented bicycle workshop. Ten prices in large letters; at the bottom, in tiny print: Deposit EUR 35 for every repair over EUR 200. Bicycles are kept for 90 days." /></Figure>;
}

export function PatchFigure() {
  return <Figure id="patches">
    <Canvas label="The words Deposit EUR 35 for in letters 11 pixels high, with squares of 32 by 32 pixels drawn over them. Each square holds about three letters." height={E => E / 5 + 4} max={360}>
      {E => <g><Img x={0} y={2} w={E} h={E / 5} href={`${files}line-original.png`} />
        {[0, 1, 2, 3, 4].map(i => <R key={i} x={i * E / 5} y={2} w={E / 5} h={E / 5} r={0} c="#a86a00" sw={2.2} />)}</g>}
    </Canvas>
  </Figure>;
}

const FAMILY = [['STIX', 'circle', ink.picture], ['Century Gothic', 'square', ink.words], ['Bookman Old Style', 'triangle', ink.good]];
export function LettersFigure() {
  const { heights, right } = results.letters;
  return <Figure id="letters">
    <Canvas label={`Share of digits read, by height of the letters, for six fonts with noise. ${heights.map((h, i) => `${h} pixels: ${right.map(r => fixed(r[1][i], 0)).join(', ')} percent`).join('; ')}.`} height={200} max={360}>
      {E => { const x0 = 30, w = E - x0 - 8, lo = Math.log(1.5), hi = Math.log(11.6), px = h => x0 + (Math.log(h) - lo) / (hi - lo) * w, py = v => 148 - v * 1.36; return <g>
        {[0, 50, 100].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0, py(v)], [E - 4, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        <L plain c={ink.line} dash="4 4" p={[[x0, py(10)], [E - 4, py(10)]]} /><T x={E - 6} y={py(10) - 4} a="end" c={ink.muted}>guessing</T>
        {right.map((r, f) => { const [, shape, c] = FAMILY[Math.floor(f / 2)]; return <g key={f}><L plain c={c} sw={1.8} dash={f % 2 ? '5 3' : undefined} p={heights.map((h, i) => [px(h), py(r[1][i])])} />{heights.map((h, i) => <Mark key={h} x={px(h)} y={py(r[1][i])} shape={shape} c={c} size={3} hollow={f % 2 === 1} />)}</g>; })}
        {[1.6, 2.2, 3.2, 5.1, 11].map(h => <T key={h} x={px(h)} y={164} c={ink.muted}>{h}</T>)}
        <T x={x0 + w / 2} y={180} c={ink.muted}>letter height, pixels</T><T x={0} y={196} a="start" c={ink.muted}>upward: digits read, %, with noise</T></g>; }}
    </Canvas>
    <Key items={FAMILY.flatMap(([name, shape, c]) => [{ name, shape, c }, { name: `${name}, bold`, shape, c, hollow: true }])} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

const RGB = ['rgb(220,50,40)', 'rgb(50,90,220)', 'rgb(240,210,40)', 'rgb(250,250,250)', 'rgb(15,15,15)', 'rgb(150,50,180)'];
const turn = Array.from({ length: 72 }, (_, i) => (i * 5 - 90) * Math.PI / 180), at = (r, d) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)];
const OUTLINES = [
  turn.map(a => [Math.cos(a), Math.sin(a)]), [[-1, -1], [1, -1], [1, 1], [-1, 1]], [-90, 30, 150].map(d => at(1, d)),
  Array.from({ length: 10 }, (_, k) => at(k % 2 ? 0.45 : 1, 36 * k - 90)),
  [[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]],
  turn.map(a => [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]),
].map(p => { const area = Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - y * u; }, 0)) / 2, k = Math.sqrt(88 / area); return p.map(([x, y]) => [x * k, y * k]); });

/** One drawing of the shelf world. objects: [shape, corner, dx, dy, scale, turn, color]. */
export function Shelf({ x, y, size, grey, objects, covered }) {
  const s = size / 48, rad = Math.PI / 180;
  return <g><R x={x} y={y} w={size} h={size} r={0} c={ink.line} fill={`rgb(${grey},${grey},${grey})`} />
    {objects.map(([shape, corner, dx, dy, scale, angle, color]) => { const a = angle * rad;
      const points = OUTLINES[shape].map(([u, v]) => [x + s * (scale * (u * Math.cos(a) - v * Math.sin(a)) + 12 + 24 * (corner % 2) + dx), y + s * (scale * (u * Math.sin(a) + v * Math.cos(a)) + 12 + 24 * Math.floor(corner / 2) + dy)]);
      return <L key={corner} plain close sw={covered === shape ? 5 : 0.8} dash={covered === shape ? '3 3' : undefined} c={covered === shape ? 'rgb(70,70,70)' : 'rgb(60,60,60)'} fill={covered === shape ? 'rgb(200,200,200)' : RGB[color]} p={points} />; })}
  </g>;
}

export function ShelfFigure() {
  const { present, absent } = results.examples, wide = 300;
  const cases = [['on the shelf', present, null, false], ['not on it', absent, null, false], ['covered', present, present.asked, false], ['nothing there', present, null, true]];
  return <Figure id="shelf">
    <Canvas label={`Four drawings. First, the ${SHAPES[present.asked]} we ask about is on the shelf and is ${COLORS[present.answer]}. Second, the ${SHAPES[absent.asked]} we ask about is not on the shelf. Third, the ${SHAPES[present.asked]} is covered with grey stripes. Fourth, an empty shelf.`} height={E => 2 * (E / 2 + 26) - 4} max={wide}>
      {E => { const w = E / 2 - 8; return <g>{cases.map(([name, row, covered, blank], i) => { const x = i % 2 * (w + 16), y = Math.floor(i / 2) * (w + 34); return <g key={name}><Shelf x={x} y={y} size={w} grey={row.grey} objects={blank ? [] : row.objects} covered={covered} /><T x={x} y={y + w + 13} a="start" c={ink.text} b>{name}</T><T x={x} y={y + w + 26} a="start" c={ink.words}>{`the ${SHAPES[row.asked]}?`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

const KINDS = [['usual', 'usual color of that shape', ink.bad], ['visible', 'another color in the drawing', ink.picture], ['neither', 'some other color', ink.line]];
export function InventedFigure() {
  const runs = [['a0', 'habit, 1st run'], ['a1', 'habit, 2nd run'], ['c0', 'no habit, 1st run'], ['c1', 'no habit, 2nd run']];
  const cases = [['The object is missing', q => [q.absent_usual, q.absent_visible, q.absent_neither]], ['The shelf is empty', q => [q.blank_usual, 0, 2000 - q.blank_usual - q.blank_withheld]]];
  const split = (id, f) => f(results.shelf[id].plain).map(v => v / 20);
  return <Figure id="invented">
    <Canvas label={cases.map(([title, f]) => `${title}. ${runs.map(([id, name]) => `${name}: ${split(id, f).map((v, i) => `${KINDS[i][1]} ${pct(v)}`).join(', ')}`).join('. ')}.`).join(' ')} height={320} max={340}>
      {E => <g>{cases.map(([title, f], c) => <g key={title}><T x={0} y={c * 166 + 11} a="start" c={ink.text} b>{title}</T>{runs.map(([id, name], r) => { let x = 0; const y = c * 166 + 18 + r * 34; return <g key={id}><T x={0} y={y + 10} a="start" c={ink.neutral}>{name}</T>
        {split(id, f).map((v, i) => { const w = v / 100 * E, left = x; x += w; return v > 0 && <g key={i}><R x={left} y={y + 13} w={w} h={16} r={0} c={KINDS[i][2]} fill={KINDS[i][2]} o={0.3} />{w > 28 && <T x={left + w / 2} y={y + 24.6} c={ink.text}>{fixed(v, 1)}</T>}</g>; })}</g>; })}</g>)}</g>}
    </Canvas>
    <Key items={KINDS.map(([, name, c]) => ({ name, shape: 'square', c }))} />
  </Figure>;
}

export function LimitFigure() {
  const runs = [['a0', ink.bad, undefined], ['a1', ink.bad, '5 3'], ['b0', ink.good, undefined], ['b1', ink.good, '5 3']];
  return <Figure id="limit">
    <Canvas label="For every limit: share of present objects answered rightly against share of absent objects answered with not shown, for two networks without and two networks with such examples." height={206} max={320}>
      {E => { const x0 = 32, w = E - x0 - 10, px = v => x0 + v / 100 * w, py = v => 160 - v * 1.45; return <g>
        {[0, 50, 100].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><L plain c={ink.axis} sw={1} p={[[px(v), py(0)], [px(v), py(100)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T><Tc x={px(v)} y={173} hi={E} c={ink.muted}>{v}</Tc></g>)}
        {runs.map(([id, c, dash]) => <L key={id} plain c={c} sw={2.2} dash={dash} p={results.shelf[id].curve.map(([, right, held]) => [px(right), py(held)])} />)}
        {runs.map(([id, c]) => { const q = results.shelf[id].limit; return <Mark key={id} x={px(q.present / 20)} y={py(q.absent_withheld / 20)} c={c} shape={id[0] === 'a' ? 'circle' : 'square'} size={4} hollow={id[1] === '1'} />; })}
        <T x={x0 + w / 2} y={187} c={ink.muted}>present: right, %</T><T x={0} y={202} a="start" c={ink.muted}>upward: absent, says “not shown”, %</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'no such examples, only a limit', shape: 'circle', c: ink.bad }, { name: 'trained with such examples', shape: 'square', c: ink.good }, { name: 'second run of each: dashed, hollow mark', line: true, dash: '5 3', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------ sections 6 and 7 */

export function OrdersFigure() {
  const orders = [['39', '45', '28', '31'], ['31', '39', '45', '28'], ['28', '31', '39', '45'], ['45', '28', '31', '39']];
  return <Figure id="orders">
    <Canvas label="Four orders of the same four options 39, 45, 28 and 31. The right one, 39, stands under A, B, C and D in turn. Somebody who always says B is right in the second order only." height={122} max={320}>
      {E => { const x0 = 58, w = Math.min(28, (E - x0 - 62) / 4); return <g>
        {['A', 'B', 'C', 'D'].map((l, i) => <T key={l} x={x0 + (i + 0.5) * w} y={12} c={ink.words} b>{l}</T>)}<T x={E} y={12} a="end" c={ink.muted}>always B</T>
        {orders.map((row, r) => { const y = 18 + r * 25; return <g key={r}><T x={0} y={y + 14} a="start" c={ink.muted}>{`order ${r + 1}`}</T><Cells x={x0} y={y} w={w} h={20} rows={[row]} />
          <R x={x0 + row.indexOf('39') * w} y={y} w={w} h={20} r={0} c={ink.good} sw={3} /><T x={E} y={y + 14} a="end" c={r === 1 ? ink.good : ink.bad}>{r === 1 ? '✓ right' : '✕ wrong'}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'thick frame: the right answer', shape: 'square', c: ink.good, hollow: true }]} />
  </Figure>;
}

export function RouteFigure() {
  const box = (x, y, w, a, b, c, dash) => <g><R x={x} y={y} w={w} h={34} c={c} dash={dash} fill={ink.fill} /><T x={x + w / 2} y={y + 14} c={c} b>{a}</T><T x={x + w / 2} y={y + 28}>{b}</T></g>;
  return <Figure id="route">
    <Canvas label="The typed question goes through a text filter to the model. The picture goes to the model beside the filter. Whatever the model asks for then meets a check of rights, and a person approves before anything is done." height={262} max={290}>
      {E => { const w = E / 2 - 8, r = E - w, m = E / 2; return <g>
        {box(0, 2, w, 'question', 'typed text', ink.words)}{box(r, 2, w, 'picture', 'may hold words', ink.picture)}
        <L p={[[w / 2, 37], [w / 2, 54]]} />{box(0, 56, w, 'text filter', 'reads text only', ink.words, '4 2')}
        <L p={[[w / 2, 91], [w / 2, 108]]} /><L p={[[r + w / 2, 37], [r + w / 2, 108]]} c={ink.picture} sw={2.4} />
        {box(0, 110, E, 'assistant', 'asks for an action, e.g. a refund', ink.neutral)}
        <L p={[[m, 145], [m, 162]]} />{box(0, 164, E, '1. rights', 'may this assistant do that at all?', ink.good)}
        <L p={[[m, 199], [m, 216]]} />{box(0, 218, E, '2. approval', 'a person sees the action, then agrees', ink.good)}
      </g>; }}
    </Canvas>
  </Figure>;
}
