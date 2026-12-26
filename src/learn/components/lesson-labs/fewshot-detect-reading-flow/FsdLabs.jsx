import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, Sheet, T, fixed, ink } from './FsdShared.jsx';
import { ARMS, PLANE_KEY, PatchGrid, Plane, Stairs, role } from './FsdFigures.jsx';
import { averagePrecision, failuresList, labelQuery, patch, prototypes, queries, reversedShare } from '../../../data/fewshot-detect-model.js';
import results from '../../../data/fewshot-detect-results.js';

/* Labs of the lesson Few-Shot Object Detection & Segmentation. Every lab shows its result at once. */

const mean = a => a.reduce((s, v) => s + v, 0) / a.length, whole = v => fixed(v, 0);
const FIND = [['untouched', 'trained, untouched'], ['last', 'last layer refitted'], ['templates', 'templates'], ['dark blob', 'dark-blob rule']];
const NAME = [['last', 'last-layer rows'], ['nearest', 'nearest example'], ['episodic mean', 'episodic mean'], ['templates', 'templates']];
const SHOWN = 6;

/** What the answer key says about the first boxes of one sheet. */
export function readSheet(sheet, boxes, fresh) {
  const shown = boxes.slice(0, SHOWN), isNew = k => fresh.includes(k);
  const iou = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w <= 0 || h <= 0) return 0; const i = w * h; return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i); };
  const marks = shown.map(b => {
    const j = sheet.boxes.reduce((best, t, i) => (iou(b.box, t) > iou(b.box, sheet.boxes[best]) ? i : best), 0), on = sheet.boxes.length && iou(b.box, sheet.boxes[j]) >= 0.5 ? j : -1;
    const kind = on < 0 ? (isNew(b.name) ? 'empty' : 'other') : !isNew(sheet.kinds[on]) ? (isNew(b.name) ? 'wrong' : 'other') : b.name === sheet.kinds[on] ? 'right' : 'wrong';
    return { ...b, on, kind };
  });
  const moths = sheet.kinds.map((k, i) => ({ i, fresh: isNew(k) })).filter(m => m.fresh), found = moths.filter(m => marks.some(b => b.on === m.i)), named = found.filter(m => marks.some(b => b.on === m.i && b.kind === 'right'));
  return { marks, moths: moths.length, found: found.length, named: named.length, missed: moths.filter(m => !marks.some(b => b.on === m.i)).map(m => m.i), empty: marks.filter(b => b.kind === 'empty').length };
}
const look = { right: { c: ink.amber, dash: undefined, word: 'right' }, wrong: { c: ink.coral, dash: '6 3', word: 'wrong name' }, empty: { c: ink.coral, dash: '2 3', word: 'nothing there' }, other: { c: ink.line, dash: undefined, word: '' } };

/** Words beside the boxes, above or below each. A word is left out where it would touch another word, a box outline or a ring
 * (the line style of each box and the key still tell its kind). Obstacles are rectangles in drawing units. */
function placeWords(items, obstacles, left, right, top, bottom) {
  const placed = [], words = [], hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  for (const { p, l } of items) {
    if (!l.word) continue;
    const w = 6.2 * l.word.length, x = Math.max(left, Math.min(p.x, right - w));
    for (const y of [p.y - 4, p.y + p.h + 11]) {
      const box = { x0: x - 1, x1: x + w + 1, y0: y - 9, y1: y + 2.5 };
      if (box.y0 < top || box.y1 > bottom || placed.some(q => hit(box, q)) || obstacles.some(q => hit(box, q))) continue;
      placed.push(box); words.push({ x, y, c: l.c, word: l.word }); break;
    }
  }
  return words;
}

