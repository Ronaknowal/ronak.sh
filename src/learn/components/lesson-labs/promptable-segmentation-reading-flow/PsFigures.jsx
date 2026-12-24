import { Border, Canvas, Cells, Click, Figure, Img, Key, L, LEVEL, Mark, PART_FILL, R, T, ink, num } from './PsShared.jsx';
import { CUP, FEATURE_NAMES, KEYS, ROW_FEATURES, ROW_PARTS, TOKENS, borders, cupMask, readMemory, rowScores, unpack } from '../../../data/promptable-model.js';
import saved from '../../../data/promptable-saved.json';

/* Static drawings of the promptable segmentation lesson, in reading order. Every outline was computed
 * by the lesson's programs; make-page-data.py in the review record writes promptable-saved.json. */

const files = '/learn-code/promptable-segmentation/', S64 = [64, 64];
const loopsOf = Object.fromEntries(Object.entries(saved.masks).map(([name, text]) => [name, borders(unpack(text, 64, 64))]));
const levelKey = LEVEL.map(({ name, c, dash }) => ({ name, c, dash, line: true }));

/** Pictures of equal size, `per(E)` in a row, with a title above and optional lines of text below. */
function Tiles({ E, items, per, notes = 0, view = [0, 0, 64, 64] }) {
  const n = per(E), gap = 12, w = (E - (n - 1) * gap) / n, step = w + 26 + notes * 13, k = w / view[2];
  return <g>{items.map(({ title, file, marks = [], clicks = [], box, lines = [], c = ink.text }, i) => { const x = (i % n) * (w + gap), y = 16 + Math.floor(i / n) * step, at = (a, b) => [x + (a - view[0]) * k, y + (b - view[1]) * k];
    return <g key={i}><T x={x + w / 2} y={y - 6} c={c}>{title}</T><Img x={x} y={y} w={w} h={w} href={files + file} size={S64} view={view} sharp />
      {marks.map(({ mask, ...style }, j) => <Border key={j} loops={loopsOf[mask]} x={x - view[0] * k} y={y - view[1] * k} k={k} {...style} />)}
      {box && <R x={at(...box)[0]} y={at(...box)[1]} w={(box[2] - box[0]) * k} h={(box[3] - box[1]) * k} c={ink.box} sw={2.4} r={0} dash="5 3" />}
      {clicks.map(([a, b, not], j) => <Click key={j} x={at(a, b)[0]} y={at(a, b)[1]} not={not} />)}
      {lines.map((line, j) => <T key={j} x={x + w / 2} y={y + w + 12 + 13 * j} c={j ? ink.muted : ink.text}>{line}</T>)}</g>; })}</g>;
}
const tilesHeight = (count, per, notes = 0) => E => { const n = per(E), w = (E - (n - 1) * 12) / n; return Math.ceil(count / n) * (w + 26 + notes * 13) - 4; };

/* ------------------------------------------------------------ opening and section 1 */

export function MeaningsFigure() {
  const per = E => (E >= 330 ? 3 : 1), items = LEVEL.map(({ name, c, dash }, i) => ({ title: name, c, file: 'cafe.png', marks: [{ mask: ['cafe-foam', 'cafe-coffee', 'cafe-cup'][i], c, dash }], clicks: [saved.cafe.click] }));
  const view = saved.cafe.view;
  return <Figure id="ps-meanings">
    <Canvas label="Part of a drawn table three times, each time with the same click on the foam in a cup. First the foam alone is outlined, then the coffee with the foam in it, then the whole cup with its handle." height={E => (E >= 330 ? tilesHeight(3, per) : tilesHeight(1, () => 1))(E)} max={430}>
      {E => (E >= 330 ? <Tiles E={E} per={per} items={items} view={view} /> : <Tiles E={E} per={() => 1} items={[{ title: 'one click, three outlines', file: 'cafe.png', marks: items.map(i => i.marks[0]), clicks: [saved.cafe.click] }]} view={view} />)}
    </Canvas>
    <Key items={levelKey} />
  </Figure>;
}

