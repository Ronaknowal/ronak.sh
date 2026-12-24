import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { crossing, pay, prices, usableCost, within } from '../../../data/text-to-image-systems-models.js';
import { Canvas, Key, L, Mark, R, T, Table, Waiting, ink, useSaved } from './T2iShared.jsx';

const pct = value => `${Math.round(100 * value)}%`;
/** A chance with one decimal; close to certain is not printed as certain. */
const chanceText = value => (value > 0.9995 ? '>99.9%' : `${(100 * value).toFixed(1)}%`);
const money = value => `$${value.toFixed(value < 1 ? 3 : 2)}`;

/* ------------------------------------------------------------ the dated table, one question at a time */

export function FactsTable() {
  const { data, error } = useSaved('facts.json'), [question, setQuestion] = useState(1);
  if (!data) return <section className="flow-lab" aria-label="Eight systems, one question at a time"><Waiting error={error} what="facts" /></section>;
  const rows = data.facts.filter(fact => fact.question === question);
  return <FlowLab id="t2i-facts" label="Eight systems, one question at a time">
    <FlowControls><FlowChoice label="Question" value={question} onChange={setQuestion} options={data.questions.map((_, i) => [i + 1, String(i + 1)])} /></FlowControls>
    <Table caption={<><strong>{question}. {data.questions[question - 1]}</strong> Read on 24 December 2026.</>} headings={['System', 'Answer', 'Evidence and source']}
      rows={rows.map(fact => [fact.system, fact.answer, <><span className="t2i-evidence">{fact.evidence}</span>: <a href={fact.url}>{fact.source}</a>{(fact.also ?? []).map(more => <span key={more.url}>; <a href={more.url}>{more.source}</a></span>)}</>])} />
  </FlowLab>;
}

/* ------------------------------------------------------------ cost of one usable picture */

