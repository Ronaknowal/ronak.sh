import { Canvas, Figure, Key, L, Mark, R, Sheet, T, fixed, ink, sheetUrl, useScale } from './FsdShared.jsx';
import { averagePrecision, labelQuery, maskOfPatch, patch, prototypes, queries, staircase } from '../../../data/fewshot-detect-model.js';
import results from '../../../data/fewshot-detect-results.js';

/* Drawings of the lesson Few-Shot Object Detection & Segmentation.
 * Colour and line always go together: old kinds blue and solid, new kinds amber and dashed, faults coral with a word. */

export const role = { old: { c: ink.blue, dash: undefined, name: 'old kind (many boxed examples)' }, fresh: { c: ink.amber, dash: '5 3', name: 'new kind (five boxed examples)' } };
const lab = results.lab, newKinds = lab ? lab.new : [];
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

/** A small picture from rows of darkness. */
export function Crop({ rows, x, y, side }) {
  const k = useScale();
  return <g><image href={sheetUrl(rows)} x={k(x)} y={k(y)} width={k(side)} height={k(side)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} /><rect x={k(x)} y={k(y)} width={k(side)} height={k(side)} fill="none" stroke={ink.amber} strokeWidth="1.4" strokeDasharray="5 3" /></g>;
}
export const TruthBoxes = ({ sheet, at }) => sheet.boxes.map((b, i) => { const p = at(b), r = newKinds.includes(sheet.kinds[i]) ? role.fresh : role.old; return <R key={i} {...p} c={r.c} dash={r.dash} sw={1.8} r={0} />; });

/* 1. The sheet and the task. */
export function SheetFigure() {
  const sheet = lab.sheets[2], kind = String(newKinds[0]), ex = results.examples[kind];
  return <Figure id="sheet"><Canvas label="An exam sheet with its true boxes, and the five boxed examples of one new kind." max={300} height={E => Math.min(150, E - 92) + 22}>
    {E => { const S = Math.min(150, E - 92), cx = S + 40, c = (S - 16) / 5; return <g>
      <T x={4} y={10} a="start" c={ink.text}>one morning's sheet</T><T x={cx - 6} y={10} a="start" c={ink.text}>examples</T>
      <Sheet rows={sheet.img} x={4} y={16} side={S}>{at => <TruthBoxes sheet={sheet} at={at} />}</Sheet>
      {ex.slice(0, 5).map((rows, i) => <Crop key={i} rows={rows} x={cx} y={16 + i * (c + 4)} side={c} />)}
    </g>; }}
  </Canvas>
  <Key items={[{ name: role.old.name, line: true, c: role.old.c }, { name: role.fresh.name, line: true, c: role.fresh.c, dash: role.fresh.dash }]} />
  <p className="fsd-caption-note">Dark things without a box are leaf bits and twigs. The five small pictures are the examples of one new kind, cut out of other sheets.</p></Figure>;
}

/* 2. Three stages and what is boxed in each. */
export function StagesFigure() {
  const past = results.pastPair, exam = lab.sheets[5], ex = results.examples[String(newKinds[1])];
  return <Figure id="stages"><Canvas label="Three stages: past sheets with old kinds boxed, five boxed examples of each kind, an exam sheet without boxes." max={330} height={E => (E - 24) / 3 + 46}>
    {E => { const S = (E - 24) / 3, x = i => 4 + i * (S + 8), c = (S - 6) / 3; return <g>
      {['1 past', '2 examples', '3 exam'].map((t, i) => <T key={t} x={x(i)} y={10} a="start" c={ink.text}>{t}</T>)}
      <Sheet rows={past.clean} x={x(0)} y={16} side={S}>{at => past.boxes.filter((_, i) => past.named[i]).map((b, i) => <R key={i} {...at(b)} c={role.old.c} sw={1.8} r={0} />)}</Sheet>
      {ex.slice(0, 5).map((rows, i) => <Crop key={i} rows={rows} x={x(1) + (i % 3) * (c + 3)} y={16 + Math.floor(i / 3) * (c + 3)} side={c} />)}
      <Sheet rows={exam.img} x={x(2)} y={16} side={S} />
      <T x={x(0)} y={S + 30} a="start">many, old</T><T x={x(0)} y={S + 42} a="start">kinds boxed</T>
      <T x={x(1)} y={S + 30} a="start">K = 5 boxes</T><T x={x(1)} y={S + 42} a="start">per kind</T>
      <T x={x(2)} y={S + 30} a="start">no boxes:</T><T x={x(2)} y={S + 42} a="start">find, name</T>
    </g>; }}
  </Canvas></Figure>;
}

