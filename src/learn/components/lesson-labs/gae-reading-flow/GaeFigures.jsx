import { Bar, C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './GaeShared.jsx';

/* Drawings of the baselines and GAE lesson. Every one fits the narrowest column (236 units). */

export function TrailFigure() {
  return <Figure id="trail"><Canvas label="The trail. At the hut you carry the rope for minus 2 or leave it for 0. On each of three days you take the ridge, which pays 6 or 0, or the valley, which pays 2. At the river a walk with the rope gets 10, and one without it gets 10 or 0." height={164} max={330}>
    {E => { const xs = [20, E * 0.27, E * 0.48, E * 0.69, E - 26], y = 62; return <g>
      <T x={(xs[1] + xs[4]) / 2} y={14} c={ink.neutral}>ridge: 6 or 0</T>
      <T x={(xs[1] + xs[4]) / 2} y={114} c={ink.neutral}>valley: 2</T>
      <L p={[[xs[0] + 16, y], [xs[1] - 9, y]]} c={ink.real} />
      {[1, 2, 3].map(i => { const a = xs[i], b = xs[i + 1] - (i === 3 ? 12 : 0), m = (a + b) / 2; return <g key={i}>
        <L p={[[a + 4, y - 9], [m, y - 38], [b - 5, y - 10]]} c={ink.real} /><L p={[[a + 6, y + 8], [m - 8, y + 34], [m + 8, y + 34], [b - 6, y + 9]]} c={ink.real} /></g>; })}
      <L plain close c={ink.text} fill={ink.fill} p={[[4, y + 14], [4, y - 6], [20, y - 20], [36, y - 6], [36, y + 14]]} />
      {[1, 2, 3].map(i => <g key={i}><C x={xs[i]} y={y} r={9} c={ink.text} /><T x={xs[i]} y={y + 3.6} c={ink.text}>{i}</T></g>)}
      {[-6, 2, 10].map(d => <L key={d} plain c={ink.guess} sw={2} p={[0, 1, 2, 3, 4, 5, 6].map(j => [xs[4] + d + (j % 2 ? 3 : -3), y - 24 + j * 8])} />)}
      <T x={2} y={136} a="start" c={ink.text} b>hut</T><T x={2} y={149} a="start" c={ink.carry}>carry: −2</T><T x={2} y={162} a="start" c={ink.leave}>leave: 0</T>
      <T x={E - 2} y={136} a="end" c={ink.text} b>river</T><T x={E - 2} y={149} a="end" c={ink.carry}>with rope: 10</T><T x={E - 2} y={162} a="end" c={ink.leave}>without: 10 or 0</T>
    </g>; }}
  </Canvas></Figure>;
}

const names = ['hut', 'day 1', 'day 2', 'day 3', 'river'];
export function OneWalkFigure() {
  const r = [-2, 6, 2, 0, 10];
  return <Figure id="one-walk"><Canvas label="The rewards of one walk: minus 2 at the hut, 6, 2 and 0 on the three days, 10 at the river. The choice at the hut had a part only in the first and the last." height={150} max={330}>
    {E => { const w = E / 5, y = 78, k = 6, x = i => w * (i + 0.5); return <g>
      {r.map((v, i) => { const own = i === 0 || i === 4; return <g key={i}><Bar x={x(i) - 11} y={v < 0 ? y : y - v * k} w={22} h={Math.abs(v) * k} c={own ? ink.carry : ink.line} />
        <T x={x(i)} y={v < 0 ? y - 5 : y - v * k - 5} c={own ? ink.carry : ink.neutral} b>{num(v)}</T><T x={x(i)} y={y + 28}>{names[i]}</T></g>; })}
      <L plain c={ink.axis} p={[[2, y], [E - 2, y]]} />
      <T x={E / 2} y={144} c={ink.text}>sum: 16</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'the rope had a part in it', shape: 'square', c: ink.carry }, { name: 'weather and paths', shape: 'square', c: ink.line }]} /></Figure>;
}

