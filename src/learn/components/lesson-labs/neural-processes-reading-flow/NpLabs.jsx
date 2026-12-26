import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './NpShared.jsx';
import { Band, Curve, Limit, NightAxes, drawNight, nightFrame, scale } from './NpFigures.jsx';
import { HOURS, exact, hoursAbove, network, oneBell, placeByPlace, wholeNights } from '../../../data/neural-processes-model.js';

/* Labs of the lesson Conditional Neural Processes (CNP) & Neural Processes. */

const ORDERS = { read: [0, 1, 2], turned: [2, 0, 1] };
export function AveragesLab() {
  const [last, setLast] = useState(7), [order, setOrder] = useState('read'), [times, setTimes] = useState(1);
  const three = [[1, 2], [2, 3], [4, last]], points = ORDERS[order].flatMap(i => (i === 2 ? Array(times).fill(three[2]) : [three[i]]));
  const mean = f => points.reduce((s, p) => s + f(p), 0) / points.length;
  const x = mean(p => p[0]), y = mean(p => p[1]), xx = mean(p => p[0] * p[0]), xy = mean(p => p[0] * p[1]);
  const slope = (xy - x * y) / (xx - x * x), start = y - slope * x;
  return <FlowLab id="np-averages-lab" label="A line from four averages">
    <Canvas label={`Points ${points.map(p => `(${p[0]}, ${p[1]})`).join(', ')}. The line from their four averages has slope ${fixed(slope, 2)} and starts at ${fixed(start, 2)}.`} height={150} fit max={330}>
      {E => {
        const X = scale(0, 5, 24, E - 8), Y = scale(-2, 11, 118, 8), cut = [0, 5, (11 - start) / slope, (-2 - start) / slope].filter(v => v >= 0 && v <= 5 && start + v * slope > -2.0001 && start + v * slope < 11.0001), ends = [Math.min(...cut), Math.max(...cut)];
        return <g><L plain c={ink.exact} sw={2.2} p={ends.map(v => [X(v), Y(start + v * slope)])} />
          {three.map((p, i) => <Mark key={i} x={X(p[0])} y={Y(p[1])} c={ink.truth} size={i === 2 ? { 1: 4, 2: 5.5, 10: 9 }[times] : 4} />)}
          <L plain c={ink.axis} p={[[24, 8], [24, 118], [E - 8, 118]]} />{[0, 5, 10].map(v => <T key={v} x={20} y={Y(v) + 3.5} a="end">{v}</T>)}{[0, 1, 2, 3, 4].map(v => <T key={v} x={X(v)} y={131}>{v}</T>)}<T x={(24 + E) / 2} y={145}>x</T></g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Height of the last point" value={last} min={0} max={10} step={1} onChange={setLast} />
      <FlowChoice label="Order" options={[['read', '1, 2, 3'], ['turned', '3, 1, 2']]} value={order} onChange={setOrder} />
      <FlowChoice label="Last point read" options={[[1, 'once'], [2, 'twice'], [10, '10 times']]} value={times} onChange={setTimes} />
    </FlowControls>
    <FlowReadout>Averages in the order {order === 'read' ? '1, 2, 3' : '3, 1, 2'}: x {fixed(x, 2)}, y {fixed(y, 2)}, x² {fixed(xx, 2)}, xy {fixed(xy, 2)}. Line: start <strong>{fixed(start, 2)}</strong>, slope <strong>{fixed(slope, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

const WAYS = { exact: 'exact', cnp: 'CNP', attentive: 'attentive' };
export function TonightLab() {
  const [world, setWorld] = useState('steady'), [way, setWay] = useState('cnp'), [count, setCount] = useState(6), [which, setWhich] = useState(3);
  const { night, readings } = useMemo(() => drawNight(world, count, 100 * which + 7), [world, count, which]);
  const best = useMemo(() => oneBell(exact(readings, world)), [readings, world]);
  const bell = useMemo(() => (way === 'exact' ? best : network(`${way}-${world}`, readings)), [way, world, readings, best]);
  const known = new Set(readings.map(r => r.i)), hidden = HOURS.map((_, i) => i).filter(i => !known.has(i));
  const score = b => hidden.reduce((s, i) => s - 0.5 * ((night[i] - b.middle[i]) / b.spread[i]) ** 2 - Math.log(b.spread[i]) - 0.918939, 0) / hidden.length;
  const miss = Math.sqrt(readings.reduce((s, r) => s + (r.y - bell.middle[r.i]) ** 2, 0) / readings.length);
  const c = way === 'exact' ? ink.exact : ink.net;
  return <FlowLab id="np-tonight-lab" label="One night, answered at once">
    <Canvas label={`A ${world} night with ${count} readings, answered by: ${WAYS[way]}. Log score of the hidden places ${fixed(score(bell), 2)}, exact answer ${fixed(score(best), 2)}.`} height={160} fit max={350}>
      {E => { const f = nightFrame(E); return <g><Band f={f} bell={bell} c={c} /><Curve f={f} night={night} c={ink.truth} sw={1.2} dash="2 3" />
        {readings.map(r => <Mark key={r.i} x={f.x(HOURS[r.i])} y={f.y(r.y)} c={ink.truth} size={3.4} />)}<NightAxes E={E} f={f} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'readings, °C', shape: 'circle', c: ink.truth }, { name: 'the night, seen in the morning', line: true, dash: '2 3', c: ink.truth }, { name: 'middle and 95% range', shape: 'square', c }]} />
    <FlowControls>
      <FlowChoice label="Answer" options={Object.entries(WAYS)} value={way} onChange={setWay} />
      <FlowChoice label="Nights" options={[['steady', 'steady'], ['fault', 'with a fault']]} value={world} onChange={setWorld} />
      <FlowSlider name="Readings" value={count} min={1} max={20} step={1} onChange={setCount} />
      <FlowSlider name="Night number" value={which} min={1} max={20} step={1} onChange={setWhich} />
    </FlowControls>
    <FlowReadout>Miss at the readings themselves: <strong>{fixed(miss, 2)}°</strong>. Log score at the hidden places: <strong>{fixed(score(bell), 2)}</strong>, exact answer {fixed(score(best), 2)}.</FlowReadout>
  </FlowLab>;
}

const NIGHTS = 2000;
export function FlowersLab() {
  const [first, setFirst] = useState(5.5), [second, setSecond] = useState(5.5), [world, setWorld] = useState('fault'), [way, setWay] = useState('alone');
  const nights = useMemo(() => {
    const belief = exact([{ i: 8, y: first - 5 }, { i: 28, y: second - 5 }], world), bell = oneBell(belief);
    return { whole: wholeNights(belief, NIGHTS, 5), alone: placeByPlace(bell, NIGHTS, 6) };
  }, [first, second, world]);
  const hours = nights[way].map(hoursAbove), chance = hours.filter(h => h > 2).length / NIGHTS;
  const at = nights[way].filter(n => n[18] > 1).length / NIGHTS, mean = hours.reduce((a, b) => a + b, 0) / NIGHTS;
  const bins = Array.from({ length: 22 }, (_, b) => hours.filter(h => Math.ceil(h * 2) === b).length / NIGHTS), top = Math.max(...bins);
  const c = way === 'whole' ? ink.exact : ink.kinds;
  return <FlowLab id="np-flowers-lab" label="Are the flowers lost?">
    <Canvas label={`${NIGHTS} nights drawn ${way === 'whole' ? 'whole' : 'place by place'}: hours above 6 degrees, mean ${fixed(mean, 2)}. ${fixed(100 * chance, 0)}% have more than two hours.`} height={134} fit max={340}>
      {E => {
        /* bar b holds the nights with more than (b - 1)/2 and up to b/2 hours; bar 0 holds none */
        const x = scale(-0.5, 10.5, 8, E - 8), tall = v => 98 - v / top * 80;
        return <g>{bins.map((v, b) => v > 0 && <R key={b} x={x((b - 1) / 2) + 0.7} y={tall(v)} w={x(0.5) - x(0) - 1.4} h={98 - tall(v)} c={b > 4 ? c : ink.line} fill={b > 4 ? c : ink.line} o={0.5} sw={1} r={0.5} />)}
          <L plain c={ink.broken} dash="4 4" sw={1.5} p={[[x(2) + 0.7, 16], [x(2) + 0.7, 98]]} /><T x={x(2) + 5} y={11} a="start" c={ink.broken}>lost: more than 2 hours</T>
          <L plain c={ink.axis} p={[[8, 98], [E - 8, 98]]} />{[0, 2, 4, 6, 8, 10].map(v => <T key={v} x={x(v)} y={111}>{v}</T>)}<T x={E / 2} y={127}>hours above 6 °C in one night</T></g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Draw nights" options={[['alone', 'place by place'], ['whole', 'whole']]} value={way} onChange={setWay} />
      <FlowChoice label="Nights" options={[['steady', 'steady'], ['fault', 'with a fault']]} value={world} onChange={setWorld} />
      <FlowSlider name="Read at 2 h, °C" value={first} min={3} max={8} step={0.5} onChange={setFirst} />
      <FlowSlider name="Read at 7 h, °C" value={second} min={3} max={8} step={0.5} onChange={setSecond} />
    </FlowControls>
    <FlowReadout>Lost in <strong>{fixed(100 * chance, 0)}%</strong> of the drawn nights; {fixed(mean, 1)} hours above 6 °C on average. Above 6 °C at 4.5 h: {fixed(100 * at, 0)}%.</FlowReadout>
  </FlowLab>;
}
