import { C, Canvas, Clip, Figure, Key, L, Mark, R, T, XAxis, YAxis, Zone, box, ink, num, wrap } from './StrShared.jsx';
import { DRAWING, G_STRENGTH, LADDER, SHARES, STORED_NOISE, TWINS, bestEach, costTable, exactInterval, fromParts, playTray, record, sortingRun, stepRule } from '../../../data/sim-to-real-models.js';
import { arms, gaps } from '../../../data/sim-to-real-results.js';

const over = (path, b) => path.map((d, t) => [b.X(t / 10), b.Y(d)]);
const Lines = ({ x, y, text, width, a = 'start', c, b }) => wrap(text, width).map((line, i) => <T key={i} x={x} y={y + 13 * i} a={a} c={c} b={b}>{line}</T>);

/* ------------------------------------------------------------ section 1: the machine and one step */

export function SlideFigure() {
  return <Figure id="slide">
    <Canvas label="The icing slide seen from the side. A motor at the left end moves a tray along a greased rail. The nozzle hangs over a mark. A sensor measures the distance from the tray to the nozzle. Here the tray is 12 centimetres to the left of the nozzle." max={360} height={150}>
      {E => { const nozzle = E - 62, tray = 96, y = 96;
        return <g>
          <L plain c={ink.line} sw={3} p={[[30, y], [E - 6, y]]} />
          <R x={4} y={y - 15} w={26} h={24} c={ink.push} fill={ink.fill} /><T x={2} y={y + 24} a="start" c={ink.push}>motor</T>
          <L plain c={ink.push} sw={1.4} dash="3 2" p={[[30, y - 4], [tray - 20, y - 4]]} />
          <R x={tray - 20} y={y - 9} w={40} h={7} c={ink.tray} fill={ink.tray} o={0.9} /><T x={tray} y={y - 15} c={ink.tray}>tray</T>
          <L plain close c={ink.neutral} fill={ink.fill} p={[[nozzle - 9, 20], [nozzle + 9, 20], [nozzle + 3, 42], [nozzle - 3, 42]]} /><T x={nozzle} y={13}>nozzle</T>
          <R x={nozzle - 7} y={y - 2} w={14} h={5} c="none" fill={ink.zone} r={0} /><L plain c={ink.neutral} sw={1} dash="3 3" p={[[nozzle, 46], [nozzle, y + 34]]} />
          <L plain c={ink.muted} sw={1} dash="3 3" p={[[tray, y + 2], [tray, y + 34]]} />
          <L c={ink.text} p={[[tray, y + 30], [nozzle, y + 30]]} /><T x={(tray + nozzle) / 2} y={y + 45} c={ink.text}>distance d = 12 cm</T>
          <T x={E - 4} y={y - 8} a="end" c={ink.muted}>rail</T>
        </g>; }}
    </Canvas>
    <Canvas label="One step of a tenth of a second: the sensor reads 12.1 centimetres, the rule asks for a full push of 1, the motor turns it into a force, the tray speeds up to 35 centimetres per second and slides 2.3 centimetres." max={360} height={E => (E < 300 ? 104 : 58)}>
      {E => { const items = [['sees', '12.1 cm', ink.neutral], ['pushes', '1', ink.push], ['speed', '35 cm/s', ink.tray], ['now at', '9.7 cm', ink.tray]];
        const two = E < 300, w = two ? 96 : 68, gap = (E - 4 - (two ? 2 : 4) * w) / (two ? 1 : 3);
        return <g>{items.map(([head, value, c], i) => { const col = two ? i % 2 : i, row = two ? Math.floor(i / 2) : 0, x = 2 + col * (w + gap), y = 14 + 50 * row;
          return <g key={head}><T x={x + w / 2} y={y - 4} c={ink.muted}>{head}</T><R x={x} y={y + 2} w={w} h={22} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 17} c={ink.text}>{value}</T>
            {col < (two ? 1 : 3) && <L p={[[x + w + 3, y + 13], [x + w + gap - 3, y + 13]]} />}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ opening: one rule, two machines */

export function TwoPathsFigure() {
  const a = playTray(stepRule(0.8), DRAWING, 20).path, h = playTray(stepRule(0.8), { ...DRAWING, delay: 1 }, 20).path;
  return <Figure id="two-paths">
    <Canvas label="Distance to the nozzle over 4 seconds for a tray that starts 20 centimetres away. On the drawing's machine it is within 1 centimetre after 0.6 seconds and stays. On the hidden machine, also simulated, it swings past the nozzle again and again, by 4.6, 4.1, 3.7, 3.3, 2.9, 2.6, 2.3 and 2.1 centimetres." max={420} height={206}>
      {E => { const b = box(0, 4, -6, 21, 28, E - 8, 22, 166);
        return <g><Zone b={b} /><L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
          <L plain c={ink.muted} sw={1} dash="2 3" p={[[b.X(3.1), b.top], [b.X(3.1), b.bottom]]} /><T x={b.X(3.1) - 5} y={b.top + 8} a="end" c={ink.muted}>last second →</T>
          <L plain c={ink.drawing} sw={1.8} dash="6 3" p={over(a, b)} /><L plain c={ink.hidden} sw={2} p={over(h, b)} />
          <YAxis b={b} ticks={[-5, 0, 5, 10, 15, 20]} label="distance d, cm" /><XAxis b={b} ticks={[0, 1, 2, 3, 4]} label="time, s" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the drawing’s machine', line: true, dash: '6 3', c: ink.drawing }, { name: 'hidden machine (simulated), one step late', line: true, c: ink.hidden }]} />
    <p className="str-caption-note">The grey band is 1 cm on either side of the nozzle. A tray is good if it stays in the band for the whole last second. No sensor noise here.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: who leans on what */

export function LeanFigure() {
  const names = ['fast 0.8', 'middle 0.4', 'slow 0.15'];
  return <Figure id="lean">
    <Canvas label={`Share of good trays for three hand rules when one thing changes. ${gaps.map(g => `${g.name}: ${g.good.map((v, i) => `${names[i]} ${v}%`).join(', ')}`).join('. ')}.`} max={420} height={24 + 25 * gaps.length}>
      {E => { const left = Math.max(110, E - 190), w = (E - left) / 3, small = w < 64;
        return <g>{names.map((n, j) => <T key={n} x={left + (j + 0.5) * w} y={11} c={ink.muted}>{small ? n.split(' ')[0] : n}</T>)}
          {gaps.map((g, i) => { const y = 30 + 25 * i; return <g key={g.name}>
            <L plain c="#2a2723" sw={1} p={[[0, y - 12.5], [E, y - 12.5]]} /><T x={0} y={y + 4} a="start">{g.short}</T>
            {g.good.map((v, j) => { const x = left + (j + 0.5) * w; return <g key={j}><R x={x - 16} y={y - 6} w={32} h={13} r={0} c={v < 90 ? ink.warn : ink.line} fill={ink.fill} sw={v < 90 ? 2 : 1} /><R x={x - 16} y={y - 6} w={32 * v / 100} h={13} r={0} c="none" fill={v < 90 ? ink.warn : ink.neutral} o={0.8} /></g>; })}
          </g>; })}</g>; }}
    </Canvas>
    <p className="str-caption-note">Each box is filled up to the share of good trays among 200: a full box is 100%, an empty one 0%. A thick coral frame means below 90%. All machines are simulated, without sensor noise except in the row that says so.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: a push under way */

export function UnderWayFigure() {
  const rows = [['step 5', 4, 1, 0.8], ['step 6', 0, 0.8, 0], ['step 7', -3.2, 0, -0.64]];
  return <Figure id="under-way">
    <Canvas label="Three moments on a machine that is one step late. At step 5 the tray is 4 centimetres away, a push of 1 is under way and the rule sends 0.8. At step 6 the tray is exactly under the nozzle and the push of 0.8 is still under way. At step 7 the tray is 3.2 centimetres past the nozzle, nothing is under way, and the rule sends 0.64 back." max={420} height={186}>
      {E => { const b = box(-5, 6, 0, 1, 96, E - 6, 0, 1);
        return <g><T x={0} y={11} a="start" c={ink.muted}>under way</T><T x={b.X(0)} y={11} c={ink.muted}>nozzle</T>
          <L plain c={ink.neutral} sw={1} dash="3 3" p={[[b.X(0), 16], [b.X(0), 172]]} />
          {rows.map(([name, d, way], i) => { const y = 50 + 52 * i; return <g key={name}>
            <T x={0} y={y - 19} a="start">{name}</T><R x={2} y={y - 13} w={44} h={19} c={ink.push} fill={ink.fill} dash={way ? undefined : '3 2'} /><T x={24} y={y + 1} c={ink.push}>{num(way, 2)}</T>
            {way > 0 && <L c={ink.push} p={[[48, y - 3], [48 + 24 * way + 8, y - 3]]} />}
            <L plain c={ink.line} sw={2} p={[[b.left, y + 6], [b.right, y + 6]]} /><R x={b.X(-d) - 12} y={y - 2} w={24} h={7} c={ink.tray} fill={ink.tray} o={0.9} />
            <T x={b.X(-d) + (d ? 0 : 6)} y={y - 7} a={d ? 'middle' : 'start'} c={ink.tray}>{`${num(d, 1)} cm`}</T></g>; })}</g>; }}
    </Canvas>
    <p className="str-caption-note">Violet: the push that was sent one step ago and is felt in the coming step. Step 6 is the moment to look at: the distance is 0, but the state is not “finished”.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: twins */

export function TwinsFigure() {
  const [a, b2] = TWINS, ra = record(fromParts(a), 0.5), rb = record(fromParts(b2), 0.5);
  const wa = playTray(stepRule(0.8), fromParts(a, 8), 20).path, wb = playTray(stepRule(0.8), fromParts(b2, 8), 20).path;
  const Panel = ({ title, low, high, ticks, p, q, zone }) => <Canvas label={title} max={420} height={150}>
    {E => { const b = box(0, 4, low, high, 28, E - 8, 26, 116);
      return <g><T x={0} y={11} a="start" c={ink.text}>{title}</T>{zone && <Zone b={b} />}<L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
        <Clip x={b.left} y={b.top - 2} w={b.right - b.left} h={b.bottom - b.top + 4}><L plain c={ink.hidden} sw={3.4} p={over(p, b)} /><L plain c={ink.tray} sw={1.8} dash="7 4" p={over(q, b)} /></Clip>
        <YAxis b={b} ticks={ticks} /><XAxis b={b} ticks={[0, 1, 2, 3, 4]} label="time, s" /></g>; }}
  </Canvas>;
  return <Figure id="twins">
    <Panel title="Recording, empty tray: cm moved" low={-9} high={9} ticks={[-8, 0, 8]} p={ra.map(x => -x)} q={rb.map(x => -x)} />
    <Panel title="At work with 8 kg: distance, cm" low={-8} high={21} ticks={[0, 10, 20]} p={wa} q={wb} zone />
    <Key items={[{ name: 'machine A: 8 N, 20 N s/m, 1 kg', line: true, c: ink.hidden }, { name: 'machine B: 24 N, 60 N s/m, 3 kg', line: true, dash: '7 4', c: ink.tray }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: one push for a range */

export function OnePushFigure() {
  const share = { average: 0.714, worst: 0.8 };
  return <Figure id="one-push">
    <Canvas label="What is left of a distance after one push, for machines of strength 0.5 to 2. With step share 0.71, chosen for the average, 64% is left on the weakest, 29% at strength 1 and minus 43% on the strongest. With 0.8, chosen for the worst case, 60%, 20% and minus 60%." max={420} height={200}>
      {E => { const b = box(0.4, 2.1, -80, 80, 40, E - 10, 24, 160), line = k => [[b.X(0.5), b.Y(100 * (1 - 0.5 * k))], [b.X(2), b.Y(100 * (1 - 2 * k))]];
        return <g><L plain c={ink.neutral} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
          <L plain c={ink.hidden} sw={2} p={line(share.average)} /><L plain c={ink.tray} sw={2} dash="7 4" p={line(share.worst)} />
          {[0.5, 1, 2].map(s => <g key={s}><Mark x={b.X(s)} y={b.Y(100 * (1 - share.average * s))} c={ink.hidden} size={3.6} /><Mark x={b.X(s)} y={b.Y(100 * (1 - share.worst * s))} c={ink.tray} shape="diamond" size={3.6} /></g>)}
          <YAxis b={b} ticks={[-60, -30, 0, 30, 60]} name={t => `${num(t)}%`} label="left after one push" /><XAxis b={b} ticks={[0.5, 1, 1.5, 2]} label="strength of the machine" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'step share 0.71, best on average', shape: 'circle', c: ink.hidden }, { name: 'step share 0.80, best worst case: both tips at 60%', shape: 'diamond', c: ink.tray }]} />
    <p className="str-caption-note">Below 0 the tray has passed the nozzle.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the price of a range */

export function PriceFigure() {
  const costs = costTable(), at = k => costs[SHARES.indexOf(k)], best = bestEach();
  const rules = [[1, 'share 1.00: for the drawing', ink.drawing, 'cross'], [0.2, 'share 0.20: average of the wide range', ink.hidden, 'circle'], [0.14, 'share 0.14: worst of the wide range', ink.tray, 'diamond']];
  return <Figure id="price">
    <Canvas label="Mean distance on 36 machines, in four panels for delays of 0 to 3 steps, from weak to strong. Share 1 is best without delay on strong machines and fails with delay, reaching 16.75 centimetres. Share 0.20 is good on average but fails on the strongest latest machines. Share 0.14 never exceeds 7.95 centimetres but is slow everywhere." max={460} height={E => (E < 340 ? 306 : 176)}>
      {E => { const two = E < 340, w = (E - 26) / (two ? 2 : 4);
        return <g>{[0, 1, 2, 3].map(n => { const col = two ? n % 2 : n, row = two ? Math.floor(n / 2) : 0, x0 = 26 + col * w, y0 = 26 + 140 * row, b = box(-0.6, 8.6, 0, 18, x0 + 4, x0 + w - 6, y0, y0 + 96);
          return <g key={n}><T x={(b.left + b.right) / 2} y={y0 - 6} c={ink.text}>{n === 0 ? 'no delay' : `${n} late`}</T>
            {[0, 5, 10, 15].map(t => <g key={t}><L plain c="#2a2723" sw={1} p={[[b.left, b.Y(t)], [b.right, b.Y(t)]]} />{col === 0 && <T x={b.left - 5} y={b.Y(t) + 3.5} a="end" c={ink.muted}>{t}</T>}</g>)}
            <L plain c={ink.muted} sw={5} o={0.4} p={LADDER.map((_, i) => [b.X(i), b.Y(best[i][n])])} />
            {rules.map(([k, , c, shape]) => <g key={k}><L plain c={c} sw={1.2} p={LADDER.map((_, i) => [b.X(i), b.Y(at(k)[i][n])])} />{LADDER.map((_, i) => i % 2 === 0 && <Mark key={i} x={b.X(i)} y={b.Y(at(k)[i][n])} c={c} shape={shape} size={2.5} />)}</g>)}
            <T x={b.left} y={b.bottom + 13} a="start" c={ink.muted}>0.4</T><T x={b.right} y={b.bottom + 13} a="end" c={ink.muted}>2.5</T></g>; })}
          <T x={E - 4} y={two ? 302 : 160} a="end" c={ink.muted}>strength, weak to strong</T></g>; }}
    </Canvas>
    <Key items={[...rules.map(([, name, c, shape]) => ({ name, c, shape })), { name: 'best share for each machine, if it were known', line: true, c: ink.muted }]} />
    <p className="str-caption-note">Height: mean distance to the nozzle over 4 s, in cm. No lag time and no noise in this world.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: sorting machines while acting */

export function SortingFigure() {
  const run = sortingRun({ strength: 1.7, delay: 2, lag: 0.08, stick: 0 }, 20, STORED_NOISE);
  return <Figure id="sorting">
    <Canvas label="What the sorting rule believes after 1, 3, 4 and 6 looks at a hidden machine of strength 1.7 that is 2 steps late. After one look all 60 pairs of strength and delay are equally likely. After three looks nothing has moved, so delays 0 and 1 are out. After four the strong machines remain. After six looks almost all belief sits on delay 2 and strengths near 1.7." max={460} height={E => (E < 340 ? 230 : 124)}>
      {E => { const two = E < 340, w = (E - 14) / (two ? 2 : 4);
        return <g>{[1, 3, 4, 6].map((looks, i) => { const col = two ? i % 2 : i, row = two ? Math.floor(i / 2) : 0, x0 = 14 + col * w, y0 = 20 + 104 * row, cw = (w - 8) / 15, map = run.beliefs[looks - 1].map, most = Math.max(...map.flat());
          return <g key={looks}><T x={x0} y={y0 - 6} a="start" c={ink.text}>{looks === 1 ? '1 look' : `${looks} looks`}</T>
            {map.flatMap((r, s) => r.map((v, n) => <R key={`${s}:${n}`} x={x0 + s * cw} y={y0 + (3 - n) * 16} w={cw} h={15} r={0} c="#2a2723" sw={0.7} fill={ink.hidden} o={v / most} />))}
            {col === 0 && [0, 1, 2, 3].map(n => <T key={n} x={0} y={y0 + (3 - n) * 16 + 11} a="start" c={ink.muted}>{n}</T>)}
            <R x={x0 + G_STRENGTH.findIndex(g => g > 1.6) * cw - 1} y={y0 + 15} w={cw + 2} h={17} r={0} c={ink.tray} sw={2} />
            <T x={x0} y={y0 + 76} a="start" c={ink.muted}>0.4</T><T x={x0 + 15 * cw} y={y0 + 76} a="end" c={ink.muted}>2.5</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the brighter a cell, the likelier its machine (scaled to the likeliest)', shape: 'square', c: ink.hidden }, { name: 'the cell nearest to the hidden machine', shape: 'square', c: ink.tray, hollow: true }]} />
    <p className="str-caption-note">Across: strength from 0.4 to 2.5. Upwards: delay in steps, 0 to 3. The hidden machine is simulated.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: the runs */

export function ResultsFigure({ set = 'inside' }) {
  const rows = arms.filter(a => a[set]);
  return <Figure id={`results-${set}`}>
    <Canvas label={`Share of hidden machines on which each policy works. ${rows.map(a => `${a.name}: ${a[set].runs.length > 1 ? `runs ${a[set].runs.map(v => num(v, 1)).join(', ')}; middle mean` : ''} ${num(a[set].middle, 1)}%, interval ${num(a[set].low, 1)} to ${num(a[set].high, 1)}`).join('. ')}.`} max={460} height={48 + 40 * rows.length}>
      {E => { const b = box(0, 100, 0, 1, 8, E - 14, 0, 40 * rows.length + 4);
        return <g>{[0, 25, 50, 75, 100].map(t => <L key={t} plain c="#2a2723" sw={1} p={[[b.X(t), 4], [b.X(t), b.bottom]]} />)}
          {set === 'inside' && <L plain c={ink.tray} sw={1.6} dash="5 3" p={[[b.X(90), 4], [b.X(90), b.bottom]]} />}
          {rows.map((a, i) => { const y = 14 + 40 * i, r = a[set], c = a.hand ? ink.push : ink.hidden; return <g key={a.name}>
            <T x={6} y={y} a="start" c={ink.text}>{a.name}</T>
            <L plain c={ink.neutral} sw={4} p={[[b.X(r.low), y + 12], [b.X(r.high), y + 12]]} />
            {r.runs.length > 1 && r.runs.map((v, j) => <L key={j} plain c={c} sw={1.6} p={[[b.X(v), y + 5], [b.X(v), y + 19]]} />)}
            <Mark x={b.X(r.middle)} y={y + 12} c={c} shape={a.hand ? 'square' : 'diamond'} size={3.8} /></g>; })}
          <XAxis b={b} ticks={[0, 25, 50, 75, 100]} name={t => `${t}%`} label="machines on which it works" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'trained policy: middle mean; one thin line per run', shape: 'diamond', c: ink.hidden }, { name: 'rule written by hand', shape: 'square', c: ink.push }, { name: '95% interval over runs and machines', line: true, c: ink.neutral }, ...(set === 'inside' ? [{ name: 'our mark, 90%', line: true, dash: '5 3', c: ink.tray }] : [])]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9: three ways to train */

export function PlansFigure() {
  const plans = [
    ['One policy with memory', ['past looks and pushes'], 'policy', 'push'],
    ['Teacher, then student', ['past looks and pushes'], 'student', 'push'],
    ['Base policy and adaptation module', ['past looks and pushes'], 'module, then base policy', 'push'],
  ];
  const told = ['critic only', 'teacher: shows the student what to do', 'encoder: makes a short code; the module learns to guess it'];
  return <Figure id="plans">
    {plans.map(([title, , middle], i) => <Canvas key={title} label={`${title}. On the robot: past looks and pushes go into the ${middle}, which gives the push. In the simulator only: the true settings go to the ${told[i]}.`} max={460} height={E => 78 + 13 * wrap(told[i], E - 108).length + 13 * (wrap(middle, E < 320 ? 84 : 150).length - 1)}>
      {E => { const w1 = 66, w3 = 40, w2 = E - w1 - w3 - 52, lines = wrap(middle, w2 - 8), h = 14 + 13 * Math.max(2, lines.length), y = 22;
        return <g><T x={0} y={11} a="start" c={ink.text} b>{title}</T>
          <R x={2} y={y} w={w1} h={h} c={ink.neutral} fill={ink.fill} />{['past looks', '+ pushes'].map((s, j) => <T key={s} x={2 + w1 / 2} y={y + h / 2 - 3 + 13 * j}>{s}</T>)}
          <L p={[[w1 + 5, y + h / 2], [w1 + 23, y + h / 2]]} /><R x={w1 + 26} y={y} w={w2} h={h} c={ink.hidden} fill={ink.fill} sw={2} />{lines.map((s, j) => <T key={s} x={w1 + 26 + w2 / 2} y={y + h / 2 + 3.5 - 6.5 * (lines.length - 1) + 13 * j} c={ink.text}>{s}</T>)}
          <L p={[[w1 + w2 + 29, y + h / 2], [w1 + w2 + 47, y + h / 2]]} /><R x={E - w3 - 2} y={y} w={w3} h={h} c={ink.push} fill={ink.fill} /><T x={E - w3 / 2 - 2} y={y + h / 2 + 3.5} c={ink.push}>push</T>
          <T x={2} y={y + h + 15} a="start" c={ink.tray}>true settings:</T><Lines x={98} y={y + h + 15} text={told[i]} width={E - 100} c={ink.tray} /></g>; }}
    </Canvas>)}
    <p className="str-caption-note">Boxes: what runs on the robot. Amber line below: who is told the true settings, in the simulator only.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: what a few trials say */

export function TrialsFigure() {
  const rows = [['5 of 5', 5, 5], ['10 of 10', 10, 10], ['29 of 29', 29, 29], ['18 of 20', 18, 20], ['Hand, cube fully mixed: 2 of 10', 2, 10], ['Hand, cube half mixed: 6 of 10', 6, 10], ['Arm, picking: 38 of 40', 38, 40]];
  return <Figure id="trials">
    <Canvas label={`95% exact intervals. ${rows.map(([n, k, m]) => `${n}: ${exactInterval(k, m).map(v => `${num(100 * v, 0)}%`).join(' to ')}`).join('. ')}.`} max={460} height={44 + 32 * rows.length}>
      {E => { const b = box(0, 100, 0, 1, 8, E - 14, 0, 32 * rows.length + 4);
        return <g>{[0, 25, 50, 75, 100].map(t => <L key={t} plain c="#2a2723" sw={1} p={[[b.X(t), 4], [b.X(t), b.bottom]]} />)}
          {rows.map(([name, k, n], i) => { const [low, high] = exactInterval(k, n), y = 13 + 32 * i, c = i < 4 ? ink.neutral : ink.hidden;
            return <g key={name}><T x={6} y={y} a="start" c={ink.text}>{name}</T><L plain c={c} sw={3} p={[[b.X(100 * low), y + 9], [b.X(100 * high), y + 9]]} /><Mark x={b.X(100 * k / n)} y={y + 9} c={c} shape={i < 4 ? 'circle' : 'diamond'} size={3.6} /></g>; })}
          <XAxis b={b} ticks={[0, 25, 50, 75, 100]} name={t => `${t}%`} label="success rate" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'any machine: successes seen', shape: 'circle', c: ink.neutral }, { name: 'published results on real robots', shape: 'diamond', c: ink.hidden }]} />
    <p className="str-caption-note">Each line covers the success rates that fit the count (95%, exact interval).</p>
  </Figure>;
}
