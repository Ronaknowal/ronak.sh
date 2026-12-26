import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './MbayShared.jsx';
import { Hill, Range, asBelief, height, scale } from './MbayFigures.jsx';
import { ONE_MAKER, SHOP, TWO_MAKERS, beliefSlope, chanceBelow, crowdBelief, habitBelief, logScore, newClocks, particleStep, pointCover, range95, resultBelief, spacedStarts } from '../../../data/meta-bayes-model.js';
import results from '../../../data/meta-bayes-results.js';

/* Labs of the lesson Bayesian Meta-Learning (BMAML, VERSA). */

const DAYS = [1, 3, 7, 14, 30, 60];
const whole = v => fixed(v, Math.abs(v) < 9.95 ? 1 : 0);

export function BeliefLab() {
  const [readings, setReadings] = useState(3), [spread, setSpread] = useState(2), [wobble, setWobble] = useState(2), [when, setWhen] = useState(4);
  const days = DAYS[when], m = 3, before = [{ share: 1, centre: 0, spread }];
  const habit = habitBelief(m, before, { wobble, readings }), after = resultBelief(habit, { wobble, days });
  const [low, high] = range95(after), middle = after[0].middle, half = 1.96 * wobble * Math.sqrt(days), cover = pointCover({ wobble, spread, readings, days });
  return <FlowLab id="mbay-belief-lab" label="How sure after a few days?">
    <Canvas label={`Belief about the habit before and after ${readings} reading${readings > 1 ? 's' : ''} with mean 3. After: middle ${fixed(habit[0].middle, 2)}, spread ${fixed(habit[0].spread, 2)}. After ${days} day${days > 1 ? 's' : ''} the range of the belief is ${whole(low)} to ${whole(high)} minutes, the range of the single answer ${whole(middle - half)} to ${whole(middle + half)}.`} height={186} fit max={350}>
      {E => {
        const xs = [-8, 8], x = scale(...xs, 6, E - 6), as = asBelief(before);
        const top = Math.max(height(habit, habit[0].middle), height(as, 0)) * 1.04;
        const far = Math.max(Math.abs(low), Math.abs(high)) * 1.08, r = scale(-far, far, 8, E - 8);
        return <g>
          <Hill belief={as} x={x} xs={xs} base={70} tall={62} top={top} c={ink.neutral} />
          <Hill belief={habit} x={x} xs={xs} base={70} tall={62} top={top} c={ink.after} filled />
          <L plain c={ink.axis} p={[[x(-8), 70], [x(8), 70]]} />
          {[-6, -3, 0, 3, 6].map(v => <T key={v} x={x(v)} y={83}>{String(v).replace('-', '−')}</T>)}
          <T x={E / 2} y={97}>habit, minutes a day</T>
          <Range x={r} y={122} from={low} to={high} middle={middle} c={ink.after} /><Range x={r} y={142} from={middle - half} to={middle + half} middle={middle} c={ink.one} />
          <L plain c={ink.axis} p={[[8, 156], [E - 8, 156]]} /><L plain c={ink.axis} p={[[r(0), 153], [r(0), 159]]} />
          <T x={r(0)} y={169}>0</T><T x={E - 8} y={169} a="end">{whole(far)}</T><T x={8} y={169} a="start">{whole(-far)}</T>
          <T x={E / 2} y={183}>{`minutes off after ${days} day${days > 1 ? 's' : ''}`}</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'belief before', line: true, c: ink.neutral }, { name: 'belief after', shape: 'square', c: ink.after }, { name: 'one answer', line: true, c: ink.one }]} />
    <FlowControls>
      <FlowSlider name="Days of readings, mean 3" value={readings} min={1} max={10} step={1} onChange={setReadings} />
      <FlowSlider name="How much habits differ" value={spread} min={0.25} max={4} step={0.25} onChange={setSpread} />
      <FlowSlider name="Wobble of a day" value={wobble} min={0.25} max={4} step={0.25} onChange={setWobble} />
      <FlowSlider name="Days ahead" value={when} min={0} max={DAYS.length - 1} step={1} onChange={setWhen} format={i => DAYS[i]} />
    </FlowControls>
    <FlowReadout>Belief: <strong>{whole(low)} to {whole(high)}</strong> minutes. One answer: {whole(middle - half)} to {whole(middle + half)}; it says 95% and holds for <strong>{fixed(100 * cover, 0)}%</strong> of the clocks.</FlowReadout>
  </FlowLab>;
}

