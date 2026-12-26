import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './NpShared.jsx';
import { HOURS, exact, network, oneBell, placeByPlace, stream, wholeNights } from '../../../data/neural-processes-model.js';
import results from '../../../data/neural-processes-results.js';

/* Drawings of the lesson Conditional Neural Processes (CNP) & Neural Processes. Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
export const degrees = v => v + 5;
/** Axes of a night: hours across, degrees upward. Curves inside are stored as degrees minus 5. */
export function nightFrame(E, { left = 24, top = 6, base = 130, low = 0.6, high = 9.4 } = {}) {
  const x = scale(0, 10, left, E - 6), t = scale(low, high, base, top), y = v => t(Math.max(low, Math.min(high, degrees(v))));
  return { x, y, t, left, base, top };
}
export function NightAxes({ E, f, name = 'hours since the van left' }) {
  return <g><L plain c={ink.axis} p={[[f.left, f.top], [f.left, f.base], [E - 6, f.base]]} />
    {[2, 4, 6, 8].map(v => <T key={v} x={f.left - 4} y={f.t(v) + 3.5} a="end">{v}</T>)}
    {[0, 2, 4, 6, 8, 10].map(v => <T key={v} x={f.x(v) - (v === 10 ? 4 : 0)} y={f.base + 13}>{v}</T>)}
    {name && <T x={(f.left + E) / 2} y={f.base + 27}>{name}</T>}</g>;
}
export const Curve = ({ f, night, c, sw = 1.8, dash }) => <L plain c={c} sw={sw} dash={dash} p={night.map((v, i) => [f.x(HOURS[i]), f.y(v)])} />;
export function Band({ f, bell, c, o = 0.24 }) {
  const edge = side => bell.middle.map((m, i) => [f.x(HOURS[i]), f.y(m + side * 1.96 * bell.spread[i])]);
  return <g><L plain close c={c} fill={c} o={o} sw={1.2} p={[...edge(1), ...edge(-1).reverse()]} /><Curve f={f} night={bell.middle} c={c} sw={2} /></g>;
}
export const Limit = ({ f, E }) => <L plain c={ink.broken} dash="4 4" sw={1.3} p={[[f.left, f.t(6)], [E - 6, f.t(6)]]} />;
/** One night of a world with `count` readings at places that depend only on the seed. */
export function drawNight(world, count, seed) {
  const night = wholeNights(exact([], world), 1, seed)[0], random = stream(seed + 5000);
  const order = HOURS.map((_, i) => [random.next(), i]).sort((a, b) => a[0] - b[0]).map(r => r[1]);
  return { night, readings: order.slice(0, count).map(i => ({ i, y: night[i] })) };
}

const FIRST = [{ i: 8, y: -0.4 }, { i: 18, y: 0.7 }, { i: 28, y: 0.4 }];
export function NightFigure() {
  const past = wholeNights(exact([], 'steady'), 14, 2);
  return <Figure id="night"><Canvas label="Fourteen past nights as thin lines between about 2 and 9 degrees. Tonight only three readings are known: 4.6 degrees after 2 hours, 5.7 after 4.5 hours, 5.4 after 7 hours. A dashed line marks 6 degrees." height={160} max={340}>
    {E => { const f = nightFrame(E); return <g>
      {past.map((n, i) => <Curve key={i} f={f} night={n} c={ink.axis} sw={1.1} />)}<Limit f={f} E={E} />
      {FIRST.map(r => <Mark key={r.i} x={f.x(HOURS[r.i])} y={f.y(r.y)} c={ink.truth} size={4.2} />)}<NightAxes E={E} f={f} /></g>; }}
  </Canvas><Key items={[{ name: 'tonight’s readings, °C', shape: 'circle', c: ink.truth }, { name: 'past nights', line: true, c: ink.line }, { name: '6 °C', line: true, dash: '4 4', c: ink.broken }]} /></Figure>;
}

