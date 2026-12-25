import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num } from './DtrShared.jsx';
import { Cards, Strip, cardGroups, cardKey, stripKey } from './DtrFigures.jsx';
import { ACTIONS, BEST, PLACES, count, evening, moving } from '../../../data/decision-transformer-model.js';
import { ASKS, curves } from '../../../data/decision-transformer-results.js';

/* Labs of the Decision Transformer lesson. */

const share = (n, d) => `${n} of ${d}`;
export function CountLab() {
  const [ask, setAsk] = useState(3), [rested, setRested] = useState(4), [flat, setFlat] = useState('no');
  const x = count(ask, rested, flat === 'yes'), names = ['play', 'rest', 'on'];
  return <FlowLab id="dtr-count-lab" label="Which pages does a number pick out?">
    <Canvas label={`Asking for ${ask} picks out ${x.have} pages: ${names.map((n, a) => `${n} ${x.row[a]}`).join(', ')}.`} height={96} max={280}>
      {E => <Cards E={E} groups={cardGroups(x.pages)} ask={ask} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Ask for" value={ask} onChange={setAsk} options={[[3, '3'], [6, '6'], [9, '9'], [30, '30']]} />
      <FlowSlider name="Pages that rested first" value={rested} onChange={setRested} min={0} max={24} step={1} format={String} />
      <FlowChoice label="Coins" value={flat} onChange={setFlat} options={[['no', 'as written'], ['yes', '3 on every page']]} />
    </FlowControls>
    <FlowReadout>{x.have ? <>Picked out: <strong>{x.have} {x.have === 1 ? 'page' : 'pages'}</strong>: {names.map((n, a) => <span key={n}>{a ? ', ' : ''}{n} {share(x.row[a], x.have)} ({fixed(100 * x.row[a] / x.have, 0)}%)</span>)}.</> : <><strong>No page</strong> has {ask} coins, so there is nothing to count.</>} In the whole notebook: {names.map((n, a) => `${n} ${fixed(100 * x.all[a] / (60 + rested), 0)}%`).join(', ')}.</FlowReadout>
    <Key items={cardKey} />
  </FlowLab>;
}

export function AskLab() {
  const [street, setStreet] = useState('steady'), [book, setBook] = useState('whole'), [ask, setAsk] = useState(21), [sees, setSees] = useState('now');
  const x = useMemo(() => evening(book, street === 'lucky', ask, sees), [street, book, ask, sees]);
  return <FlowLab id="dtr-ask-lab" label="What do you receive for what you ask?">
    <Canvas label={`Asked for ${ask}. ${x.steps.map((s, t) => `Half-hour ${t}: ${PLACES[s.place]}, ${ACTIONS[s.action]}`).join('. ')}. Received on average ${fixed(x.received, 1)}.`} height={102} max={300}>
      {E => <Strip E={E} y={2} steps={x.steps} numbers={x.steps.map(s => num(s.ask))} numbersName="asked" />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Ask for" value={ask} onChange={setAsk} min={0} max={60} step={3} format={String} />
      <FlowChoice label="Street" value={street} onChange={setStreet} options={[['steady', 'steady'], ['lucky', 'lucky']]} />
      <FlowChoice label="Notebook" value={book} onChange={setBook} options={[['whole', 'whole'], ['halves', 'halves']]} />
      <FlowChoice label="Looks at" value={sees} onChange={setSees} options={[['now', 'place, time, number'], ['history', 'everything so far']]} />
    </FlowControls>
    <FlowReadout>Asked <strong>{ask}</strong>, received on average <strong>{fixed(x.received, 1)}</strong>.{x.filled && <> No page has {ask}, so the pages with the nearest number answer.</>}{street === 'lucky' && x.steps.some(s => s.place === 2 && s.action === 0) && <> The drawing shows an evening without a lucky coin.</>}</FlowReadout>
    <Key items={stripKey} />
  </FlowLab>;
}

export function TokenLab() {
  const [t, setT] = useState(3), [ask, setAsk] = useState(21), [gamma, setGamma] = useState(1);
  const numbers = moving(ask, gamma), show = v => num(v, 1), from = Math.max(0, t - 2);
  return <FlowLab id="dtr-token-lab" label="What stands before the choice?" note="The coins and actions are always those of the best evening, whatever you ask for. Ask for 3 and the number falls below 0, because more comes in than was asked for.">
    <Canvas label={`Before the choice of half-hour ${t} the network sees ${3 * t + 2} tokens. The number asked for is now ${show(numbers[t])}.`} height={146} max={290}>
      {E => { const x0 = 26, gap = 14, w = (E - x0 - 4 - 2 * gap) / 3, x = i => x0 + i * (w + gap); return <g>
        {['number', 'state', 'action'].map((name, i) => <T key={name} x={x(i) + w / 2} y={11} c={[ink.ask, ink.state, ink.got][i]}>{name}</T>)}
        {Array.from({ length: t - from + 1 }, (_, r) => from + r).map((k, r) => { const y = 18 + r * 32, cells = [show(numbers[k]), PLACES[BEST[k].place], k < t ? ACTIONS[BEST[k].action] : '?']; return <g key={k}>
          <T x={10} y={y + 16} c={ink.muted}>{k}</T>
          {cells.map((text, i) => <g key={i}><R x={x(i)} y={y} w={w} h={24} c={[ink.ask, ink.state, ink.got][i]} fill={ink.fill} dash={text === '?' ? '4 3' : undefined} /><T x={x(i) + w / 2} y={y + 16} c={ink.text}>{text}</T></g>)}
        </g>; })}
        <T x={2} y={18 + (t - from + 1) * 32 + 10} a="start" c={ink.muted}>{from ? `and ${3 * from} tokens before these` : 'from the start of the evening'}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Half-hour" value={t} onChange={setT} min={0} max={7} step={1} format={String} />
      <FlowSlider name="Asked at the start" value={ask} onChange={setAsk} min={3} max={30} step={3} format={String} />
      <FlowChoice label="Discount" value={gamma} onChange={setGamma} options={[[1, 'γ = 1'], [0.9, 'γ = 0.9']]} />
    </FlowControls>
    <FlowReadout><strong>{3 * t + 2} tokens</strong> before the choice in half-hour {t}. Coins so far: {BEST.slice(0, t).reduce((s, b) => s + b.coins, 0)}. The number is now <strong>{show(numbers[t])}</strong>.</FlowReadout>
  </FlowLab>;
}

const notebooks = [['steady-whole', 'steady, whole'], ['lucky-whole', 'lucky, whole'], ['few-lucky', 'few lucky pages'], ['steady-halves', 'steady, halves'], ['poster', 'poster']];
export function CurveLab() {
  const [book, setBook] = useState('steady-halves'), [run, setRun] = useState(1);
  const all = curves[book], r = all[Math.min(run, all.length) - 1];
  const asked = book === 'steady-halves' ? 21 : r.asked, got = book === 'steady-halves' ? [r.number, r.past].map(v => v[ASKS.indexOf(21)]) : [r.gotNumber, r.gotPast];
  const pick = value => { setBook(value); setRun(1); };
  return <FlowLab id="dtr-curve-lab" label="Asked and received, run by run" note="The numbers asked stand at equal distances, although 30 and 60 are further apart than the others. Each network has its chosen setting; another setting can give other curves.">
    <Canvas label={`Run ${run}. Asked ${ASKS.join(', ')}. Number network received ${r.number.map(v => fixed(v, 1)).join(', ')}. Transformer received ${r.past.map(v => fixed(v, 1)).join(', ')}.`} height={184} max={300}>
      {E => { const x0 = 26, x1 = E - 12, y0 = 22, y1 = 148, xs = i => x0 + (i / (ASKS.length - 1)) * (x1 - x0), ys = v => y1 - (v / 22) * (y1 - y0); return <g>
        <T x={2} y={11} a="start" c={ink.muted}>received</T><T x={x1 + 8} y={y1 + 28} a="end" c={ink.muted}>asked</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 6, 12, 18].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        {ASKS.map((a, i) => <T key={a} x={xs(i)} y={y1 + 14} c={ink.muted}>{a}</T>)}
        <L plain c={ink.muted} dash="3 4" p={[[xs(0), ys(0)], [xs(7), ys(21)]]} />
        <L plain c={ink.ask} sw={2.4} p={r.number.map((v, i) => [xs(i), ys(v)])} /><L plain c={ink.got} sw={2.4} dash="6 4" p={r.past.map((v, i) => [xs(i), ys(v)])} />
        {r.number.map((v, i) => <Mark key={`n${i}`} x={xs(i)} y={ys(v)} shape="square" c={ink.ask} size={3.4} />)}{r.past.map((v, i) => <Mark key={`t${i}`} x={xs(i)} y={ys(v)} c={ink.got} size={3.6} hollow />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <label className="dtr-pick">Notebook<select value={book} onChange={e => pick(e.target.value)}>{notebooks.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
      <FlowSlider name="Run" value={run} onChange={setRun} min={1} max={all.length} step={1} format={v => `${v} of ${all.length}`} />
    </FlowControls>
    <FlowReadout>Highest number in this notebook: <strong>{r.highest}</strong>. Highest on at least five pages: {r.five}. Pages with 30 or more: {r.lucky}. Asked for {asked}, the number network received <strong>{fixed(got[0], 1)}</strong> and the transformer <strong>{fixed(got[1], 1)}</strong>.</FlowReadout>
    <Key items={[{ name: 'number network', shape: 'square', c: ink.ask }, { name: 'transformer', shape: 'circle', c: ink.got, hollow: true }, { name: 'received as asked', line: true, dash: '3 4', c: ink.muted }]} />
  </FlowLab>;
}
