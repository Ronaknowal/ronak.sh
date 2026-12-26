import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, signed } from './MmoShared.jsx';
import results from '../../../data/molecule-meta-results.js';
import page from '../../../data/molecule-meta-page-data.js';

/* Drawings and labs of the lesson Meta-Learning for Drug Discovery & Molecular Properties.
 * Every number drawn here is read from the two generated data files. */

export const score = v => signed(v, 2);
export const med = (table, arm, support, part = 'all') => table[arm][support][part].median;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const beadName = b => (b ? String(b) : '');

/** One fly: three core pieces in a row, a bead under each, a tail bead at the right. `mark` rings one slot. */
function Fly({ x, y, fly, u = 13, mark = null, c = ink.neutral }) {
  const cx = i => x + u / 2 + i * u * 1.9, top = y, bead = y + u * 1.75;
  return <g>
    {[0, 1].map(i => <L key={i} plain c={ink.line} p={[[cx(i) + u / 2, top + u / 2], [cx(i + 1) - u / 2, top + u / 2]]} />)}
    {fly.core.map((k, i) => <g key={i}><R x={cx(i) - u / 2} y={top} w={u} h={u} c={c} fill={ink.fill} /><T x={cx(i)} y={top + u / 2 + 3.6} c={ink.text}>{k}</T></g>)}
    {fly.beads.map((b, s) => { const bx = s < 3 ? cx(s) : cx(2) + u * 1.9, by = s < 3 ? bead : top + u / 2, from = s < 3 ? [cx(s), top + u] : [cx(2) + u / 2, top + u / 2], to = s < 3 ? [bx, by - u / 2] : [bx - u / 2, by];
      const ring = mark === s ? ink.wrong : b ? ink.support : ink.axis;
      return <g key={s}><L plain c={b ? ink.line : ink.axis} dash={b ? undefined : '2 3'} p={[from, to]} /><C x={bx} y={by} r={u / 2} c={ring} fill={ink.fill} sw={mark === s ? 2.6 : 1.6} />
        <T x={bx} y={by + 3.6} c={b ? ink.text : ink.muted}>{b ? beadName(b) : '–'}</T></g>; })}
  </g>;
}

/** The 256 places of a fingerprint as a grid of 32 by 8. `sets` = [{ places, c }] painted in order. */
function Places({ x, y, w, sets }) {
  const cell = w / 32, colour = new Map();
  sets.forEach(({ places, c }) => places.forEach(p => colour.set(p, c)));
  return <g>{Array.from({ length: 256 }, (_, p) => { const c = colour.get(p);
    return <R key={p} x={x + (p % 32) * cell + 0.4} y={y + Math.floor(p / 32) * cell + 0.4} w={cell - 0.8} h={cell - 0.8} r={0.6} sw={c ? 0 : 0.7} c={c ? 'none' : ink.axis} fill={c ?? ink.fill} o={1} />; })}</g>;
}

export function FlyFigure() {
  const a = page.example.a;
  return <Figure id="fly"><Canvas label={`A fly: core pieces ${a.core.join(', ')} in a row; beads ${a.beads.slice(0, 3).map(b => b || 'none').join(', ')} under them; tail bead ${a.beads[3] || 'none'}.`} height={92} max={300}>
    {E => { const x0 = Math.max(6, E / 2 - 62); return <g>
      <T x={x0} y={10} a="start">body: three core pieces</T>
      <Fly x={x0} y={18} fly={a} />
      <T x={x0} y={66} a="start" c={ink.support}>beads, one under each piece</T>
      <T x={x0 + 92} y={29} a="start" c={ink.support}>tail</T>
      <T x={x0} y={80} a="start" c={ink.muted}>– is an empty slot</T>
    </g>; }}
  </Canvas></Figure>;
}

export function FingerprintFigure() {
  const a = page.example.a, places = page.example.places_a;
  return <Figure id="fingerprint"><Canvas label={`The fly sets ${places.length} of 256 places.`} height={E => 86 + (E - 8) / 4} max={300}>
    {E => <g>
      <Fly x={Math.max(6, E / 2 - 62)} y={6} fly={a} mark={1} />
      <T x={4} y={62} a="start">hashed onto 256 places</T>
      <Places x={4} y={68} w={E - 8} sets={[{ places, c: ink.support }]} />
      <T x={4} y={82 + (E - 8) / 4} a="start" c={ink.support}>{places.length} places set (amber), the rest 0</T>
    </g>}
  </Canvas></Figure>;
}

