import { Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink } from './MlossShared.jsx';
import data from '../../../data/learned-loss-results.js';
import { PULLS, cost, known } from '../../../data/learned-loss-model.js';

/* Drawings of the lesson Meta-Learned Loss Functions & Regularizers. Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
const avg = v => v.reduce((a, b) => a + b, 0) / v.length;
/** The commuter of section 1, number 5 of the exam list; dials of the first past set. */
export const PERSON = 4;
export const person = { trips: data.lab.trips[PERSON].map(v => v + 30), squared: data.lab.trips[PERSON].reduce((a, b) => a + b, 0) / 5 + 30, judged: [...data.lab.trips[PERSON]].sort((a, b) => a - b)[3] + 30, best: known(data.lab.who[PERSON]) + 30 };
export const personCost = v => cost(v - 30, data.lab.who[PERSON]);

export function WayFigure() {
  const rows = [['squared', 'average', ink.squared], ['judged', 'judged score', ink.judged], ['best', 'best, if all were known', ink.best]];
  return <Figure id="way"><Canvas label={`Five trips of one commuter: ${person.trips.map(v => fixed(v, 1)).join(', ')} minutes. ${rows.map(([k, n]) => `${n}: ${fixed(person[k], 1)}`).join('. ')}.`} height={164} max={330}>
    {E => { const x = scale(26, 61, 12, E - 12), placed = [];
      /* trips that lie close together are stacked a little above and below the line, so that each circle stays visible */
      const lift = [...person.trips].sort((a, b) => a - b).map(v => { const dy = [0, -9, 9].find(d => placed.every(([u, e]) => Math.hypot(x(v) - x(u), d - e) >= 9)) ?? 0; placed.push([v, dy]); return [v, dy]; });
      return <g>
      <T x={4} y={12} a="start">five trips</T><L plain c={ink.line} p={[[8, 34], [E - 8, 34]]} />{lift.map(([v, dy], i) => <Mark key={i} x={x(v)} y={34 + dy} size={4} c={ink.neutral} hollow />)}
      <Tc x={x(person.trips[0])} y={24} hi={E - 2}>barrier down</Tc>
      {rows.map(([k, name, c], i) => { const y = 64 + i * 26; return <g key={k}><L plain c={ink.axis} sw={0.7} p={[[12, y], [E - 12, y]]} /><Mark x={x(person[k])} y={y} shape="diamond" size={4.4} c={c} /><T x={x(person[k]) + 10} y={y - 4} a="start" c={c}>{`${fixed(person[k], 1)} ${name}`}</T></g>; })}
      {[30, 40, 50, 60].map(v => <T key={v} x={x(v)} y={146}>{v}</T>)}<T x={E / 2} y={160}>minutes</T></g>; }}
  </Canvas></Figure>;
}

export function LoopsFigure() {
  return <Figure id="loops"><Canvas label="Training steps move the advice from the average trip to its place of rest. In each step the loss, a box with the numbers theta, says how each trip pulls. The judged score on later trips sends an arrow back to theta." height={132} max={300}>
    {E => { const xs = [2, 58, E - 112], end = E - 52; return <g>
      {['start', 'step', 'rest'].map((name, i) => <g key={name}><R x={xs[i]} y={10} w={42} h={26} /><T x={xs[i] + 21} y={26.5}>{name}</T></g>)}
      <L p={[[45, 23], [57, 23]]} /><L dash="2 3" p={[[101, 23], [xs[2] - 1, 23]]} /><L p={[[xs[2] + 43, 23], [end - 1, 23]]} />
      <R x={end} y={6} w={50} h={34} c={ink.judged} /><T x={end + 25} y={20} c={ink.judged}>judged</T><T x={end + 25} y={32} c={ink.judged}>score</T>
      <R x={10} y={86} w={E - 84} h={28} c={ink.free} sw={2.2} /><T x={10 + (E - 84) / 2} y={103.5} c={ink.free} b>loss, numbers θ</T>
      {xs.slice(1).map(x => <L key={x} c={ink.free} p={[[x + 21, 85], [x + 21, 38]]} />)}
      <L c={ink.judged} dash="5 4" p={[[end + 25, 41], [end + 25, 100], [E - 72, 100]]} /><T x={E - 2} y={127} a="end">outer loop</T></g>; }}
  </Canvas><p className="mloss-caption-note">Solid arrows: training one commuter’s advice, the inner loop. Dashed arrow: the outer loop changes the loss.</p></Figure>;
}