const nice = value => [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find(top => top >= value) ?? value;
export function CostLab() {
  const [cheap, setCheap] = useState(0.4), [dear, setDear] = useState(0.8), [seconds, setSeconds] = useState(20);
  const a = usableCost(prices.cheap, cheap, seconds), b = usableCost(prices.dear, dear, seconds), meet = crossing(cheap, dear);
  const top = nice(Math.max(usableCost(prices.cheap, cheap, 120), usableCost(prices.dear, dear, 120)));
  const same = Math.abs(a - b) < 0.0005;
  return <FlowLab id="t2i-cost" label="When does the dearer picture become the cheaper result?">
    <Canvas label={`Cost of one usable picture against checking time from 0 to 120 seconds. At ${seconds} seconds the cheap setting costs ${money(a)} and the dear setting ${money(b)}.`} max={330} height={178}>
      {E => { const px = s => 50 + s / 120 * (E - 64), py = v => 138 - v / top * 118;
        return <g>
          {[0, top / 2, top].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[50, py(v)], [E - 14, py(v)]]} /><T x={38} y={py(v) + 3.6} a="end" c={ink.muted}>${Number(v.toFixed(2))}</T></g>)}
          {[0, 60, 120].map(s => <T key={s} x={px(s)} y={153} c={ink.muted}>{s}</T>)}
          <T x={(E + 36) / 2} y={170} c={ink.muted}>seconds to check one picture</T>
          <L plain c={ink.axis} dash="4 3" sw={1.2} p={[[px(seconds), 20], [px(seconds), 138]]} />
          <L plain c={ink.input} sw={2.4} dash="7 4" p={[[px(0), py(usableCost(prices.cheap, cheap, 0))], [px(120), py(usableCost(prices.cheap, cheap, 120))]]} />
          <L plain c={ink.fake} sw={2.4} p={[[px(0), py(usableCost(prices.dear, dear, 0))], [px(120), py(usableCost(prices.dear, dear, 120))]]} />
          <Mark x={px(seconds)} y={py(a)} c={ink.input} shape="square" size={4} /><Mark x={px(seconds)} y={py(b)} c={ink.fake} size={4.4} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: `cheap setting, $0.02 a picture: ${money(a)} per usable picture`, line: true, c: ink.input, dash: '7 4' }, { name: `dear setting, $0.20 a picture: ${money(b)} per usable picture`, line: true, c: ink.fake }]} />
    <FlowControls>
      <FlowSlider name="Usable share, cheap" value={cheap} min={0.1} max={1} step={0.05} onChange={setCheap} format={pct} />
      <FlowSlider name="Usable share, dear" value={dear} min={0.1} max={1} step={0.05} onChange={setDear} format={pct} />
      <FlowSlider name="Seconds to check" value={seconds} min={0} max={120} step={2} onChange={setSeconds} format={v => `${v} s`} />
    </FlowControls>
    <FlowReadout>Checking costs <strong>${(seconds * pay).toFixed(2)}</strong> a picture. {same ? <>Both settings cost the same per usable picture.</> : <>The <strong>{a < b ? 'cheap' : 'dear'} setting</strong> gives the cheaper usable picture.</>} {meet === null ? 'With these shares the order is the same for every checking time.' : <>The lines meet at <strong>{Math.round(meet)} seconds</strong>{meet > 120 ? ', beyond the drawing' : ''}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ unequal tries */

export function TriesLab() {
  const [pa, setPa] = useState(0.4), [ta, setTa] = useState(4), [pb, setPb] = useState(0.8), [tb, setTb] = useState(1);
  const rows = [['A', pa, ta, within(pa, ta), ink.input], ['B', pb, tb, within(pb, tb), ink.fake]], gap = rows[0][3] - rows[1][3];
  const better = pa === pb ? null : pa > pb ? 'A' : 'B', ahead = Math.abs(gap) < 1e-9 ? null : gap > 0 ? 'A' : 'B', close = chanceText(rows[0][3]) === chanceText(rows[1][3]);
  return <FlowLab id="t2i-tries" label="Can the weaker system win because it had more tries?">
    <Canvas label={rows.map(([name, p, t, chance]) => `System ${name}: ${t} ${t === 1 ? 'try' : 'tries'}, usable share ${pct(p)}, chance of at least one usable picture ${chanceText(chance)}`).join('. ')} max={320} height={142}>
      {E => { const w = E - 60;
        return <g>{rows.map(([name, p, t, chance, c], i) => { const y = 6 + i * 70; return <g key={name}>
          <T x={6} y={y + 12} a="start" c={c} b>{name}</T>
          {Array.from({ length: 8 }, (_, j) => <R key={j} x={24 + j * 22} y={y} w={17} h={17} r={0} c={j < t ? c : '#3a3631'} fill={j < t ? c : 'none'} o={0.25} sw={j < t ? 1.6 : 1} />)}
          <R x={6} y={y + 28} w={w} h={16} c={ink.axis} r={0} sw={1} /><R x={6} y={y + 28} w={w * chance} h={16} c={c} fill={c} o={0.4} r={0} />
          <T x={E - 6} y={y + 39.6} a="end" c={ink.text}>{chanceText(chance)}</T></g>; })}</g>; }}
    </Canvas>
    <p className="t2i-caption-note">Filled squares are tries. The bar is the chance that at least one of them is usable.</p>
    <FlowControls>
      <FlowSlider name="Usable share of A" value={pa} min={0.1} max={0.9} step={0.05} onChange={setPa} format={pct} />
      <FlowSlider name="Tries for A" value={ta} min={1} max={8} step={1} onChange={setTa} format={String} />
      <FlowSlider name="Usable share of B" value={pb} min={0.1} max={0.9} step={0.05} onChange={setPb} format={pct} />
      <FlowSlider name="Tries for B" value={tb} min={1} max={8} step={1} onChange={setTb} format={String} />
    </FlowControls>
    <FlowReadout>{ahead ? <><strong>{ahead}</strong> is {close ? 'slightly ' : ''}more likely to have a usable picture to show</> : 'Both are equally likely to have a usable picture to show'}, {better === null ? 'and both make usable pictures equally often.' : ahead === better ? <>and {better} does make usable pictures more often.</> : <>but <strong>{better}</strong> makes usable pictures more often.</>}</FlowReadout>
  </FlowLab>;
}