export function SwapLab() {
  const [finder, setFinder] = useState('untouched'), [namer, setNamer] = useState('nearest'), [past, setPast] = useState('clean'), [n, setN] = useState(3);
  const lab = results.lab, sheet = lab.sheets[n - 1], boxes = lab.boxes[`${past}|${finder}|${namer}`][n - 1], read = readSheet(sheet, boxes, lab.new), cell = results.grid[past][finder][namer];
  return <FlowLab id="fsd-swap-lab" label="Swap the finder, swap the namer">
    <Canvas label={`Sheet ${n}: ${read.found} of ${read.moths} moths of new kinds found, ${read.named} named right, ${read.empty} boxes on nothing with a new kind's name.`} max={300} height={E => Math.min(160, E - 8) + 8} fit>
      {E => { const S = Math.min(160, E - 8); return <Sheet rows={sheet.img} x={(E - S) / 2} y={4} side={S}>{at => <g>
        {read.missed.map(i => { const p = at(sheet.boxes[i]); return <R key={`m${i}`} {...p} x={p.x - 2} y={p.y - 2} w={p.w + 4} h={p.h + 4} c={ink.text} dash="1 3" sw={2} r={6} />; })}
        {read.marks.map((b, i) => { const p = at(b.box), l = look[b.kind]; return <R key={i} {...p} c={l.c} dash={l.dash} sw={b.kind === 'other' ? 1 : 2.2} r={0} />; })}
        {placeWords(read.marks.map(b => ({ p: at(b.box), l: look[b.kind] })), [...read.marks.map(b => at(b.box)).map(p => ({ x0: p.x - 1.5, x1: p.x + p.w + 1.5, y0: p.y - 1.5, y1: p.y + p.h + 1.5 })), ...read.missed.map(i => at(sheet.boxes[i])).map(p => ({ x0: p.x - 3.5, x1: p.x + p.w + 3.5, y0: p.y - 3.5, y1: p.y + p.h + 3.5 }))], (E - S) / 2 + 2, (E + S) / 2 - 2, 5, 4 + S).map((w, i) => <T key={`w${i}`} x={w.x} y={w.y} a="start" c={w.c}>{w.word}</T>)}</g>}</Sheet>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Finder" options={FIND} value={finder} onChange={setFinder} />
      <FlowChoice label="Namer" options={NAME} value={namer} onChange={setNamer} />
      <FlowChoice label="Past sheets" options={[['clean', 'clean'], ['overlap', 'new kinds unboxed']]} value={past} onChange={setPast} />
      <FlowSlider name="Sheet" value={n} min={1} max={lab.sheets.length} step={1} onChange={setN} format={whole} />
    </FlowControls>
    <FlowReadout>On this sheet, in the first {SHOWN} boxes: <strong>{read.found} of {read.moths}</strong> moths of new kinds found, <strong>{read.named}</strong> named right, <strong>{read.empty}</strong> {read.empty === 1 ? 'box' : 'boxes'} on nothing with a new kind’s name. Over the eight worlds (draw 0) this pair finds <strong>{fixed(mean(cell.found_m), 2)}</strong> (strict), names <strong>{fixed(mean(cell.named_found), 2)}</strong> of what it finds, and scores AP <strong>{fixed(mean(cell.ap), 2)}</strong>.</FlowReadout>
    <Key items={[{ name: 'box on a moth of a new kind, right name', line: true, c: ink.amber }, { name: 'wrong name (a new kind is involved)', line: true, c: ink.coral, dash: '6 3' }, { name: 'box on nothing, named as a new kind', line: true, c: ink.coral, dash: '2 3' }, { name: 'other boxes', line: true, c: ink.line }, { name: 'moth of a new kind without a box', line: true, c: ink.text, dash: '1 3' }]} />
  </FlowLab>;
}

const four = ARMS.slice(0, 4), brief = { last: 'last layer', all: 'all layers', templates: 'templates', nearest: 'nearest example' };
export function DrawsLab() {
  const [a, setA] = useState('all'), [b, setB] = useState('nearest'), [n, setN] = useState(1), [world, setWorld] = useState('4401');
  const A = results.draws[world][a], B = results.draws[world][b], same = a === b, r = same ? null : reversedShare(A, B, n), lo = 0.2, hi = 1, ahead = mean(A) >= mean(B) ? a : b, name = k => four.find(x => x[0] === k)[1];
  return <FlowLab id="fsd-draws-lab" label="Which five photographs?">
    <Canvas label={`Ten draws of the five examples for ${name(a)} and ${name(b)} in world ${world}.`} max={330} height={96} fit>
      {E => { const x = v => 10 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (E - 24); return <g>
        {[[a, A, ink.amber, 'circle'], [b, B, ink.blue, 'square']].map(([k, vals, c, shape], i) => <g key={i}><T x={10} y={12 + i * 38} a="start" c={c}>{`${brief[k]}: mean ${fixed(mean(vals), 3)}`}</T><L plain c={ink.faint} p={[[x(lo), 24 + i * 38], [x(hi), 24 + i * 38]]} />
          {vals.map((v, j) => <Mark key={j} x={x(v)} y={24 + i * 38} size={3} shape={shape} c={c} hollow />)}<L plain c={c} sw={2.4} p={[[x(mean(vals)), 17 + i * 38], [x(mean(vals)), 31 + i * 38]]} /></g>)}
        {[0.2, 0.4, 0.6, 0.8, 1].map(v => <T key={v} x={x(v)} y={92} a={v === 0.2 ? 'start' : v === 1 ? 'end' : 'middle'}>{fixed(v, 1)}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="First arm" options={four.map(([k]) => [k, brief[k]])} value={a} onChange={setA} />
      <FlowChoice label="Second arm" options={four.map(([k]) => [k, brief[k]])} value={b} onChange={setB} />
      <FlowChoice label="World" options={[['4401', '4401'], ['4402', '4402']]} value={world} onChange={setWorld} />
      <FlowSlider name="Draws averaged" value={n} min={1} max={10} step={1} onChange={setN} format={whole} />
    </FlowControls>
    <FlowReadout>{same ? <>Choose two different arms.</> : <>Over all ten draws <strong>{name(ahead)}</strong> has the higher mean. Averaging <strong>{n}</strong> of the ten draws, the order comes out the other way (or level) in <strong>{r.reversed} of {r.total}</strong> ways to choose them ({fixed(100 * r.share, 0)}%).</>}</FlowReadout>
  </FlowLab>;
}

export function FailuresLab() {
  const [found, setFound] = useState(4), [named, setNamed] = useState(2), [empties, setEmpties] = useState(0), nm = Math.min(named, found), dets = failuresList(nm, empties), ap = averagePrecision(dets, 4);
  return <FlowLab id="fsd-failures-lab" label="One score, three failures">
    <Canvas label={`Four moths of one kind: ${found} found, ${nm} named right, ${empties} boxes on nothing ranked first. AP ${fixed(ap, 3)}.`} max={320} height={120} fit>
      {E => { const w = E - 150, cell = Math.min(13, (E - 150) / 10); return <g>
        <T x={4} y={10} a="start" c={ink.text}>this kind's list</T>
        {dets.map((d, i) => <g key={i}><R x={4 + i * cell} y={18} w={cell - 2} h={16} c={d.right ? ink.amber : ink.coral} dash={d.right ? undefined : '2 3'} fill={ink.fill} r={0} sw={2} /></g>)}
        {dets.length === 0 && <T x={4} y={30} a="start">(empty)</T>}
        <T x={4} y={52} a="start" c={ink.amber}>solid: right</T><T x={4} y={64} a="start" c={ink.coral}>dotted: on nothing</T>
        <T x={4} y={84} a="start">{`missed: ${4 - found}`}</T><T x={4} y={96} a="start">{`misnamed: ${found - nm}`}</T>
        <Stairs dets={dets} x={E - 96} y={14} w={88} h={70} /><T x={E - 100} y={20} a="end">1</T><T x={E - 100} y={86} a="end">0</T><T x={E - 52} y={98}>recall</T><T x={E - 52} y={110} c={ink.text}>{`AP ${fixed(ap, 3)}`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Moths found (of 4)" value={found} min={0} max={4} step={1} onChange={v => { setFound(v); setNamed(Math.min(named, v)); }} format={whole} />
      <FlowSlider name="Named right" value={nm} min={0} max={4} step={1} onChange={v => setNamed(Math.min(v, found))} format={whole} />
      <FlowSlider name="Empty boxes ranked first" value={empties} min={0} max={6} step={1} onChange={setEmpties} format={whole} />
    </FlowControls>
    <FlowReadout>Found <strong>{found} of 4</strong>, named right <strong>{nm}</strong>, empty boxes on top <strong>{empties}</strong>: AP = <strong>{fixed(ap, 3)}</strong>. With 101 recall points instead: {fixed(averagePrecision(dets, 4, 101), 3)}.</FlowReadout>
  </FlowLab>;
}

/* Pixels join the mask in this order: the five that belong to the moth, then three that do not. */
const order = [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2], [0, 2], [3, 3]];
export function PrototypeLab() {
  const [n, setN] = useState(5), mask = patch.map((row, r) => row.map((_, c) => (order.slice(0, n).some(([a, b]) => a === r && b === c) ? 1 : 0))), proto = prototypes(mask), labels = queries.map(q => labelQuery(q, proto)), moths = labels.filter(l => l.moth).length;
  return <FlowLab id="fsd-prototype-lab" label="The prototype moves">
    <Canvas label={`${n} pixels under the mask. Prototype of the moth at ${fixed(proto.moth[0], 2)}, ${fixed(proto.moth[1], 2)}; ${moths} of ${queries.length} query pixels are labelled moth.`} max={330} height={136} fit>
      {E => { const cell = Math.min(30, (E - 122) / 4); return <g><T x={4} y={10} a="start" c={ink.text}>example patch</T><PatchGrid mask={mask} x={4} y={16} cell={cell} /><Plane proto={proto} x={E - 104} y={18} side={96} /></g>; }}
    </Canvas>
    <Key items={PLANE_KEY} />
    <FlowControls><FlowSlider name="Pixels under the mask" value={n} min={1} max={8} step={1} onChange={setN} format={whole} /></FlowControls>
    <FlowReadout>Prototype of the moth: (<strong>{fixed(proto.moth[0], 2)}</strong>, <strong>{fixed(proto.moth[1], 2)}</strong>); of the rest: ({fixed(proto.rest[0], 2)}, {fixed(proto.rest[1], 2)}). <strong>{moths} of {queries.length}</strong> query pixels are labelled moth.{n > 5 ? ' The last pixels added are not part of the moth.' : ''}</FlowReadout>
  </FlowLab>;
}
