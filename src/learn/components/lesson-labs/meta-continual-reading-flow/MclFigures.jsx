import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink, signed } from './MclShared.jsx';
import { marks, season, warning } from '../../../data/meta-continual-model.js';
import { A, B } from '../../../data/meta-continual-results.js';

/* Drawings of the lesson on meta-learning for continual learning. */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

/* ------------------------------------------------ sections 1 and 3: two readings and lime's answer */

/** The two readings as arrows, and below them where lime's answer stands. Also the body of the first lab. */
export function Arrows({ E, r }) {
  const s = season(r), w = Math.min(E - 36, 170), u = w / 2.9, x0 = (E - w) / 2 + 0.6 * u, y0 = 14 + 2.3 * u;
  const at = ([a, b]) => [x0 + a * u, y0 - b * u], yl = y0 + 0.6 * u + 50, lx = v => 14 + (v + 0.6) / 2.1 * (E - 28);
  return <g>
    <L plain c={ink.axis} sw={1} p={[at([-0.6, 0]), at([2.3, 0])]} /><L plain c={ink.axis} sw={1} p={[at([0, -0.6]), at([0, 2.3])]} />
    <T x={at([2.3, 0])[0]} y={at([2.3, 0])[1] + 13} a="end" c={ink.muted}>band 1</T><T x={at([0, 2.3])[0] + 5} y={at([0, 2.3])[1] + 2} a="start" c={ink.muted}>band 2</T>
    {r > 0.02 && <L plain c={ink.line} sw={1.6} dash="3 3" p={[at([0, 0]), at([1.5 * r, 1.5 * r])]} />}
    <L c={ink.lime} sw={2.6} p={[at([0, 0]), at(s.lime)]} /><L c={ink.acacia} sw={2.6} p={[at([0, 0]), at(s.acacia)]} />
    <T x={2} y={yl - 30} a="start" c={ink.text}>lime’s answer</T>
    <L plain c={ink.axis} p={[[lx(-0.6), yl], [lx(1.5), yl]]} />
    {[[0, '0'], [1, '+1']].map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[lx(v), yl], [lx(v), yl + 4]]} /><T x={lx(v)} y={yl + 15} c={ink.muted}>{text}</T></g>)}
    <L plain c={ink.steps} sw={1.6} p={[[lx(1), yl - 9], [lx(s.answer), yl - 9]]} />
    <Mark x={lx(1)} y={yl - 9} c={ink.lime} hollow size={4.4} /><Mark x={lx(s.answer)} y={yl - 9} c={ink.lime} size={4.4} />
  </g>;
}
export const arrowsHeight = E => 14 + 2.9 * Math.min(E - 36, 170) / 2.9 + 72;
export const arrowsKey = [{ name: 'lime', line: true, c: ink.lime }, { name: 'acacia', line: true, c: ink.acacia }, { name: 'what both share', line: true, dash: '3 3', c: ink.line },
  { name: 'lime’s answer after its own step', shape: 'circle', c: ink.lime, hollow: true }, { name: 'after acacia’s step', shape: 'circle', c: ink.lime }, { name: 'how far it moved', line: true, c: ink.steps }];

export function ArrowsFigure() {
  return <Figure id="arrows">
    <Canvas label="Two readings drawn as arrows from the same corner: lime at 2 in band 1 and 1 in band 2, acacia at 1 and 2. They point in similar directions. Below, a line with lime's answer: it stood at plus 1 after lime's own step and stands at minus 0.44 after acacia's step." height={arrowsHeight} max={300}>
      {E => <Arrows E={E} r={1} />}
    </Canvas>
    <Key items={arrowsKey} />
  </Figure>;
}

/* ------------------------------------------------ section 2: the warning and the truth */

