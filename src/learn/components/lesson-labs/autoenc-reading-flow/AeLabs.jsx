import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Dot, L, Pixels, R, T, Waiting, digitHue, ink, num } from './AeShared.jsx';
import { CodeDots } from './AeFigures.jsx';
import { useAudit, useCodePlane, useField, useObjectives } from './AeModel.jsx';
import { applyMask, field, maskDraws, meanSquared, nearest, runOneLayer } from '../../../data/autoencoder-models.js';

/* Labs of the autoencoder lesson. Every lab keeps its own state and runs a saved model live. */

const fmt = (v, d = 3) => num(v, d);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Turns a pointer position on the drawing into units of the drawing. */
function unitsOf(event, E) {
  const box = event.currentTarget.ownerSVGElement.getBoundingClientRect();
  return [(event.clientX - box.left) / box.width * E, (event.clientY - box.top) / box.width * E];
}

/* ------------------------------------------------------------ section 7: the code plane */

const plane = { x0: -18, x1: 22, y0: -14, y1: 30 };

export function CodePlaneLab() {
  const { model, error } = useCodePlane();
  const audit = useAudit();
  const presets = useMemo(() => {
    if (!model) return null;
    const pick = (digit) => {
      const m = model.medians[digit];
      let best = Infinity, code = null;
      model.train.codes.forEach((c, i) => { if (model.train.labels[i] !== digit) return; const d = (c[0] - m[0]) ** 2 + (c[1] - m[1]) ** 2; if (d < best) { best = d; code = c; } });
      return code;
    };
    const zero = pick(0), six = pick(6);
    return { train: pick(3), between: [(zero[0] + six[0]) / 2, (zero[1] + six[1]) / 2], gap: [-8, -3], far: [20, -12] };
  }, [model]);
  const [probe, setProbe] = useState(null), [preset, setPreset] = useState('train');
  if (!model || !audit.data) return <Waiting error={error || audit.error} what="saved autoencoder" />;
  const h = probe || presets.train;
  const image = model.decode(h);
  const near = nearest(image, model.train.pixels);
  let codeGap = Infinity;
  model.train.codes.forEach(c => { codeGap = Math.min(codeGap, Math.hypot(c[0] - h[0], c[1] - h[1])); });
  const threshold = audit.data.threshold, off = near.distance > threshold;
  const choose = key => { setPreset(key); setProbe(presets[key]); };
  const move = (a, b) => { setPreset(null); setProbe([clamp(a, plane.x0, plane.x1), clamp(b, plane.y0, plane.y1)]); };
  return <FlowLab id="ae-code-plane" label="Which regions of the code plane decode to plausible digits?">
    <Canvas label={`The code plane of the two-number autoencoder: every training image's code as a dot in its digit's hue, with each digit's numeral just above the middle of its cloud. The probe sits at (${fmt(h[0], 1)}, ${fmt(h[1], 1)}), ${fmt(codeGap, 1)} code units from the nearest training code. Below, the probe decoded into an image, and the training image nearest to that decoded image, at a distance of ${fmt(near.distance, 3)}; the threshold for "off the data" is ${fmt(threshold, 3)}.`}
      height={E => { const s = (E - 34) / (plane.x1 - plane.x0); return 22 + (plane.y1 - plane.y0) * s + 100; }}>
      {E => { const s = (E - 34) / (plane.x1 - plane.x0), left = 28;
        const px = v => left + (v - plane.x0) * s, py = v => 22 + (plane.y1 - v) * s;
        const bottom = py(plane.y0), row = bottom + 48;
        const drag = event => { const [ux, uy] = unitsOf(event, E); move(plane.x0 + (ux - left) / s, plane.y1 - (uy - 22) / s); };
        return <g>
          <R x={px(plane.x0)} y={py(plane.y1)} w={(plane.x1 - plane.x0) * s} h={(plane.y1 - plane.y0) * s} c={ink.axis} r={0} sw={1} />
          {[-10, 0, 10, 20].map(v => <T key={`x${v}`} x={px(v)} y={bottom + 13} c={ink.muted}>{num(v)}</T>)}
          {[-10, 0, 10, 20].map(v => <T key={`y${v}`} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          <T x={px(0)} y={14} c={ink.muted}>code 2 ↑</T>
          <T x={px(plane.x1)} y={bottom + 27} a="end" c={ink.muted}>code 1 →</T>
          <CodeDots model={model} px={px} py={py} probe={[px(h[0]), py(h[1])]} />
          {(() => { const cx = px(h[0]), cy = py(h[1]), x0 = px(plane.x0), x1 = px(plane.x1), y0 = py(plane.y1), y1 = py(plane.y0);
            const arm = (p, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5 ? null : <L plain c={ink.probe} sw={1.4} p={[p, q]} />);
            /* the crosshair arms stop at the frame, so they never reach the tick labels outside it */
            return <g>{arm([Math.max(x0, cx - 9), cy], [Math.max(x0, cx - 4), cy])}{arm([Math.min(x1, cx + 4), cy], [Math.min(x1, cx + 9), cy])}
              {arm([cx, Math.max(y0, cy - 9)], [cx, Math.max(y0, cy - 4)])}{arm([cx, Math.min(y1, cy + 4)], [cx, Math.min(y1, cy + 9)])}</g>; })()}
          <rect x="0" y="0" width="100%" height={`${(100 * (bottom + 4)) / (bottom + 100)}%`} fill="transparent" style={{ cursor: 'crosshair', touchAction: 'none' }}
            onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
            onPointerMove={event => { if (event.buttons) drag(event); }} />
          <T x={2} y={row - 6} a="start" c={ink.computed}>probe decoded</T>
          <Pixels x={2} y={row} values={image} c={ink.computed} />
          <T x={E - 2} y={row - 6} a="end" c={ink.input}>nearest training image</T>
          <Pixels x={E - 50} y={row} values={model.train.pixels[near.index]} c={ink.input} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Code 1" value={Number(h[0].toFixed(1))} min={plane.x0} max={plane.x1} step={0.1} onChange={v => move(v, h[1])} format={v => fmt(v, 1)} />
      <FlowSlider name="Code 2" value={Number(h[1].toFixed(1))} min={plane.y0} max={plane.y1} step={0.1} onChange={v => move(h[0], v)} format={v => fmt(v, 1)} />
      <FlowChoice label="Put the probe" options={[['train', 'on a training 3'], ['between', 'halfway, 0 to 6'], ['gap', 'in an empty gap'], ['far', 'far outside']]} value={preset} onChange={choose} />
    </FlowControls>
    <FlowReadout>The probe is <strong>{fmt(codeGap, 1)}</strong> code units from the nearest training code. Its decoded image is <strong>{fmt(near.distance, 3)}</strong> from the nearest training image, a {model.train.labels[near.index]}, which is <strong>{off ? 'above' : 'within'}</strong> the threshold of {fmt(threshold, 3)}: {off ? 'off the data, unlike anything the decoder makes for a real digit' : 'on the data by this yardstick'}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: objectives, widths and masking */

const objectiveNames = [['plain', 'plain'], ['sparse', 'sparse'], ['denoising', 'denoising']];

export function ObjectiveLab() {
  const { data, error } = useObjectives();
  const [objective, setObjective] = useState('plain'), [width, setWidth] = useState(96);
  const [masked, setMasked] = useState(0.3), [which, setWhich] = useState(1);
  if (!data) return <Waiting error={error} what="saved models" />;
  const model = data.models[`${objective}-${width}`];
  const clean = data.test.pixels[which - 1];
  const draws = maskDraws(1000 + which);
  const fed = applyMask(clean, draws, masked);
  const holes = draws.map((d, i) => d < masked && clean[i] > 0);
  const { code, recon } = runOneLayer(model, fed);
  const on = code.filter(v => v > 1e-3).length;
  const top = Math.max(1e-6, ...code);
  const errorClean = meanSquared(recon, clean), errorFed = meanSquared(fed, clean);
  return <FlowLab id="ae-objectives" label="What does each objective make the code keep, and what happens to a damaged input?">
    <Canvas label={`Test image ${which}, a ${data.test.labels[which - 1]}, with ${Math.round(masked * 100)}% of its pixels masked, fed to the ${objective} model with a code of ${width} numbers. The output differs from the clean image by ${fmt(errorClean, 4)}; the masked input itself differs by ${fmt(errorFed, 4)}. ${on} of the ${width} code numbers are above zero.`} height={150}>
      {E => { const o = (E - 236) / 2, barW = 228 / width; return <g>
        <T x={o + 26} y={12} c={ink.input}>fed in</T>
        <Pixels x={o + 2} y={20} values={fed} c={ink.input} holes={holes} />
        <T x={o + 118} y={12} c={ink.computed}>rebuilt</T>
        <Pixels x={o + 94} y={20} values={recon} c={ink.computed} />
        <T x={o + 210} y={12} c={ink.input}>clean</T>
        <Pixels x={o + 186} y={20} values={clean} c={ink.input} />
        <T x={o + 4} y={90} a="start" c={ink.computed}>{`code: ${on} of ${width} above zero`}</T>
        <L plain c={ink.axis} sw={1} p={[[o + 4, 140], [o + 232, 140]]} />
        {code.map((v, j) => v > 1e-3 && <R key={j} x={o + 4 + j * barW + barW * 0.12} y={140 - 38 * v / top} w={barW * 0.76} h={38 * v / top} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={0.6} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Objective" options={objectiveNames} value={objective} onChange={setObjective} />
      <FlowChoice label="Code width" options={data.widths.map(k => [k, String(k)])} value={width} onChange={setWidth} />
      <FlowSlider name="Pixels masked" value={masked} min={0} max={0.6} step={0.05} onChange={setMasked} format={v => `${Math.round(v * 100)}%`} />
      <FlowSlider name="Test image" value={which} min={1} max={data.test.pixels.length} step={1} onChange={setWhich} format={v => `${v} of ${data.test.pixels.length}`} />
    </FlowControls>
    <FlowReadout>Output against the clean image: <strong>{fmt(errorClean, 4)}</strong>; the input as fed, against the clean image: {fmt(errorFed, 4)}. {masked > 0 ? (errorClean < errorFed ? 'The model repaired part of the damage.' : 'The model did not repair the damage; it passed on as much error as it was given, or more.') : 'Nothing is masked, so this is plain reconstruction.'} Over all 271 test images this model scores {fmt(model.clean, 4)} on clean inputs and {fmt(model.masked, 4)} when 30% of each image is masked.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: arrows of a denoiser */

function distanceToArc([x, y]) {
  const theta = ((Math.atan2(y, x) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (theta <= 1.5 * Math.PI) return Math.abs(Math.hypot(x, y) - 1);
  return Math.min(Math.hypot(x - 1, y), Math.hypot(x, y + 1));
}

export function FieldLab() {
  const { data, error } = useField();
  const [sigma, setSigma] = useState('0.2'), [px0, setPx0] = useState(0.2), [py0, setPy0] = useState(1.5);
  const layers = data ? data.models[sigma] : null;
  const grid = useMemo(() => {
    if (!layers) return [];
    const points = [];
    for (let i = 0; i < 9; i += 1) for (let j = 0; j < 9; j += 1) {
      const p = [-1.6 + 0.4 * i, -1.6 + 0.4 * j];
      points.push([p, field(layers, p)]);
    }
    return points;
  }, [layers]);
  if (!data) return <Waiting error={error} what="saved denoisers" />;
  const path = [[px0, py0]];
  for (let n = 0; n < 3; n += 1) path.push(field(layers, path[path.length - 1]));
  return <FlowLab id="ae-field" label="Where does a denoising autoencoder move a point, and how does the training noise change that?">
    <Canvas label={`Clean training points along three quarters of a circle of radius 1, and on a grid, arrows from each point x to half of the way to the denoiser's output r(x), for the model trained with noise sigma ${sigma}. The probe at (${fmt(px0, 2)}, ${fmt(py0, 2)}) is moved to (${fmt(path[1][0], 2)}, ${fmt(path[1][1], 2)}) by one pass and to (${fmt(path[3][0], 2)}, ${fmt(path[3][1], 2)}) after three.`} height={E => Math.min(E, 300) * 0.92 + 24}>
      {E => { const size = Math.min(E, 300) * 0.92, o = (E - size) / 2, sc = size / 3.6;
        const X = v => o + (v + 1.8) * sc, Y = v => 4 + (1.8 - v) * sc;
        return <g>
          <R x={X(-1.8)} y={Y(1.8)} w={size} h={size} c={ink.axis} r={0} sw={1} />
          <L plain c={ink.axis} sw={1} p={[[X(-1.8), Y(0)], [X(1.8), Y(0)]]} />
          <L plain c={ink.axis} sw={1} p={[[X(0), Y(-1.8)], [X(0), Y(1.8)]]} />
          {data.clean.map(([a, b], i) => <Dot key={i} x={X(a)} y={Y(b)} r={2} c={ink.input} o={0.9} />)}
          {grid.map(([[a, b], [c, d]], i) => { const len = Math.hypot(c - a, d - b) * sc / 2; return len < 3 ? <Dot key={i} x={X(a)} y={Y(b)} r={1.2} c={ink.param} o={0.9} />
            : <L key={i} c={ink.param} sw={1.3} head={4} p={[[X(a), Y(b)], [X(a + (c - a) / 2), Y(b + (d - b) / 2)]]} />; })}
          {path.slice(1).map((p, n) => { const q = path[n]; return Math.hypot(p[0] - q[0], p[1] - q[1]) * sc < 6 ? null : <L key={n} c={ink.probe} sw={2} p={[[X(q[0]), Y(q[1])], [X(p[0]), Y(p[1])]]} />; })}
          <ProbeRing x={X(px0)} y={Y(py0)} />
          <T x={X(1.8)} y={Y(-1.8) + 14} a="end" c={ink.muted}>{'both axes run from −1.8 to 1.8'}</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Training noise σ" options={[['0.1', '0.1'], ['0.2', '0.2'], ['0.4', '0.4']]} value={sigma} onChange={setSigma} />
      <FlowSlider name="Probe across" value={px0} min={-1.6} max={1.6} step={0.05} onChange={setPx0} format={v => fmt(v, 2)} />
      <FlowSlider name="Probe up" value={py0} min={-1.6} max={1.6} step={0.05} onChange={setPy0} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>The probe starts <strong>{fmt(distanceToArc(path[0]), 3)}</strong> from the arc. One pass leaves it <strong>{fmt(distanceToArc(path[1]), 3)}</strong> away, three passes {fmt(distanceToArc(path[3]), 3)}.</FlowReadout>
  </FlowLab>;
}

function ProbeRing({ x, y }) {
  return <g><Dot x={x} y={y} r={4.2} c={ink.probe} o={1} /><Dot x={x} y={y} r={2.4} c={ink.ground} o={1} /></g>;
}