export function SimilarityFigure() {
  const { a, b, places_a: pa, places_b: pb, both, either, sim_ab: sim } = page.example;
  const shared = pa.filter(p => pb.includes(p)), onlyA = pa.filter(p => !pb.includes(p)), onlyB = pb.filter(p => !pa.includes(p)), slot = a.beads.findIndex((v, i) => v !== b.beads[i]);
  return <Figure id="similarity">
    <Key items={[{ name: `set by both: ${both}`, shape: 'square', c: ink.support }, { name: `only the first fly: ${onlyA.length}`, shape: 'square', c: ink.exam }, { name: `only the second: ${onlyB.length}`, shape: 'square', c: ink.past }]} />
    <Canvas label={`Two flies that differ in one slot. ${both} places are set by both, ${either} by either: similarity ${fixed(sim, 2)}.`} height={E => 150 + (E - 8) / 4} max={300}>
      {E => { const x0 = Math.max(6, E / 2 - 62); return <g>
        <T x={x0} y={10} a="start" c={ink.exam}>first fly</T><Fly x={x0} y={15} fly={a} mark={slot} />
        <T x={4} y={72} a="start" c={ink.past}>second fly: one slot changed</T><Fly x={x0} y={77} fly={b} mark={slot} />
        <Places x={4} y={128} w={E - 8} sets={[{ places: onlyA, c: ink.exam }, { places: onlyB, c: ink.past }, { places: shared, c: ink.support }]} />
        <T x={4} y={144 + (E - 8) / 4} a="start">{both} in both / {either} in either = {fixed(sim, 2)}</T>
      </g>; }}
    </Canvas></Figure>;
}

/** One outing: 8 bodies as columns, 12 flies each; which were measured, which are the exam. */
function Box({ E, y, support, title }) {
  const { bodies, flies } = page.outing, col = (E - 8) / 8, rows = bodies.map((_, c) => flies.filter(f => f.col === c));
  return <g>
    <T x={4} y={y + 10} a="start" c={ink.text} b>{title}</T>
    {bodies.map((b, c) => <g key={c}>
      <T x={4 + col * (c + 0.5)} y={y + 24} c={b.exam ? ink.exam : ink.neutral}>{b.core}</T>
      {rows[c].map((f, i) => { const x = 4 + col * (c + 0.5), yy = y + 33 + i * 9;
        return f[support] ? <Mark key={i} x={x} y={yy} shape="square" c={ink.support} size={3.1} /> : f.exam ? <Mark key={i} x={x} y={yy} shape="circle" hollow c={ink.exam} size={3.1} /> : <C key={i} x={x} y={yy} r={1.1} c={ink.axis} fill={ink.axis} sw={1} />; })}
    </g>)}
  </g>;
}
export function BoxFigure() {
  const n = s => page.outing.flies.filter(f => f[s]).length;
  return <Figure id="box">
    <Key items={[{ name: 'measured: one of the 16 readings', shape: 'square', c: ink.support }, { name: 'exam fly: to be ranked', shape: 'circle', hollow: true, c: ink.exam }]} />
    <Canvas label={`One outing, eight bodies of twelve flies. Above, ${n('with_s')} readings spread over all eight bodies. Below, ${n('without_s')} readings on the four bodies that hold no exam fly.`} height={300} max={320}>
      {E => <g><Box E={E} y={0} support="with_s" title="with siblings: readings on every body" /><Box E={E} y={152} support="without_s" title="without: none on the exam bodies" /></g>}
    </Canvas>
    <p className="mmo-caption-note">Each column is one body, named by its three core pieces; the four bodies written in blue hold the 24 exam flies. A small dot is a fly that was cast but is used neither as reading nor as exam here.</p>
  </Figure>;
}