/** Average push of each kind of walk on the logit of carrying. */
export function PushRows({ E, rows, lo, hi, mean }) {
  const x0 = 6, k = (E - 12) / (hi - lo), x = v => x0 + (v - lo) * k;
  return <g>{rows.map(({ title, push }, i) => { const y = 12 + i * 68; return <g key={title}>
    <T x={2} y={y} a="start" c={ink.text} b>{title}</T>
    {push.map((v, j) => { const c = j ? ink.leave : ink.carry, yy = y + 16 + j * 20, tip = x(v), short = Math.abs(tip - x(0)) < 8, right = v >= 0, text = `${j ? 'leave' : 'carry'} ${v > 0 ? '+' : ''}${fixed(v, 2)}`, w = text.length * 6.2;
      const roomRight = E - Math.max(tip, x(0), x(mean)) > w + 8;
      return <g key={j}>{short ? <L plain c={c} sw={3.4} p={[[x(0), yy], [tip, yy]]} /> : <L c={c} sw={3} p={[[x(0), yy], [tip, yy]]} head={7} />}
        <T x={roomRight ? Math.max(tip, x(0), x(mean)) + 6 : Math.min(tip, x(0)) - 6} y={yy + 3.6} a={roomRight ? 'start' : 'end'} c={c}>{text}</T></g>; })}
    <L plain c={ink.axis} p={[[x(0), y + 6], [x(0), y + 46]]} /><L plain c={ink.truth} dash="3 2" sw={2} p={[[x(mean), y + 6], [x(mean), y + 46]]} /></g>; })}</g>;
}
export const pushKey = [{ name: 'no push', line: true, c: ink.axis }, { name: 'average over all walks: 0.5625', line: true, dash: '3 2', c: ink.truth }];
export function PushFigure() {
  return <Figure id="push"><Canvas label="Average push on the logit of carrying. Without a baseline: walks that carry push by plus 11.63, walks that leave by minus 3.13. After subtracting 13.25: plus 1.69 and plus 0.19. The average over all walks is 0.5625 in both cases." height={130} max={330}>
    {E => <PushRows E={E} lo={-9} hi={13} mean={0.5625} rows={[{ title: 'the return as it is', push: [11.625, -3.125] }, { title: 'the return minus 13.25', push: [1.6875, 0.1875] }]} />}
  </Canvas><Key items={pushKey} /></Figure>;
}

export function MayReadFigure() {
  const box = (x, y, w, lines, c, dash) => <g><R x={x} y={y} w={w} h={34} c={c} fill={ink.fill} dash={dash} />{lines.map((s, i) => <T key={s} x={x + w / 2} y={y + (lines.length === 1 ? 20.5 : 14 + i * 13)} c={ink.text}>{s}</T>)}</g>;
  return <Figure id="may-read"><Canvas label="Order of events at one step: earlier steps, the state now, then the action is drawn, then what follows. A baseline may use what lies before the action. It may not use the action or anything after it." height={102} max={330}>
    {E => { const w = (E - 4 - 30) / 4, x = i => 2 + i * (w + 10), cut = x(2) - 5; return <g>
      {box(x(0), 22, w, ['earlier', 'steps'], ink.guess)}{box(x(1), 22, w, ['state', 'now'], ink.guess)}{box(x(2), 22, w, ['action'], ink.warn, '4 2')}{box(x(3), 22, w, ['what', 'follows'], ink.warn, '4 2')}
      <L p={[[2, 74], [E - 2, 74]]} c={ink.axis} /><T x={E - 4} y={70} a="end" c={ink.muted}>time</T>
      <L plain c={ink.text} sw={2} p={[[cut, 8], [cut, 98]]} />
      <T x={cut - 6} y={13} a="end" c={ink.guess}>may be used</T><T x={cut + 6} y={13} a="start" c={ink.warn}>may not</T>
      <T x={cut - 6} y={92} a="end">before the draw</T><T x={cut + 6} y={92} a="start">from the draw on</T>
    </g>; }}
  </Canvas></Figure>;
}

export function WalkFigure() {
  const V = [13, 14, 11, 9, 6], target = [12, 17, 11, 6, 10], delta = [-1, 3, 0, -3, 4];
  return <Figure id="walk"><Canvas label="TD errors along one walk. Guess before the step and reward plus next guess: 13 and 12, 14 and 17, 11 and 11, 9 and 6, 6 and 10. The TD errors are minus 1, 3, 0, minus 3 and 4." height={172} max={330}>
    {E => { const w = E / 5, y = v => 142 - (v - 4) * 9.4; return <g>
      {V.map((v, i) => { const l = i * w + 5, r = (i + 1) * w - 5, m = (l + r) / 2, up = delta[i] > 0; return <g key={i}>
        <L plain c={ink.guess} dash="4 2" sw={2.6} p={[[l, y(v)], [r, y(v)]]} /><L plain c={ink.real} sw={2.6} p={[[l, y(target[i])], [r, y(target[i])]]} />
        {delta[i] !== 0 && (Math.abs(delta[i]) > 1 ? <L c={ink.warn} sw={2} p={[[m, y(v)], [m, y(target[i])]]} /> : <L plain c={ink.warn} sw={2} p={[[m, y(v)], [m, y(target[i])]]} />)}
        <T x={m} y={up || delta[i] === 0 ? y(v) + 13 : y(v) - 5} c={ink.guess}>{v}</T>{delta[i] !== 0 && <T x={m} y={up ? y(target[i]) - 5 : y(target[i]) + 13}>{target[i]}</T>}
        <T x={m} y={156}>{names[i]}</T><T x={m} y={169} c={ink.warn} b>{delta[i] > 0 ? `+${delta[i]}` : num(delta[i])}</T></g>; })}
    </g>; }}
  </Canvas><Key items={[{ name: 'guess V before the step', line: true, dash: '4 2', c: ink.guess }, { name: 'reward + next guess', line: true, c: ink.real }, { name: 'gap between them: the TD error', line: true, c: ink.warn }]} /></Figure>;
}

