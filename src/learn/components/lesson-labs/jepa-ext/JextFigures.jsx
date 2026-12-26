import { useState } from 'react';
import { FlowChoice, FlowControls } from '../LessonFlow.jsx';
import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink } from './JextShared.jsx';
import { results } from '../../../data/jepa-ext-results.js';

/* Drawings of the lesson on planning in a learned description. Every number drawn comes
 * from jepa-ext-results.js, which a program writes from the saved runs. */

const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const SIZE2 = "objective's best, size 2", HAND = 'hand-made, distance to goal';

/* ------------------------------------------------ F1 the machine and its twelve cells */

export function MachineFigure() {
  const slopes = [-0.5, -0.2, 0.2, 0.5];
  return <Figure id="machine">
    <Canvas label="The claw machine. A trolley runs on a rail at the top; the claw hangs under it on a cord and swings. A lamp hangs over the cabinet; a heap of toys lies at the bottom. Under the drawing, twelve light cells: four see the lamp, four look along the rail, four look at the claw. Each cell of a band brightens or dims in a straight line as the thing it watches moves." height={234} max={300}>
      {E => {
        const x0 = 10, w = E - 20, rail = 40, tx = x0 + 0.42 * w, cx = tx + 22;
        return <g>
          <R x={x0} y={14} w={w} h={124} c={ink.axis} />
          <Tc x={x0 + 6} y={28} a="start" hi={E - 4} c={ink.neutral}>lamp</Tc>
          <C x={x0 + 0.8 * w} y={26} r={6} c={ink.lamp} fill={ink.lamp} />
          <L plain c={ink.line} sw={2} p={[[x0 + 6, rail], [x0 + w - 6, rail]]} />
          <Tc x={x0 + w - 6} y={rail + 16} a="end" hi={x0 + w - 4} c={ink.muted}>rail</Tc>
          <R x={tx - 12} y={rail - 6} w={24} h={12} c={ink.trolley} fill={ink.trolley} o={0.35} />
          <Tc x={tx - 16} y={rail + 18} a="end" hi={E - 4} c={ink.trolley}>trolley</Tc>
          <L plain c={ink.neutral} sw={1.3} p={[[tx, rail + 6], [cx, 96]]} />
          <L plain c={ink.claw} sw={2.2} p={[[cx - 9, 104], [cx - 5, 96], [cx + 5, 96], [cx + 9, 104]]} />
          <Tc x={cx + 14} y={100} a="start" hi={E - 4} c={ink.claw}>claw, swinging</Tc>
          <L plain c={ink.rule} sw={1.4} dash="3 3" p={[[tx, 96], [cx, 96]]} />
          <Tc x={tx - 4} y={88} a="end" hi={E - 4} c={ink.rule}>offset</Tc>
          {[0, 1, 2, 3, 4].map(i => <C key={i} x={x0 + 0.18 * w + i * 9} y={130 - (i % 2) * 5} r={4.5} c={ink.muted} fill={ink.fill} />)}
          <Tc x={x0 + 0.18 * w + 50} y={133} a="start" hi={E - 4} c={ink.muted}>toys</Tc>
          {['lamp', 'rail', 'claw'].map((band, b) => <g key={band}>
            <Tc x={x0} y={160 + b * 22} a="start" hi={E - 4} c={[ink.lamp, ink.trolley, ink.claw][b]}>{`${band}: 4 cells`}</Tc>
            {slopes.map((sl, j) => {
              const bx = x0 + 0.5 * w + j * 0.12 * w, lit = b === 0 ? [1, 0.8, 0.6, 0.4][j] : 0.5 + sl * (tx - x0 - 0.5 * w) / w;
              return <R key={j} x={bx} y={150 + b * 22} w={0.1 * w} h={14} r={1} c={[ink.lamp, ink.trolley, ink.claw][b]} fill={[ink.lamp, ink.trolley, ink.claw][b]} o={Math.max(0.08, Math.min(0.9, lit * 0.8))} />;
            })}
          </g>)}
          <Tc x={x0} y={222} a="start" hi={E - 4} c={ink.neutral}>cell slopes −0.5 −0.2 +0.2 +0.5</Tc>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ F2 one imagined step, and the plan */

export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="One imagined step and the plan. The readings go through the encoder and become a description. The forecaster is given the last two descriptions and the push and forecasts the next description. Fed back into itself for every step that is left, it gives the description at the drop; its distance to the goal picture's description is the energy of that list of pushes. Of 64 lists, the 8 lowest guide the next 64, three rounds; the first push of the best is done, and everything is planned again." height={210} max={300}>
      {E => {
        const bw = Math.min(100, (E - 28) / 3), y1 = 22, y2 = 92;
        const box = (x, y, text, c, sub) => <g><R x={x} y={y} w={bw} h={36} c={c} /><Tc x={x + bw / 2} y={y + 16} hi={E - 2} c={c}>{text}</Tc>{sub && <Tc x={x + bw / 2} y={y + 30} hi={E - 2} c={ink.muted}>{sub}</Tc>}</g>;
        const xa = 6, xb = (E - bw) / 2, xc = E - bw - 6;
        return <g>
          {box(xa, y1, 'readings', ink.neutral, '12 cells')}
          {box(xb, y1, 'encoder', ink.learned, 'fit once')}
          {box(xc, y1, 'code_t', ink.learned, 'k numbers')}
          <L c={ink.line} p={[[xa + bw, y1 + 18], [xb, y1 + 18]]} />
          <L c={ink.line} p={[[xb + bw, y1 + 18], [xc, y1 + 18]]} />
          {box(xa, y2, 'code_t−1', ink.learned)}
          {box(xb, y2, 'forecaster', ink.learned, '+ the push')}
          {box(xc, y2, 'code_t+1', ink.learned, 'forecast')}
          <L c={ink.line} p={[[xc + bw / 2, y1 + 36], [xc + bw / 2, y1 + 52], [xb + bw * 0.7, y1 + 52], [xb + bw * 0.7, y2]]} />
          <L c={ink.line} p={[[xa + bw, y2 + 18], [xb, y2 + 18]]} />
          <L c={ink.line} p={[[xb + bw, y2 + 18], [xc, y2 + 18]]} />
          <L c={ink.claw} dash="4 3" p={[[xc + bw / 2, y2 + 36], [xc + bw / 2, y2 + 52], [xb + bw * 0.3, y2 + 52], [xb + bw * 0.3, y2 + 36]]} />
          <Tc x={E / 2} y={y2 + 66} hi={E - 4} c={ink.claw}>fed back for every step left</Tc>
          <Tc x={8} y={y2 + 86} a="start" hi={E - 4} c={ink.neutral}>energy: distance to the goal</Tc>
          <Tc x={8} y={y2 + 102} a="start" hi={E - 4} c={ink.muted}>64 tries, 3 rounds, re-plan</Tc>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ F5 what the objective keeps */

const placementShares = (hall, placement) => {
  if (placement === 'between') return results.shares[hall];
  if (hall === 'draught') return results.placements.draught[placement].map(r => r.shares);
  return results.placements.calmTuning[placement].map(r => r.shares);
};
export const keptOf = (hall, placement) => {
  const rows = placement === 'between' ? results.keeps[hall] : hall === 'draught' ? results.placements.draught[placement].map(r => r.keeps) : results.placements.calmTuning[placement].map(r => r.keeps);
  const count = {}; rows.forEach(k => { count[k] = (count[k] || 0) + 1; });
  return { rows, count };
};

export function SharesPanel({ hall, placement, E, y0 }) {
  const sh = placementShares(hall, placement), kept = keptOf(hall, placement);
  const lo = -5.2, hi = -1, x0 = 70, x1 = E - 58, X = v => x0 + (Math.max(lo, Math.min(hi, Math.log10(v))) - lo) / (hi - lo) * (x1 - x0);
  const top = Object.entries(kept.count).sort((a, b) => b[1] - a[1])[0][0];
  return <g>
    {['trolley', 'claw', 'lamp'].map((name, i) => {
      const v = median(sh.map(s => s[name])), y = y0 + i * 18, keep = top.split('+').includes(name), c = ink[name];
      return <g key={name}><Tc x={4} y={y + 11} a="start" hi={x0 - 4} c={c}>{name}</Tc>
        <R x={x0} y={y + 2} w={X(v) - x0} h={11} r={1} c={c} fill={keep ? c : 'none'} o={keep ? 0.7 : undefined} dash={keep ? undefined : '3 2'} />
        <Tc x={E - 4} y={y + 11} a="end" hi={E - 2} c={ink.text}>{v < 0.0001 ? v.toExponential(0).replace('-', '−') : fixed(v, 4)}</Tc></g>;
    })}
  </g>;
}

export function KeptFigure() {
  const [hall, setHall] = useState('draught');
  const P = ['below', 'between', 'above'];
  return <Figure id="kept">
    <Key items={[{ name: 'kept by the objective’s best two-number description', shape: 'square', c: ink.neutral }, { name: 'dropped (dashed outline)', shape: 'square', c: ink.neutral, hollow: true }]} />
    <Canvas label={`Unforeseeable share of the trolley, the claw and the lamp, on a scale of powers of ten, for the three placements of the lamp's wander, in the ${hall} hall, medians over the seeds. ${P.map(p => `Lamp ${p}: best size-2 description keeps ${Object.keys(keptOf(hall, p).count).join(' or ')}`).join('. ')}.`} height={3 * 76 + 20} max={300}>
      {E => <g>{P.map((p, j) => <g key={p}>
        <Tc x={4} y={14 + j * 76} a="start" hi={E - 4} c={ink.text} b>{`lamp placed ${p}${hall === 'calm' && p !== 'between' ? ' (tuning seeds)' : ''}`}</Tc>
        <SharesPanel hall={hall} placement={p} E={E} y0={20 + j * 76} />
      </g>)}
        <Tc x={70} y={3 * 76 + 14} a="start" hi={E - 4} c={ink.muted}>share, 0.00001 to 0.1, powers of ten</Tc></g>}
    </Canvas>
    <FlowControls><FlowChoice label="Hall" value={hall} onChange={setHall} options={[['calm', 'calm'], ['draught', 'draughty']]} /></FlowControls>
  </Figure>;
}

/* ------------------------------------------------ F6 every seed, every arm */

export const ARMS = [
  ['true simulator', 'true simulator', 'the state and the equations', ink.muted],
  ['hand-made, cost on the claw', 'hand-made, cost on the claw', 'that the claw counts', ink.rule],
  [HAND, 'hand-made, distance to goal', 'nothing more', ink.rule],
  ['raw readings, as they are', 'raw readings', 'nothing', ink.rule],
  ['reflex, four dials, polished', 'tuned reflex', 'goal place, 300 scored plays', ink.rule],
  ['reflex: push towards the goal', 'push-towards reflex', 'the goal’s place', ink.rule],
  ["all whitened directions, distance in the cells' units", 'everything, cells’ units', 'nothing', ink.learned],
  ['all whitened directions', 'everything, nothing chosen', 'nothing', ink.learned],
  ["local search's other ending", 'local search’s other end', 'nothing', ink.learned],
  [SIZE2, 'objective’s best, size 2', 'nothing', ink.learned],
  ["objective's best, size 1", 'objective’s best, size 1', 'nothing', ink.learned],
  ['joystick untouched', 'joystick untouched', '—', ink.muted],
];

export function ResultsFigure() {
  const [hall, setHall] = useState('draught');
  const rows = ARMS.filter(([a]) => results.rms[hall][a] && results.rms[hall][a].every(v => v !== null));
  const lo = -4.2, hi = 0.85, RH = 36;
  return <Figure id="results">
    <Key items={[{ name: 'one final seed (200 plays)', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'median of the ten', shape: 'diamond', c: ink.claw }, { name: 'exact floor', line: true, c: ink.muted, dash: '4 3' }]} />
    <Canvas label={`Root mean square miss of every arm in the ${hall} hall, each of the ten final seeds as a ring, on a scale of powers of ten from 0.0001 to 7. ${rows.map(([a, n]) => `${n}: median ${fixed(median(results.rms[hall][a]), 4)}`).join('; ')}.`} height={rows.length * RH + 50} max={320}>
      {E => {
        const x0 = 8, x1 = E - 8, X = v => x0 + (Math.max(lo, Math.min(hi, Math.log10(Math.max(v, 1e-9)))) - lo) / (hi - lo) * (x1 - x0);
        const fl = results.floor[hall], bottom = rows.length * RH + 8;
        return <g>
          {rows.map(([a, name, , c], i) => {
            const y = 10 + i * RH, v = results.rms[hall][a];
            return <g key={a}><Tc x={4} y={y + 6} a="start" hi={E - 4} c={c}>{name}</Tc>
              {[0.0001, 0.001, 0.01, 0.1, 1].map(t => <L key={t} plain c={ink.axis} sw={0.8} p={[[X(t), y + 12], [X(t), y + 30]]} />)}
              {fl > 0 && <L plain c={ink.muted} dash="3 2" sw={1.6} p={[[X(fl), y + 11], [X(fl), y + 31]]} />}
              {v.map((m, j) => <Mark key={j} x={X(m)} y={y + 21} size={3.4} c={c} hollow />)}
              <Mark x={X(median(v))} y={y + 21} size={3.6} shape="diamond" c={ink.claw} /></g>;
          })}
          {[0.0001, 0.001, 0.01, 0.1, 1].map(t => <Tc key={t} x={X(t)} y={bottom + 14} hi={E - 2} c={ink.muted}>{String(t)}</Tc>)}
          <Tc x={x1} y={bottom + 30} a="end" hi={x1} c={ink.muted}>miss at the drop (log scale)</Tc>
        </g>;
      }}
    </Canvas>
    <FlowControls><FlowChoice label="Hall" value={hall} onChange={setHall} options={[['calm', 'calm'], ['draught', 'draughty']]} /></FlowControls>
  </Figure>;
}

/* ------------------------------------------------ F7 the account that looks clean */

export function AccountFigure() {
  const tr = results.trace[SIZE2].trace, th = results.trace[HAND].trace;
  const play = 0, goal = results.trace.goal[play];
  return <Figure id="account">
    <Key items={[{ name: 'trolley, plan in the size-2 description', line: true, c: ink.trolley }, { name: 'claw, same plan', line: true, c: ink.claw }, { name: 'claw, hand-made numbers’ plan', line: true, c: ink.rule, dash: '4 3' }, { name: 'goal', line: true, c: ink.neutral, dash: '1 3' }]} />
    <Canvas label={`One recorded play of the draughty hall, final seed 9101: the trolley and the claw over twenty steps under the plan made in the objective's best two-number description, and the claw under the hand-made numbers' plan. The goal is at ${fixed(goal, 2)}. At the drop the size-2 plan's trolley is still ${fixed(Math.abs(tr[tr.length - 1][play][0] - goal), 2)} from the goal and moving about ${fixed(Math.abs(tr[tr.length - 1][play][0] - tr[tr.length - 2][play][0]), 2)} a step; its claw drops ${fixed(Math.abs(tr[tr.length - 1][play][1] - goal), 2)} from the goal, the hand-made plan's claw ${fixed(Math.abs(th[th.length - 1][play][1] - goal), 2)} from it.`} height={170} max={300}>
      {E => {
        const all = [...tr.map(s => s[play]).flat(), ...th.map(s => s[play][1]), goal];
        const ymin = Math.min(...all) - 0.3, ymax = Math.max(...all) + 0.3, x0 = 36, x1 = E - 8, y0 = 12, y1 = 140;
        const X = t => x0 + t / 20 * (x1 - x0), Y = v => y1 - (v - ymin) / (ymax - ymin) * (y1 - y0);
        return <g>
          <L plain c={ink.axis} p={[[x0, y1], [x1, y1]]} />
          <Tc x={x0} y={y1 + 16} a="start" hi={E - 4} c={ink.muted}>step 0</Tc><Tc x={x1} y={y1 + 16} a="end" hi={x1} c={ink.muted}>drop, step 20</Tc>
          <L plain c={ink.neutral} sw={1.2} dash="1 3" p={[[x0, Y(goal)], [x1, Y(goal)]]} />
          <L plain c={ink.trolley} sw={2} p={tr.map((s, t) => [X(t), Y(s[play][0])])} />
          <L plain c={ink.claw} sw={2} p={tr.map((s, t) => [X(t), Y(s[play][1])])} />
          <L plain c={ink.rule} sw={1.8} dash="4 3" p={th.map((s, t) => [X(t), Y(s[play][1])])} />
          <Tc x={4} y={Y(tr[0][play][0]) + 4} a="start" hi={x0 - 2} c={ink.muted}>start</Tc>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ F8 pooled or per place */

export function PoolFigure() {
  const slopes = [-0.5, -0.2, 0.2, 0.5];
  return <Figure id="pool">
    <Canvas label="The four cells of the rail band for a trolley at 8 and at 16. Each cell is brighter or dimmer in a straight line; their mean is 0.5 in both cases, so the average over the band says nothing about where the trolley is. A weighted reading with weights equal to the slopes gives two different numbers." height={150} max={300}>
      {E => {
        const x0 = 70, bw = (E - x0 - 20) / 4;
        return <g>{[8, 16].map((p, r) => {
          const vals = slopes.map(s => 0.5 + s * (p - 12) / 12), y = 14 + r * 62;
          return <g key={p}><Tc x={4} y={y + 22} a="start" hi={x0 - 4} c={ink.trolley}>{`at ${p}`}</Tc>
            {vals.map((v, j) => <g key={j}><R x={x0 + j * bw} y={y + 36 - 34 * v} w={bw - 6} h={34 * v} r={1} c={ink.trolley} fill={ink.trolley} o={0.55} /><Tc x={x0 + j * bw + (bw - 6) / 2} y={y + 50} hi={E - 2} c={ink.neutral}>{fixed(v, 3)}</Tc></g>)}
            <Tc x={E - 4} y={y + 8} a="end" hi={E - 4} c={ink.text}>{`mean ${fixed(vals.reduce((a, b) => a + b) / 4, 3)}`}</Tc></g>;
        })}
          <Tc x={4} y={146} a="start" hi={E - 4} c={ink.muted}>pooled: 0.5 at both places</Tc></g>;
      }}
    </Canvas>
  </Figure>;
}