const STEPS = Array.from({ length: 41 }, (_, i) => i / 200);
export function WarningFigure() {
  const cases = [['lime learned exactly: the product is 0', [0.4, 0.2]], ['lime half learned: the product is −2.8', [0.2, 0.1]]];
  return <Figure id="warning">
    <Canvas label="Two plots of how much lime's loss grows against the size of acacia's step, from 0 to 0.2. When lime is learned exactly the forecast from the product of slopes stays at 0 while the true change rises to 1.04. When lime is half learned the forecast rises in a straight line to 0.56 and the true change to 1.19." height={262} max={320}>
      {E => <g>{cases.map(([name, w], i) => { const x0 = 26, x1 = E - 8, y0 = 24 + 130 * i, y1 = y0 + 84, xs = v => x0 + v / 0.2 * (x1 - x0), ys = v => y1 - v / 1.2 * (y1 - y0); return <g key={name}>
        <T x={2} y={y0 - 11} a="start" c={ink.text}>{name}</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 1.2].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v ? '1.2' : '0'}</T>)}
        {[[0, '0', 'start'], [0.1, '0.1', 'middle'], [0.2, '0.2', 'end']].map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
        <L plain c={ink.line} sw={1.8} dash="4 3" p={STEPS.map(a => [xs(a), ys(warning(w, a).forecast)])} />
        <L plain c={ink.steps} sw={2.6} p={STEPS.map(a => [xs(a), ys(warning(w, a).truth)])} />
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'forecast from the product of slopes', line: true, dash: '4 3', c: ink.line }, { name: 'true growth of lime’s loss', line: true, c: ink.steps }]} />
    <p className="mcl-caption-note">Across: the size of acacia’s step. Up: how much lime’s loss grows.</p>
  </Figure>;
}

/* ------------------------------------------------ section 3: a season as inner loop, the exam as outer loop */

