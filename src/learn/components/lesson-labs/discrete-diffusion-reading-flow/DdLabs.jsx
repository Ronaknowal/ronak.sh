import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, R, T, Waiting, ink, num, useSaved } from './DdShared.jsx';
import { K, LENGTH, MASK, SLOTS, STEPS, WORDS, corrupt, idealByCount, rulesBroken, unmaskRun, words } from '../../../data/discrete-diffusion-models.js';

/* Labs of the discrete-diffusion lesson. The toy-language labs compute everything in the browser
 * with the best possible denoiser; TextLab replays samples saved by text_samples.py. */

const START = ['two', 'small', 'cats', 'see', 'one', 'red', 'bird'].map(w => WORDS.indexOf(w));

/** One word cell: `state` is data, mask, noise, now (committed in this call) or done. */
function Word({ x, y, w, h = 16, id, state, framed }) {
  const style = { data: [ink.input, 0.16], mask: [ink.line, 0], noise: [ink.noise, 0.22], now: [ink.param, 0.3], done: [ink.computed, 0.2] }[state];
  return <g>
    <R x={x} y={y} w={w} h={h} r={1.5} c={framed ? ink.probe : style[0]} fill={style[0]} o={style[1]} dash={state === 'mask' && !framed ? '3 2' : undefined} sw={framed ? 1.8 : 1.1} />
    <T x={x + w / 2} y={y + h / 2 + 3.6} c={state === 'mask' ? ink.muted : ink.text}>{id === MASK ? 'M' : WORDS[id]}</T>
  </g>;
}

/* ------------------------------------------------------------ section 1: corruption */