/* 3. A split by kind does not split the sheets. */
export function TwinFigure() {
  const past = results.pastPair;
  return <Figure id="twins"><Canvas label="The same past sheet twice: without the moths of new kinds, and with one of them standing there unboxed." max={320} height={E => (E - 16) / 2 + 34}>
    {E => { const S = (E - 16) / 2; return <g>
      <T x={4} y={10} a="start" c={ink.text}>clean past</T><T x={S + 12} y={10} a="start" c={ink.text}>overlap</T>
      {[past.clean, past.overlap].map((rows, s) => <Sheet key={s} rows={rows} x={4 + s * (S + 8)} y={16} side={S}>{at => past.boxes.map((b, i) => { const p = at(b);
        return past.named[i] ? <R key={i} {...p} c={role.old.c} sw={1.8} r={0} /> : s ? <Ring key={i} p={p} /> : null; })}</Sheet>)}
      <T x={4} y={S + 30} a="start">its place is empty</T><T x={S + 12} y={S + 30} a="start" c={ink.coral}>no box: background</T>
    </g>; }}
  </Canvas>
  <p className="fsd-caption-note">Solid boxes: old kinds, boxed in both. Ring: a moth of a new kind that nobody boxed. In training, every window on it counts as “no moth”.</p></Figure>;
}
function Ring({ p }) { const k = useScale(); return <ellipse cx={k(p.x + p.w / 2)} cy={k(p.y + p.h / 2)} rx={k(p.w / 2 + 3)} ry={k(p.h / 2 + 3)} fill="none" stroke={ink.coral} strokeWidth="2" strokeDasharray="2 3" />; }

/* 4. One window's journey through the detector. */
export function JourneyFigure() {
  const ex = results.examples[String(newKinds[0])][0];
  return <Figure id="journey"><Canvas label="A window is resampled to 10 by 10, turned into 102 numbers, passed through two hidden layers, and read by the last layer: one row per old kind, one per new kind, one for background." max={330} height={150}>
    {E => { const x = [6, 0.27 * E, 0.47 * E, 0.66 * E, E - 62], bar = (i, h, c, lab2) => <g><R x={x[i]} y={62 - h / 2} w={12} h={h} c={c} fill={ink.fill} /><T x={x[i] + 6} y={62 + h / 2 + 12}>{lab2}</T></g>; return <g>
      <Crop rows={ex} x={x[0]} y={40} side={44} /><T x={x[0]} y={98} a="start">window,</T><T x={x[0]} y={110} a="start">10 × 10</T>
      {bar(1, 78, ink.line, '102')}{bar(2, 90, ink.line, '128')}{bar(3, 56, ink.line, '64')}
      {[0, 1, 2].map(i => <L key={i} c={ink.axis} p={[[i ? x[i] + 14 : x[0] + 46, 62], [x[i + 1] - 3, 62]]} />)}
      <L c={ink.axis} p={[[x[3] + 14, 62], [x[4] - 3, 62]]} />
      <R x={x[4]} y={22} w={58} h={24} c={role.old.c} fill={ink.fill} /><T x={x[4] + 29} y={38} c={role.old.c}>12 old</T>
      <R x={x[4]} y={50} w={58} h={24} c={role.fresh.c} dash={role.fresh.dash} fill={ink.fill} /><T x={x[4] + 29} y={66} c={role.fresh.c}>4 new</T>
      <R x={x[4]} y={78} w={58} h={24} c={ink.neutral} fill={ink.fill} /><T x={x[4] + 29} y={94}>nothing</T>
      <T x={x[4] + 29} y={14} c={ink.text}>last layer</T>
      <L plain c={ink.axis} p={[[x[1], 126], [x[3] + 12, 126]]} /><T x={(x[1] + x[3] + 12) / 2} y={140}>trained on past sheets</T>
    </g>; }}
  </Canvas>
  <p className="fsd-caption-note">The last layer has one row of weights per kind and one for “nothing” (background). Objectness is 1 minus the probability of “nothing”. Fine-tuning the last layer refits only these 17 rows.</p></Figure>;
}

