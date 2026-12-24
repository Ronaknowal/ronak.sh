import { useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Border, Canvas, Img, Key, L, PART_FILL, Pick, R, T, Table, ink } from './PsShared.jsx';
import { CUP, PART_NAMES, borders, meanings, unpack } from '../../../data/promptable-model.js';
import saved from '../../../data/promptable-saved.json';

/* Labs of the promptable segmentation lesson. The first computes in the page; the other two show saved
 * answers of the lesson's own programs. */

const files = '/learn-code/promptable-segmentation/';
const two = v => v.toFixed(2), percent = v => `${Math.round(100 * v)}%`;
const SHORT = ['foam', 'coffee', 'whole cup'];

/* ------------------------------------------------------------ section 2: what was meant? */

export function MeantLab() {
  const [at, setAt] = useState([4, 4]), [whole, setWhole] = useState(1 / 3), box = useRef(null);
  const letter = CUP[at[0]][at[1]], m = meanings(letter, whole);
  const move = event => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const r = Math.max(0, Math.min(9, at[0] + step[0])), c = Math.max(0, Math.min(9, at[1] + step[1]));
    setAt([r, c]); box.current.children[r * 10 + c].focus();
  };
  const fixed = m && m.levels.length === 1;
  return <FlowLab id="ps-meant" label="How well can one answer do when nobody says which mask is meant?">
    <div className="ps-cup" ref={box} role="group" aria-label="The small cup, ten rows of ten pixels. Arrow keys move the click." onKeyDown={move}>
      {CUP.flatMap((row, r) => row.map((part, c) => { const here = at[0] === r && at[1] === c, cut = Boolean(m?.cut[r][c]);
        return <button key={`${r}:${c}`} type="button" tabIndex={here ? 0 : -1} className={[cut && 'is-cut', here && 'is-click'].filter(Boolean).join(' ') || undefined} style={{ background: PART_FILL[part], color: '#0a0a0a' }}
          aria-pressed={here} aria-label={`row ${r}, column ${c}: ${PART_NAMES[part]}${cut ? ', in more than half of the wishes' : ''}`} onClick={() => setAt([r, c])}>{here ? '●' : ''}</button>; }))}
    </div>
    {m && <Table small caption="Valid answers, each drawn perfectly" headings={['Answer', 'Wishes', 'Average IoU']} rows={m.levels.map((k, i) => [SHORT[k], percent(m.shares[i]), two(m.answers[i])])} />}
    <FlowControls>
      <FlowSlider name="People who mean the whole cup" value={Math.round(whole * 300)} min={0} max={300} step={5} onChange={v => setWhole(v / 300)} format={v => percent(v / 300)} />
    </FlowControls>
    {m ? <FlowReadout>{fixed ? <>Only the whole cup is on the list for the china, so nothing is open: <strong>1.00</strong>.</>
      : <>Best answer: <strong>{m.winners.map(k => SHORT[k]).join(' or ')}</strong>, average <strong>{two(m.best)}</strong>. In more than half of the wishes: the {SHORT[m.cutIs]} mask.</>}</FlowReadout>
      : <FlowReadout>You clicked the table. It is not on our list, so <strong>no mask is valid</strong>.</FlowReadout>}
    <Key items={[{ name: 'foam', shape: 'square', c: PART_FILL.f }, { name: 'coffee', shape: 'square', c: PART_FILL.o }, { name: 'china', shape: 'square', c: PART_FILL.c }, { name: 'white frame: more than half of the wishes include it', shape: 'square', hollow: true, c: '#ffffff' }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: saved answers of our small network */

const GRID = 16, STEP = 64 / GRID;

export function ClickLab() {
  const [n, setN] = useState(0), [at, setAt] = useState(saved.clicks[0].start), [shown, setShown] = useState('pick');
  const picture = saved.clicks[n], answer = picture.answers[at[0] * GRID + at[1]], k = shown === 'pick' ? answer.pick : Number(shown);
  const loops = useMemo(() => borders(unpack(picture.masks[answer.masks[k]], 64, 64)), [picture, answer, k]);
  const go = (r, c) => setAt([Math.max(0, Math.min(GRID - 1, r)), Math.max(0, Math.min(GRID - 1, c))]);
  const key = event => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (step) { event.preventDefault(); go(at[0] + step[0], at[1] + step[1]); }
  };
  const press = event => { const b = event.currentTarget.querySelector('svg').getBoundingClientRect(); go(Math.floor((event.clientY - b.top) / b.height * GRID), Math.floor((event.clientX - b.left) / b.width * GRID)); };
  const x = (at[1] + 0.5) * STEP, y = (at[0] + 0.5) * STEP, best = answer.iou.map(row => Math.max(...row));
  const path = loops.map(loop => `${loop.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join('')}Z`).join('');
  return <FlowLab id="ps-click" label="Which masks does our small network offer, and which one would it hand over?">
    <div className="ps-target" role="application" tabIndex={0} aria-label={`${picture.name}. Click at column ${at[1] + 1}, row ${at[0] + 1} of 16. Arrow keys move the click.`} onKeyDown={key} onClick={press}>
      <svg viewBox="0 0 64 64" aria-hidden="true"><image href={files + picture.file} width="64" height="64" style={{ imageRendering: 'pixelated' }} />
        <path d={path} fill="none" stroke="#0a0a0a" strokeWidth="1.5" /><path d={path} fill="none" stroke="#ffffff" strokeWidth=".75" /><circle cx={x} cy={y} r="1.3" fill="#ffffff" stroke="#0a0a0a" strokeWidth=".6" /></svg>
    </div>
    <FlowControls>
      <Pick label="Table" options={saved.clicks.map((p, i) => [i, p.short])} value={n} onChange={v => { const i = Number(v); setN(i); setAt(saved.clicks[i].start); }} />
      <Pick label="Mask shown" options={[['pick', 'the network’s pick'], ['0', 'output 1'], ['1', 'output 2'], ['2', 'output 3']]} value={shown} onChange={setShown} />
    </FlowControls>
    <FlowReadout>{answer.place === 'table' ? <>You clicked the table, which is on nobody’s list. Output {k + 1} still has the own score <strong>{two(answer.own[k])}</strong>.</>
      : <>You clicked the {answer.place}. Output {k + 1} fits the {answer.names[answer.iou[k].indexOf(best[k])]} best, IoU <strong>{two(best[k])}</strong>. Own score <strong>{two(answer.own[k])}</strong>{k === answer.pick ? ', the highest' : `; output ${answer.pick + 1} has the highest`}.</>}</FlowReadout>
    <Table small caption={answer.names.length ? 'Own score, and IoU with each valid mask' : 'Own scores; no mask is valid here'} headings={['Output', 'Own score', ...answer.names]}
      rows={[0, 1, 2].map(i => [i + 1, two(answer.own[i]), ...(answer.names.length ? answer.iou[i].map(two) : [])])} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: saved clips */

const RULES = [['copy', 'copy the first mask'], ['cut', 'cut-out'], ['first', 'first frame'], ['last', 'last answer'], ['both', 'first + last 6']];

export function MemoryLab() {
  const [kind, setKind] = useState('twin'), [rule, setRule] = useState('first'), [t, setT] = useState(8);
  const clip = saved.clips[kind], iou = clip.iou[rule], outline = mask => borders(unpack(mask, 96, 64));
  const [truth, answer] = useMemo(() => [outline(clip.truth[t]), outline(clip.answers[rule][t])], [clip, rule, t]);
  const seen = iou.filter(v => v !== null && v !== undefined).slice(1), hidden = clip.truth[t] === '', empty = clip.answers[rule][t] === '';
  const fit = truth.length && answer.length;
  return <FlowLab id="ps-remember" label="Which stored frames keep the outline on the cup?">
    <Canvas label={`Clip ${kind}, frame ${t}, with the rule ${RULES.find(r => r[0] === rule)[1]}. ${hidden ? 'The cup is hidden.' : `IoU with the true cup ${two(iou[t])}.`} Below, the IoU of every frame.`} height={E => E * 2 / 3 + 96} max={330}>
      {E => { const k = E / 96, top = E * 2 / 3 + 14, h = 60, x0 = 26, w = (E - x0) / 16, y = v => top + h * (1 - v);
        return <g><Img x={0} y={0} w={E} h={E * 2 / 3} href={`${files}clip-${kind}.png`} size={[96 * 16, 64]} view={[96 * t, 0, 96, 64]} sharp />
          <Border loops={truth} x={0} y={0} k={k} c={ink.source} dash="4 3" sw={1.8} /><Border loops={answer} x={0} y={0} k={k} c="#ffffff" sw={2} />
          <T x={x0 - 5} y={y(1) + 7} a="end" c={ink.muted}>1</T><T x={x0 - 5} y={y(0)} a="end" c={ink.muted}>0</T><L plain p={[[x0, y(1)], [E, y(1)]]} c={ink.axis} sw={0.8} /><L plain p={[[x0, y(0)], [E, y(0)]]} c={ink.axis} sw={1.2} />
          {iou.map((v, i) => (v === null ? <R key={i} x={x0 + i * w + 1} y={y(1)} w={w - 2} h={h} r={0} c={ink.axis} sw={1} dash="2 2" /> : <R key={i} x={x0 + i * w + 1} y={y(v)} w={w - 2} h={h * v} r={0} c="none" sw={0} fill={i === t ? '#ffffff' : '#8a8478'} />))}
          <L plain p={[[x0 + (t + 0.5) * w - 4, top + h + 4], [x0 + (t + 0.5) * w + 4, top + h + 4]]} c="#ffffff" sw={3} />
          <T x={x0} y={top + h + 18} a="start" c={ink.muted}>IoU of each frame, 0 to 15</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'answer', line: true, c: '#ffffff' }, { name: 'true cup', line: true, c: ink.source, dash: '4 3' }, ...(kind === 'hide' ? [{ name: 'cup hidden', shape: 'square', hollow: true, c: ink.axis }] : [])]} />
    <FlowControls>
      <FlowChoice label="Clip" options={['slide', 'turn', 'hide', 'twin'].map(k => [k, k])} value={kind} onChange={setKind} />
      <Pick label="What is kept" options={RULES} value={rule} onChange={setRule} />
      <FlowSlider name="Frame" value={t} min={0} max={15} step={1} onChange={setT} />
    </FlowControls>
    <FlowReadout>Frame {t}: {t === 0 ? 'the outline was given.' : hidden ? (empty ? <>the cup is hidden, and the answer is <strong>empty</strong>, as it should be.</> : <>the cup is hidden, but something is <strong>still outlined</strong>.</>) : empty ? <>the cup is there, and the answer is <strong>empty</strong>.</> : fit ? <>IoU with the true cup <strong>{two(iou[t])}</strong>.</> : null} Average over the visible frames of this clip after the first: <strong>{two(seen.reduce((a, b) => a + b, 0) / seen.length)}</strong>.</FlowReadout>
  </FlowLab>;
}