export function StepFigure() {
  return <Figure id="step"><Canvas label="Forward: advice 20, mean pull 2, new advice 21, a later trip of 24, cost 9. Backward: the cost falls by 3 for each minute of advice. A larger p lifts the advice by 1.5 and changes the cost by minus 4.5; a larger q lowers the advice by .5 and changes the cost by plus 1.5." height={186} max={300}>
    {E => { const x = [30, E / 2, E - 30], box = (cx, y, value, c, w = 44) => <g><R x={cx - w / 2} y={y} w={w} h={24} c={c} /><T x={cx} y={y + 15.5} c={ink.text} b>{value}</T></g>; return <g>
      <T x={2} y={10} a="start">advice</T><T x={x[1]} y={10}>new advice</T><T x={E - 2} y={10} a="end">cost</T>
      {box(x[0], 16, '20')}{box(x[1], 16, '21')}{box(x[2], 16, '9', ink.judged)}
      <L p={[[x[0] + 23, 28], [x[1] - 23, 28]]} /><L p={[[x[1] + 23, 28], [x[2] - 23, 28]]} />
      <T x={(x[0] + x[1]) / 2} y={23}>+1</T><T x={(x[1] + x[2]) / 2} y={23}>24</T>
      {box(x[0] + 4, 108, 'p = 1', ink.free, 54)}{box(x[1] + 14, 108, 'q = 1', ink.free, 54)}
      <L c={ink.judged} dash="5 4" p={[[x[2], 41], [x[2], 62], [x[1] + 6, 62]]} /><T x={(x[1] + x[2]) / 2 + 8} y={57} c={ink.judged}>−3</T>
      <L c={ink.judged} dash="5 4" p={[[x[1] - 4, 41], [x[0] + 10, 107]]} /><L c={ink.judged} dash="5 4" p={[[x[1] + 4, 41], [x[1] + 14, 107]]} />
      <T x={(x[0] + x[1]) / 2 - 14} y={74} a="end" c={ink.judged}>+1.5</T><T x={x[1] + 18} y={84} a="start" c={ink.judged}>−.5</T>
      <T x={x[0] + 4} y={148} c={ink.text}>−3 · 1.5</T><T x={x[0] + 4} y={161} c={ink.text} b>= −4.5</T><T x={x[1] + 14} y={148} c={ink.text}>−3 · −.5</T><T x={x[1] + 14} y={161} c={ink.text} b>= +1.5</T>
      <T x={2} y={181} a="start">raise p, lower q</T></g>; }}
  </Canvas><p className="mloss-caption-note">Solid: the step forwards; the later trip took 24 minutes. Dashed: how strongly each value answers to the one before it, read backwards.</p></Figure>;
}

