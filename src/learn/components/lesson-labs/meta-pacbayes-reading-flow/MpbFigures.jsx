import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './MpbShared.jsx';
import { FAMILY, HAND_ERRORS, newTask, sharesBefore } from '../../../data/meta-pacbayes-model.js';
import results from '../../../data/meta-pacbayes-results.js';

/* Drawings of the lesson PAC-Bayes Bounds for Meta-Learning. Every one fits the narrowest column (236 units). */

const LIMITS = [0, 1, 2, 3, 4, 5, 6];
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({
  x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0),
  y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0),
});

/** Stripes that mark gap two without relying on its colour. */
export function Stripes({ x, y, w, h }) {
  const lines = [];
  for (let at = 5; at < w; at += 6) lines.push(<L key={at} plain c={ink.ground} sw={1.6} p={[[x + at, y + 1], [x + at, y + h - 1]]} />);
  return <g>{lines}</g>;
}

const walks = [[1, true], [2, true], [2, true], [3, true], [4, false], [5, false], [5, false], [6, false]];
export function NotebookFigure() {
  return <Figure id="notebook"><Canvas label="The notebook of one dog. Rain of strength 1, 2, 2 and 3: it went out. Rain of strength 4, 5, 5 and 6: it stayed in. Below, the seven limits 0 to 6 make 4, 3, 1, 0, 1, 3 and 4 errors on these walks." height={150} max={330}>
    {E => {
      const x = v => 20 + (v / 6.5) * (E - 34);
      const seen = {};
      return <g>
        <T x={2} y={10} a="start">eight walks</T>
        {walks.map(([rain, went], i) => {
          const above = seen[rain] = (seen[rain] ?? 0) + 1;
          return <Mark key={i} x={x(rain)} y={48 - (above - 1) * 13} size={4.6} c={went ? ink.after : ink.before} hollow={!went} />;
        })}
        <L plain c={ink.axis} p={[[x(0) - 8, 57], [x(6) + 12, 57]]} />
        {LIMITS.slice(1).map(v => <T key={v} x={x(v)} y={70}>{v}</T>)}
        <T x={E / 2} y={85}>strength of the rain</T>
        <T x={2} y={106} a="start">errors of the rule “limit …”</T>
        {LIMITS.map(v => <g key={v}>
          <T x={x(v)} y={121} c={v === 3 ? ink.after : ink.neutral} b={v === 3}>{v}</T>
          <T x={x(v)} y={139} c={v === 3 ? ink.after : ink.text} b={v === 3}>{HAND_ERRORS[v]}</T>
          <L plain c={v === 3 ? ink.after : ink.axis} p={[[x(v) - 7, 126], [x(v) + 7, 126]]} /></g>)}
      </g>;
    }}
  </Canvas><Key items={[{ name: 'went out', shape: 'circle', c: ink.after }, { name: 'stayed in', shape: 'circle', hollow: true, c: ink.before }]} /></Figure>;
}

/** Hollow bars before, filled bars after, on the seven limits. */
export function ShareBars({ x0, x1, y0, y1, before, after }) {
  const step = (x1 - x0) / 7, half = step * 0.36;
  return <g>
    <L plain c={ink.axis} p={[[x0, y1], [x1, y1]]} />
    {LIMITS.map(v => {
      const middle = x0 + step * (v + 0.5), h = y1 - y0;
      return <g key={v}>
        <R x={middle - half} y={y1 - before[v] * h} w={half} h={before[v] * h} c={ink.before} sw={1.5} r={0} />
        <R x={middle + 1} y={y1 - after[v] * h} w={half} h={after[v] * h} c={ink.after} fill={ink.after} sw={1} r={0} />
        <T x={middle} y={y1 + 13}>{v}</T>
      </g>;
    })}
  </g>;
}
export const shareKeys = [{ name: 'shares before', shape: 'square', hollow: true, c: ink.before }, { name: 'shares after', shape: 'square', c: ink.after }];

export function SharesFigure() {
  const all = LIMITS.map(v => (v === 3 ? 1 : 0));
  const rows = [['even shares before', sharesBefore(3, 0), '1.95'], ['shares before near 3', sharesBefore(3, 2), '0.27']];
  return <Figure id="shares"><Canvas label="Two ways to end with all shares on limit 3. From even shares of one seventh each, the price is 1.95. From shares that already put 0.76 on limit 3, the price is 0.27." height={212} max={330}>
    {E => rows.map(([name, before, paid], i) => {
      const top = i * 108;
      return <g key={name}>
        <T x={2} y={top + 10} a="start">{name}</T>
        <T x={E - 2} y={top + 10} a="end" c={ink.text} b>{`price ${paid}`}</T>
        <ShareBars x0={4} x1={E - 4} y0={top + 20} y1={top + 82} before={before} after={all} />
      </g>;
    })}
  </Canvas><Key items={shareKeys} /></Figure>;
}

