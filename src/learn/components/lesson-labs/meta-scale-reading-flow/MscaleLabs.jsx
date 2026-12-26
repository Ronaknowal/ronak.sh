import { useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, T, Tc, fixed, ink } from './MscaleShared.jsx';
import {
  OPENING, exactBest, kindsSentence, kindsState, listRule, moneySentence, moneyState, pullTowards,
  readingsAlone, summary, typicalMiss, varPace, varSet, world,
} from '../../../data/meta-scale-model.js';
import results from '../../../data/meta-scale-results.js';

/* Labs of the lesson Meta-Learning at Scale & Scaling Laws.
 * Each one shows a result before anything is touched; none asks for a guess.
 * What the two data labs say in each state is written in meta-scale-model.js,
 * so that check_claims.py can read every state. */

const NOTCHES = world.notches;
const cm = v => `${fixed(v, 1)} cm`;
const Say = ({ parts }) => parts.map(([text, bold], i) => (bold ? <strong key={i}>{text}</strong> : <span key={i}>{text}</span>));

/* ------------------------------------------------- 1. one table, three pushes */

const { cloths: CLOTHS, notches: PUSHED, wobble: WOBBLE, low: LOW, top: TOP } = OPENING;
/* The drawing, in units: its height, and where the lowest and highest reading sit. */
const TABLE_H = 146, Y_LOW = 106, Y_TOP = 26;
const KEY_STEPS = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 50, PageDown: -50 };

export function OneTableLab() {
  const [cloth, setCloth] = useState(0);
  const [moved, setMoved] = useState(null);
  const [focused, setFocused] = useState(null);
  const box = useRef(null);
  const truth = CLOTHS[cloth];
  const start = PUSHED.map((n, i) => truth.pace * n + truth.set + WOBBLE[i]);
  const places = moved ?? start;
  const readings = PUSHED.map((n, i) => [n, places[i]]);
  const s = summary(readings);

  const lines = {
    'readings alone': readingsAlone(s),
    'the pull': pullTowards(s, [world.muPace, 0], [varPace, varSet]),
    'the list rule': listRule(s, results.labLines),
    'the exact best': exactBest(s),
  };
  const colour = {
    'readings alone': ink.alone, 'the pull': ink.pull,
    'the list rule': ink.list, 'the exact best': ink.ceiling,
  };

  /* Each reading moves only itself: the index comes from the mark that was touched. */
  const place = (index, value) => {
    const next = [...places];
    next[index] = Math.round(Math.max(LOW, Math.min(TOP, value)));
    setMoved(next);
  };
  const fromPointer = (index, event) => {
    const svg = box.current?.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const unit = ((event.clientY - rect.top) / rect.height) * TABLE_H;
    place(index, LOW + ((Y_LOW - unit) / (Y_LOW - Y_TOP)) * (TOP - LOW));
  };
  const fromKey = (index, event) => {
    const step = KEY_STEPS[event.key];
    if (step) place(index, places[index] + step);
    else if (event.key === 'Home') place(index, LOW);
    else if (event.key === 'End') place(index, TOP);
    else return;
    event.preventDefault();
  };

  return <FlowLab id="one-table-lab" label="One table, three pushes"
    note={`In this lab the pull is told the trade’s true average and spread, and the list rule holds a notebook of only ${results.labTables} past tables, so its numbers are not those of the tables on this page.`}>
    <div ref={box}>
      <Canvas label="Four rules reading the same three pushes" height={TABLE_H} max={320} fit>
        {E => {
          const x = v => 34 + ((v - 0.3) / 6.4) * (E - 44);
          const y = v => Y_LOW - ((v - LOW) / (TOP - LOW)) * (Y_LOW - Y_TOP);
          return <g>
            <L plain c={ink.axis} sw={1.2} p={[[34, y(0)], [E - 10, y(0)]]} />
            {NOTCHES.map(n => <g key={n}>
              <L plain dash="2 3" c={ink.axis} sw={0.8} p={[[x(n), y(LOW)], [x(n), y(TOP)]]} />
              <T x={x(n)} y={Y_LOW + 22} c={ink.muted}>{n}</T>
            </g>)}
            <T x={(34 + E - 10) / 2} y={Y_LOW + 35} c={ink.neutral}>push, notch on the tester</T>
            <T x={6} y={12} a="start" c={ink.neutral}>centimetres past the blue spot</T>
            <L plain c={ink.truth} sw={2.4}
              p={[[x(0.4), y(truth.pace * 0.4 + truth.set)], [x(6.4), y(truth.pace * 6.4 + truth.set)]]} />
            {Object.entries(lines).map(([name, line]) => line && <L key={name} plain dash="5 4" sw={1.8}
              c={colour[name]}
              p={[[x(0.4), y(line[0] * 0.4 + line[1])], [x(6.4), y(line[0] * 6.4 + line[1])]]} />)}
            {readings.map(([n, value], i) => <g key={i} data-reading={i} role="slider" tabIndex={0}
              aria-label={`Reading at notch ${n}`} aria-orientation="vertical"
              aria-valuemin={LOW} aria-valuemax={TOP} aria-valuenow={value}
              aria-valuetext={`${value} centimetres`}
              onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); fromPointer(i, e); }}
              onPointerMove={e => { if (e.buttons && e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(i, e); }}
              onKeyDown={e => fromKey(i, e)}
              onFocus={() => setFocused(i)} onBlur={() => setFocused(null)}
              style={{ cursor: 'ns-resize', touchAction: 'none', outline: 'none' }}>
              {focused === i && <C x={x(n)} y={y(value)} r={8.4} c={ink.alone} fill="none" sw={2} />}
              <Mark x={x(n)} y={y(value)} shape="circle" c={ink.text} size={5} />
            </g>)}
          </g>;
        }}
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="The cloth on the table" value={cloth} onChange={next => { setCloth(next); setMoved(null); }}
        options={CLOTHS.map((c, i) => [i, c.name])} />
      <div className="flow-choice" role="group" aria-label="Readings">
        <button type="button" onClick={() => setMoved(null)}>Put the readings back</button>
      </div>
    </FlowControls>
    <FlowReadout>
      Typical miss against this table&apos;s line:{' '}
      {Object.entries(lines).map(([name, line], i) => <span key={name}>
        {i ? ' · ' : ''}<strong style={{ color: colour[name] }}>{name.replace('the ', '')}</strong>{' '}
        {line ? cm(typicalMiss(line, [truth.pace, truth.set])) : '—'}
      </span>)}.
    </FlowReadout>
    <Key items={[{ name: 'the table\u2019s true line', c: ink.truth, line: true },
      { name: 'a reading: drag it, or use the arrow keys', shape: 'circle', c: ink.text },
      { name: 'readings alone', c: ink.alone, line: true, dash: '5 4' },
      { name: 'the pull', c: ink.pull, line: true, dash: '5 4' },
      { name: 'the list rule', c: ink.list, line: true, dash: '5 4' },
      { name: 'the exact best', c: ink.ceiling, line: true, dash: '5 4' }]} />
  </FlowLab>;
}