export function CorruptLab() {
  const [kind, setKind] = useState('mask');
  const [t, setT] = useState(3);
  const states = useMemo(() => corrupt(START, kind, 22), [kind]);
  const now = states[t], keep = 1 - t / STEPS;
  const stateOf = (id, i) => (id === MASK ? 'mask' : id === START[i] ? 'data' : 'noise');
  const gone = now.filter((id, i) => id !== START[i]).length;
  const same = kind === 'mask' ? keep : keep + (1 - keep) / K;
  return <FlowLab id="dd-corrupt" label="What does each kind of corruption leave of the sentence?">
    <Canvas max={360} height={18 + (STEPS + 1) * 18 + 4}
      label={`The sentence ${words(START)} through ${STEPS} steps of ${kind === 'mask' ? 'mask' : 'uniform'} corruption, one row per step. ${states.map((s, i) => `Step ${i}: ${s.map(id => (id === MASK ? 'MASK' : WORDS[id])).join(' ')}`).join('. ')}. The row of step ${t} is framed.`}>
      {E => { const x0 = 9, w = (E - x0 - 1) / LENGTH;
        return <g>
          <T x={2} y={11} a="start" c={ink.muted}>t</T><T x={x0 + 7} y={11} a="start" c={ink.input}>words</T>
          {states.map((row, i) => <g key={i}>
            <T x={4} y={18 + i * 18 + 11.6} c={i === t ? ink.text : ink.muted} b={i === t}>{String(i)}</T>
            {row.map((id, j) => <Word key={j} x={x0 + j * w} y={18 + i * 18} w={w - 0.8} id={id} state={stateOf(id, j)} framed={i === t} />)}
          </g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Corruption" options={[['mask', 'to MASK'], ['uniform', 'to a random word']]} value={kind} onChange={setKind} />
      <FlowSlider name="Step t" value={t} min={0} max={STEPS} step={1} onChange={setT} />
    </FlowControls>
    <FlowReadout>After step <strong>{t}</strong> of {STEPS}, a word has never been redrawn with probability <strong>{num(keep, 3)}</strong> and reads as it did at the start with probability <strong>{num(same, 3)}</strong>. In this run {gone} of the 7 words differ from the start{gone === 0 ? '.' : kind === 'mask' ? ', and each of them says so: it reads MASK (M).' : ', and the words alone do not say which.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: the bound, one bar per number of hidden words */

const denoisers = [['ideal', 'best possible'], ['masked, weight 1/rate', 'trained, weight 1/rate'], ['always 15% hidden', 'trained at 15% only']];
const HIDE_ORDER = [2, 5, 0, 3, 6, 1, 4];             // the example sentence loses its slots in this order

export function BoundLab() {
  const { data, error } = useSaved('toy-results.json');
  const [who, setWho] = useState('ideal');
  const [k, setK] = useState(3);
  const ideal = useMemo(() => idealByCount(), []);
  if (!data) return <Waiting error={error} what="saved toy results" />;
  const bars = who === 'ideal' ? ideal : data.runs.find(r => r.kind === who && r.seed === 0).by_count;
  const total = bars.reduce((a, b) => a + b, 0), hidden = HIDE_ORDER.slice(0, k);
  const shown = START.map((id, i) => (hidden.includes(i) ? MASK : id));
  const top = Math.max(2, ...bars) * 1.05;
  return <FlowLab id="dd-bound" label="Which mask rates does the bound charge for, and how much?">
    <Canvas max={350} height={204}
      label={`Seven bars, one for each number of hidden words from 1 to 7: the mean bits per hidden word for the denoiser called ${denoisers.find(d => d[0] === who)[1]}: ${bars.map(v => num(v, 3)).join(', ')}. The bars add up to the bound, ${num(total, 3)} bits per sentence. Above them, an example with ${k} hidden words: ${words(shown)}.`}>
      {E => { const w = (E - 2) / LENGTH, base = 172, height = 116;
        return <g>
          {shown.map((id, i) => <Word key={i} x={1 + i * w} y={2} w={w - 0.8} id={id} state={id === MASK ? 'mask' : 'data'} />)}
          <T x={2} y={34} a="start" c={ink.computed}>bits per hidden word</T>
          <L plain c={ink.axis} sw={1} p={[[2, base], [E - 2, base]]} />
          {bars.map((v, i) => { const h = v / top * height, x = 2 + i * w, on = i === k - 1;
            return <g key={i}><R x={x + 3} y={base - h} w={w - 7} h={h} r={0} c={on ? ink.probe : ink.computed} fill={ink.computed} o={on ? 0.75 : 0.35} sw={on ? 2 : 1} />
              <T x={x + w / 2} y={base - h - 5} c={on ? ink.text : ink.neutral}>{v.toFixed(2)}</T>
              <T x={x + w / 2} y={base + 13} c={on ? ink.text : ink.muted}>{`${i + 1}`}</T></g>; })}
          <T x={E / 2} y={base + 27} c={ink.muted}>number of hidden words</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Denoiser" options={denoisers} value={who} onChange={setWho} />
      <FlowSlider name="Hidden words k" value={k} min={1} max={LENGTH} step={1} onChange={setK} />
    </FlowControls>
    <FlowReadout>With <strong>{k}</strong> hidden, this denoiser pays <strong>{num(bars[k - 1], 3)}</strong> bits per hidden word on average. The seven bars add up to the bound: <strong>{num(total, 3)}</strong> bits per sentence, {total - data.entropy < 5e-4 ? 'exactly the entropy of the language' : <><strong>{num(total - data.entropy, 3)}</strong> above the entropy, {num(data.entropy, 3)}</>}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: unmasking the toy language */

const callChoices = [7, 4, 3, 2, 1];
const lead = row => row.reduce((best, p, i) => (p > row[best] ? i : best), 0);

export function UnmaskLab() {
  const { data, error } = useSaved('toy-samplers.json');
  const [calls, setCalls] = useState(3);
  const [order, setOrder] = useState('random');
  const [seed, setSeed] = useState(1);
  const [at, setAt] = useState(1);
  const run = useMemo(() => unmaskRun(calls, order, seed), [calls, order, seed]);
  if (!data) return <Waiting error={error} what="saved sampler results" />;
  const c = Math.min(at, run.length), { before, table, chosen, stuck } = run[c - 1], final = run[run.length - 1].after;
  const broken = rulesBroken(final), kept = data.find(r => r.denoiser === 'ideal' && r.order === order && r.calls === calls).kept;
  const wide = 18 + run.length * 18;
  return <FlowLab id="dd-unmask" label="Which words are fixed together, and what can a later call still change?">
    <Canvas max={360} height={wide + 30 + LENGTH * 17}
      label={`A sentence written from seven masks in ${calls} call${calls > 1 ? 's' : ''}, one row per call. ${run.map((r, i) => `After call ${i + 1}: ${words(r.after)}`).join('. ')}. Below, what the denoiser gives each slot before call ${c}: ${before.map((id, i) => (id === MASK ? `${SLOTS[i]}, most likely ${WORDS[lead(table[i])]} with probability ${num(table[i][lead(table[i])], 2)}` : `${SLOTS[i]}, already ${WORDS[id]}`)).join('; ')}.`}>
      {E => { const x0 = 9, w = (E - x0 - 1) / LENGTH, y1 = wide + 24, bar0 = 60, bar1 = E - 66;
        return <g>
          <T x={2} y={11} a="start" c={ink.muted}>after call</T><T x={E - 2} y={11} a="end" c={ink.param}>written now</T>
          {run.map((r, i) => <g key={i}>
            <T x={4} y={18 + i * 18 + 11.6} c={i === c - 1 ? ink.text : ink.muted} b={i === c - 1}>{String(i + 1)}</T>
            {r.after.map((id, j) => <Word key={j} x={x0 + j * w} y={18 + i * 18} w={w - 0.8} id={id} state={id === MASK ? 'mask' : r.chosen.includes(j) ? 'now' : 'done'} framed={i === c - 1 && r.chosen.includes(j)} />)}
          </g>)}
          <T x={2} y={y1 - 5} a="start" c={ink.computed}>{`chances before call ${c}`}</T>
          {before.map((id, i) => { const y = y1 + i * 17; let x = bar0; const best = lead(table[i]);
            return <g key={i}>
              <T x={2} y={y + 11} a="start" c={chosen.includes(i) ? ink.param : ink.muted}>{SLOTS[i]}</T>
              {id === MASK ? table[i].map((p, j) => { if (p <= 0) return null; const width = p * (bar1 - bar0), from = x; x += width;
                return <R key={j} x={from} y={y + 2} w={width} h={11} r={0} c={ink.ground} fill={j === best ? ink.computed : ink.line} o={j === best ? 0.8 : 0.45} sw={1} />; })
                : <L plain c={ink.axis} sw={1} dash="2 3" p={[[bar0, y + 7.5], [bar1, y + 7.5]]} />}
              <T x={bar1 + 4} y={y + 11} a="start" c={id === MASK ? ink.text : ink.muted}>{id === MASK ? `${WORDS[best]} ${short(table[i][best])}` : WORDS[id]}</T>
            </g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Calls" options={callChoices.map(n => [n, String(n)])} value={calls} onChange={v => { setCalls(v); setAt(1); }} />
      <FlowChoice label="Commit" options={[['random', 'random slots'], ['confident', 'most confident']]} value={order} onChange={setOrder} />
      {run.length > 1 && <FlowSlider name="Look before call" value={c} min={1} max={run.length} step={1} onChange={setAt} />}
      <button type="button" onClick={() => setSeed((seed + 1) % 40)}>Another run</button>
    </FlowControls>
    <FlowReadout>Call {c} writes <strong>{chosen.length}</strong> word{chosen.length > 1 ? 's' : ''} at once{chosen.length > 1 ? ', each drawn without seeing the others' : ''}. {stuck ? 'The words before it already break a rule, so no sentence of the language fits them and the chances shown are the overall ones. ' : ''}The run ends as “{words(final)}”: <strong>{broken.length ? `breaks the rules (${broken.join('; ')})` : 'keeps every rule'}</strong>. Over the program’s 20,000 runs with these settings, <strong>{(100 * kept).toFixed(1)}%</strong> keep them.</FlowReadout>
  </FlowLab>;
}
const short = p => (p > 0.995 ? '1' : p.toFixed(2).slice(1));

/* ------------------------------------------------------------ section 8: characters */

export function TextLab() {
  const { data, error } = useSaved('text-samples.json');
  const [calls, setCalls] = useState(16);
  const [order, setOrder] = useState('random');
  const [pick, setPick] = useState(0);
  const [share, setShare] = useState(0.5);
  if (!data) return <Waiting error={error} what="saved text samples" />;
  const run = data.runs.find(r => r.order === order && r.calls === calls), text = run.samples[pick], when = run.call[pick];
  const c = Math.round(share * calls);
  const visible = when.filter(n => n <= c).length;
  return <FlowLab id="dd-text" label="In what order does the character model write a line, and what do fewer calls cost?">
    <Canvas max={330} height={4 * 21 + 4}
      label={`A window of 64 characters in four rows of 16, after ${c} of ${calls} calls. Written so far: ${[...text].map((ch, i) => (when[i] <= c ? ch : '·')).join('')}. The finished line: ${text}.`}>
      {E => { const w = (E - 2) / 16;
        return <g>{[...text].map((ch, i) => { const on = when[i] <= c, now = when[i] === c && c > 0;
          return <g key={i}><R x={1 + (i % 16) * w} y={2 + Math.floor(i / 16) * 21} w={w - 1.4} h={19} r={1} c={now ? ink.param : on ? ink.computed : ink.line} fill={now ? ink.param : ink.computed} o={on ? (now ? 0.35 : 0.15) : 0} dash={on ? undefined : '3 2'} sw={1} />
            {on && ch !== ' ' && <T x={1 + (i % 16) * w + (w - 1.4) / 2} y={2 + Math.floor(i / 16) * 21 + 13} c={ink.text}>{ch}</T>}
            {on && ch === ' ' && <T x={1 + (i % 16) * w + (w - 1.4) / 2} y={2 + Math.floor(i / 16) * 21 + 13} c={ink.muted}>␣</T>}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Calls made" value={c} min={0} max={calls} step={calls > 16 ? 4 : 1} onChange={v => setShare(v / calls)} format={v => `${v} of ${calls}`} />
      <FlowChoice label="Calls" options={[64, 16, 4, 1].map(n => [n, String(n)])} value={calls} onChange={setCalls} />
      <FlowChoice label="Commit" options={[['random', 'random'], ['confident', 'most confident']]} value={order} onChange={setOrder} />
      <FlowChoice label="Sample" options={[0, 1, 2].map(n => [n, String(n + 1)])} value={pick} onChange={setPick} />
    </FlowControls>
    <FlowReadout>After <strong>{c}</strong> of {calls} calls, {visible} of the 64 characters are written (␣ is a space). The finished line: “{text}”. Over all 400 samples with these settings, <strong>{(100 * run.known).toFixed(0)}%</strong> of the letters stand in words that occur in the training text.</FlowReadout>
  </FlowLab>;
}