export function FloorsFigure() {
  const dogs = [[1, 'dog 1'], [3, 'dog 2'], [4, 'dog 3']];
  return <Figure id="floors"><Canvas label="Two floors. On the upper floor stands the written list of learners; one is picked, at the price ln G. It gives the same shares before to every dog. On the lower floor each dog turns them into its own shares after, and each dog adds its own price." height={236} max={350}>
    {E => {
      const w = (E - 12) / 3, picked = E / 2;
      return <g>
        <T x={2} y={10} a="start">upper floor: the list of learners</T>
        {Array.from({ length: 11 }, (_, i) => {
          const x = 12 + i * (E - 24) / 10, chosen = i === 5;
          return <R key={i} x={x - 6} y={18} w={12} h={16} c={chosen ? ink.after : ink.line} fill={chosen ? ink.after : 'none'} sw={1.5} r={1} />;
        })}
        <T x={E - 2} y={51} a="end">price ln G</T>
        {dogs.map(([place, name], i) => {
          const x0 = 2 + i * (w + 4), middle = x0 + w / 2;
          const after = LIMITS.map(v => (v === place ? 0.86 : Math.abs(v - place) === 1 ? 0.07 : 0));
          return <g key={name}>
            <L c={ink.line} p={[[picked + (i - 1) * 4, 37], [middle, 92]]} head={4.5} />
            <T x={middle} y={105} c={ink.text}>{name}</T>
            <L plain c={ink.axis} p={[[x0, 166], [x0 + w, 166]]} />
            {LIMITS.map(v => {
              const step = w / 7, x = x0 + step * v;
              return <g key={v}>
                <R x={x + 0.5} y={166 - sharesBefore(3, 1)[v] * 50} w={step * 0.42} h={sharesBefore(3, 1)[v] * 50} c={ink.before} sw={1.2} r={0} />
                <R x={x + step * 0.5} y={166 - after[v] * 50} w={step * 0.42} h={after[v] * 50} c={ink.after} fill={ink.after} sw={1} r={0} />
              </g>;
            })}
            <T x={middle} y={180}>price</T>
          </g>;
        })}
        <T x={E / 2} y={204}>lower floor: one notebook for each dog</T>
        <T x={E / 2} y={222}>the prices of all dogs add up</T>
      </g>;
    }}
  </Canvas><Key items={shareKeys} /></Figure>;
}

export function StairsFigure() {
  const { seen, paid, truth } = results.eight.mild;
  const { gapOne, gapTwo, root } = newTask(seen, paid, 100, 8);
  const rows = [['errors on noted walks', 0, seen, ink.before], ['+ gap one: few walks', seen, gapOne, ink.one], ['+ gap two: few dogs', seen + gapOne, gapTwo, ink.two]];
  return <Figure id="stairs"><Canvas label={`The promise of the mild learner after 100 dogs, as three bars set end to end. Errors on the noted walks ${fixed(seen, 3)}, gap one ${fixed(gapOne, 3)}, gap two ${fixed(gapTwo, 3)}. The promise is ${fixed(root, 3)}. The true error is ${fixed(truth, 3)}.`} height={206} max={340}>
    {E => {
      const x = v => 6 + v / 0.6 * (E - 16);
      return <g>
        <L plain c={ink.muted} dash="3 3" p={[[x(0.5), 118], [x(0.5), 164]]} /><T x={x(0.5)} y={190}>coin 0.5</T>
        {rows.map(([name, from, size, c], i) => {
          const y = 16 + i * 38;
          return <g key={name}>
            <T x={x(from)} y={y - 4} a="start" c={c}>{name}</T>
            <R x={x(from)} y={y} w={x(from + size) - x(from)} h={14} c={c} fill={c} r={0} sw={1} />
            {i === 2 && <Stripes x={x(from)} y={y} w={x(from + size) - x(from)} h={14} />}
            <T x={i === 0 ? x(size) + 5 : x(from) - 5} y={y + 11} a={i === 0 ? 'start' : 'end'} c={ink.text}>{fixed(size, 3)}</T>
          </g>;
        })}
        <L plain c={ink.truth} sw={2.6} p={[[x(truth), 134], [x(truth), 160]]} />
        <L plain c={ink.after} sw={2.6} p={[[x(root), 134], [x(root), 160]]} />
        <T x={x(truth)} y={176} c={ink.truth}>{`truth ${fixed(truth, 3)}`}</T>
        <T x={E - 2} y={176} a="end" c={ink.after} b>{`promise ${fixed(root, 3)}`}</T>
        <L plain c={ink.axis} p={[[x(0), 160], [x(0.6), 160]]} />
      </g>;
    }}
  </Canvas></Figure>;
}