/* ----------------------------------------------------- 2. turn the bolts down */

const KIND_RULES = ['the careful pull', 'the pull', 'the list rule', 'two pulls'];
const KINDS_TOP = 80;

export function KindsLab() {
  const rows = results.variety['two clouds'];
  const vs = Object.keys(rows).map(Number).sort((a, b) => a - b);
  const [i, setI] = useState(Math.max(0, vs.indexOf(4)));
  const V = vs[i];
  const cell = rows[V];
  const state = kindsState(results, V);
  return <FlowLab id="kinds-lab" label="Turn the bolts down">
    <Canvas label="Every notebook at the chosen number of kinds" height={164} max={300} fit>
      {E => {
        const y = v => 120 - (Math.min(v, KINDS_TOP) / KINDS_TOP) * 96;
        const col = KIND_RULES.map((_, j) => 78 + j * ((E - 104) / (KIND_RULES.length - 1)));
        return <g>
          <L plain c={ink.alone} sw={1.8} dash="6 4" p={[[48, y(state.alone)], [E - 10, y(state.alone)]]} />
          <L plain c={ink.alone} sw={1.8} dash="1.5 3" p={[[48, y(state.limit)], [E - 10, y(state.limit)]]} />
          <L plain c={ink.ceiling} sw={1.4} dash="2 4" p={[[48, y(results.ceilingAt3)], [E - 10, y(results.ceilingAt3)]]} />
          {[0, 20, 40, 60, 80].map(v => <g key={v}>
            <L plain c={ink.axis} sw={1} p={[[46, y(v)], [48, y(v)]]} />
            <T x={44} y={y(v) + 3.4} a="end" c={ink.muted}>{v}</T>
          </g>)}
          <T x={4} y={10} a="start" c={ink.neutral}>typical miss, cm</T>
          {KIND_RULES.map((rule, j) => <g key={rule}>
            {cell[rule].per.map((m, k) => <Mark key={k} x={col[j] + (k % 7) * 1.3 - 4} y={y(m)}
              shape={m > KINDS_TOP ? 'triangle' : cell.oneSort[k] ? 'cross' : 'circle'}
              c={cell.oneSort[k] ? ink.wrong : ink.pull} size={m > KINDS_TOP ? 2.4 : 1.8} hollow />)}
            <L plain c={ink.list} sw={2.4} p={[[col[j] - 7, y(cell[rule].median)], [col[j] + 7, y(cell[rule].median)]]} />
            <Tc x={col[j]} y={j % 2 ? 148 : 135} hi={E - 2} lo={48} c={ink.neutral}>{rule.replace('the ', '')}</Tc>
          </g>)}
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Kinds of task in the notebook:" value={i} onChange={setI}
        min={0} max={vs.length - 1} step={1} format={() => String(V)} />
    </FlowControls>
    <FlowReadout><Say parts={kindsSentence(state)} /></FlowReadout>
    <Key items={[{ name: 'one notebook holding both sorts of cloth', shape: 'circle', c: ink.pull, hollow: true },
      { name: 'one notebook whose bolts were all laid the same way', shape: 'cross', c: ink.wrong },
      { name: `a notebook above ${KINDS_TOP} cm, drawn at the top edge in its own colour`, shape: 'triangle', c: ink.neutral, hollow: true },
      { name: 'the median over notebooks', c: ink.list, line: true },
      { name: `plain readings alone, ${cm(state.alone)}`, c: ink.alone, line: true, dash: '6 4' },
      { name: `the limit: readings alone at its best, ${cm(state.limit)}`, c: ink.alone, line: true, dash: '1.5 3' },
      { name: `the ceiling, ${cm(results.ceilingAt3)}`, c: ink.ceiling, line: true, dash: '2 4' }]} />
  </FlowLab>;
}

/* --------------------------------------------------------- 3. spend the evening */

const MONEY_TOP = 26;

export function MoneyLab() {
  const { futures, sizes } = results.money.bill;
  const [fi, setFi] = useState(futures.indexOf(250) >= 0 ? futures.indexOf(250) : 0);
  const [ni, setNi] = useState(sizes.indexOf(64) >= 0 ? sizes.indexOf(64) : 0);
  const future = futures[fi], tables = sizes[ni];
  const state = moneyState(results, future, tables);
  const row = sizes.map(n => moneyState(results, future, n));
  const drawn = st => st.miss !== null && !st.noRule;
  return <FlowLab id="money-lab" label="Spend the evening">
    <Canvas label="What one bill buys at each size of notebook" height={150} max={300} fit>
      {E => {
        const x = j => 56 + (j / (sizes.length - 1)) * (E - 74);
        const y = v => 116 - (Math.min(v, MONEY_TOP) / MONEY_TOP) * 90;
        const curve = row.map((st, j) => (drawn(st) ? [x(j), y(st.miss)] : null)).filter(Boolean);
        const bestAt = sizes.indexOf(state.best.tables);
        return <g>
          {[0, 5, 10, 15, 20, 25].map(v => <g key={v}>
            <L plain c={ink.axis} sw={1} p={[[42, y(v)], [44, y(v)]]} />
            <T x={40} y={y(v) + 3.4} a="end" c={ink.muted}>{v}</T>
          </g>)}
          <T x={4} y={10} a="start" c={ink.neutral}>typical miss, cm</T>
          {sizes.map((n, j) => <T key={n} x={x(j)} y={130} c={ink.muted}>{n}</T>)}
          <T x={(56 + E - 18) / 2} y={143} c={ink.neutral}>past tables in the notebook</T>
          {curve.length > 1 && <L plain c={ink.alone} sw={2.2} p={curve} />}
          {row.map((st, j) => drawn(st) && <Mark key={j} x={x(j)} y={y(st.miss)} shape="circle" c={ink.alone} size={2.2} />)}
          <Mark x={x(bestAt)} y={y(state.best.miss)} shape="diamond" c={ink.reader} size={4.6} />
          {drawn(state) && <Mark x={x(ni)} y={y(state.miss)} shape="circle" c={ink.text} size={3.4} hollow />}
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Tables still to come:" value={fi} onChange={setFi}
        min={0} max={futures.length - 1} step={1} format={() => String(future)} />
      <FlowSlider name="Past tables in the notebook:" value={ni} onChange={setNi}
        min={0} max={sizes.length - 1} step={1} format={() => String(tables)} />
    </FlowControls>
    <FlowReadout><Say parts={moneySentence(state)} /></FlowReadout>
    <Key items={[{ name: 'each size of notebook, with the most readings the rest of the bill pays for', shape: 'circle', c: ink.alone },
      { name: 'the split you chose', shape: 'circle', c: ink.text, hollow: true },
      { name: 'the best split at this many tables to come', shape: 'diamond', c: ink.reader }]} />
  </FlowLab>;
}
