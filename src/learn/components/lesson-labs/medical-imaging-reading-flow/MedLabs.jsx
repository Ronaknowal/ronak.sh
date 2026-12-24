import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Img, L, R, T, Tc, fixed, ink } from './MedShared.jsx';
import { BONE, FAT, LUNG, MUSCLE, NODULE, SIDE, THINGS, TISSUES, alike, atLimit, ball, bitmap, called, grey, middle, millilitres, slice, voxels } from '../../../data/medical-imaging-model.js';

/* Labs of the medical imaging lesson. Everything is computed in the page; the third lab reads the marks that final.py saved. */

const minus = value => String(value).replace('-', '−');
const list = items => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/* ------------------------------------------------------------ section 1: what a window hides */

export function WindowLab() {
  const [centre, setCentre] = useState(-600), [width, setWidth] = useState(1500);
  const shade = hu => { const g = grey(hu, centre, width); return `rgb(${g},${g},${g})`; };
  const same = alike(centre, width), low = centre - width / 2, high = centre + width / 2;
  return <FlowLab id="med-window" label="Which tissues does a window make look the same?">
    <Canvas label={`A drawn slice through a chest in the window ${low} to ${high} HU. Grey values: ${TISSUES.map(([n, h]) => `${n} ${grey(h, centre, width)}`).join(', ')}.`} height={246} max={330}>
      {E => { const m = E / 2, X = v => m + v * 0.98, oval = (a, b, n = 72, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [X(x + a * Math.cos(2 * Math.PI * i / n)), 74 + y + b * Math.sin(2 * Math.PI * i / n)]);
        const w = E / 6; return <g>
          <R x={2} y={2} w={E - 4} h={144} r={0} c={ink.axis} fill={shade(-1000)} />
          <L plain close sw={0} c="none" fill={shade(FAT)} o={1} p={oval(104, 68)} />
          <L plain close sw={0} c="none" fill={shade(MUSCLE)} o={1} p={oval(95, 60)} />
          {[-1, 1].map(s => <L key={s} plain close sw={0} c="none" fill={shade(LUNG)} o={1} p={oval(35, 46, 60, s * 46)} />)}
          <L plain close sw={0} c="none" fill={shade(BONE)} o={1} p={oval(9, 9, 32, 0, 38)} />
          <L plain close sw={0} c="none" fill={shade(NODULE)} o={1} p={oval(6, 6, 32, -50, -12)} />
          <L plain close sw={0} c="none" fill={shade(NODULE)} o={1} p={oval(3, 14, 32, 52, 6)} />
          {TISSUES.map(([name, hu], i) => { const x = (i % 3) * E / 3, y = 156 + Math.floor(i / 3) * 44; return <g key={name}>
            <R x={x + 2} y={y} w={22} h={34} r={0} c={ink.axis} fill={shade(hu)} /><T x={x + 28} y={y + 12} a="start" c={ink.text}>{name}</T><T x={x + 28} y={y + 27} a="start" c={ink.muted}>{grey(hu, centre, width)}</T></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Centre, HU" value={centre} min={-1000} max={700} step={20} format={minus} onChange={setCentre} />
      <FlowSlider name="Width, HU" value={width} min={100} max={4000} step={100} format={minus} onChange={setWidth} />
    </FlowControls>
    <FlowReadout>The window shows {minus(low)} to {minus(high)} HU. {same.length ? <>Practically the same grey: <strong>{list(same.map(([a, b]) => `${a} with ${b}`))}</strong>.</> : 'No two neighbouring tissues have practically the same grey.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2: ball or tube */

export function SliceLab() {
  const [thick, setThick] = useState(2.5), [at, setAt] = useState(0), [header, setHeader] = useState('read');
  const change = t => { setThick(t); setAt(Math.round(at / t) * t); };
  const cuts = useMemo(() => THINGS.map(thing => slice(thing, at, thick)), [at, thick]);
  const pictures = useMemo(() => cuts.map(values => bitmap(values, SIDE, -600, 1500)), [cuts]);
  const counts = useMemo(() => THINGS.filter(t => t.slope === undefined).map(thing => voxels(thing, thick)), [thick]);
  const pixel = header === 'read' ? 0.7 : 1, tones = [ink.nodule, ink.vessel, ink.nodule], side = SIDE * 0.7;
  return <FlowLab id="med-slice" label="Ball or tube, and how large?">
    <Canvas label={`One slice of ${thick} millimetres at ${at} millimetres through a ball, a tube and a small ball. In the middle they have ${cuts.map(v => Math.round(middle(v))).join(', ')} HU.`} height={E => 2 * ((E - 12) / 3) + 58} max={330}>
      {E => { const w = (E - 12) / 3, k = w / side; return <g>{THINGS.map((thing, i) => { const x = i * (w + 6), mx = x + w / 2, my = 36 + w + w / 2, r = thing.wide / 2 * k;
        return <g key={thing.name}><Tc x={mx} y={11} hi={E} c={tones[i]} b>{thing.name}</Tc>
          <Img x={x} y={17} w={w} h={w} size={[SIDE, SIDE]} href={pictures[i]} sharp c={ink.exact} />
          <R x={x} y={my - w / 2} w={w} h={w} r={0} c={ink.axis} fill={ink.fill} />
          <R x={x + 1} y={my + (at - thick / 2) * k} w={w - 2} h={thick * k} r={0} c="none" sw={0} fill="#f1ede4" o={0.3} />
          {thing.slope === undefined ? <C x={mx} y={my} r={r} c={tones[i]} fill="none" /> : <>{[-1, 1].map(s => <L key={s} plain c={tones[i]} p={[[mx + (-side / 2 * thing.slope + s * thing.wide / 2 * Math.hypot(1, thing.slope)) * k, my - w / 2], [mx + (side / 2 * thing.slope + s * thing.wide / 2 * Math.hypot(1, thing.slope)) * k, my + w / 2]]} />)}</>}
          <T x={mx} y={2 * w + 52} c={ink.text}>{minus(Math.round(middle(cuts[i])))} HU</T></g>; })}</g>; }}
    </Canvas>
    <p className="med-caption-note">Drawn. Upper row: the slice, in the lung window. Lower row: the same things from the side; the pale band is the slice. The number is the HU of the voxel in the middle.</p>
    <FlowControls>
      <FlowSlider name="Slice at, mm" value={at} min={-10} max={10} step={thick} format={minus} onChange={setAt} />
      <FlowChoice label="Slice thickness" options={[[2.5, '2.5 mm'], [5, '5 mm']]} value={thick} onChange={change} />
      <FlowChoice label="Pixel size" options={[['read', 'from the header'], ['guess', 'taken as 1 mm']]} value={header} onChange={setHeader} />
    </FlowControls>
    <FlowReadout>Voxels above −300 HU in all slices together: the ball has <strong>{counts[0]}</strong>, which makes {fixed(millilitres(counts[0], pixel, thick), 2)} ml; its true volume is {fixed(ball(8), 2)} ml. The small ball has <strong>{counts[1]}</strong>{counts[1] ? <>, or {fixed(millilitres(counts[1], pixel, thick), 3)} ml; its true volume is {fixed(ball(3), 3)} ml.</> : <>: with this limit it does not exist.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: one limit, four answers */

let loaded;
const load = () => { loaded ??= fetch('/learn-code/medical-imaging/page/lab-marks.json').then(r => { if (!r.ok) throw new Error('marks'); return r.json(); }).catch(e => { loaded = undefined; throw e; }); return loaded; };
const shown = v => fixed(v, v > 0.99 && v < 1 ? 6 : 3);
const NAMES = [['network', 'network'], ['rule', '3D rule'], ['flat', 'one-slice rule']];

export function LimitLab() {
  const [data, setData] = useState(null), [failed, setFailed] = useState(false), [tries, setTries] = useState(0);
  const [method, setMethod] = useState('network'), [step, setStep] = useState(null), [share, setShare] = useState(0.5);
  useEffect(() => { let on = true; load().then(d => on && setData(d), () => on && setFailed(true)); return () => { on = false; }; }, [tries]);
  const label = 'What does moving the score limit cost?';
  if (!data) return <FlowLab id="med-limit" label={label}><FlowReadout>{failed ? <>The marks could not be loaded. <button type="button" onClick={() => { setFailed(false); setTries(tries + 1); }}>Try once more</button></> : 'Loading the marks…'}</FlowReadout></FlowLab>;
  const steps = data.steps[method], at = step ?? data.start[method], limit = steps[at];
  const r = atLimit(data.methods[method], data.counts, limit), yes = r.hit + r.onlyWrong + r.notCalled, no = r.called + r.clear, p = called(r, share);
  const rows = [['with a nodule', yes, [[r.hit, ink.nodule, 'called, nodule hit'], [r.onlyWrong, ink.bad, 'called, only false marks'], [r.notCalled, ink.axis, 'not called']]], ['without', no, [[r.called, ink.bad, 'called'], [r.clear, ink.axis, 'not called']]]];
  return <FlowLab id="med-limit" label={label}>
    <Canvas label={`${yes} drawn patients with a nodule: ${r.hit} called with a hit, ${r.onlyWrong} called only through false marks, ${r.notCalled} not called. ${no} without: ${r.called} called, ${r.clear} not called.`} height={176} max={360}>
      {E => { let y = 12; return <g>{rows.map(([name, total, parts]) => { const top = y; y += 26 + parts.length * 15 + 12; let x = 0; return <g key={name}>
        <T x={0} y={top} a="start" c={ink.exact} b>{`${total} patients ${name}`}</T>
        {parts.map(([n, c, text], i) => { const at = x, w = E * n / total; x += w; return <g key={text}><R x={at} y={top + 6} w={w} h={14} r={0} c={ink.ground} sw={1} fill={c} />
          <R x={1} y={top + 27 + i * 15} w={8} h={8} r={0} c={c} fill={c} /><T x={15} y={top + 35 + i * 15} a="start" c={ink.neutral}>{`${n} ${text}`}</T></g>; })}</g>; })}</g>; }}
    </Canvas>
    <p className="med-caption-note">The 200 drawn test patients. Methods trained or tuned on set 1; the slider starts at the limit chosen on validation.</p>
    <FlowControls>
      <FlowChoice label="Method" options={NAMES} value={method} onChange={m => { setMethod(m); setStep(null); }} />
      <FlowSlider name="Score limit" value={at} min={0} max={steps.length - 1} step={1} format={k => k === steps.length - 1 ? 'above every mark' : shown(steps[k])} onChange={setStep} />
      <FlowChoice label="Share of people with a nodule" options={[[0.5, '50%'], [0.1, '10%'], [0.01, '1%']]} value={share} onChange={setShare} />
    </FlowControls>
    <FlowReadout>Nodules found: <strong>{r.found} of {r.nodules}</strong>. False marks per scan: <strong>{fixed(r.perScan, 2)}</strong>. Patients called: {r.hit + r.onlyWrong} of {yes} with a nodule, {r.called} of {no} without. {p.value === null ? 'Nobody is called, so there is no share of right calls.' : <>If {share * 100}% of people had a nodule, <strong>{fixed(100 * p.value, 1)}%</strong> of those called would have one.</>}</FlowReadout>
  </FlowLab>;
}