/** Rows of scores on one axis. rows: [{ name, a, b, lo, hi }]; a filled, b hollow; `floor` is drawn as a short dashed tick on every row. */
export function ScoreRows({ id, label, rows, floor, limit, max = 0.5, names = ['with siblings', 'without siblings'], axis = 'score above the share of working flies', note }) {
  const two = rows.some(r => r.b !== undefined);
  return <Figure id={id}>
    <Key items={[{ name: names[0], shape: 'circle', c: ink.support }, ...(two ? [{ name: names[1], shape: 'diamond', hollow: true, c: ink.exam }] : []),
      ...(floor !== undefined ? [{ name: `shuffled list: ${score(floor)}`, line: true, dash: '2 3', c: ink.wrong }] : []), ...(limit !== undefined ? [{ name: `limit, true strengths: ${score(limit)}`, line: true, c: ink.past }] : [])]} />
    <Canvas label={label} height={rows.length * 23 + 36} max={340}>
      {E => { const x = v => 6 + clamp(v / max, 0, 1) * (E - 12), base = rows.length * 23 + 4; return <g>
        {rows.map((r, i) => { const y = i * 23; return <g key={r.name}>
          <T x={4} y={y + 10} a="start" c={r.c ?? ink.neutral}>{r.name}</T>
          <L plain c="#3a3631" p={[[6, y + 17], [E - 6, y + 17]]} />
          {floor !== undefined && <L plain c={ink.wrong} dash="2 2" sw={2} p={[[x(floor), y + 13], [x(floor), y + 21]]} />}
          {limit !== undefined && <L plain c={ink.past} sw={2} p={[[x(limit), y + 13], [x(limit), y + 21]]} />}
          {r.lo !== undefined && <L plain c={ink.line} sw={2} p={[[x(r.lo), y + 17], [x(r.hi), y + 17]]} />}
          {r.b !== undefined && <Mark x={x(r.b)} y={y + 17} shape="diamond" hollow c={ink.exam} size={3.3} />}
          <Mark x={x(r.a)} y={y + 17} shape="circle" c={ink.support} size={3} /></g>; })}
        <L plain c={ink.axis} p={[[6, base], [E - 6, base]]} />
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5].filter(v => v <= max + 1e-9).map(v => <T key={v} x={x(v)} y={base + 12} a={v === 0 ? 'start' : v >= max - 1e-9 ? 'end' : 'middle'}>{v === 0 ? '0' : fixed(v, 1)}</T>)}
        <T x={E / 2} y={base + 24}>{axis}</T></g>; }}
    </Canvas>
    {note && <p className="mmo-caption-note">{note}</p>}
  </Figure>;
}

const ARMS = { own: 'own average', near: 'nearest', line: 'line', forest: 'forest', unused: 'past average, readings unused', pull: 'pull to the average', dirs: 'learned directions',
  dfp: 'directions plus fingerprint', sim: 'similar past waters', simfp: 'similar past waters plus fingerprint', netp: 'network on parts', netf: 'network on fingerprint', shuffled: 'shuffled', smooth: 'smooth', limit: 'limit' };
export const armName = { 'own average': 'the outing’s own average', nearest: 'nearest flies', smooth: 'smooth rule', line: 'fingerprint and a line', forest: 'small forest', 'past average, readings unused': 'past average, readings unused',
  'pull to the average': 'pull to the average', 'learned directions': 'learned directions', 'directions plus fingerprint': 'directions plus fingerprint', 'similar past waters': 'similar past waters',
  'similar past waters plus fingerprint': 'similar past waters plus fingerprint', 'network on parts': 'network on the parts list', 'network on fingerprint': 'network on the fingerprint', shuffled: 'shuffled list' };

export function MainFigure({ arms, id = 'main' }) {
  const t = results.main, rows = arms.map(a => ({ name: armName[a], a: med(t, a, 'with'), b: med(t, a, 'without'), c: results.gain && ['line', 'nearest', 'smooth', 'forest', 'own average'].includes(a) ? ink.neutral : ink.past }));
  return <ScoreRows id={id} rows={rows} floor={results.floors.all.mean} limit={med(t, 'limit', 'with')}
    label={`Median score of ten worlds. ${rows.map(r => `${r.name}: ${score(r.a)} with siblings, ${score(r.b)} without`).join('. ')}. A shuffled list scores ${score(results.floors.all.mean)}.`}
    note="Names in grey: rules that see only the 16 readings. Names in violet: rules that also studied the book of past waters." />;
}

/* ------------------------------------------------------------------ labs */

