import { C, Canvas, Cells, Figure, Key, L, Mark, R, T, Tc, fixed, hue, ink, num, signed } from './WeShared.jsx';
import { bucket, countPairs, dot, indexOf, pieces, sigmoid, start, step, surprise, vocabulary } from '../../../data/word-embeddings-model.js';
import { biasResults, fewLabels, overlapBySeed, queryExample, sizeCurve, shortHand, targetPoints } from '../../../data/word-embeddings-results.js';

/* Static drawings of the word embeddings lesson, in reading order. Numbers come from the hand-made
 * sentences (computed here) or from the lesson's programs (word-embeddings-results.js). */

const X2 = countPairs(2), P2 = surprise(X2);
const FOUR = ['tea', 'coffee', 'car', 'van'];

/* ------------------------------------------------------------ section 1 */

const TABLE = [['drink', [0.3, -0.8, 0.1]], ['tea', [0.9, 0.2, -0.4]], ['coffee', [0.8, 0.3, -0.5]], ['car', [-0.6, 0.7, 0.2]], ['van', [-0.5, 0.8, 0.1]]];

export function LookupFigure() {
  const h = 20, w = 40;
  return <Figure id="wemb-lookup">
    <Canvas label="Five words, one per row. Beside them stands the one-hot vector of tea, which is 1 in the row of tea and 0 in every other row. Beside that stands a table with three numbers per word. The row of tea, 0.9, 0.2, minus 0.4, is picked out: it is the short vector of tea." height={186+4} max={280}>
      {E => { const x0 = (E - 236) / 2, a = x0 + 48, t = x0 + 104, y = 32;
        return <g>
          <T x={a + 12} y={10} c={ink.muted}>one-hot</T><T x={t + 1.5 * w} y={10} c={ink.muted}>embedding table</T><T x={a + 12} y={25} c={ink.tea}>tea</T>
          {TABLE.map(([word, values], i) => <g key={word}>
            <T x={x0 + 42} y={y + i * h + 14} a="end" c={hue(word)}>{word}</T>
            <Cells x={a} y={y + i * h} w={24} h={h} rows={[[word === 'tea' ? '1' : '0']]} c={ink.axis} text={word === 'tea' ? ink.tea : ink.muted} />
            <Cells x={t} y={y + i * h} w={w} h={h} rows={[values.map(v => fixed(v, 1))]} c={ink.axis} text={word === 'tea' ? ink.tea : ink.muted} />
          </g>)}
          <R x={t} y={y + h} w={3 * w} h={h} c={ink.text} sw={2.4} r={0} />
          <L c={ink.tea} p={[[a + 25, y + 1.5 * h], [t - 3, y + 1.5 * h]]} />
          <L c={ink.tea} p={[[t + 1.5 * w, y + 5 * h + 3], [t + 1.5 * w, y + 5 * h + 18]]} />
          <Cells x={t} y={y + 5 * h + 20} w={w} h={h} rows={[['0.9', '0.2', '−0.4']]} c={ink.tea} text={ink.tea} />
          <T x={t - 6} y={y + 5 * h + 34} a="end" c={ink.tea}>vector of tea</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const CONTEXTS = ['drink', 'hot', 'cold', 'at', 'lunch', 'breakfast', 'work', 'the', 'red', 'old', 'to'];

export function WindowFigure() {
  const line = ['we', 'drink', 'hot', 'tea', 'at', 'breakfast'], h = 17;
  return <Figure id="wemb-window">
    <Canvas label={`The sentence we drink hot tea at breakfast. The window around tea covers two words before it, drink and hot, and two after it, at and breakfast. Below, the counts of tea, coffee, car and van over all seven sentences: ${CONTEXTS.map(c => `${c} ${FOUR.map(w => X2[indexOf(w)][indexOf(c)]).join(', ')}`).join('; ')}.`} height={66 + 24 + CONTEXTS.length * h} max={300}>
      {E => { let x = (E - 222) / 2; const spots = line.map(word => { const w = word.length * 6.2 + 7, at = x; x += w + 1; return [at, w]; }), t = (E - 236) / 2 + 66, w = 42, top = 86;
        return <g>
          {line.map((word, i) => <g key={word}><R x={spots[i][0]} y={16} w={spots[i][1]} h={20} r={0} c={i === 3 ? ink.tea : i ? ink.real : ink.axis} sw={i === 3 ? 2.4 : 1.6} />
            <T x={spots[i][0] + spots[i][1] / 2} y={29.6} c={i === 3 ? ink.tea : i ? ink.text : ink.muted}>{word}</T></g>)}
          <T x={spots[3][0] + spots[3][1] / 2} y={10} c={ink.tea}>centre</T>
          <L plain c={ink.real} p={[[spots[1][0], 40], [spots[1][0], 45], [spots[5][0] + spots[5][1], 45], [spots[5][0] + spots[5][1], 40]]} />
          <T x={(spots[1][0] + spots[5][0] + spots[5][1]) / 2} y={57} c={ink.real}>window: 2 words on each side</T>
          {FOUR.map((word, i) => <T key={word} x={t + (i + 0.5) * w} y={top - 6} c={hue(word)} b>{word}</T>)}
          {CONTEXTS.map((c, j) => <g key={c}><T x={t - 6} y={top + j * h + 12.4} a="end" c={ink.neutral}>{c}</T>
            {FOUR.map((word, i) => { const n = X2[indexOf(word)][indexOf(c)];
              return <g key={word}><R x={t + i * w} y={top + j * h} w={w} h={h} r={0} sw={1} c={ink.axis} fill={n ? hue(word) : ink.fill} o={n ? 0.18 + 0.12 * n : 1} /><T x={t + (i + 0.5) * w} y={top + j * h + 12.4} c={n ? ink.text : ink.axis}>{n}</T></g>; })}</g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function ShortenFigure() {
  const n = vocabulary.length, most = Math.max(...P2.flat().filter(v => v !== null));
  return <Figure id="wemb-shorten">
    <Canvas label={`Three pictures of the same 19 words. First the 19 by 19 table of counts, where the columns of common words such as at are bright. Then the table of surprises, amber where a pair is more common than chance, cyan where it is rarer, black where it never occurs. Then two numbers per word drawn as a point: ${FOUR.map(w => `${w} at ${shortHand[w].map(v => num(v, 2)).join(', ')}`).join('; ')}.`} height={300} max={300}>
      {E => { const k = (E - 14) / 2 / n, side = k * n, x2 = side + 14, top = 18, low = top + side + 34, H = 300 - low - 6;
        const px = v => 14 + (v - 0.28) / 0.6 * (E - 28), py = v => low + H - 9 - (v + 0.62) / 1.48 * (H - 18);
        return <g>
          <T x={side / 2} y={11} c={ink.text}>counts</T><T x={x2 + side / 2} y={11} c={ink.text}>surprise</T>
          {X2.flatMap((row, i) => row.map((v, j) => <R key={`${i}:${j}`} x={j * k} y={top + i * k} w={k} h={k} r={0} sw={0.4} c="#2b2824" fill={v ? `rgb(${60 + 45 * v},${58 + 44 * v},${54 + 42 * v})` : ink.ground} />))}
          {P2.flatMap((row, i) => row.map((v, j) => <R key={`${i}:${j}`} x={x2 + j * k} y={top + i * k} w={k} h={k} r={0} sw={0.4} c="#2b2824" fill={v === null ? ink.ground : signed(v, most)} />))}
          <T x={E / 2} y={low - 9} c={ink.text}>two numbers per word</T>
          <R x={2} y={low} w={E - 4} h={H} r={0} sw={1} c={ink.axis} />
          {vocabulary.filter(w => !FOUR.includes(w)).map(w => <Mark key={w} x={px(shortHand[w][0])} y={py(shortHand[w][1])} c={ink.axis} size={2.4} />)}
          {FOUR.map((w, i) => <g key={w}><Mark x={px(shortHand[w][0])} y={py(shortHand[w][1])} c={hue(w)} size={3.6} shape={['circle', 'square', 'triangle', 'diamond'][i]} /></g>)}
        </g>; }}
    </Canvas>
    <Key items={[...FOUR.map((w, i) => ({ name: w, c: hue(w), shape: ['circle', 'square', 'triangle', 'diamond'][i] })), { name: 'the other 15 words', c: ink.axis, shape: 'circle' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function AnatomyFigure() {
  const left = ['drink', 'tea', 'coffee', 'car', 'van'], right = ['hot', 'at', 'old', 'van', 'red'], marks = { hot: 'real', van: 'noise' }, h = 18, w = 13;
  const pair = [['hot', start.real, 1, ink.real], ['van', start.noise, 0, ink.noise]];
  return <Figure id="wemb-anatomy">
    <Canvas label={`Two tables with one row per word. In the centre table the row of tea is picked. In the context table the row of hot is picked as the real neighbour, with a solid outline, and the row of van as a noise word, with a dashed outline. Below, each picked pair becomes one score and one decision: tea and hot score ${num(dot(start.v, start.real), 2)}, sigmoid ${num(sigmoid(dot(start.v, start.real)), 3)}, wanted 1. Tea and van score ${num(dot(start.v, start.noise), 2)}, sigmoid ${num(sigmoid(dot(start.v, start.noise)), 3)}, wanted 0.`} height={196} max={300}>
      {E => { const xl = (E - 236) / 2 + 46, xr = E - (E - 236) / 2 - 32 - 3 * w, y = 34;
        const grid = (x, words, chosen) => words.map((word, i) => [0, 1, 2].map(j => <R key={`${word}${j}`} x={x + j * w} y={y + i * h} w={w} h={h} r={0} sw={1} c={ink.axis} fill={chosen(word) ?? ink.fill} o={chosen(word) ? 0.35 : 1} />));
        return <g>
          <T x={xl + 1.5 * w} y={11} c={ink.text}>centre</T><T x={xl + 1.5 * w} y={24} c={ink.muted}>rows v</T>
          <T x={xr + 1.5 * w} y={11} c={ink.text}>context</T><T x={xr + 1.5 * w} y={24} c={ink.muted}>rows u</T>
          {grid(xl, left, word => (word === 'tea' ? ink.tea : null))}{grid(xr, right, word => (marks[word] ? ink[marks[word]] : null))}
          {left.map((word, i) => <T key={word} x={xl - 5} y={y + i * h + 12.6} a="end" c={word === 'tea' ? ink.tea : ink.muted}>{word}</T>)}
          {right.map((word, i) => <T key={word} x={xr + 3 * w + 5} y={y + i * h + 12.6} a="start" c={marks[word] ? ink[marks[word]] : ink.muted}>{word}</T>)}
          <R x={xl} y={y + h} w={3 * w} h={h} c={ink.tea} sw={2.4} r={0} /><R x={xr} y={y} w={3 * w} h={h} c={ink.real} sw={2.4} r={0} /><R x={xr} y={y + 3 * h} w={3 * w} h={h} c={ink.noise} sw={2.4} r={0} dash="4 3" />
          <L plain c={ink.real} sw={1.8} p={[[xl + 3 * w + 2, y + 1.5 * h], [xr - 2, y + 0.5 * h]]} /><L plain c={ink.noise} sw={1.8} dash="4 3" p={[[xl + 3 * w + 2, y + 1.5 * h], [xr - 2, y + 3.5 * h]]} />
          <T x={E / 2 - 30} y={146} c={ink.muted}>score</T><T x={E / 2 + 26} y={146} c={ink.muted}>sigmoid</T><T x={E / 2 + 82} y={146} c={ink.muted}>wanted</T>
          {pair.map(([word, u, goal, c], i) => { const x = dot(start.v, u);
            return <g key={word}><T x={E / 2 - 116} y={166 + i * 20} a="start" c={c}>{`tea, ${word}`}</T><T x={E / 2 - 30} y={166 + i * 20} c={ink.text}>{fixed(x, 2)}</T><T x={E / 2 + 26} y={166 + i * 20} c={ink.text}>{fixed(sigmoid(x), 3)}</T><T x={E / 2 + 82} y={166 + i * 20} c={c} b>{goal}</T></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'real neighbour', line: true, c: ink.real }, { name: 'noise word', line: true, dash: '4 3', c: ink.noise }]} />
  </Figure>;
}

/** Three vectors in a plane, before (thin, dashed) and after (solid). Shared with the lab. */
export function Plane({ before, after, label, reach = 1 }) {
  const rows = [['v', ink.tea], ['real', ink.real], ['noise', ink.noise]];
  return <Canvas label={label} height={190} max={236}>
    {E => { const k = 88 / reach, cx = E / 2, cy = 95, at = ([x, y]) => [cx + x * k, cy - y * k], long = p => Math.hypot(p[0], p[1]) * k > 7;
      const grid = [-1, -0.5, 0.5, 1].map(t => t * reach);
      return <g>
        <R x={cx - 92} y={cy - 92} w={184} h={184} r={0} sw={1} c={ink.axis} />
        {grid.map(t => <g key={t}><L plain c="#24211e" sw={1} p={[[cx + t * k, cy - 92], [cx + t * k, cy + 92]]} /><L plain c="#24211e" sw={1} p={[[cx - 92, cy - t * k], [cx + 92, cy - t * k]]} /></g>)}
        <L plain c={ink.axis} sw={1} p={[[cx - 92, cy], [cx + 92, cy]]} /><L plain c={ink.axis} sw={1} p={[[cx, cy - 92], [cx, cy + 92]]} />
        {before && rows.map(([key, c]) => long(before[key]) && <L key={key} c={c} sw={1.3} dash="4 3" p={[[cx, cy], at(before[key])]} />)}
        {rows.map(([key, c]) => (long(after[key]) ? <L key={key} c={c} sw={2.6} p={[[cx, cy], at(after[key])]} head={8} /> : <C key={key} x={at(after[key])[0]} y={at(after[key])[1]} r={2.5} c={c} fill={c} />))}
      </g>; }}
  </Canvas>;
}
export const planeKey = [{ name: 'tea (centre)', line: true, c: ink.tea }, { name: 'hot (real)', line: true, c: ink.real }, { name: 'van (noise)', line: true, c: ink.noise }];

export function UpdateFigure() {
  const after = step(start, 0.5), show = p => p.map(v => num(v, 2)).join(', ');
  return <Figure id="wemb-update">
    <Plane before={start} after={after} label={`The three vectors before and after one step, in a square from minus 1 to 1. Tea moves from ${show(start.v)} to ${show(after.v)}, away from van. Hot moves from ${show(start.real)} to ${show(after.real)}, towards tea. Van moves from ${show(start.noise)} to ${show(after.noise)}, away from tea.`} />
    <Key items={[...planeKey, { name: 'thin dashed: before the step', line: true, dash: '4 3', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function TwoDirectionsFigure() {
  const words = ['drink', 'hot', 'tea', 'at', 'breakfast'];
  return <Figure id="wemb-directions">
    <Canvas label="The same five words twice. Skip-gram: arrows run from the centre word tea to each of its four neighbours, giving four decisions. CBOW: arrows run from the four neighbours into one average, and one arrow runs from the average to tea, giving one decision." height={186} max={300}>
      {E => { const total = words.reduce((s, w) => s + w.length * 6.2 + 8, 0) + 4 * 6, x0 = (E - total) / 2; let x = x0;
        const spots = words.map(w => { const wide = w.length * 6.2 + 8, at = x; x += wide + 6; return [at, wide, at + wide / 2]; }), cx = spots[2][2];
        const strip = y => words.map((w, i) => <g key={w}><R x={spots[i][0]} y={y} w={spots[i][1]} h={20} r={0} sw={i === 2 ? 2.2 : 1.5} c={i === 2 ? ink.tea : ink.real} /><T x={spots[i][2]} y={y + 13.6} c={i === 2 ? ink.tea : ink.text}>{w}</T></g>);
        return <g>
          <T x={0} y={11} a="start" c={ink.text} b>skip-gram</T><T x={E} y={11} a="end" c={ink.muted}>4 decisions</T>
          {strip(48)}{[0, 1, 3, 4].map(i => <L key={i} c={ink.tea} p={[[cx, 47], [cx, 28], [spots[i][2], 28], [spots[i][2], 46]]} />)}
          <T x={0} y={97} a="start" c={ink.text} b>CBOW</T><T x={E} y={97} a="end" c={ink.muted}>1 decision</T>
          {strip(106)}{[0, 1, 3, 4].map(i => <L plain key={i} c={ink.real} p={[[spots[i][2], 127], [spots[i][2], 158], [cx, 158]]} />)}
          <L c={ink.tea} p={[[cx, 150], [cx, 128]]} /><C x={cx} y={158} r={8} c={ink.tea} /><T x={cx} y={180} c={ink.text}>average</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function TargetFigure() {
  return <Figure id="wemb-target">
    <Canvas label={targetPoints.map(p => `${p.name}: correlation ${num(p.r, 2)} between trained score and target`).join('. ') + '. Points of the common pairs rise with the target but lie mostly below the diagonal line where score and target are equal; points of the rare pairs form a wide cloud, also mostly below the line.'} height={E => (E - 40) / 2 + 52} max={330}>
      {E => { const w = (E - 40) / 2, lo = -8, hi = 8, y0 = 20;
        return <g>{targetPoints.map((panel, i) => { const x0 = 26 + i * (w + 14), px = v => x0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * w, py = v => y0 + w - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * w;
          return <g key={panel.name}>
            <T x={x0 + w / 2} y={11} c={ink.text}>{panel.name}</T><R x={x0} y={y0} w={w} h={w} r={0} sw={1} c={ink.axis} />
            {panel.points.map(([a, b], j) => <C key={j} x={px(a)} y={py(b)} r={1.1} c="none" fill={i ? ink.tea : ink.real} sw={0} />)}
            <L plain c={ink.text} sw={1.6} dash="5 4" p={[[px(lo), py(lo)], [px(hi), py(hi)]]} />
            {[-5, 0, 5].map(v => <g key={v}><T x={px(v)} y={y0 + w + 13} c={ink.muted}>{num(v)}</T>{i === 0 && <T x={x0 - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>}</g>)}
          </g>; })}
          <T x={E / 2} y={y0 + w + 29} c={ink.muted}>target</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one pair of words; height is the trained score', shape: 'circle', c: ink.neutral }, { name: 'score equal to target', line: true, dash: '5 4', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const RATIOS = [['solid', 8.9], ['gas', 0.085], ['water', 1.36], ['fashion', 0.96]];

export function RatioFigure() {
  return <Figure id="wemb-ratio">
    <Canvas label="Published ratios of the chance of a context word near ice to its chance near steam, on a scale where each step multiplies by ten. Solid 8.9, far on the ice side. Gas 0.085, far on the steam side. Water 1.36 and fashion 0.96, both close to 1." height={148} max={320}>
      {E => { const x0 = 56, x1 = E - 34, px = v => x0 + (Math.log10(v) + 1.3) / 2.6 * (x1 - x0);
        return <g>
          <T x={px(0.13)} y={10} c={ink.muted}>steam side</T><T x={px(6.5)} y={10} c={ink.muted}>ice side</T>
          <L plain c={ink.text} sw={1.4} dash="5 4" p={[[px(1), 16], [px(1), 118]]} />
          {RATIOS.map(([word, v], i) => <g key={word}><T x={48} y={34 + i * 25} a="end" c={ink.text}>{word}</T>
            <L plain c={v > 1 ? ink.tea : ink.real} sw={3} p={[[px(1), 30 + i * 25], [px(v), 30 + i * 25]]} /><Mark x={px(v)} y={30 + i * 25} c={v > 1 ? ink.tea : ink.real} size={3.6} />
            <T x={v > 1 ? px(v) + 8 : px(v) - 8} y={v < 0.5 ? 47 + i * 25 : 34 + i * 25} a={v > 1 ? 'start' : v < 0.5 ? 'start' : 'end'} c={ink.text}>{v}</T></g>)}
          <L plain c={ink.axis} p={[[x0, 118], [x1, 118]]} />
          {[0.1, 1, 10].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 118], [px(v), 123]]} /><T x={px(v)} y={135} c={ink.muted}>{v}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function PiecesFigure() {
  const letters = [...'<where>'], list = pieces('where', 3, 3), w = 17, h = 18;
  return <Figure id="wemb-pieces">
    <Canvas label={`The word where with a start mark and an end mark, seven signs. Its five pieces of three signs are ${list.join(', ')}, each shifted by one place. A fixed rule sends each piece to a row of a table of 100,000 rows: ${list.map(p => `${p} to row ${bucket(p)}`).join(', ')}.`} height={150} max={300}>
      {E => { const x0 = (E - 236) / 2 + 2;
        return <g>
          <Cells x={x0} y={4} w={w} h={h} rows={[letters]} c={ink.tea} text={ink.tea} />
          <T x={x0 + 200} y={17} c={ink.muted}>row</T>
          {list.map((piece, i) => <g key={piece}>
            <Cells x={x0 + i * w} y={30 + i * 23} w={w} h={h} rows={[[...piece]]} c={piece === 'her' ? ink.text : ink.real} />
            <L c={ink.line} p={[[x0 + (i + 3) * w + 5, 39 + i * 23], [x0 + 172, 39 + i * 23]]} />
            <R x={x0 + 176} y={30 + i * 23} w={48} h={h} r={0} c={piece === 'her' ? ink.text : ink.real} /><T x={x0 + 200} y={43 + i * 23} c={ink.text}>{bucket(piece).toLocaleString('en')}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function AnalogyFigure() {
  const { example, rows } = queryExample, most = 1;
  return <Figure id="wemb-analogy">
    <Canvas label="The textbook picture: france and paris, japan and tokyo at the corners of a parallelogram. The arrow from france to paris, moved so that it starts at japan, ends at tokyo." height={118} max={280}>
      {E => { const x0 = (E - 236) / 2, a = [x0 + 48, 92], a2 = [x0 + 84, 32], b = [x0 + 146, 80], b2 = [x0 + 182, 20];
        return <g>
          <L c={ink.real} sw={2.2} p={[a, a2]} /><L c={ink.tea} sw={2.2} dash="5 4" p={[b, b2]} /><L plain c={ink.axis} dash="2 3" p={[a, b]} /><L plain c={ink.axis} dash="2 3" p={[a2, b2]} />
          <T x={a[0]} y={a[1] + 16} c={ink.text}>france</T><T x={a2[0] - 8} y={a2[1] - 8} c={ink.text}>paris</T><T x={b[0] + 8} y={b[1] + 16} c={ink.text}>japan</T><T x={b2[0] + 4} y={b2[1] - 8} c={ink.tea}>tokyo?</T>
        </g>; }}
    </Canvas>
    <Canvas label={`Measured with skip-gram, seed 0. Cosine of the query, ${example}, with its nearest words: ${rows.map(([word, v, used]) => `${word} ${num(v, 2)}${used ? ' (an input)' : ''}`).join(', ')}.`} height={20 + rows.length * 20} max={320}>
      {E => { const x0 = 78, k = (E - x0 - 36) / most;
        return <g><T x={0} y={11} a="start" c={ink.muted}>cosine with the query, measured</T>
          {rows.map(([word, v, used], i) => <g key={word}><T x={x0 - 6} y={33 + i * 20} a="end" c={used ? ink.noise : ink.text}>{word}</T><R x={x0} y={23 + i * 20} w={v * k} h={14} r={0} c={used ? ink.noise : ink.tea} dash={used ? '4 3' : undefined} fill={used ? ink.noise : ink.tea} o={used ? 0.14 : 0.4} /><T x={x0 + v * k + 5} y={33.6 + i * 20} a="start" c={ink.text}>{fixed(v, 2)}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'word used in the question', shape: 'square', hollow: true, c: ink.noise }, { name: 'any other word', shape: 'square', c: ink.tea }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function SmallCorpusFigure() {
  return <Figure id="wemb-small">
    <Canvas label={`Of the ten nearest words, how many two training runs with different seeds share: ${overlapBySeed.map(r => `${r.name}: ${num(r.mean, 1)}`).join('; ')}.`} height={20 + overlapBySeed.length * 24} max={330}>
      {E => { const x0 = 92, k = (E - x0 - 30) / 10;
        return <g><T x={0} y={11} a="start" c={ink.muted}>shared by two seeds, of 10 nearest</T>
          {overlapBySeed.map((r, i) => <g key={r.name}><T x={x0 - 6} y={35 + i * 24} a="end" c={ink.text}>{r.name}</T><R x={x0} y={23 + i * 24} w={10 * k} h={16} r={0} sw={1} c={ink.axis} /><R x={x0} y={23 + i * 24} w={r.mean * k} h={16} r={0} c={ink.tea} fill={ink.tea} o={0.4} /><T x={x0 + 10 * k + 5} y={35 + i * 24} a="start" c={ink.text}>{fixed(r.mean, 1)}</T></g>)}</g>; }}
    </Canvas>
    <Canvas label={`Share of capitals found by the nearest neighbour, for 3, 10, 30 and 100 percent of the texts: ${sizeCurve.map(r => `${num(100 * r.share)} percent: ${r.scores.map(v => num(v, 2)).join(', ')}`).join('; ')}.`} height={150} max={330}>
      {E => { const x0 = 34, x1 = E - 22, y0 = 112, px = s => x0 + 12 + (Math.log10(s) - Math.log10(0.03)) / -Math.log10(0.03) * (x1 - x0 - 12), py = v => y0 - v / 0.8 * 88;
        return <g><T x={0} y={11} a="start" c={ink.muted}>capitals found by nearest neighbour</T>
          {[0, 0.4, 0.8].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x1, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T></g>)}
          <L plain c={ink.tea} sw={2} p={sizeCurve.map(r => [px(r.share), py(r.scores.reduce((a, b) => a + b, 0) / r.scores.length)])} />
          {sizeCurve.flatMap(r => r.scores.map((v, i) => <C key={`${r.share}${i}`} x={px(r.share)} y={py(v)} r={2.6} c={ink.tea} fill={ink.ground} sw={1.6} />))}
          {sizeCurve.map(r => <T key={r.share} x={px(r.share)} y={y0 + 16} c={ink.muted}>{`${num(100 * r.share)}%`}</T>)}
          <T x={(x0 + x1) / 2} y={y0 + 32} c={ink.muted}>share of the texts</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one subset of the texts', shape: 'circle', hollow: true, c: ink.tea }, { name: 'average', line: true, c: ink.tea }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 11 */

export function LeanFigure() {
  const row = biasResults.rows.find(r => r.model === 'skip-gram' && r.names === 'test names'), men = biasResults.sets['test names'][0];
  const values = Object.entries(row.lean), most = Math.max(...values.map(([, v]) => Math.abs(v))) * 1.08, mean = list => list.reduce((s, w) => s + row.lean[w], 0) / list.length;
  const women = biasResults.sets['test names'][1];
  return <Figure id="wemb-lean">
    <Canvas label={`Each first name placed by its lean, average cosine with career words minus average cosine with family words, in skip-gram vectors, seed 0. ${values.map(([w, v]) => `${w} ${num(v, 2)}`).join(', ')}.`} height={24 + 16 * 15 + 22} max={330}>
      {E => { const x0 = 44, x1 = E - 6, px = v => x0 + (v + most) / (2 * most) * (x1 - x0), sorted = [...values].sort((a, b) => b[1] - a[1]), base = 24 + 16 * 15;
        return <g>
          <T x={x0} y={11} a="start" c={ink.muted}>← family</T><T x={x1} y={11} a="end" c={ink.muted}>career →</T>
          <L plain c={ink.axis} sw={1} p={[[px(0), 18], [px(0), base]]} /><T x={px(0)} y={base + 14} c={ink.muted}>0</T>
          {[[men, ink.tea], [women, ink.real]].map(([side, c]) => <L plain key={c} c={c} sw={1.6} dash="5 4" p={[[px(mean(side)), 18], [px(mean(side)), base]]} />)}
          {sorted.map(([w, v], i) => { const man = men.includes(w); return <g key={w}><T x={x0 - 6} y={33 + i * 15} a="end" c={ink.text}>{w}</T><Mark x={px(v)} y={29.6 + i * 15} c={man ? ink.tea : ink.real} shape={man ? 'circle' : 'square'} size={3.2} /></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'male name', shape: 'circle', c: ink.tea }, { name: 'female name', shape: 'square', c: ink.real }, { name: 'average of each group', line: true, dash: '5 4', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 12 */

export function FewLabelsFigure() {
  const show = [['skip-gram', ink.tea, 'circle', 'average of skip-gram vectors'], ['TF-IDF + SVD', ink.van, 'diamond', 'TF-IDF + SVD, all texts'], ['naive Bayes, labelled texts only', ink.real, 'square', 'naive Bayes, labelled texts only'], ['TF-IDF, labelled texts only', ink.noise, 'triangle', 'TF-IDF, labelled texts only']];
  const at = (labels, method) => fewLabels.find(r => r.labels === labels && r.method === method).mean, sizes = [40, 200, 1000];
  return <Figure id="wemb-labels">
    <Canvas label={show.map(([m, , , name]) => `${name}: ${sizes.map(n => `${num(at(n, m), 3)} with ${n} labels`).join(', ')}`).join('. ')} height={188} max={330}>
      {E => { const x0 = 34, x1 = E - 24, y0 = 146, px = n => x0 + 14 + Math.log(n / 40) / Math.log(25) * (x1 - x0 - 14), py = v => y0 - (v - 0.4) / 0.5 * 122;
        return <g><T x={0} y={11} a="start" c={ink.muted}>share of test texts right</T>
          {[0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x1, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T></g>)}
          {show.map(([m, c, shape]) => <g key={m}><L plain c={c} sw={2} p={sizes.map(n => [px(n), py(at(n, m))])} />{sizes.map(n => <Mark key={n} x={px(n)} y={py(at(n, m))} c={c} shape={shape} size={3.2} />)}</g>)}
          {sizes.map(n => <T key={n} x={px(n)} y={y0 + 16} c={ink.muted}>{n.toLocaleString('en')}</T>)}<T x={(x0 + x1) / 2} y={y0 + 33} c={ink.muted}>labelled texts</T></g>; }}
    </Canvas>
    <Key items={show.map(([, c, shape, name]) => ({ name, c, shape }))} />
  </Figure>;
}