export function PromptsFigure() {
  const per = E => (E >= 420 ? 4 : 2), cup = { mask: 'cafe-cup', c: '#ffffff' }, coffee = { mask: 'cafe-coffee', c: '#ffffff' }, { click, not, box } = saved.cafe;
  return <Figure id="ps-prompts">
    <Canvas label="Four ways to ask on the same drawn table. A click on the foam, answered with the whole cup. The same click and a second one marked not this on the china, answered with the coffee. A box round the cup, answered with the whole cup. A rough mask from an earlier answer, answered with a clean outline of the cup." height={tilesHeight(4, per)} max={520}>
      {E => <Tiles E={E} per={per} items={[
        { title: 'click', file: 'cafe.png', marks: [cup], clicks: [click] }, { title: 'and “not this”', file: 'cafe.png', marks: [coffee], clicks: [click, [...not, true]] },
        { title: 'box', file: 'cafe.png', marks: [cup], box }, { title: 'rough mask', file: 'cafe.png', marks: [cup, { mask: 'cafe-rough', c: ink.box, dash: '3 3' }] }]} />}
    </Canvas>
    <Key items={[{ name: 'one outline that fits the request', line: true, c: '#ffffff' }, { name: 'box, rough mask', line: true, c: ink.box, dash: '5 3' }, { name: 'click', shape: 'circle', c: '#ffffff' }, { name: 'click “not this”', shape: 'cross', c: '#ffffff' }]} />
  </Figure>;
}