export function LearnersFigure() {
  const rows = results.scatter, best = rows.reduce((a, b) => (b[0] < a[0] ? b : a)), lowest = rows.reduce((a, b) => (b[1] < a[1] ? b : a));
  return <Figure id="learners"><Canvas label={`Each of the 174 learners as a dot after 1,000 dogs: its true error across, its promise upward. The lowest promise, ${fixed(lowest[1], 3)}, belongs to a learner with the true error ${fixed(lowest[0], 3)}. The learner with the lowest true error, ${fixed(best[0], 3)}, has the promise ${fixed(best[1], 3)}.`} height={214} max={350}>
    {E => {
      const g = { x0: 30, x1: E - 8, y0: 22, y1: 170 }, b = plot({ ...g, xs: [0, 0.6], ys: [0.2, 1] });
      return <g>
        <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />
        {[0, 0.2, 0.4, 0.6].map(v => <T key={v} x={b.x(v) - (v === 0.6 ? 4 : 0)} y={g.y1 + 13}>{num(v)}</T>)}
        {[0.2, 0.4, 0.6, 0.8, 1].map(v => <T key={v} x={g.x0 - 4} y={b.y(v) + 3.5} a="end">{num(v)}</T>)}
        <L plain c={ink.muted} dash="3 3" p={[[g.x0, b.y(0.5)], [g.x1, b.y(0.5)]]} />
        {rows.map(([truth, promise, adapts], i) => <Mark key={i} x={b.x(truth)} y={b.y(promise)} size={1.9} c={adapts ? '#a9a397' : ink.before} hollow={!adapts} />)}
        <C x={b.x(lowest[0])} y={b.y(lowest[1])} r={6} c={ink.after} fill="none" sw={2.2} />
        <T x={b.x(lowest[0]) + 10} y={b.y(lowest[1]) + 7} a="start" c={ink.after}>lowest promise</T>
        <R x={b.x(best[0]) - 6} y={b.y(best[1]) - 6} w={12} h={12} c={ink.one} sw={2.2} r={0} />
        <T x={2} y={10} a="start">promise</T><T x={(g.x0 + g.x1) / 2} y={g.y1 + 28}>true error for new dogs</T>
        <T x={g.x1} y={b.y(0.5) - 4} a="end">coin</T>
      </g>;
    }}
  </Canvas><Key items={[{ name: 'a learner that adapts', shape: 'circle', c: '#a9a397' }, { name: 'one that does not', shape: 'circle', hollow: true, c: ink.before }, { name: `the best learner: true error ${fixed(best[0], 3)}, promise ${fixed(best[1], 3)}`, shape: 'square', hollow: true, c: ink.one }]} /></Figure>;
}

export function HideFigure() {
  return <Figure id="hide"><Canvas label="The notebook of one past dog. Seven walks go to the learner, which adapts. The eighth walk is kept aside and scores the result. Each walk is hidden once; the average is one number for this dog." height={140} max={340}>
    {E => {
      const x = i => 14 + i * 20;
      return <g>
        <T x={2} y={10} a="start">one past dog, eight walks</T>
        {LIMITS.map(i => <Mark key={i} x={x(i)} y={28} size={4.6} c={ink.after} />)}
        <Mark x={x(8)} y={28} size={4.8} shape="square" hollow c={ink.truth} />
        <L plain c={ink.after} p={[[x(0) - 6, 40], [x(6) + 6, 40]]} />
        <L c={ink.after} p={[[x(3), 40], [x(3), 62]]} head={4.5} />
        <T x={x(3)} y={75} c={ink.after}>adapt on seven</T>
        <L c={ink.line} p={[[x(3), 81], [x(3), 98]]} head={4.5} />
        <T x={x(3)} y={111}>predict</T>
        <L c={ink.truth} p={[[x(8), 37], [x(8), 98]]} head={4.5} />
        <T x={x(8)} y={111} c={ink.truth}>score</T>
        <T x={E / 2} y={132}>hide each walk in turn, then average</T>
      </g>;
    }}
  </Canvas></Figure>;
}

