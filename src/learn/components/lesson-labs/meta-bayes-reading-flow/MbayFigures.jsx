import { Canvas, Figure, Key, L, Mark, T, fixed, ink } from './MbayShared.jsx';
import { ONE_MAKER, TWO_MAKERS, beliefSlope, density, habitBelief, particleStep, resultBelief } from '../../../data/meta-bayes-model.js';
import results from '../../../data/meta-bayes-results.js';

/* Drawings of the lesson Bayesian Meta-Learning (BMAML, VERSA). Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
export const grid = (from, to, n = 121) => Array.from({ length: n }, (_, i) => from + (to - from) * i / (n - 1));
export const height = (belief, x) => belief.reduce((sum, b) => sum + b.share * density(x, b.middle, b.spread), 0);
export const asBelief = bells => bells.map(b => ({ share: b.share, middle: b.centre, spread: b.spread }));
/** A curve standing on a baseline. */
export function Hill({ belief, x, xs, base, tall, top, c, filled = false, dash }) {
  const points = grid(...xs).map(v => [x(v), base - height(belief, v) / top * tall]);
  return <L plain c={c} sw={2} dash={dash} close={filled} fill={filled ? c : 'none'} o={0.28} p={filled ? [[x(xs[0]), base], ...points, [x(xs[1]), base]] : points} />;
}
export function Range({ x, y, from, to, middle, c, size = 5 }) {
  return <g><L plain c={c} sw={2.6} p={[[x(from), y], [x(to), y]]} />
    {[from, to].map(v => <L key={v} plain c={c} sw={2.6} p={[[x(v), y - size], [x(v), y + size]]} />)}
    {middle !== undefined && <Mark x={x(middle)} y={y} c={c} size={3.6} />}</g>;
}

export function FanFigure() {
  const days = grid(0, 30, 31);
  return <Figure id="fan"><Canvas label="Three daily readings of 2, 3 and 4 minutes. From the third day the possible errors of the clock open like a fan. If the clock really gains 2.25 minutes a day, after 30 days it is off by 46 to 89 minutes. With the doubt about the habit the fan reaches from 5 to 130 minutes." height={200} max={340}>
    {E => {
      const x = scale(0, 30, 34, E - 8), y = scale(0, 135, 160, 14);
      const half = (d, all) => 1.96 * Math.sqrt((all ? d * d : 0) + 4 * d);
      const fan = all => [...days.map(d => [x(d), y(Math.min(135, 2.25 * d + half(d, all)))]), ...[...days].reverse().map(d => [x(d), y(Math.max(-8, 2.25 * d - half(d, all)))])];
      return <g>
        <L plain close c={ink.after} fill={ink.after} o={0.22} sw={1.6} p={fan(true)} />
        <L plain close c={ink.one} fill={ink.one} o={0.35} sw={1.6} p={fan(false)} />
        <L plain c={ink.truth} sw={1.8} p={[[x(0), y(0)], [x(30), y(67.5)]]} />
        <L plain c={ink.axis} p={[[x(0), 12], [x(0), y(0)], [x(30), y(0)]]} />
        {[0, 50, 100].map(v => <T key={v} x={30} y={y(v) + 3.5} a="end">{v}</T>)}
        {[0, 10, 20, 30].map(v => <T key={v} x={x(v) - (v === 30 ? 5 : 0)} y={180}>{v}</T>)}
        <T x={(x(0) + x(30)) / 2} y={194}>days after the test</T>
      </g>;
    }}
  </Canvas><Key items={[{ name: 'minutes off, best guess', line: true, c: ink.truth }, { name: 'doubt about the coming days only', shape: 'square', c: ink.one }, { name: 'and doubt about the habit', shape: 'square', c: ink.after }]} /></Figure>;
}

export function PlayedBackFigure() {
  const rows = results.playedBack;
  return <Figure id="played-back"><Canvas label={`Twenty past clocks played back. With one answer for the habit ${rows.filter(r => Math.abs(r[1] - 22.5 * r[0]) <= 21.47).length} of 20 ranges hold the truth, with the belief ${rows.filter(r => Math.abs(r[1] - 22.5 * r[0]) <= 62.6).length} of 20.`} height={260} max={360}>
    {E => {
      const half = (E - 10) / 2;
      return <g>{[['one answer', 21.47, ink.one, 0], ['belief', 62.6, ink.after, half + 10]].map(([name, reach, c, left]) => {
        const x = scale(-190, 190, left + 2, left + half - 2);
        return <g key={name}>
          <T x={left + half / 2} y={10} c={c} b>{name}</T>
          {rows.map(([m, y], i) => {
            const at = 21 + i * 10.4, middle = 22.5 * m, hit = Math.abs(y - middle) <= reach;
            return <g key={i}><L plain c={c} sw={3.2} p={[[x(middle - reach), at], [x(middle + reach), at]]} />
              <Mark x={x(y)} y={at} shape={hit ? 'circle' : 'cross'} c={hit ? ink.truth : ink.broken} size={hit ? 2.5 : 3} /></g>;
          })}
          <L plain c={ink.axis} p={[[x(-190), 228], [x(190), 228]]} />
          {[-100, 0, 100].map(v => <T key={v} x={x(v)} y={241}>{String(v).replace('-', '−')}</T>)}
        </g>;
      })}<T x={E / 2} y={254}>minutes off after 30 days</T></g>;
    }}
  </Canvas><Key items={[{ name: 'result inside the range', shape: 'circle', c: ink.truth }, { name: 'result outside', shape: 'cross', c: ink.broken }]} /></Figure>;
}