/* 5. Three failures, one score. */
const cases = [{ name: 'P: two misnamed', found: 4, named: 2, empties: 0 }, { name: 'Q: two missed', found: 2, named: 2, empties: 0 }, { name: 'R: four empty boxes on top', found: 4, named: 4, empties: 4 }];
const listOf = c => [...Array.from({ length: c.empties }, (_, i) => ({ score: 2 - i / 100, right: false })), ...Array.from({ length: c.named }, (_, i) => ({ score: 1 - i / 100, right: true }))];
export function Stairs({ dets, n = 4, x, y, w, h, c = ink.amber }) {
  const pts = staircase(dets, n), X = r => x + r * w, Y = p => y + h - p * h, area = [[X(0), Y(0)]]; let last = 0;
  pts.forEach(s => { area.push([X(last), Y(s.precision)], [X(s.recall), Y(s.precision)]); last = s.recall; }); area.push([X(last), Y(0)]);
  return <g><L plain c={ink.axis} p={[[x, y], [x, y + h], [x + w, y + h]]} />{pts.length > 0 && <L plain close c={c} fill={c} o={0.28} p={area} />}</g>;
}
export function FailuresFigure() {
  return <Figure id="failures"><Canvas label="Three precision and recall staircases with the same area one half: two moths misnamed, two moths missed, four empty boxes ranked first." max={330} height={118}>
    {E => { const w = (E - 40) / 3; return <g>{cases.map((c, i) => { const x = 14 + i * (w + 10), dets = listOf(c); return <g key={c.name}>
      <T x={x} y={10} a="start" c={ink.text}>{c.name.slice(0, 1)}</T><Stairs dets={dets} x={x} y={18} w={w} h={62} />
      <T x={x + w / 2} y={94}>recall</T><T x={x + w / 2} y={110} c={ink.text}>{`AP ${fixed(averagePrecision(dets, 4), 2)}`}</T></g>; })}
      <T x={4} y={22} a="start">1</T><T x={4} y={82} a="start">0</T></g>; }}
  </Canvas>
  <p className="fsd-caption-note">Height: precision after the envelope. Width: recall, from 0 to 1. The shaded area is AP. P: two moths misnamed. Q: two moths missed. R: four boxes on nothing ranked first.</p></Figure>;
}

/* 6. Finder by namer. */
const FIND = [['untouched', 'trained, untouched'], ['last', 'last layer refitted'], ['templates', 'templates'], ['dark blob', 'dark-blob rule']], NAME = [['last', 'refitted rows'], ['nearest', 'nearest example'], ['episodic mean', 'episodic mean'], ['templates', 'templates']];
export function GridFigure({ past = 'clean' }) {
  const g = results.grid[past];
  return <Figure id={`grid-${past}`}><Canvas label={`AP over the new kinds for every pair of finder and namer, ${past} past.`} max={330} height={258}>
    {E => { const x0 = 4, w = (E - x0 - 4) / 4, y0 = 66, h = 30, step = h + 18; return <g>
      <T x={E / 2} y={10} c={ink.text}>namer</T>{NAME.map(([k, n], j) => n.split(' ').slice(0, 2).map((word, r) => <T key={k + r} x={x0 + j * w + w / 2} y={26 + 14 * r}>{word}</T>))}
      {FIND.map(([f, fn], i) => <g key={f}><T x={x0} y={y0 + i * step - 4} a="start" c={ink.text}>{`finder: ${fn}`}</T>
        {NAME.map(([n], j) => { const v = mean(g[f][n].ap), best = FIND.every(([f2]) => NAME.every(([n2]) => mean(g[f2][n2].ap) <= v + 1e-12)); return <g key={n}>
          <R x={x0 + j * w + 2} y={y0 + i * step} w={w - 4} h={h} c={best ? ink.amber : ink.faint} fill={ink.amber} o={0.55 * v} r={0} sw={best ? 2 : 1} />
          <T x={x0 + j * w + w / 2} y={y0 + i * step + 19} c={ink.text} b={best}>{fixed(v, 2)}</T></g>; })}</g>)}
    </g>; }}
  </Canvas>
  <p className="fsd-caption-note">Each row: one finder, named above it. Columns: who names the boxes. Each number is AP over the new kinds (one name per box), the mean of the eight worlds on draw 0; a fuller cell is a higher score, the outlined cell is the highest.</p></Figure>;
}