/* Every loss is multiplied by its own constant so that its mean pull between 3 and 12 minutes is 3. That does not move a place of rest. */
const US = Array.from({ length: 121 }, (_, i) => -12 + i * 0.25), high = US.filter(u => u >= 3 && u <= 12);
const curve = (name, d) => { const f = PULLS[name](d.slice(1)), k = 3 / avg(high.map(f)); return US.map(u => [u, k * f(u)]); };
const PULL_ROWS = [['squared error', ink.squared, '2 4'], ['judged score', ink.judged, '6 3'], ['free loss, 8 past sets', ink.free], ['extra and two caps, average dials', ink.sentence]];
export const meanDials = [0, 1, 2, 3].map(i => avg(data.dials['extra + two caps'].map(d => (i === 1 ? d[1] : Math.exp(d[i])))));
export function PullsFigure() {
  const sentence = curve('extra + two caps', [0, meanDials[1], Math.log(meanDials[2]), Math.log(meanDials[3])]);
  return <Figure id="pulls"><Canvas label="Pull of one trip against its surprise, from 12 minutes below the advice to 18 above. Squared error is a straight line. The judged score jumps from −1 to 3. The free losses climb quickly around 0 and are nearly flat above 2 minutes; at surprise 0 they already pull upwards. The sentence, a bent line, runs through the middle of them." height={206} max={340}>
    {E => { const x = scale(-12, 18, 26, E - 8), y = scale(-5.6, 5, 170, 10), cut = rows => rows.filter(([, v]) => v > -5.6 && v < 5).map(([u, v]) => [x(u), y(v)]); return <g>
      {[-4, -2, 0, 2, 4].map(v => <g key={v}><L plain c={v ? ink.axis : ink.muted} sw={0.7} p={[[26, y(v)], [E - 8, y(v)]]} /><T x={22} y={y(v) + 3.5} a="end">{fixed(v, 0)}</T></g>)}<L plain c={ink.muted} sw={0.7} p={[[x(0), 10], [x(0), 170]]} />
      {data.dials['free loss'].map((d, i) => <L key={i} plain c={ink.free} sw={0.9} o={0.7} p={cut(curve('free loss', d))} />)}
      <L plain c={ink.squared} sw={2} dash="2 4" p={cut(US.map(u => [u, u * 0.4]))} /><L plain c={ink.judged} sw={2.2} dash="6 3" p={[[x(-12), y(-1)], [x(0), y(-1)], [x(0), y(3)], [x(18), y(3)]]} /><L plain c={ink.sentence} sw={3} p={cut(sentence)} />
      {[-10, -5, 0, 5, 10, 15].map(v => <T key={v} x={x(v)} y={184}>{fixed(v, 0)}</T>)}<T x={E / 2} y={200}>surprise, minutes</T></g>; }}
  </Canvas><Key items={PULL_ROWS.map(([name, c, dash]) => ({ name, c, dash, line: true }))} />
  <p className="mloss-caption-note">Upwards: the pull of one trip. Every curve is multiplied by a constant of its own, so that only the shapes are compared. The slope of the blue line is free, too.</p></Figure>;
}

const STAIRS = ['plain', 'step', 'step extra', 'step extra caps'].map(k => avg(data.stairs[k][5]));
export function StairsFigure() {
  const names = ['plain, common step', '+ distance', '+ extra', '+ two caps'], floor = data.fixed['5 trips']['best possible'];
  return <Figure id="stairs"><Canvas label={`Cost after five steps: ${names.map((n, i) => `${n} ${fixed(STAIRS[i], 2)}`).join(', ')}; best possible ${fixed(floor, 2)}.`} height={172} max={330}>
    {E => { const w = (E - 12) / 4, y = scale(5.9, 8.4, 128, 14), hue = [ink.squared, ink.squared, ink.sentence, ink.sentence]; return <g>
      {STAIRS.map((v, i) => <g key={i}><L plain c={hue[i]} sw={3} p={[[6 + i * w, y(v)], [6 + (i + 1) * w - 3, y(v)]]} />{i > 0 && <L c={ink.muted} dash="2 3" p={[[6 + i * w + 2, y(STAIRS[i - 1])], [6 + i * w + 2, y(v) - 1]]} />}<T x={6 + (i + 0.5) * w + 2} y={y(v) - 6} c={ink.text} b>{fixed(v, 2)}</T></g>)}
      <L plain c={ink.best} dash="3 3" p={[[4, y(floor)], [E - 4, y(floor)]]} /><T x={6} y={y(floor) - 5} a="start">{`best ${fixed(floor, 2)}`}</T>
      {['common', 'far', 'aim', 'cap'].map((n, i) => <T key={n} x={6 + (i + 0.5) * w} y={146}>{n}</T>)}{['step', 'enough', 'later', 'each'].map((n, i) => <T key={n} x={6 + (i + 0.5) * w} y={159}>{n}</T>)}</g>; }}
  </Canvas><p className="mloss-caption-note">Cost per trip after five training steps. Each stair keeps what the stairs before it have.</p></Figure>;
}

