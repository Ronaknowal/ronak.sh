import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { dinoDirection, gramGeometry, softmax } from '../../../data/vision-transformer-models.js';
import { balancedPrototypeTrace } from '../../../data/vision-transformer-flow-models.js';
import examples from '../../../data/vision-transformer-examples.json';
import { Box, Canvas, Figure, Grid, Label, Ledger, Outline, Panel, Panels, Select, Wire, grey, hue, ink, round, signed, tw, vec } from './VitShared.jsx';

const digit = examples.examples[2].image;
const three = ['0', '1', '2'];
const line = (row, digits = 3) => row.map(v => round(v, digits));

/* ------------------------------------------------------------ DeiT: two heads, two targets */

export function DistillationFigure() {
  const layout = (W, fs) => { const g = 0.9 * fs, c = (W - 2 - 2 * g) / 3; return { g, c, height: 25.4 * fs }; };
  return <Figure id="vit-distillation"><Canvas maxWidth={560} label="One image enters a student and a trained teacher. The student's CLS head is compared with the true label. Its DIST head is compared with the class the teacher chose" layout={layout}>
    {({ g, c, W, fs }) => { const X = [1, 1 + c + g, 1 + 2 * (c + g)], m = X.map(x => x + c / 2); const r = [0, 5.2, 11, 16.2, 22].map(v => v * fs + 1);
      const s = 2 * c + g; return <g>
        <Box x={X[1]} y={r[0]} w={c} h={2.4 * fs} fs={fs} lines={['image']} stroke={ink.input} />
        <Wire points={[[m[1] - c * 0.2, r[0] + 2.4 * fs], [m[1] - c * 0.2, r[1] - 1]]} />
        <Wire points={[[X[1] + c, r[0] + 1.2 * fs], [m[2], r[0] + 1.2 * fs], [m[2], r[1] - 1]]} />
        <Box x={X[0]} y={r[1]} w={s} h={3.8 * fs} fs={fs} lines={['student encoder', [W > 34 * fs ? 'CLS, DIST, patches' : 'CLS DIST patches', ink.computed]]} />
        <Box x={X[2]} y={r[1]} w={c} h={3.8 * fs} fs={fs} lines={['trained', 'teacher']} stroke={ink.muted} />
        {['CLS', 'DIST'].map((name, i) => <g key={name}><Wire points={[[m[i], r[1] + 3.8 * fs], [m[i], r[2] - 1]]} /><Box x={X[i]} y={r[2]} w={c} h={3.2 * fs} fs={fs} lines={[name, 'head']} stroke={ink.param} /></g>)}
        <Wire points={[[m[2], r[1] + 3.8 * fs], [m[2], r[2] - 1]]} /><Box x={X[2]} y={r[2]} w={c} h={3.2 * fs} fs={fs} lines={['its class', 'ŷ']} stroke={ink.input} />
        {[0, 1].map(i => <g key={i}><Wire points={[[m[i], r[2] + 3.2 * fs], [m[i], r[3] - 1]]} /><Box x={X[i]} y={r[3]} w={c} h={3.2 * fs} fs={fs} lines={[`loss ${i + 1}`, i ? 'against ŷ' : 'against y']} /></g>)}
        <Wire points={[[m[2], r[2] + 3.2 * fs], [m[2], r[3] + 1.6 * fs], [X[1] + c + 1, r[3] + 1.6 * fs]]} />
        <Wire points={[[m[0], r[4] - 0.1 * fs], [m[0], r[3] + 3.2 * fs + 1]]} /><Box x={X[0]} y={r[4]} w={c} h={3.2 * fs} fs={fs} lines={['true', 'label y']} stroke={ink.input} />
        <Label x={X[1]} y={r[4] + 1.1 * fs} fill={ink.backward}>both losses train</Label><Label x={X[1]} y={r[4] + 2.4 * fs} fill={ink.backward}>only the student</Label>
      </g>; }}
  </Canvas></Figure>;
}

