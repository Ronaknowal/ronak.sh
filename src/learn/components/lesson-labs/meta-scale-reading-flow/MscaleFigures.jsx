/* Drawings for the lesson Meta-Learning at Scale & Scaling Laws.
 *
 * Every drawing works in units of a tenth of the label size (see MscaleShared),
 * so a label never falls below 12 CSS pixels however narrow the column is.
 * Colour keeps one meaning across the lesson, and every mark also differs in
 * shape, so nothing is told by hue alone.
 */
import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink, num } from './MscaleShared.jsx';

const NOTCHES = [1, 2, 3, 4, 5, 6];

/* ------------------------------------------------------------------ axes */

/** A linear or logarithmic map from data to units. */
const mapper = (lo, hi, from, to, log) => {
  const f = log ? Math.log : (v => v);
  const a = f(lo), b = f(hi);
  return v => from + ((f(v) - a) / (b - a)) * (to - from);
};

/** Axes with named ticks. `xt` and `yt` are [value, label] pairs. */
function Axes({ x0, x1, y0, y1, xt, yt, xname, yname, x, y }) {
  return <g>
    <L plain c={ink.axis} sw={1.2} p={[[x0, y0], [x1, y0]]} />
    <L plain c={ink.axis} sw={1.2} p={[[x0, y0], [x0, y1]]} />
    {xt.map(([v, label]) => <g key={`x${label}`}>
      <L plain c={ink.axis} sw={1.2} p={[[x(v), y0], [x(v), y0 + 2]]} />
      <T x={x(v)} y={y0 + 11} c={ink.muted}>{label}</T>
    </g>)}
    {yt.map(([v, label]) => <g key={`y${label}`}>
      <L plain c={ink.axis} sw={1.2} p={[[x0 - 2, y(v)], [x0, y(v)]]} />
      <T x={x0 - 4} y={y(v) + 3.4} a="end" c={ink.muted}>{label}</T>
    </g>)}
    <T x={(x0 + x1) / 2} y={y0 + 25} c={ink.neutral}>{xname}</T>
    <T x={x0 - 2} y={y1 - 6} a="start" c={ink.neutral}>{yname}</T>
  </g>;
}

/* ------------------------------------------------- 1. one table, one job */

