import { useState } from 'react';
import { Investigation } from '../LessonInvestigation.jsx';
import { normalizeTensor, tensorGroup, normalizeVector, batchNormalizationStep, normalizationGradient } from '../../../data/normalization-models.js';
import measurements from '../../../data/normalization-measurements.js';
import { Box, Canvas, Choice, Cut, Key, Label, Lines, Markers, Slider, Table, ink, list, round, textWidth, wrap } from './NormShared.jsx';
import { Arrow } from './NormFigures.jsx';

/* The normalization lesson's investigations. Each reads: drawing, one compact row of
 * controls, a live readout, then any table. Colour roles are declared in NormShared.jsx. */

const METHODS = [['batch', 'BatchNorm'], ['layer', 'LayerNorm'], ['group', 'GroupNorm, 2 groups'], ['instance', 'InstanceNorm']];
const methodName = key => METHODS.find(([k]) => k === key)[1];
const cellName = i => `example ${Math.floor(i / 8)}, channel ${Math.floor((i % 8) / 2)}, position ${i % 2}`;

function pressKey(handler) {
  return event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handler(); } };
}

/* ============================================================ which cells share statistics */

function membershipLayout(W, fs) {
  const cw = textWidth('−1.342', fs) + 0.9 * fs, ch = 3.2 * fs, chW = textWidth('ch 3', fs) + 0.5 * fs;
  const slabW = 2 * cw, gap = 1.2 * fs;
  const side = W >= chW + 2 * slabW + gap + 2;
  const head = 1.5 * fs;
  const slabH = head + 4 * ch;
  const origin = n => (side ? { x: chW + n * (slabW + gap), y: 0 } : { x: chW, y: n * (slabH + 1.2 * fs) });
  return { cw, ch, chW, head, slabH, origin, height: side ? slabH + 4 : 2 * slabH + 1.2 * fs + 4 };
}

export function NormalizationMembershipLab() {
  const original = Array.from({ length: 16 }, (_, i) => i + 1);
  const [method, setMethod] = useState('batch');
  const [selected, setSelected] = useState(0);
  const [changed, setChanged] = useState(9);
  const values = original.map((value, i) => (i === 8 ? changed : value));
  const group = tensorGroup(selected, method, 2), stats = normalizeVector(group.map(i => values[i]));
  const output = normalizeTensor(values, method, 2), baseline = normalizeTensor(original, method, 2);
  const delta = Math.max(...output.slice(0, 8).map((value, i) => Math.abs(value - baseline[i])));
  const describe = `The tensor of shape (2, 4, 1, 2): example 0 holds 1 to 8 and example 1 holds ${values.slice(8).join(', ')}, two positions per channel. Each cell shows its value and its normalized output under ${methodName(method)}. The selected cell, ${cellName(selected)}, is outlined; the ${group.length} cells of its statistics group are filled.`;
  return <Investigation id="normalization-membership" kicker="Investigation" title="Which cells share one statistics group, and can example 1 move example 0?">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => membershipLayout(W, fs).height}>{({ width: W, fs }) => {
      const L = membershipLayout(W, fs);
      return <g>{[0, 1].map(n => {
        const o = L.origin(n);
        return <g key={n}>
          <Label x={o.x} y={o.y + 1.05 * fs} fill={ink.text}>{`example ${n}`}</Label>
          {[0, 1, 2, 3].map(c => <g key={c}>
            {(n === 0 || L.origin(1).y > 0) && <Label x={o.x - 0.4 * fs} y={o.y + L.head + c * L.ch + L.ch / 2 + 0.35 * fs} anchor="end" fill={ink.muted}>{`ch ${c}`}</Label>}
            {[0, 1].map(p => {
              const i = n * 8 + c * 2 + p, member = group.includes(i), isSel = selected === i;
              const x = o.x + p * L.cw, y = o.y + L.head + c * L.ch;
              return <g key={p} className="nm-cell" role="button" tabIndex={0} aria-pressed={isSel}
                aria-label={`${cellName(i)}, value ${values[i]}, normalized ${round(output[i], 3)}${member ? ', in the selected group' : ''}`}
                onClick={() => setSelected(i)} onKeyDown={pressKey(() => setSelected(i))}>
                <rect className="nm-cell-box" x={x + 1.5} y={y + 1.5} width={L.cw - 3} height={L.ch - 3} rx="3"
                  fill={member ? ink.computedFill : '#121212'} stroke={isSel ? ink.trace : member ? ink.computed : ink.dim} strokeWidth={isSel ? 2.8 : 1.3} />
                {i === 8 && changed !== 9 && <rect x={x + 5} y={y + 5} width={L.cw - 10} height={L.ch - 10} rx="2" fill="none" stroke={ink.data} strokeWidth="1.4" strokeDasharray="4 3" />}
                <Label x={x + L.cw / 2} y={y + 1.35 * fs} anchor="middle" fill={i === 8 && changed !== 9 ? ink.data : ink.text}>{String(values[i])}</Label>
                <Label x={x + L.cw / 2} y={y + 2.7 * fs} anchor="middle" fill={ink.computed}>{round(output[i], 3)}</Label>
              </g>;
            })}
          </g>)}
        </g>;
      })}</g>;
    }}</Canvas>
    <div className="nm-controls">
      <Choice label="Statistics rule" value={method} onChange={setMethod} options={METHODS} />
      <Slider label="Example 1, channel 0, first value" value={changed} onChange={setChanged} min={9} max={29} step={1} format={v => String(v)} />
    </div>
    <p className="nm-readout" aria-live="polite">
      Under <strong>{methodName(method)}</strong>, the selected cell ({cellName(selected)}) shares one mean and spread with {group.length} values:
      {' '}<span>[{group.map(i => values[i]).join(', ')}]</span>, mean <strong>{round(stats.center, 4)}</strong>, variance <strong>{round(stats.variance, 4)}</strong>.
      {' '}{changed === 9
        ? 'Raise example 1’s first value and watch whether any example-0 output moves.'
        : <>With that value at {changed} instead of 9, the largest change in any example-0 output is <strong>{round(delta, 6)}</strong>{delta > 1e-12 ? ': this rule’s groups cross the example boundary.' : ': every example-0 group stays inside example 0.'}</>}
      {' '}Select any cell to outline its group.
    </p>
  </Investigation>;
}

