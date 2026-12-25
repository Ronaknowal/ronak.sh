import { C, Canvas, Figure, Key, L, T, fixed, ink, num } from './SacShared.jsx';
import { runs } from '../../../data/sac-results.js';

/* Results of the training runs: every run is a dot. */

/** Mean of the middle half; the runs at the edges count in part. Same rule as compare.py. */
export function iqm(values) {
  const x = [...values].sort((a, b) => a - b), n = x.length;
  return x.reduce((s, v, i) => s + v * Math.max(0, Math.min(i + 1, 0.75 * n) - Math.max(i, 0.25 * n)), 0) / (0.5 * n);
}

/** One row for each arm. `lines` are [value, name, dash], drawn beside the dots and never through a label. `kinds` name the dot colours. */
function DotRows({ id, label, rows, lo, hi, marks, lines, unit, kinds }) {
  const gap = 42, top = 4, bottom = top + rows.length * gap;
  return <Figure id={id}><Canvas label={`${label} ${rows.map(r => `${r.name}: middle ${fixed(iqm(r.values), 1)}`).join('. ')}.`} height={bottom + 42} max={360}>
    {E => { const x = v => 16 + (v - lo) / (hi - lo) * (E - 32); return <g>
      {rows.map(({ name, values, c }, i) => { const y = top + i * gap; return <g key={name}>
        <T x={4} y={y + 12} a="start" c={ink.text}>{name}</T>
        {lines.map(([v, , dash]) => <L key={v} plain sw={1.6} dash={dash} c={ink.truth} p={[[x(v), y + 17], [x(v), y + 39]]} />)}
        <L plain sw={0.8} c={ink.axis} p={[[8, y + 28], [E - 8, y + 28]]} />
        {values.map((v, j) => <C key={j} x={x(v)} y={y + 28} r={3} c={c} fill={c} sw={1.2} />)}
        <L plain sw={3} c={ink.truth} p={[[x(iqm(values)), y + 20], [x(iqm(values)), y + 36]]} /></g>; })}
      <L plain sw={1.2} c={ink.line} p={[[8, bottom + 4], [E - 8, bottom + 4]]} />
      {marks.map(v => <g key={v}><L plain sw={1.2} c={ink.line} p={[[x(v), bottom + 4], [x(v), bottom + 9]]} /><T x={x(v)} y={bottom + 21}>{num(v)}</T></g>)}
      <T x={E / 2} y={bottom + 37}>{unit}</T></g>; }}
  </Canvas><Key items={[...kinds.map(([name, c]) => ({ name, shape: 'circle', c })), { name: 'mean of the middle half of the runs', line: true, c: ink.truth }, ...lines.map(([, name, dash]) => ({ name, line: true, dash, c: ink.truth }))]} /></Figure>;
}

export function PendulumRuns() {
  return <DotRows id="pendulum-runs" label="Pendulum, final return of each run with the centre action." lo={-165} hi={-135} marks={[-165, -155, -145, -135]} lines={[[-146, 'hand rule, −146', '2 3']]} unit="return in the original reward"
    kinds={[['one run, temperature held', ink.critic], ['one run, temperature learned', ink.entropy]]}
    rows={[['rewards × 0.1, held at 0.01', 'pendulum x0.1 0.01', ink.critic], ['rewards × 0.01, held at 0.01', 'pendulum x0.01 0.01', ink.critic], ['× 0.01, held at 0.001', 'pendulum x0.01 0.001', ink.critic], ['rewards × 0.1, learned', 'pendulum x0.1 auto', ink.entropy], ['rewards × 0.01, learned', 'pendulum x0.01 auto', ink.entropy]].map(([name, key, c]) => ({ name, values: runs[key].final, c }))} />;
}
export function RoomsRuns() {
  return <DotRows id="rooms-runs" label="Four rooms with blurred readings, final return of each run." lo={-7} hi={-1} marks={[-7, -5, -3, -1]} lines={[[-6.43, 'doing nothing, −6.43', '6 3'], [-1.61, 'best simple rule, −1.61', '2 3']]} unit="return"
    kinds={[['one run of SAC, centre action', ink.entropy], ['one run of TD3 or DDPG', ink.critic]]}
    rows={[['SAC, centre action', 'rooms1 x1 auto', ink.entropy], ['TD3', 'rooms1 TD3', ink.critic], ['TD3, first choice, step 0.003', 'rooms1 TD3 0.003', ink.critic], ['DDPG', 'rooms1 DDPG', ink.critic]].map(([name, key, c]) => ({ name, values: runs[key].final, c }))} />;
}