/* 7. What the untouched finder thinks of true boxes. */
export function ObjectnessFigure() {
  const d = results.objectness_dots, rowsOf = [['clean', 'new', 'clean past, new kinds'], ['overlap', 'new', 'overlap, new kinds'], ['clean', 'old', 'clean past, old kinds'], ['overlap', 'old', 'overlap, old kinds']];
  return <Figure id="objectness"><Canvas label="Objectness that the untouched finder gives to the true boxes of moths, by past and by kind." max={330} height={150}>
    {E => { const x = v => 10 + v * (E - 24); return <g>
      {rowsOf.map(([p, k, name], i) => { const y = 24 + i * 30, c = k === 'new' ? role.fresh.c : role.old.c, vals = d[p][k]; return <g key={name}>
        <T x={10} y={y - 10} a="start" c={c}>{`${name}: mean ${fixed(mean(results.objectness[p][k]), 2)}`}</T>
        <L plain c={ink.faint} p={[[x(0), y + 6], [x(1), y + 6]]} />
        {vals.map((v, j) => <L key={j} plain c={c} sw={1} p={[[x(v), y - 2 + (j % 5) * 1.6], [x(v), y + 2 + (j % 5) * 1.6]]} />)}</g>; })}
      <T x={x(0)} y={146} a="start">0: no moth here</T><T x={x(1)} y={146} a="end">1: a moth</T></g>; }}
  </Canvas>
  <p className="fsd-caption-note">Every tick is one true box on the exam sheets of world {results.worlds[0]} (up to 120 per row). The means are over all eight worlds.</p></Figure>;
}

/* 8. Every draw, every world. */
export const ARMS = [['last', 'last layer', 'circle'], ['all', 'all layers', 'square'], ['templates', 'templates', 'triangle'], ['nearest', 'find, then nearest example', 'diamond'], ['episodic', 'find, then episodic mean', 'cross'], ['blob', 'dark blob, then nearest', 'circle']];
export function DrawsFigure() {
  const four = ARMS.slice(0, 4), lo = 0.2, hi = 1;
  return <Figure id="draws"><Canvas label="AP over the new kinds for four arms: ten draws of the five examples in two worlds, and the eight world values." max={330} height={236}>
    {E => { const x = v => 10 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (E - 24); return <g>
      {four.map(([k, name], i) => { const y = 22 + i * 52; return <g key={k}><T x={10} y={y - 8} a="start" c={ink.text}>{name}</T>
        {['4401', '4402'].map((w, r) => <g key={w}><L plain c={ink.faint} p={[[x(lo), y + 6 + r * 11], [x(hi), y + 6 + r * 11]]} />{results.draws[w][k].map((v, j) => <Mark key={j} x={x(v)} y={y + 6 + r * 11} size={2.6} shape="circle" c={r ? ink.blue : ink.amber} hollow />)}</g>)}
        <L plain c={ink.faint} p={[[x(lo), y + 28], [x(hi), y + 28]]} />{results.arms[k].clean.ap.map((v, j) => <Mark key={j} x={x(v)} y={y + 28} size={2.8} shape="diamond" c={ink.neutral} />)}</g>; })}
      {[0.2, 0.4, 0.6, 0.8, 1].map(v => <T key={v} x={x(v)} y={232} a={v === 0.2 ? 'start' : v === 1 ? 'end' : 'middle'}>{fixed(v, 1)}</T>)}</g>; }}
  </Canvas>
  <Key items={[{ name: 'world 4401, one draw of the five examples', shape: 'circle', c: ink.amber, hollow: true }, { name: 'world 4402, one draw', shape: 'circle', c: ink.blue, hollow: true }, { name: 'one world (mean of its draws 0 and 1)', shape: 'diamond', c: ink.neutral }]} />
  <p className="fsd-caption-note">Horizontal: AP over the new kinds, clean past, one name per box, from 0.2 to 1.</p></Figure>;
}

