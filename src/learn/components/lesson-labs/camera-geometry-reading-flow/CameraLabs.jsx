import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Key, L, Mark, Pick, R, T, Waiting, files, ink, num, usePicture, useSaved, useUnits } from './CameraShared.jsx';
import { Axis, Frame, box } from './CameraFigures.jsx';
import { DOOR, FOCALS, GAP, PARCEL, STRIP, WIDTH, HEIGHT, depthRange, direction, epipolarLine, focalValley, inSecond, insidePicture, isHidden, lowest, second, stripCosts, trueShift, zoomSizes } from '../../../data/camera-geometry-models.js';

/* ------------------------------------------------------------ section 2: zoom or walk */

export function ZoomLab() {
  const [distance, setDistance] = useState(4), [f, setF] = useState(800);
  const { parcel, door } = zoomSizes(distance, f), ratio = parcel[0] / door[0];
  return <FlowLab id="cg-zoom-lab" label="Can zooming in replace walking closer?">
    <Canvas label={`The picture taken from ${distance} metres with a focal length of ${f} pixels: the parcel is ${num(parcel[0], 0)} pixels wide and the door behind it ${num(door[0], 0)}. Under it, the scene from above with the camera's field of view.`} max={330} height={E => E * 0.75 + 78}>
      {E => { const top = E * 0.75 + 12, y = top + 24, m = (E - 14) / 12.4, at = z => 8 + z * m, half = 320 / f, reach = 12.4;
        return <g>
          <Frame x={0} y={1} w={E} c={ink.one}>{(X, Y, s) => <g>
            <R x={X(319.5) - door[0] * s / 2} y={Y(239.5) - door[1] * s / 2} w={door[0] * s} h={door[1] * s} r={0} c={ink.world} fill="#2a2335" />
            <R x={X(319.5) - parcel[0] * s / 2} y={Y(239.5) - parcel[1] * s / 2} w={parcel[0] * s} h={parcel[1] * s} r={0} c={ink.two} fill="#3a3018" />
          </g>}</Frame>
          <Clip x={0} y={top} w={E} h={48}><L plain close c="none" sw={0} fill={ink.one} o={0.16} p={[[at(0), y], [at(reach), y - half * reach * m], [at(reach), y + half * reach * m]]} />
            <L plain c={ink.two} sw={4} p={[[at(distance), y - PARCEL.w / 2 * m], [at(distance), y + PARCEL.w / 2 * m]]} /><L plain c={ink.world} sw={4} p={[[at(distance + GAP), y - DOOR.w / 2 * m], [at(distance + GAP), y + DOOR.w / 2 * m]]} /></Clip>
          <Mark x={at(0)} y={y} c={ink.one} size={4} /><T x={0} y={top + 60} a="start" c={ink.muted}>from above</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'parcel, 0.5 m wide', shape: 'square', c: ink.two }, { name: 'door, 2 m wide, 4 m behind it', shape: 'square', c: ink.world }, { name: 'camera and its view', shape: 'circle', c: ink.one }]} />
    <FlowControls>
      <FlowSlider name="Distance to the parcel" value={distance} min={2} max={8} step={0.5} onChange={setDistance} format={v => `${num(v, 1)} m`} />
      <FlowSlider name="Focal length" value={f} min={400} max={1600} step={100} onChange={setF} format={v => `${v} px`} />
    </FlowControls>
    <FlowReadout>The parcel is <strong>{num(parcel[0], 0)} px</strong> wide and the door <strong>{num(door[0], 0)} px</strong>. The parcel looks <strong>{num(ratio, 2)}</strong> times as wide as the door.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: which boards fix f */

