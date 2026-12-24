import { Fragment } from 'react';
import { Box, C, Canvas, Cells, Figure, Img, Key, L, Mark, Owned, R, T, Tag, ink, kindStyle, num } from './DetShared.jsx';
import { COST, agree, assign, averagePrecision, bestTotal, boxLosses, cheapestFirst, coarse, fine, iou, move, pull } from '../../../data/object-detection-model.js';
import { trays } from '../../../data/object-detection-data.js';

/* Still drawings of the object detection lesson, in reading order. Numbers are computed here
 * from the boxes of the drawn trays or from the model file. */

const files = '/learn-code/object-detection/';
export const picture = name => `${files}tray-${name}.png`;
export const Tray = ({ name, x, y, w, view }) => <Img x={x} y={y} w={w} h={w} href={picture(name)} size={[128, 128]} view={view} />;
export const mapTo = (x, y, w, view = [0, 0, 128, 128]) => (px, py) => [x + (px - view[0]) * w / view[2], y + (py - view[1]) * w / view[3]];
export const kindKey = kinds => kinds.map(k => ({ name: kindStyle[k].name, line: true, c: kindStyle[k].c, dash: kindStyle[k].dash }));
const round = b => `[${b.map(v => Math.round(v)).join(', ')}]`;

/* ------------------------------------------------------------ opening */