const DIAL = [['0', 0], ['0.25', 4], ['0.5', 8], ['1', 16]];
export function SiblingLab() {
  const [step, setStep] = useState(2), [key, count] = DIAL[step], d = results.dial, arms = ['nearest', 'line', 'directions plus fingerprint', 'similar past waters'];
  const value = a => d.arms[a][key].mean, perExam = count / 4, perOther = (16 - count) / 4;
  return <FlowLab id="mmo-sibling-lab" label="How many of the 16 readings are siblings of the exam flies?">
    <Key items={[{ name: 'rule that sees the 16 readings only', shape: 'circle', c: ink.support }, { name: 'rule that also studied the book', shape: 'diamond', c: ink.past }, { name: `shuffled list: ${score(d.floor)}`, line: true, dash: '2 3', c: ink.wrong }]} />
    <Canvas label={`${count} of 16 readings on the exam bodies. ${arms.map(a => `${armName[a]} ${score(value(a))}`).join(', ')}.`} height={arms.length * 23 + 71} fit max={340}>
      {E => { const x = v => 6 + clamp(v / 0.5, 0, 1) * (E - 12), base = arms.length * 23 + 36, col = (E - 8) / 8; return <g>
        {Array.from({ length: 8 }, (_, c) => { const n = c < 4 ? perExam : perOther; return <g key={c}>
          <R x={4 + c * col + 1.5} y={2} w={col - 3} h={15} c={c < 4 ? ink.exam : ink.axis} fill={ink.fill} />
          <T x={4 + (c + 0.5) * col} y={13.5} c={n ? ink.support : ink.muted}>{n}</T></g>; })}
        <T x={4} y={29} a="start" c={ink.exam}>exam bodies</T><T x={E - 4} y={29} a="end">other bodies</T>
        {arms.map((a, i) => { const y = 34 + i * 23, book = i > 1; return <g key={a}>
          <T x={4} y={y + 10} a="start" c={book ? ink.past : ink.neutral}>{armName[a]}</T>
          <L plain c="#3a3631" p={[[6, y + 17], [E - 6, y + 17]]} /><L plain c={ink.wrong} dash="2 2" sw={2} p={[[x(d.floor), y + 13], [x(d.floor), y + 21]]} />
          <Mark x={x(value(a))} y={y + 17} shape={book ? 'diamond' : 'circle'} c={book ? ink.past : ink.support} size={3.3} /></g>; })}
        <L plain c={ink.axis} p={[[6, base + 2], [E - 6, base + 2]]} />
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => <T key={v} x={x(v)} y={base + 14} a={v === 0 ? 'start' : v === 0.5 ? 'end' : 'middle'}>{v === 0 ? '0' : fixed(v, 1)}</T>)}
        <T x={E / 2} y={base + 28}>score above the share of working flies</T></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Readings on the exam bodies, of 16" value={step} min={0} max={3} step={1} onChange={setStep} format={() => String(count)} /></FlowControls>
    <FlowReadout>With <strong>{count}</strong> of the 16 readings on the exam bodies, the line scores <strong>{score(value('line'))}</strong> and the directions plus fingerprint <strong>{score(value('directions plus fingerprint'))}</strong>: a lead of {score(value('directions plus fingerprint') - value('line'))}. Looking up similar past waters: {score(value('similar past waters'))}.</FlowReadout>
  </FlowLab>;
}

const BOOKS = [['main100', '100 waters, three kinds of fish'], ['main30', '30 of them'], ['main10', '10 of them'], ['unrelated', '100 unrelated waters'], ['meanonly', '100 waters sharing an average'], ['farcliff', '100 waters, far cliffs']];
const bookTable = key => (key === 'main100' ? { table: results.main, worlds: results.worlds.length } : key === 'main30' ? { table: results.past['30'].table, worlds: results.past['30'].worlds.length }
  : key === 'main10' ? { table: results.past['10'].table, worlds: results.past['10'].worlds.length } : { table: results.controls[key].table, worlds: results.controls[key].worlds.length });