const RMS_TICKS = [0.3, 1, 3, 10];
export function FocalLab() {
  const [tilt, setTilt] = useState(0), [f, setF] = useState(1200);
  const { seen, rows } = useMemo(() => focalValley(tilt), [tilt]);
  const here = rows[FOCALS.indexOf(f)], log = Math.log10;
  return <FlowLab id="cg-focal-lab" label="Which board pictures can tell the focal length from the distance?">
    <Canvas label={`One picture of a board tilted by ${tilt} degrees, and the best fit when the focal length is assumed to be ${f} pixels: RMS error ${num(here.rms, 2)} pixels at a distance of ${num(here.distance, 2)} metres. Under it, that error for every assumed focal length from 400 to 1600.`} max={330} height={E => E * 0.6 + 158}>
      {E => { const h = E * 0.6, b = box(400, 1600, log(0.2), log(16), 33, E - 14, h + 20, h + 118);
        return <g>
          <Clip x={0} y={1} w={E} h={h}><Frame x={0} y={1 - (E * 0.75 - h) / 2} w={E} c="none">{(X, Y) => seen.map(([u, v], i) => <g key={i}><Mark x={X(here.corners[i][0])} y={Y(here.corners[i][1])} c={ink.bad} hollow size={2.6} /><Mark x={X(u)} y={Y(v)} shape="cross" c={ink.one} size={2} /></g>)}</Frame></Clip>
          <R x={0} y={1} w={E} h={h} r={0} c={ink.one} />
          {RMS_TICKS.map(v => <g key={v}><L plain c={ink.axis} sw={0.8} dash="2 4" p={[[b.left, b.Y(log(v))], [b.right, b.Y(log(v))]]} /><T x={b.left - 8} y={b.Y(log(v)) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.bad} sw={2} p={rows.map(r => [b.X(r.f), b.Y(log(r.rms))])} />
          <Mark x={b.X(f)} y={b.Y(log(here.rms))} c={ink.bad} size={4.4} />
          <T x={0} y={h + 14} a="start" c={ink.bad}>RMS error of the best fit, pixels</T>
          <Axis b={b} ticks={[400, 800, 1200, 1600]} label="assumed focal length, pixels" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'corner in the picture', shape: 'cross', c: ink.one }, { name: 'corner of the best fit', shape: 'circle', hollow: true, c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="Tilt of the board" value={tilt} min={0} max={60} step={5} onChange={setTilt} format={v => `${v}°`} />
      <FlowSlider name="Assumed focal length" value={f} min={400} max={1600} step={50} onChange={setF} format={v => `${v} px`} />
    </FlowControls>
    <FlowReadout>With f fixed at {f} px, the best fit puts the board <strong>{num(here.distance, 2)} m</strong> away and misses the corners by <strong>{num(here.rms, 2)} px</strong>. The board was drawn at 0.45 m by a camera with f = 800 px.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: a pixel and its line */

const PIXELS = { corner: [519.5, 139.5], left: [120, 330], low: [400, 420] }, DEPTHS = [0.5, 0.7, 1, 1.5, 2, 3, 4, 8, 16, 50];
const LETTERS = { corner: 'A', left: 'B', low: 'C' };
export function LineLab() {
  const [which, setWhich] = useState('corner'), [step, setStep] = useState(4), [turn, setTurn] = useState(-6);
  const uv = PIXELS[which], pair = second(turn), Z = DEPTHS[step], ray = direction(uv), match = inSecond(pair, ray, Z), line = insidePicture(epipolarLine(pair, uv));
  const inside = match[0] >= -0.5 && match[0] <= WIDTH - 0.5 && match[1] >= -0.5 && match[1] <= HEIGHT - 0.5, wide = E => E > 400;
  return <FlowLab id="cg-line-lab" label="What does one pixel of picture 1 tell you about picture 2?">
    <Canvas label={`Picture 1 with the marked pixel ${LETTERS[which]} at (${num(uv[0], 1)}, ${num(uv[1], 1)}). Picture 2 with the epipolar line of that pixel and, on it, the match for a point ${Z} metres away: (${num(match[0], 1)}, ${num(match[1], 1)})${inside ? '' : ', outside the picture'}.`} max={560} height={E => (wide(E) ? (E - 12) / 2 * 0.75 + 18 : 1.5 * E + 44)}>
      {E => { const w = wide(E) ? (E - 12) / 2 : E, x2 = wide(E) ? w + 12 : 0, y2 = wide(E) ? 0 : w * 0.75 + 24;
        return <g>
          <T x={0} y={10} a="start" c={ink.one}>picture 1</T>
          <Frame x={0} y={15} w={w} c={ink.one}>{(X, Y) => <g><Mark x={X(uv[0])} y={Y(uv[1])} c={ink.one} size={4} /><T x={X(uv[0]) + 9} y={Y(uv[1]) - 6} a="start" c={ink.one}>{LETTERS[which]}</T></g>}</Frame>
          <T x={x2} y={y2 + 10} a="start" c={ink.two}>picture 2</T>
          <Frame x={x2} y={y2 + 15} w={w} c={ink.two}>{(X, Y) => <g>
            {line && <L plain c={ink.two} sw={2} p={line.map(([a, b]) => [X(a), Y(b)])} />}
            {DEPTHS.map(z => inSecond(pair, ray, z)).map(([a, b], i) => <L key={i} plain c={ink.two} sw={1.2} p={[[X(a), Y(b) - 4], [X(a), Y(b) + 4]]} />)}
            <Mark x={X(match[0])} y={Y(match[1])} c={ink.point} size={4.4} />
          </g>}</Frame>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'chosen pixel', shape: 'circle', c: ink.one }, { name: 'its epipolar line', line: true, c: ink.two }, { name: 'match; ticks: other depths', shape: 'circle', c: ink.point }]} />
    <FlowControls>
      <FlowChoice label="Pixel in picture 1" options={[['corner', 'A'], ['left', 'B'], ['low', 'C']]} value={which} onChange={setWhich} />
      <FlowSlider name="Depth of the point" value={step} min={0} max={DEPTHS.length - 1} step={1} onChange={setStep} format={v => `${DEPTHS[v]} m`} />
      <FlowSlider name="Sideways turn of camera 2" value={turn} min={-12} max={12} step={2} onChange={setTurn} format={v => `${num(v)}°`} />
    </FlowControls>
    <FlowReadout>Pixel {LETTERS[which]} is ({num(uv[0], 1)}, {num(uv[1], 1)}) in picture 1. For a point {Z} m away the match is at <strong>({num(match[0], 1)}, {num(match[1], 1)})</strong>{inside ? ', on the line.' : ': on the line, but outside picture 2, so camera 2 does not see it.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: how far can a pair see */

export function DepthLab() {
  const [Z, setZ] = useState(16), [baseline, setBaseline] = useState(0.12), [slip, setSlip] = useState('0.5');
  const s = Number(slip), { d, near, far, rule } = depthRange(Z, baseline, s);
  return <FlowLab id="cg-depth-lab" label="How far away can this pair still measure?">
    <Canvas label={`Two cameras ${num(baseline, 2)} metres apart and a point at ${Z} metres. With a match error of ${slip} pixels the exact range is ${num(near, 2)} to ${num(far, 2)} metres. The squared rule gives ${num(Z - rule, 2)} to ${num(Z + rule, 2)}.`} max={400} height={116}>
      {E => { const b = box(0, 40, 0, 1, 14, E - 8, 8, 78);
        return <g>
          <Mark x={b.X(0)} y={44} c={ink.one} size={4} />
          <L plain c={ink.text} sw={1.2} dash="3 3" p={[[b.X(Z), 18], [b.X(Z), 78]]} />
          <L plain c={ink.bad} sw={7} p={[[b.X(near), 32], [b.X(far), 32]]} /><L plain c={ink.two} sw={7} p={[[b.X(Z - rule), 56], [b.X(Z + rule), 56]]} />
          <Mark x={b.X(Z)} y={44} c={ink.point} size={4} />
          <Axis b={b} ticks={[0, 10, 20, 30, 40]} label="distance, metres" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'cameras', shape: 'circle', c: ink.one }, { name: 'true distance', shape: 'circle', c: ink.point }, { name: 'exact range', line: true, c: ink.bad }, { name: 'range by the squared rule', line: true, c: ink.two }]} />
    <FlowControls>
      <FlowSlider name="True distance" value={Z} min={2} max={20} step={1} onChange={setZ} format={v => `${v} m`} />
      <FlowSlider name="Baseline" value={baseline} min={0.06} max={0.48} step={0.06} onChange={setBaseline} format={v => `${num(v, 2)} m`} />
      <FlowChoice label="Match error" options={[['0.25', '¼ px'], ['0.5', '½ px'], ['1', '1 px']]} value={slip} onChange={setSlip} />
    </FlowControls>
    <FlowReadout>The disparity is <strong>{num(d, 1)} px</strong>. An error of {slip} px either way reads as <strong>{num(near, 2)} to {num(far, 2)} m</strong>; the squared rule says ±{num(rule, 2)} m.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: matching a strip */

function Strip({ x, y, w, h, values }) {
  const k = useUnits(), href = usePicture(values, STRIP.columns);
  return <image href={href} x={k(x)} y={k(y)} width={k(w)} height={k(h)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />;
}
const NAMES = { textured: 'textured', plain: 'plain', striped: 'striped' }, FIRST = 30, LAST = 114;
export function MatchLab() {
  const { data, error } = useSaved('strips.json');
  const [ground, setGround] = useState('textured'), [size, setSize] = useState('5'), [u, setU] = useState(100);
  const found = useMemo(() => (data ? Array.from({ length: LAST - FIRST + 1 }, (_, i) => lowest(stripCosts(data[ground], FIRST + i, Number(size)))) : null), [data, ground, size]);
  if (!data) return <Waiting error={error} what="strips" />;
  const costs = stripCosts(data[ground], u, Number(size)), best = lowest(costs), truth = trueShift(u), top = Math.max(...costs.filter(c => c !== null)) * 1.05, h = (Number(size) - 1) / 2;
  const off = Math.abs(best - truth) > 1, wrong = found.filter((d, i) => Math.abs(d - trueShift(FIRST + i)) > 1).length;
  return <FlowLab id="cg-match-lab" label="Why does the lowest cost sometimes pick the wrong shift?">
    <Canvas label={`Two strips of a scene with a near object in front of a ${ground} background. For column ${u} and window ${size}, the lowest cost is at shift ${best}; the true shift is ${truth}. Under the strips: the cost at each shift, and the shift found for every column, of which ${wrong} of ${found.length} are wrong.`} max={420} height={282}>
      {E => { const m = E / STRIP.columns, sh = 9 * m > 26 ? 26 : 9 * m, box1 = c => (c - h) * m, tall = Number(size) / 9 * sh;
        const b = box(0, 23, 0, top, 14, E - 6, 88, 158), g = box(0, 120, 0, 24, 0, E, 206, 252);
        return <g>
          <T x={0} y={10} a="start" c={ink.one}>left strip</T><Strip x={0} y={14} w={E} h={sh} values={data[ground].left} />
          <R x={box1(u)} y={14 + (sh - tall) / 2} w={Number(size) * m} h={tall} r={0} c={ink.one} sw={2.4} />
          <T x={0} y={49} a="start" c={ink.two}>right strip</T><Strip x={0} y={53} w={E} h={sh} values={data[ground].right} />
          <R x={box1(u - best)} y={53 + (sh - tall) / 2} w={Number(size) * m} h={tall} r={0} c={ink.two} sw={2.4} />
          <L plain c={ink.point} sw={1.4} dash="4 3" p={[[b.X(truth), b.top], [b.X(truth), b.bottom]]} />
          <L plain c={ink.two} sw={2} p={costs.map((c, d) => [d, c]).filter(([, c]) => c !== null).map(([d, c]) => [b.X(d), b.Y(c)])} />
          <Mark x={b.X(best)} y={b.Y(costs[best])} c={ink.two} size={4} />
          <Axis b={b} ticks={[0, 6, 12, 16, 22]} label="shift d; height is the cost" />
          <T x={0} y={200} a="start" c={ink.neutral}>shift found for each column</T>
          <L plain c={ink.point} sw={1.4} p={[[g.X(FIRST), g.Y(6)], [g.X(50), g.Y(6)], [g.X(50), g.Y(16)], [g.X(80), g.Y(16)], [g.X(80), g.Y(6)], [g.X(LAST + 1), g.Y(6)]]} />
          {found.map((d, i) => { const bad = Math.abs(d - trueShift(FIRST + i)) > 1; return <Mark key={i} x={g.X(FIRST + i + 0.5)} y={g.Y(d)} shape={bad ? 'cross' : 'square'} c={bad ? ink.bad : ink.one} size={bad ? 1.6 : 1} />; })}
          <L c={ink.neutral} sw={1.4} head={4} p={[[g.X(u + 0.5), 264], [g.X(u + 0.5), 255]]} />
          <T x={Math.min(Math.max(g.X(u + 0.5), 34), E - 34)} y={276} c={ink.neutral}>{`column ${u}`}</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true shift', line: true, c: ink.point }, { name: 'chosen shift', shape: 'circle', c: ink.two }, { name: 'right', shape: 'square', c: ink.one }, { name: 'wrong', shape: 'cross', c: ink.bad }]} />
    <FlowControls>
      <FlowChoice label="Background" options={Object.entries(NAMES)} value={ground} onChange={setGround} />
      <FlowChoice label="Window" options={[['1', '1'], ['3', '3'], ['5', '5'], ['9', '9']]} value={size} onChange={setSize} />
      <FlowSlider name="Column" value={u} min={FIRST} max={LAST} step={1} onChange={setU} />
    </FlowControls>
    <FlowReadout>Lowest cost at shift <strong>{best}</strong>, true shift <strong>{truth}</strong>: {off ? 'wrong' : 'right'}.{isHidden(u) ? ' The object covers this place in the right strip, so no shift is correct there.' : ''} Of {found.length} columns, <strong>{wrong}</strong> are wrong.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: the real pair */

const METHODS = [['w3', 'window 3'], ['w11', 'window 11'], ['w41', 'window 41'], ['check', 'window 11 with the left-right check'], ['paths', 'four path costs'], ['sgbm', 'OpenCV StereoSGBM']];
const percent = v => `${num(100 * v, 1)}%`;
export function RealPairView() {
  const { data, error } = useSaved('real-pair.json');
  const [method, setMethod] = useState('w11');
  if (!data) return <Waiting error={error} what="results" />;
  const row = data[method], name = METHODS.find(m => m[0] === method)[1];
  return <FlowLab id="cg-real-pair" label="Where does each method go wrong on a real photograph pair?">
    <div className="cg-pictures">
      <figure><img src={`${files}map-${method}.png`} width="370" height="250" alt={`Disparity map found by ${name}. Yellow is near, blue is far, black has no answer.`} /><figcaption>Shift found by {name}</figcaption></figure>
      <figure><img src={`${files}wrong-${method}.png`} width="370" height="250" alt={`Mistakes of ${name}, drawn over the picture.`} /><figcaption>Where it is wrong</figcaption></figure>
    </div>
    <Key items={[{ name: 'right to within 2 px', shape: 'square', c: '#464646' }, { name: 'wrong', shape: 'square', c: ink.two }, { name: 'hidden from the right camera', shape: 'square', c: ink.world }, { name: 'no answer, or not measured', shape: 'square', hollow: true, c: ink.axis }]} />
    <FlowControls><Pick label="Method" value={method} options={METHODS} onChange={setMethod} /></FlowControls>
    <FlowReadout>It answers <strong>{percent(row.answered)}</strong> of the measured pixels. Of those answers, <strong>{percent(row.all)}</strong> are wrong; counting only pixels that both cameras see, <strong>{percent(row.visible)}</strong>.</FlowReadout>
  </FlowLab>;
}
/** The two photographs and the measured disparity. */
export function RealPairPictures() {
  return <figure className="cg-figure" data-figure="cg-photos"><div className="cg-pictures">
    <figure><img src={`${files}motorcycle-left.jpg`} width="370" height="250" alt="Left photograph: a motorcycle in a workshop, shelves and a bare wall behind it." /><figcaption>Left photograph</figcaption></figure>
    <figure><img src={`${files}motorcycle-right.jpg`} width="370" height="250" alt="Right photograph of the same scene, from 19 centimetres further right. Near things have moved to the left." /><figcaption>Right photograph</figcaption></figure>
    <figure><img src={`${files}map-measured.png`} width="370" height="250" alt="Measured disparity for the left photograph. The motorcycle is yellow, so near; the wall is blue, so far. Black pixels were not measured." /><figcaption>Measured shift: yellow 63 px (near), dark blue 0 px (far), black not measured</figcaption></figure>
  </div></figure>;
}