export function EncoderFigure() {
  const rows = [['2 h, 4.6°', [0.2, 0.9, 0.5]], ['4.5 h, 5.7°', [0.7, 0.3, 0.8]], ['7 h, 5.4°', [0.6, 0.6, 0.2]]];
  const mean = [0.5, 0.6, 0.5];
  return <Figure id="encoder"><Canvas label="Three readings. The same small network turns each one into a short column of numbers r1, r2, r3. The columns are averaged place by place into one column r. Together with an asked hour, r goes into a second network, which gives a middle and a spread." height={208} max={330}>
    {E => {
      const col = (v, x, y, c) => v.map((h, i) => <R key={i} x={x} y={y + i * 10} w={13} h={9} c={c} fill={c} o={0.15 + 0.75 * h} sw={1} />), mid = E * 0.52, end = E - 46;
      return <g>
        <T x={2} y={10} a="start">reading</T><T x={mid} y={10}>features</T><T x={E - 4} y={10} a="end">average</T>
        {rows.map(([name, v], j) => { const y = 20 + j * 42; return <g key={name}>
          <T x={2} y={y + 18} a="start" c={ink.truth}>{name}</T><L p={[[76, y + 14], [mid - 12, y + 14]]} c={ink.net} />
          {col(v, mid - 7, y, ink.net)}<L p={[[mid + 11, y + 14], [end + 14, 62 + 14 + (j - 1) * 9]]} c={ink.line} /></g>; })}
        {col(mean, end + 18, 62, ink.exact)}<T x={end + 25} y={103} c={ink.exact} b>r</T>
        <L p={[[end + 24, 108], [end + 24, 168], [E * 0.62 + 4, 168]]} c={ink.exact} />
        <T x={2} y={172} a="start" c={ink.truth}>ask: 9 h</T><L p={[[54, 168], [E * 0.36 - 3, 168]]} c={ink.truth} />
        <R x={E * 0.36} y={157} w={E * 0.26} h={22} c={ink.net} /><T x={E * 0.49} y={172} c={ink.net}>answer</T>
        <L p={[[E * 0.49, 180], [E * 0.49, 192]]} c={ink.net} /><T x={E * 0.49} y={204}>middle and spread at 9 h</T>
      </g>;
    }}
  </Canvas></Figure>;
}

export function ScoreFigure() {
  const bells = [['6 ± 0.5', 6, 0.5, ink.exact, '−0.73'], ['6 ± 2', 6, 2, ink.net, '−1.64'], ['4 ± 0.5', 4, 0.5, ink.kinds, '−12.73']];
  return <Figure id="score"><Canvas label="Three bells for the same hour and the true temperature 6.5. The bell 6 plus or minus 0.5 is highest at the truth, log score minus 0.73. The wide bell 6 plus or minus 2 scores minus 1.64. The narrow bell at 4 is almost zero there and scores minus 12.73." height={128} max={330}>
    {E => {
      const x = scale(0, 10, 6, E - 6), tall = v => 92 - v * 100;
      return <g>{bells.map(([n, m, s, c]) => <L key={n} plain c={c} sw={2} p={Array.from({ length: 161 }, (_, i) => i / 16).map(v => [x(v), tall(Math.exp(-0.5 * ((v - m) / s) ** 2) / s / 2.5066)])} />)}
        <L plain c={ink.truth} dash="3 3" p={[[x(6.5), 8], [x(6.5), 92]]} /><L plain c={ink.axis} p={[[6, 92], [E - 6, 92]]} />
        {[0, 2, 4, 6, 8, 10].map(v => <T key={v} x={x(v) + (v === 0 ? 3 : v === 10 ? -5 : 0)} y={105}>{v}</T>)}<T x={E / 2} y={121}>degrees at the asked hour</T></g>;
    }}
  </Canvas><Key items={[...bells.map(([n, , , c, v]) => ({ name: `${n}: log score ${v}`, line: true, c })), { name: 'what it really was, 6.5', line: true, dash: '3 3', c: ink.truth }]} /></Figure>;
}