export const EFFECTS = ['usual time', 'rain', 'school day', 'heavy bag', 'dark', 'market day', 'weekend'], WIDTH = [5, 3, 0.3, 0.2, 2.5, 0.3, 0.5];
export function StrengthsFigure() {
  const best = WIDTH.map(v => 9 / (v * v)), found = data.strengths.rules[30]['seven learned'].strength;
  return <Figure id="strengths"><Canvas label={`Seven effects: how much each differs between commuters, and its penalty. ${EFFECTS.map((n, i) => `${n}: spread ${fixed(WIDTH[i], 1)}, best strength ${fixed(best[i], 1)}, learned ${fixed(found[i], 1)}`).join('. ')}.`} height={218} max={330}>
    {E => { const mid = 96, x = scale(Math.log(0.2), Math.log(400), mid + 40, E - 8), bar = v => v * 6.4; return <g>
      <T x={4} y={11} a="start">spread</T><T x={E - 4} y={11} a="end">strength</T>
      {EFFECTS.map((name, i) => { const y = 34 + i * 25; return <g key={name}><T x={4} y={y - 6} a="start">{name}</T><R x={4} y={y - 2} w={bar(WIDTH[i])} h={5} r={1} c={ink.neutral} fill={ink.neutral} sw={0} /><L plain c={ink.axis} sw={0.7} p={[[mid + 40, y - 3], [E - 6, y - 3]]} />
        <Mark x={x(Math.log(best[i]))} y={y - 3} shape="diamond" size={4} c={ink.best} hollow /><Mark x={x(Math.log(Math.max(0.2, Math.min(400, found[i]))))} y={y - 3} size={2.8} c={ink.free} /></g>; })}
      {[1, 10, 100].map(v => <T key={v} x={x(Math.log(v))} y={203}>{v}</T>)}</g>; }}
  </Canvas><Key items={[{ name: 'spread of the effect between commuters', c: ink.neutral, line: true }, { name: 'best strength', shape: 'diamond', c: ink.best, hollow: true }, { name: 'learned from 30 past commuters', shape: 'circle', c: ink.free }]} /></Figure>;
}

export function TreeFigure() {
  const node = (x, y, t, c = ink.line) => <g><R x={x - 13} y={y - 9} w={26} h={17} c={c} fill={ink.fill} o={1} /><T x={x} y={y + 3} c={ink.text}>{t}</T></g>;
  return <Figure id="tree"><Canvas label="The formula min(u, 4) + 2 as a tree: plus at the top, below it min and 2, below min the surprise u and 4. A second tree is the same with u in place of min: the branch was swapped." height={128} max={320}>
    {E => { const a = E * 0.27, b = E * 0.8; return <g>
      {[[a, 30, a - 24, 60], [a, 30, a + 26, 60], [a - 24, 64, a - 44, 94], [a - 24, 64, a - 4, 94], [b, 30, b - 20, 60], [b, 30, b + 20, 60]].map((p, i) => <L key={i} plain p={[[p[0], p[1]], [p[2], p[3]]]} />)}
      {node(a, 28, '+')}{node(a - 24, 62, 'min', ink.sentence)}{node(a + 26, 62, '2')}{node(a - 44, 96, 'u')}{node(a - 4, 96, '4')}{node(b, 28, '+')}{node(b - 20, 62, 'u', ink.sentence)}{node(b + 20, 62, '2')}
      <L dash="4 3" c={ink.sentence} p={[[b - 36, 62], [a + 44, 62]]} /><T x={(a + b) / 2 + 3} y={52} c={ink.sentence}>swap</T><T x={a - 20} y={122}>min(u, 4) + 2</T><T x={b} y={122}>u + 2</T></g>; }}
  </Canvas></Figure>;
}