export function FusionFigure() {
  const a = [-3, -2, 0], b = [2, 3, 0], mean = a.map((v, i) => (v + b[i]) / 2), pa = softmax(a), pb = softmax(b), pm = pa.map((v, i) => (v + pb[i]) / 2);
  return <Figure id="vit-head-fusion"><Panels count={2}>
    <Panel title="Average the scores" note={<>Class <strong>1</strong> wins.</>}><Ledger maxWidth={330} label="Averaging the two score vectors selects class 1" rows={[
      { title: 'CLS scores', cells: line(a), colour: ink.computed }, { title: 'DIST scores', cells: line(b), colour: ink.computed },
      { op: 'next', title: 'mean scores', cells: line(mean, 2), colour: ink.text, mark: 1 }]} /></Panel>
    <Panel title="Average the probabilities" note={<>Class <strong>2</strong> wins.</>}><Ledger maxWidth={330} label="Averaging the two probability vectors selects class 2" rows={[
      { title: 'softmax of CLS scores', cells: line(pa), colour: ink.computed }, { title: 'softmax of DIST scores', cells: line(pb), colour: ink.computed },
      { op: 'next', title: 'mean probabilities', cells: line(pm), colour: ink.text, mark: 2 }]} /></Panel>
  </Panels></Figure>;
}

/* ------------------------------------------------------------ DINO: crops and pairs */