/* Expected score of a shuffled list for the exams of a book: the 10 and 30 past waters keep the exams of their worlds (4601 to 4605). */
const bookFloor = key => {
  if (key === 'main100') return results.floors.all.mean;
  if (key === 'main10' || key === 'main30') { const seeds = results.past[key.slice(4)].worlds, all = results.floors.all.worlds; return seeds.reduce((s, w) => s + all[results.worlds.indexOf(w)], 0) / seeds.length; }
  return results.controls[key].floors.all.mean;
};
export function BookLab() {
  const [book, setBook] = useState('main100'), [support, setSupport] = useState('without'), { table, worlds } = bookTable(book), floor = bookFloor(book);
  const arms = ['line', 'past average, readings unused', 'pull to the average', 'directions plus fingerprint', 'similar past waters'], value = a => med(table, a, support), best = arms.reduce((p, a) => (value(a) > value(p) ? a : p));
  return <FlowLab id="mmo-book-lab" label="What is the book worth?">
    <Key items={[{ name: 'sees the 16 readings only', shape: 'circle', c: ink.support }, { name: 'also studied the book', shape: 'diamond', c: ink.past }, { name: `shuffled list: ${score(floor)}`, line: true, dash: '2 3', c: ink.wrong }]} />
    <Canvas label={`${arms.map(a => `${armName[a]} ${score(value(a))}`).join(', ')}.`} height={arms.length * 23 + 36} fit max={340}>
      {E => { const x = v => 6 + clamp(v / 0.5, 0, 1) * (E - 12), base = arms.length * 23 + 4; return <g>
        {arms.map((a, i) => { const y = i * 23, own = i === 0; return <g key={a}>
          <T x={4} y={y + 10} a="start" c={own ? ink.neutral : ink.past}>{armName[a]}</T><L plain c="#3a3631" p={[[6, y + 17], [E - 6, y + 17]]} />
          <L plain c={ink.wrong} dash="2 2" sw={2} p={[[x(floor), y + 13], [x(floor), y + 21]]} />
          <Mark x={x(value(a))} y={y + 17} shape={own ? 'circle' : 'diamond'} c={own ? ink.support : ink.past} size={3.3} /></g>; })}
        <L plain c={ink.axis} p={[[6, base], [E - 6, base]]} />
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => <T key={v} x={x(v)} y={base + 12} a={v === 0 ? 'start' : v === 0.5 ? 'end' : 'middle'}>{v === 0 ? '0' : fixed(v, 1)}</T>)}
        <T x={E / 2} y={base + 24}>score above the share of working flies</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="The book" options={BOOKS} value={book} onChange={setBook} />
      <FlowChoice label="The 16 readings" options={[['with', 'with siblings'], ['without', 'without']]} value={support} onChange={setSupport} />
    </FlowControls>
    <FlowReadout>Median of {worlds} worlds. A shuffled list: {score(floor)}. Highest median here: <strong>{armName[best]}</strong> at {score(value(best))}. The line without any book: {score(value('line'))}; directions plus fingerprint: {score(value('directions plus fingerprint'))}, a difference of <strong>{score(value('directions plus fingerprint') - value('line'))}</strong>.</FlowReadout>
  </FlowLab>;
}