export function WeightsFigure() {
  const weights = [1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 16], text = ['1/2', '1/4', '1/8', '1/16', '1/16'], sums = ['1', '1/2', '1/4', '1/8', '1/16'], delta = ['−1', '3', '0', '−3', '4'];
  return <Figure id="weights"><Canvas label="Five looks stacked by weight. The look over one step has weight one half and holds the first TD error only. The look over two steps has one quarter and holds two, then one eighth, one sixteenth, and one sixteenth for the look to the end. The height of each column is the total weight of that TD error: 1, 1/2, 1/4, 1/8, 1/16." height={262} max={320}>
    {E => { const x0 = 84, w = (E - x0 - 2) / 5; let y = 18; return <g>
      {weights.map((q, i) => { const h = q * 208, top = y; y += h; return <g key={i}>
        {Array.from({ length: i + 1 }, (_, j) => <R key={j} x={x0 + j * w} y={top} w={w} h={h} r={0} c={ink.ground} sw={1.5} fill={i % 2 ? ink.guess : ink.line} o={0.75} />)}
        <T x={x0 - 6} y={top + h / 2 + 3.6} a="end">{text[i]}</T><T x={2} y={top + h / 2 + 3.6} a="start" c={ink.text}>{i === 4 ? 'end' : i + 1}</T></g>; })}
      <T x={2} y={11} a="start" c={ink.text}>steps</T><T x={x0 - 6} y={11} a="end">weight</T><T x={2} y={240} a="start">height</T>{sums.map((s, j) => <T key={j} x={x0 + (j + 0.5) * w} y={240} c={ink.text} b>{s}</T>)}
      <T x={2} y={257} a="start">TD error</T>{delta.map((s, j) => <T key={j} x={x0 + (j + 0.5) * w} y={257} c={ink.warn}>{s}</T>)}
    </g>; }}
  </Canvas></Figure>;
}

export function ArrivalFigure() {
  const lam = 0.8, panels = [['critic sees the rope', [3, 0, 0, 0, 0], '3'], ['critic knows only the day', [-2, 0, 0, 0, 5], '−2 + 5 · 0.41 = 0.05']];
  return <Figure id="arrival"><Canvas label="When the credit of carrying arrives, for lambda 0.8. With a critic that sees the rope, all of it, 3, arrives at the hut. With a critic that knows only the day, minus 2 arrives at the hut and plus 5 at the river, where it counts with weight 0.41: minus 2 plus 2.05 is 0.05." height={280} max={330}>
    {E => { const w = E / 5, x = i => (i + 0.5) * w, k = 11; return <g>{panels.map(([title, bars, sum], g) => { const y = 72 + g * 132; return <g key={title}>
      <T x={2} y={y - 60} a="start" c={ink.text} b>{title}</T>
      {bars.map((v, i) => { const f = lam ** i, h = Math.abs(v) * k, top = v < 0 ? y : y - h; return v === 0 ? null : <g key={i}>
        {i > 0 && <R x={x(i) - 12} y={top} w={24} h={h} r={0} c={ink.muted} dash="3 2" />}<Bar x={x(i) - 12} y={v < 0 ? y : y - h * f} w={24} h={h * f} c={ink.carry} />
        <T x={i ? x(i) - 17 : x(i) + 17} y={v < 0 ? y + 14 : y - h / 2 + 3} a={i ? 'end' : 'start'} c={ink.carry} b>{v > 0 ? `+${v}` : num(v)}</T></g>; })}
      <L plain c={ink.axis} p={[[2, y], [E - 2, y]]} />
      {bars.map((v, i) => <T key={i} x={x(i)} y={y + 38} c={ink.neutral}>{fixed(lam ** i, 2)}</T>)}
      <T x={2} y={y + 53} a="start" c={ink.text}>credit: {sum}</T></g>; })}
      {names.map((n, i) => <T key={n} x={x(i)} y={276} c={ink.muted}>{n}</T>)}
    </g>; }}
  </Canvas><Key items={[{ name: 'the part that is counted', shape: 'square', c: ink.carry }, { name: 'the full amount', line: true, dash: '3 2', c: ink.muted }]} />
    <p className="gae-caption-note">The row of numbers under each axis is the weight of that step, 0.8 to the power of its distance from the hut.</p></Figure>;
}