function Crop({ x, y, s, kind }) {
  const n = kind === 'C' ? 4 : 8;
  return <Grid x={x} y={y} cell={s / n} rows={n} cols={n} fs={10} stroke="none" fill={i => { const r = Math.floor(i / n), c = i % n; return grey(digit[r][kind === 'B' ? 7 - c : kind === 'C' ? c + 2 : c]); }} />;
}
export function CropPairsFigure() {
  const layout = (W, fs) => { const c = Math.min(7.2 * fs, (W - 4) / 4.3), s = c * 0.74; return { c, s, height: 4.3 * fs + s + 2 * c + 0.6 * fs }; };
  return <Figure id="vit-crop-pairs"><Canvas maxWidth={520} label="Columns are the student's views A, B and C. Rows are the teacher's views A and B. Four cells hold a loss; the two cells where both see the same view are skipped" layout={layout}>
    {({ c, s, fs }) => { const x0 = 1.15 * c, y0 = 4 * fs + s; return <g>
      <Label x={x0} y={1.05 * fs} fill={ink.computed}>student’s views</Label><Label x={1} y={y0 - 0.5 * fs}>teacher</Label>
      {['A', 'B', 'C'].map((k, j) => <g key={k}><Label x={x0 + (j + 0.5) * c} y={2.6 * fs} anchor="middle" fill={hue[j]}>{k}</Label><Crop x={x0 + j * c + (c - s) / 2} y={3.2 * fs} s={s} kind={k} /><Outline x={x0 + j * c + (c - s) / 2} y={3.2 * fs} w={s} colour={hue[j]} width={2} /></g>)}
      {['A', 'B'].map((k, i) => <g key={k}><Crop x={2} y={y0 + i * c + (c - s) / 2} s={s} kind={k} /><Outline x={2} y={y0 + i * c + (c - s) / 2} w={s} colour={hue[i]} width={2} />
        <Label x={2 + s + 0.5 * fs} y={y0 + (i + 0.5) * c + 0.35 * fs} fill={hue[i]}>{k}</Label>
        {['A', 'B', 'C'].map((q, j) => <Box key={q} x={x0 + j * c + 3} y={y0 + i * c + 3} w={c - 6} h={c - 6} fs={fs} dash={i === j ? '5 4' : undefined} stroke={i === j ? ink.axis : ink.computed}
          lines={i === j ? [['skip', ink.muted]] : ['loss', `${k} → ${q}`]} />)}</g>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ DINO labs: each keeps its own state */

const replace = (row, i, v) => row.map((x, k) => (k === i ? v : x));
const targetStart = () => ({ t: [0.4, 0.1, -0.2], c: [0.1, 0, -0.1], temperature: 0.2, offset: 0 });
export function TeacherTargetLab() {
  const [state, setState] = useState(targetStart), [edit, setEdit] = useState('t2');
  const key = edit[0], i = Number(edit[1]), { t, c, temperature, offset } = state;
  const read = dinoDirection(t, c, [0, 0, 0], temperature, 1, offset);
  return <FlowLab id="vision-teacher-target" label="How a teacher's scores become a target">
    <Ledger maxWidth={460} label="Teacher scores minus the running centre, divided by the temperature, through softmax to the target" rows={[
      { title: offset ? `teacher scores, each ${offset > 0 ? '+' : '−'} ${round(Math.abs(offset), 1)}` : 'teacher scores t', cells: line(t.map(v => v + offset), 2), hues: hue, mark: key === 't' ? i : -1 },
      { op: '−', title: 'running centre c', cells: line(c, 2), colour: ink.muted, mark: key === 'c' ? i : -1 },
      { op: '=', title: 'centred scores', cells: line(read.centered, 2), hues: hue },
      { op: '÷', title: `divide by temperature ${round(temperature, 2)}`, cells: line(read.centered.map(v => v / temperature), 2), hues: hue },
      { op: 'next', title: 'softmax: target q', cells: line(read.target), hues: hue, bars: read.target },
    ]} />
    <FlowControls>
      <Select name="Number to change" value={edit} onChange={setEdit} options={[...three.map(k => [`t${k}`, `score ${k}`]), ...three.map(k => [`c${k}`, `centre ${k}`])]} />
      <FlowSlider name="Its value" value={state[key][i]} min={-2} max={2} step={0.1} format={v => round(v, 1)} onChange={v => setState(old => ({ ...old, [key]: replace(old[key], i, v) }))} />
      <FlowSlider name="Teacher temperature" value={temperature} min={0.05} max={2} step={0.05} format={v => round(v, 2)} onChange={v => setState(old => ({ ...old, temperature: v }))} />
      <FlowSlider name="Add to all scores" value={offset} min={-2} max={2} step={0.5} format={v => round(v, 1)} onChange={v => setState(old => ({ ...old, offset: v }))} />
      <button type="button" onClick={() => { setState(targetStart()); setEdit('t2'); }}>Reset</button>
    </FlowControls>
    <FlowReadout>The target is <strong>{vec(read.target)}</strong>. Its largest share is {round(Math.max(...read.target))}.</FlowReadout>
  </FlowLab>;
}

const workedTarget = dinoDirection([0.4, 0.1, -0.2], [0.1, 0, -0.1], [0.1, 0.2, -0.1], 0.2, 0.5).target;
const studentStart = () => ({ s: [0.1, 0.2, -0.1], temperature: 0.5, steps: 0 });
const studentRead = (s, temperature) => {
  const p = softmax(s.map(v => v / temperature)), m = Math.max(...s) / temperature;
  const logSum = m + Math.log(s.reduce((a, v) => a + Math.exp(v / temperature - m), 0));
  return { p, gradient: p.map((v, i) => (v - workedTarget[i]) / temperature), loss: -workedTarget.reduce((a, q, i) => a + q * (s[i] / temperature - logSum), 0) };
};
export function StudentLab() {
  const [state, setState] = useState(studentStart), [i, setI] = useState(0);
  const { s, temperature, steps } = state, read = studentRead(s, temperature);
  const next = s.map((v, k) => Math.max(-4, Math.min(4, v - 0.05 * read.gradient[k])));
  return <FlowLab id="vision-student-step" label="How the student moves towards a fixed target">
    <Ledger maxWidth={460} label="Student scores become probabilities, which are compared with the fixed target to give a gradient" rows={[
      { title: 'student scores s', cells: line(s), hues: hue, mark: i },
      { op: 'next', title: `softmax(s ÷ ${round(temperature, 2)}): probabilities p`, cells: line(read.p), hues: hue, bars: read.p },
      { title: 'fixed teacher target q', cells: line(workedTarget), hues: hue, bars: workedTarget },
      { op: 'next', title: `gradient: (p − q) ÷ ${round(temperature, 2)}`, cells: line(read.gradient), colour: ink.backward },
    ]} />
    <FlowControls>
      <button type="button" onClick={() => setState(old => ({ ...old, s: next, steps: old.steps + 1 }))}>Take one step</button>
      <button type="button" onClick={() => setState(studentStart())}>Reset</button>
      <Select name="Score to change" value={i} options={three.map(k => [k, `score ${k}`])} onChange={v => setI(Number(v))} />
      <FlowSlider name="Its value" value={s[i]} min={-2} max={2} step={0.1} format={v => round(v, 2)} onChange={v => setState(old => ({ ...old, s: replace(old.s, i, v), steps: 0 }))} />
      <FlowSlider name="Student temperature" value={temperature} min={0.05} max={2} step={0.05} format={v => round(v, 2)} onChange={v => setState(old => ({ ...old, temperature: v, steps: 0 }))} />
    </FlowControls>
    <FlowReadout>{steps > 0 && <>{steps} {steps === 1 ? 'step' : 'steps'} of 0.05 × gradient taken. </>}Cross-entropy: <strong>{round(read.loss, 4)}</strong> nats. The gradient entries add to 0.</FlowReadout>
  </FlowLab>;
}

export function MovingTargetLab() {
  const [t2, setT2] = useState(0.4);
  const read = dinoDirection([0.2, -0.1, t2], [0.1, 0.1, 0], [0, 0.2, -0.2], 0.25, 0.5);
  return <FlowLab id="vision-moving-target" label="A moving teacher target can reverse the student's update">
    <Ledger maxWidth={460} label="The target changes while the student probabilities stay fixed, so the gradient for prototype 0 changes sign" rows={[
      { title: 'teacher target q: moves', cells: line(read.target), hues: hue, bars: read.target },
      { title: 'student probabilities p: fixed', cells: line(read.probability), hues: hue, bars: read.probability },
      { op: 'next', title: 'gradient: (p − q) ÷ 0.5', cells: line(read.gradient), colour: ink.backward, mark: 0 },
    ]} />
    <FlowControls><FlowSlider name="Teacher score for prototype 2" value={t2} min={-0.5} max={0.75} step={0.05} format={v => round(v, 2)} onChange={setT2} /></FlowControls>
    <FlowReadout>Gradient for prototype 0: <strong>{read.gradient[0] > 0 ? '+' : ''}{round(read.gradient[0])}</strong>, so gradient descent would {read.gradient[0] > 0 ? 'lower' : 'raise'} that student score. Cross-entropy is {round(read.loss, 4)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ two moving averages */

function Slide({ label, old, fresh, next, lo, hi, names }) {
  return <Canvas maxWidth={360} label={label} layout={(W, fs) => ({ height: 7.2 * fs, p: 3.4 * fs })}>{({ p, W, fs }) => {
    const x = v => p + ((v - lo) / (hi - lo)) * (W - 2 * p), y = 3.9 * fs;
    return <g><line x1={x(lo)} x2={x(hi)} y1={y} y2={y} stroke={ink.axis} strokeWidth="2" />
      <Wire points={[[x(old), y - 0.9 * fs], [x(next), y - 0.9 * fs]]} colour="#fff" width={2} head={6} />
      {[[old, hue[0], names[0]], [fresh, hue[1], names[1]]].map(([v, c, n]) => <g key={n}><circle cx={x(v)} cy={y} r="6" fill={c} /><Label x={x(v)} y={y + 1.7 * fs} anchor="middle" fill={c}>{round(v, 2)}</Label><Label x={x(v)} y={y + 3 * fs} anchor="middle" fill={c}>{n}</Label></g>)}
      <circle cx={x(next)} cy={y} r="5" fill="#0a0a0a" stroke="#fff" strokeWidth="2" /><Label x={x(next)} y={y - 1.7 * fs} anchor={next > old ? 'start' : 'end'} fill="#fff">becomes {round(next, 2)}</Label></g>;
  }}</Canvas>;
}
export function MovingAveragesFigure() {
  return <Figure id="vit-moving-averages"><Panels count={2}>
    <Panel title="One teacher weight" note="It moves 10% of the way towards the student’s weight."><Slide label="A teacher weight of 2 moves a tenth of the way towards the student weight of 4 and becomes 2.2" old={2} fresh={4} next={2.2} lo={2} hi={4} names={['teacher', 'student']} /></Panel>
    <Panel title="One centre entry" note="It moves 10% of the way towards the batch mean of the teacher’s scores."><Slide label="A centre entry of 0.1 moves a tenth of the way towards the batch mean of 0.5 and becomes 0.14" old={0.1} fresh={0.5} next={0.14} lo={0.1} hi={0.5} names={['centre', 'batch']} /></Panel>
  </Panels></Figure>;
}

/* ------------------------------------------------------------ masked patches */

export function MaskedPatchFigure() {
  const layout = (W, fs) => { const g = 0.6 * fs, c = (W - 2 - 3 * g) / 4, s = Math.min(2 * c + g, 10 * fs); return { g, c, s, height: s + 19.6 * fs }; };
  return <Figure id="vit-masked-patch"><Canvas maxWidth={560} label="The student sees the image with patch 5 masked. The teacher sees it whole. Their descriptions of patch 5 are compared, and the student's CLS description is compared with the teacher's CLS description of another view" layout={layout}>
    {({ g, c, s, W, fs }) => { const X = [0, 1, 2, 3].map(i => 1 + i * (c + g)), m = X.map(x => x + c / 2), half = 2 * c + g, y0 = 1.6 * fs, y1 = y0 + s + 1.9 * fs, y2 = y1 + 4.2 * fs, y3 = y2 + 5 * fs, y4 = y3 + 4.6 * fs;
      const picture = (x, masked) => <g><Grid x={x} y={y0} cell={s / 8} rows={8} cols={8} fs={fs} stroke="none" fill={i => grey(digit[Math.floor(i / 8)][i % 8])} />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${x + (i * s) / 4},${y0} v${s} M${x},${y0 + (i * s) / 4} h${s}`} stroke="#8d877b" strokeWidth="1" />)}
        <rect x={x + s / 4} y={y0 + s / 4} width={s / 4} height={s / 4} fill={masked ? '#3a2d12' : 'none'} stroke={ink.param} strokeWidth="3" />
        {masked && <path d={`M${x + s * 0.31},${y0 + s * 0.31} l${s * 0.13},${s * 0.13} m0,${-s * 0.13} l${-s * 0.13},${s * 0.13}`} stroke={ink.param} strokeWidth="2.5" />}</g>;
      const xs = X[0] + (half - s) / 2, xt = X[2] + (half - s) / 2;
      return <g>
        <Label x={xs} y={1.05 * fs}>patch 5 masked</Label><Label x={xt} y={1.05 * fs}>whole image</Label>
        {picture(xs, true)}{picture(xt, false)}
        <Wire points={[[X[0] + half / 2, y0 + s + 2], [X[0] + half / 2, y1 - 1]]} /><Wire points={[[X[2] + half / 2, y0 + s + 2], [X[2] + half / 2, y1 - 1]]} />
        <Box x={X[0]} y={y1} w={half} h={2.2 * fs} fs={fs} lines={['student']} /><Box x={X[2]} y={y1} w={half} h={2.2 * fs} fs={fs} lines={['teacher']} stroke={ink.muted} />
        {[['CLS', 'head'], ['patch', 'head'], ['patch', 'head']].map((l, i) => <g key={i}><Wire points={[[m[i], y1 + 2.2 * fs], [m[i], y2 - 1]]} /><Box x={X[i]} y={y2} w={c} h={3.1 * fs} fs={fs} lines={l} stroke={i === 2 ? ink.muted : ink.param} /></g>)}
        <Box x={X[3]} y={y2} w={c} h={3.1 * fs} fs={fs} lines={['other', 'view']} stroke={ink.muted} dash="5 4" />
        <Wire points={[[m[1], y2 + 3.1 * fs], [m[1], y3 - 1]]} /><Wire points={[[m[2], y2 + 3.1 * fs], [m[2], y3 - 1]]} />
        <Box x={X[1]} y={y3} w={half} h={2.2 * fs} fs={fs} lines={['patch 5 loss']} stroke={ink.computed} />
        <Wire points={[[m[0], y2 + 3.1 * fs], [m[0], y4 - 1]]} /><Wire points={[[m[3], y2 + 3.1 * fs], [m[3], y4 - 1]]} />
        <Box x={X[0]} y={y4} w={W - 2} h={2.2 * fs} fs={fs} lines={['image loss']} stroke={ink.computed} />
      </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ balancing prototypes */

export function BalancingLab() {
  const trace = useMemo(() => balancedPrototypeTrace([[1, 2, 3], [3, 1, 1]], 3), []);
  const [step, setStep] = useState(0);
  const { values, sampleMass, prototypeMass } = trace.steps[step], columnStep = step % 2 === 1;
  const layout = (W, fs) => { const left = tw('image 2', fs) + 0.6 * fs, c = Math.min(6.4 * fs, (W - left - 2) / 4); return { left, c, height: 12.4 * fs }; };
  return <FlowLab id="vision-prototype-balancing" label="Alternate column and row rescaling">
    <Canvas maxWidth={520} label="A table of two images by three prototypes with its row totals and column totals" layout={layout}>{({ left, c, fs }) => {
      const x = j => left + j * c, y = i => 1.8 * fs + i * 2.9 * fs;
      const good = (value, aim) => Math.abs(value - aim) < 5e-7;
      return <g>{['p0', 'p1', 'p2'].map((n, j) => <Label key={n} x={x(j) + c / 2} y={1.1 * fs} anchor="middle" fill={hue[j]}>{n}</Label>)}<Label x={x(3) + c / 2} y={1.1 * fs} anchor="middle">total</Label>
        {values.map((row, i) => <g key={i}><Label x={1} y={y(i) + 1.6 * fs}>image {i + 1}</Label>
          {row.map((v, j) => <Box key={j} x={x(j)} y={y(i)} w={c - 4} h={2.5 * fs} fs={fs} stroke={hue[j]} lines={[round(v)]} />)}
          <Label x={x(3) + c / 2} y={y(i) + 1.6 * fs} anchor="middle" fill={good(sampleMass[i], 0.5) ? '#fff' : ink.backward}>{round(sampleMass[i])}</Label></g>)}
        <Label x={1} y={y(2) + 1.3 * fs}>total</Label>{prototypeMass.map((v, j) => <Label key={j} x={x(j) + (c - 4) / 2} y={y(2) + 1.3 * fs} anchor="middle" fill={good(v, 1 / 3) ? '#fff' : ink.backward}>{round(v)}</Label>)}
        <Label x={1} y={y(2) + 3 * fs} fill={ink.muted}>wanted: columns 0.333, rows 0.5</Label></g>;
    }}</Canvas>
    <FlowControls><FlowSlider name="Rescaling passes done" value={step} min={0} max={6} step={1} format={v => round(v)} onChange={setStep} /></FlowControls>
    <FlowReadout>{step === 0 ? 'The table starts with everything divided by its sum, 11. Neither the rows nor the columns are balanced.'
      : columnStep ? <>Pass {step} rescaled each <strong>column</strong> to one third. The row totals have moved away from one half again.</>
        : <>Pass {step} rescaled each <strong>row</strong> to one half. The column totals are now off by at most {round(Math.max(...prototypeMass.map(v => Math.abs(v - 1 / 3))), 4)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ feature directions */

export function NeighbourFigure() {
  const points = [[1, 0, 'A'], [0, 1, 'B'], [-1, 0, 'C']];
  return <Figure id="vit-nearest-neighbours"><Canvas maxWidth={380} label="Directions A, B and C on a circle of length one. A and C are each nearest to B, at distance the square root of two" layout={(W, fs) => { const R = Math.min((W - 13 * fs) / 2, 7 * fs); return { R, height: R + 4.6 * fs }; }}>
    {({ R, W, fs }) => { const ox = W / 2, oy = R + 2.3 * fs, p = ([x, y]) => [ox + x * R, oy - y * R]; return <g>
      <path d={`M${ox - R},${oy} A${R},${R} 0 0 1 ${ox + R},${oy}`} fill="none" stroke={ink.axis} />
      {points.map((q, i) => <Wire key={i} points={[[ox, oy], p(q)]} colour={hue[i]} />)}
      <path d={`M${p(points[0])} L${p(points[1])} L${p(points[2])}`} fill="none" stroke="#fff" strokeDasharray="5 4" />
      <Label x={ox} y={oy - R - 0.8 * fs} anchor="middle" fill={hue[1]}>B [0, 1]</Label>
      <Label x={ox + R + 0.5 * fs} y={oy + 0.35 * fs} fill={hue[0]}>A [1, 0]</Label><Label x={ox - R - 0.5 * fs} y={oy + 0.35 * fs} anchor="end" fill={hue[2]}>C [−1, 0]</Label>
      <Label x={ox} y={oy + 1.8 * fs} anchor="middle">dashed: distance √2</Label></g>; }}
  </Canvas></Figure>;
}

export function RegisterFigure() {
  const names = ['CLS', 'reg', 'reg', 'patch', 'patch'];
  const layout = (W, fs) => { const g = 0.5 * fs, c = (W - 2 - 4 * g) / 5; const u = Math.min(c + g / 2, 4.6 * fs); return { g, c, u, height: 10.9 * fs + u }; };
  return <Figure id="vit-registers"><Canvas maxWidth={500} label="Five records read each other. Only the two patch outputs go back to the image grid; the CLS output summarizes the image and the two register outputs are dropped" layout={layout}>
    {({ g, c, u, W, fs }) => { const X = names.map((_, i) => 1 + i * (c + g)); const cols = [ink.param, '#b3ada2', '#b3ada2', hue[0], hue[0]]; return <g>
      {names.map((n, i) => <g key={i}><Box x={X[i]} y={1} w={c} h={2.2 * fs} fs={fs} lines={[n]} stroke={cols[i]} colour={cols[i]} /><Wire points={[[X[i] + c / 2, 2.3 * fs], [X[i] + c / 2, 4.2 * fs]]} colour={cols[i]} /></g>)}
      <Box x={1} y={4.3 * fs} w={W - 2} h={2.4 * fs} fs={fs} lines={['all five read each other']} />
      {names.map((n, i) => <Wire key={i} points={[[X[i] + c / 2, 6.7 * fs], [X[i] + c / 2, 9 * fs]]} colour={cols[i]} />)}
      <Box x={X[0]} y={9.1 * fs} w={c} h={3.2 * fs} fs={fs} lines={['image', 'summary']} stroke={ink.param} colour={ink.param} />
      <Box x={X[1]} y={9.1 * fs} w={2 * c + g} h={3.2 * fs} fs={fs} lines={['dropped']} stroke={ink.axis} dash="5 4" colour={ink.muted} />
      <Grid x={X[3] + c + g / 2 - u} y={9.1 * fs} cell={u} rows={1} cols={2} fs={fs} stroke={hue[0]} fill={() => 'rgba(111,177,255,.25)'} />
      <Label x={X[3]} y={9.1 * fs + u + 1.3 * fs} fill={hue[0]}>image grid</Label>
    </g>; }}
  </Canvas></Figure>;
}

export function AxialRotationFigure() {
  const dial = (title, turn, note) => <Panel title={title} note={note}><Canvas maxWidth={230} label={`${title}: the pair starts at [1, 0] and ${turn ? 'turns a quarter turn to [0, 1]' : 'does not turn'}`} layout={(W, fs) => { const R = Math.min(W / 2 - 4.6 * fs, 4.6 * fs); return { R: Math.max(R, 2.6 * fs), height: Math.max(R, 2.6 * fs) * 2 + 4 * fs }; }}>
    {({ R, W, fs, H }) => { const x = W / 2, y = H / 2; return <g><circle cx={x} cy={y} r={R} fill="none" stroke={ink.axis} />
      {turn ? <><line x1={x} y1={y} x2={x + R} y2={y} stroke={ink.muted} strokeDasharray="4 4" strokeWidth="2" /><Wire points={[[x, y], [x, y - R]]} colour={hue[0]} width={2.6} />
        <path d={`M${x + R * 0.5},${y} A${R * 0.5},${R * 0.5} 0 0 0 ${x + 2},${y - R * 0.5}`} fill="none" stroke="#fff" />
        <Label x={x} y={y - R - 0.6 * fs} anchor="middle" fill={hue[0]}>[0, 1]</Label><Label x={x + R + 0.4 * fs} y={y + 0.35 * fs} fill={ink.muted}>[1, 0]</Label></>
        : <><Wire points={[[x, y], [x + R, y]]} colour={hue[1]} width={2.6} /><Label x={x + R + 0.4 * fs} y={y + 0.35 * fs} fill={hue[1]}>[1, 0]</Label></>}</g>; }}
  </Canvas></Panel>;
  return <Figure id="vit-axial-rotation"><Panels count={2}>{dial('Row pair', true, 'Row 1 turns the first two numbers by a quarter turn.')}{dial('Column pair', false, 'Column 0 turns the last two numbers by nothing.')}</Panels></Figure>;
}

/* ------------------------------------------------------------ Gram matrices */

const gramStart = [0, 90, 180, 270];
/** Label angles at least `gap` degrees apart, each as near its own arrow as possible. */
const spreadAngles = (angles, gap) => {
  const p = [...angles];
  for (let k = 0; k < 200; k += 1) for (let i = 0; i < p.length; i += 1) for (let j = i + 1; j < p.length; j += 1) {
    const d = ((((p[j] - p[i] + 180) % 360) + 360) % 360) - 180, push = (gap - Math.abs(d)) / 2;
    if (push > 0) { const s = d < 0 ? -1 : 1; p[i] -= s * push; p[j] += s * push; }
  }
  return p;
};
function Heat({ title, rows, limit, note }) {
  return <Panel title={title} note={note}><Canvas maxWidth={250} divisor={17} label={`${title}: ${rows.map(r => r.map(v => round(v, 1)).join(' ')).join('; ')}`} layout={W => ({ height: W })}>{({ W, fs }) =>
    <Grid x={1} y={1} cell={(W - 2) / 4} rows={4} cols={4} fs={fs} fill={i => signed(rows[Math.floor(i / 4)][i % 4], limit)} text={i => round(rows[Math.floor(i / 4)][i % 4], 2)}
      textFill={i => (rows[Math.floor(i / 4)][i % 4] / limit > 0.55 ? '#0c0b0a' : '#f0ece2')} />}</Canvas></Panel>;
}
export function GramLab() {
  const [angles, setAngles] = useState(gramStart), [pick, setPick] = useState(3);
  const gram = gramGeometry(angles), squares = gram.difference.map(row => row.map(v => (Math.abs(v) < 1e-9 ? 0 : v * v)));
  const turnAll = () => setAngles(old => old.map(v => { const n = v + 45; return n > 180 ? n - 360 : n; }));
  const norm = v => ((v % 360) + 360) % 360;
  return <FlowLab id="vision-gram" label="Which changes of feature direction alter the Gram matrix">
    <Canvas maxWidth={400} label={`Four feature directions at ${angles.map(a => `${norm(a)} degrees`).join(', ')}`} layout={(W, fs) => { const R = Math.min((W - 5 * fs) / 2 - 3.2 * fs, 5.6 * fs); return { R, height: 2 * R + 4.4 * fs }; }}>
      {({ R, W, H, fs }) => { const x = W / 2, y = H / 2; return <g><circle cx={x} cy={y} r={R} fill="none" stroke={ink.axis} />
        {angles.map((a, i) => { const t = (a * Math.PI) / 180, d = R + 1.1 * fs, l = (spreadAngles(angles, (1.4 * fs * 180) / (Math.PI * d))[i] * Math.PI) / 180;
          return <g key={i}><Wire points={[[x, y], [x + R * Math.cos(t), y - R * Math.sin(t)]]} colour={hue[i]} width={i === pick ? 3.4 : 1.8} dash={i === pick ? undefined : '6 3'} />
            <Label x={x + d * Math.cos(l)} y={y - d * Math.sin(l) + 0.35 * fs} anchor="middle" fill={hue[i]}>{i}</Label></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <Select name="Feature to turn" value={pick} options={[0, 1, 2, 3].map(i => [i, `feature ${i}`])} onChange={v => setPick(Number(v))} />
      <FlowSlider name="Its angle" value={norm(angles[pick])} min={0} max={359} step={1} format={v => `${v}°`} onChange={v => setAngles(old => replace(old, pick, v))} />
      <button type="button" onClick={turnAll}>Turn all four by 45°</button>
      <button type="button" onClick={() => { setAngles(gramStart); setPick(3); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Mean squared difference: <strong>{round(Math.abs(gram.loss) < 1e-9 ? 0 : gram.loss / 16, 4)}</strong> (sum {round(gram.loss, 3)} over 16 entries).</FlowReadout>
    <Panels count={3} tight><Heat title="Current" rows={gram.gram} limit={1} /><Heat title="Reference" rows={gram.reference} limit={1} /><Heat title="Squared difference" rows={squares} limit={4} /></Panels>
  </FlowLab>;
}