export function FormulaFigure() {
  const rows = Object.values(data.formulas).filter(f => f.cap), other = Object.values(data.formulas).find(f => !f.cap), shape = f => { const c = f.curve.filter(([u]) => u >= -6 && u <= 14), k = 3 / avg(c.filter(([u]) => u >= 5).map(([, v]) => v)); return c.map(([u, v]) => [u, k * v]); };
  return <Figure id="formulas"><Canvas label={`Pulls of the eight formulas that the search wrote. ${rows.length} climb and then stay flat; one is a straight line.`} height={150} max={330}>
    {E => { const x = scale(-6, 14, 26, E - 8), y = scale(-4.5, 6.2, 116, 8), cut = r => r.filter(([, v]) => v > -4.5 && v < 6.2).map(([u, v]) => [x(u), y(v)]); return <g>
      {[-3, 0, 3].map(v => <g key={v}><L plain c={v ? ink.axis : ink.muted} sw={0.7} p={[[26, y(v)], [E - 8, y(v)]]} /><T x={22} y={y(v) + 3.5} a="end">{fixed(v, 0)}</T></g>)}<L plain c={ink.muted} sw={0.7} p={[[x(0), 8], [x(0), 116]]} />
      <L plain c={ink.squared} sw={2} dash="2 4" p={cut(shape(other))} />{rows.map((f, i) => <L key={i} plain c={ink.sentence} sw={1.3} p={cut(shape(f))} />)}
      {[-5, 0, 5, 10].map(v => <T key={v} x={x(v)} y={130}>{fixed(v, 0)}</T>)}<T x={E / 2} y={146}>surprise, minutes</T></g>; }}
  </Canvas><Key items={[{ name: `${rows.length} formulas: aim later, and a cap above`, c: ink.sentence, line: true }, { name: 'one formula: only aim later', c: ink.squared, dash: '2 4', line: true }]} /></Figure>;
}

export function TripsFigure() {
  const lists = ['5 trips', '20 trips', '100 trips'], rows = [['squared', 'squared error', 'square', ink.squared], ['judged', 'judged score', 'cross', ink.judged], ['free loss', 'free loss', 'circle', ink.free], ['extra + two caps', 'extra and two caps', 'triangle', ink.sentence], ['counted belief', 'counted belief', 'diamond', ink.best]];
  const over = (k, l) => data.mean[300][l][k] - data.fixed[l]['best possible'];
  return <Figure id="trips"><Canvas label={`Cost above the best possible. ${lists.map(l => `${l}: ${rows.map(([k, n]) => `${n} ${fixed(over(k, l), 3)}`).join(', ')}`).join('. ')}.`} height={184} max={330}>
    {E => { const x = scale(0, 2, 52, E - 24), y = scale(0, 0.7, 142, 12); return <g>
      {[0, 0.2, 0.4, 0.6].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[28, y(v)], [E - 6, y(v)]]} /><T x={24} y={y(v) + 3.5} a="end">{v ? fixed(v, 1).slice(1) : '0'}</T></g>)}
      {rows.map(([k, , shape, c]) => <g key={k}><L plain c={c} sw={1.6} p={lists.map((l, i) => [x(i), y(over(k, l))])} />{lists.map((l, i) => <Mark key={l} x={x(i)} y={y(over(k, l))} shape={shape} size={k === 'free loss' ? 6.6 : 3.6} c={c} hollow={shape !== 'cross'} />)}</g>)}
      {['5', '20', '100'].map((t, i) => <T key={t} x={x(i)} y={160}>{t}</T>)}<T x={E / 2} y={177}>trips of one’s own</T></g>; }}
  </Canvas><Key items={rows.map(([, name, shape, c]) => ({ name, shape, c, hollow: shape !== 'cross' }))} /><p className="mloss-caption-note">Upwards: cost per trip above the best possible. All arms learned from 300 past commuters with five trips.</p></Figure>;
}