export function SameAnswerFigure() {
  const rows = [['habits differ by 2, days by 2', 2, ink.after], ['habits differ by 0.2, days by 0.2', 0.2, ink.two]];
  return <Figure id="same-answer"><Canvas label="Two shops, the same readings 2, 3, 4, the same MAML answer of 2.25 minutes a day. In the first shop the honest range after 30 days is 5 to 130 minutes, in the second 61 to 74." height={150} max={340}>
    {E => {
      const x = scale(0, 135, 12, E - 12);
      return <g>
        {[[16, 25], [41, 71], [87, 118]].map(([from, to]) => <L key={from} plain c={ink.one} sw={2} dash="3 3" p={[[x(67.5), from], [x(67.5), to]]} />)}
        <T x={x(67.5)} y={11} c={ink.one} b>same answer, 67.5</T>
        {rows.map(([name, s, c], i) => {
          const reach = 1.96 * Math.sqrt(900 * s * s / 4 + 30 * s * s), at = 48 + i * 46;
          return <g key={name}><T x={12} y={at - 12} a="start" c={c}>{name}</T><Range x={x} y={at} from={67.5 - reach} to={67.5 + reach} middle={67.5} c={c} /></g>;
        })}
        <L plain c={ink.axis} p={[[x(0), 118], [x(135), 118]]} />
        {[0, 50, 100].map(v => <T key={v} x={x(v)} y={131}>{v}</T>)}
        <T x={E / 2} y={146}>minutes off after 30 days</T>
      </g>;
    }}
  </Canvas></Figure>;
}

export function TwoBumpsFigure() {
  const after = resultBelief(habitBelief(0, TWO_MAKERS)), bell = resultBelief(habitBelief(0, ONE_MAKER)), xs = [-130, 130];
  return <Figure id="two-bumps"><Canvas label="Readings minus 1, 0 and 1 in a shop with two makers. The belief about the result has two bumps, at minus 47 and plus 47 minutes, and is almost empty at 0, where the single best answer stands. One bell with the same spreads is highest at 0." height={150} max={350}>
    {E => {
      const x = scale(...xs, 8, E - 8), top = height(bell, 0) * 1.05;
      return <g>
        <Hill belief={after} x={x} xs={xs} base={104} tall={82} top={top} c={ink.after} filled />
        <Hill belief={bell} x={x} xs={xs} base={104} tall={82} top={top} c={ink.neutral} dash="4 3" />
        <L plain c={ink.one} sw={2.6} p={[[x(0), 104], [x(0), 112]]} /><T x={x(0)} y={11} c={ink.one} b>one answer: 0</T>
        <L plain c={ink.one} sw={1.6} dash="3 3" p={[[x(0), 15], [x(0), 104]]} />
        <L plain c={ink.axis} p={[[x(-130), 104], [x(130), 104]]} />
        {[-100, -50, 0, 50, 100].map(v => <T key={v} x={x(v)} y={126}>{String(v).replace('-', '−')}</T>)}
        <T x={E / 2} y={144}>minutes off after 30 days</T>
      </g>;
    }}
  </Canvas><Key items={[{ name: 'belief that knows both makers', shape: 'square', c: ink.after }, { name: 'one bell with the same spreads', line: true, dash: '4 3', c: ink.neutral }]} /></Figure>;
}