export function SeasonFigure() {
  return <Figure id="season">
    <Canvas label="One past season as two loops. Ten deliveries pass through the way of seeing, which stays still. Below them the last layer takes one step for each jar: the inner loop. At the end comes the December exam about all ten honeys. Its loss is carried back through every step to the way of seeing, which then changes a little: the outer loop." height={196} max={320}>
      {E => { const x0 = 20, x1 = E - 6, n = 10, gap = (x1 - x0) / n, bw = gap - 3; return <g>
        <R x={x0} y={8} w={x1 - x0 - 3} h={22} c={ink.sums} fill={ink.fill} sw={1.8} /><T x={(x0 + x1) / 2} y={23} c={ink.sums}>way of seeing: stays still</T>
        {Array.from({ length: n }, (_, i) => { const x = x0 + i * gap; return <g key={i}>
          <L plain c={ink.line} sw={1} p={[[x + bw / 2, 30], [x + bw / 2, 44]]} />
          <R x={x} y={44} w={bw} h={20} c={ink.lime} fill={ink.fill} /><T x={x + bw / 2} y={58} c={ink.text}>{i + 1}</T>
          <L plain c={ink.line} sw={1} p={[[x + bw / 2, 64], [x + bw / 2, 78]]} />
        </g>; })}
        <T x={x0} y={104} a="start" c={ink.steps}>last layer: a step for each jar</T>
        <L c={ink.steps} sw={2.4} p={[[x0, 82], [x1 - 3, 82]]} />
        <L plain c={ink.line} sw={1} p={[[x1 - 12, 86], [x1 - 12, 124]]} />
        <R x={x0 + 30} y={124} w={x1 - x0 - 33} h={22} c={ink.truth} fill={ink.fill} /><T x={(x0 + 30 + x1) / 2} y={139} c={ink.text}>December exam: all ten</T>
        <L c={ink.sums} sw={2.2} dash="5 3" p={[[x0 + 30, 135], [8, 135], [8, 19], [x0, 19]]} />
        <T x={x0} y={166} a="start" c={ink.sums}>back through every step:</T><T x={x0} y={181} a="start" c={ink.sums}>the way of seeing changes</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'inner loop: one season, deliveries 1 to 10', line: true, c: ink.steps }, { name: 'outer loop: from the exam back to the way of seeing', line: true, dash: '5 3', c: ink.sums }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4: three score tables */

export const EXAMPLE_TABLES = [
  ['forgets', [[1], [0.6, 1], [0.4, 0.7, 1], [0.3, 0.4, 0.6, 1]]],
  ['knows nothing', [[1], [1, 0], [1, 0, 0], [1, 0, 0, 0]]],
  ['learns late', [[0.2], [0.4, 0.2], [0.6, 0.4, 0.2], [0.7, 0.7, 0.7, 0.2]]]];
/** One staircase of cells: row = after which delivery, column = which kind. Shade = share right. */
export function Stairs({ x, y, table, cw, ch, c = ink.sums, numbers = true, upto = table.length }) {
  return <g>{table.map((row, i) => row.map((v, j) => <g key={`${i}-${j}`}>
    <R x={x + j * cw} y={y + i * ch} w={cw - 1.5} h={ch - 1.5} c={i < upto ? c : ink.axis} fill={i < upto ? c : 'none'} o={i < upto ? 0.05 + 0.85 * v * v : 0} sw={1} r={1} />
    {numbers && i < upto && <T x={x + j * cw + (cw - 1.5) / 2} y={y + i * ch + ch / 2 + 2.5} c={ink.text}>{fixed(v, 1)}</T>}
  </g>))}</g>;
}
export function ScoreTablesFigure() {
  return <Figure id="score-tables">
    <Canvas label="Three score tables for four kinds. Each row is the share right after one more delivery, for every kind heard so far. The learner that forgets: December 0.575, right after 1, change minus 0.57. The learner that knows nothing: December 0.25, right after 0.25, change 0. The learner that learns late: December 0.575, right after 0.2, change plus 0.5." height={3 * 104} max={300}>
      {() => <g>{EXAMPLE_TABLES.map(([name, table], i) => { const y = 22 + 104 * i, m = marks(table); return <g key={name}>
        <T x={2} y={y - 8} a="start" c={ink.text} b>{name}</T>
        <Stairs x={2} y={y} table={table} cw={25} ch={17} />
        <T x={112} y={y + 14} a="start" c={ink.neutral}>December {fixed(m.december, 3)}</T>
        <T x={112} y={y + 32} a="start" c={ink.neutral}>right after {fixed(m.after, 2)}</T>
        <T x={112} y={y + 50} a="start" c={ink.neutral}>change {signed(m.change, 2)}</T>
      </g>; })}</g>}
    </Canvas>
    <p className="mcl-caption-note">A row is the moment after one more delivery, a column is a kind. The last row is December. The brighter a cell, the larger the share right.</p>
  </Figure>;
}

/* ------------------------------------------------ section 5: seeing times learning */

export const SEEINGS = [['raw', 'raw bands'], ['even', 'raw bands, evened out'], ['none', 'untrained network'], ['pre', 'ordinary network'], ['mean', 'network for averages'], ['oml', 'OML network']];
const GRID = [['steps', 'plain steps', 'circle', ink.steps, false], ['unit_steps_w', 'centred, weighted steps', 'circle', ink.steps, true], ['averages', 'averages', 'square', ink.sums, false], ['spread', 'averages with spread', 'diamond', ink.sums, true]];
export function GridFigure({ place = 'equal' }) {
  return <Figure id={`grid-${place}`}>
    <Canvas label={`Share right in December for six ways of seeing and four ways of learning, ${place === 'two' ? 'two looks under one name' : place + ' deliveries'}, mean of eight worlds. ` + SEEINGS.map(([k, name]) => `${name}: ` + GRID.map(([g, text]) => `${text} ${fixed(mean(A[place][k][g]), 3)}`).join(', ')).join('. ')} height={6 * 33 + 30} max={320}>
      {E => { const x0 = 8, x1 = E - 10, xs = v => x0 + v * (x1 - x0); return <g>
        {SEEINGS.map(([k, name], i) => { const y = 26 + 33 * i; return <g key={k}>
          <T x={2} y={y - 12} a="start" c={ink.text}>{name}</T>
          <L plain c={ink.axis} sw={1} p={[[x0, y], [x1, y]]} /><L plain c={ink.muted} sw={1.6} p={[[xs(0.1), y - 4], [xs(0.1), y + 4]]} />
          {GRID.map(([g, , shape, c, hollow]) => <Mark key={g} x={xs(mean(A[place][k][g]))} y={y} shape={shape} c={c} hollow={hollow} size={4} />)}
        </g>; })}
        {[[0, '0', 'start'], [0.5, '0.5', 'middle'], [1, '1', 'end']].map(([v, text, a]) => <T key={text} x={xs(v)} y={6 * 33 + 22} a={a} c={ink.muted}>{text}</T>)}
      </g>; }}
    </Canvas>
    <Key items={[...GRID.map(([, name, shape, c, hollow]) => ({ name, shape, c, hollow })), { name: 'short tick: guessing, 0.1', line: true, c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7: what is stored, and what it buys */

const STORE = [['plain best', 0, 'circle', ink.steps, false], ['even10 best', 250, 'square', ink.replay, false], ['even22 best', 550, 'square', ink.replay, false], ['raw averages', 250, 'circle', ink.sums, true],
  ['raw spread', 550, 'diamond', ink.sums, false], ['raw jar', 1250, 'triangle', ink.sums, true], ['pre averages', B['pre averages'].stored, 'square', ink.sums, true], ['all', 1250, 'cross', ink.other, false]];
export const december = (key, region) => mean(B[key][region][0]);
export function StorageFigure() {
  return <Figure id="storage">
    <Canvas label={'Share right in December against the numbers stored, at home and abroad, mean of eight worlds. ' + ['home', 'abroad'].map(r => `${r}: ` + STORE.map(([k, n]) => `${B[k].name} with ${n} numbers ${fixed(december(k, r), 3)}`).join(', ')).join('. ')} height={278} max={320}>
      {E => <g>{['home', 'abroad'].map((region, i) => { const x0 = 26, x1 = E - 14, y0 = 24 + 134 * i, y1 = y0 + 88, xs = v => x0 + 6 + v / 1250 * (x1 - x0 - 6), ys = v => y1 - (v - 0.2) / 0.8 * (y1 - y0); return <g key={region}>
        <T x={2} y={y0 - 11} a="start" c={ink.text} b>{region}</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0.2, 1].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v === 1 ? '1' : '0.2'}</T>)}
        {[[0, '0'], [250, '250'], [550, '550'], [1250, '1,250']].map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} a={v === 1250 ? 'end' : 'middle'} c={ink.muted}>{text}</T></g>)}
        <L plain c={ink.replay} sw={1.4} p={[[xs(250), ys(december('even10 best', region))], [xs(550), ys(december('even22 best', region))]]} />
        {STORE.map(([k, n, shape, c, hollow]) => <Mark key={k} x={xs(n)} y={ys(december(k, region))} shape={shape} c={c} hollow={hollow} size={4.2} />)}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'plain steps on the whole network', shape: 'circle', c: ink.steps }, { name: 'replay, jars dealt evenly', shape: 'square', c: ink.replay }, { name: 'averages on raw bands', shape: 'circle', c: ink.sums, hollow: true },
      { name: 'averages with spread on raw bands', shape: 'diamond', c: ink.sums }, { name: 'every jar kept, nearest one, raw bands', shape: 'triangle', c: ink.sums, hollow: true }, { name: `fixed averages on the ordinary network (${B['pre averages'].stored.toLocaleString('en-US')} numbers)`, shape: 'square', c: ink.sums, hollow: true }, { name: 'all at once (not a stream)', shape: 'cross', c: ink.other }]} />
    <p className="mcl-caption-note">Across: numbers stored beside the learner’s own weights. Up: share right in December. The replay learners also change the 6,400 weights of their network.</p>
  </Figure>;
}