/* ============================================================ a two-feature token in the plane */

function placeBox({ ref, w, h, normal, margin, frame }) {
  // Put a w × h box on the side of the line through `ref` (direction (1, −1) on screen) given by
  // `normal` (+1: the side where feature 1 exceeds feature 0), at least `margin` away from it.
  const need = margin * Math.SQRT2;
  let left, top;
  if (normal > 0) { // up-left half: the box's bottom-right corner must clear the line
    left = ref.x - 0.4 * margin - w; top = ref.y - 0.4 * margin - h;
    left = Math.max(frame.left, Math.min(frame.right - w, left));
    const a = ref.x - (left + w);
    top = Math.min(top, ref.y - (need - a) - h);
  } else { // down-right half: the box's top-left corner must clear the line
    left = ref.x + 0.4 * margin; top = ref.y + 0.4 * margin;
    left = Math.max(frame.left, Math.min(frame.right - w, left));
    const a = left - ref.x;
    top = Math.max(top, ref.y + (need - a));
  }
  top = Math.max(frame.top, Math.min(frame.bottom - h, top));
  return { left, top };
}

export function NormalizationGeometryLab() {
  const [offset, setOffset] = useState(0), [scale, setScale] = useState(1);
  const base = [1, 3], x = base.map(value => scale * value + offset);
  const centred = normalizeVector(x), rms = normalizeVector(x, 1e-5, true);
  const baseCentred = normalizeVector(base), baseRms = normalizeVector(base, 1e-5, true);
  const bound = Math.max(4, ...x.map(Math.abs)) * 1.25;
  const change = (now, then) => Math.max(...now.map((v, i) => Math.abs(v - then[i])));
  const describe = `Equal-scale plane, both axes from ${round(-bound, 2)} to ${round(bound, 2)}. The token ${list(x, 3)} is joined to the origin by a cyan line of length ${round(Math.hypot(...x), 3)}. Its mean point ${list([centred.center, centred.center], 3)} lies on the dashed equal-features diagonal, and a violet segment of length ${round(Math.hypot(x[0] - centred.center, x[1] - centred.center), 3)} joins the mean point to the token.`;
  return <Investigation id="normalization-geometry" kicker="Investigation" title="What does a common offset or a common scale do to LayerNorm and RMSNorm?">
    <Key items={[
      { name: 'origin to token: RMSNorm divides by this length ÷ √2', colour: ink.data, line: true },
      { name: 'mean point to token: what LayerNorm keeps', colour: ink.computed, line: true },
      { name: 'equal features', colour: ink.muted, line: true, dash: '4 4' },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const padL = textWidth(round(-bound, 2), fs) + 0.6 * fs, side = Math.min(W - padL - 0.5 * fs, 22 * fs);
      return 1.8 * fs + side + 2.4 * fs;
    }}>{({ width: W, fs }) => {
      const padL = textWidth(round(-bound, 2), fs) + 0.6 * fs, side = Math.min(W - padL - 0.5 * fs, 22 * fs), top = 1.8 * fs;
      const X = v => padL + (v + bound) / (2 * bound) * side, Y = v => top + (bound - v) / (2 * bound) * side;
      const token = { x: X(x[0]), y: Y(x[1]) }, meanPt = { x: X(centred.center), y: Y(centred.center) };
      const frame = { left: padL + 0.3 * fs, right: padL + side - 0.3 * fs, top: top + 0.3 * fs, bottom: top + side - 0.3 * fs };
      const above = x[1] >= x[0] ? 1 : -1;
      const h = 1.1 * fs, tokenW = textWidth('token', fs), meanW = textWidth('mean point', fs);
      const tokenBox = placeBox({ ref: token, w: tokenW, h, normal: above, margin: 0.9 * fs, frame });
      const meanBox = placeBox({ ref: meanPt, w: meanW, h, normal: -above, margin: 0.9 * fs, frame });
      return <g>
        <Label x={padL} y={1.1 * fs} fill={ink.muted}>feature 1</Label>
        <rect x={padL} y={top} width={side} height={side} fill="none" stroke={ink.dim} strokeWidth="1.2" />
        <line x1={X(-bound)} y1={Y(-bound)} x2={X(bound)} y2={Y(bound)} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1={X(0) - 5} x2={X(0) + 5} y1={Y(0)} y2={Y(0)} stroke={ink.muted} strokeWidth="1.4" />
        <line x1={X(0)} x2={X(0)} y1={Y(0) - 5} y2={Y(0) + 5} stroke={ink.muted} strokeWidth="1.4" />
        <line x1={X(0)} y1={Y(0)} x2={token.x} y2={token.y} stroke={ink.data} strokeWidth="3" />
        <line x1={meanPt.x} y1={meanPt.y} x2={token.x} y2={token.y} stroke={ink.computed} strokeWidth="3" />
        <circle cx={meanPt.x} cy={meanPt.y} r={0.3 * fs} fill={ink.computed} />
        <circle cx={token.x} cy={token.y} r={0.33 * fs} fill={ink.data} />
        <Label x={tokenBox.left} y={tokenBox.top + 0.85 * fs} fill={ink.data}>token</Label>
        <Label x={meanBox.left} y={meanBox.top + 0.85 * fs} fill={ink.computed}>mean point</Label>
        <Label x={padL - 0.4 * fs} y={top + 0.9 * fs} anchor="end" fill={ink.muted}>{round(bound, 2)}</Label>
        <Label x={padL - 0.4 * fs} y={top + side} anchor="end" fill={ink.muted}>{round(-bound, 2)}</Label>
        <Label x={padL} y={top + side + 1.3 * fs} fill={ink.muted}>{round(-bound, 2)}</Label>
        <Label x={padL + side} y={top + side + 1.3 * fs} anchor="end" fill={ink.muted}>{round(bound, 2)}</Label>
        <Label x={padL + side / 2} y={top + side + 1.3 * fs} anchor="middle" fill={ink.muted}>feature 0</Label>
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Slider label="Common offset added to both features" value={offset} onChange={setOffset} min={-10} max={10} step={0.5} />
      <Slider label="Common scale" value={scale} onChange={setScale} min={-2} max={2} step={0.25} />
    </div>
    <p className="nm-readout" aria-live="polite">
      Token <strong>{list(x, 3)}</strong>. LayerNorm gives <strong>{list(centred.output, 3)}</strong>, a change of {round(change(centred.output, baseCentred.output), 3)} from the token [1, 3];
      {' '}RMSNorm gives <strong>{list(rms.output, 3)}</strong>, a change of {round(change(rms.output, baseRms.output), 3)}.
      {' '}Violet length {round(Math.hypot(x[0] - centred.center, x[1] - centred.center), 3)}, cyan length {round(Math.hypot(x[0], x[1]), 3)}; the axes run from {round(-bound, 2)} to {round(bound, 2)}.
    </p>
  </Investigation>;
}

/* ============================================================ a future token in the statistics */

export function NormalizationCausalLab() {
  const [axes, setAxes] = useState('TD');
  const [future, setFuture] = useState('low');
  const present = [1, 3], tokens = { low: [5, 7], high: [15, 17] };
  const outputFor = key => (axes === 'TD' ? normalizeVector([...present, ...tokens[key]]).output.slice(0, 2) : normalizeVector(present).output);
  const out = outputFor(future), other = outputFor(future === 'low' ? 'high' : 'low');
  const shift = Math.max(...out.map((v, i) => Math.abs(v - other[i])));
  const all = normalizeVector([...present, ...tokens[future]]), mine = normalizeVector(present), theirs = normalizeVector(tokens[future]);
  const describe = `Two tokens of two features: the present token t = 1 holds [1, 3] and the future token t = 2 holds ${list(tokens[future])}. ${axes === 'TD' ? `One statistics group spans both tokens, mean ${round(all.center, 3)} and variance ${round(all.variance, 3)}, and a dashed dependency arrow runs from the future token to the present output.` : 'Each token is its own statistics group; the path from the future token to the present output is cut.'} The present token's outputs are ${list(out, 3)}.`;
  return <Investigation id="normalization-causal" kicker="Investigation" title="Can a future token change the present token's output?">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => 17.2 * fs}>{({ fs }) => {
      const cw = 9 * fs, gap = 2 * fs, x1 = 0, x2 = cw + gap, cellH = 1.8 * fs;
      const statY = 1.05 * fs, rectTop = 1.7 * fs, headY = rectTop + 1.4 * fs, cellTop = rectTop + 2 * fs, rectBottom = cellTop + 2 * cellH + 0.4 * fs;
      const outTop = rectBottom + 3 * fs, outH = 2 * cellH;
      const tokenCells = (x, values, colour) => values.map((v, k) => <g key={k}>
        <rect x={x + 0.2 * fs} y={cellTop + k * cellH} width={cw - 0.4 * fs} height={cellH} fill={ink.dataFill} stroke={colour} strokeWidth="1.3" />
        <Label x={x + cw / 2} y={cellTop + k * cellH + cellH / 2 + 0.35 * fs} anchor="middle">{`feature ${k}: ${v}`}</Label>
      </g>);
      const dep = { x1: x2 + cw / 2, y1: rectBottom + 0.2 * fs, x2: x1 + cw + 3, y2: outTop + outH / 2 };
      return <g transform="translate(1 0)">
        <Markers id="nm-causal" />
        {axes === 'TD'
          ? <><rect x={x1} y={rectTop} width={x2 + cw} height={rectBottom - rectTop} rx="4" fill="none" stroke={ink.computed} strokeWidth="1.6" />
            <Label x={x1} y={statY} fill={ink.computed}>{`one group: μ = ${round(all.center, 3)}, v = ${round(all.variance, 3)}`}</Label></>
          : <>{[[x1, mine], [x2, theirs]].map(([x, s], k) => <g key={k}>
            <rect x={x} y={rectTop} width={cw} height={rectBottom - rectTop} rx="4" fill="none" stroke={ink.computed} strokeWidth="1.6" />
            <Label x={x} y={statY} fill={ink.computed}>{`μ = ${round(s.center, 3)}, v = ${round(s.variance, 3)}`}</Label>
          </g>)}</>}
        <Label x={x1 + cw / 2} y={headY} anchor="middle" fill={ink.text}>present t = 1</Label>
        <Label x={x2 + cw / 2} y={headY} anchor="middle" fill={ink.text}>future t = 2</Label>
        {tokenCells(x1, present, ink.data)}
        {tokenCells(x2, tokens[future], ink.data)}
        <Arrow id="nm-causal" x1={x1 + cw / 2} y1={rectBottom + 2} x2={x1 + cw / 2} y2={outTop - 3} />
        {out.map((v, k) => <g key={k}>
          <rect x={x1 + 0.2 * fs} y={outTop + k * cellH} width={cw - 0.4 * fs} height={cellH} fill={ink.computedFill} stroke={ink.computed} strokeWidth="1.3" />
          <Label x={x1 + cw / 2} y={outTop + k * cellH + cellH / 2 + 0.35 * fs} anchor="middle">{`out ${k}: ${round(v, 3)}`}</Label>
        </g>)}
        {axes === 'TD'
          ? <Arrow id="nm-causal" kind="move" colour={ink.text} dash="5 4" {...dep} />
          : <><line x1={dep.x1} y1={dep.y1} x2={dep.x2} y2={dep.y2} stroke={ink.dim} strokeWidth="1.6" strokeDasharray="5 4" />
            <Cut x={(dep.x1 + dep.x2) / 2} y={(dep.y1 + dep.y2) / 2} size={0.4 * fs} /></>}
        <Lines x={x2 + cw / 2 + 0.7 * fs} y={rectBottom + 1.5 * fs} lines={axes === 'TD' ? ['depends', 'on t = 2'] : ['no path', 'from t = 2']} fs={fs} fill={axes === 'TD' ? ink.text : ink.muted} />
        <Label x={x1} y={outTop + outH + 1.3 * fs} fill={ink.computed}>outputs of t = 1</Label>
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Choice label="Statistics over" value={axes} onChange={setAxes} options={[['TD', '(T, D): both tokens'], ['D', 'D: each token alone']]} />
      <Choice label="Future token t = 2" value={future} onChange={setFuture} options={[['low', '[5, 7]'], ['high', '[15, 17]']]} />
    </div>
    <p className="nm-readout" aria-live="polite">
      The present token&apos;s outputs are <strong>{list(out, 6)}</strong>.
      {' '}{shift > 1e-12
        ? <>With the other future token they would be <span>{list(other, 6)}</span>: the present output depends on t = 2.</>
        : 'They are the same for either future token: nothing from t = 2 reaches them.'}
    </p>
  </Investigation>;
}

/* ============================================================ BatchNorm's two modes */

export function BatchNormalizationStateLab() {
  const values = [1, 3, 5, 7], momentum = 0.1;
  const [training, setTraining] = useState(true);
  const [buffers, setBuffers] = useState({ mean: 0, variance: 1 });
  const [passes, setPasses] = useState({ training: 0, evaluation: 0 });
  const step = batchNormalizationStep(values, buffers, momentum, training);
  const run = () => {
    if (training) setBuffers(step.next);
    const key = training ? 'training' : 'evaluation';
    setPasses({ ...passes, [key]: passes[key] + 1 });
  };
  const reset = () => { setBuffers({ mean: 0, variance: 1 }); setPasses({ training: 0, evaluation: 0 }); };
  const outLines = [`${round(step.output[0], 3)}, ${round(step.output[1], 3)},`, `${round(step.output[2], 3)}, ${round(step.output[3], 3)}`];
  const describe = training
    ? `Training mode. The batch [1, 3, 5, 7] feeds the batch statistics, mean 4 and variance 5, which the normalize operation reads; the output is ${list(step.output, 3)}. A dashed arrow writes into the stored buffers, now running mean ${round(buffers.mean, 4)} and running variance ${round(buffers.variance, 4)}.`
    : `Evaluation mode. The batch statistics are not used. The normalize operation reads the stored buffers, running mean ${round(buffers.mean, 4)} and running variance ${round(buffers.variance, 4)}, and nothing is written; the output is ${list(step.output, 3)}.`;
  return <Investigation id="normalization-state" kicker="Investigation" title="What does each BatchNorm mode read and write?">
    <Canvas label={describe} maxWidth={680} height={(W, fs) => 18.4 * fs}>{({ fs }) => {
      const u = fs, cx = 6.2 * u, rx = 14.4 * u, rw = 9.3 * u;
      const batch = { x: cx - 4.4 * u, y: 0.2 * u, w: 8.8 * u, h: 3.4 * u };
      const stat = { x: rx, y: 2.6 * u, w: rw, h: 4.7 * u };
      const norm = { x: cx - 5.6 * u, y: 8.4 * u, w: 11.2 * u, h: 3.4 * u };
      const buf = { x: rx, y: 10.2 * u, w: rw, h: 4.7 * u };
      const out = { x: cx - 5.4 * u, y: 13.4 * u, w: 10.8 * u, h: 4.7 * u };
      return <g transform="translate(1 0)">
        <Markers id="nm-bn" />
        <Box {...batch} fs={fs} lines={['batch x', '[1, 3, 5, 7]']} stroke={ink.data} fill={ink.dataFill} />
        <Arrow id="nm-bn" x1={cx} y1={batch.y + batch.h + 1} x2={cx} y2={norm.y - 3} />
        <Arrow id="nm-bn" x1={batch.x + batch.w + 1} y1={batch.y + 1.6 * u} x2={stat.x - 3} y2={stat.y + 1.4 * u} colour={training ? ink.axis : ink.dim} />
        <Box {...stat} fs={fs} lines={training ? ['batch μ = 4', 'batch v = 5', 'read now'] : ['batch μ = 4', 'batch v = 5', 'not used']}
          stroke={training ? ink.trace : ink.dim} strokeWidth={training ? 2.8 : 1.4} dash={training ? undefined : '5 4'}
          fill={training ? ink.computedFill : ink.ground} colour={training ? ink.computed : ink.muted} />
        {!training && <Cut x={stat.x + stat.w - 0.9 * u} y={stat.y + 0.9 * u} size={0.35 * u} colour={ink.muted} />}
        {training && <Arrow id="nm-bn" x1={stat.x} y1={stat.y + stat.h - 0.8 * u} x2={norm.x + norm.w + 3} y2={norm.y + 1.2 * u} />}
        {training && <Arrow id="nm-bn" kind="move" colour={ink.text} dash="5 4" x1={stat.x + stat.w / 2} y1={stat.y + stat.h + 1} x2={buf.x + buf.w / 2} y2={buf.y - 3} />}
        <Box {...norm} fs={fs} lines={['normalize', '(x − μ) / √(v + ε)']} />
        <Box {...buf} fs={fs} lines={[`run μ = ${round(buffers.mean, 3)}`, `run v = ${round(buffers.variance, 3)}`, training ? 'written now' : 'read now']}
          stroke={training ? ink.computed : ink.trace} strokeWidth={training ? 1.6 : 2.8} fill={ink.computedFill} colour={ink.computed} />
        {!training && <Arrow id="nm-bn" x1={buf.x} y1={buf.y + 1.2 * u} x2={norm.x + norm.w + 3} y2={norm.y + norm.h - 1 * u} />}
        <Arrow id="nm-bn" x1={cx} y1={norm.y + norm.h + 1} x2={cx} y2={out.y - 3} />
        <Box {...out} fs={fs} lines={['output y', ...outLines]} stroke={ink.computed} fill={ink.computedFill} />
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Choice label="Mode" value={training} onChange={setTraining} options={[[true, 'Training'], [false, 'Evaluation']]} />
      <button type="button" onClick={run}>Run one forward pass</button>
      <button type="button" onClick={reset}>Reset buffers</button>
    </div>
    <p className="nm-readout" aria-live="polite">
      Passes run: <strong>{passes.training}</strong> in training mode, each writing the buffers, and <strong>{passes.evaluation}</strong> in evaluation mode, which wrote nothing.
      {' '}Stored now: running mean <strong>{round(buffers.mean, 4)}</strong>, running variance <strong>{round(buffers.variance, 4)}</strong>.
      {' '}Evaluation maps the input 1 to <strong>{round((1 - buffers.mean) / Math.sqrt(buffers.variance + 1e-5), 4)}</strong>; training always maps it to <strong>{round(-3 / Math.sqrt(5 + 1e-5), 4)}</strong>.
      {training ? <> The next training pass would store running mean {round(step.next.mean, 4)} and running variance {round(step.next.variance, 4)}.</> : null}
    </p>
  </Investigation>;
}

/* ============================================================ three routes back to each input */

export function NormalizationGradientLab() {
  const [second, setSecond] = useState(3);
  const x = [1, second], gamma0 = [1, 2], rate = 0.1;
  const initial = normalizationGradient(x, gamma0, [0, 0], [0, 1]);
  const gamma = gamma0.map((value, i) => value - rate * initial.scaleGradient[i]), beta = initial.shiftGradient.map(value => -rate * value);
  const after = normalizationGradient(x, gamma, beta, [0, 1]);
  const upstream = initial.shiftGradient.map((value, i) => value * gamma0[i]);
  const average = (upstream[0] + upstream[1]) / 2, centred = normalizeVector(x);
  const coupling = (upstream[0] * centred.output[0] + upstream[1] * centred.output[1]) / 2;
  const d = x.map(v => v - centred.center);
  const nodes = [
    ['input x', list(x, 2), ink.data],
    ['mean μ', round(centred.center, 3), ink.computed],
    ['d = x − μ', list(d, 3), ink.computed],
    ['v = mean(d²)', round(centred.variance, 4), ink.computed],
    ['s = √(v + ε)', round(centred.denominator, 4), ink.computed],
    ['x̂ = d ÷ s', list(centred.output, 3), ink.computed],
    ['γx̂ + β, loss', round(initial.loss, 6), ink.op],
  ];
  const describe = `Dependency graph for the token ${list(x, 2)}, drawn top to bottom: input x feeds the mean μ = ${round(centred.center, 3)}; x and μ give the differences d = ${list(d, 3)}; d gives the variance v = ${round(centred.variance, 4)}, then the spread s = ${round(centred.denominator, 4)}; d and s give the normalized x̂ = ${list(centred.output, 3)}, which feeds the scale and shift and the loss ${round(initial.loss, 4)}. Labels name the three routes: the mean route on the left through μ, the direct route straight down from x to d, and the spread route on the left through v and s. A curve on the right carries d straight to x̂. Backward, the input derivatives are ${list(initial.inputGradient, 4)}.`;
  return <Investigation id="normalization-gradients" kicker="Investigation" title="How do the three routes trade off as two inputs move together or apart?">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 6 * 3.4 * fs + 2.7 * fs + (wrap(`backward: ∂L/∂x = ${list(initial.inputGradient, 6)}, the three routes added`, fs, W - 4).length + 0.6) * 1.3 * fs}>{({ width: W, fs }) => {
      const u = fs, cx = 12 * u, nodeH = 2.5 * u, step = 3.4 * u;
      const box = k => {
        const [name, value] = nodes[k];
        const w = Math.max(textWidth(name, fs), textWidth(value, fs)) + 1.2 * u;
        const left = k === 1 ? 0.4 * u : cx - w / 2;
        return { x: left, y: 0.2 * u + k * step, w, h: nodeH };
      };
      const B = nodes.map((_, k) => box(k));
      const mid = k => B[k].x + B[k].w / 2;
      return <g transform="translate(1 0)">
        <Markers id="nm-grad" />
        <Arrow id="nm-grad" x1={B[0].x + 1.2 * u} y1={B[0].y + B[0].h + 1} x2={mid(1)} y2={B[1].y - 3} />
        <Arrow id="nm-grad" x1={mid(1)} y1={B[1].y + B[1].h + 1} x2={B[2].x + 1.2 * u} y2={B[2].y - 3} />
        <Arrow id="nm-grad" x1={cx} y1={B[0].y + B[0].h + 1} x2={cx} y2={B[2].y - 3} />
        {[2, 3, 4].map(k => <Arrow key={k} id="nm-grad" x1={cx} y1={B[k].y + B[k].h + 1} x2={cx} y2={B[k + 1].y - 3} />)}
        <path d={`M${B[2].x + B[2].w} ${B[2].y + B[2].h / 2} C ${B[2].x + B[2].w + 4.5 * u} ${B[2].y + B[2].h / 2}, ${B[5].x + B[5].w + 4.5 * u} ${B[5].y + B[5].h / 2}, ${B[5].x + B[5].w + 3} ${B[5].y + B[5].h / 2}`}
          fill="none" stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#nm-grad-fwd)" />
        <Arrow id="nm-grad" x1={cx} y1={B[5].y + B[5].h + 1} x2={cx} y2={B[6].y - 3} />
        {B.map((b, k) => <Box key={k} {...b} fs={fs} lines={[nodes[k][0], nodes[k][1]]} stroke={nodes[k][2]}
          fill={k === 0 ? ink.dataFill : k === 6 ? ink.ground : ink.computedFill} colour={k === 6 ? ink.text : nodes[k][2]} />)}
        <Lines x={0.4 * u} y={B[1].y + B[1].h + 1.2 * u} lines={['mean', 'route']} fs={fs} fill={ink.muted} />
        <Lines x={cx + 0.6 * u} y={B[1].y + 1.2 * u} lines={['direct', 'route']} fs={fs} fill={ink.muted} />
        <Lines x={0.4 * u} y={B[3].y + 1.2 * u} lines={['spread', 'route']} fs={fs} fill={ink.muted} />
        <Lines x={0} y={B[6].y + B[6].h + 1.4 * u} lines={wrap(`backward: ∂L/∂x = ${list(initial.inputGradient, 6)}, the three routes added`, fs, W - 4)} fs={fs} fill={ink.grad} />
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Slider label="Second input x₁ (the first stays at 1)" value={second} onChange={setSecond} min={-5} max={5} step={0.25} />
    </div>
    <p className="nm-readout" aria-live="polite">
      Inputs <strong>[1, {round(second, 2)}]</strong>: input derivatives <strong>{list(initial.inputGradient, 6)}</strong>.
      {' '}One step of size 0.1 on γ and β alone, with the inputs held fixed, takes the loss from <strong>{round(initial.loss, 6)}</strong> to <strong>{round(after.loss, 6)}</strong>.
    </p>
    <Table caption="Each route's contribution to the input derivatives, before any update"
      headings={['Input', 'Direct uᵢ / s', 'Mean −mean(u) / s', 'Spread −x̂ᵢ mean(u x̂) / s', 'Sum']}
      rows={x.map((_, i) => [`x${'₀₁'[i]}`, round(upstream[i] / centred.denominator, 6), round(-average / centred.denominator, 6),
        round(-centred.output[i] * coupling / centred.denominator, 6), round(initial.inputGradient[i], 6)])} />
  </Investigation>;
}

/* ============================================================ the twelve training runs */

const SERIES = { none: ['no normalization', ink.op, 'none'], batch: ['BatchNorm', ink.param, 'BatchNorm'], layer: ['LayerNorm', ink.data, 'LayerNorm'], rms: ['RMSNorm', ink.computed, 'RMSNorm'] };
const METRICS = {
  validation_loss: { name: 'Validation cross-entropy', axis: 'validation cross-entropy, nats (log scale)', log: true, digits: 6 },
  train_evaluation_loss: { name: 'Training-set cross-entropy', axis: 'training-set cross-entropy in evaluation mode, nats (log scale)', log: true, digits: 6 },
  validation_correct: { name: 'Correct validation images', axis: 'correct validation images of 120', log: false, digits: 0 },
};

function spreadLabels(items, gap, lo, hi) {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  for (let i = 1; i < sorted.length; i += 1) sorted[i].ly = Math.max(sorted[i].ly, sorted[i - 1].ly + gap);
  const n = sorted.length;
  if (n) sorted[n - 1].ly = Math.min(sorted[n - 1].ly, hi);
  for (let i = n - 2; i >= 0; i -= 1) sorted[i].ly = Math.min(sorted[i].ly, sorted[i + 1].ly - gap);
  sorted.forEach(item => { item.ly = Math.max(lo, item.ly); });
  return sorted;
}

export function NormalizationMeasuredLab() {
  const [metric, setMetric] = useState('validation_loss');
  const [seed, setSeed] = useState(1);
  const runs = measurements.records.filter(run => run.seed === seed);
  const M = METRICS[metric];
  const all = runs.flatMap(run => run.history.map(row => row[metric]));
  const steps = [-3, -2, -1, 0, 1].flatMap(k => [10 ** k, 3 * 10 ** k]);
  const lo = M.log ? Math.max(...steps.filter(v => v <= Math.min(...all) * 1.0001)) : 0;
  const hi = M.log ? Math.min(...steps.filter(v => v >= Math.max(...all))) : 120;
  const ticksY = M.log ? steps.filter(v => v >= lo && v <= hi) : [0, 40, 80, 120];
  const value = v => (M.digits ? round(v, M.digits) : String(v));
  const describe = `${M.name} for seed ${seed} at epochs 0, 1, 5, 20 and 50. ${runs.map(run => `${SERIES[run.normalization][0]}: ${run.history.map(row => value(row[metric])).join(', ')}`).join('. ')}.`;
  return <Investigation id="normalization-measured" kicker="Investigation" title="What did the twelve training runs measure?">
    <Canvas label={describe} maxWidth={900} height={(W, fs) => {
      const axisLines = wrap(M.axis, fs, W - 4).length;
      return (axisLines + 0.5) * 1.3 * fs + Math.max(12 * fs, Math.min(20 * fs, W * 0.45)) + 3.4 * fs;
    }}>{({ width: W, fs }) => {
      const axisLines = wrap(M.axis, fs, W - 4);
      const top = (axisLines.length + 0.5) * 1.3 * fs, ph = Math.max(12 * fs, Math.min(20 * fs, W * 0.45));
      const padL = textWidth('0.001', fs) + 0.7 * fs, padR = textWidth('BatchNorm', fs) + 1.4 * fs;
      const pw = W - padL - padR;
      const X = e => padL + e / 50 * pw;
      const Y = v => (M.log ? top + (Math.log10(hi) - Math.log10(v)) / Math.log10(hi / lo) * ph : top + (hi - v) / (hi - lo) * ph);
      const ends = runs.map(run => {
        const last = run.history[run.history.length - 1][metric];
        const [, colour, short] = SERIES[run.normalization];
        return { key: run.normalization, y: Y(last), ly: Y(last), colour, lines: [short] };
      });
      const items = spreadLabels(ends.map(e => ({ ...e, ly: e.y })), 1.35 * fs, top + 0.4 * fs, top + ph - 0.2 * fs);
      return <g>
        <Lines x={0} y={1.05 * fs} lines={axisLines} fs={fs} fill={ink.muted} />
        <line x1={padL} x2={padL} y1={top} y2={top + ph} stroke={ink.axis} strokeWidth="1.2" />
        <line x1={padL} x2={padL + pw} y1={top + ph} y2={top + ph} stroke={ink.axis} strokeWidth="1.2" />
        {ticksY.map(t => <g key={t}>
          <line x1={padL - 4} x2={padL} y1={Y(t)} y2={Y(t)} stroke={ink.axis} strokeWidth="1.2" />
          <Label x={padL - 0.45 * fs} y={Y(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{String(Number(t.toPrecision(1)))}</Label>
        </g>)}
        {[0, 10, 20, 30, 40, 50].map(e => <g key={e}>
          <line x1={X(e)} x2={X(e)} y1={top + ph} y2={top + ph + 4} stroke={ink.axis} strokeWidth="1.2" />
          <Label x={X(e)} y={top + ph + 1.3 * fs} anchor="middle" fill={ink.muted}>{String(e)}</Label>
        </g>)}
        <Label x={padL + pw} y={top + ph + 2.6 * fs} anchor="end" fill={ink.muted}>epoch</Label>
        {runs.map(run => {
          const colour = SERIES[run.normalization][1];
          const pts = run.history.map(row => `${X(row.epoch).toFixed(1)},${Y(Math.max(row[metric], M.log ? lo : 0)).toFixed(1)}`).join(' ');
          return <g key={run.normalization}>
            <polyline points={pts} fill="none" stroke={colour} strokeWidth="2" />
            {run.history.map(row => <circle key={row.epoch} cx={X(row.epoch)} cy={Y(row[metric])} r={0.22 * fs} fill={colour} />)}
          </g>;
        })}
        {items.map(item => <g key={item.key}>
          <line x1={X(50) + 0.35 * fs} y1={item.y} x2={X(50) + 0.9 * fs} y2={item.ly - 0.35 * fs} stroke={item.colour} strokeWidth="1.2" />
          <Lines x={X(50) + 1.05 * fs} y={item.ly} lines={item.lines} fs={fs} fill={item.colour} gap={1.15} />
        </g>)}
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Choice label="Measured quantity" value={metric} onChange={setMetric} options={[['validation_loss', 'Validation loss'], ['train_evaluation_loss', 'Training loss'], ['validation_correct', 'Correct of 120']]} />
      <Choice label="Seed" value={seed} onChange={setSeed} options={[[1, '1'], [2, '2'], [3, '3']]} />
    </div>
    <Table caption={`${M.name}, seed ${seed}`} headings={['Normalization', 'Epoch 0', 'Epoch 1', 'Epoch 5', 'Epoch 20', 'Epoch 50']}
      rows={runs.map(run => [SERIES[run.normalization][0], ...run.history.map(row => value(row[metric]))])} />
  </Investigation>;
}

/* ============================================================ pre-norm and post-norm */

function placementLayout(fs, pre) {
  const u = fs, cx = 9.5 * u, xL = 4.6 * u, xR = 14.5 * u;
  const input = { x: cx - 4.3 * u, y: 2 * u, w: 8.6 * u, h: 2 * u };
  const fork = 5.4 * u;
  const first = { x: xL - 4.3 * u, y: 6.4 * u, w: 8.6 * u, h: 2 * u };
  const second = { x: xL - 4.3 * u, y: 9.6 * u, w: 8.6 * u, h: 2 * u };
  const plusY = pre ? 13.6 * u : 10.6 * u;
  const after = { x: cx - 3.4 * u, y: 13.4 * u, w: 6.8 * u, h: 2 * u };
  const outY = pre ? 16.8 * u : 17.8 * u;
  return { cx, xL, xR, input, fork, first, second, plusY, after, outY, width: 20.5 * u, height: 19 * u };
}

function PlacementDrawing({ pre, a, output, fs, x0 }) {
  const L = placementLayout(fs, pre), u = fs;
  const branch = `F(u) = ${round(a, 2)}u`;
  const boxes = pre ? [['LayerNorm', L.first], [branch, L.second]] : [[branch, L.first]];
  const lastBranch = pre ? L.second : L.first;
  return <g transform={`translate(${x0} 0)`}>
    <Label x={0} y={1.05 * u} fill={ink.text}>{pre ? 'pre-norm: x + F(LN(x))' : 'post-norm: LN(x + F(x))'}</Label>
    <Box {...L.input} fs={fs} lines={['input [1, 3]']} stroke={ink.data} fill={ink.dataFill} />
    <path d={`M${L.cx} ${L.input.y + L.input.h} V${L.fork} M${L.xL} ${L.fork} H${L.xR} M${L.xR} ${L.fork} V${L.plusY} H${L.cx + 0.9 * u + 3}`} fill="none" stroke={ink.axis} strokeWidth="1.8" />
    <Arrow id="nm-place" x1={L.xR - 0.01} y1={L.plusY} x2={L.cx + 0.9 * u + 3} y2={L.plusY} />
    <Arrow id="nm-place" x1={L.xL} y1={L.fork} x2={L.xL} y2={L.first.y - 3} />
    {pre && <Arrow id="nm-place" x1={L.xL} y1={L.first.y + L.first.h + 1} x2={L.xL} y2={L.second.y - 3} />}
    <path d={`M${L.xL} ${lastBranch.y + lastBranch.h} V${L.plusY} H${L.cx - 0.9 * u - 3}`} fill="none" stroke={ink.axis} strokeWidth="1.8" />
    <Arrow id="nm-place" x1={L.cx - 1.6 * u} y1={L.plusY} x2={L.cx - 0.9 * u - 3} y2={L.plusY} />
    {boxes.map(([text, b]) => <Box key={text} {...b} fs={fs} lines={[text]} stroke={text === 'LayerNorm' ? ink.op : ink.param} />)}
    <Label x={L.xR + 0.5 * u} y={(L.fork + L.plusY) / 2 + 0.35 * u} fill={ink.muted}>identity</Label>
    <circle cx={L.cx} cy={L.plusY} r={0.9 * u} fill={ink.ground} stroke={ink.op} strokeWidth="1.6" />
    <Label x={L.cx} y={L.plusY + 0.38 * u} anchor="middle">+</Label>
    {!pre && <><Arrow id="nm-place" x1={L.cx} y1={L.plusY + 0.9 * u + 1} x2={L.cx} y2={L.after.y - 3} />
      <Box {...L.after} fs={fs} lines={['LayerNorm']} /></>}
    <Arrow id="nm-place" x1={L.cx} y1={pre ? L.plusY + 0.9 * u + 1 : L.after.y + L.after.h + 1} x2={L.cx} y2={L.outY - 1.1 * u} />
    <Label x={L.cx} y={L.outY} anchor="middle" fill={ink.computed}>{`output ${list(output, 4)}`}</Label>
  </g>;
}

export function NormalizationPlacementLab() {
  const [branch, setBranch] = useState(0);
  const x = [1, 3], normalized = normalizeVector(x).output;
  const pre = x.map((value, i) => value + branch * normalized[i]);
  const post = normalizeVector(x.map(value => value + branch * value)).output;
  const describe = `Two residual blocks on the input [1, 3] with the branch F(u) = ${round(branch, 2)}u, drawn top to bottom. Pre-norm: the input forks; one path runs through LayerNorm and the branch, the identity path skips both, and they add, giving ${list(pre, 4)}. Post-norm: the branch and the identity add first and LayerNorm transforms the sum, giving ${list(post, 4)}.`;
  return <Investigation id="normalization-placement" kicker="Investigation" title="Does moving the normalization inside or outside the residual addition change the function?">
    <Canvas label={describe} maxWidth={1000} height={(W, fs) => (W >= 2 * placementLayout(fs, true).width + 1.5 * fs ? 19 * fs : 38.5 * fs)}>{({ width: W, fs }) => {
      const side = W >= 2 * placementLayout(fs, true).width + 1.5 * fs;
      return <g>
        <Markers id="nm-place" />
        <PlacementDrawing pre a={branch} output={pre} fs={fs} x0={1} />
        <g transform={side ? `translate(${placementLayout(fs, true).width + 1.5 * fs} 0)` : `translate(0 ${19.5 * fs})`}>
          <PlacementDrawing pre={false} a={branch} output={post} fs={fs} x0={1} />
        </g>
      </g>;
    }}</Canvas>
    <div className="nm-controls">
      <Slider label="Learned branch F(u) = a × u, with a =" value={branch} onChange={setBranch} min={-1} max={1} step={0.1} />
    </div>
    <p className="nm-readout" aria-live="polite">
      With a = <strong>{round(branch, 2)}</strong>, pre-norm returns <strong>{list(pre, 4)}</strong> and post-norm returns <strong>{list(post, 4)}</strong>.
      {Math.abs(branch) < 1e-12 ? ' Even with the branch switched off, the two placements differ.' : ''}
    </p>
  </Investigation>;
}
