import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Pick, Pixels, T, Waiting, ink, num, useSaved } from './EdShared.jsx';
import { Pairs, Trade } from './EdFigures.jsx';
import { fillExact, fillTrue } from '../../../data/gen-editing-models.js';

/* Labs of the image and video editing lesson. The two-pixel lab computes in the page
 * (gen-editing-models.js); the others show results saved by the lesson's programmes. */

const pct = v => `${(100 * v).toFixed(1)}%`;
const three = v => v.toFixed(3);

/* ------------------------------------------------------------ section 2: strength */

export function StrengthLab() {
  const { data, error } = useSaved('sdedit.json');
  const [strength, setStrength] = useState(0.5), [guide, setGuide] = useState('source image');
  if (!data) return <Waiting error={error} what="saved edits" />;
  const run = data.runs[`${guide}|${strength}`], levels = Array.from({ length: 11 }, (_, i) => i / 10);
  const line = name => levels.map(v => data.runs[`${name}|${v}`]);
  const from = guide === 'source image' ? data.source : data.rough;
  return <FlowLab id="ged-strength" label="Is there a strength that makes the edit and keeps the other digit?">
    <Pairs source={from.slice(0, 3)} result={run.pictures.slice(0, 3)} side={data.side} words={data.after.slice(0, 3)} heads={['guide', 'result']}
      label={`Three scenes edited at strength ${strength} from the ${guide}. New prompts: ${data.after.slice(0, 3).join('; ')}. Over 200 scenes ${pct(run.edited)} are edited as asked and the other half changes by ${three(run.kept)}.`} />
    <FlowControls>
      <FlowSlider name="Strength" value={strength} min={0} max={1} step={0.1} onChange={v => setStrength(Math.round(v * 10) / 10)} format={v => num(v, 1)} />
      <FlowChoice label="Guide" options={[['source image', 'source image'], ['rough paste', 'rough paste']]} value={guide} onChange={setGuide} />
    </FlowControls>
    <FlowReadout>At strength <strong>{num(strength, 1)}</strong> from the {guide}, with guidance scale 2, <strong>{pct(run.edited)}</strong> of 200 scenes show the new digit. The other half changes by <strong>{three(run.kept)}</strong>, and the new digits lie at a Fréchet distance of <strong>{run.frechet.toFixed(1)}</strong> from real ones.</FlowReadout>
    <Trade now={run} label={`Share edited as asked against the change of the kept half, strengths 0 to 1. From the source image: ${line('source image').map((r, i) => `${levels[i]}: ${r.edited} and ${r.kept}`).join('; ')}. From the rough paste: ${line('rough paste').map((r, i) => `${levels[i]}: ${r.edited} and ${r.kept}`).join('; ')}.`}
      series={[{ name: 'source image', c: ink.param, shape: 'circle', points: line('source image') }, { name: 'rough paste', c: ink.computed, shape: 'square', points: line('rough paste') }]} />
    <Key items={[{ name: 'from the source image, strength 0 to 1, s = 2', c: ink.param, shape: 'circle' }, { name: 'from the rough paste, s = 2', c: ink.computed, shape: 'square' }, { name: 'ringed: the setting above', c: ink.text, shape: 'circle', hollow: true }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: two pixels */

const density = (x, { mean, sd }) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

export function TwoPixelLab() {
  const [rho, setRho] = useState(0.9), [r, setR] = useState(1);
  const a0 = 1.5, right = fillTrue(rho, a0), got = fillExact(rho, a0, { r });
  const lo = -3, hi = 4, xs = Array.from({ length: 141 }, (_, i) => lo + (hi - lo) * i / 140);
  const peak = Math.max(density(right.mean, right), density(got.mean, got)) * 1.08;
  const miss = right.mean - got.mean;
  return <FlowLab id="ged-two" label="How far off is the filled pixel, and does walking the steps again repair it?">
    <Canvas label={`Density of the filled pixel b when the known pixel a is 1.5 and the correlation is ${num(rho, 2)}. White dashed: the right answer, mean ${three(right.mean)}, standard deviation ${three(right.sd)}. Amber: filling by replacement with each stretch walked ${r} times, mean ${three(got.mean)}, standard deviation ${three(got.sd)}. Cyan line: the known value 1.5.`} height={158} max={330}>
      {E => { const x0 = 8, x1 = E - 8, base = 118, tall = 100, px = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), py = d => base - d / peak * tall;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[x0, base], [x1, base]]} />
          {[-3, -2, -1, 0, 1, 2, 3, 4].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), base], [px(v), base + 3]]} /><T x={px(v)} y={base + 15} c={ink.muted}>{num(v)}</T></g>)}
          <T x={(x0 + x1) / 2} y={base + 30} c={ink.muted}>value of pixel b</T>
          <L plain c={ink.input} sw={1.4} dash="2 3" p={[[px(a0), base], [px(a0), base - tall - 6]]} />
          <L plain c={ink.param} sw={2.2} p={xs.map(v => [px(v), py(density(v, got))])} />
          <L plain c={ink.exact} sw={2} dash="5 4" p={xs.map(v => [px(v), py(density(v, right))])} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: `right answer: mean ${three(right.mean)}, sd ${three(right.sd)}`, line: true, c: ink.exact, dash: '5 4' }, { name: `filled: mean ${three(got.mean)}, sd ${three(got.sd)}`, line: true, c: ink.param }, { name: 'known pixel a = 1.5', line: true, c: ink.input, dash: '2 3' }]} />
    <FlowControls>
      <FlowSlider name="Correlation ρ of the two pixels" value={rho} min={0} max={0.95} step={0.05} onChange={v => setRho(Math.round(v * 100) / 100)} format={v => num(v, 2)} />
      <FlowChoice label="Times each stretch is walked, r" options={[1, 2, 4, 10].map(v => [v, String(v)])} value={r} onChange={setR} />
    </FlowControls>
    <FlowReadout>With ρ = <strong>{num(rho, 2)}</strong> the mean should be {three(right.mean)} and comes out as <strong>{three(got.mean)}</strong>{right.mean > 0 ? <>, <strong>{pct(Math.max(0, miss) / right.mean)}</strong> short</> : ''}, after <strong>{got.calls.toLocaleString('en-US')}</strong> model calls.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: inversion */

