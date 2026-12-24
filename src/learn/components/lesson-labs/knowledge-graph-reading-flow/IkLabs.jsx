import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, ink } from './IkShared.jsx';
import { FROM, TO, TimeBars, Visits, barKey } from './IkFigures.jsx';
import { claimsOf, day, estimate, graph, oneHour, overwritten, random, rightLinks, spoken, texts, withEvidence } from '../../../data/knowledge-graph-model.js';

const list = names => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

const brief = d => spoken(d).replace(/([A-Z][a-z]{2})[a-z]+/, '$1');
/* A choice as one line: on a narrow screen a row of buttons pushes the drawing out of sight. */
const Pick = ({ label, options, value, onChange }) => <label className="ikgr-pick"><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;

export function ClockLab() {
  const [asked, setAsked] = useState(day('2024-03-12')), [upTo, setUpTo] = useState(7), [mode, setMode] = useState('keep');
  const claims = claimsOf('data', undefined, upTo), one = overwritten(claims), found = withEvidence(claims, 'works_for', asked);
  const said = mode === 'one' ? one.second : found.kind === 'not stated' ? 'not stated' : found.kind === 'disputed' ? 'texts differ' : list(found.entries);
  const cites = mode === 'one' ? [one.text] : found.texts, latest = claims.reduce((a, c) => Math.max(a, c.says === 'holds' ? c.at : 0), 0);
  return <FlowLab id="ikgr-clock-lab" label="What was true on this day, as far as we knew by then?">
    <FlowControls>
      <FlowSlider name="Day" value={asked} min={FROM} max={TO - 1} step={1} onChange={setAsked} format={spoken} />
      <FlowSlider name="Texts read" value={upTo} min={1} max={7} step={1} onChange={setUpTo} format={v => (v === 1 ? 'd1' : `d1–d${v}`)} />
    </FlowControls>
    <TimeBars upTo={upTo} asked={asked} overwrite={mode === 'one'} label={`Jobs of the data manager from texts d1 to d${upTo}. White line: ${spoken(asked)}. Answer: ${said}.`} />
    <FlowControls><Pick label="Store" options={[['keep', 'facts with dates'], ['one', 'one job only']]} value={mode} onChange={setMode} /></FlowControls>
    <FlowReadout><strong>{said[0].toUpperCase() + said.slice(1)}</strong>{cites.length > 0 ? ` (${cites.join(', ')}). ` : `; last ${brief(latest)}. `}Known by {brief(texts[upTo - 1].day)}.</FlowReadout>
    {barKey()}
  </FlowLab>;
}

const people = [['data', 'the data manager'], ['violin', 'the violinist'], ['new', 'somebody new']];
const asks = [['data', 'works_for', day('2023-01-01'), 'Manager, 1 Jan 2023'], ['data', 'works_for', day('2024-03-20'), 'Manager, 20 Mar 2024'], ['data', 'works_for', null, 'Manager, latest job'], ['data', 'plays_with', day('2020-01-01'), 'Manager, music 2020'], ['violin', 'plays_with', day('2020-01-01'), 'Violinist, music 2020'], ['violin', 'works_for', null, 'Violinist, latest job']];
const tell = a => (a.kind === 'not stated' ? 'not stated' : `${a.kind === 'disputed' ? 'disputed: ' : ''}${list(a.entries)}`);
/* Each control stands directly above what it changes, so that both fit on one narrow screen. */
export function LinkLab() {
  const [links, setLinks] = useState(rightLinks), [at, setAt] = useState(5);
  const ask = l => asks.map(([p, r, t]) => withEvidence(claimsOf(p, l), r, t));
  const right = ask(rightLinks), now = ask(links), changed = now.map((a, i) => tell(a) !== tell(right[i])), moved = links.filter((l, i) => l !== rightLinks[i]).length;
  return <FlowLab id="ikgr-link-lab" label="Which answers change when one name is linked wrongly or left alone?">
    <FlowControls><FlowChoice label="Text" options={texts.map((t, i) => [i, `${t.id}${links[i] === rightLinks[i] ? '' : '*'}`])} value={at} onChange={setAt} /></FlowControls>
    <p className="ikgr-text"><strong>{texts[at].id}</strong>, {spoken(texts[at].day)}: “{texts[at].words}”</p>
    <FlowControls>
      <Pick label={`In ${texts[at].id}, Maya Chen is`} options={people} value={links[at]} onChange={v => setLinks(links.map((l, i) => (i === at ? v : l)))} />
      <button type="button" onClick={() => setLinks(rightLinks)}>All links right</button>
    </FlowControls>
    <FlowReadout>{moved ? `${moved} of 7 links wrong (*). ` : 'All links right. '}<strong>{changed.filter(Boolean).length} of 6 answers changed.</strong></FlowReadout>
    <ul className="ikgr-answers">{now.map((a, i) => <li key={asks[i][3]} data-changed={changed[i]}><span>{asks[i][3]}:</span> <strong>{changed[i] ? '✕ ' : ''}{tell(a)}</strong>{a.texts.length ? <span> ({a.texts.join(', ')})</span> : null}</li>)}</ul>
  </FlowLab>;
}

