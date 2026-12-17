import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, Waiting, fade, ink, num, pageHue, useSaved } from './TgShared.jsx';
import { HOURS, TIMELINE_H, Timeline, hourX, rowSegments } from './TgFigures.jsx';
import * as m from '../../../data/temporal-graph-models.js';

/* Labs of the temporal-graph lesson. Every lab keeps its own state. */

const ev = i => { const [ed, page, h] = m.EVENTS[i]; return `${ed} → ${page} at hour ${h}`; };
const list = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const numbers = ids => list(ids.map(i => String(i + 1)));
const splitRing = { train: [ink.line, undefined], val: [ink.input, '3 2'], test: [ink.test, undefined] };

/* ------------------------------------------------------------ section 2: splits */

export function SplitLab() {
  const [split, setSplit] = useState('chronological'), [pick, setPick] = useState(0);
  const tests = m.SPLITS[split].map((s, i) => (s === 'test' ? i : -1)).filter(i => i >= 0);
  const k = tests[Math.min(pick, tests.length - 1)], t = m.EVENTS[k][2];
  const read = new Set(m.readSet(split, k)), future = [...read].filter(i => m.EVENTS[i][2] > t).sort((a, b) => a - b);
  const evidence = m.edgeBankEvidence(split, k), fromFuture = evidence.filter(i => m.EVENTS[i][2] > t);
  const look = i => {
    if (i === k) return { ring: ink.test, bold: true };
    if (read.has(i) && m.EVENTS[i][2] > t) return { ring: ink.future, dash: '3 2', bold: true };
    const [c, dash] = splitRing[m.SPLITS[split][i]];
    return { ring: c, dash, dim: !read.has(i) };
  };
  return <FlowLab id="tg-split" label="Which events may a score read when it predicts a test event, under a chronological and a shuffled split?">
    <Canvas label={`Timeline of the twelve edits under the ${split} split. The prediction is event ${k + 1}, ${ev(k)}. The score reads events ${numbers([...read].sort((a, b) => a - b))}; ${future.length ? `events ${numbers(future)} happened after hour ${t}` : 'none of them happened later'}.`} height={TIMELINE_H}>
      {E => <Timeline E={E} look={look} cursor={t} cursorLabel={`predict at hour ${t}`} />}
    </Canvas>
    <Key items={[{ name: 'training', c: ink.line, line: true }, { name: 'validation', c: ink.input, line: true, dash: '3 2' }, { name: 'test', c: ink.test, line: true }, { name: 'read from the future', c: ink.future, line: true, dash: '3 2' }, { name: 'not read', shape: 'circle', c: '#5d574e' }]} />
    <FlowControls>
      <FlowChoice label="Split" options={[['chronological', 'chronological'], ['shuffled', 'shuffled']]} value={split} onChange={v => { setSplit(v); setPick(0); }} />
      <FlowChoice label="Test event" options={tests.map((i, j) => [j, `event ${i + 1}`])} value={Math.min(pick, tests.length - 1)} onChange={setPick} />
    </FlowControls>
    <FlowReadout>Predicting event {k + 1}, <strong>{ev(k)}</strong>. The score reads <strong>{read.size}</strong> events, and <strong>{future.length}</strong> of them happened later{future.length ? ` (events ${numbers(future)})` : ''}. EdgeBank asks whether {m.EVENTS[k][0]} has edited {m.EVENTS[k][1]} before: {evidence.length
      ? <>yes, in event{evidence.length > 1 ? 's' : ''} {numbers(evidence)}{fromFuture.length === evidence.length ? <>, <strong>which lies in the future</strong></> : ''}.</> : 'no.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: memory table */

function MemoryTable({ x0, y0, w, state, selected, upTo }) {
  const wide = w >= 300, name = 44, bar0 = x0 + name + 4, bar1 = x0 + w * 0.5, value = v => bar0 + (v + 0.2) / 1.2 * (bar1 - bar0);
  const valueX = wide ? bar1 + 38 : x0 + 84, strip = wide ? bar1 + 44 : x0 + 92, cell = (x0 + w - strip) / 12;
  return <g>
    <T x={x0} y={y0} a="start" c={ink.muted}>node</T>
    <T x={valueX} y={y0} a="end" c={ink.muted}>memory</T>
    <T x={strip} y={y0 - 15} a="start" c={ink.muted}>events it carries</T>
    {[0, 5, 11].map(i => <T key={i} x={strip + (i + 0.5) * cell} y={y0} c={ink.muted}>{i + 1}</T>)}
    {m.NODES.map((n, j) => { const y = y0 + 8 + j * 20, v = state.memory[n], sel = n === selected;
      return <g key={n}>
        {sel && <R x={x0 - 3} y={y} w={w + 4} h={18} c={ink.text} sw={1.6} r={3} />}
        <T x={x0 + 2} y={y + 13} a="start" c={ink.text} b={sel}>{n}</T>
        {wide && <><L plain c={ink.axis} sw={1} p={[[value(0), y + 2], [value(0), y + 16]]} />
          <R x={Math.min(value(0), value(v))} y={y + 4} w={Math.abs(value(v) - value(0))} h={10} c={ink.computed} fill={ink.computed} o={0.45} sw={1} r={1} /></>}
        <T x={valueX} y={y + 13} a="end" c={ink.computed}>{num(v, 2)}</T>
        {m.EVENTS.map((_, i) => <R key={i} x={strip + i * cell + 0.8} y={y + 4} w={cell - 1.6} h={10} r={1} sw={1}
          c={i < upTo ? ink.axis : '#2b2824'} fill={state.knows[n].has(i) ? ink.computed : ink.ground} o={1} />)}
      </g>; })}
  </g>;
}

export function MemoryLab() {
  const [k, setK] = useState(3), [node, setNode] = useState('Ana');
  const run = useMemo(() => m.runMemory(1), []);
  const state = m.stateAfter(k, run), knows = [...state.knows[node]].sort((a, b) => a - b);
  const own = knows.filter(i => m.EVENTS[i][0] === node || m.EVENTS[i][1] === node), relayed = knows.filter(i => !own.includes(i));
  const hour = k === 0 ? 0.5 : k === 12 ? 17.5 : (m.EVENTS[k - 1][2] + m.EVENTS[k][2]) / 2;
  const look = i => (i >= k ? { dim: true } : state.knows[node].has(i) ? { ring: ink.computed, bold: true } : {});
  return <FlowLab id="tg-memory" label="What does each node's memory carry after the first events, and how did that information arrive?">
    <Canvas label={`After ${k} events, at hour ${hour}. ${node}'s memory is ${num(state.memory[node])}, last updated at hour ${state.last[node]}. It carries events ${knows.length ? numbers(knows) : 'none'}. Table: memory of every node, ${m.NODES.map(n => `${n} ${num(state.memory[n], 2)}`).join(', ')}.`} height={TIMELINE_H + 179}>
      {E => <g>
        <Timeline E={E} look={look} cursor={hour} cursorLabel={`now, hour ${hour}`} />
        <MemoryTable x0={4} y0={TIMELINE_H + 31} w={E - 8} state={state} selected={node} upTo={k} />
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Events processed" min={0} max={12} step={1} value={k} onChange={setK} format={v => String(v)} />
      <FlowChoice label="Node" options={m.NODES.map(n => [n, n])} value={node} onChange={setNode} />
    </FlowControls>
    <FlowReadout>After {k} event{k === 1 ? '' : 's'}, it is hour {hour}. {node}’s memory is <strong>{num(state.memory[node])}</strong>{state.last[node] ? `, last updated at hour ${state.last[node]}` : ', still the starting zero'}. {knows.length
      ? <>It carries event{knows.length > 1 ? 's' : ''} {numbers(knows)}: {own.length ? `${numbers(own)} directly` : ''}{own.length && relayed.length ? ', and ' : ''}{relayed.length ? <><strong>{numbers(relayed)}</strong> through a partner’s memory</> : ''}.</> : 'It carries no event yet.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: temporal attention */

export function AttentionLab() {
  const [t, setT] = useState(12), [k, setK] = useState(3);
  const run = useMemo(() => m.runMemory(1), []);
  const a = m.attend('Ana', t, k, run), used = new Map(a.rows.map(r => [r.i, r]));
  return <FlowLab id="tg-attention" label="Which of Ana's earlier edits does a temporal attention read use at a given hour, and how much weight does each get?">
    <Canvas label={`Ana's edits at hours ${a.all.map(e => e.time).join(', ')}. Query at hour ${t}, window ${k}. ${a.rows.length ? `Read: ${a.rows.map(r => `${r.page} at hour ${r.time}, gap ${num(r.gap, 1)} h, weight ${num(r.weight)}`).join('; ')}.` : 'No earlier edit to read.'} Later edits are not read.`} height={166}>
      {E => { const x = h => hourX(E, h), base = 128, dotY = 98, top = 26, barMax = 48, label = `query, hour ${num(t, 1)}`, half = label.length * 3.1; return <g>
        <T x={4} y={dotY + 3.6} a="start" c={ink.text}>Ana</T>
        {rowSegments(x(0), x(HOURS), a.all.map(e => x(e.time)), 11).map(([p, q], j) => <L key={j} plain c="#2b2824" sw={1} p={[[p, dotY], [q, dotY]]} />)}
        <L plain c={ink.axis} sw={1} p={[[x(0), base], [x(HOURS), base]]} />
        {[0, 6, 12, 18].map(h => <g key={h}><L plain c={ink.axis} sw={1} p={[[x(h), base], [x(h), base + 3]]} /><T x={x(h)} y={base + 14} c={ink.muted}>{h}</T></g>)}
        <T x={4} y={base + 14} a="start" c={ink.muted}>hour</T>
        <L plain c={ink.text} sw={1.4} dash="4 3" p={[[x(t), dotY + 27], [x(t), base]]} />
        <T x={Math.min(Math.max(x(t), 4 + half), E - 2 - half)} y={base + 30} c={ink.text}>{label}</T>
        {a.all.map(e => { const r = used.get(e.i), later = e.time >= t, cx = x(e.time);
          const dim = !r && !later, hue = dim ? fade(pageHue[e.page]) : pageHue[e.page];
          return <g key={e.i}>
            {r && <><R x={cx - 7} y={top + 8 + barMax * (1 - r.weight)} w={14} h={barMax * r.weight} c={ink.computed} fill={ink.computed} o={0.5} sw={1.2} r={1} />
              <T x={cx} y={top + 4 + barMax * (1 - r.weight)} c={ink.computed}>{num(r.weight, 2)}</T>
              <T x={cx} y={dotY + 22} c={ink.muted}>{num(r.gap, 1)}</T></>}
            {later && <C x={cx} y={dotY} r={10.5} c={ink.future} fill="none" sw={2} dash="3 2" />}
            <C x={cx} y={dotY} r={7} c={hue} fill={hue} sw={1} />
            <T x={cx} y={dotY + 3.6} c={ink.ground} b halo={false}>{e.page[0]}</T>
          </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'attention weight (bar); gap in hours (under the dot)', shape: 'square', c: ink.computed }, { name: 'at or after the query hour', c: ink.future, line: true, dash: '3 2' }, { name: 'outside the window', shape: 'circle', c: '#5d574e' }]} />
    <FlowControls>
      <FlowSlider name="Query hour" min={1} max={18} step={0.5} value={t} onChange={setT} format={v => num(v, 1)} />
      <FlowSlider name="Window: most recent edits" min={1} max={5} step={1} value={k} onChange={setK} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>{a.rows.length
      ? <>At hour {num(t, 1)} Ana has {a.past.length} earlier edit{a.past.length > 1 ? 's' : ''}; the window uses {a.rows.length}: {list(a.rows.map(r => `${r.page} (gap ${num(r.gap, 1)} h, page memory ${num(r.memory)}, weight ${num(r.weight)})`))}. The read value is <strong>{num(a.read)}</strong>.</>
      : <>At hour {num(t, 1)} Ana has no earlier edit, so the read is empty and only her own memory, <strong>{num(a.query)}</strong>, describes her.</>}{a.all.length > a.past.length ? ` ${a.all.length - a.past.length} later edit${a.all.length - a.past.length > 1 ? 's are' : ' is'} not read.` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: batches */

const SIZES = [1, 2, 3, 4, 6, 12];
export function BatchLab() {
  const [size, setSize] = useState(4), [pick, setPick] = useState(10);
  const exact = useMemo(() => m.runMemory(1), []), run = useMemo(() => m.runMemory(size), [size]);
  const i = pick - 1, [a, b] = m.EVENTS[i], step = run.steps[i], first = Math.floor(i / size) * size;
  const batches = SIZES.includes(size) ? Array.from({ length: Math.ceil(12 / size) }, (_, j) => [j * size, Math.min(11, j * size + size - 1)]) : [];
  const carried = new Set([...step.seenKnows[a], ...step.seenKnows[b]]), hidden = new Set(step.hidden);
  const look = j => (j === i ? { ring: ink.text, bold: true } : hidden.has(j) ? { ring: ink.future, dash: '3 2', bold: true } : carried.has(j) ? { ring: ink.computed } : { dim: j > i });
  const rows = [a, b].map(n => ({ n, seen: step.seen[n], exact: exact.steps[i].seen[n] }));
  return <FlowLab id="tg-batch" label="With a given batch size, what memory does each prediction see, and which same-batch events does it miss?">
    <Canvas label={`Batches of ${size}. Event ${pick}, ${ev(i)}, is predicted from the memory left by events 1 to ${first}. ${hidden.size ? `It misses events ${numbers([...hidden])} of its own batch.` : 'It misses no event.'} Memory seen: ${rows.map(r => `${r.n} ${num(r.seen)} (event by event ${num(r.exact)})`).join(', ')}.`} height={TIMELINE_H + 76}>
      {E => { const y0 = TIMELINE_H + 10, x0 = 56, x1 = E - 52, px = v => x0 + (v + 0.2) / 1.2 * (x1 - x0); return <g>
        <Timeline E={E} look={look} batches={batches} />
        {rows.map((r, j) => { const y = y0 + j * 34; return <g key={r.n}>
          <T x={4} y={y + 10} a="start" c={ink.text}>{r.n}</T>
          <L plain c={ink.axis} sw={1} p={[[px(0), y - 2], [px(0), y + 25]]} />
          <R x={Math.min(px(0), px(r.seen))} y={y} w={Math.abs(px(r.seen) - px(0))} h={9} c={ink.computed} fill={ink.computed} o={0.5} sw={1} r={1} />
          <R x={Math.min(px(0), px(r.exact))} y={y + 15} w={Math.abs(px(r.exact) - px(0))} h={9} c={ink.neutral} fill="none" dash="3 2" sw={1.2} r={1} />
          <T x={E - 4} y={y + 9} a="end" c={ink.computed}>{num(r.seen, 2)}</T>
          <T x={E - 4} y={y + 24} a="end" c={ink.neutral}>{num(r.exact, 2)}</T>
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'predicted event', c: ink.text, line: true }, { name: 'same batch, not yet in memory', c: ink.future, line: true, dash: '3 2' }, { name: 'carried by its memories', c: ink.computed, line: true }, { name: 'memory seen (bar) and event by event (dashed)', shape: 'square', c: ink.computed }]} />
    <FlowControls>
      <FlowChoice label="Batch size" options={SIZES.map(s => [s, String(s)])} value={size} onChange={setSize} />
      <FlowSlider name="Predicted event" min={1} max={12} step={1} value={pick} onChange={setPick} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>Event {pick}, <strong>{ev(i)}</strong>, is predicted from the memory left by {first ? `events 1 to ${first}` : 'no event: every memory is still zero'}. {hidden.size
      ? <>It misses <strong>{numbers([...hidden])}</strong>, earlier in its own batch and sharing a node with it.</> : 'No earlier event of its batch shares a node with it.'} Over all twelve predictions: <strong>{run.hiddenTotal}</strong> missed same-batch events, and <strong>{run.dropped}</strong> messages dropped because a node keeps only its last message of a batch.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: negatives */

const MODEL_NAMES = [['tgn', 'memory + attention'], ['no_memory', 'attention only'], ['edgebank', 'EdgeBank']];
const KINDS = [['random', 'random'], ['historical', 'historical'], ['all', 'all 19']];
const against = kind => (kind === 'all' ? 'all 19 other pages' : `5 ${kind} pages`);
const pageName = p => `page ${p} (topic ${Math.floor(p / 5)})`;

export function NegativesLab() {
  const { data, error } = useSaved('test-scores.json');
  const [idx, setIdx] = useState(40), [kind, setKind] = useState('historical'), [model, setModel] = useState('edgebank');
  const total = useMemo(() => data && Object.fromEntries(MODEL_NAMES.flatMap(([mk]) => KINDS.map(([kk]) => [`${mk}:${kk}`, m.meanReciprocalRank(data.events, mk, kk)]))), [data]);
  if (!data) return <Waiting error={error} what="saved test scores" />;
  const e = data.events[idx], s = e[model], negs = m.negativesOf(e, kind), r = m.eventRank(e, model, kind);
  const historical = new Set(e.historical.slice(0, e.historical_found));
  let shown = [e.page, ...negs].sort((p, q) => s[q] - s[p] || (p === e.page ? -1 : q === e.page ? 1 : p - q));
  if (shown.length > 9) { const top = shown.slice(0, 8); shown = top.includes(e.page) ? shown.slice(0, 9) : [...top, e.page]; }
  const lo = Math.min(...shown.map(p => s[p])), hi = Math.max(...shown.map(p => s[p])), rowH = 20;
  return <FlowLab id="tg-negatives" label="How does the choice of negative pages change the rank of the true page, for a model with memory and for EdgeBank?">
    <Canvas label={`Test event ${idx + 1}: editor ${e.editor} edits ${pageName(e.page)} at day ${e.day}. ${MODEL_NAMES.find(([k]) => k === model)[1]} scores: ${shown.map(p => `${pageName(p)} ${num(s[p], 2)}`).join(', ')}. Rank of the true page against ${against(kind)}: ${num(r, 1)}. Amber: the true page; pink: pages the editor edited in training; violet: other pages.`} max={380} height={shown.length * rowH + 22}>
      {E => { const bar0 = 150, bar1 = E - 44; return <g>
        <T x={2} y={12} a="start" c={ink.muted}>candidate page</T><T x={E - 2} y={12} a="end" c={ink.muted}>score</T>
        {shown.map((p, j) => { const y = 18 + j * rowH, isTrue = p === e.page, hist = historical.has(p) && kind === 'historical';
          const w = hi === lo ? (bar1 - bar0) : 6 + (s[p] - lo) / (hi - lo) * (bar1 - bar0 - 6), c = isTrue ? ink.param : hist ? ink.test : ink.computed;
          return <g key={p}>
            <T x={2} y={y + 13} a="start" c={isTrue ? ink.param : hist ? ink.test : ink.text} b={isTrue}>{`page ${p}`}</T>
            <T x={64} y={y + 13} a="start" c={ink.muted}>{isTrue ? 'true' : hist ? 'edited before' : `topic ${Math.floor(p / 5)}`}</T>
            <R x={bar0} y={y + 3} w={w} h={12} c={c} fill={c} o={0.35} sw={isTrue ? 2.4 : 1.2} />
            <T x={E - 2} y={y + 13} a="end" c={ink.neutral}>{num(s[p], 2)}</T>
          </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Test event" min={1} max={data.events.length} step={1} value={idx + 1} onChange={v => setIdx(v - 1)} format={v => String(v)} />
      <FlowChoice label="Negatives" options={KINDS} value={kind} onChange={setKind} />
      <FlowChoice label="Model" options={MODEL_NAMES} value={model} onChange={setModel} />
    </FlowControls>
    <FlowReadout>Editor {e.editor} edits <strong>{pageName(e.page)}</strong> at day {e.day}{kind === 'historical' ? `; ${e.historical_found} of the 5 negatives are pages this editor edited in training` : ''}. Rank <strong>{num(r, 1)}</strong>, reciprocal rank <strong>{num(1 / r)}</strong>. Over all {data.events.length} test events, this model’s MRR against {against(kind)} is <strong>{num(total[`${model}:${kind}`])}</strong>.</FlowReadout>
  </FlowLab>;
}
