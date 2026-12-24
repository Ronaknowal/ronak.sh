import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Ellipse, Eye, Fog, Key, L, R, Shapes, Strip, T, Waiting, css, db, ink, num, onPlan, planAt, useLargeText, useSaved } from './NerfShared.jsx';
import { DRUM, SPLATS, camera, decibels, drawSplats, meet, nearestPlace, oneRay, orderDamage, picture, places, ray, repaint } from '../../../data/nerf-models.js';

const grey = v => css([v, v, v], 255);

/* ------------------------------------------------------------ section 3 */

/** The hand ray: pieces to length, a beam as wide as the light that arrives, and the weights as bars. */
export function RayDrawing({ result, bars = true }) {
  const { pieces, mean, median } = result;
  return <Canvas label={`A ray from the camera on the left through four pieces: mist, gap, post and wall. ${pieces.map(p => `${p.name}: ${num(p.arrives)} of the light arrives and ${num(p.weight)} stops here`).join('; ')}.`} max={380} height={bars ? 178 : 104}>
    {E => { const X = r => 16 + (r - 0.6) / 3.4 * (E - 20), mid = 52, half = 26, light = p => Array.from({ length: 17 }, (_, i) => { const r = p.start + p.length * i / 16; return [r, p.arrives * Math.exp(-p.density * (r - p.start))]; });
      const beam = [[0.6, 1], ...pieces.flatMap(light)], base = 162;
      return <g>
        {pieces.map(p => <g key={p.name}>{p.density > 0 && <R x={X(p.start)} y={mid - 34} w={X(p.start + p.length) - X(p.start)} h={68} r={0} c={ink.line} sw={1} fill={grey(p.grey)} o={0.18 + 0.72 * (1 - Math.exp(-p.density / 2))} />}
          <T x={X(p.start + p.length / 2)} y={12}>{p.name}</T></g>)}
        <L plain close c="none" sw={0} fill={ink.two} o={0.8} p={[...beam.map(([r, v]) => [X(r), mid - half * v / 2]), ...beam.reverse().map(([r, v]) => [X(r), mid + half * v / 2])]} />
        <L plain close c={ink.one} fill={ink.one} o={0.6} p={[[3, mid], [13, mid - 6], [13, mid + 6]]} />
        {!bars && [1, 2, 2.5, 3, 4].map(r => <T key={r} x={Math.min(X(r), E - 4)} y={97} c={ink.muted}>{num(r, 1)}</T>)}
        {bars && <g><L plain c={ink.axis} sw={1} p={[[X(1), base], [X(4), base]]} />
          {pieces.map(p => { const x = X(p.start + p.length / 2), h = 44 * p.weight; return <g key={p.name}><R x={x - 8} y={base - h} w={16} h={h} r={0} c={ink.two} fill={ink.two} o={0.7} sw={1} /><T x={x} y={base - h - 4} c={ink.two}>{p.weight.toFixed(2)}</T></g>; })}
          {[1, 2, 3, 4].map(r => <T key={r} x={Math.min(X(r), E - 4)} y={175} c={ink.muted}>{r}</T>)}
          <L plain c={ink.point} sw={2} dash="4 3" p={[[X(mean), 88], [X(mean), 101]]} /><L plain c={ink.world} sw={2.4} p={[[X(median), 88], [X(median), 101]]} /></g>}
      </g>; }}
  </Canvas>;
}
export function OneRayLab() {
  const [mist, setMist] = useState(0.2), [post, setPost] = useState(2), result = oneRay(mist, post), [m, , p, w] = result.pieces;
  return <FlowLab id="nv-ray-lab" label="Which piece colours the pixel?">
    <RayDrawing result={result} />
    <FlowControls>
      <FlowSlider name="Mist density" value={mist} min={0} max={3} step={0.1} onChange={setMist} format={v => num(v, 1)} />
      <FlowSlider name="Post density" value={post} min={0} max={12} step={0.5} onChange={setPost} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>The pixel is <strong>{result.pixel.toFixed(3)}</strong>. The post stops {num(100 * p.stops, 1)}% of the light that reaches it, but {num(100 * p.arrives, 1)}% reaches it, so its weight is <strong>{p.weight.toFixed(3)}</strong>. Mist {m.weight.toFixed(3)}, wall {w.weight.toFixed(3)}.</FlowReadout>
    <Key items={[{ name: 'light that arrives (above), weight of each piece (bars)', shape: 'square', c: ink.two }, { name: `mean distance ${num(result.mean, 2)}`, line: true, dash: '4 3', c: ink.point }, { name: `median distance ${num(result.median, 2)}`, line: true, c: ink.world }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function DrumLab() {
  const [views, setViews] = useState('16'), [angle, setAngle] = useState(56), n = Number(views), near = nearestPlace(n, angle);
  const rows = useMemo(() => ({ truth: picture(angle), real: repaint('true', n, angle), drum: repaint('drum', n, angle), copy: picture(nearestPlace(n, angle)) }), [n, angle]);
  const score = key => decibels(rows[key], rows.truth), off = Math.min(Math.abs(angle - near), 360 - Math.abs(angle - near)), known = off < 1e-9;
  const ends = shape => { const cam = camera(angle); return [16, 32, 48].map(u => { const d = ray(cam, u), r = meet(shape, cam.place, d); return [cam.place, Number.isFinite(r) ? [cam.place[0] + r * d[0], cam.place[1] + r * d[1]] : null]; }).filter(v => v[1]); };
  const large = useLargeText(), side = large ? 84 : 200;
  return <FlowLab id="nv-drum-lab" label="Which new views give the wrong shape away?">
    <Canvas label={`The floor plan with the real shapes, the bare drum around them, ${n} training places and a new camera at ${angle} degrees. New picture from the true shapes: ${db(score('real'))}; from the drum: ${db(score('drum'))}; copying the nearest picture: ${db(score('copy'))}.`} max={330} height={E => Math.min(E, side) + 108}>
      {E => { const w = Math.min(E, side), p = planAt((E - w) / 2, 0, w, 3.35), y = w + 8, x = 78;
        return <g><Shapes p={p} /><L plain close c={ink.bad} sw={2} p={onPlan(p, Array.from({ length: 60 }, (_, i) => [DRUM * Math.cos(i * Math.PI / 30), DRUM * Math.sin(i * Math.PI / 30)]))} />
          {places(n).map(a => { const q = camera(a), s = n > 20 ? 0.12 : 0.3; return <L key={a} plain c={ink.one} sw={(n > 60 ? 1.2 : 2.4) / (large ? 2 : 1)} p={onPlan(p, [q.place, q.place.map((v, i) => v - s * q.ahead[i])])} />; })}
          {ends('drum').map(([a, b], i) => <L key={i} plain c={ink.point} sw={1} p={onPlan(p, [a, b])} />)}
          <Eye p={p} angle={angle} c={ink.point} hollow size={large ? 7 : 12} />
          {[['truth', 'truth', ink.point], ['real', 'shapes', ink.neutral], ['drum', 'drum', ink.bad], ['copy', 'nearest', ink.one]].map(([key, name, c], i) => <g key={key}><T x={0} y={y + i * 25 + 11} a="start" c={c}>{name}</T><Strip x={x} y={y + i * 25} w={E - x} h={16} row={rows[key]} /></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="New view at" value={angle} min={0} max={359} step={1} onChange={setAngle} format={v => `${v}°`} />
      <FlowChoice label="Training pictures" options={[['4', '4'], ['16', '16'], ['48', '48'], ['128', '128']]} value={views} onChange={setViews} />
    </FlowControls>
    <FlowReadout>{known ? <>This is a training place. True shapes, drum and copy are all <strong>exact</strong>: nothing here tells them apart.</> : <>{num(off, 1)}° from the nearest training place. True shapes <strong>{db(score('real'))}</strong>, drum <strong>{db(score('drum'))}</strong>, nearest picture {db(score('copy'))}.</>}</FlowReadout>
    <Key items={[{ name: 'training places', line: true, c: ink.one }, { name: 'the drum', line: true, c: ink.bad }, { name: 'the new camera', shape: 'triangle', hollow: true, c: ink.point }]} />
  </FlowLab>;
}

const COUNTS = ['4', '16', '48'];
/** Mixing the two nearest pictures, averaged over the 24 new views of the first plan: printed by floor_plan.py. */
const MIXED = { 4: 11.9, 16: 16.3, 48: 21.1 };
export function GridView() {
  const { data, error } = useSaved(...COUNTS.map(n => `grid-scene1-views${n}`));
  const [views, setViews] = useState('4'), [test, setTest] = useState(6), d = data && data[COUNTS.indexOf(views)];
  const angle = d ? d.test_angles[test - 1] * 180 / Math.PI : 0;
  const truth = useMemo(() => picture(angle), [angle]), copy = useMemo(() => picture(nearestPlace(Number(views), angle)), [angle, views]);
  const large = useLargeText(), side = large ? 100 : 214, half = large ? 0.55 : 1;
  if (!d) return <Waiting error={error} what="fitted plans" />;
  return <FlowLab id="nv-grid-view" label="What did the fit build, and what does a new camera see?">
    <Canvas label={`Fog fitted to ${views} pictures, seen from above, with the outlines of the real shapes. New view ${test}, at ${num(angle, 0)} degrees: the fit scores ${db(d.test_db_each[test - 1])} and copying the nearest picture ${db(d.copied_db_each[test - 1])}.`} max={330} height={E => Math.min(E, side) + 86}>
      {E => { const w = Math.min(E, side), p = planAt((E - w) / 2, 0, w, 2.15), y = w + 8, x = 78;
        return <g><Fog p={p} plan={d.plan} /><Shapes p={p} bare />{places(Number(views)).map(a => <Eye key={a} p={p} angle={a} c={ink.one} size={(views === '48' ? 6 : 9) * half} radius={2.08} />)}<Eye p={p} angle={angle} c={ink.point} hollow size={12 * half} radius={2.08} />
          {[['truth', truth, 1, ink.point], ['fit', d.test_pictures[test - 1], 255, ink.neutral], ['nearest', copy, 1, ink.one]].map(([name, row, top, c], i) => <g key={name}><T x={0} y={y + i * 26 + 11} a="start" c={c}>{name}</T><Strip x={x} y={y + i * 26} w={E - x} h={17} row={row} top={top} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Training pictures" options={COUNTS.map(n => [n, n])} value={views} onChange={setViews} />
      <FlowSlider name="New view" value={test} min={1} max={24} step={1} onChange={setTest} format={v => `${v} of 24`} />
    </FlowControls>
    <FlowReadout>This view: fit <strong>{db(d.test_db_each[test - 1])}</strong>, nearest picture {db(d.copied_db_each[test - 1])}. All 24 new views: fit {db(d.test_db)}, nearest picture {db(d.copied_db)}, mix of the two nearest {db(MIXED[views])}. Training pictures: {db(d.training_db)}.</FlowReadout>
    <Key items={[{ name: 'took a training picture', shape: 'triangle', c: ink.one }, { name: 'new view', shape: 'triangle', hollow: true, c: ink.point }, { name: 'real outlines', line: true, dash: '3 3', c: ink.neutral }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function SplatLab() {
  const [angle, setAngle] = useState(20), [order, setOrder] = useState('near'), wrong = order === 'far';
  const now = drawSplats(SPLATS, angle, wrong), right = wrong ? drawSplats(SPLATS, angle) : now, damage = orderDamage(SPLATS, angle);
  const large = useLargeText(), side = large ? 110 : 220;
  return <FlowLab id="nv-splat-lab" label="When does the order matter?">
    <Canvas label={`Five splats from above and a camera at ${angle} degrees. They are blended in the order ${now.order.join(', ')}. The wrong order changes ${damage.count} of 64 pixels.`} max={330} height={E => Math.min(E, side) + 60}>
      {E => { const w = Math.min(E, side), p = planAt((E - w) / 2, 0, w, 1.85), y = w + 8, x = 78;
        return <g>{SPLATS.map(s => <g key={s.name}><Ellipse p={p} {...s} c={css(s.colour, 255)} o={s.peak} n={1.5} /><T x={p.X(s.at[0])} y={p.Y(s.at[1] - (large ? 0.62 : 0.46)) + 4} c={ink.point}>{s.name}</T></g>)}
          <Eye p={p} angle={angle} c={ink.one} size={large ? 8 : 13} radius={1.78} />
          <T x={0} y={y + 12} a="start" c={ink.point}>near first</T><Strip x={x} y={y} w={E - x} h={18} row={right.row} />
          <T x={0} y={y + 38} a="start" c={wrong ? ink.bad : ink.neutral}>{wrong ? 'far first' : 'shown'}</T><Strip x={x} y={y + 26} w={E - x} h={18} row={now.row} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Camera at" value={angle} min={0} max={355} step={5} onChange={setAngle} format={v => `${v}°`} />
      <FlowChoice label="Blend" options={[['near', 'near first'], ['far', 'far first']]} value={order} onChange={setOrder} />
    </FlowControls>
    <FlowReadout>Blended in the order <strong>{now.order.join(' ')}</strong>. From here the wrong order would change <strong>{damage.count} of 64</strong> pixels{damage.count > 0 && <>, the strongest by {num(damage.largest, 2)} on a scale from 0 to 1</>}.{damage.count === 0 && ' Side by side, nothing covers anything.'}</FlowReadout>
  </FlowLab>;
}
