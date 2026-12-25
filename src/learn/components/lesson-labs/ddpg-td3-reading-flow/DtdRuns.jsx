import { C, Canvas, Figure, Key, L, T, ink, num } from './DtdShared.jsx';
import { runs } from '../../../data/ddpg-td3-results.js';

/* Results of the training runs: every run is a dot or a thin line. */

/** Mean of the middle half; the runs at the edges count in part. Same rule as compare.py. */
export function iqm(values) {
  const x = [...values].sort((a, b) => a - b), n = x.length;
  return x.reduce((s, v, i) => s + v * Math.max(0, Math.min(i + 1, 0.75 * n) - Math.max(i, 0.25 * n)), 0) / (0.5 * n);
}

/** One row for each arm. `lines` are [value, name, dash] across all rows; runs beyond `lo` stand at the edge, open. */
export function DotRows({ id, label, rows, lo, hi, marks, lines = [], unit, dots = [['one run', ink.critic]] }) {
  const gap = 40, top = 6, bottom = top + rows.length * gap;
  return <Figure id={id}><Canvas label={label} height={bottom + 38} max={360}>
    {E => { const x = v => 8 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (E - 16); return <g>
      {rows.map((_, i) => lines.map(([v, , dash]) => <L key={`${i} ${v}`} plain sw={1.6} dash={dash} c={ink.truth} p={[[x(v), top + i * gap + 16], [x(v), top + i * gap + 37]]} />))}
      {rows.map(({ name, values, c }, i) => { const y = top + i * gap; return <g key={name}>
        <T x={8} y={y + 12} a="start" c={ink.text} halo>{name}</T>
        <L plain sw={0.8} c={ink.axis} p={[[8, y + 25], [E - 8, y + 25]]} />
        {values.map((v, j) => <C key={j} x={x(v)} y={y + 25} r={3} c={c} fill={v < lo || v > hi ? 'none' : c} sw={1.2} />)}
        <L plain sw={3} c={ink.actor} p={[[x(iqm(values)), y + 17], [x(iqm(values)), y + 33]]} /></g>; })}
      {marks.map(v => <T key={v} x={x(v)} y={bottom + 18}>{num(v)}</T>)}
      <T x={E / 2} y={bottom + 34}>{unit}</T></g>; }}
  </Canvas><Key items={[...dots.map(([name, c]) => ({ name, shape: 'circle', c })), { name: 'mean of the middle half of the runs', line: true, c: ink.actor }, ...lines.map(([, name, dash]) => ({ name, line: true, dash, c: ink.truth }))]} /></Figure>;
}

/** Return at each check: every run thin, the middle half's mean thick. */
export function Curves({ id, label, runs, checks, lo, hi, marks, lines, c = ink.critic }) {
  return <Figure id={id}><Canvas label={label} height={178} max={340}>
    {E => { const x = t => 46 + (t - checks[0]) / (checks.at(-1) - checks[0]) * (E - 60), y = v => 138 - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * 114; return <g>
      <T x={2} y={11} a="start" c={ink.text}>return</T>
      {marks.map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[46, y(v)], [E - 12, y(v)]]} /><T x={42} y={y(v) + 3.6} a="end">{v.toLocaleString('en-US').replace('-', '−')}</T></g>)}
      {lines.map(([v, , dash]) => <L key={v} plain sw={1.6} dash={dash} c={ink.truth} p={[[46, y(v)], [E - 12, y(v)]]} />)}
      {runs.map((r, i) => <L key={i} plain sw={1} c={c} o={0.55} p={r.map((v, j) => [x(checks[j]), y(v)])} />)}
      <L plain sw={3} c={ink.actor} p={checks.map((t, j) => [x(t), y(iqm(runs.map(r => r[j])))])} />
      {checks.filter((_, j) => j % 2 === 1 || checks.length < 4).map(t => <T key={t} x={Math.min(x(t), E - 18)} y={154}>{t.toLocaleString('en-US')}</T>)}
      <T x={(34 + E) / 2} y={171}>steps in the world</T></g>; }}
  </Canvas><Key items={[{ name: 'one run', line: true, c }, { name: 'mean of the middle half', line: true, c: ink.actor }, ...lines.map(([, name, dash]) => ({ name, line: true, dash, c: ink.truth }))]} /></Figure>;
}

const words = list => list.map(v => v.toFixed(2)).join(', ').replaceAll('-', '−');

export function AddedFigure() {
  const rows = [['blur0', 'no blur'], ['blur1', 'blur 1'], ['blur2', 'blur 2']].map(([g, name]) => ({ name, values: runs[g].ddpg.added, c: ink.critic }));
  return <DotRows id="added" rows={rows} lo={-0.1} hi={0.9} marks={[0, 0.2, 0.4, 0.6, 0.8]} lines={[[0, 'no added error', undefined]]} unit="added error of DDPG’s critic"
    label={`Added error of DDPG’s critic, 10 runs for each blur. ${rows.map(r => `${r.name}: ${words(r.values)}`).join('. ')}.`} />;
}

export function ReturnsFigure() {
  const rows = [['blur0', 'ddpg', 'DDPG, no blur'], ['blur0', 'td3', 'TD3, no blur'], ['blur1', 'ddpg', 'DDPG, blur 1'], ['blur1', 'td3', 'TD3, blur 1, step 0.0001'], ['blur1', 'td3 at step 0.003', 'TD3, blur 1, step 0.003'], ['blur2', 'ddpg', 'DDPG, blur 2'], ['blur2', 'td3', 'TD3, blur 2']].map(([g, a, name]) => ({ name, values: runs[g][a].final, c: a === 'ddpg' ? ink.critic : ink.second }));
  return <DotRows id="returns" rows={rows} lo={-11} hi={-1} marks={[-10, -8, -6, -4, -2]} lines={[[-6.43, 'doing nothing, −6.43', '2 4'], [-1.61, 'a simple rule, −1.61', undefined]]} dots={[['one run of DDPG', ink.critic], ['one run of TD3', ink.second]]} unit="return without blur (right is better)"
    label={`Return of each run in the rooms. ${rows.map(r => `${r.name}: ${words(r.values)}`).join('. ')}. Doing nothing: −6.43. The simple rule: −1.61.`} />;
}

export function PendulumFigure() {
  const own = runs.pendulum.ddpg.evaluation, checks = own[0].map((_, i) => 1000 * (i + 1));
  return <Curves id="pendulum" runs={own} checks={checks} lo={-1700} hi={0} marks={[-1500, -1000, -500, 0]} lines={[[-140, 'policy from the table, −140', undefined], [-1225, 'doing nothing, −1,225', '2 4']]}
    label={`DDPG on Pendulum: return of 10 runs at eight checks, from about −1,200 at the start. The mean of the middle half reaches about −143 at 7,000 to 8,000 steps. Last two checks of each run: ${runs.pendulum.ddpg.final.map(v => Math.round(v)).join(', ').replaceAll('-', '−')}.`} />;
}

export function RoomsCurves() {
  return <Curves id="rooms" runs={runs.blur1.ddpg.evaluation} checks={[1000, 2000, 3000, 4000, 5000, 6000]} lo={-20} hi={0} marks={[-20, -15, -10, -5, 0]} lines={[[-6.43, 'doing nothing', '2 4'], [-1.61, 'a simple rule', undefined]]}
    label="DDPG in the rooms with blur 1: return of 10 runs at six checks. The mean of the middle half is −5.93 at 1,000 steps, −8.06 at 2,000, −6.03 at 3,000, and then −3.70, −3.70 and −3.81. Single runs jump up and down; returns below −20 are drawn at the lower edge." />;
}