/* 9. A prototype under a mask. */
export function PatchGrid({ mask, x, y, cell, onToggle }) {
  return <g>{patch.map((row, r) => row.map(([a, b], c) => { const on = mask[r][c]; return <g key={`${r}-${c}`} onClick={onToggle && (() => onToggle(r, c))} style={onToggle ? { cursor: 'pointer' } : undefined}>
    <R x={x + c * cell} y={y + r * cell} w={cell - 2} h={cell - 2} c={on ? ink.amber : ink.axis} fill={on ? ink.amber : ink.fill} o={on ? 0.3 : 1} sw={on ? 2 : 1} r={0} />
    <T x={x + c * cell + cell / 2 - 1} y={y + r * cell + cell / 2 + 3} c={ink.text}>{`${a},${b}`}</T></g>; }))}</g>;
}
/** The plane's marks are named in a key, so that no word can stand on a marker. */
export const PLANE_KEY = [{ name: 'prototype of the moth pixels', shape: 'square', c: ink.amber }, { name: 'prototype of the other pixels (rest)', shape: 'square', c: ink.blue }, { name: 'query pixel labelled moth', shape: 'diamond', c: ink.amber }, { name: 'query pixel labelled rest', shape: 'circle', c: ink.neutral, hollow: true }];
export function Plane({ proto, x, y, side, qs = queries }) {
  const X = v => x + v / 10 * side, Y = v => y + side - v / 10 * side;
  return <g><L plain c={ink.axis} p={[[x, y], [x, y + side], [x + side, y + side]]} /><T x={x + side} y={y + side + 12} a="end">how dark</T><T x={x + 2} y={y - 4} a="start">how striped</T>
    {qs.map((q, i) => { const l = labelQuery(q, proto); return <Mark key={i} x={X(q[0])} y={Y(q[1])} size={3.4} shape={l.moth ? 'diamond' : 'circle'} c={l.moth ? ink.amber : ink.neutral} hollow={!l.moth} />; })}
    {proto.rest && <Mark x={X(proto.rest[0])} y={Y(proto.rest[1])} size={5} shape="square" c={ink.blue} />}
    {proto.moth && <Mark x={X(proto.moth[0])} y={Y(proto.moth[1])} size={5} shape="square" c={ink.amber} />}</g>;
}
export function PrototypeFigure() {
  const proto = prototypes(maskOfPatch);
  return <Figure id="prototype"><Canvas label="A four by four patch with two numbers per pixel, five pixels under the mask, and the two prototypes in the plane of the two numbers." max={330} height={136}>
    {E => { const cell = Math.min(30, (E - 122) / 4); return <g><T x={4} y={10} a="start" c={ink.text}>example patch</T><PatchGrid mask={maskOfPatch} x={4} y={16} cell={cell} /><Plane proto={proto} x={E - 104} y={18} side={96} /></g>; }}
  </Canvas>
  <Key items={PLANE_KEY} />
  <p className="fsd-caption-note">Outlined cells lie under the example's mask. In each cell: how dark, how striped (numbers we made up).</p></Figure>;
}