const TEST = 400, FIRST = -8, STEP = 0.1, POINTS = Array.from({ length: 161 }, (_, i) => FIRST + i * STEP);
const ways = {
  point: m => [{ share: 1, middle: 22.5 * m, spread: SHOP.wobble * Math.sqrt(SHOP.days) }],
  bell: m => resultBelief(habitBelief(m, ONE_MAKER)),
  crowd: (m, book) => crowdBelief(m, results.books[book].habits, results.books[book].wobble),
};
export function PlayBackLab() {
  const [way, setWay] = useState('bell'), [book, setBook] = useState('two'), [who, setWho] = useState('unclear');
  const band = useMemo(() => POINTS.map(m => [m, ...range95(ways[way](m, book))]), [way, book]);
  const rows = useMemo(() => newClocks(TEST, book, book === 'one' ? 21 : 22).map(clock => {
    // The ends of the range are read off the band, between two points 0.1 apart.
    const at = Math.max(0, Math.min(POINTS.length - 1.001, (clock.m - FIRST) / STEP)), i = Math.floor(at), part = at - i;
    const [low, high] = [1, 2].map(k => band[i][k] * (1 - part) + band[i + 1][k] * part);
    return { ...clock, hit: clock.y >= low && clock.y <= high, width: high - low, score: logScore(ways[way](clock.m, book), clock.y) };
  }), [way, book, band]);
  const shown = rows.filter(r => who === 'all' || Math.abs(r.m) < 0.7), hits = shown.filter(r => r.hit).length;
  const seen = band.filter(([m]) => Math.abs(m) < 5.61);
  const mean = key => shown.reduce((sum, r) => sum + r[key], 0) / shown.length;
  return <FlowLab id="mbay-play-lab" label="Play the book back">
    <Canvas label={`${shown.length} clocks: mean of the readings across, minutes off after 30 days upward. ${hits} lie inside the band of 95% ranges.`} height={186} fit max={350}>
      {E => {
        const x = scale(-5.6, 5.6, 36, E - 6), y = scale(-230, 230, 156, 6), clip = v => Math.max(-230, Math.min(230, v));
        return <g>
          <L plain close c={ink.after} fill={ink.after} o={0.2} sw={1.6} p={[...seen.map(([m, , high]) => [x(m), y(clip(high))]), ...[...seen].reverse().map(([m, low]) => [x(m), y(clip(low))])]} />
          {who === 'unclear' && [-0.7, 0.7].map(v => <L key={v} plain c={ink.muted} dash="3 3" p={[[x(v), 6], [x(v), 156]]} />)}
          {shown.map((r, i) => Math.abs(r.m) < 5.6 && Math.abs(r.y) < 230 && <Mark key={i} x={x(r.m)} y={y(r.y)} shape={r.hit ? 'circle' : 'cross'} size={r.hit ? 1.3 : 2.4} c={r.hit ? ink.truth : ink.broken} />)}
          <L plain c={ink.axis} p={[[36, 6], [36, 156], [E - 6, 156]]} />
          {[-200, 0, 200].map(v => <T key={v} x={33} y={y(v) + 3.5} a="end">{String(v).replace('-', '−')}</T>)}
          {[-4, 0, 4].map(v => <T key={v} x={x(v)} y={169}>{String(v).replace('-', '−')}</T>)}
          <T x={(30 + E) / 2} y={183}>mean of the readings</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: '95% range', shape: 'square', c: ink.after }, { name: 'inside', shape: 'circle', c: ink.truth }, { name: 'missed', shape: 'cross', c: ink.broken }]} />
    <FlowControls>
      <FlowChoice label="Range from" options={[['point', 'one answer'], ['bell', 'one bell'], ['crowd', 'the book itself']]} value={way} onChange={setWay} />
      <FlowChoice label="Shop with" options={[['one', 'one maker'], ['two', 'two makers']]} value={book} onChange={setBook} />
      <FlowChoice label="Show" options={[['all', 'all clocks'], ['unclear', 'unclear ones']]} value={who} onChange={setWho} />
    </FlowControls>
    <FlowReadout><strong>{hits} of {shown.length}</strong> inside, {fixed(100 * hits / shown.length, 0)}%. Mean width {fixed(mean('width'), 0)} minutes, mean log score <strong>{fixed(mean('score'), 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ParticlesLab() {
  const [m, setM] = useState(0), [count, setCount] = useState(5), [steps, setSteps] = useState(100), [push, setPush] = useState(true);
  const habit = habitBelief(m, TWO_MAKERS);
  const path = useMemo(() => {
    const slope = beliefSlope(habitBelief(m, TWO_MAKERS));
    let p = spacedStarts(TWO_MAKERS, count);
    const all = [p];
    for (let i = 0; i < 200; i += 1) { p = particleStep(p, slope, 0.1, push); all.push(p); }
    return all;
  }, [m, count, push]);
  const p = path[steps], stated = resultBelief(p.map(v => ({ share: 1 / count, middle: v, spread: 0 })));
  const [low, high] = range95(stated), truth = resultBelief(habit), held = chanceBelow(truth, high) - chanceBelow(truth, low);
  return <FlowLab id="mbay-particles-lab" label="Several answers that push apart">
    <Canvas label={`${count} particle${count > 1 ? 's' : ''} after ${steps} step${steps === 1 ? '' : 's'}, ${push ? 'with' : 'without'} push, at ${p.map(v => fixed(v, 2)).join(', ')}. The stated range holds with the chance ${fixed(100 * held, 0)}%.`} height={150} fit max={350}>
      {E => {
        const xs = [-4, 4], x = scale(...xs, 8, E - 8), top = 0.95;
        return <g>
          <Hill belief={habit} x={x} xs={xs} base={78} tall={72} top={top} c={ink.after} filled />
          <L plain c={ink.axis} p={[[x(-4), 78], [x(4), 78]]} />
          {path[0].map((v, i) => <L key={i} plain c={ink.muted} sw={1.2} p={[[x(v), 82], [x(p[i]), 100]]} />)}
          {p.map((v, i) => <Mark key={i} x={x(v)} y={104} size={3.6} c={ink.one} />)}
          <L plain c={ink.axis} p={[[x(-4), 112], [x(4), 112]]} />
          {[-4, -2, 0, 2, 4].map(v => <T key={v} x={x(v)} y={126}>{String(v).replace('-', '−')}</T>)}
          <T x={E / 2} y={143}>habit, minutes a day</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'belief that knows both makers', shape: 'square', c: ink.after }, { name: 'particles, with their way from the start', shape: 'circle', c: ink.one }]} />
    <FlowControls>
      <FlowSlider name="Steps" value={steps} min={0} max={200} step={5} onChange={setSteps} />
      <FlowSlider name="Mean of the readings" value={m} min={-4} max={4} step={0.25} onChange={setM} />
      <FlowChoice label="Particles" options={[[1, '1'], [5, '5'], [20, '20']]} value={count} onChange={setCount} />
      <FlowChoice label="Push" options={[[true, 'on'], [false, 'off']]} value={push} onChange={setPush} />
    </FlowControls>
    <FlowReadout>The particles state <strong>{whole(low)} to {whole(high)}</strong> minutes after 30 days and call it 95%. For clocks with these readings it holds in <strong>{fixed(100 * held, 0)}%</strong>.</FlowReadout>
  </FlowLab>;
}