export function GrowFigure() {
  const per = E => (E >= 420 ? 3 : 2), g = saved.grow;
  const items = g.flatMap(({ file, click, results }, i) => results.map(({ tolerance, iou }, j) => ({ title: `tolerance ${tolerance}`, file, clicks: [click], marks: [{ mask: `grow-${i}-${j}`, c: '#ffffff' }], lines: [`IoU ${iou.toFixed(2)}`] })));
  return <Figure id="ps-grow">
    <Canvas label={`A region grown from one click on the coffee, at three tolerances, on a plain and on a patterned table. ${g.map(({ results }, i) => `${i ? 'Patterned' : 'Plain'}: ${results.map(r => `tolerance ${r.tolerance} gives mask IoU ${r.iou.toFixed(2)} with the coffee`).join(', ')}`).join('. ')}.`} height={tilesHeight(6, per, 1)} max={440}>
      {E => <Tiles E={E} per={per} items={items} notes={1} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: the small cup */

function CupGrid({ x, y, k, on, text }) {
  return <g>{CUP.map((row, r) => row.map((letter, c) => { const marked = on ? on[r][c] : letter !== '.';
    return <g key={`${r}:${c}`}><R x={x + c * k} y={y + r * k} w={k} h={k} r={0} sw={0.8} c="#0a0a0a" fill={marked ? PART_FILL[letter] : '#2b2925'} />
      {text && letter !== '.' && <T x={x + (c + 0.5) * k} y={y + (r + 0.5) * k + 3.6} c="#0a0a0a" b>{text[letter]}</T>}</g>; }))}</g>;
}

export function SmallCupFigure() {
  const names = [['foam', 4], ['coffee', 16], ['whole cup', 40]];
  return <Figure id="ps-small-cup">
    <Canvas label="The small cup on a grid of ten by ten pixels, as three masks inside one another: foam 4 pixels, coffee with the foam 16 pixels, whole cup with its handle 40 pixels." height={E => (E - 24) / 3 + 32} max={400}>
      {E => { const w = (E - 24) / 3; return <g>{names.map(([name, n], i) => <g key={name}><T x={i * (w + 12) + w / 2} y={10} c={LEVEL[i].c}>{name}</T><CupGrid x={i * (w + 12)} y={16} k={w / 10} on={cupMask(i)} /><T x={i * (w + 12) + w / 2} y={w + 29} c={ink.text}>{`${n} pixels`}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'foam', shape: 'square', c: PART_FILL.f }, { name: 'coffee', shape: 'square', c: PART_FILL.o }, { name: 'china', shape: 'square', c: PART_FILL.c }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function ModelFigure() {
  return <Figure id="ps-model">
    <Canvas label="The plan of SAM. Upper part, once per picture: a picture of 1024 by 1024 pixels goes through a large encoder and becomes a grid of 64 by 64 places with 256 numbers each, which is kept. Lower part, once per prompt: a click becomes a token. It joins the mask tokens and the score token. Tokens and grid exchange information in two rounds. Out come three masks, each with a guess of its own IoU." height={318} max={330}>
      {E => { const mid = E / 2, gx = E - 74;
        return <g>
          <R x={0} y={0} w={E} h={122} c="none" fill="#1d1a14" r={4} /><T x={8} y={14} a="start" c={ink.source}>once per picture</T>
          <Img x={8} y={30} w={56} h={56} href={`${files}cafe.png`} size={S64} sharp />
          <T x={36} y={102} c={ink.neutral}>1024×1024</T>
          <L p={[[68, 58], [84, 58]]} c={ink.source} />
          <L plain close p={[[86, 28], [142, 40], [142, 76], [86, 88]]} c={ink.source} fill="#3a2f17" /><T x={114} y={62} c={ink.text}>encoder</T>
          <L p={[[144, 58], [gx - 2, 58]]} c={ink.source} />
          {[8, 4, 0].map(d => <R key={d} x={gx + d} y={34 - d} w={48} h={48} r={0} c={ink.source} fill={ink.fill} />)}
          {[1, 2, 3, 4, 5].map(i => <g key={i}><L plain p={[[gx + 8 * i, 34], [gx + 8 * i, 82]]} c="#6b5a2f" sw={0.8} /><L plain p={[[gx, 34 + 8 * i], [gx + 48, 34 + 8 * i]]} c="#6b5a2f" sw={0.8} /></g>)}
          <T x={E - 4} y={102} a="end" c={ink.neutral}>64×64, 256 deep</T><T x={E - 4} y={116} a="end" c={ink.source}>kept</T>
          <L p={[[gx + 24, 122], [gx + 24, 158]]} c={ink.source} />
          <R x={0} y={128} w={E} h={190} c="none" fill="#10191d" r={4} /><T x={8} y={142} a="start" c={ink.output}>once per prompt</T>
          <Click x={14} y={168} /><T x={24} y={171.6} a="start" c={ink.text}>click</T><L p={[[56, 168], [70, 168]]} c={ink.output} />
          {['click', 'score', 'mask 1', 'mask 2', 'mask 3'].map((name, i) => <g key={name}><R x={74} y={160 + i * 17} w={46} h={15} r={2} c={i ? ink.computed : ink.output} fill={ink.fill} /><T x={97} y={171 + i * 17} c={ink.text}>{name}</T></g>)}
          <R x={gx - 6} y={160} w={64} h={83} c={ink.source} fill={ink.fill} /><T x={gx + 26} y={198} c={ink.text}>grid</T><T x={gx + 26} y={212} c={ink.muted}>of places</T>
          <L p={[[124, 190], [gx - 9, 190]]} c={ink.output} /><L p={[[gx - 9, 212], [124, 212]]} c={ink.source} />
          <T x={(122 + gx - 6) / 2} y={184} c={ink.text}>2×</T>
          <L p={[[mid, 246], [mid, 258]]} c={ink.output} />
          {LEVEL.map(({ c }, i) => { const w = 34, x = mid - 72 + i * 55; return <g key={c}><CupGrid x={x} y={262} k={w / 10} on={cupMask(i)} /><T x={x + w / 2} y={309} c={ink.text}>{['.45', '.55', '.50'][i]}</T></g>; })}
          <T x={mid - 78} y={282} a="end" c={ink.neutral}>masks</T><T x={mid - 78} y={309} a="end" c={ink.neutral}>scores</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function RowFigure() {
  const names = ['table', 'china', 'coffee', 'foam', 'coffee', 'china', 'table', 'china', 'coffee', 'china'];
  return <Figure id="ps-row">
    <Canvas label={`Ten pixels in a row: ${names.join(', ')}; the last three belong to another cup. Four rows of features: china, coffee, foam, and belongs with the click, which is 1 only for the first cup. Four sets of weights mark different pixels: whole cup, pixels 1 to 5; coffee, 2 to 4; foam, 3; and without the click column both cups are marked.`} height={246} max={330}>
      {E => { const x0 = 62, w = (E - x0) / 10;
        return <g><T x={0} y={14} a="start" c={ink.muted}>pixel</T>
          {ROW_PARTS.map((p, i) => <R key={i} x={x0 + i * w} y={2} w={w} h={17} r={0} sw={1} c="#0a0a0a" fill={PART_FILL[p]} />)}
          <L plain p={[[x0 + 7 * w, 0], [x0 + 7 * w, 102]]} c="#ffffff" sw={1.6} dash="3 3" />
          {FEATURE_NAMES.map((name, j) => <g key={name}><T x={0} y={40 + j * 20} a="start" c={j === 3 ? ink.output : ink.neutral}>{['china', 'coffee', 'foam', 'click'][j]}</T>
            <Cells x={x0} y={27 + j * 20} w={w} h={18} c={ink.axis} rows={[ROW_FEATURES.map(f => String(f[j]))]} text={ink.text} /></g>)}
          <T x={0} y={122} a="start" c={ink.text}>weights and what they mark</T>
          {TOKENS.map(([name, weights, constant], i) => { const y = 130 + i * 30, z = rowScores(weights, constant);
            return <g key={name}><T x={0} y={y + 9} a="start" c={i === 3 ? ink.bad : LEVEL[2 - i].c}>{`${weights.map(v => num(v)).join(' ')} (${num(constant)})`}</T>
              {z.map((v, c) => <R key={c} x={x0 + c * w} y={y + 13} w={w} h={12} r={0} sw={1} c="#0a0a0a" fill={v > 0 ? (i === 3 ? ink.bad : LEVEL[2 - i].c) : '#2b2925'} />)}
              <T x={0} y={y + 23} a="start" c={ink.muted}>{['cup', 'coffee', 'foam', 'both'][i]}</T></g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export const LOSSES = [0.9, 0.2, 0.7];
export function ClosestFigure() {
  const guesses = [cupMask(0), CUP.map((row, r) => row.map((p, c) => cupMask(1)[r][c] && !(r === 3 && c === 2) || (r === 7 && c === 3))), cupMask(2).map((row, r) => row.map((v, c) => v && c < 8))];
  return <Figure id="ps-closest">
    <Canvas label="The wish is the coffee. Three guessed masks stand below it: the foam with loss 0.9, nearly the coffee with loss 0.2, and nearly the whole cup with loss 0.7. Only the second is corrected; the other two are left alone." height={208} max={330}>
      {E => { const w = Math.min(70, (E - 24) / 3), at = i => (i + 0.5) * E / 3;
        return <g><T x={E / 2} y={10} c={ink.text}>wanted: the coffee</T><CupGrid x={E / 2 - 25} y={16} k={5} on={cupMask(1)} />
          {guesses.map((g, i) => <g key={i}><L p={i === 1 ? [[E / 2, 70], [E / 2, 96]] : [[E / 2 + (i - 1) * 28, 60], [at(i), 96]]} c={i === 1 ? ink.source : ink.axis} sw={i === 1 ? 3 : 1.4} dash={i === 1 ? undefined : '3 3'} />
            <CupGrid x={at(i) - w / 2} y={100} k={w / 10} on={g} />{i === 1 && <R x={at(i) - w / 2 - 3} y={97} w={w + 6} h={w + 6} c={ink.source} sw={2.4} />}
            <T x={at(i)} y={w + 114} c={ink.text}>{`loss ${LOSSES[i]}`}</T><T x={at(i)} y={w + 128} c={i === 1 ? ink.source : ink.muted}>{i === 1 ? 'corrected' : 'left alone'}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function CorrectionFigure() {
  const q = saved.correct, per = E => (E >= 420 ? 4 : 2), full = { mask: 'fix-truth', c: ink.source, dash: '5 3' };
  return <Figure id="ps-correction">
    <Canvas label={`A correction by our small network on a drawn table it was not trained on. First answer to a click on the foam: IoU ${q.iou[0].toFixed(2)} with the wanted mask, the ${q.wish}. Then the largest part that is ${q.add ? 'missing' : 'too much'}. Then a second click there, ${q.add ? 'wanted' : 'not this'}. The second answer has IoU ${q.iou[1].toFixed(2)}.`} height={tilesHeight(4, per, 1)} max={520}>
      {E => <Tiles E={E} per={per} notes={1} items={[
        { title: 'first answer', file: 'correct.png', marks: [{ mask: 'fix-first', c: '#ffffff' }], clicks: [q.click], lines: [`IoU ${q.iou[0].toFixed(2)}`] },
        { title: 'the wish', file: 'correct.png', marks: [full], clicks: [q.click], lines: [q.wish] },
        { title: q.add ? 'missing' : 'too much', file: 'correct.png', marks: [{ mask: 'fix-wrong', c: ink.bad }], clicks: [[...q.second, !q.add]], lines: ['next click'] },
        { title: 'second answer', file: 'correct.png', marks: [{ mask: 'fix-second', c: '#ffffff' }], clicks: [q.click, [...q.second, !q.add]], lines: [`IoU ${q.iou[1].toFixed(2)}`] }]} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const GROUPS = ['coffee', 'foam'].flatMap(p => ['plain', 'striped'].map(k => [p, k]));
const INDEX = { coffee: 2, foam: 4 };
export function ResultsFigure() {
  const runs = saved.runs, mean = (name, g) => saved.results[name][g][3];
  const rows = [['three outputs', runs.map(r => `three-${r}`), 'circle', ink.output], ['one output, cut at three levels', runs.map(r => `one-${r} cut three times`), 'diamond', ink.source], ['three grown regions', ['three grown regions'], 'square', '#ffffff'], ['three blind discs', ['three blind discs'], 'triangle', '#8a8478']];
  return <Figure id="ps-results">
    <Canvas label={`Best of three masks against the wanted one, for clicks on coffee and foam, plain and striped tables. ${GROUPS.map(([p, k], i) => { const g = INDEX[p] + (i % 2); return `${p}, ${k}: ${rows.map(([name, keys]) => `${name} ${keys.map(key => mean(key, g).toFixed(2)).join(', ')}`).join('; ')}`; }).join('. ')}.`} height={206} max={360}>
      {E => { const x = v => 4 + (v - saved.scale) / (1 - saved.scale) * (E - 12), ticks = [0, 0.25, 0.5, 0.75, 1].map(t => saved.scale + t * (1 - saved.scale));
        return <g>{ticks.map(t => <g key={t}>{GROUPS.map((_, i) => <L key={i} plain p={[[x(t), 21 + i * 40], [x(t), 35 + i * 40]]} c="#3a3631" sw={1} />)}<T x={x(t)} y={180} a={t === 1 ? 'end' : t === saved.scale ? 'start' : 'middle'} c={ink.muted}>{num(t, 2)}</T></g>)}
          <T x={4} y={198} a="start" c={ink.muted}>{`average IoU, from ${num(saved.scale, 1)} up`}</T>
          {GROUPS.map(([p, k], i) => { const g = INDEX[p] + (i % 2), y = 14 + i * 40; return <g key={p + k}><T x={4} y={y} a="start" c={ink.text}>{`${p}, ${k}`}</T><L plain p={[[4, y + 14], [E - 8, y + 14]]} c={ink.axis} sw={1} />
            {rows.map(([name, keys, shape, c]) => keys.map(key => <Mark key={key} x={x(mean(key, g))} y={y + 14} shape={shape} c={c} size={4.2} hollow={shape !== 'triangle'} />))}</g>; })}
        </g>; }}
    </Canvas>
    <Key items={rows.map(([name, keys, shape, c]) => ({ name: `${name}${keys.length > 1 ? `, ${keys.length} trainings` : ''}`, shape, c, hollow: shape !== 'triangle' }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function FoundFigure() {
  const per = () => 2;
  return <Figure id="ps-found">
    <Canvas label={`${saved.found.map((f, i) => `${i ? 'A striped' : 'A plain'} new table: ${f.kept.length} masks kept, ${f.kept.filter(Boolean).length} of them good; ${f.missed.length ? `not found: ${f.missed.map(m => m[1]).join(', ')}` : 'nothing is missing'}, out of ${f.true} true masks`).join('. ')}.`} height={tilesHeight(2, per)} max={400}>
      {E => <Tiles E={E} per={per} items={saved.found.map((f, i) => ({ title: i ? 'striped' : 'plain', file: `found-${i}.png`, marks: [...f.kept.map((ok, j) => ({ mask: `found-${i}-${j}`, c: ok ? '#ffffff' : ink.bad })), ...f.missed.map(([j]) => ({ mask: `missed-${i}-${j}`, c: ink.source, dash: '3 4' }))] }))} />}
    </Canvas>
    <Key items={[{ name: 'kept, and good (IoU at least 0.75 with a true mask)', line: true, c: '#ffffff' }, { name: 'kept, but wrong', line: true, c: ink.bad }, { name: 'true mask that was not found', line: true, c: ink.source, dash: '3 4' }]} />
  </Figure>;
}

const STAGES = [['people draw, model helps', 4.3e6, '4.3 million'], ['people add what it missed', 5.9e6, '5.9 million more'], ['grid of clicks and filters', 1.1e9, '1.1 billion']];
export function StagesFigure() {
  return <Figure id="ps-stages">
    <Canvas label="Masks made in the three stages of SAM's data collection, on a scale where each step is ten times more. People draw with the model's help: 4.3 million. People add what the model missed: 5.9 million more. A grid of clicks with filters: 1.1 billion." height={150} max={350}>
      {E => { const lo = 6, x = v => ((Math.log10(v) - lo) / 3.2) * (E - 4);
        return <g>{STAGES.map(([name, n, text], i) => <g key={name}><T x={0} y={11 + i * 40} a="start" c={ink.text}>{name}</T>
          <R x={0} y={16 + i * 40} w={x(n)} h={14} r={0} c="none" sw={0} fill={i === 2 ? ink.output : ink.source} />
          {i === 2 ? <T x={x(n) - 6} y={27 + i * 40} a="end" c="#0a0a0a" b>{text}</T> : <T x={x(n) + 6} y={27 + i * 40} a="start" c={ink.neutral}>{text}</T>}</g>)}
          <L plain p={[[0, 122], [E, 122]]} c={ink.axis} />{[[1e6, '1 M', 'start'], [1e7, '10 M', 'middle'], [1e8, '100 M', 'middle'], [1e9, '1 B', 'middle']].map(([v, t, a]) => <g key={t}><L plain p={[[x(v), 122], [x(v), 127]]} c={ink.axis} /><T x={x(v)} y={139} a={a} c={ink.muted}>{t}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'a person outlines or corrects', shape: 'square', c: ink.source }, { name: 'no person in the loop', shape: 'square', c: ink.output }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function MemoryFigure() {
  const cup = readMemory([2, 0]), names = ['cup', 'table', 'edge'];
  return <Figure id="ps-memory">
    <Canvas label={`One place of the new frame looks into the memory. It holds three stored places: one on the cup with key 2, 0 and mask value 1, one on the table with key 0, 2 and value 0, one at the edge with key 1, 1 and value 0. The new place has the query 2, 0. Its shares are ${cup.shares.map(v => v.toFixed(3)).join(', ')}, and it reads ${cup.value.toFixed(2)}: very likely cup.`} height={190} max={330}>
      {E => <g><T x={0} y={10} a="start" c={ink.source}>stored: key, and marked or not</T>
        {KEYS.map((k, i) => { const x = i * E / 3 + 2, w = E / 3 - 8;
          return <g key={i}><R x={x} y={18} w={w} h={38} c={i ? ink.axis : ink.source} fill={ink.fill} sw={i ? 1.4 : 2.4} /><T x={x + w / 2} y={33} c={ink.text}>{names[i]}</T><T x={x + w / 2} y={49} c={ink.neutral}>{`(${k.join(', ')})  ${i ? 0 : 1}`}</T>
            <L p={[[E / 2 + (i - 1) * 24, 118], [x + w / 2, 60]]} c={i ? ink.axis : ink.output} sw={1 + 5 * cup.shares[i]} head={7} />
            <T x={x + w / 2 + (i === 0 ? -14 : i === 2 ? 16 : 24)} y={96} c={ink.text}>{cup.shares[i].toFixed(3)}</T></g>; })}
        <R x={E / 2 - 58} y={122} w={116} h={24} c={ink.output} fill={ink.fill} sw={2} /><T x={E / 2} y={138} c={ink.text}>new place (2, 0)</T>
        <L p={[[E / 2, 148], [E / 2, 164]]} c={ink.output} /><T x={E / 2} y={180} c={ink.text}>{`reads ${cup.value.toFixed(2)}: marked`}</T></g>}
    </Canvas>
  </Figure>;
}

export function ClipsFigure() {
  return <Figure id="ps-clips">
    {saved.kinds.map(({ kind, note, frames }) => <div key={kind} className="ps-strip"><p><strong>{kind}</strong>: {note}</p>
      <Canvas label={`Four frames of the clip “${kind}”: ${note}`} height={E => (E >= 380 ? (E - 18) / 6 + 14 : ((E - 6) / 2) * 2 / 3 * 2 + 34)} max={560}>
        {E => { const n = E >= 380 ? 4 : 2, w = (E - (n - 1) * 6) / n, h = w * 2 / 3; return <g>{frames.map((t, i) => { const x = (i % n) * (w + 6), y = Math.floor(i / n) * (h + 18);
          return <g key={t}><Img x={x} y={y} w={w} h={h} href={`${files}clip-${kind}.png`} size={[96 * 16, 64]} view={[96 * t, 0, 96, 64]} sharp /><T x={x + 2} y={y + h + 11} a="start" c={ink.muted}>{`frame ${t}`}</T></g>; })}</g>; }}
      </Canvas></div>)}
  </Figure>;
}