const HOURS = 60, REPEATS = 400, LO = 0.5, BINS = 50;
export function AuditLab() {
  const [layout, setLayout] = useState('scattered'), [m, setM] = useState(3), [draw, setDraw] = useState(1);
  const world = useMemo(() => graph(layout), [layout]);
  const all = useMemo(() => { const rnd = random(500 + m); return Array.from({ length: REPEATS }, () => estimate(oneHour(world, m, rnd)).p); }, [world, m]);
  const read = useMemo(() => oneHour(world, m, random(9000 + 97 * draw)), [world, m, draw]), now = estimate(read);
  const total = world.reduce((n, e) => n + e.length, 0), truth = world.reduce((n, e) => n + e.filter(Boolean).length, 0) / total;
  const mean = all.reduce((a, b) => a + b, 0) / REPEATS, spread = Math.sqrt(all.reduce((a, b) => a + (b - mean) ** 2, 0) / REPEATS);
  const bin = v => Math.min(BINS - 1, Math.max(0, Math.floor((v - LO) / (1 - LO) * BINS))), counts = Array(BINS).fill(0); all.forEach(v => { counts[bin(v)]++; });
  const top = Math.max(...counts), pct = v => `${Math.round(100 * v)}%`;
  return <FlowLab id="ikgr-audit-lab" label="How close does one hour of reading come?">
    <FlowControls>
      <Pick label="Errors" options={[['scattered', 'scattered'], ['together', 'together'], ['whole', 'whole entries wrong']]} value={layout} onChange={setLayout} />
      <FlowSlider name="Facts per entry" value={m} min={1} max={5} step={1} onChange={setM} format={v => (v === 1 ? '1' : `up to ${v}`)} />
    </FlowControls>
    <Canvas label={`One hour of reading: ${read.length} visits to entries, ${now.facts} facts. Estimate ${pct(now.p)}, interval ${pct(now.lo)} to ${pct(now.hi)}. Below, the estimates of ${REPEATS} such hours, with a spread of ${(100 * spread).toFixed(1)} points around the true ${pct(truth)}.`} height={172} max={300}>
      {E => { const x = v => 4 + (v - LO) / (1 - LO) * (E - 8), base = 143; return <g>
        <T x={3} y={10} a="start" c={ink.text} b>this hour</T><Visits read={read} x={3} y={16 - (5 - m) * 6} w={E - 6} per={26} size={6} />
        <T x={3} y={90} a="start" c={ink.text} b>{REPEATS} such hours</T>
        {counts.map((n, i) => n > 0 && <R key={i} x={4 + i * (E - 8) / BINS} y={base - n / top * 45} w={(E - 8) / BINS - 0.6} h={n / top * 45} r={0} sw={0.6} c={ink.violin} fill={ink.violin} o={0.6} />)}
        <L plain c={ink.axis} p={[[4, base], [E - 4, base]]} /><L plain sw={2} dash="4 3" c={ink.text} p={[[x(truth), 96], [x(truth), base]]} />
        <L plain sw={2.4} c={ink.data} p={[[x(Math.max(LO, now.lo)), base + 7], [x(now.hi), base + 7]]} /><R x={x(now.p) - 2.5} y={base + 4} w={5} h={6} r={0} c={ink.data} fill={ink.data} />
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => <T key={v} x={v === 0.5 ? 3 : v === 1 ? E - 3 : x(v)} a={v === 0.5 ? 'start' : v === 1 ? 'end' : 'middle'} y={base + 24} c={ink.muted}>{100 * v}%</T>)}
      </g>; }}
    </Canvas>
    <FlowControls><button type="button" onClick={() => setDraw(draw % HOURS + 1)}>Read another hour</button></FlowControls>
    <FlowReadout>{read.length} visits, {now.facts} facts: <strong>{pct(now.p)} right</strong> ({pct(now.lo)} to {pct(now.hi)}). True: {pct(truth)}. Spread: <strong>{(100 * spread).toFixed(1)} points</strong>.</FlowReadout>
    <Key items={[{ name: 'wrong fact (crossed)', shape: 'square', c: ink.warn }, { name: 'true share', line: true, dash: '4 3', c: ink.text }, { name: 'this hour, with its 95% interval', line: true, c: ink.data }]} />
  </FlowLab>;
}