export function CoverCurveFigure() {
  const rows = results.coverCurve;
  return <Figure id="cover-curve"><Canvas label="How often the 95% range of the one bell holds, by the mean of the three readings. 80% at mean 0, 92% at 1 and almost 99% at 2. The belief that knows both makers has 95% everywhere." height={178} max={340}>
    {E => {
      const x = scale(-3, 3, 38, E - 8), y = scale(75, 100, 134, 14);
      return <g>
        <L plain c={ink.axis} p={[[38, 12], [38, 138], [E - 8, 138]]} />
        {[80, 90, 100].map(v => <T key={v} x={34} y={y(v) + 3.5} a="end">{`${v}%`}</T>)}
        <L plain c={ink.after} sw={2.4} p={[[x(-3), y(95)], [x(3), y(95)]]} />
        <L plain c={ink.neutral} sw={2.4} dash="4 3" p={rows.map(([m, c]) => [x(m), y(100 * c)])} />
        {[-2, 0, 2].map(v => <T key={v} x={x(v)} y={152}>{String(v).replace('-', '−')}</T>)}
        <T x={(38 + E) / 2} y={170}>mean of the three readings</T>
      </g>;
    }}
  </Canvas><Key items={[{ name: 'belief that knows both makers', line: true, c: ink.after }, { name: 'one bell with the same spreads', line: true, dash: '4 3', c: ink.neutral }]} /></Figure>;
}

export function StepFigure() {
  const start = [1, 2, 4], slope = beliefSlope([{ share: 1, middle: 2.25, spread: 1 }]);
  const plain = particleStep(start, slope, 0.5, false, 1), pushed = particleStep(start, slope, 0.5, true, 1);
  return <Figure id="step"><Canvas label={`One step of three particles from 1, 2 and 4 on a belief with its middle at 2.25. The climb alone brings them to ${plain.map(v => fixed(v, 2)).join(', ')}. With the push they reach ${pushed.map(v => fixed(v, 2)).join(', ')}.`} height={208} max={340}>
    {E => {
      const x = scale(-0.6, 5.1, 6, E - 6), rows = [['start', start, null, 88], ['climb only', plain, start, 124], ['climb and push', pushed, start, 160]];
      return <g>
        <Hill belief={[{ share: 1, middle: 2.25, spread: 1 }]} x={x} xs={[-0.6, 5.1]} base={66} tall={52} top={0.4} c={ink.after} filled />
        <L plain c={ink.axis} p={[[x(-0.6), 66], [x(5.1), 66]]} />
        {rows.map(([name, now, from, at]) => <g key={name}>
          <T x={6} y={at - 9} a="start" c={from ? ink.text : ink.neutral}>{name}</T>
          {/* The way stands below the dots, so that a short one is not hidden by them. */}
          {from && now.map((v, i) => <g key={i}><L plain c={ink.neutral} sw={1.2} p={[[x(from[i]), at + 5], [x(from[i]), at + 13]]} /><L c={ink.neutral} p={[[x(from[i]), at + 9], [x(v), at + 9]]} head={3} /></g>)}
          {now.map((v, i) => <Mark key={i} x={x(v)} y={at} c={from ? ink.one : ink.neutral} hollow={!from} size={4} />)}
        </g>)}
        <L plain c={ink.axis} p={[[x(-0.6), 180], [x(5.1), 180]]} />
        {[0, 1, 2, 3, 4, 5].map(v => <T key={v} x={x(v)} y={194}>{v}</T>)}
      </g>;
    }}
  </Canvas></Figure>;
}

export function SideBySideFigure() {
  const rows = results.sideBySide;
  return <Figure id="side-by-side"><Canvas label={`Cover of the unclear clocks in each of ten books of 1,000 past clocks. ${rows.map(([name, values]) => `${name}: ${Math.round(100 * Math.min(...values))} to ${Math.round(100 * Math.max(...values))} percent`).join('; ')}.`} height={rows.length * 30 + 38} max={340}>
    {E => {
      const x = scale(0, 100, 8, E - 16), end = rows.length * 30 + 4;
      return <g>
        <L plain c={ink.after} sw={1.6} dash="4 3" p={[[x(95), 2], [x(95), end]]} />
        {rows.map(([name, values], i) => <g key={name}>
          <T x={8} y={i * 30 + 13} a="start">{name}</T>
          <L plain c={ink.axis} sw={1} p={[[x(0), i * 30 + 23], [x(100), i * 30 + 23]]} />
          {values.map((v, j) => <Mark key={j} x={x(100 * v)} y={i * 30 + 23} size={2.8} hollow c={ink.one} />)}
        </g>)}
        {[0, 50, 100].map(v => <T key={v} x={x(v)} y={end + 13} a={v === 0 ? 'start' : 'middle'}>{`${v}%`}</T>)}
        <T x={E / 2} y={end + 28}>unclear clocks inside their range</T>
      </g>;
    }}
  </Canvas><Key items={[{ name: 'one book', shape: 'circle', hollow: true, c: ink.one }, { name: 'promised, 95%', line: true, dash: '4 3', c: ink.after }]} /></Figure>;
}