export function TrayFigure() {
  const { boxes, kinds } = trays.main;
  return <Figure id="det-tray">
    <Canvas label={`Two trays seen from above. The first holds ${boxes.length} objects, each with a box: ${boxes.map((b, i) => `${kindStyle[kinds[i]].name} at ${b.map(v => Math.round(v)).join(', ')}`).join('; ')}. The second is empty and its list is empty.`} max={300} height={E => 0.62 * E + 138}>
      {E => { const w = 0.62 * E, small = E - w - 10, at = mapTo(0, 16, w), y0 = w + 32, x2 = w + 10;
        const tags = [[0, 0, 0, -4], [0, 3, -4, 6], [2, 1, 7, -3], [0, 3, 2, 8], [2, 1, 9, 0], [0, 1, -6, 0]].map(([a, c, dx, dy], i) => { const [x, y] = at(boxes[i][a], boxes[i][c]); return [x + dx, y + dy]; });
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>a tray</T><T x={x2} y={10} a="start" c={ink.text}>an empty tray</T>
          <Tray name="main" x={0} y={16} w={w} /><Tray name="empty" x={x2} y={16} w={small} />
          {boxes.map((b, i) => <Box key={i} b={b} at={at} c={kindStyle[kinds[i]].c} dash={kindStyle[kinds[i]].dash} />)}
          {tags.map(([x, y], i) => <Tag key={i} x={x} y={y}>{i + 1}</Tag>)}
          <T x={x2} y={small + 32} a="start" c={ink.neutral}>its list:</T><T x={x2} y={small + 46} a="start" c={ink.text}>no rows</T>
          <T x={0} y={y0 + 2} a="start" c={ink.neutral}>the list of the first tray:</T>
          {boxes.map((b, i) => <Fragment key={i}><T x={0} y={y0 + 18 + 15 * i} a="start" c={ink.text}>{i + 1}</T><T x={16} y={y0 + 18 + 15 * i} a="start" c={kindStyle[kinds[i]].c}>{kindStyle[kinds[i]].name}</T><T x={62} y={y0 + 18 + 15 * i} a="start" c={ink.neutral}>{round(b)}</T></Fragment>)}
        </g>; }}
    </Canvas>
    <Key items={kindKey([0, 1, 2])} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const CUP = trays.hand.boxes[0], SPOON = trays.hand.boxes[1];

export function OverlapFigure() {
  const guess = move(CUP, 8, 0), pair = agree(CUP, guess), slips = [['cup', CUP], ['spoon', SPOON]].map(([name, b]) => ({ name, b, s: agree(b, move(b, 4, 0)) }));
  return <Figure id="det-overlap">
    <Canvas label={`Squared paper with squares of 4 by 4 pixels. The cup's box covers 36 squares, and so does a guess 8 pixels to the right. They share ${pair.shared / 16} squares and cover ${pair.joined / 16} together: ${num(pair.iou)}. Below, the same slip of 4 pixels: the cup's boxes still agree to ${num(slips[0].s.iou)}, the upright spoon's only to ${num(slips[1].s.iou)}.`} max={300} height={318}>
      {E => { const q = 15, x0 = (E - 10 * q) / 2, y0 = 18, X = v => x0 + (v - 36) / 4 * q, Y = v => y0 + (v - 20) / 4 * q, k = 2, half = E / 2;
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>a guess 8 px too far to the right</T>
          {Array.from({ length: 11 }, (_, i) => <L key={`v${i}`} plain sw={0.6} c={ink.axis} p={[[x0 + i * q, y0], [x0 + i * q, y0 + 8 * q]]} />)}
          {Array.from({ length: 9 }, (_, i) => <L key={`h${i}`} plain sw={0.6} c={ink.axis} p={[[x0, y0 + i * q], [x0 + 10 * q, y0 + i * q]]} />)}
          <R x={X(48)} y={Y(24)} w={X(64) - X(48)} h={Y(48) - Y(24)} c="none" r={0} fill={ink.computed} o={0.35} />
          <R x={X(40)} y={Y(24)} w={X(64) - X(40)} h={Y(48) - Y(24)} c={kindStyle[0].c} r={0} sw={2.4} />
          <R x={X(48)} y={Y(24)} w={X(72) - X(48)} h={Y(48) - Y(24)} c={ink.computed} r={0} sw={2.4} dash="6 4" />
          <T x={X(56)} y={Y(36) + 3} c={ink.text} b>24</T><T x={X(44)} y={Y(36) + 3} c={kindStyle[0].c}>12</T><T x={X(68)} y={Y(36) + 3} c={ink.computed}>12</T>
          <T x={E / 2} y={154} c={ink.text}>{`24 / (12 + 24 + 12) = ${num(pair.iou)}`}</T>
          <T x={0} y={180} a="start" c={ink.text}>the same slip of 4 px</T>
          {slips.map(({ name, b, s }, i) => { const w = b[2] - b[0], h = b[3] - b[1], x = half * i + (half - (w + 4) * k) / 2, y = 190 + (50 - h) * k / 2;
            return <g key={name}>
              <R x={x + 4 * k} y={y} w={(w - 4) * k} h={h * k} c="none" r={0} fill={ink.computed} o={0.35} />
              <R x={x} y={y} w={w * k} h={h * k} c={kindStyle[2 * i].c} r={0} sw={2.2} /><R x={x + 4 * k} y={y} w={w * k} h={h * k} c={ink.computed} r={0} sw={2.2} dash="6 4" />
              <T x={half * i + half / 2} y={310} c={ink.text}>{`${name}: ${num(s.iou)}`}</T>
            </g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true box of the cup', line: true, c: kindStyle[0].c }, { name: 'true box of the spoon', line: true, c: kindStyle[2].c }, { name: 'guess', line: true, c: ink.computed, dash: '6 4' }, { name: 'shared area', shape: 'square', c: '#594a6b' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const DIST = [11, 13, 14, 11];

export function PlaceFigure() {
  const place = { x: 52, y: 36 }, b = [place.x - 11, place.y - 13, place.x + 14, place.y + 11];
  return <Figure id="det-place">
    <Canvas label="A tray with a cup and a spoon under a grid of 16 by 16 places. The place in row 4, column 6, counted from 0, has its centre at 52, 36. Its 64 features give three class scores, 0.90 for cup, 0.05 for plate and 0.02 for spoon, and four distances, 11, 13, 14 and 11, drawn as arrows from the centre to the sides of the box 41, 23, 66, 47." max={300} height={E => Math.min(E, 250) + 140}>
      {E => { const w = Math.min(E, 250), x0 = (E - w) / 2, at = mapTo(x0, 16, w), k = w / 128, [px, py] = at(place.x, place.y), [x1, y1] = at(b[0], b[1]), [x2, y2] = at(b[2], b[3]), y = w + 30, cw = 34;
        return <g>
          <T x={x0} y={10} a="start" c={ink.text}>16 × 16 places, 8 px apart</T>
          <Tray name="hand" x={x0} y={16} w={w} />
          {Array.from({ length: 15 }, (_, i) => <g key={i}><L plain sw={0.6} c="#b9b3a7" p={[[x0 + 8 * k * (i + 1), 16], [x0 + 8 * k * (i + 1), 16 + w]]} /><L plain sw={0.6} c="#b9b3a7" p={[[x0, 16 + 8 * k * (i + 1)], [x0 + w, 16 + 8 * k * (i + 1)]]} /></g>)}
          <Box b={b} at={at} c={ink.computed} dash="6 4" sw={2.2} />
          <R x={px - 4 * k} y={py - 4 * k} w={8 * k} h={8 * k} c={ink.traced} sw={2.4} r={0} />
          {[[x1, py], [px, y1], [x2, py], [px, y2]].map((q, i) => <L key={i} c={ink.computed} sw={2} p={[[px, py], q]} />)}
          <T x={x1 - 4} y={py + 3.5} a="end" c={ink.computed} b>l 11</T><T x={px} y={y1 - 4} c={ink.computed} b>t 13</T><T x={x2 + 4} y={py + 3.5} a="start" c={ink.computed} b>r 14</T><T x={px} y={y2 + 12} c={ink.computed} b>b 11</T>
          <T x={0} y={y} a="start" c={ink.input}>the 64 features of this place</T>
          <Cells x={0} y={y + 6} w={(E - 2) / 24} h={11} rows={[Array(24).fill('')]} c={ink.input} fill="#15323a" sw={0.8} />
          <T x={0} y={y + 37} a="start" c={ink.param}>7 outputs: 3 scores, 4 distances</T>
          <T x={cw / 2} y={y + 54} c={kindStyle[0].c}>cup</T><T x={1.5 * cw} y={y + 54} c={kindStyle[1].c}>plate</T><T x={2.5 * cw + 1} y={y + 54} c={kindStyle[2].c}>spoon</T>
          {['l', 't', 'r', 'b'].map((n, i) => <T key={n} x={3 * cw + 8 + 30 * (i + 0.5)} y={y + 54} c={ink.neutral}>{n}</T>)}
          <Cells x={0} y={y + 60} w={cw} h={18} rows={[['0.90', '0.05', '0.02']]} c={ink.param} />
          <Cells x={3 * cw + 8} y={y + 60} w={30} h={18} rows={[DIST.map(String)]} c={ink.computed} />
          <T x={0} y={y + 98} a="start" c={ink.computed}>box = [41, 23, 66, 47]</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function AssignFigure() {
  const { boxes, kinds } = trays.hidden;
  const panels = [
    ['one grid, centre cell', assign(boxes, { rule: 'centre' }), fine],
    ['one grid, near the centre', assign(boxes), fine],
    ['two grids: the fine one', assign(boxes, { twoGrids: true }), fine],
    ['two grids: the coarse one', assign(boxes, { twoGrids: true, places: coarse }), coarse]];
  const count = owner => owner.filter(v => v >= 0).length;
  return <Figure id="det-assign">
    <Canvas label={`One tray with a cup on a plate, a pair of spoons lying close together and a single spoon, under four rules. ${panels.map(([name, owner]) => `${name}: ${count(owner)} of ${owner.length} places learn an object, ${boxes.map((_, j) => `${kindStyle[kinds[j]].name} ${j + 1} gets ${owner.filter(v => v === j).length}`).join(', ')}`).join('. ')}.`} max={330} height={E => 4 * (Math.min(150, E - 88) + 24)}>
      {E => { const w = Math.min(150, E - 88), h = w + 24;
        return <g>{panels.map(([name, owner, places], n) => { const y0 = n * h + 16, at = mapTo(0, y0, w), k = w / 128;
          return <g key={name}>
            <T x={0} y={n * h + 10} a="start" c={ink.text}>{name}</T>
            <Tray name="hidden" x={0} y={y0} w={w} /><R x={0} y={y0} w={w} h={w} c="none" fill="#0a0a0a" o={0.5} r={0} />
            {places.map((p, i) => { const [x, y] = at(p.x - p.stride / 2, p.y - p.stride / 2), j = owner[i];
              return j < 0 ? <R key={i} x={x} y={y} w={p.stride * k} h={p.stride * k} r={0} sw={0.5} c="#8f897d" /> : <Owned key={i} x={x} y={y} s={p.stride * k} kind={kinds[j]} />; })}
            {boxes.map((b, j) => <Box key={j} b={b} at={at} c={kindStyle[kinds[j]].c} dash={kindStyle[kinds[j]].dash} sw={1.6} />)}
            {n === 0 && boxes.map((b, j) => { const [x, y] = at(b[j === 1 ? 2 : 0], b[j === 3 ? 3 : 1]); return <Tag key={j} x={Math.min(w - 8, x + (j === 2 ? -8 : 0))} y={y + (j === 3 ? 8 : 0)}>{j + 1}</Tag>; })}
            {boxes.map((_, j) => { const got = owner.filter(v => v === j).length, other = n > 1 && !got && panels[5 - n][1].includes(j);
              return <T key={j} x={w + 6} y={y0 + 10 + 15 * j} a="start" c={got ? kindStyle[kinds[j]].c : other ? ink.muted : ink.bad}>{`${j + 1} ${kindStyle[kinds[j]].name.padEnd(5)} ${got || (other ? '–' : 'none')}`}</T>; })}
            <T x={w + 6} y={y0 + 10 + 15 * 5 + 4} a="start" c={ink.neutral}>{`${count(owner)} of ${owner.length}`}</T>
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[...[0, 1, 2].map(k => ({ name: `place that learns a ${kindStyle[k].name}`, own: k })), { name: 'empty cell: learns “nothing here”', shape: 'square', c: '#8f897d', hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const CASES = [['overlapping', [52, 28, 76, 52]], ['apart', [72, 24, 96, 48]], ['inside', [46, 30, 58, 42]]];

export function PullFigure() {
  const most = Object.fromEntries(Object.entries(boxLosses).map(([n, f]) => [n, Math.max(...CASES.flatMap(([, p]) => pull(f, p, CUP).map(Math.abs)))]));
  return <Figure id="det-pull">
    <Canvas label={`Three losses in rows, three positions of a guessed box in columns. Arrows show which way gradient descent moves each side. ${Object.entries(boxLosses).map(([n, f]) => `${n}: ${CASES.map(([c, p]) => `${c} ${pull(f, p, CUP).map(v => num(1000 * v, 1)).join(', ')}`).join('; ')}`).join('. ')} (left, top, right, bottom side, times 1000).`} max={330} height={3 * 92 + 20}>
      {E => { const w = E / 3;
        return <g>
          {CASES.map(([c], j) => <T key={c} x={(j + 0.5) * w} y={10} c={ink.neutral}>{c}</T>)}
          {Object.entries(boxLosses).map(([name, f], i) => <g key={name}>
            <T x={0} y={32 + 92 * i} a="start" c={ink.text}>{name}</T>
            {CASES.map(([c, p], j) => { const left = Math.min(CUP[0], p[0]), right = Math.max(CUP[2], p[2]), k = 1.12, x0 = (j + 0.5) * w - (left + right) / 2 * k, y0 = 72 + 92 * i - 38 * k, X = v => x0 + v * k, Y = v => y0 + v * k;
              const g = pull(f, p, CUP).map(v => v / most[name] * 28), mx = X((p[0] + p[2]) / 2), my = Y((p[1] + p[3]) / 2);
              const arrows = [[[X(p[0]), my], [X(p[0]) + g[0], my]], [[mx, Y(p[1])], [mx, Y(p[1]) + g[1]]], [[X(p[2]), my], [X(p[2]) + g[2], my]], [[mx, Y(p[3])], [mx, Y(p[3]) + g[3]]]];
              return <g key={c}>
                <R x={X(CUP[0])} y={Y(CUP[1])} w={24 * k} h={24 * k} c={kindStyle[0].c} r={0} sw={2} />
                <R x={X(p[0])} y={Y(p[1])} w={(p[2] - p[0]) * k} h={(p[3] - p[1]) * k} c={ink.computed} r={0} sw={2} dash="5 3" />
                {arrows.map((q, s) => Math.abs(g[s]) > 0.5 && <L key={s} c={ink.pull} sw={2.4} p={q} head={Math.min(6, 3 + Math.abs(g[s]) / 4)} />)}
                {g.every(v => Math.abs(v) < 0.5) && <T x={(j + 0.5) * w} y={Y(38) + 34} c={ink.bad}>no pull</T>}
              </g>; })}
          </g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true box', line: true, c: kindStyle[0].c }, { name: 'guess', line: true, c: ink.computed, dash: '5 3' }, { name: 'which way a side moves, longer is stronger (each row has its own scale)', line: true, c: ink.pull }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function SpoonsFigure() {
  const { boxes } = trays.close, a = boxes[2], b = boxes[3], view = [78, 0, 46, 46];
  return <Figure id="det-spoons">
    <Canvas label={`Two spoons lie side by side, head to tail, and hardly touch. Their boxes are nearly the same: they agree to ${num(iou(a, b), 2)}.`} max={250} height={E => Math.min(E, 220) + 18}>
      {E => { const w = Math.min(E, 220), x = (E - w) / 2, at = mapTo(x, 0, w, view);
        return <g><Tray name="close" x={x} y={0} w={w} view={view} />
          <Box b={a} at={at} c={ink.traced} /><Box b={b} at={at} c={ink.computed} dash="6 4" />
          <T x={E / 2} y={w + 14} c={ink.text}>{`IoU of the two boxes: ${num(iou(a, b), 2)}`}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'box of one spoon', line: true, c: ink.traced }, { name: 'box of the other', line: true, c: ink.computed, dash: '6 4' }]} />
  </Figure>;
}

export const RAW = [['P', 2, 0.9, [20, 20, 52, 50]], ['Q', 2, 0.7, [22, 19, 53, 50]], ['R', 2, 0.85, [26, 16, 58, 46]], ['S', 2, 0.6, [27, 17, 58, 47]], ['T', 0, 0.8, [70, 60, 94, 84]]];

export function FramesFigure() {
  const frames = [['1. five boxes', 'PQRST', ''], ['2. P stays; Q, R, S go', 'P', 'QRS'], ['3. T is another class', 'PT', '']];
  const by = name => RAW.find(r => r[0] === name);
  const tagAt = { P: [20, 50, -5, 5], Q: [22, 19, -5, -5], R: [58, 16, 7, 3], S: [58, 47, 5, 5], T: [70, 60, -7, 6] };
  return <Figure id="det-frames">
    <Canvas label={`Suppression at an IoU limit of 0.5. Frame 1: four spoon boxes P, Q, R, S on top of each other and one cup box T. Frame 2: P has the best score, 0.90, and stays. Q, R and S overlap it by ${['Q', 'R', 'S'].map(n => num(iou(by('P')[3], by(n)[3]), 2)).join(', ')} and are deleted, although R belongs to a second spoon. Frame 3: T has no rival and stays. Two boxes are left.`} max={330} height={3 * 124}>
      {E => { const w = Math.min(150, E - 90), k = w / 88;
        return <g>{frames.map(([title, on, off], n) => { const y0 = n * 124 + 14, ky = 1.3, X = v => (v - 11) * k, Y = v => y0 + (v - 9) * ky;
          return <g key={title}>
            <T x={0} y={n * 124 + 10} a="start" c={ink.text}>{title}</T>
            <R x={0} y={y0} w={w} h={104} c={ink.axis} />
            {RAW.filter(r => (on + off).includes(r[0])).map(([name, kind, , b]) => { const gone = off.includes(name), c = gone ? ink.bad : kindStyle[kind].c;
              return <g key={name}><R x={X(b[0])} y={Y(b[1])} w={(b[2] - b[0]) * k} h={(b[3] - b[1]) * ky} c={c} r={0} sw={gone ? 1.2 : 2} dash={gone ? '2 3' : undefined} />
                <T x={X(tagAt[name][0]) + tagAt[name][2]} y={Y(tagAt[name][1]) + tagAt[name][3] + 3.5} c={c} b>{name}</T></g>; })}
            {n === 0 && RAW.map(([name, kind, s], i) => <T key={name} x={w + 8} y={y0 + 12 + 16 * i} a="start" c={kindStyle[kind].c}>{`${name}  ${s.toFixed(2)}`}</T>)}
            {n === 1 && <><T x={w + 8} y={y0 + 12} a="start" c={ink.neutral}>IoU with P</T>{['Q', 'R', 'S'].map((m, i) => <T key={m} x={w + 8} y={y0 + 28 + 16 * i} a="start" c={ink.bad}>{`${m}  ${iou(by('P')[3], by(m)[3]).toFixed(2)}`}</T>)}</>}
            {n === 2 && <><T x={w + 8} y={y0 + 12} a="start" c={kindStyle[2].c}>P  spoon</T><T x={w + 8} y={y0 + 28} a="start" c={kindStyle[0].c}>T  cup</T></>}
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const HITS = [1, 0, 1, 1, 0, 1];

export function CurveFigure() {
  const { points, envelope } = averagePrecision(HITS, 5);
  return <Figure id="det-curve">
    <Canvas label={`Six ranked boxes for five objects: right, wrong, right, right, wrong, right. Precision after each: ${points.map(p => num(p.precision, 2)).join(', ')}; recall: ${points.map(p => num(p.recall, 1)).join(', ')}. The envelope stands at 1 up to recall 0.2, at 0.75 up to 0.6, at 0.67 up to 0.8, and at 0 beyond, because the fifth object is never found.`} max={330} height={262}>
      {E => { const x0 = 32, w = E - x0 - 10, top = 122, h = 105, X = r => x0 + r * w, Y = p => top + h - p * h, cw = (E - 60) / 6;
        const area = [[0, 0], [0, 1], [0.2, 1], [0.2, 0.75], [0.6, 0.75], [0.6, envelope[5]], [0.8, envelope[5]], [0.8, 0]];
        return <g>
          {[['rank', (_, i) => i + 1], ['right?', v => (v ? 'yes' : 'no')], ['precision', (_, i) => points[i].precision.toFixed(2)], ['recall', (_, i) => points[i].recall.toFixed(1)]].map(([name, f], r) => <g key={name}>
            <T x={0} y={11 + 17 * r} a="start" c={ink.muted}>{name}</T>{HITS.map((v, i) => <T key={i} x={60 + (i + 0.5) * cw} y={11 + 17 * r} c={r === 1 ? (v ? ink.text : ink.bad) : ink.neutral}>{f(v, i)}</T>)}</g>)}
          <T x={0} y={top - 14} a="start" c={ink.neutral}>precision</T>
          <L plain close p={area.map(([r, p]) => [X(r), Y(p)])} c="none" fill={ink.computed} o={0.28} />
          <L plain p={[[X(0), Y(1)], [X(0), Y(0)], [X(1), Y(0)]]} c={ink.axis} />
          {[0, 0.5, 1].map(v => <T key={v} x={x0 - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map(v => <T key={v} x={X(v)} y={Y(0) + 14} c={ink.muted}>{v}</T>)}
          <L plain c={ink.computed} sw={2.4} dash="6 4" p={[[X(0), Y(1)], [X(0.2), Y(1)], [X(0.2), Y(0.75)], [X(0.6), Y(0.75)], [X(0.6), Y(envelope[5])], [X(0.8), Y(envelope[5])], [X(0.8), Y(0)]]} />
          <L plain c={ink.text} sw={1.6} p={points.map(p => [X(p.recall), Y(p.precision)])} />
          {points.map((p, i) => <Mark key={i} x={X(p.recall)} y={Y(p.precision)} size={3.6} c={HITS[i] ? ink.text : ink.bad} shape={HITS[i] ? 'circle' : 'cross'} />)}
          <T x={X(0.9)} y={Y(0.4)} c={ink.bad}>never</T><T x={X(0.9)} y={Y(0.4) + 12} c={ink.bad}>found</T>
          <T x={E} y={Y(0) + 28} a="end" c={ink.neutral}>recall</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'after a right box', shape: 'circle', c: ink.text }, { name: 'after a wrong box', shape: 'cross', c: ink.bad }, { name: 'envelope: best precision at this recall or beyond', line: true, c: ink.computed, dash: '6 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function StagesFigure() {
  const { boxes, kinds } = trays.main, regions = [0, 3, 5], loose = regions.map(i => boxes[i]).map((b, i) => [b[0] - 3 - i, b[1] - 2, b[2] + 1 + i, b[3] + 4]);
  return <Figure id="det-stages">
    <Canvas label="Two ways to detect. Two stages: a first network marks regions that may hold an object, about 2,000 in the first systems; the features inside every region are cut out at a fixed size; a second network names each region and corrects its box. One stage: every place of the feature grid gives classes and a box at once." max={330} height={352}>
      {E => { const w = 86, at = mapTo(0, 32, w), c = 40, right = w + 34;
        return <g>
          <T x={0} y={10} a="start" c={ink.text} b>two stages</T>
          <T x={0} y={26} a="start" c={ink.neutral}>1. where to look</T><T x={right} y={26} a="start" c={ink.neutral}>2. what it is</T>
          <Tray name="main" x={0} y={32} w={w} />{loose.map((b, i) => <Box key={i} b={b} at={at} c={ink.computed} dash="5 3" />)}
          {loose.map((b, i) => { const side = Math.max(b[2] - b[0], b[3] - b[1]), v = [(b[0] + b[2] - side) / 2, (b[1] + b[3] - side) / 2, side, side], y = 32 + i * (c + 6), [ex, ey] = at(b[2], (b[1] + b[3]) / 2);
            return <g key={i}><L c={ink.computed} sw={1.3} p={[[ex, ey], [right - 3, y + c / 2]]} />
              <Img x={right} y={y} w={c} h={c} href={picture('main')} size={[128, 128]} view={v} />
              <T x={right + c + 6} y={y + 16} a="start" c={kindStyle[kinds[regions[i]]].c}>{kindStyle[kinds[regions[i]]].name}</T><T x={right + c + 6} y={y + 30} a="start" c={ink.neutral}>+ box fix</T></g>; })}
          <T x={0} y={132} a="start" c={ink.computed}>regions</T>
          <T x={0} y={196} a="start" c={ink.text} b>one stage</T>
          <T x={0} y={212} a="start" c={ink.neutral}>every place answers at once</T>
          <Tray name="main" x={0} y={220} w={w} />
          {Array.from({ length: 15 }, (_, i) => <g key={i}><L plain sw={0.5} c="#b9b3a7" p={[[w / 16 * (i + 1), 220], [w / 16 * (i + 1), 220 + w]]} /><L plain sw={0.5} c="#b9b3a7" p={[[0, 220 + w / 16 * (i + 1)], [w, 220 + w / 16 * (i + 1)]]} /></g>)}
          <L c={ink.computed} sw={1.6} p={[[w + 4, 263], [right - 3, 263]]} />
          {[0, 1, 2].map(i => <Cells key={i} x={right + 4 * i} y={232 + 6 * i} w={14} h={18} rows={[Array(7).fill('')]} c={i === 2 ? ink.param : ink.axis} />)}
          <T x={right} y={280} a="start" c={ink.param}>3 classes</T><T x={right} y={294} a="start" c={ink.param}>4 distances</T><T x={right} y={308} a="start" c={ink.neutral}>at each place</T>
          <T x={0} y={340} a="start" c={ink.neutral}>then suppression, in both</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export const OBJECTS = [['cup', 0], ['spoon B', 2], ['spoon C', 2]];
const add = (cost, way) => way.map((s, i) => cost[i][s].toFixed(1)).join(' + ');

/** Objects joined to slots; `cost` is a 3 x 4 table and `ways` a list of [title, way, total]. */
export function Matching({ cost, ways, E, y = 0 }) {
  return <g>{ways.map(([title, way, total], n) => { const y0 = y + n * 156, X = E - 30, oy = i => y0 + 36 + 34 * i, sy = j => y0 + 28 + 28 * j;
    return <g key={title}>
      <T x={0} y={y0 + 10} a="start" c={ink.text}>{title}</T>
      {way.map((s, i) => { const from = [62, oy(i)], to = [X - 9, sy(s)], t = [0.3, 0.42, 0.2][i];
        return <g key={i}><L plain c={kindStyle[OBJECTS[i][1]].c} sw={2.4} p={[from, to]} />
          <T x={from[0] + t * (to[0] - from[0])} y={from[1] + t * (to[1] - from[1]) + (i === 2 ? 13 : -4)} c={ink.text} b>{cost[i][s].toFixed(1)}</T></g>; })}
      {OBJECTS.map(([name, k], i) => <T key={name} x={0} y={oy(i) + 3.5} a="start" c={kindStyle[k].c}>{name}</T>)}
      {[0, 1, 2, 3].map(j => <g key={j}><C x={X} y={sy(j)} r={9} c={way.includes(j) ? ink.param : ink.axis} /><T x={X} y={sy(j) + 3.6} c={way.includes(j) ? ink.param : ink.muted}>{j + 1}</T></g>)}
      <T x={0} y={y0 + 140} a="start" c={ink.neutral}>{`${add(cost, way)} = ${total.toFixed(1)}`}</T>
    </g>; })}</g>;
}

export function SlotsFigure() {
  const quick = cheapestFirst(COST), best = bestTotal(COST);
  return <Figure id="det-slots">
    <Canvas label={`Three objects matched to four slots in two ways. Cheapest pair first: cup to slot 1, spoon B to slot 2, spoon C to slot 3, total ${num(quick.total, 1)}. Lowest total: cup to slot 1, spoon B to slot 3, spoon C to slot 2, total ${num(best.total, 1)}. Slot 4 stays free both times.`} max={280} height={300}>
      {E => <Matching cost={COST} E={E} ways={[['cheapest pair first', quick.way, quick.total], ['lowest total', best.way, best.total]]} />}
    </Canvas>
    <Key items={[{ name: 'slot with an object', shape: 'circle', c: ink.param }, { name: 'free slot: learns “no object”', shape: 'circle', c: ink.axis, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function RtDetrFigure() {
  const rows = [['80 × 80', 6400, 46], ['40 × 40', 1600, 30], ['20 × 20', 400, 18]];
  return <Figure id="det-rtdetr">
    <Canvas label="RT-DETR on a 640 by 640 picture. The backbone gives grids of 80 by 80, 40 by 40 and 20 by 20 places, 8,400 together. Attention runs only among the 400 places of the coarsest. Convolution mixes the three grids. The 300 most promising of the 8,400 places become queries. A stack of 6 decoder layers refines them and can be left early." max={300} height={366}>
      {E => { const mid = E / 2, centres = [E * 0.2, E * 0.54, E * 0.84];
        return <g>
          <T x={0} y={10} a="start" c={ink.input}>backbone: three grids</T>
          {rows.map(([name, n, s], i) => <g key={name}>
            <R x={centres[i] - s / 2} y={64 - s} w={s} h={s} r={0} c={ink.input} fill="#15323a" />
            {Array.from({ length: [9, 5, 3][i] - 1 }, (_, j) => { const d = s / [9, 5, 3][i] * (j + 1); return <g key={j}><L plain sw={0.5} c={ink.input} p={[[centres[i] - s / 2 + d, 64 - s], [centres[i] - s / 2 + d, 64]]} /><L plain sw={0.5} c={ink.input} p={[[centres[i] - s / 2, 64 - s + d], [centres[i] + s / 2, 64 - s + d]]} /></g>; })}
            <T x={centres[i]} y={77} c={ink.neutral}>{name}</T><T x={centres[i]} y={90} c={ink.muted}>{n.toLocaleString('en-US')}</T></g>)}
          <L c={ink.line} p={[[centres[2], 94], [centres[2], 106]]} />
          <R x={E - 128} y={107} w={128} h={34} c={ink.param} /><T x={E - 64} y={121} c={ink.param}>attention</T><T x={E - 64} y={134} c={ink.neutral}>400 × 400 pairs</T>
          <L c={ink.line} p={[[centres[0], 94], [centres[0], 154]]} /><L c={ink.line} p={[[centres[1] - 24, 94], [centres[1] - 24, 154]]} /><L c={ink.line} p={[[centres[2], 142], [centres[2], 154]]} />
          <R x={0} y={155} w={E} h={24} c={ink.param} /><T x={mid} y={171} c={ink.param}>convolution mixes the grids</T>
          <L c={ink.line} p={[[mid, 180], [mid, 194]]} />
          <T x={mid} y={206} c={ink.neutral}>8,400 places, each scored</T>
          <L c={ink.line} p={[[mid, 211], [mid, 225]]} />
          <R x={mid - 78} y={226} w={156} h={24} c={ink.computed} /><T x={mid} y={242} c={ink.computed}>best 300 become queries</T>
          <L c={ink.line} p={[[mid, 251], [mid, 265]]} />
          <T x={0} y={278} a="start" c={ink.param}>decoder layers</T>
          {Array.from({ length: 6 }, (_, i) => <g key={i}><R x={i * (E / 6) + 2} y={284} w={E / 6 - 10} h={24} c={ink.param} /><T x={i * (E / 6) + (E / 6 - 6) / 2} y={300} c={ink.param}>{i + 1}</T>{i < 5 && <L plain c={ink.line} p={[[(i + 1) * (E / 6) - 8, 296], [(i + 1) * (E / 6) + 2, 296]]} />}</g>)}
          <L c={ink.computed} dash="5 3" p={[[4.5 * (E / 6), 309], [4.5 * (E / 6), 328]]} /><L c={ink.computed} p={[[5.5 * (E / 6), 309], [5.5 * (E / 6), 328]]} />
          <T x={E} y={341} a="end" c={ink.computed}>boxes, no suppression</T>
          <T x={E} y={356} a="end" c={ink.muted}>dashed: leave early, faster</T>
        </g>; }}
    </Canvas>
  </Figure>;
}
