import { Fragment } from 'react';
import { C, Canvas, Cells, Figure, Img, Key, L, R, T, ink, num } from './OcrShared.jsx';
import { GRID, SYMBOLS, across, allPaths, bestPath, collapse, forward, withTable, written, xyCut } from '../../../data/ocr-model.js';
import { hundred, notice, rows, skip, stops } from '../../../data/ocr-data.js';

/* Still drawings of the OCR lesson, in reading order. Numbers are computed from ocr-model.js or saved runs. */

const files = '/learn-code/ocr/';
const [PW, PH] = notice.size;
export const Page = ({ x, y, w, h, view = [0, 0, PW, PH] }) => <Img x={x} y={y} w={w} h={h ?? w * view[3] / view[2]} href={`${files}notice.png`} size={[PW, PH]} view={view} />;

/* ------------------------------------------------------------ opening */

export function NoticeFigure() {
  const parts = [[[312, 386, 350, 48], 'post it to Kale Marsh'], [[850, 386, 270, 48], 'come to 403.50.']];
  return <Figure id="ocr-notice">
    <Canvas label="The notice of the Millbrook Seed Library: a title, two columns of text, a small table with a total, and a footnote. Below it, two places from a reading of it: post it to Kale Marsh, and come to 403.50." max={330} height={E => E * PH / PW + 104}>
      {E => { const h = E * PH / PW;
        return <g>
          <Page x={0} y={0} w={E} />
          <T x={0} y={h + 18} a="start" c={ink.neutral}>two places in the reading:</T>
          {parts.map(([view, text], i) => <T key={text} x={0} y={h + 38 + 18 * i} a="start" c={ink.text} b>{text}</T>)}
          <T x={0} y={h + 80} a="start" c={ink.neutral}>31 lines, tidy text, no gaps,</T><T x={0} y={h + 94} a="start" c={ink.neutral}>no warning</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function ZoomFigure() {
  const parts = [[[312, 386, 350, 48], 'Kale Marsh'], [[850, 386, 270, 48], '403.50']];
  return <Figure id="ocr-zoom">
    <Canvas label="The same two places enlarged. The notice says post it to Kole Marsh, and come to 408.50." max={300} height={E => (E * 48 / 350) + (E * 48 / 350) + 50}>
      {E => { let y = 0;
        return parts.map(([view, text]) => { const h = E * 48 / 350, w = h * view[2] / 48, top = y; y += h + 25;
          return <Fragment key={text}><Page x={0} y={top} w={w} h={h} view={view} /><T x={0} y={top + h + 14} a="start" c={ink.bad}>{`read as ${text}`}</T></Fragment>; }); }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

export const Lines = ({ lines, k, x = 0, y = 0, c = ink.box, sw = 1.1 }) => lines.map((l, i) => <R key={i} x={x + l.box[0] * k} y={y + l.box[1] * k} w={(l.box[2] - l.box[0]) * k} h={(l.box[3] - l.box[1]) * k} c={c} sw={sw} r={0} />);

export function StepsFigure() {
  const at = [['1', 60, 130], ['2', 60, 350], ['3', 820, 350], ['4', 60, 575], ['5', 60, 800], ['6', 60, 1060]];
  return <Figure id="ocr-steps">
    <Canvas label="The notice with a box round each of its 31 lines. Numbers give the order of the six parts: title, left column, right column, heading, table, footnote. Below, the record of one line: its text, box, place in the order and confidence." max={330} height={E => E * PH / PW + 82}>
      {E => { const k = E / PW, h = PH * k;
        return <g>
          <Page x={0} y={0} w={E} /><Lines lines={notice.lines} k={k} c="#1b7f99" sw={1.3} />
          {at.map(([n, x, y]) => <g key={n}><R x={x * k - 6} y={y * k - 7} w={12} h={14} c="none" fill="#0a0a0a" r={3} /><T x={x * k} y={y * k + 3.6} c={ink.path} b>{n}</T></g>)}
          <T x={0} y={h + 18} a="start" c={ink.neutral}>what one line should carry:</T>
          <T x={0} y={h + 34} a="start" c={ink.text}>text: 14 October.</T><T x={0} y={h + 48} a="start" c={ink.box}>{`box: [${notice.lines[5].box.join(', ')}]`}</T>
          <T x={0} y={h + 62} a="start" c={ink.path}>order: 6th of 31 lines</T><T x={0} y={h + 76} a="start" c={ink.helper}>confidence: 96 of 100</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

function Strip({ x, y, top, bottom, w = 23 }) {
  return <g>{top.map((a, i) => { const b = bottom[i], ok = a === b;
    return <g key={i}><R x={x + i * w} y={y} w={w} h={17} r={0} c={a === '' ? ink.axis : ink.line} dash={a === '' ? '2 3' : undefined} /><R x={x + i * w} y={y + 22} w={w} h={17} r={0} c={ok ? ink.line : ink.bad} sw={ok ? 1.4 : 2.4} dash={ok ? undefined : '5 3'} />
      <T x={x + (i + 0.5) * w} y={y + 12.4} c={ink.text}>{a === ' ' ? '␣' : a}</T><T x={x + (i + 0.5) * w} y={y + 34.4} c={ok ? ink.text : ink.bad} b={!ok}>{b === ' ' ? '␣' : b}</T></g>; })}</g>;
}
export function EditFigure() {
  return <Figure id="ocr-edits">
    <Canvas label="Two alignments. 408.50 read as 403.50: one wrong character, the 8. The number 14 read as l4 kg net: one wrong character and seven extra ones, for a true text of two characters." max={260} height={158}>
      {() => <g>
        <T x={0} y={10} a="start" c={ink.neutral}>true, and read below it: 1 wrong</T>
        <Strip x={0} y={18} top={[...'408.50']} bottom={[...'403.50']} />
        <T x={0} y={90} a="start" c={ink.neutral}>1 wrong, 7 extra</T>
        <Strip x={0} y={98} top={['1', '4', '', '', '', '', '', '', '']} bottom={[...'l4 kg net']} />
        <T x={0} y={152} a="start" c={ink.muted}>␣ is a space</T>
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function StopFigure() {
  const names = { SourceSans: 'Source Sans', NotoSerif: 'Noto Serif' }, heads = ['page', '3 × 3', '5 × 5', '7 × 7'], q = 6;
  return <Figure id="ocr-stops">
    <Canvas label="One full stop at real pixels in two fonts, on the page and after median filters of 3, 5 and 7 pixels. In Source Sans the stop has shrunk after 5 and is gone after 7. In Noto Serif a faint grey rest is left after 7." max={260} height={176}>
      {E => { const gap = (E - 36 * q) / 3 > 14 ? 14 : (E - 36 * q) / 3;
        return Object.entries(names).map(([key, name], r) => <g key={key}>
          <T x={0} y={88 * r + 10} a="start" c={ink.text}>{name}</T>
          {stops[key].map((dot, i) => { const x0 = i * (9 * q + gap), y0 = 88 * r + 28;
            return <g key={i}><T x={x0 + 4.5 * q} y={y0 - 4} c={i ? ink.helper : ink.neutral}>{heads[i]}</T><R x={x0} y={y0} w={9 * q} h={9 * q} r={0} c={ink.line} fill="rgb(255,255,255)" />
              {dot.slice(2, 11).flatMap((line, y) => line.slice(2, 11).map((v, x) => (v < 250 ? <R key={`${x}:${y}`} x={x0 + x * q} y={y0 + y * q} w={q + 0.05} h={q + 0.05} r={0} sw={0} c="none" fill={`rgb(${v},${v},${v})`} /> : null)))}</g>; })}
        </g>); }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function RowsFigure() {
  return <Figure id="ocr-rows">
    <Canvas label="The two text columns of the notice, straight and turned by 3 degrees, each with its ink counted row by row. Straight: five separate peaks with empty rows between them. Turned: the peaks melt together and no row between the lines is empty." max={330} height={E => { const w = 0.66 * E; return (rows[0].size[1] / rows[0].size[0] + rows[3].size[1] / rows[3].size[0]) * w + 52; }}>
      {E => { const w = 0.66 * E, x0 = w + 8, wide = E - x0, most = Math.max(...rows[0].ink); let y = 16;
        return [0, 3].map(d => { const { size, ink: sum } = rows[d], h = w * size[1] / size[0], top = y, dy = h / sum.length; y += h + 24;
          return <g key={d}><T x={0} y={top - 5} a="start" c={ink.neutral}>{d ? 'turned 3°' : 'straight'}</T><T x={x0} y={top - 5} a="start" c={ink.helper}>ink per row</T>
            <Img x={0} y={top} w={w} h={h} href={`${files}rows-${d}.png`} size={size} />
            <L plain close c={ink.helper} fill="#5b4a23" sw={1.2} p={[[x0, top], ...sum.map((v, i) => [x0 + v / most * wide, top + (i + 0.5) * dy]), [x0, top + h]]} /></g>; }); }}
    </Canvas>
  </Figure>;
}

export function RegionFigure() {
  const word = [...'seed library'], arc = (i, lift = 0) => { const t = (i - 5.5) / 5.5; return [118 + 100 * t + lift * 0.42 * t, 66 - 30 * (1 - t * t) - lift * (1 - 0.12 * t * t)]; };
  const outline = [...[0, 2, 4, 6, 8, 10, 11].map(i => arc(i, 11)), ...[11, 10, 8, 6, 4, 2, 0].map(i => arc(i, -6))];
  outline[0][0] -= 7; outline[13][0] -= 7; outline[6][0] += 7; outline[7][0] += 7;
  const strips = [[4, 128], [4, 150]];
  return <Figure id="ocr-regions">
    <Canvas label="Above: the words seed library on an arc. A straight box round them holds mostly paper; a polygon follows the letters. Below: two lines that touch. Their shrunken cores stay apart, so each can be grown back to its own line." max={300} height={196}>
      {E => { const dx = (E - 236) / 2;
        return <g>
          <T x={dx} y={10} a="start" c={ink.neutral}>a box and a polygon</T>
          <R x={dx + 8} y={20} w={220} h={56} c={ink.helper} dash="5 4" r={0} />
          <L plain close c={ink.box} sw={2} p={outline.map(([x, y]) => [x + dx, y])} />
          {word.map((c, i) => { const [x, y] = arc(i); return <T key={i} x={x + dx} y={y} c={ink.text} b>{c}</T>; })}
          <T x={dx} y={104} a="start" c={ink.neutral}>touching lines, and their cores</T>
          {strips.map(([x, y], i) => <g key={i}><R x={x + dx} y={y - 14} w={228} h={22} c={ink.box} r={0} /><R x={x + dx + 10} y={y - 7} w={208} h={8} c={ink.path} fill={ink.path} o={0.9} r={0} /></g>)}
          <T x={dx} y={174} a="start" c={ink.path}>white: what the network marks</T><T x={dx} y={190} a="start" c={ink.box}>blue: grown back to the line</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const shade = p => `rgb(${Math.round(20 + 70 * p)},${Math.round(19 + 62 * p)},${Math.round(17 + 95 * p)})`;
/** The probability grid: one column per step j, one row per symbol. `trace` is a path to outline. */
export function ProbabilityGrid({ x, y, w = 38, h = 18, grid, trace, digits = 1, mark }) {
  return <g>
    {SYMBOLS.map((c, r) => <T key={c} x={x - 10} y={y + (r + 0.5) * h + 3.6} c={r ? ink.text : ink.muted} b>{c}</T>)}
    {grid.map((row, j) => <g key={j}><T x={x + (j + 0.5) * w} y={y - 5} c={j === mark ? ink.helper : ink.neutral}>{j}</T>
      {row.map((p, r) => <g key={r}><R x={x + j * w} y={y + r * h} w={w} h={h} r={0} c={ink.axis} sw={1} fill={shade(p)} /><T x={x + (j + 0.5) * w} y={y + (r + 0.5) * h + 3.6} c={ink.text}>{p.toFixed(digits)}</T></g>)}</g>)}
    {trace && trace.map((c, j) => <R key={j} x={x + j * w + 1.4} y={y + c * h + 1.4} w={w - 2.8} h={h - 2.8} r={0} c={ink.path} sw={2.2} />)}
  </g>;
}

export function GridFigure() {
  const [x1, y1, x2, y2] = hundred;
  return <Figure id="ocr-grid">
    <Canvas label="The number 100 cut from the notice, divided into five columns numbered 0 to 4. Under each column three probabilities, for blank, 0 and 1. The largest in each column are 1, 0, blank, 0, blank." max={250} height={200}>
      {E => { const w = 40, x = (E - 5 * w - 20) / 2 + 20, h = 5 * w * (y2 - y1) / (x2 - x1);
        return <g>
          <Page x={x} y={2} w={5 * w} h={h} view={[x1, y1, x2 - x1, y2 - y1]} />
          {[1, 2, 3, 4].map(j => <L key={j} plain c="#1b7f99" sw={1.4} p={[[x + j * w, 2], [x + j * w, h + 2]]} />)}
          <ProbabilityGrid x={x} y={h + 22} w={w} grid={GRID} trace={bestPath(GRID)} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'largest in its column', line: true, c: ink.path }]} />
  </Figure>;
}

export function TwoFigure() {
  const grid = [[0.6, 0, 0.4], [0.6, 0, 0.4]], list = allPaths(grid).filter(([, p]) => p > 0);
  return <Figure id="ocr-two">
    <Canvas label="All four paths through two columns. Blank blank has 0.36 and reads as nothing. Blank 1, 1 blank and 1 1 have 0.24, 0.24 and 0.16; all three read 1, together 0.64." max={250} height={118}>
      {() => list.map(([path, p], i) => <g key={i}>
        <Cells x={0} y={6 + 27 * i} w={24} h={19} rows={[path.map(c => SYMBOLS[c])]} c={i ? ink.box : ink.muted} />
        <T x={62} y={19 + 27 * i} a="start" c={ink.computed}>{p.toFixed(2)}</T><T x={100} y={19 + 27 * i} a="start" c={i ? ink.box : ink.muted}>{i ? 'reads 1' : 'reads nothing'}</T>
        {i === 2 && <T x={168} y={19 + 27 * i} a="start" c={ink.computed} b>sum 0.64</T>}
      </g>)}
    </Canvas>
  </Figure>;
}

export function PathsFigure() {
  const list = allPaths(GRID).filter(([path]) => collapse(path) === '100').sort((a, b) => b[1] - a[1]);
  return <Figure id="ocr-paths">
    <Canvas label={`The seven paths of five columns that read 100: ${list.map(([path, p]) => `${written(path)} ${p.toFixed(5)}`).join('; ')}. In each, a blank stands between the two zeros. Together 0.21264.`} max={260} height={208}>
      {() => <g>{list.map(([path, p], i) => { const first = path.indexOf(1), gap = path.findIndex((c, j) => j > first && c === 0);
        return <g key={i}>
          {path.map((c, j) => { const amber = c === 0 && j >= gap && path.slice(j).includes(1);
            return <g key={j}><R x={24 * j} y={2 + 26 * i} w={24} h={19} r={0} c={amber ? ink.helper : ink.line} sw={amber ? 2.4 : 1.3} fill={ink.fill} /><T x={24 * j + 12} y={15.4 + 26 * i} c={amber ? ink.helper : c ? ink.text : ink.muted} b={amber}>{SYMBOLS[c]}</T></g>; })}
          <T x={134} y={15.4 + 26 * i} a="start" c={ink.computed}>{p.toFixed(5)}</T>{i === 0 && <T x={184} y={15.4} a="start" c={ink.path}>best path</T>}
        </g>; })}
        <T x={134} y={200} a="start" c={ink.computed} b>0.21264 together</T></g>}
    </Canvas>
    <Key items={[{ name: 'the blank that keeps the two zeros apart', shape: 'square', hollow: true, c: ink.helper }]} />
  </Figure>;
}

export function ForwardFigure() {
  const { z, alpha } = forward(GRID, '100'), w = 42, h = 21, X = 20, Y = 18, cell = (j, s) => [X + j * w, Y + s * h];
  const hits = [[2, 3], [3, 5]], from = [[1, 3], [1, 2], [1, 1], [2, 5], [2, 4]], arrows = [[1, 3, 2, 3], [1, 2, 2, 3], [1, 1, 2, 3], [2, 5, 3, 5], [2, 4, 3, 5]];
  const has = (list, j, s) => list.some(([a, b]) => a === j && b === s), short = v => (v === 0 ? '0' : v < 0.0095 ? v.toFixed(4).slice(1) : v.toFixed(3).slice(1));
  return <Figure id="ocr-forward">
    <Canvas label={`The forward table for 100. Rows are the seven places of blank 1 blank 0 blank 0 blank, columns are j = 0 to 4. The cell for the first 0 in column 2, 0.324, is fed by three cells of column 1: 0.56, 0.16 and 0.09. The cell for the second 0 in column 3, 0.196, is fed by two, 0 and 0.28. The last two cells of column 4, 0.09504 and 0.1176, add up to 0.21264.`} max={250} height={Y + 7 * h + 6}>
      {() => <g>
        {[0, 1, 2, 3, 4].map(j => <T key={j} x={X + (j + 0.5) * w} y={12} c={ink.neutral}>{j}</T>)}
        {z.map((c, s) => <T key={s} x={8} y={Y + (s + 0.5) * h + 3.6} c={c ? ink.text : ink.muted} b>{SYMBOLS[c]}</T>)}
        {alpha.flatMap((row, j) => row.map((v, s) => { const [x, y] = cell(j, s), hit = has(hits, j, s), src = has(from, j, s), end = j === 4 && s > 4;
          return <g key={`${j}:${s}`}><R x={x + 3} y={y + 2} w={w - 9} h={h - 4} r={2} c={hit ? ink.path : src ? ink.helper : end ? ink.computed : ink.axis} sw={hit || src || end ? 2.2 : 1} fill={ink.fill} /><T x={x + w / 2 - 1.5} y={y + h / 2 + 3.6} c={v ? ink.text : ink.muted}>{short(v)}</T></g>; }))}
        {arrows.map(([j, s, a, b]) => <L key={`${j}${s}${a}${b}`} c={ink.helper} sw={1.6} head={4} p={[[X + (j + 1) * w - 6, Y + (s + 0.5) * h], [X + a * w + 2.5, Y + (b + 0.5) * h]]} />)}
      </g>}
    </Canvas>
    <Key items={[{ name: 'the cell being filled', line: true, c: ink.path }, { name: 'cells it may come from', line: true, c: ink.helper }, { name: 'the two endings', line: true, c: ink.computed }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function FocusFigure() {
  const panels = [['as it should be', 'beans', [0, 1, 2, 3, 4]], ['a loop', 'beanana', [0, 1, 2, 3, 2, 3, 2]], ['a skip', 'bes', [0, 1, 4]]];
  let y = 0;
  return <Figure id="ocr-focus">
    <Canvas label="Drawn by hand. The word beans, and where an attention reader looks for each character it writes. As it should be: the focus moves across the word once. A loop: after n it jumps back to a and writes an again and again. A skip: after e it jumps to s, and a and n are missing." max={260} height={16 + (5 + 7 + 3) * 15 + 3 * 38}>
      {E => { const w = Math.min(30, (E - 30) / 5), x0 = 26; y = 0;
        return panels.map(([name, text, at]) => { const top = y; y += 38 + 15 * text.length;
          return <g key={name}><T x={0} y={top + 11} a="start" c={text === 'beans' ? ink.box : ink.bad}>{name}</T>
            {[...'beans'].map((c, i) => <T key={i} x={x0 + (i + 0.5) * w} y={top + 25} c={ink.neutral}>{c}</T>)}
            {[...text].map((c, r) => <g key={r}><T x={10} y={top + 40.6 + 15 * r} c={ink.text} b>{c}</T>
              {[0, 1, 2, 3, 4].map(i => { const d = Math.abs(i - at[r]); return <R key={i} x={x0 + i * w} y={top + 30 + 15 * r} w={w - 1} h={14} r={0} sw={0.8} c={ink.axis} fill={d === 0 ? '#e9e4d8' : d === 1 ? '#4a463e' : ink.fill} />; })}</g>)}</g>; }); }}
    </Canvas>
    <Key items={[{ name: 'where the reader looks', shape: 'square', c: '#e9e4d8' }]} />
    <p className="ocr-caption-note">Drawn by hand to show the two failures; not the output of a run.</p>
  </Figure>;
}

/** The place with the highest weight for each character that a trained reader wrote. */
export function SkipFigure() {
  const n = skip.at.length, words = [...skip.read.matchAll(/\S+/g)].map(m => [m[0], m.index]), side = { Photographs: 'after', Compare: 'after', chunk: 'left', Ravworth: 'left' };
  return <Figure id="ocr-skip">
    <Canvas label="A line of eight words, and below it one dot for each of the 33 characters that the attention reader wrote, at the place it weighed most. For Photographs and Compare the dots move evenly across the first third of the line. For the next word, chunk, they jump to and fro over the middle and end of the line. Then Ravworth is read evenly at the end. Amber, Load, VK0DNC and Juniel are missing." max={360} height={E => E * 32 / skip.w + 14 + n * 5.4}>
      {E => { const h = E * 32 / skip.w, y0 = h + 10;
        return <g><Img x={0} y={0} w={E} h={h} href={`${files}skip.png`} size={[skip.w, 32]} />
          {words.map(([word, i]) => { const y = y0 + (i + word.length / 2) * 5.4 + 3; const at = skip.at[i + word.length - 1] / skip.w * E;
            return side[word] === 'after' ? <T key={word} x={at + 12} y={y} a="start" c={ink.text}>{word}</T> : <T key={word} x={0} y={y} a="start" c={word === 'chunk' ? ink.bad : ink.text}>{word}</T>; })}
          {skip.at.map((x, i) => (skip.read[i] === ' ' ? null : <C key={i} x={x / skip.w * E} y={y0 + i * 5.4} r={2.1} c={i >= 20 && i < 25 ? ink.bad : ink.box} fill={i >= 20 && i < 25 ? ink.bad : ink.box} sw={0} />))}</g>; }}
    </Canvas>
    <p className="ocr-caption-note">On the page: “{skip.true}”. Read: “{skip.read}”. Time runs downwards, one dot for each character written.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

const middle = l => [(l.box[0] + Math.min(l.box[2], l.box[0] + 260)) / 2, (l.box[1] + l.box[3]) / 2];
/** A small map of a page: line boxes and the path that a reading order takes through them. */
export function OrderMap({ x, y, w, lines, order, size = notice.size, c = ink.path }) {
  const k = w / size[0], points = order.map(l => { const [a, b] = middle(l); return [x + a * k, y + b * k]; });
  return <g><R x={x} y={y} w={w} h={size[1] * k} c={ink.axis} fill={ink.fill} r={0} />
    {lines.map((l, i) => <R key={i} x={x + l.box[0] * k} y={y + l.box[1] * k} w={(l.box[2] - l.box[0]) * k} h={(l.box[3] - l.box[1]) * k} c="none" fill="#2f6472" r={0} />)}
    <L p={points} c={c} sw={1.4} head={6} /></g>;
}
export function OrderFigure() {
  const { lines } = notice, maps = [['right order', lines, ink.path], ['straight across', across(lines), ink.bad], ['cut at the gaps', xyCut(lines, 30, 30), ink.bad], ['table kept whole', withTable(lines, 30, 30), ink.path]];
  return <Figure id="ocr-order">
    <Canvas label="Four paths through the lines of the notice. Right order: title, left column, right column, heading, the table row by row, footnote. Straight across: every line of the left column is followed by the line beside it. Cut at the gaps: the columns are right, but the table is read column by column, with the footnote in the middle. Table kept whole: the right order again." max={360} height={E => 2 * ((E - 12) / 2 * PH / PW + 28)}>
      {E => { const w = (E - 12) / 2, h = w * PH / PW;
        return maps.map(([name, order, c], i) => { const x = (i % 2) * (w + 12), y = (i >> 1) * (h + 28);
          return <g key={name}><T x={x} y={y + 11} a="start" c={ink.neutral}>{name}</T><OrderMap x={x} y={y + 17} w={w} lines={lines} order={order} c={c} /></g>; }); }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function DirectionFigure() {
  const stored = [...'السعر 408.50'], shown = [6, 7, 8, 9, 10, 11, 5, 4, 3, 2, 1, 0], w = 19.6;
  const row = (list, y) => list.map((n, i) => <g key={i}><R x={i * w} y={y} w={w} h={20} r={0} c={n > 5 ? ink.helper : ink.box} /><T x={(i + 0.5) * w} y={y + 14} c={ink.text}>{stored[n] === ' ' ? '␣' : stored[n]}</T><T x={(i + 0.5) * w} y={y + 32} c={ink.muted}>{n + 1}</T></g>);
  return <Figure id="ocr-direction">
    <Canvas label="The Arabic word for the price followed by 408.50. Stored: the five letters in reading order, a space, then the digits 4 0 8 point 5 0, numbered 1 to 12. On the page, from left to right: the digits 7 to 12, the space, then the letters 5 to 1, so the word runs from right to left while the number still runs from left to right." max={250} height={118}>
      {() => <g><T x={0} y={10} a="start" c={ink.neutral}>stored, in reading order</T>{row(stored.map((_, i) => i), 16)}
        <T x={0} y={70} a="start" c={ink.neutral}>on the page, left to right</T>{row(shown, 76)}</g>}
    </Canvas>
    <Key items={[{ name: 'letters', shape: 'square', hollow: true, c: ink.box }, { name: 'number', shape: 'square', hollow: true, c: ink.helper }]} />
    <p className="ocr-caption-note">Each letter stands alone here; on a real page the letters of the word are joined.</p>
  </Figure>;
}

export { num };