export function DoorFigure() {
  const read = [0.12, 0.42, 0.62, 0.9], ask = [0.2, 0.75];
  const weight = (a, b) => Math.exp(-0.5 * ((a - b) / 0.14) ** 2);
  return <Figure id="door"><Canvas label="Left: four readings go into one average, and both asked places receive that same average. Right: each asked place takes its own average, with thick lines to the readings near it and thin lines to the others." height={148} max={360}>
    {E => {
      const half = (E - 12) / 2;
      return <g>{[0, half + 12].map((left, k) => {
        const x = scale(0, 1, left + 6, left + half - 6), mid = left + half / 2;
        return <g key={k}><T x={mid} y={10} b c={k ? ink.exact : ink.net}>{k ? 'own average' : 'one average'}</T>
          {k ? ask.map(a => read.map(r => <L key={`${a}${r}`} plain c={ink.exact} sw={0.6 + 4.4 * weight(a, r)} p={[[x(r), 38], [x(a), 108]]} />))
            : <g>{read.map(r => <L key={r} plain c={ink.net} sw={2} p={[[x(r), 38], [mid, 74]]} />)}{ask.map(a => <L key={a} plain c={ink.net} sw={2} p={[[mid, 74], [x(a), 108]]} />)}<Mark x={mid} y={74} c={ink.net} size={6} /></g>}
          {read.map(r => <Mark key={r} x={x(r)} y={34} c={ink.truth} size={4} />)}{ask.map(a => <Mark key={a} x={x(a)} y={112} shape="square" hollow c={ink.truth} size={4} />)}</g>;
      })}<T x={E / 2} y={26}>readings</T><T x={E / 2} y={134}>asked places</T></g>;
    }}
  </Canvas></Figure>;
}

export function MissFigure() {
  const { night, readings } = drawNight('steady', 10, 31);
  const rows = [['CNP', network('cnp-steady', readings), ink.net], ['attentive', network('attentive-steady', readings), ink.net], ['exact', oneBell(exact(readings, 'steady')), ink.exact]];
  return <Figure id="miss"><Canvas label="One steady night with ten readings, answered three times. The band of the CNP is wide and passes beside several readings. The attentive band passes close to them. The exact band closes at every reading." height={286} max={340}>
    {E => <g>{rows.map(([name, bell, c], k) => {
      const f = nightFrame(E, { top: 14 + k * 88, base: 84 + k * 88 });
      return <g key={name}><Band f={f} bell={bell} c={c} /><Curve f={f} night={night} c={ink.truth} sw={1.1} dash="2 3" />{readings.map(r => <Mark key={r.i} x={f.x(HOURS[r.i])} y={f.y(r.y)} c={ink.truth} size={2.8} />)}
        <L plain c={ink.axis} p={[[f.left, f.top], [f.left, f.base], [E - 6, f.base]]} />{[2, 5, 8].map(v => <T key={v} x={20} y={f.t(v) + 3.5} a="end">{v}</T>)}<T x={28} y={f.top - 3} a="start" c={c} b>{name}</T></g>;
    })}{[0, 2, 4, 6, 8].map(v => <T key={v} x={scale(0, 10, 24, E - 6)(v)} y={273}>{v}</T>)}<T x={E - 6} y={273} a="end">hours</T></g>}
  </Canvas><Key items={[{ name: 'readings', shape: 'circle', c: ink.truth }, { name: 'the whole night, seen in the morning', line: true, dash: '2 3', c: ink.truth }, { name: 'line and band: middle and 95% range, °C', shape: 'square', c: ink.net }]} /></Figure>;
}

const PAIR = [{ i: 8, y: 0.5 }, { i: 28, y: 0.5 }];
export function DrawnFigure() {
  const belief = exact(PAIR, 'fault'), both = [['place by place', placeByPlace(oneBell(belief), 3, 8), ink.kinds], ['whole nights', wholeNights(belief, 3, 11), ink.exact]];
  return <Figure id="drawn"><Canvas label="Three nights drawn place by place jump up and down at every reading. Three whole nights drawn from the exact answer are smooth, and some of them step up once. All pass near 5.5 degrees at 2 and at 7 hours." height={222} max={340}>
    {E => <g>{both.map(([name, nights, c], k) => {
      const f = nightFrame(E, { top: 14 + k * 100, base: 96 + k * 100 });
      return <g key={name}><Limit f={f} E={E} />{nights.map((n, i) => <Curve key={i} f={f} night={n} c={c} sw={1.4} dash={[undefined, '5 3', '2 2'][i]} />)}
        {PAIR.map(r => <Mark key={r.i} x={f.x(HOURS[r.i])} y={f.y(r.y)} c={ink.truth} size={4} />)}<L plain c={ink.axis} p={[[f.left, f.top], [f.left, f.base], [E - 6, f.base]]} />
        {[2, 4, 6, 8].map(v => <T key={v} x={20} y={f.t(v) + 3.5} a="end">{v}</T>)}<T x={28} y={f.top - 3} a="start" c={c} b>{name}</T></g>;
    })}{[0, 2, 4, 6, 8].map(v => <T key={v} x={scale(0, 10, 24, E - 6)(v)} y={210}>{v}</T>)}<T x={E - 6} y={210} a="end">hours</T></g>}
  </Canvas><Key items={[{ name: 'the two readings, 5.5 °C', shape: 'circle', c: ink.truth }, { name: '6 °C', line: true, dash: '4 4', c: ink.broken }]} /></Figure>;
}

