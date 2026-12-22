import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, Pick, Pixels, R, T, Waiting, fixed, ink, num, useSaved } from './CtlShared.jsx';
import { MapCells } from './CtlFigures.jsx';
import { IMAGE, TEXT, attend, traceBranch } from '../../../data/controllable-models.js';

/* Labs of the controllable generation lesson. The one-number branch and the attention read run in the
 * page (controllable-models.js); the others show results saved by the lesson's programmes. */

const pct = v => `${(100 * v).toFixed(1)}%`;

/* ------------------------------------------------------------ section 3: one number per layer */

const starts = { zero: { z: 0, u: 0.5, a: 0 }, both: { z: 0, u: 0, a: 0 }, open: { z: 1, u: 0.5, a: 0 } };

export function ZeroLab() {
  const [start, setStart] = useState('zero');
  const [k, setK] = useState(0);
  const s = traceBranch(starts[start], 20)[k];
  const W = 40, part = (x, y, name, value, grad) => <g key={name}>
    <T x={x + W / 2} y={y - 5} c={ink.param}>{name}</T><R x={x} y={y} w={W} h={20} c={ink.param} fill={ink.fill} /><T x={x + W / 2} y={y + 13.8} c={ink.text}>{fixed(value, 2)}</T>
    <T x={x + W / 2} y={y + 33} c={ink.backward}>{fixed(grad, 3)}</T></g>;
  return <FlowLab id="ctl-zero" label="Which weights of the branch receive a gradient, update by update?">
    <Canvas label={`After ${k} updates: z = ${num(s.z)}, u = ${num(s.u)}, a = ${num(s.a)}, output y = ${num(s.y)} for the target 1.5. Gradients: ${num(s.g.z)} for z, ${num(s.g.u)} for u, ${num(s.g.a)} for a.`} height={158} max={300}>
      {E => { const y1 = 16, y2 = 96, step = (E - 20 - 3 * W - 16) / 5, xa = 14 + step, xp = xa + W + step + 8, xw = xp + 8 + step, xz = xw + W + step, end = xz + W / 2;
        return <g>
          <T x={7} y={y1 + 13.6} c={ink.noise}>x</T><L c={ink.line} p={[[14, y1 + 10], [xa + 20, y1 + 10]]} />
          <R x={xa + 21} y={y1} w={W} h={20} c={ink.line} fill={ink.fill} /><T x={xa + 21 + W / 2} y={y1 + 13.8} c={ink.neutral}>0.50</T>
          <L c={ink.line} p={[[xa + 21 + W, y1 + 10], [end - 9, y1 + 10]]} />
          <C x={end} y={y1 + 10} r={8} c={ink.text} /><T x={end} y={y1 + 13.6} c={ink.text}>+</T>
          <T x={end - 14} y={y1 + 42} a="end" c={ink.computed}>{`y = ${fixed(s.y, 3)}`}</T>
          <T x={7} y={y2 + 13.6} c={ink.input}>c</T><L c={ink.input} p={[[14, y2 + 10], [xa - 1, y2 + 10]]} />
          {part(xa, y2, 'a', s.a, s.g.a)}
          <L c={ink.param} p={[[xa + W, y2 + 10], [xp - 9, y2 + 10]]} />
          <L c={ink.line} p={[[14 + step / 2, y1 + 10], [14 + step / 2, y1 + 52], [xp, y1 + 52], [xp, y2 + 1]]} />
          <C x={xp} y={y2 + 10} r={8} c={ink.text} /><T x={xp} y={y2 + 13.6} c={ink.text}>+</T>
          <L c={ink.param} p={[[xp + 8, y2 + 10], [xw - 1, y2 + 10]]} />
          {part(xw, y2, 'u', s.u, s.g.u)}
          <L c={ink.param} p={[[xw + W, y2 + 10], [xz - 1, y2 + 10]]} />
          {part(xz, y2, 'z', s.z, s.g.z)}
          <L c={ink.param} p={[[end, y2 - 15], [end, y1 + 19]]} />
          <T x={2} y={y2 + 56} a="start" c={ink.backward}>orange: gradient of the loss</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Updates done" value={k} min={0} max={20} step={1} onChange={setK} />
      <FlowChoice label="Start" options={[['zero', 'z = 0, u = 0.5'], ['both', 'z = 0, u = 0'], ['open', 'z = 1, u = 0.5']]} value={start} onChange={setStart} />
    </FlowControls>
    <FlowReadout>After <strong>{k}</strong> update{k === 1 ? '' : 's'} the output is <strong>{num(s.y)}</strong> (locked part alone: 0.5; target: 1.5). The branch adds <strong>{num(s.y - 0.5)}</strong>, and its loss is <strong>{num(s.loss, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: five ways to add the condition */

const variants = [['scratch', 'from scratch', ink.noise, 'circle'], ['fine-tune', 'fine-tuned, no lock', ink.backward, 'square'], ['random join', 'copy, random joins', ink.linear, 'triangle'], ['ControlNet', 'copy, zero joins', ink.param, 'diamond'], ['adapter', 'adapter', ink.computed, 'cross']];
const measures = { overlap: 'overlap with the map', read: 'read as the digit asked for', frechet: 'Fréchet distance' };

export function CompareLab() {
  const { data, error } = useSaved('compare.json');
  const [measure, setMeasure] = useState('overlap'), [half, setHalf] = useState('seen'), [k, setK] = useState(300);
  if (!data) return <Waiting error={error} what="saved comparison" />;
  const { steps, results, pictures } = data, log = measure === 'frechet', at = steps.indexOf(k);
  const values = (kind, step) => [1, 2, 3].map(seed => results[`${kind}|${seed}|${step}`]).filter(Boolean).map(r => r[half][measure]);
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length, show = v => v.toFixed(log ? 2 : 3);
  const range = v => { const [a, b] = [show(Math.min(...v)), show(Math.max(...v))]; return a === b ? a : `${a} to ${b}`; };
  const every = Object.values(results).filter(r => r.seen).flatMap(r => [r.seen.frechet, r.unseen.frechet]);
  const lo = log ? Math.floor(Math.log2(Math.min(...every))) : 0, hi = log ? Math.ceil(Math.log2(Math.max(...every))) : 1;
  const first = half === 'seen' ? 0 : 5, reference = results.base[half][measure];
  const digits = half === 'seen' ? '0 to 4' : '5 to 9';
  return <FlowLab id="ctl-compare" label="Which way of adding the condition learns it, and what does it do to the digits the pairs left out?">
    <Canvas label={`${measures[measure]} on held-out maps of digits ${digits}, against the number of training updates, for five variants. After ${k} updates: ${variants.map(([key, name]) => `${name} ${range(values(key, k))}`).join('; ')}. Base model with the prompt only: ${show(reference)}.`} height={186} max={340}>
      {E => { const left = 30, right = E - 10, top = 10, bottom = 150, px = i => left + 14 + i / (steps.length - 1) * (right - left - 28);
        const py = v => { const u = log ? Math.log2(v) : v; return bottom - (u - lo) / (hi - lo) * (bottom - top); };
        const ticks = log ? Array.from({ length: hi - lo + 1 }, (_, i) => 2 ** (lo + i)) : [0, 0.25, 0.5, 0.75, 1];
        return <g>
          {ticks.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          <L plain c="#4a4335" sw={10} p={[[px(at), top], [px(at), bottom]]} />
          <L plain c={ink.exact} sw={1.4} dash="5 4" p={[[left, py(reference)], [right, py(reference)]]} />
          {steps.map((v, i) => <T key={v} x={px(i)} y={bottom + 14} c={ink.muted}>{String(v)}</T>)}
          <T x={(left + right) / 2} y={bottom + 29} c={ink.muted}>training updates</T>
          {variants.map(([key, , c, shape], j) => { const dx = (j - 2) * 3.4, rows = steps.map(v => values(key, v));
            return <g key={key}><L plain c={c} sw={1.5} p={rows.map((v, i) => [px(i) + dx, py(mean(v))])} />
              {rows.map((v, i) => <g key={i}>{v.length > 1 && <L plain c={c} sw={1.2} p={[[px(i) + dx, py(Math.min(...v))], [px(i) + dx, py(Math.max(...v))]]} />}
                <Mark x={px(i) + dx} y={py(mean(v))} shape={shape} c={c} size={2.8} /></g>)}</g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Digits" options={[['seen', '0–4'], ['unseen', '5–9']]} value={half} onChange={setHalf} />
      <FlowChoice label="Updates" options={steps.map(v => [v, String(v)])} value={k} onChange={setK} />
      <Pick label="Measure" value={measure} options={Object.entries(measures)} onChange={setMeasure} />
    </FlowControls>
    <FlowReadout>After <strong>{k}</strong> updates, maps of digits {digits}: {measures[measure]}{k ? ', lowest to highest of three seeds' : ', one seed'}. Dashed line: the base model with the prompt only, <strong>{show(reference)}</strong>.</FlowReadout>
    <Canvas label={`Samples for five held-out maps of digits ${digits} after ${k} updates, one row per variant, under the maps: ${variants.map(([key, name]) => `${name} ${range(values(key, k))}`).join('; ')}.`} height={6 * 43 + 2} max={300}>
      {E => { const cell = 3.4, size = 8 * cell, gap = (E - 5 * size) / 6, x = j => gap + j * (size + gap);
        return <g>
          <T x={x(0)} y={10} a="start" c={ink.input}>stroke maps</T>
          {data.maps.slice(first, first + 5).map((v, j) => <MapCells key={j} x={x(j)} y={13} values={v} cell={cell} />)}
          {variants.map(([key, name, c, shape], i) => <g key={key}><Mark x={x(0) + 4} y={(i + 1) * 43 + 6.4} shape={shape} c={c} size={2.8} /><T x={x(0) + 12} y={(i + 1) * 43 + 10} a="start" c={c}>{`${name}: ${range(values(key, k)).replace(" to ", "–")}`}</T>
            {pictures[`${key}|${k}`].slice(first, first + 5).map((v, j) => <Pixels key={j} x={x(j)} y={(i + 1) * 43 + 13} values={v} cell={cell} c={c} />)}</g>)}
        </g>; }}
    </Canvas>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: two softmaxes or one */

export function AttendLab() {
  const [scale, setScale] = useState(0.5), [way, setWay] = useState('two');
  const shared = way === 'one', r = attend(scale, shared);
  const cols = [...r.text.map((v, i) => ({ name: `text ${i + 1}`, weight: v, value: TEXT.values[i], c: ink.linear })), ...r.image.map((v, i) => ({ name: `image ${i + 1}`, weight: v, value: IMAGE.values[i], c: ink.input }))];
  return <FlowLab id="ctl-attend" label="What does the image take away from the text?">
    <Canvas label={`Attention of one position over two text tokens and two image tokens, with ${shared ? 'one softmax over all four' : 'one softmax for the text and one for the image'}. Weights ${cols.map(v => num(v.weight, 3)).join(', ')}. The text contributes ${num(r.fromText)}, the image ${num(r.fromImage)}, together ${num(r.out)}.`} height={164} max={300}>
      {E => { const w = (E - 40) / 4, x = i => 40 + (i + 0.5) * w, base = 92, tall = 66;
        return <g>
          <T x={0} y={base - 30} a="start" c={ink.param}>weight</T><T x={0} y={base + 34} a="start" c={ink.computed}>value</T>
          {cols.map((v, i) => <g key={v.name}>
            <R x={x(i) - 13} y={base - v.weight * tall} w={26} h={v.weight * tall} r={0} c={ink.param} fill={ink.param} o={0.45} />
            <T x={x(i)} y={base - v.weight * tall - 5} c={ink.param}>{v.weight.toFixed(3)}</T>
            <T x={x(i)} y={base + 14} c={v.c}>{v.name}</T><T x={x(i)} y={base + 34} c={ink.computed}>{num(v.value)}</T></g>)}
          {(shared ? [[0, 3, 'one softmax: sums to 1']] : [[0, 1, 'sums to 1'], [2, 3, 'sums to 1']]).map(([a, b, name]) => <g key={a}>
            <L plain c={ink.muted} p={[[x(a) - w / 2 + 3, base + 40], [x(a) - w / 2 + 3, base + 45], [x(b) + w / 2 - 3, base + 45], [x(b) + w / 2 - 3, base + 40]]} />
            <T x={(x(a) + x(b)) / 2} y={base + 59} c={ink.muted}>{name}</T></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Image scale λ" value={scale} min={0} max={1.5} step={0.05} onChange={setScale} />
      <FlowChoice label="Attention" options={[['two', 'two softmaxes'], ['one', 'one softmax']]} value={way} onChange={setWay} />
    </FlowControls>
    <FlowReadout>The text contributes <strong>{num(r.fromText)}</strong> and the image <strong>{num(r.fromImage)}</strong>, so the position reads <strong>{num(r.out)}</strong>. Without an image it reads 1.</FlowReadout>
  </FlowLab>;
}

const names = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
function Rows({ E, rows, digits, notes }) {
  const n = 6, cell = 3.6, size = 8 * cell, gap = (E - n * size) / (n + 1), x = j => gap + j * (size + gap);
  return <g>{rows.map(([name, c, draw], i) => <g key={name}><T x={x(0)} y={i * 60 + 10} a="start" c={c}>{name}</T>
    {digits.map((_, j) => <g key={j}>{draw(j, x(j), i * 60 + 14, cell)}</g>)}
    {notes[i] && notes[i].map((v, j) => <T key={j} x={x(j) + size / 2} y={i * 60 + 14 + size + 12} c={ink.muted}>{v}</T>)}</g>)}</g>;
}

export function ImageLab() {
  const { data, error } = useSaved('image_prompt.json');
  const [scale, setScale] = useState('0.5');
  if (!data) return <Waiting error={error} what="saved image-prompt results" />;
  const r = data.runs[scale];
  return <FlowLab id="ctl-image" label="Prompt and reference image disagree: which one wins at each scale?">
    <Canvas label={`Six reference images of the digits ${data.digits.join(', ')}, and the samples at image scale ${scale} when the prompts ask for ${data.wrong.map(d => names[d]).join(', ')}.`} height={118} max={300}>
      {E => <Rows E={E} digits={data.digits} notes={[null, data.wrong.map(d => `“${d}”`)]} rows={[
        ['reference images', ink.input, (j, x, y, cell) => <Pixels x={x} y={y} values={data.references[j]} cell={cell} c={ink.input} />],
        ['samples, and the digit in the prompt', ink.computed, (j, x, y, cell) => <Pixels x={x} y={y} values={r.pictures[j]} cell={cell} c={ink.computed} />]]} />}
    </Canvas>
    <FlowControls><FlowChoice label="Image scale λ" options={['0', '0.25', '0.5', '0.75', '1', '1.5'].map(v => [v, v])} value={scale} onChange={setScale} /></FlowControls>
    <FlowReadout>At scale <strong>{scale}</strong>, over 540 pairs, the digit reader reads the reference’s digit in <strong>{pct(r.ref)}</strong> of the samples and the prompt’s digit in <strong>{pct(r.wrong)}</strong>. Fréchet distance <strong>{fixed(r.frechet, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: strength and guidance */

export function StrengthLab() {
  const { data, error } = useSaved('strength.json');
  const [w, setW] = useState(4), [s, setS] = useState(1), [prompt, setPrompt] = useState('match');
  if (!data) return <Waiting error={error} what="saved strength results" />;
  const run = v => data.runs[`${prompt}|${s}|${v}`], here = data.strengths[w], r = run(here), clash = prompt === 'clash';
  const lines = [['overlap', 'overlap with the map', ink.input, 'circle'], ['map_digit', 'read as the map’s digit', ink.param, 'diamond'], ...(clash ? [['wrong_digit', 'read as the prompt’s digit', ink.linear, 'square']] : [])];
  return <FlowLab id="ctl-strength" label="How do conditioning strength and guidance trade off?">
    <Canvas label={`${lines.map(([key, name]) => `${name} ${num(r[key], 3)}`).join(', ')} at strength ${here} and guidance scale ${s}. The curves show every strength from 0 to 2.`} height={166} max={340}>
      {E => { const left = 30, right = E - 10, top = 10, bottom = 128, px = v => left + 6 + v / 2 * (right - left - 12), py = v => bottom - v * (bottom - top);
        return <g>
          {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          <L plain c="#4a4335" sw={8} p={[[px(here), top], [px(here), bottom]]} />
          {[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={px(v)} y={bottom + 14} c={ink.muted}>{num(v, 1)}</T>)}<T x={(left + right) / 2} y={bottom + 29} c={ink.muted}>strength w</T>
          {lines.map(([key, , c, shape]) => <g key={key}><L plain c={c} sw={1.8} p={data.strengths.map(v => [px(v), py(run(v)[key])])} />{data.strengths.map(v => <Mark key={v} x={px(v)} y={py(run(v)[key])} shape={shape} c={c} size={3} />)}</g>)}
        </g>; }}
    </Canvas>
    <Key items={lines.map(([key, name, c, shape]) => ({ name, c, shape }))} />
    <FlowControls>
      <FlowSlider name="Strength w" value={w} min={0} max={data.strengths.length - 1} step={1} onChange={setW} format={v => String(data.strengths[v])} />
      <FlowChoice label="Guidance s" options={data.scales.map(v => [v, String(v)])} value={s} onChange={setS} />
      <FlowChoice label="Prompt" options={[['match', 'same digit'], ['clash', 'another digit']]} value={prompt} onChange={setPrompt} />
    </FlowControls>
    <Canvas label={`Six stroke maps and the samples at strength ${here}, guidance ${s}, for prompts naming ${(clash ? data.wrong : data.digits).map(d => names[d]).join(', ')}.`} height={118} max={300}>
      {E => <Rows E={E} digits={data.digits} notes={[null, (clash ? data.wrong : data.digits).map(d => `“${d}”`)]} rows={[
        ['stroke maps', ink.input, (j, x, y, cell) => <MapCells x={x} y={y} values={data.maps[j]} cell={cell} />],
        ['samples, and the digit in the prompt', ink.computed, (j, x, y, cell) => <Pixels x={x} y={y} values={r.pictures[j]} cell={cell} c={ink.computed} />]]} />}
    </Canvas>
    <FlowReadout>At <strong>w = {here}</strong>, <strong>s = {s}</strong>: overlap <strong>{fixed(r.overlap, 3)}</strong>, read as the map’s digit <strong>{fixed(r.map_digit, 3)}</strong>{clash && <>, as the prompt’s digit <strong>{fixed(r.wrong_digit, 3)}</strong></>}, Fréchet distance <strong>{fixed(r.frechet, 2)}</strong>, pixels past 1.1 (outside the data’s range) <strong>{pct(r.outside)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: two controls */

const pairs = [['1|0', 'upper 1, lower 0'], ['0|1', 'upper 0, lower 1'], ['1|1', 'upper 1, lower 1'], ['1.5|0.5', 'upper 1.5, lower 0.5'], ['0.5|1.5', 'upper 0.5, lower 1.5']];

export function CombineLab() {
  const { data, error } = useSaved('combine.json');
  const [source, setSource] = useState('empty'), [w, setW] = useState('1|1');
  if (!data) return <Waiting error={error} what="saved combination results" />;
  const mixed = source === 'mixed', r = data.runs[`${source}|${w}`], lower = mixed ? data.other : data.lower;
  const [wu, wl] = w.split('|');
  return <FlowLab id="ctl-combine" label="Do two separately trained controls add up?">
    <Canvas label={`Six pairs of half maps, the lower halves from ${mixed ? 'images of another digit' : 'the same image'}, and the samples with strengths ${wu} for the upper and ${wl} for the lower control, all with the empty prompt.`} height={106} max={300}>
      {E => <Rows E={E} digits={data.digits} notes={[]} rows={[
        ['upper and lower half maps', ink.input, (j, x, y, cell) => <g><MapCells x={x} y={y} values={data.upper[j]} cell={cell} /><g>{lower[j].map((v, i) => (v ? <R key={i} x={x + (i % 8) * cell} y={y + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} c="none" sw={0} fill={ink.input} /> : null))}</g><L plain c={ink.muted} sw={1} p={[[x, y + 4 * cell], [x + 8 * cell, y + 4 * cell]]} /></g>],
        ['samples', ink.computed, (j, x, y, cell) => <Pixels x={x} y={y} values={r.pictures[j]} cell={cell} c={ink.computed} />]]} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Lower half" options={[['empty', 'from the same image'], ['mixed', 'from another digit']]} value={source} onChange={setSource} />
      <Pick label="Strengths" value={w} options={pairs} onChange={setW} />
    </FlowControls>
    <FlowReadout>With the empty prompt: overlap <strong>{fixed(r.upper, 3)}</strong> in the upper half and <strong>{fixed(r.lower, 3)}</strong> in the lower half, over 540 pairs. The classifier is more than 90% sure of a digit in <strong>{pct(r.sure)}</strong> of the samples (72.2% of the held-out images themselves); Fréchet distance <strong>{fixed(r.frechet, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}
