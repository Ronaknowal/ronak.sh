import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Clip, Dot, Key, L, Mark, Pick, R, T, Waiting, ink, num, useSaved } from './Gen3dShared.jsx';
import { Axis, Picture, box } from './Gen3dFigures.jsx';
import { ANY, BRIGHT, LAMP_X, SIDE, brighter, cloud, frontRow, lampDensity, lampEnd, lampLandscape, plan, sideRow, unpack } from '../../../data/gen-3d-models.js';

const grey = v => { const g = Math.round(v * 255); return `rgb(${g},${g},${g})`; };

/* ------------------------------------------------------------ section 3: two cameras */

export function CamerasLab() {
  const [depth, setDepth] = useState(3), [opacity, setOpacity] = useState(1);
  const cells = plan(depth, opacity), front = frontRow(cells), side = sideRow(cells), middle = front[5];
  return <FlowLab id="g3d-cameras-lab" label="Which camera can tell how far away the ball is?">
    <Canvas label={`A scene from above: a bright ball at distance ${depth}, a grey wall at the far end. The front camera, below, sees one row of pixels; its brightest is ${num(middle.grey, 2)}. The side camera, on the right, sees another row, in which the ball is ${depth} cells from the near end.`} max={290} height={E => E + 4}>
      {E => { const cell = (E - 52) / SIDE, x0 = 1, y0 = 1, side0 = x0 + SIDE * cell + 8, front0 = y0 + SIDE * cell + 8;
        return <g>
          {cells.map((row, z) => row.map((s, x) => <R key={`${z}-${x}`} x={x0 + x * cell} y={y0 + (SIDE - 1 - z) * cell} w={cell} h={cell} r={0} sw={0.7} c="#3a3631" fill={s.a ? grey(s.g) : 'none'} o={s.a} />))}
          {front.map((p, x) => <R key={x} x={x0 + x * cell} y={front0} w={cell} h={cell} r={0} sw={1} c={ink.computed} fill={grey(p.grey)} />)}
          {side.map((p, z) => <R key={z} x={side0} y={y0 + (SIDE - 1 - z) * cell} w={cell} h={cell} r={0} sw={1} c={ink.computed} fill={grey(p.grey)} />)}
          <T x={x0 + SIDE * cell / 2} y={front0 + cell + 13} c={ink.computed}>front camera</T>
          <T x={E} y={front0 + cell - 3} a="end" c={ink.computed}>side</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Distance from the front camera" value={depth} min={1} max={9} step={1} onChange={setDepth} />
      <FlowSlider name="Share of light each cell of the ball stops" value={opacity} min={0} max={1} step={0.1} onChange={setOpacity} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>In the front picture the pixel at the ball’s centre is {num(middle.ball, 3)} × 0.95 from the ball + {num(1 - middle.ball, 3)} × 0.35 from the wall = <strong>{num(middle.grey, 3)}</strong>. {opacity === 0 ? 'The ball is invisible to both cameras.' : <>In the side picture the ball’s centre is <strong>{depth} {depth === 1 ? 'cell' : 'cells'}</strong> from the end nearest the front camera.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: where does a run stop? */

const NOISE = [['all', '20–980'], ['low', '20–200'], ['high', '500–980']];
/** The parts of the curve that lie under `limit`, cut exactly where it crosses. */
function below(height, limit) {
  const parts = [];
  height.forEach((h, i) => {
    const before = i ? height[i - 1] : Infinity, crosses = i > 0 && (h <= limit) !== (before <= limit);
    const cut = crosses ? [LAMP_X[i - 1] + (limit - before) / (h - before) * 0.1, limit] : null;
    if (h <= limit) {
      if (before > limit) parts.push(cut ? [cut] : []);
      parts.at(-1).push([LAMP_X[i], h]);
    } else if (cut) parts.at(-1).push(cut);
  });
  return parts;
}
export function StopLab() {
  const [range, setRange] = useState('all'), [scale, setScale] = useState(1), [start, setStart] = useState(-2);
  const land = useMemo(() => lampLandscape(scale, range), [scale, range]);
  const end = lampEnd(land, start), shares = scale === 0 ? ANY : BRIGHT, at = x => land.height[Math.round((x + 3) / 0.1)];
  // The vertical scale follows the run, so its start is always in view and shallow valleys stay visible.
  const top = Math.max(at(start), 0.12);
  const share = brighter(end);
  return <FlowLab id="g3d-stop-lab" label="Where does score distillation stop, and are there photos like that?" note="The height of the upper curve is stretched to fit the run; only its valleys and slopes matter.">
    <Canvas label={`Horizontal axis: brightness of the lamp, from −3 to 5.5. Upper curve: the quantity that the update descends, with ${land.stops.length === 1 ? 'one valley' : `${land.stops.length} valleys`} at ${land.stops.map(s => num(s, 2)).join(' and ')}. A run from ${num(start, 1)} ends at ${num(end, 2)}. Lower curve: the photos the critic has seen, with peaks at −1 and 1.5.`} max={360} height={206}>
      {E => { const b = box(-3, 5.5, 0, top * 1.08, 6, E - 6, 18, 108), d = box(-3, 5.5, 0, 0.98, 6, E - 6, 126, 176);
        return <g>
          {below(land.height, top * 1.08).map((part, i) => <L key={i} plain c={ink.param} sw={2.2} p={part.map(([x, h]) => [b.X(x), b.Y(h)])} />)}
          <T x={b.right} y={11} a="end" c={ink.param}>what the update descends</T>
          <L plain close c="none" sw={0} fill={ink.input} o={0.35} p={[[d.left, d.bottom], ...LAMP_X.map(x => [d.X(x), d.Y(lampDensity(x, shares))]), [d.right, d.bottom]]} />
          <T x={d.left} y={203} a="start" c={ink.input}>{scale === 0 ? 'all photos' : '“bright” photos'}</T>
          <L plain c={ink.computed} sw={1} dash="3 3" p={[[b.X(end), b.Y(at(end))], [b.X(end), d.bottom]]} />
          <Mark x={b.X(start)} y={b.Y(at(start))} shape="circle" c={ink.computed} hollow size={4.4} />
          <Mark x={b.X(end)} y={b.Y(at(end))} shape="circle" c={ink.computed} size={4.8} />
          <Axis b={d} ticks={[-2, 0, 2, 4]} label="brightness" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'start', shape: 'circle', c: ink.computed, hollow: true }, { name: 'end of the run', shape: 'circle', c: ink.computed }]} />
    <FlowControls>
      <FlowChoice label="Noise steps" options={NOISE} value={range} onChange={setRange} />
      <FlowSlider name="Guidance scale" value={scale} min={0} max={5} step={0.5} onChange={setScale} format={v => num(v, 1)} />
      <FlowSlider name="Start" value={start} min={-3} max={5} step={0.5} onChange={setStart} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>The run ends at brightness <strong>{num(end, 2)}</strong>. {scale === 0 ? 'The average of all photos is −0.25, and their peaks are at −1 and 1.5.' : <>The “bright” photos average 0.75 and peak at 1.5; <strong>{share < 0.0005 ? 'practically none' : `${num(100 * share, 1)}%`}</strong> of them are brighter than this lamp.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: one result or many */

const METHODS = [['0', 'ordinary sampling'], ['1', 'SDS, 256 separate runs'], ['2', 'VSD, groups of 2'], ['4', 'VSD, groups of 4'], ['16', 'VSD, groups of 16'], ['64', 'VSD, groups of 64']];
const CENTRES = [[0, 1], [-0.866, -0.5], [0.866, -0.5]], SD = 0.55;
export function ParticlesLab() {
  const { data, error } = useSaved('plane.json');
  const [method, setMethod] = useState('1'), [scale, setScale] = useState('1');
  if (!data) return <Waiting error={error} what="points" />;
  const points = data[`${method}/${scale}`], here = cloud(points);
  return <FlowLab id="g3d-particles-lab" label="Do 256 results cover the class, or collapse on one point?">
    <Canvas label={`The plane with three round blobs of data; the class asked for is the top one, centred at height 1 with spread 0.78. 256 results of ${METHODS.find(m => m[0] === method)[1]} at guidance scale ${scale}: mean height ${num(here.cy, 2)}, spread ${num(here.spread, 2)}.`} max={260} height={E => (E - 18) * 7.5 / 6 + 18}>
      {E => { const w = E - 18, h = w * 7.5 / 6, b = box(-3, 3, -2, 5.5, 18, 18 + w, 1, 1 + h), unit = w / 6;
        return <g>
          <R x={18} y={1} w={w} h={h} r={0} c={ink.axis} sw={1} />
          <Clip x={18} y={1} w={w} h={h}>
            {CENTRES.map(([x, y], i) => [1, 2].map(k => <C key={`${i}-${k}`} x={b.X(x)} y={b.Y(y)} r={k * SD * unit} c={i ? ink.axis : ink.input} fill="none" sw={i ? 1 : 1.6} />))}
            {points.map(([x, y], i) => <Dot key={i} x={b.X(x)} y={b.Y(y)} r={1.7} c={ink.computed} o={0.85} />)}
          </Clip>
          {[-2, 0, 2].map(v => <T key={v} x={b.X(v)} y={h + 14} c={ink.muted}>{num(v)}</T>)}
          {[0, 2, 4].map(v => <T key={v} x={14} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'class asked for', line: true, c: ink.input }, { name: 'other classes', line: true, c: ink.axis }, { name: '256 results', shape: 'circle', c: ink.computed }]} />
    <FlowControls>
      <Pick label="Method" value={method} options={METHODS} onChange={setMethod} />
      <FlowChoice label="Guidance scale" options={[['1', '1'], ['2', '2'], ['4', '4'], ['7.5', '7.5']]} value={scale} onChange={setScale} />
    </FlowControls>
    <FlowReadout>The results have mean height <strong>{num(here.cy, 2)}</strong> and spread <strong>{here.spread.toFixed(2)}</strong>. The class itself has height 1 and spread 0.78.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: a head from a 2D critic */

const TOLD = [['exact', 'the direction, always correct'], ['sloppy', 'the direction, but most “back” labels are wrong'], ['nothing', 'nothing about the direction']];
const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
export function HeadLab() {
  const { data, error } = useSaved('heads.json');
  const [told, setTold] = useState('nothing'), [scale, setScale] = useState('1'), [range, setRange] = useState('all');
  const saved = data ? data[`${told}/${scale}/${range}`] : null, views = useMemo(() => (saved ? unpack(saved.views) : null), [saved]);
  if (!saved) return <Waiting error={error} what="pictures of the heads" />;
  const count = saved.front.reduce((a, b) => a + b);
  return <FlowLab id="g3d-head-lab" label="What must the critic know for the back of the head to be a back?">
    <Canvas label={`One finished scene seen from eight directions. ${ANGLES.map((a, i) => `${a} degrees: ${saved.front[2 * i] ? 'looks like a front' : 'not a front'}`).join('; ')}.`} max={400} height={E => 2 * (E / 4 + 16)}>
      {E => { const cell = E / 4;
        return <g>{views.map((p, i) => { const x = (i % 4) * cell, y = Math.floor(i / 4) * (cell + 16), front = saved.front[2 * i];
          return <g key={i}><Picture x={x + 1} y={y + 1} size={cell - 5} values={p} c={front ? ink.backward : ink.axis} sw={front ? 2.4 : 1} />
            <T x={x + cell / 2 - 1.5} y={y + cell + 8} c={front ? ink.backward : ink.muted}>{`${ANGLES[i]}°${i === 0 ? ' front' : i === 4 ? ' back' : ''}`}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'looks like a front to the judge', shape: 'square', hollow: true, c: ink.backward }]} />
    <FlowControls>
      <Pick label="The critic is told" value={told} options={TOLD} onChange={setTold} />
      <FlowChoice label="Guidance scale" options={[['1', '1'], ['7.5', '7.5'], ['30', '30']]} value={scale} onChange={setScale} />
      <FlowChoice label="Noise steps" options={[['all', '20–980'], ['low', '20–500'], ['high', '500–980']]} value={range} onChange={setRange} />
    </FlowControls>
    <FlowReadout>Of 16 directions, <strong>{count}</strong> look like a front; a correct head has 5. The pictures are on average <strong>{saved.near.toFixed(2)}</strong> from the nearest picture the critic knows; pictures of unseen heads are 0.11 away.</FlowReadout>
  </FlowLab>;
}