/** The anatomy: a table's true line, three readings, a forecast, and the miss. */
export function TableFigure({ pace = 58, set = 60, readings, forecast }) {
  const shown = readings ?? [[1, 132], [3, 220], [6, 418]];
  const guess = forecast ?? [54, 74];
  const top = 470;
  return <Figure id="one-table">
    <Canvas label="One snooker table: its true line, three readings and a forecast" height={190} max={320}>
      {E => {
        const x = mapper(0, 6.6, 26, E - 10, false);
        const y = mapper(0, top, 150, 22, false);
        return <g>
          <Axes x0={26} x1={E - 10} y0={150} y1={22} x={x} y={y} xname="push, notch"
            yname="centimetres past the blue spot"
            xt={NOTCHES.map(n => [n, String(n)])}
            yt={[[0, '0'], [200, '200'], [400, '400']]} />
          {NOTCHES.map(n => <L key={n} plain dash="2 3" c={ink.axis} sw={0.8}
            p={[[x(n), y(0)], [x(n), y(top)]]} />)}
          <L plain c={ink.truth} sw={2}
            p={[[x(0.4), y(pace * 0.4 + set)], [x(6.4), y(pace * 6.4 + set)]]} />
          <L plain c={ink.alone} sw={2} dash="6 4"
            p={[[x(0.4), y(guess[0] * 0.4 + guess[1])], [x(6.4), y(guess[0] * 6.4 + guess[1])]]} />
          {shown.map(([n, place], i) => <Mark key={i} x={x(n)} y={y(place)} shape="circle" c={ink.alone} size={4} />)}
          {NOTCHES.map(n => {
            const a = y(pace * n + set), b = y(guess[0] * n + guess[1]);
            return <L key={`g${n}`} plain c={ink.wrong} sw={3} p={[[x(n) + 1.6, a], [x(n) + 1.6, b]]} />;
          })}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'the table\u2019s true line', c: ink.truth, line: true },
      { name: 'her forecast from three readings', c: ink.alone, line: true, dash: '6 4' },
      { name: 'a reading', shape: 'circle', c: ink.alone },
      { name: 'the gap at each notch, squared and averaged: the typical miss', c: ink.wrong, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------------ 2. the two prices */

/** The bill: the past is paid once, a reading on a new table at every table. */
export function BillFigure({ budget = 1536, rows }) {
  const shown = rows ?? [];
  return <Figure id="two-prices">
    <Canvas label="One bill, split three ways between the notebook and the readings on new tables" height={44 + 26 * shown.length} max={320}>
      {E => {
        const left = 74, right = E - 8;
        const w = v => ((right - left) * v) / budget;
        return <g>
          <T x={6} y={11} a="start" c={ink.muted}>still to come</T>
          {shown.map((r, i) => {
            const yTop = 20 + 26 * i;
            const past = 6 * r.tables, fresh = r.k * r.future;
            return <g key={i}>
              <T x={6} y={yTop + 11} a="start" c={ink.text}>{r.future.toLocaleString('en-GB')}</T>
              <R x={left} y={yTop} w={w(past)} h={13} c={ink.list} fill={ink.list} o={0.3} sw={1.4} />
              <R x={left + w(past)} y={yTop} w={w(fresh)} h={13} c={ink.alone} fill={ink.alone} o={0.3} sw={1.4} />
              <Tc x={left + w(past) / 2} y={yTop + 9.6} lo={left} hi={left + w(past)} c={ink.list}>{`${r.tables}`}</Tc>
              <Tc x={left + w(past) + w(fresh) / 2} y={yTop + 9.6} lo={left + w(past)} hi={right} c={ink.alone}>{`${r.k}`}</Tc>
            </g>;
          })}
          <T x={(left + right) / 2} y={30 + 26 * shown.length} c={ink.muted}>{`full width: ${budget.toLocaleString('en-GB')} readings`}</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'readings in the notebook, bought once: the number is how many past tables', c: ink.list, line: true },
      { name: 'readings on a new table, bought again at every table: the number is how many each', c: ink.alone, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------------ 3. the trade range */

/** What a kind is: bolts of cloth drawn by tables.py, and the ones she has.
 *  `bolts` is [[pace, set], ...]; the first `seen` are in her notebook and the
 *  last is the bolt on tomorrow's table. Both worlds use the same axes. */
export function TradeFigure({ bolts, seen = 6, oneCloud = false }) {
  if (!bolts) return null;
  const all = bolts.slice(0, -1), next = bolts[bolts.length - 1];
  const shape = set => (oneCloud ? 'circle' : set > 0 ? 'triangle' : 'diamond');
  return <Figure id={oneCloud ? 'trade-range-one-cloud' : 'trade-range'}>
    <Canvas label={oneCloud ? 'The trade range with one cloud of cloths, on the same axes'
      : 'The trade range: two clouds of cloths, and the bolts in her notebook'}
      height={196} max={300}>
      {E => {
        const x = mapper(42, 74, 38, E - 10, false);
        const y = mapper(-170, 170, 156, 22, false);
        return <g>
          <Axes x0={38} x1={E - 10} y0={156} y1={22} x={x} y={y}
            xname="pace, centimetres a notch" yname="set, centimetres"
            xt={[[48, '48'], [58, '58'], [68, '68']]}
            yt={[[-120, '\u2212120'], [-60, '\u221260'], [0, '0'], [60, '+60'], [120, '+120']]} />
          <L plain dash="3 4" c={ink.axis} sw={1} p={[[38, y(0)], [E - 10, y(0)]]} />
          {all.map(([pace, set], i) => <Mark key={i} x={x(pace)} y={y(set)} shape={shape(set)}
            c={i < seen ? ink.list : ink.muted} size={i < seen ? 3.6 : 2.4} hollow={i >= seen} />)}
          <Mark x={x(next[0])} y={y(next[1])} shape="cross" c={ink.alone} size={4.4} />
        </g>;
      }}
    </Canvas>
    <Key items={oneCloud ? [
      { name: 'a bolt of cloth: one cloud, no two sorts', shape: 'circle', c: ink.muted, hollow: true },
      { name: 'a bolt her notebook has seen', shape: 'circle', c: ink.list },
      { name: 'the bolt on tomorrow\u2019s table', shape: 'cross', c: ink.alone }] : [
      { name: 'nap laid up the table', shape: 'triangle', c: ink.muted, hollow: true },
      { name: 'nap laid down the table', shape: 'diamond', c: ink.muted, hollow: true },
      { name: 'a bolt her notebook has seen', shape: 'triangle', c: ink.list },
      { name: 'the bolt on tomorrow\u2019s table', shape: 'cross', c: ink.alone }]} />
  </Figure>;
}

/* ------------------------------------------- 4. the ceiling, against shots */

/** What each purchase can and cannot move. */
export function CeilingFigure({ rows }) {
  const data = rows ?? [];
  if (!data.length) return null;
  const top = Math.max(...data.map(r => r.alone ?? 0)) * 1.08;
  return <Figure id="ceiling">
    <Canvas label="Floors and ceiling against the number of readings on a new table" height={178} max={300}>
      {E => {
        const x = mapper(1, 12, 34, E - 12, true);
        const y = mapper(0, top, 138, 22, false);
        const line = key => data.filter(r => r[key] != null).map(r => [x(r.K), y(r[key])]);
        return <g>
          <Axes x0={34} x1={E - 12} y0={138} y1={22} x={x} y={y}
            xname="readings on the new table" yname="typical miss, cm"
            xt={[[1, '1'], [2, '2'], [3, '3'], [6, '6'], [12, '12']]}
            yt={[[0, '0'], [20, '20'], [40, '40'], [60, '60']].filter(([v]) => v < top)} />
          <L plain c={ink.alone} sw={2} p={line('alone')} />
          <L plain c={ink.pull} sw={2} p={line('pull')} />
          <L plain c={ink.ceiling} sw={2} dash="5 4" p={line('ceiling')} />
          {data.map(r => <Mark key={r.K} x={x(r.K)} y={y(r.ceiling)} shape="square" c={ink.ceiling} size={3} />)}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'readings alone, no past at all', c: ink.alone, line: true },
      { name: 'the pull, told the true trade', c: ink.pull, line: true },
      { name: 'the ceiling: nothing can go below it', c: ink.ceiling, line: true, dash: '5 4' }]} />
  </Figure>;
}

/* ----------------------------------------- 5. against the number of tables */

/** Rows are only worth what the kinds behind them are worth. */
export function TablesFigure({ rows, second, alone, limit, ceiling, rule = 'the list rule', other = 'the careful pull' }) {
  if (!rows) return null;
  const ns = Object.keys(rows).map(Number).sort((a, b) => a - b);
  const top = Math.max(alone, ...ns.map(n => rows[n][rule].mean)) * 1.06;
  return <Figure id="tables">
    <Canvas label="Typical miss against the number of past tables, with and without new kinds behind them" height={182} max={300}>
      {E => {
        const x = mapper(7, 300, 38, E - 10, true);
        const y = mapper(8, top, 142, 24, false);
        const line = (src, key) => ns.filter(n => src[n]).map(n => [x(n), y(src[n][key].mean)]);
        return <g>
          <Axes x0={38} x1={E - 10} y0={142} y1={24} x={x} y={y}
            xname="past tables in the notebook" yname="typical miss, cm"
            xt={ns.map(n => [n, String(n)])}
            yt={[[10, '10'], [14, '14'], [18, '18'], [22, '22']].filter(([v]) => v < top)} />
          <L plain c={ink.alone} sw={1.8} dash="6 4" p={[[38, y(alone)], [E - 10, y(alone)]]} />
          <Tc x={E - 12} y={y(alone) - 5} a="end" hi={E - 10} c={ink.alone}>readings alone</Tc>
          <L plain c={ink.alone} sw={1.8} dash="1.5 3" p={[[38, y(limit)], [E - 10, y(limit)]]} />
          <L plain c={ink.ceiling} sw={1.4} dash="2 4" p={[[38, y(ceiling)], [E - 10, y(ceiling)]]} />
          <Tc x={E - 12} y={y(ceiling) + 11} a="end" hi={E - 10} c={ink.ceiling}>the ceiling</Tc>
          <L plain c={ink.list} sw={2.2} p={line(rows, rule)} />
          <L plain c={ink.pull} sw={2} p={line(rows, other)} />
          {second && <>
            <L plain c={ink.list} sw={2.2} dash="4 3" p={line(second, rule)} />
            <L plain c={ink.pull} sw={2} dash="4 3" p={line(second, other)} />
          </>}
          {ns.map(n => <Mark key={n} x={x(n)} y={y(rows[n][rule].mean)} shape="circle" c={ink.list} size={2.6} />)}
          {second && ns.filter(n => second[n]).map(n => <Mark key={`s${n}`} x={x(n)}
            y={y(second[n][rule].mean)} shape="cross" c={ink.list} size={2.6} />)}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'the list rule, every table a new kind: solid line', shape: 'circle', c: ink.list },
      { name: 'the list rule, eight kinds however many tables: dashed line', shape: 'cross', c: ink.list },
      { name: 'the careful pull, every table a new kind', c: ink.pull, line: true },
      { name: 'the careful pull, eight kinds', c: ink.pull, line: true, dash: '4 3' },
      { name: 'plain readings alone', c: ink.alone, line: true, dash: '6 4' },
      { name: 'readings alone at its best (a limit)', c: ink.alone, line: true, dash: '1.5 3' }]} />
  </Figure>;
}

/* --------------------------------------------- 6. the dots against kinds */

/** One dot per notebook: with few kinds the past is a gamble, not a cliff. */
export function KindsFigure({ rows, alone, limit, ceiling, rule = 'the careful pull', second = 'the list rule' }) {
  const data = rows ?? {};
  const vs = Object.keys(data).map(Number).sort((a, b) => a - b);
  if (!vs.length) return null;
  const top = 72;
  return <Figure id="kinds">
    <Canvas label="Typical miss against the number of kinds, one dot for every notebook" height={190} max={320}>
      {E => {
        const x = mapper(1.7, 300, 36, E - 10, true);
        const y = mapper(0, top, 148, 22, false);
        const med = key => vs.map(v => [x(v), y(data[v][key].median)]);
        return <g>
          <Axes x0={36} x1={E - 10} y0={148} y1={22} x={x} y={y}
            xname="kinds in the notebook" yname="typical miss, cm"
            xt={[[2, '2'], [4, '4'], [8, '8'], [16, '16'], [64, '64'], [256, '256']]}
            yt={[[0, '0'], [20, '20'], [40, '40'], [60, '60']].filter(([v]) => v < top)} />
          <L plain c={ink.alone} sw={1.8} dash="6 4" p={[[36, y(alone)], [E - 10, y(alone)]]} />
          <Tc x={E - 12} y={y(alone) - 5} a="end" hi={E - 10} c={ink.alone}>readings alone</Tc>
          <L plain c={ink.alone} sw={1.8} dash="1.5 3" p={[[36, y(limit)], [E - 10, y(limit)]]} />
          <L plain c={ink.ceiling} sw={1.4} dash="2 4" p={[[36, y(ceiling)], [E - 10, y(ceiling)]]} />
          <Tc x={E - 12} y={y(ceiling) + 11} a="end" hi={E - 10} c={ink.ceiling}>the ceiling</Tc>
          {vs.map(v => data[v][rule].per.map((m, i) => <Mark key={`${v}-${i}`}
            x={x(v) + (i % 5) * 1.1 - 2.2} y={y(Math.min(m, top))}
            shape={m > top ? 'triangle' : data[v].oneSort[i] ? 'cross' : 'circle'}
            c={data[v].oneSort[i] ? ink.wrong : ink.pull} size={m > top ? 2.4 : 1.9} hollow />))}
          <L plain c={ink.pull} sw={2.2} p={med(rule)} />
          <L plain c={ink.list} sw={2} dash="5 3" p={med(second)} />
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'one notebook holding both sorts of cloth, under the careful pull', shape: 'circle', c: ink.pull, hollow: true },
      { name: 'one notebook whose bolts were all laid the same way', shape: 'cross', c: ink.wrong },
      ...(vs.some(v => data[v][rule].per.some(m => m > top)) ? [{ name: `a notebook above ${top} cm, drawn at the top edge in its own colour`, shape: 'triangle', c: ink.neutral, hollow: true }] : []),
      { name: 'the careful pull, median over notebooks', c: ink.pull, line: true },
      { name: 'the list rule, median over notebooks', c: ink.list, line: true, dash: '5 3' },
      { name: 'plain readings alone', c: ink.alone, line: true, dash: '6 4' },
      { name: 'readings alone at its best (a limit)', c: ink.alone, line: true, dash: '1.5 3' }]} />
  </Figure>;
}

/* ------------------------------------------------ 7. the size of the reader */

/** All the gain from size happens at the first step away from a straight line. */
export function SizeFigure({ rows, best, ceiling }) {
  const data = rows ?? [];
  if (!data.length) return null;
  const top = Math.max(...data.map(r => r.mean)) * 1.12;
  const bottom = Math.min(ceiling, ...data.map(r => r.mean)) * 0.9;
  return <Figure id="size">
    <Canvas label="Typical miss against the number of weights in the reader" height={176} max={300}>
      {E => {
        const x = mapper(10, 700, 36, E - 12, true);
        const y = mapper(bottom, top, 136, 24, false);
        return <g>
          <Axes x0={36} x1={E - 12} y0={136} y1={24} x={x} y={y}
            xname="weights in the reader" yname="typical miss, cm"
            xt={data.map(r => [r.weights, String(r.weights)])}
            yt={[[11, '11'], [12, '12'], [13, '13'], [14, '14']].filter(([v]) => v > bottom && v < top)} />
          <L plain c={ink.ceiling} sw={1.4} dash="2 4" p={[[36, y(ceiling)], [E - 12, y(ceiling)]]} />
          <Tc x={E - 14} y={y(ceiling) + 11} a="end" hi={E - 12} c={ink.ceiling}>the ceiling</Tc>
          <L plain c={ink.list} sw={1.8} dash="6 4" p={[[36, y(best)], [E - 12, y(best)]]} />
          <L plain c={ink.reader} sw={2.2} p={data.map(r => [x(r.weights), y(r.mean)])} />
          {data.map(r => <g key={r.weights}>
            <L plain c={ink.reader} sw={2.4} p={[[x(r.weights), y(r.lo)], [x(r.weights), y(r.hi)]]} />
            <Mark x={x(r.weights)} y={y(r.mean)} shape={r.linear ? 'square' : 'circle'} c={ink.reader} size={3.4} />
          </g>)}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'a straight-line reader', shape: 'square', c: ink.reader },
      { name: 'a reader with a hidden layer, with its 95 % interval', shape: 'circle', c: ink.reader },
      { name: 'the best rule with a formula', c: ink.list, line: true, dash: '6 4' },
      { name: 'the ceiling', c: ink.ceiling, line: true, dash: '2 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------- 8. the money */

/** The best buy, and how it moves with the number of tables still to come. */
export function MoneyFigure({ follows, fixedExam }) {
  const a = follows ?? [], b = (fixedExam ?? []).map(r => ({ ...r, best: Math.min(r.pull, r.list) }));
  if (!a.length) return null;
  const top = Math.max(...a.map(r => r.best)) * 1.15;
  return <Figure id="money">
    <Canvas label="Typical miss against how the same bill is split" height={182} max={300}>
      {E => {
        const x = mapper(1, 12, 36, E - 12, true);
        const y = mapper(0, top, 142, 24, false);
        return <g>
          <Axes x0={36} x1={E - 12} y0={142} y1={24} x={x} y={y}
            xname="readings on each past table"
            yname="typical miss, cm"
            xt={a.map(r => [r.K, String(r.K)])}
            yt={[[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']].filter(([v]) => v < top)} />
          <L plain c={ink.alone} sw={2.2} p={a.map(r => [x(r.K), y(r.best)])} />
          <L plain c={ink.list} sw={2} dash="5 3" p={b.map(r => [x(r.K), y(r.best)])} />
          {a.map(r => <Mark key={r.K} x={x(r.K)} y={y(r.best)} shape="circle" c={ink.alone} size={2.6} />)}
          {b.map(r => <Mark key={r.K} x={x(r.K)} y={y(r.best)} shape="square" c={ink.list} size={2.4} />)}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'the new table gets as many readings as each past table did: best rule with a formula', shape: 'circle', c: ink.alone },
      { name: 'the new table always gets three readings: better of the pull and the list rule', shape: 'square', c: ink.list }]} />
  </Figure>;
}

/* --------------------------------------------------------------- 9. the fit */

/** A power law fitted on the small sizes, and what it says about the large ones. */
export function FitFigure({ fit, medians }) {
  if (!fit) return null;
  const vs = Object.keys(medians).map(Number).sort((a, b) => a - b).filter(v => v >= 8);
  const curve = v => fit.E + fit.A * v ** (-fit.alpha);
  const top = Math.max(...vs.map(v => medians[v])) * 1.1;
  const bottom = Math.min(fit.E, ...vs.map(v => medians[v])) * 0.92;
  return <Figure id="fit">
    <Canvas label="A power law fitted on four sizes and tested on two it never saw" height={176} max={300}>
      {E => {
        const x = mapper(7, 320, 40, E - 12, true);
        const y = mapper(bottom, top, 136, 24, false);
        const path = [];
        for (let i = 0; i <= 60; i += 1) {
          const v = 8 * (320 / 8) ** (i / 60);
          path.push([x(v), y(curve(v))]);
        }
        return <g>
          <Axes x0={40} x1={E - 12} y0={136} y1={24} x={x} y={y}
            xname="kinds of task in the notebook" yname="typical miss, cm"
            xt={vs.map(v => [v, String(v)])}
            yt={[[11, '11'], [12, '12'], [13, '13'], [14, '14']].filter(([v]) => v > bottom && v < top)} />
          <L plain c={ink.reader} sw={1.8} dash="4 3" p={path} />
          {vs.map(v => {
            const held = fit.held_out.includes(v);
            return <g key={v}>
              <L plain c={ink.wrong} sw={2.4} p={[[x(v), y(medians[v])], [x(v), y(curve(v))]]} />
              <Mark x={x(v)} y={y(medians[v])} shape={held ? 'cross' : 'circle'}
                c={held ? ink.wrong : ink.list} size={3.6} />
            </g>;
          })}
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'a size the curve was fitted on', shape: 'circle', c: ink.list },
      { name: 'a size held out, which the fit never saw', shape: 'cross', c: ink.wrong },
      { name: 'the fitted curve, carried on past its range', c: ink.reader, line: true, dash: '4 3' },
      { name: 'what the fit got wrong', c: ink.wrong, line: true }]} />
  </Figure>;
}

/* -------------------------------------------------- 11. where she pushes */

/** A purchase that costs nothing: the notches she chooses. */
export function NotchFigure({ best, worst, drawn }) {
  if (!best) return null;
  const row = (E, label, picks, value, colour, yTop) => {
    const step = (E - 142) / 6;
    return <g>
      <T x={4} y={yTop + 9} a="start" c={ink.neutral}>{label}</T>
      {NOTCHES.map(n => <C key={n} x={90 + step * n} y={yTop + 5} r={Math.min(4.6, step / 3)}
        c={picks.includes(n) ? colour : ink.axis}
        fill={picks.includes(n) ? colour : ink.ground} sw={1.8} />)}
      <T x={E - 4} y={yTop + 9} a="end" c={colour}>{fixed(value, 2)}</T>
    </g>;
  };
  return <Figure id="notches">
    <Canvas label="Which notches she pushes at, and what each choice costs" height={92} max={300}>
      {E => <g>
        <T x={E - 4} y={22} a="end" c={ink.muted}>alone, cm</T>
        {row(E, 'the best three', best.notches, best.alone, ink.list, 34)}
        {row(E, 'three at random', [], drawn, ink.alone, 52)}
        {row(E, 'the worst three', worst.notches, worst.alone, ink.wrong, 70)}
      </g>}
    </Canvas>
    <Key items={[{ name: 'the six notches, filled where she pushed', shape: 'circle', c: ink.list }]} />
  </Figure>;
}

export { num };