export function NormaliseFigure() {
  const rows = [['a batch without the 20: 1, 0, 1, 0', 0.25, 0.5], ['a batch with it: 1, 20, 1, 0', -2.25, -0.27]];
  return <Figure id="normalise"><Canvas label="Push toward the steady action from two batches of four. Batch 1, 0, 1, 0: plus 0.25 before dividing and plus 0.5 after. Batch 1, 20, 1, 0: minus 2.25 before dividing and minus 0.27 after." height={128} max={320}>
    {E => { const x = v => 6 + (v + 2.4) * (E - 60) / 3; return <g>{rows.map(([title, a, b], i) => { const y = 12 + i * 66; return <g key={title}>
      <T x={2} y={y} a="start" c={ink.text}>{title}</T><L plain c={ink.axis} p={[[x(0), y + 6], [x(0), y + 46]]} />
      {[a, b].map((v, j) => { const c = j ? ink.warn : ink.neutral, yy = y + 16 + j * 20; return <g key={j}><L c={c} sw={3} head={6} p={[[x(0), yy], [x(v), yy]]} /><T x={v > 0 ? x(v) + 5 : x(0) + 6} y={yy + 3.6} a="start" c={c}>{v > 0 ? '+' : ''}{num(v)}</T></g>; })}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'mean subtracted', line: true, c: ink.neutral }, { name: 'also divided by the spread', line: true, c: ink.warn }]} /></Figure>;
}

/** One row of dots per arm. `arms`: [{ critic, lam, points, iqm, low, high }]. */
export function RunsFigure({ arms }) {
  const groups = [['day', 'critic knows only the day'], ['rope', 'critic sees the rope'], ['none', 'no baseline']], lo = 55, hi = 68.4;
  return <Figure id="runs"><Canvas label={arms.map(a => `${a.critic === 'none' ? 'No baseline' : `${a.critic} critic, lambda ${a.lam}`}: interquartile mean ${fixed(a.iqm, 2)}, interval ${fixed(a.low, 2)} to ${fixed(a.high, 2)}`).join('. ')} height={404} max={330}>
    {E => { const x0 = 46, x = v => x0 + (v - lo) / (hi - lo) * (E - x0 - 4); let y = 0; return <g>
      {groups.map(([g, title]) => { const rows = arms.filter(a => a.critic === g); y += 24; const head = y - 11; const start = y; y += rows.length * 23; return <g key={g}>
        <T x={2} y={head} a="start" c={ink.text} b>{title}</T>
        {[55.75, 65, 68].map(v => <L key={v} plain c={ink.line} dash="2 3" p={[[x(v), start - 2], [x(v), y - 2]]} />)}
        {rows.map((a, i) => { const yy = start + 9 + i * 23, bins = {}; return <g key={a.lam}>{g !== 'none' && <T x={2} y={yy + 3.6} a="start">{`λ ${a.lam}`}</T>}
          {a.points.map((p, j) => { const b = Math.round(x(p) / 1.6), n = bins[b] = (bins[b] ?? 0) + 1, side = n % 2 ? 1 : -1; return <C key={j} x={x(p)} y={yy + side * Math.min(8, Math.floor(n / 2) * 1.1)} r={0.9} c="none" fill={g === 'none' ? ink.muted : g === 'day' ? ink.leave : ink.carry} sw={0} />; })}
          <L plain c={ink.text} sw={2.4} p={[[x(a.low), yy], [x(a.high), yy]]} /><L plain c={ink.text} sw={2.8} p={[[x(a.iqm), yy - 7], [x(a.iqm), yy + 7]]} /></g>; })}</g>; })}
      <T x={x(55.75)} y={384} a="start">55.75</T><T x={x(65)} y={384} a="middle">65</T><T x={x(68)} y={384} a="middle">68</T>
      <T x={(x(lo) + E) / 2} y={400}>points of the final policy</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'one run', shape: 'circle', c: ink.carry }, { name: 'interquartile mean with its 95% interval', line: true, c: ink.text }, { name: 'from left to right: start 55.75, best without a rope 65, best 68', line: true, dash: '3 4', c: ink.line }]} /></Figure>;
}
