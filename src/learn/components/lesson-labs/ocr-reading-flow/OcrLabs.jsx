import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Img, Pick, R, T, ink, num } from './OcrShared.jsx';
import { OrderMap, ProbabilityGrid } from './OcrFigures.jsx';
import { GRID, allPaths, bestPath, collapse, edits, texts, withTable, written, xyCut } from '../../../data/ocr-model.js';
import { cleaning, listLines, listTotals, notice } from '../../../data/ocr-data.js';

/* Labs of the OCR lesson. Paths and page order are computed here; the other two look up saved runs. */

const pct = (v, d = 1) => `${num(100 * v, d)}%`;

/* ------------------------------------------------------------ section 3: clean the page */

const PAGES = [['clean', 'clean'], ['noise', 'grainy'], ['shadow', 'in shadow'], ['turned5', 'turned 5°']];
const STEPS = [['none', 'nothing'], ['median3', 'median filter 3 × 3'], ['median7', 'median filter 7 × 7'], ['otsu', 'one limit, chosen by Otsu'], ['local', 'a limit for each place'], ['straight', 'straighten']];

export function CleanLab() {
  const [page, setPage] = useState('clean'), [step, setStep] = useState('median7'), [font, setFont] = useState('SourceSans');
  const row = cleaning.rows[font][page][step], [w, h] = cleaning.size, before = cleaning.rows[font][page].none;
  const top = (PAGES.findIndex(([k]) => k === page) * STEPS.length + STEPS.findIndex(([k]) => k === step)) * h;
  return <FlowLab id="ocr-clean" label="When does cleaning remove the text?">
    <Canvas label={`A piece of the ${PAGES.find(([k]) => k === page)[1]} page after this step: ${STEPS.find(([k]) => k === step)[1]}. Tesseract's error rate on the three pages in this font is ${pct(row.cer, 2)}.`} max={330} height={E => E * h / w + 4}>
      {E => <Img x={0} y={2} w={E} h={E * h / w} href={`/learn-code/ocr/cleaning-${font}.png`} size={[w, h * PAGES.length * STEPS.length]} view={[0, top, w, h]} />}
    </Canvas>
    <FlowControls>
      <Pick label="Page" value={page} onChange={setPage} options={PAGES} />
      <Pick label="Step" value={step} onChange={setStep} options={STEPS} />
      <FlowChoice label="Font" value={font} onChange={setFont} options={[['SourceSans', 'Source Sans'], ['NotoSerif', 'Noto Serif']]} />
    </FlowControls>
    <FlowReadout>Tesseract’s text needs <strong>{row.edits}</strong> changes in {num(row.n)} characters (CER {pct(row.cer, 2)}).{step !== 'none' && <> Without this step it needs {before.edits}.</>} Full stops wrong or missing: <strong>{row.lost}</strong> of {row.stops}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: paths and blanks */

const SURE = [[0.02, 0.01, 0.97], [0.02, 0.97, 0.01], [0.97, 0.02, 0.01], [0.02, 0.97, 0.01], [0.97, 0.02, 0.01]];
const GRIDS = { unsure: ['blurred: five columns', GRID], sure: ['sharp: five columns', SURE], short: ['blurred: first three columns', GRID.slice(0, 3)] };

export function PathsLab() {
  const [which, setWhich] = useState('unsure'), [target, setTarget] = useState('100'), [blank, setBlank] = useState(0.5);
  const base = GRIDS[which][1];
  const choose = key => { setWhich(key); setBlank(GRIDS[key][1][2][0]); };
  const grid = useMemo(() => base.map((row, j) => { if (j !== 2) return row; const rest = row[1] + row[2]; return [blank, (1 - blank) * row[1] / rest, (1 - blank) * row[2] / rest]; }), [base, blank]);
  const list = useMemo(() => texts(grid), [grid]), path = bestPath(grid), p = allPaths(grid).find(([q]) => q.every((c, j) => c === path[j]))[1];
  const mine = list.find(t => t.text === target) ?? { p: 0, paths: 0 }, shown = list.slice(0, 4), name = t => (t === '' ? 'nothing' : t);
  const tied = list[1] && list[0].p - list[1].p < 1e-9;
  return <FlowLab id="ocr-paths-lab" label="Why can the best path and the best text differ?">
    <Canvas label={`Probability grid with ${grid.length} columns. The best path is ${written(path)} with ${num(p, 4)} and reads ${name(collapse(path))}. The most probable texts are ${shown.map(t => `${name(t.text)} ${num(t.p, 4)}`).join(', ')}.`} max={300} height={172}>
      {E => { const w = 38, bar = E - 124;
        return <g>
          <ProbabilityGrid x={22} y={16} w={w} grid={grid} trace={path} digits={2} mark={2} />
          <T x={0} y={92} a="start" c={ink.neutral}>most probable texts</T>
          {shown.map((t, i) => { const y = 100 + 18 * i, hit = t.text === target;
            return <g key={t.text}><T x={0} y={y + 10.6} a="start" c={hit ? ink.helper : ink.text} b={hit}>{name(t.text)}</T><R x={50} y={y + 1} w={Math.max(1, bar * t.p)} h={13} r={0} c={hit ? ink.helper : ink.computed} fill={hit ? '#5b4a23' : '#3b3048'} /><T x={56 + bar * t.p} y={y + 10.6} a="start" c={ink.computed}>{t.p.toFixed(4)}</T></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Grid" value={which} onChange={choose} options={Object.entries(GRIDS).map(([k, [text]]) => [k, text])} />
      <FlowSlider name="Blank in column 2" value={blank} min={0.01} max={0.99} step={0.01} onChange={setBlank} format={v => v.toFixed(2)} />
      <FlowChoice label="Follow the text" value={target} onChange={setTarget} options={[['100', '100'], ['10', '10'], ['101', '101']]} />
    </FlowControls>
    <FlowReadout>The best path, {written(path)}, has {num(p, 4)} and reads <strong>{name(collapse(path))}</strong>. {tied ? <>Two texts share first place.</> : <>The most probable text is <strong>{name(list[0].text)}</strong>.</>} {mine.paths ? <>{mine.paths} {mine.paths === 1 ? 'path reads' : 'paths read'} {target}, together {num(mine.p, 4)}.</> : <>No path of {grid.length} columns reads {target}: its probability is 0.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: a word list */

export function ListLab() {
  const weights = listTotals.weights, [step, setStep] = useState(0), [line, setLine] = useState(0), lam = weights[step], row = listLines[line];
  const ranked = row.nb.map(([text, score, unlisted]) => ({ text, score, unlisted, total: score - lam * unlisted })).sort((a, b) => b.total - a.total).slice(0, 4), total = listTotals.rows[step];
  const right = ranked[0].text === row.true;
  return <FlowLab id="ocr-list" label="What does the word list repair, and what does it hide?">
    <Canvas label={`On the page: ${row.true}. The four best readings with a penalty of ${lam} per unlisted word: ${ranked.map(r => `${r.text}, total ${num(r.total, 2)}`).join('; ')}.`} max={330} height={50 + 4 * 34}>
      {E => <g>
        <Img x={0} y={0} w={Math.min(E, row.w * 0.62)} h={Math.min(E, row.w * 0.62) * 32 / row.w} href={`/learn-code/ocr/${row.picture}`} size={[row.w, 32]} />
        {ranked.map((r, i) => { const y = 50 + 34 * i; return <g key={r.text}><T x={0} y={y + 10} a="start" c={i ? ink.neutral : right ? ink.box : ink.bad} b={!i}>{r.text}</T>
          <T x={0} y={y + 23} a="start" c={ink.muted}>{`${num(r.score, 2)} − ${lam} × ${r.unlisted} = `}</T><T x={`${num(r.score, 2)} − ${lam} × ${r.unlisted} = `.length * 6.05} y={y + 23} a="start" c={ink.computed}>{num(r.total, 2)}</T></g>; })}
      </g>}
    </Canvas>
    <FlowControls>
      <Pick label="Line" value={String(line)} onChange={v => setLine(Number(v))} options={listLines.map((l, i) => [String(i), l.label])} />
      <FlowSlider name="Penalty for each unlisted word" value={step} min={0} max={weights.length - 1} step={1} onChange={setStep} format={i => num(weights[i])} />
    </FlowControls>
    <FlowReadout>On the page: “{row.true}”. Read: “<strong>{ranked[0].text}</strong>”, {right ? 'which is right' : 'which is wrong'}. In the whole blurred test, over all three readers, {pct(total.words)} of ordinary words are read right, and <strong>{pct(total.hidden)}</strong> of the altered words are silently turned back.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: cut the page */

const single = notice.lines.filter(l => l.block !== 'right' && l.block !== 'table');
const VIEWS = { notice: ['the notice', notice.lines, xyCut], table: ['the notice, table marked', notice.lines, withTable], single: ['one column only', single, xyCut] };
const joined = lines => lines.map(l => l.text).join(' ');

export function CutLab() {
  const [view, setView] = useState('notice'), [columns, setColumns] = useState(30), [blocks, setBlocks] = useState(30);
  const [, lines, rule] = VIEWS[view], order = useMemo(() => rule(lines, columns, blocks), [rule, lines, columns, blocks]);
  const truth = joined(lines), wrong = useMemo(() => edits(truth, joined(order)), [truth, order]), table = order.map((l, i) => [l, i]).filter(([l]) => l.block === 'table').map(([, i]) => i);
  const kept = order.filter((l, i) => i && lines.indexOf(l) === lines.indexOf(order[i - 1]) + 1).length;
  return <FlowLab id="ocr-cut" label="Can one pair of gaps suit the columns and the table?">
    <Canvas label={`Reading path through ${lines.length} lines when the page is cut at gaps of at least ${columns} pixels between columns and ${blocks} pixels between blocks. ${wrong} edits in ${truth.length} characters.`} max={360} height={E => E * notice.size[1] / notice.size[0] + 4}>
      {E => <OrderMap x={1} y={2} w={E - 2} lines={lines} order={order} c={wrong ? ink.bad : ink.path} />}
    </Canvas>
    <FlowControls>
      <Pick label="Page" value={view} onChange={setView} options={Object.entries(VIEWS).map(([k, [text]]) => [k, text])} />
      <FlowSlider name="Smallest gap between columns (px)" value={columns} min={10} max={400} step={10} onChange={setColumns} format={v => num(v)} />
      <FlowSlider name="Smallest gap between blocks (px)" value={blocks} min={6} max={118} step={4} onChange={setBlocks} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>{wrong ? <>Every letter is right, yet the text needs <strong>{wrong}</strong> changes in {truth.length} characters (CER {pct(wrong / truth.length)}).</> : <>The text is the true one: <strong>0</strong> changes in {truth.length} characters.</>} {kept} of {lines.length - 1} lines are followed by the line that should follow.{table.length > 0 && table.length !== table[table.length - 1] - table[0] + 1 && ' Something else has slipped into the table.'}</FlowReadout>
  </FlowLab>;
}