const RULES = [['nearest', 'nearest flies', 'circle', ink.support], ['line', 'fingerprint and a line', 'square', ink.support], ['directions', 'directions plus fingerprint', 'diamond', ink.past], ['similar', 'similar past waters', 'triangle', ink.past]];
export function CliffLab() {
  const [n, setN] = useState(0), [state, setState] = useState('neither'), pair = page.pairs[n], asked = state === 'hit' ? 0 : 1, truth = asked ? pair.p_hit : pair.p_ok;
  const lo = -4, hi = 2.5, minutes = p => 10 ** (1 - p);
  const answer = key => pair.states[state][key][asked], worst = RULES.reduce((p, r) => (Math.abs(answer(r[0]) - truth) > Math.abs(answer(p[0]) - truth) ? r : p));
  const time = m => (m >= 600 ? `${fixed(m / 60, 0)} hours` : m >= 10 ? `${fixed(m, 0)} minutes` : `${fixed(m, 1)} minutes`);
  return <FlowLab id="mmo-cliff-lab" label="One bead, a large jump">
    <Key items={[...RULES.map(([, name, shape, c]) => ({ name, shape, c })), { name: 'what the fly really did', line: true, c: ink.wrong }]} />
    <Canvas label={`Two flies that differ in slot ${pair.slot + 1}. The sibling took ${time(minutes(pair.p_ok))}, the fly hit by the cliff ${time(minutes(pair.p_hit))}. Asked: the ${asked ? 'fly hit by the cliff' : 'sibling'}. ${RULES.map(([k, name]) => `${name} says strength ${fixed(answer(k), 2)}`).join(', ')}; true ${fixed(truth, 2)}.`} height={212} fit max={340}>
      {E => { const x = v => 8 + clamp((v - lo) / (hi - lo), 0, 1) * (E - 16), x0 = Math.max(6, E / 2 - 62); return <g>
        <T x={4} y={10} a="start" c={state === 'ok' ? ink.support : asked === 0 ? ink.exam : ink.neutral}>{`sibling: ${time(minutes(pair.p_ok))}${state === 'ok' ? ', measured' : ''}`}</T>
        <Fly x={x0} y={14} fly={pair.ok} mark={pair.slot} u={11} />
        <T x={4} y={62} a="start" c={state === 'hit' ? ink.support : asked === 1 ? ink.exam : ink.neutral}>{`bead changed: ${time(minutes(pair.p_hit))}${state === 'hit' ? ', measured' : ''}`}</T>
        <Fly x={x0} y={66} fly={pair.hit} mark={pair.slot} u={11} />
        <T x={4} y={116} a="start" c={ink.exam}>{`answers for the ${asked ? 'changed fly' : 'sibling'}:`}</T>
        {RULES.map(([k, , shape, c], i) => <g key={k}><L plain c="#3a3631" p={[[8, 126 + i * 13], [E - 8, 126 + i * 13]]} />
          <L plain c={ink.wrong} sw={2.4} p={[[x(truth), 121 + i * 13], [x(truth), 131 + i * 13]]} /><Mark x={x(answer(k))} y={126 + i * 13} shape={shape} c={c} size={3.3} /></g>)}
        <L plain c={ink.axis} p={[[8, 178], [E - 8, 178]]} />
        {[-4, -3, -2, -1, 0, 1, 2].map(v => <T key={v} x={x(v)} y={190} a={v === -4 ? 'start' : 'middle'}>{String(v).replace('-', '−')}</T>)}
        <T x={E / 2} y={203}>strength (−1 = 100 minutes)</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pair" value={n + 1} min={1} max={page.pairs.length} step={1} onChange={v => { setN(v - 1); }} format={v => String(v)} />
      <FlowChoice label="Among the readings" options={[['neither', 'neither fly'], ['ok', 'the sibling'], ['hit', 'the changed fly']]} value={state} onChange={setState} />
    </FlowControls>
    <FlowReadout>The {asked ? 'changed fly' : 'sibling'} has strength <strong>{fixed(truth, 2)}</strong>. Furthest off: {worst[1]}, which says {fixed(answer(worst[0]), 2)}, wrong by a factor of <strong>{fixed(10 ** Math.abs(answer(worst[0]) - truth), 0)}</strong> in minutes. Directions plus fingerprint: {fixed(answer('directions'), 2)}.</FlowReadout>
  </FlowLab>;
}

export function UnitsFigure() {
  const u = page.units_outing, lo = -2.4, hi = 1.2;
  return <Figure id="units">
    <Key items={[{ name: 'timed in minutes', shape: 'circle', c: ink.support }, { name: 'timed in seconds by one member', shape: 'diamond', c: ink.wrong }]} />
    <Canvas label={`One outing on which no fly is better than another. Read properly, all 96 strengths lie together. In the club's book the flies of the member who wrote seconds lie ${fixed(u.shift, 2)} lower.`} height={128} max={340}>
      {E => { const x = v => 8 + clamp((v - lo) / (hi - lo), 0, 1) * (E - 16), row = (values, y) => values.map((v, i) => <Mark key={i} x={x(v)} y={y + (i % 3) * 3 - 3} shape={u.seconds[i] ? 'diamond' : 'circle'} c={u.seconds[i] ? ink.wrong : ink.support} size={2} />); return <g>
        <T x={4} y={10} a="start">every reading in its own unit</T>{row(u.true, 24)}
        <T x={4} y={50} a="start">the book: every number read as minutes</T>{row(u.book, 64)}
        <L c={ink.wrong} p={[[x(0.2), 80], [x(0.2 - u.shift), 80]]} /><T x={x(0.2 - u.shift / 2)} y={93} c={ink.wrong}>{`−${fixed(u.shift, 2)}`}</T>
        <L plain c={ink.axis} p={[[8, 100], [E - 8, 100]]} />
        {[-2, -1, 0, 1].map(v => <T key={v} x={x(v)} y={112}>{String(v).replace('-', '−')}</T>)}<T x={E / 2} y={125}>strength</T></g>; }}
    </Canvas></Figure>;
}

export function PublishedFigure({ rows }) {
  return <ScoreRows id="published" rows={rows.map(([name, a]) => ({ name, a }))} max={0.3} names={['mean of 157 test tasks, 16 labelled molecules']} axis="ΔAUC-PR, as reported"
    label={`Published scores, 16 labelled molecules: ${rows.map(([name, a]) => `${name} ${fixed(a, 3)}`).join(', ')}.`} />;
}
export { ARMS };