export function RivalFigure() {
  const rows = results.sizes, ways = [['sharp', ink.one, '7 4', 'the bound, sharper form'], ['hidden', ink.after, undefined, 'one walk hidden']];
  const shown = Object.fromEntries(rows.map(r => [r.dogs, r]));
  return <Figure id="rival"><Canvas label={`Median promise against the number of dogs. The bound: ${rows.map(r => `${fixed(r.sharp[0], 2)} with ${r.dogs}`).join(', ')}. One walk hidden: ${rows.map(r => `${fixed(r.hidden[0], 2)} with ${r.dogs}`).join(', ')}.`} height={206} max={350}>
    {E => {
      const g = { x0: 26, x1: E - 12, y0: 22, y1: 162 }, b = plot({ ...g, xs: [Math.log10(5), 3], ys: [0, 1] }), x = n => b.x(Math.log10(n));
      return <g>
        <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />
        {[0, 0.5, 1].map(v => <T key={v} x={g.x0 - 4} y={b.y(v) + 3.5} a="end">{num(v)}</T>)}
        {[5, 20, 100, 1000].map(v => <T key={v} x={x(v) - (v === 1000 ? 8 : 0)} y={g.y1 + 13}>{v === 1000 ? '1,000' : v}</T>)}
        <L plain c={ink.muted} dash="3 3" p={[[g.x0, b.y(0.5)], [g.x1, b.y(0.5)]]} /><T x={g.x1} y={b.y(0.5) - 4} a="end">coin</T>
        <L plain c={ink.truth} sw={1.6} dash="1 3" p={rows.map(r => [x(r.dogs), b.y(r.hidden[1])])} />
        {ways.map(([key, c, dash]) => <g key={key}>
          <L plain c={c} sw={2.4} dash={dash} p={rows.map(r => [x(r.dogs), b.y(r[key][0])])} />
          {rows.map(r => <Mark key={r.dogs} x={x(r.dogs)} y={b.y(r[key][0])} size={2.6} c={c} />)}
        </g>)}
        <T x={x(100) - 5} y={b.y(shown[100].hidden[0]) + 13} a="end" c={ink.after}>{fixed(shown[100].hidden[0], 2)}</T>
        <T x={x(100)} y={b.y(shown[100].sharp[0]) + 17} a="end" c={ink.one}>{fixed(shown[100].sharp[0], 2)}</T>
        <T x={2} y={10} a="start">promised error</T><T x={(g.x0 + g.x1) / 2} y={g.y1 + 28}>past dogs</T>
      </g>;
    }}
  </Canvas><Key items={[...ways.map(([, c, dash, name]) => ({ name, line: true, dash, c })), { name: 'true error of the learner that the hidden walks picked (we know it, the kennel does not)', line: true, dash: '1 3', c: ink.truth }]} /></Figure>;
}

export function OneDogFigure() {
  const ways = [['none', '“limit 3 for all”', ink.before], ['strong', 'the best learner', ink.after]];
  return <Figure id="one-dog"><Canvas label={`Error for a dog with each limit from 1 to 6; the width of a bar is the share of such dogs. Limit 3 for all: ${results.byLimit.none.map(v => fixed(v, 2)).join(', ')}. The best learner: ${results.byLimit.strong.map(v => fixed(v, 2)).join(', ')}.`} height={240} max={340}>
    {E => ways.map(([key, name, c], row) => {
      const y1 = 88 + row * 112, width = E - 34;
      const average = FAMILY.slice(1).reduce((total, share, i) => total + share * results.byLimit[key][i], 0), y = v => y1 - v * 120;
      let at = 30;
      return <g key={key}>
        <T x={2} y={y1 - 78} a="start" c={c}>{name}</T>
        <T x={26} y={y(0.5) + 3.5} a="end">0.5</T><T x={26} y={y1 + 3} a="end">0</T>
        <L plain c={ink.axis} p={[[30, y1 - 62], [30, y1], [30 + width, y1]]} />
        {results.byLimit[key].map((error, i) => {
          const w = FAMILY[i + 1] * width, x = at;
          at += w;
          return <g key={i}><R x={x + 1} y={y(error)} w={w - 2} h={y1 - y(error)} c={c} fill={c} o={0.55} sw={1} r={0} /><T x={x + w / 2} y={y1 + 13}>{i + 1}</T></g>;
        })}
        <L plain c={ink.truth} dash="4 3" sw={1.8} p={[[30, y(average)], [30 + width, y(average)]]} />
        {row === 1 && <T x={E / 2} y={y1 + 29}>limit of the dog</T>}
      </g>;
    })}
  </Canvas><Key items={[{ name: 'average over the family: this is what a promise is about', line: true, dash: '4 3', c: ink.truth }]} /></Figure>;
}