export function ChanceFigure() {
  const rows = results.sameReading;
  return <Figure id="chance"><Canvas label={`Chance that the flowers are lost when the same temperature is read at 2 and at 7 hours, fault nights. ${rows.map(r => `${r[0]} degrees: whole nights ${r[1]}, place by place ${r[2]}`).join('. ')}.`} height={150} max={330}>
    {E => {
      const x = scale(4, 7, 34, E - 10), y = scale(0, 1, 112, 10);
      return <g>{[[1, ink.exact, undefined], [2, ink.kinds, '5 3']].map(([k, c, dash]) => <g key={k}><L plain c={c} sw={2.2} dash={dash} p={rows.map(r => [x(r[0]), y(r[k])])} />{rows.map(r => <Mark key={r[0]} x={x(r[0])} y={y(r[k])} c={c} shape={k === 1 ? 'circle' : 'square'} size={3} />)}</g>)}
        <L plain c={ink.axis} p={[[28, 8], [28, 116], [E - 6, 116]]} />{[0, 0.5, 1].map(v => <T key={v} x={24} y={y(v) + 3.5} a="end">{v}</T>)}
        {[4, 5, 6, 7].map(v => <T key={v} x={x(v)} y={129}>{v}</T>)}<T x={(28 + E) / 2} y={144}>degrees, read twice</T></g>;
    }}
  </Canvas><Key items={[{ name: 'chance from whole nights', shape: 'circle', c: ink.exact }, { name: 'chance place by place', shape: 'square', c: ink.kinds }]} /></Figure>;
}

/** Distance from the exact answer (one bell), every run a mark. */
export function GapFigure() {
  const arms = [['kinds of night', 'kinds', ink.kinds, 'square'], ['attentive', 'attentive', ink.net, 'circle'], ['CNP', 'cnp', ink.net, 'diamond'], ['similar nights', 'similar nights', ink.neutral, 'triangle'], ['one kernel', 'one kernel', ink.neutral, 'cross']];
  const all = arms.flatMap(a => ['3', '10'].flatMap(k => results.gaps[k][a[1]])), far = Math.ceil(Math.max(...all) * 10) / 10;
  return <Figure id="gap"><Canvas label={`Points of log score lost against the exact answer on fault nights, five runs each. ${['3', '10'].map(k => `${k} readings: ${arms.map(a => `${a[0]} ${fixed(results.gaps[k][a[1]].reduce((s, v) => s + v, 0) / 5, 2)}`).join(', ')}`).join('. ')}.`} height={228} max={340}>
    {E => {
      const x = scale(0, far, 104, E - 10);
      return <g>{['3', '10'].map((k, j) => <g key={k}><T x={2} y={12 + j * 98} a="start" b c={ink.truth}>{`${k} readings`}</T>
        {arms.map(([name, key, c, shape], i) => { const y = 27 + j * 98 + i * 15; return <g key={key}><T x={98} y={y + 3.5} a="end">{name}</T><L plain c={ink.fill} p={[[104, y], [E - 10, y]]} />{results.gaps[k][key].map((v, r) => <Mark key={r} x={x(v)} y={y} c={c} shape={shape} size={2.8} hollow={shape !== 'cross'} />)}</g>; })}</g>)}
        <L plain c={ink.axis} p={[[x(0), 18], [x(0), 198], [E - 10, 198]]} />{[0, 0.2, 0.4, 0.6].filter(v => v <= far).map(v => <T key={v} x={x(v)} y={211}>{v}</T>)}<T x={(104 + E) / 2} y={224}>behind exact</T></g>;
    }}
  </Canvas></Figure>;
}
