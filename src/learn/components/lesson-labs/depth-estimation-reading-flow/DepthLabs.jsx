import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Pick, T, ink, num } from './DepthShared.jsx';
import { Axis, box } from './DepthFigures.jsx';
import { fittedScale, CAMERA_HEIGHT, CAR, GUESSES, MISTAKES, PLACES, TRUE_AHEAD, absRel, aligned, believed, liftRoom, pictureErrors, readFromRow, rowsBelowHorizon } from '../../../data/depth-estimation-models.js';

const metres = v => `${num(v, v < 10 ? 2 : 1)} m`;

/* ------------------------------------------------------------ section 6: which mistakes does alignment forgive? */

const HOW = [['none', 'none'], ['factor', 'one factor'], ['both', 'scale and shift']];
export function RulerLab() {
  const [kind, setKind] = useState('shift'), [how, setHow] = useState('factor');
  const truth = PLACES.map(p => p.Z), after = aligned(MISTAKES[kind].guess, how), score = absRel(after, truth), alpha = fittedScale(MISTAKES[kind].guess), log = Math.log;
  return <FlowLab id="de-ruler-lab" label="Which mistakes does each alignment forgive?">
    <Canvas label={`Five places with their true depths and the guesses after alignment (${HOW.find(h => h[0] === how)[1]}): ${PLACES.map((p, i) => `${p.name} true ${p.Z}, guess ${num(after[i], 1)}`).join('; ')} metres.`} max={360} height={140}>
      {E => { const b = box(log(1.4), log(90), 0, 1, 46, E - 8, 6, 104);
        return <g>
          {PLACES.map((p, i) => { const y = 14 + 21 * i, a = b.X(log(p.Z)), g = b.X(log(after[i])); return <g key={p.name}>
            <T x={0} y={y + 3.5} a="start">{p.name}</T><L plain c={ink.axis} sw={0.8} p={[[b.left, y], [b.right, y]]} /><L plain c={ink.guess} sw={2.4} p={[[a, y], [g, y]]} />
            <Mark x={a} y={y} c={ink.point} size={3.8} /><Mark x={g} y={y} shape="square" c={ink.guess} size={2.6} /></g>; })}
          <Axis b={b} y={110} ticks={[2, 5, 10, 20, 50].map(log)} name={t => num(Math.exp(t), 0)} label="depth, metres" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true depth', shape: 'circle', c: ink.point }, { name: 'guess after alignment', shape: 'square', c: ink.guess }]} />
    <FlowControls>
      <Pick label="Mistake in the guess" value={kind} options={Object.entries(MISTAKES).map(([key, m]) => [key, m.name])} onChange={setKind} />
      <FlowChoice label="Alignment" options={HOW} value={how} onChange={setHow} />
    </FlowControls>
    <FlowReadout>AbsRel <strong>{num(score, 3)}</strong>. {how === 'none' ? 'No true depth was used.' : how === 'factor' ? 'One true number was used: the median depth.' : <>Scale and shift were fitted to 1/Z with all five true depths: α = {num(alpha, 2)}.{alpha < 0 ? ' It is negative, so the fit turned the map over.' : ''}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: which errors change the shape of a room? */

const LIFTS = {
  scale: { name: 'depth × factor', min: 0.5, max: 2, step: 0.1, start: 1.5, print: v => `× ${num(v, 1)}`, same: 1 },
  focal: { name: 'wrong f', min: 0.5, max: 2, step: 0.1, start: 1.5, print: v => `f × ${num(v, 1)}`, same: 1 },
  metres: { name: 'metres added to Z', min: -2, max: 2, step: 0.25, start: 1, print: v => `${v > 0 ? '+' : ''}${num(v, 2)} m`, same: 0 },
  inverse: { name: 'number added to 1/Z', min: -0.1, max: 0.2, step: 0.02, start: 0.1, print: v => `${v > 0 ? '+' : ''}${num(v, 2)} per m`, same: 0 },
};
export function LiftLab() {
  const [kind, setKind] = useState('scale'), [size, setSize] = useState(1.5);
  const it = LIFTS[kind], amount = Math.abs(size) < 1e-9 ? 0 : size, room = liftRoom('scale', 1), { points, angle, bend } = liftRoom(kind, amount);
  const same = Math.abs(amount - it.same) < 1e-9;
  return <FlowLab id="de-lift-lab" label="Which errors change the shape of a room?">
    <Canvas label={`A room corner seen from above, and the same corner lifted with an error: ${it.name}, ${it.print(amount)}. The angle between the walls is ${num(angle, 1)} degrees and a wall leaves a straight line by at most ${num(100 * bend, 1)} centimetres.`} max={360} height={218}>
      {E => { const m = Math.min((E - 12) / 8, 18.5), cx = E / 2, cy = 204, at = ([x, z]) => [cx + x * m, cy - z * m];
        return <g>
          <L plain c={ink.point} sw={1.6} dash="5 4" p={room.points.map(at)} />
          <L plain c={ink.guess} sw={2.6} p={points.map(at)} />
          <Mark x={cx} y={cy} c={ink.one} size={4} /><T x={cx + 10} y={cy + 4} a="start" c={ink.one}>camera</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'the real walls', line: true, dash: '5 4', c: ink.point }, { name: 'the lifted walls', line: true, c: ink.guess }]} />
    <FlowControls>
      <FlowChoice label="Error" options={Object.entries(LIFTS).map(([key, v]) => [key, v.name])} value={kind} onChange={key => { setKind(key); setSize(LIFTS[key].start); }} />
      <FlowSlider name="Size of the error" value={size} min={it.min} max={it.max} step={it.step} onChange={v => setSize(Math.round(v * 100) / 100)} format={it.print} />
    </FlowControls>
    <FlowReadout>{same ? 'No error: ' : ''}The corner measures <strong>{num(angle, 0)}°</strong>; the real one has 90°. {bend < 5e-4 ? 'Both walls are straight.' : <>A wall leaves a straight line by up to <strong>{num(100 * bend, 1)} cm</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: what does the picture error believe? */

export function FrameLab() {
  const [moved, setMoved] = useState(0.5), [paint, setPaint] = useState('textured');
  const { errors, best } = useMemo(() => pictureErrors(moved, paint), [moved, paint]);
  const rule = believed(moved), top = Math.max(...errors), atEnd = best > 199;
  return <FlowLab id="de-frame-lab" label="Which depth makes the two pictures agree?">
    <Canvas label={`Picture error for every guessed depth between 5 and 200 metres. The car is 20 metres away and moves ${num(moved, 2)} metres forward while the camera moves 1 metre. The error is lowest at ${num(best, 0)} metres.`} max={420} height={166}>
      {E => { const b = box(1 / 200, 0.2, 0, top * 1.12, 8, E - 14, 14, 126), X = Z => b.left + b.right - b.X(1 / Z);
        return <g>
          <T x={8} y={9} a="start" c={ink.guess}>picture error</T>
          <L plain c={ink.point} sw={1.4} dash="4 3" p={[[X(TRUE_AHEAD), 14], [X(TRUE_AHEAD), 126]]} />
          <L plain c={ink.guess} sw={2} p={errors.map((e, i) => [X(GUESSES[i]), b.Y(e)])} />
          <Mark x={X(best)} y={b.Y(Math.min(...errors))} c={ink.bad} size={4.4} />
          <L plain c={ink.axis} sw={1} p={[[b.left, 126], [b.right, 126]]} />
          {[5, 7, 10, 20, 200].map(Z => <g key={Z}><L plain c={ink.axis} sw={1} p={[[X(Z), 126], [X(Z), 129]]} /><T x={Math.min(X(Z), E - 10)} y={140} c={ink.muted}>{Z}</T></g>)}
          <T x={E - 1} y={156} a="end" c={ink.muted}>guessed depth, metres (even in 1/Z)</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true depth, 20 m', line: true, dash: '4 3', c: ink.point }, { name: 'lowest error', shape: 'circle', c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="The car moves" value={moved} min={-1} max={1} step={0.25} onChange={setMoved} format={v => (v === 0 ? '0 m, parked' : v > 0 ? `${num(v, 2)} m away` : `${num(-v, 2)} m towards us`)} />
      <FlowChoice label="Its surface" options={[['textured', 'textured'], ['plain', 'plain']]} value={paint} onChange={setPaint} />
    </FlowControls>
    <FlowReadout>{paint === 'plain' ? <>The lowest error is at <strong>{num(best, 0)} m</strong>, but the curve is only noise: every depth fits about equally well.</> : atEnd ? <>The error keeps falling to the end of the search, <strong>200 m</strong>. The formula has no finite answer.</> : <>The pictures agree best at <strong>{num(best, 0)} m</strong>. The formula gives {num(rule, 0)} m. The car is 20 m away.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: how far can a contact row be trusted? */

export function RoadLab() {
  const [Z, setZ] = useState(20), [tilt, setTilt] = useState(0.5);
  const rows = rowsBelowHorizon(Z, tilt), read = readFromRow(rows), level = rowsBelowHorizon(Z);
  const name = tilt === 0 ? 'level' : `${num(Math.abs(tilt), 2)}° ${tilt > 0 ? 'down' : 'up'}`;
  return <FlowLab id="de-road-lab" label="How far can the contact row be trusted?">
    <Canvas label={`Side view of a road. The car's near face is at ${Z} metres. The camera is tilted (${name}) but believed level, so the contact row is read as ${num(read, 1)} metres.`} max={420} height={120}>
      {E => { const b = box(0, 80, 0, 1, 12, E - 12, 0, 74), up = 26, y = 74, w = CAR.length * (b.X(1) - b.X(0)), high = up * CAR.height / CAMERA_HEIGHT;
        return <g>
          <L plain c={ink.one} sw={1.2} p={[[b.X(0), y - up], [b.X(Z), y]]} /><L plain c={ink.bad} sw={1.6} dash="5 3" p={[[b.X(0), y - up], [b.X(read), y]]} />
          <L plain c={ink.axis} p={[[b.left, y], [b.right, y]]} />
          <L plain close c={ink.point} sw={1.6} fill={ink.fill} p={[[b.X(Z), y], [b.X(Z) + w, y], [b.X(Z) + w, y - high], [b.X(Z), y - high]]} />
          <L plain close c={ink.bad} sw={1.6} dash="4 3" p={[[b.X(read), y], [b.X(read) + w, y], [b.X(read) + w, y - high], [b.X(read), y - high]]} />
          <L plain c={ink.one} sw={2} p={[[b.X(0), y], [b.X(0), y - up]]} /><Mark x={b.X(0)} y={y - up} c={ink.one} size={3.6} />
          <Axis b={b} ticks={[0, 20, 40, 60]} label="metres (heights stretched)" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'the car', line: true, c: ink.point }, { name: 'where a level camera would put it', line: true, dash: '4 3', c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="Distance to the car" value={Z} min={5} max={40} step={5} onChange={setZ} format={v => `${v} m`} />
      <FlowSlider name="Camera tilt nobody noticed" value={tilt} min={-1} max={1} step={0.25} onChange={setTilt} format={v => (v === 0 ? 'none' : `${num(Math.abs(v), 2)}° ${v > 0 ? 'down' : 'up'}`)} />
    </FlowControls>
    <FlowReadout>The car touches the road <strong>{num(rows, 0)}</strong> rows below the middle of the picture{tilt === 0 ? '' : <>, not {num(level, 0)}</>}. Read as <strong>{metres(read)}</strong>; true <strong>{Z} m</strong>.</FlowReadout>
  </FlowLab>;
}