const rebuilds = [['1', 's = 1'], ['2', 's = 2'], ['4', 's = 4'], ['7.5', 's = 7.5'], ['4 null-text', 's = 4, empty prompt tuned'], ['4 old prompt', 's = 4, old prompt for empty']];

export function InvertLab() {
  const { data, error } = useSaved('invert.json');
  const [key, setKey] = useState('1');
  if (!data) return <Waiting error={error} what="rebuilt scenes" />;
  const run = data.runs[`rebuild|${key}`], s = key.split(' ')[0], how = key.endsWith('text') ? ' and tuned empty-prompt vectors' : key.endsWith('prompt') ? ' and the old prompt in the place of the empty one' : '';
  return <FlowLab id="ged-invert" label="What does guidance do to a scene rebuilt from its inverted noise?">
    <Pairs source={data.source.slice(0, 4)} result={run.pictures.slice(0, 4)} side={[]} words={data.before.slice(0, 4)} heads={['source', 'rebuilt']}
      label={`Four source scenes and the scenes rebuilt from their inverted noise with guidance scale ${s}${how}, 50 steps, same prompt. Mean RMS error over 200 scenes ${run.error}.`} />
    <FlowControls><FlowChoice label="Rebuild with" options={rebuilds} value={key} onChange={setKey} /></FlowControls>
    <FlowReadout>Inverted without guidance and rebuilt with s{'\u00a0'}={'\u00a0'}<strong>{s}</strong>{how}: the 200 scenes come back with an RMS error of <strong>{three(run.error)}</strong>, and in <strong>{pct(run.read)}</strong> both digits are read as before.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: a mask read from the attention maps */

const levels = [0.7, 0.5, 0.3, 0.1];

export function AttentionLab() {
  const { data, error } = useSaved('p2p.json');
  const [level, setLevel] = useState('off');
  if (!data) return <Waiting error={error} what="saved edits" />;
  const off = data.runs['real|0.4'], run = level === 'off' ? off : data.runs[`mask|${level}`], points = [...levels.map(v => data.runs[`mask|${v}`]), off];
  return <FlowLab id="ged-attention" label="Can the model's own attention say which part to protect?">
    <Pairs source={data.real.slice(0, 3)} result={run.pictures.slice(0, 3)} side={data.side} words={data.after.slice(0, 3)} dots={run.mask}
      label={`Three real scenes edited from their inverted noise, ${level === 'off' ? 'without a mask' : `with the source kept wherever attention to the changed word is at most ${level} of its maximum; dots on the source mark the part that may change`}. New prompts: ${data.after.slice(0, 3).join('; ')}. Edited as asked ${pct(run.edited)}, change of the other half ${three(run.kept)}.`} />
    <FlowControls><FlowChoice label="May change where attention is above" options={[['off', 'no mask'], ...levels.map(v => [v, `${v} × max`])]} value={level} onChange={setLevel} /></FlowControls>
    <FlowReadout>{level === 'off' ? 'Without a mask' : <>With a threshold of <strong>{level}</strong></>}, <strong>{pct(run.edited)}</strong> of 200 real scenes show the new digit, and the other half changes by <strong>{three(run.kept)}</strong>.</FlowReadout>
    <Trade reach={0.1} now={run} label={`Share edited as asked against the change of the kept half. ${points.map((r, i) => `${i < 4 ? `Threshold ${levels[i]}` : 'No mask'}: ${r.edited} and ${r.kept}`).join('; ')}.`}
      series={[{ name: 'maps', c: ink.param, shape: 'circle', points }]} />
    <Key items={[...(level === 'off' ? [] : [{ name: 'dots on the source: may change', c: ink.bad, shape: 'circle' }]), { name: 'thresholds 0.7 to 0.1, then no mask, s = 2', c: ink.param, shape: 'circle' }, { name: 'ringed: the setting above', c: ink.text, shape: 'circle', hollow: true }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: two guidance scales */

export function ScalesLab() {
  const { data, error } = useSaved('instruct.json');
  const [sT, setT] = useState(1), [sI, setI] = useState(1);
  if (!data) return <Waiting error={error} what="saved edits" />;
  const name = 'generated pairs', run = data.runs[`${name}|${sT}|${sI}`], tAll = [1, 2, 4, 7.5], iAll = [1, 1.5, 2, 3];
  const marks = ['circle', 'square', 'triangle', 'diamond'], hues = [ink.linear, ink.computed, ink.param, ink.backward];
  return <FlowLab id="ged-scales" label="What does each of the two guidance scales do?">
    <Pairs source={data.source.slice(0, 3)} result={run.pictures.slice(0, 3)} side={data.side} words={data.text.slice(0, 3).map(v => `“${v}”`)}
      label={`Three real held-out scenes edited by instruction with text scale ${sT} and image scale ${sI}: ${data.text.slice(0, 3).join('; ')}. Edited as asked ${pct(run.edited)}, change of the other half ${three(run.kept)}.`} />
    <FlowControls>
      <FlowChoice label="Text scale" options={tAll.map(v => [v, String(v)])} value={sT} onChange={setT} />
      <FlowChoice label="Image scale" options={iAll.map(v => [v, String(v)])} value={sI} onChange={setI} />
    </FlowControls>
    <FlowReadout>With text scale <strong>{sT}</strong> and image scale <strong>{sI}</strong>, <strong>{pct(run.edited)}</strong> of 200 real scenes show the digit asked for, the other half changes by <strong>{three(run.kept)}</strong>, and its digit is lost in <strong>{pct(run.moved)}</strong>.</FlowReadout>
    <Trade reach={0.1} now={run} label={`Share edited as asked against the change of the kept half for 16 pairs of scales. ${iAll.map(i => `Image scale ${i}: ${tAll.map(t => `text ${t}: ${data.runs[`${name}|${t}|${i}`].edited} and ${data.runs[`${name}|${t}|${i}`].kept}`).join(', ')}`).join('. ')}.`}
      series={iAll.map((i, n) => ({ name: String(i), c: hues[n], shape: marks[n], points: tAll.map(t => data.runs[`${name}|${t}|${i}`]) }))} />
    <Key items={iAll.map((i, n) => ({ name: `image scale ${i}, text scale 1 to 7.5`, c: hues[n], shape: marks[n] }))} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: video */

export function VideoLab() {
  const { data, error } = useSaved('video.json');
  const names = data ? Object.keys(data.runs) : [], [method, setMethod] = useState('new noise in every frame'), [clip, setClip] = useState(0);
  if (!data) return <Waiting error={error} what="saved clips" />;
  const run = data.runs[method];
  return <FlowLab id="ged-video" label="Does the edited digit stay the same digit image from frame to frame?">
    <Canvas label={`Five frames of a clip, source and edited, for the instruction ${data.text[clip]}, method: ${method}. Flicker over 200 clips ${three(run.flicker)}.`} height={5 * 58 + 14} max={290}>
      {E => { const cell = Math.min(6, (E - 14) / 40), w = 20 * cell;
        return <g>
          <T x={w / 2} y={10} c={ink.input}>source clip</T><T x={E - w / 2} y={10} c={ink.param}>edited</T>
          {data.clip.map((frame, i) => <g key={i}>
            <Pixels x={0} y={16 + i * 58} values={frame[clip]} cell={cell} c={ink.input} />
            <Pixels x={E - w} y={16 + i * 58} values={run.frames[i][clip]} cell={cell} c={ink.param} />
          </g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Method" value={method} options={names.map(v => [v, v])} onChange={setMethod} />
      <FlowChoice label="Clip" options={data.text.map((v, i) => [i, `“${v}”`])} value={clip} onChange={setClip} />
    </FlowControls>
    <FlowReadout>Over 200 clips: <strong>{pct(run.edited)}</strong> of the frames show the digit asked for, the still digit changes by <strong>{three(run.kept)}</strong>, and the edited digit flickers by <strong>{three(run.flicker)}</strong> from one frame to the next after its motion is undone (source clip: 0).</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: all methods on one picture */

export function TradeoffLab() {
  const sd = useSaved('sdedit.json'), inp = useSaved('inpaint.json'), inv = useSaved('invert.json'), p2p = useSaved('p2p.json'), ins = useSaved('instruct.json');
  const all = [sd, inp, inv, p2p, ins], [show, setShow] = useState('all'), [view, setView] = useState('whole');
  if (all.some(v => !v.data)) return <Waiting error={(all.find(v => v.error) || {}).error} what="saved results" />;
  const sdedit = tail => Array.from({ length: 11 }, (_, i) => sd.data.runs[`source image|${i / 10}${tail}`]);
  const rows = [
    { key: 'sdedit', short: 'SDEdit, s\u00a0=\u00a02', name: 'SDEdit, s = 2, strength 0 to 1', c: ink.param, shape: 'circle', points: sdedit('') },
    { key: 'sdedit1', short: 'SDEdit, s\u00a0=\u00a01', name: 'SDEdit, s = 1, strength 0 to 1', c: ink.param, shape: 'circle', hollow: true, dash: '4 3', points: sdedit('|s = 1') },
    { key: 'inversion', short: 'inversion', name: 'inversion and a new prompt, s = 1, 2, 4', c: ink.computed, shape: 'square', points: ['s = 1', 's = 2', 's = 4'].map(v => inv.data.runs[`edit|${v}`]) },
    { key: 'old', short: 'old prompt for empty', name: 'inversion, old prompt in the place of the empty one, s = 2, 4', c: ink.noise, shape: 'square', hollow: true, points: ['2', '4'].map(v => inv.data.runs[`edit|s = ${v}, old prompt as null`]) },
    { key: 'maps', short: 'attention mask', name: 'inversion, attention as mask, s = 2, thresholds 0.7 to 0.1', c: ink.linear, shape: 'triangle', points: levels.map(v => p2p.data.runs[`mask|${v}`]) },
    { key: 'instruct', short: 'instruction model', name: 'instruction model, image scale 1.5, text scale 1 to 7.5', c: ink.backward, shape: 'diamond', points: [1, 2, 4, 7.5].map(v => ins.data.runs[`generated pairs|${v}|1.5`]) },
    { key: 'mask', short: 'with a mask', name: 'mask given, s = 2: replacement, mask-trained model', c: ink.exact, shape: 'cross', points: ['edit|replace, 100 steps', 'edit|mask input, 100 steps'].map(v => inp.data.runs[v]) },
  ];
  const reach = view === 'whole' ? 0.4 : 0.1, low = view === 'whole' ? 0 : 0.8, inView = p => p.kept <= reach && p.edited >= low, seen = r => r.points.some(inView);
  const chosen = show === 'all' ? rows : rows.filter(r => r.key === show), shown = chosen.filter(seen), hidden = chosen.filter(r => !seen(r));
  return <FlowLab id="ged-tradeoff" label="Which method makes the edit at the least cost to the rest?">
    <Trade label={`Edit made against change of the kept half, 200 real scenes. ${chosen.map(r => `${r.name}: ${r.points.map(p => `${p.edited} and ${p.kept}`).join('; ')}`).join('. ')}.${hidden.length ? ` Outside this view: ${hidden.map(r => r.short).join('; ')}.` : ''}`} reach={reach} low={low} series={shown.map(r => (r.key === 'mask' ? { ...r, dash: '2 3' } : r))} />
    <FlowControls><Pick label="Show" value={show} options={[['all', 'all methods'], ...rows.map(r => [r.key, r.short])]} onChange={setShow} />
      <FlowChoice label="View" options={[['whole', 'whole range'], ['corner', 'best corner']]} value={view} onChange={setView} /></FlowControls>
    <FlowReadout>{shown.length > 0 && <>Most edits{view === 'corner' ? ' in this view' : ''}, and what they cost: {shown.map((r, i) => { const most = r.points.filter(inView).reduce((a, b) => (b.edited > a.edited ? b : a)); return <span key={r.key}>{i ? '; ' : ''}{r.short}: <strong>{pct(most.edited)}</strong> for a change of <strong>{three(most.kept)}</strong></span>; })}. </>}{hidden.length > 0 && <>Outside this view, with a change above 0.1 or fewer than 80% of the edits at every setting: {hidden.map(r => r.short).join('; ')}.</>}</FlowReadout>
    {shown.length > 0 && <Key items={shown} />}
  </FlowLab>;
}
