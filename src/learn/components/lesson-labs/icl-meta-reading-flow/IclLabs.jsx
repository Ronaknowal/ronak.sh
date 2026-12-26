import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './IclShared.jsx';
import { Face } from './IclFigures.jsx';
import { evening, race } from '../../../data/icl-meta-model.js';
import results from '../../../data/icl-meta-results.js';

/* Labs of the lesson In-Context Learning as Meta-Learning. */

/* ---------------------------------------------- ask the barman */

const guests = { back: 'the stranger, again', first: 'Bo, first time tonight', ana: 'Ana, again', other: 'an unknown guest' };
export function AskLab() {
  const [who, setWho] = useState('back'), [had, setHad] = useState('tea');
  const list = [['Ana', 0, had], ['a stranger', 4, 'cola'], ['Cem', 2, 'wine']], book = [['Ana', 0, 'tea'], ['Bo', 1, 'beer'], ['Cem', 2, 'wine']];
  const line = { back: 1, first: 2, ana: 0, other: 2 }[who], page = { back: 0, first: 1, ana: 0, other: 1 }[who], here = who === 'back' || who === 'ana', known = who === 'first' || who === 'ana';
  const copy = list[line][2], heart = book[page][2], both = here ? copy : heart, right = { back: 'cola', first: 'beer', ana: had, other: null }[who];
  const rows = [['copy the list', copy, ink.list], ['ask the book', heart, ink.book], ['list, else book', both, ink.both]], changed = who === 'ana' && had !== 'tea';
  return <FlowLab id="icl-ask-lab" label="Who can answer from the list, who from the book?">
    <Canvas label={`Tonight’s list: Ana ${had}, a stranger cola, Cem wine. The book: Ana tea, Bo beer, Cem wine. At the counter: ${guests[who]}. Copying says ${copy}, the book says ${heart}, both together say ${both}.`} height={166} max={330} fit>
      {E => { const half = E / 2; return <g>
        <T x={2} y={10} a="start" c={ink.list} b>tonight’s list</T><T x={half + 6} y={10} a="start" c={ink.book} b>the book</T>
        {list.map(([name, look, drink], i) => <g key={name}><R x={2} y={16 + 21 * i} w={half - 8} h={20} c={i === line ? ink.list : 'none'} dash={here ? undefined : '3 3'} /><Face x={13} y={26.5 + 21 * i} look={look} r={6} /><T x={25} y={30 + 21 * i} a="start">{name === 'a stranger' ? `?: ${drink}` : `${name}: ${drink}`}</T></g>)}
        {book.map(([name, look, drink], i) => <g key={name}><R x={half + 6} y={16 + 21 * i} w={half - 8} h={20} c={i === page ? ink.book : 'none'} dash={known ? undefined : '3 3'} /><Face x={half + 17} y={26.5 + 21 * i} look={look} r={6} /><T x={half + 29} y={30 + 21 * i} a="start">{`${name}: ${drink}`}</T></g>)}
        <L plain c={ink.axis} p={[[2, 88], [E - 2, 88]]} />
        <Face x={12} y={104} look={{ back: 4, first: 1, ana: 0, other: 3 }[who]} r={7} c={ink.text} /><T x={26} y={108} a="start" c={ink.text}>{`${guests[who]}: ?`}</T>
        {rows.map(([name, says, c], i) => { const y = 128 + 16 * i; return <g key={name}><T x={2} y={y} a="start" c={c}>{name}</T><T x={106} y={y} a="start" c={ink.text}>{`“${says}”`}</T><T x={E - 2} y={y} a="end" c={right && says === right ? ink.text : ink.muted}>{right ? (says === right ? 'right' : 'wrong') : 'a guess'}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'solid frame: the right person', line: true, c: ink.neutral }, { name: 'dashed frame: only the most similar one', line: true, dash: '3 3', c: ink.neutral }]} />
    <FlowControls><FlowChoice label="At the counter" options={Object.entries(guests)} value={who} onChange={setWho} /><FlowChoice label="Ana had tonight" options={[['tea', 'tea, her usual'], ['juice', 'juice']]} value={had} onChange={setHad} /></FlowControls>
    <FlowReadout>{who === 'back' ? <>The reading <strong>new guest</strong>. Only the list can know him.</> : who === 'first' ? <>The reading <strong>the usual</strong>. Only the book knows his drink. Copying takes a look-alike’s.</> : who === 'other' ? <>Nobody can know. He is neither on the list nor in the book.</> : changed ? <>The reading <strong>changed order</strong>. List and book disagree. Which one should win depends on the town.</> : <>The reading <strong>returning regular</strong>. List and book agree, so a right answer proves nothing.</>}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------- the race */

const many = v => Math.round(v).toLocaleString('en-US');
export function RaceLab() {
  const [size, setSize] = useState(12), [p, setP] = useState(0.5), [sharp, setSharp] = useState(-6), C = 2 ** size;
  const rows = useMemo(() => race(p, C, sharp), [p, C, sharp]), thin = rows.filter((_, i) => i % 7 === 0 || i === rows.length - 1);
  const top = rows.reduce((best, r) => (r.use - r.memory > best.use - best.memory ? r : best), rows[0]), lead = top.use - top.memory, high = Math.max(4, ...rows.map(r => Math.max(r.use, r.memory)));
  const round = v => (v < 1000 ? many(v) : many(Number(v.toPrecision(2))));
  return <FlowLab id="icl-race-lab" label="Which is learned first, the use of the list or the usuals?">
    <Canvas label={`${many(C)} regulars. At the end of ten million visits the list counts ${fixed(rows.at(-1).use, 1)} and memory ${fixed(rows.at(-1).memory, 1)}. Largest lead of the list: ${fixed(Math.max(0, lead), 1)}.`} height={150} max={330} fit>
      {E => { const x = v => 24 + Math.log10(Math.max(v, 1)) / 7 * (E - 32), y = v => 118 - Math.max(0, v) / high * 100; return <g>
        <T x={2} y={10} a="start">strength of the answer</T><L plain c={ink.axis} p={[[24, 16], [24, 118], [E - 8, 118]]} />
        {[0, Math.floor(high / 2), Math.floor(high)].map(v => <T key={v} x={19} y={y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.book} sw={2.6} p={thin.map(r => [x(r.visits), y(r.memory)])} /><L plain c={ink.list} sw={2.6} dash="8 3" p={thin.map(r => [x(r.visits), y(r.use)])} />
        <T x={24} y={131}>1</T><T x={x(1000)} y={131}>1,000</T><T x={E - 4} y={131} a="end">10 million</T><T x={E / 2} y={146}>visits</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'using the list', line: true, dash: '8 3', c: ink.list }, { name: 'knowing one regular’s usual', line: true, c: ink.book }]} />
    <FlowControls>
      <FlowSlider name="Regulars" value={size} min={6} max={14} step={1} onChange={setSize} format={v => many(2 ** v)} />
      <FlowSlider name="Chance of a second round" value={p} min={0} max={1} step={0.1} onChange={setP} format={v => fixed(v, 1)} />
      <FlowChoice label="Finding the right line" options={[[-6, 'must be learned first'], [20, 'works from the start']]} value={sharp} onChange={setSharp} />
    </FlowControls>
    <FlowReadout>{lead > 0.05 ? <>The list gets ahead. Its largest lead is <strong>{fixed(lead, 1)}</strong>, after about {round(top.visits)} visits.</> : p === 0 ? <>Without second rounds the list is <strong>never used</strong>: it never helps.</> : <>The list <strong>never gets ahead</strong> in ten million visits. Memory answers first.</>}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------- step through training */

const towns = { A: '1,024 regulars', B: '4,096', C: '16,384', H: 'few come often', D: 'no 2nd rounds', E: 'few 2nd rounds', F: '1 in 5 changes', G: 'drawn afresh' };
const full = { A: '1,024 regulars', B: '4,096 regulars', C: '16,384 regulars', H: '4,096 regulars, few come often', D: '4,096 regulars, no second rounds', E: '4,096 regulars, few second rounds', F: '4,096 regulars, one order in five changes', G: '4,096 regulars, drinks drawn afresh' };
const readings = [['new', 'new guest', ink.list], ['returning', 'returning', ink.both], ['empty', 'empty list', ink.book], ['usual', 'the usual', ink.book], ['tonight', 'tonight’s', ink.list], ['habit', 'habit', ink.book]];
export function TrainLab() {
  const [town, setTown] = useState('B'), [mark, setMark] = useState(18), arm = results.arms[town], step = arm.steps[mark];
  const of = key => arm[key].map(row => row[mark] / 100), avg = v => v.reduce((a, b) => a + b, 0) / v.length;
  return <FlowLab id="icl-train-lab" label="What can the networks do at each point of their training?">
    <Canvas label={`${full[town]}, step ${step}. ${readings.map(([key, name]) => `${name}: ${fixed(avg(of(key)), 2)}`).join('; ')}.`} height={150} max={330} fit>
      {E => { const x0 = 72, w = E - x0 - 36; return <g>{readings.map(([key, name, c], i) => { const y = 4 + 19 * i + (i > 3 ? 18 : 0), v = of(key); return <g key={key}>
        <T x={2} y={y + 10} a="start">{name}</T><R x={x0} y={y} w={w} h={13} c={ink.axis} r={0} /><R x={x0} y={y} w={w * avg(v)} h={13} c="none" r={0} fill={c} o={0.55} />{v.map((q, j) => <Mark key={j} x={x0 + w * q} y={y + 6.5} size={2} c={ink.text} />)}
        <L plain c={ink.line} dash="2 3" p={[[x0 + w / 8, y - 2], [x0 + w / 8, y + 15]]} /><T x={E - 2} y={y + 10} a="end" c={ink.text}>{fixed(avg(v), 2)}</T></g>; })}
        <T x={2} y={93} a="start" c={ink.text}>a regular changed the order:</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one network', shape: 'circle', c: ink.text }, { name: 'guessing', line: true, dash: '2 3', c: ink.line }]} />
    <FlowControls><FlowChoice label="Town" options={Object.entries(towns)} value={town} onChange={setTown} /><FlowSlider name="Training step" value={mark} min={0} max={arm.steps.length - 1} step={1} onChange={setMark} format={i => many(arm.steps[i])} /></FlowControls>
    <FlowReadout>Step <strong>{many(step)}</strong>: new guests <strong>{fixed(avg(of('new')), 2)}</strong>, returning <strong>{fixed(avg(of('returning')), 2)}</strong>, empty list <strong>{fixed(avg(of('empty')), 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------- what kind of evening */

export function KindLab() {
  const [orders, setOrders] = useState([1]), now = evening(orders), next = [evening([...orders, 1]).beer, evening([...orders, 0]).beer], average = now.beer * next[0] + (1 - now.beer) * next[1], full = orders.length >= 10;
  const rows = [['match night', now.belief, ink.both], ['next: beer', now.beer, ink.list]];
  return <FlowLab id="icl-kind-lab" label="What kind of evening is it, and what will be ordered next?">
    <Canvas label={`Orders so far: ${orders.map(o => (o ? 'beer' : 'tea')).join(', ') || 'none'}. Match night ${fixed(now.belief, 3)}, next one beer ${fixed(now.beer, 3)}.`} height={88} max={330} fit>
      {E => { const x0 = 80, w = E - x0 - 36; return <g><T x={2} y={12} a="start">so far</T>{orders.map((o, i) => <T key={i} x={x0 + 6 + 11.5 * i} y={12} c={o ? ink.list : ink.neutral} b>{o ? 'B' : 'T'}</T>)}{!orders.length && <T x={x0} y={12} a="start">nothing</T>}
        {rows.map(([name, v, c], i) => <g key={name}><T x={2} y={38 + 24 * i} a="start">{name}</T><R x={x0} y={28 + 24 * i} w={w} h={13} c={ink.axis} r={0} /><R x={x0} y={28 + 24 * i} w={w * v} h={13} c="none" r={0} fill={c} /><T x={E - 2} y={38 + 24 * i} a="end" c={ink.text}>{fixed(v, 2)}</T></g>)}
        {[0.25, 0.75].map(v => <L key={v} plain c={ink.text} dash="3 2" p={[[x0 + w * v, 49], [x0 + w * v, 72]]} />)}<T x={x0 + w * 0.25} y={84}>.25</T><T x={x0 + w * 0.75} y={84}>.75</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'B beer, T tea', shape: 'square', c: ink.list }, { name: 'the forecast cannot leave this range', line: true, dash: '3 2', c: ink.text }]} />
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Next order"><span className="flow-choice-label">Somebody orders</span><button type="button" disabled={full} onClick={() => setOrders([...orders, 1])}>beer</button><button type="button" disabled={full} onClick={() => setOrders([...orders, 0])}>tea</button><button type="button" disabled={!orders.length} onClick={() => setOrders(orders.slice(0, -1))}>one back</button></div>
    </FlowControls>
    <FlowReadout>The next order is beer with chance <strong>{fixed(now.beer, 3)}</strong>. Then the forecast will be {fixed(next[0], 3)} after a beer or {fixed(next[1], 3)} after a tea: on average <strong>{fixed(average, 3)}</strong>, the same as now.</FlowReadout>
  </FlowLab>;
}
