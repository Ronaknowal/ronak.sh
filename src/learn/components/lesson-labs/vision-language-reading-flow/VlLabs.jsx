import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, R, T, fixed, ink, num } from './VlShared.jsx';
import { Scene } from './VlFigures.jsx';
import { leaveOneOut, pushes, shortFormula, vqaAccuracy } from '../../../data/vision-language-model.js';
import saved from '../../../data/vision-language-answers.json';

const thousands = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** Short numbers from millionths to ten thousands, never "0" for something above zero. */
const amount = v => (v >= 100 ? thousands(v) : v >= 0.01 ? num(v, 2) : v >= 0.0001 ? num(v, 4) : 'under 0.0001');
const MOMENTS = { start: { right: 0, wrong: 0 }, later: { right: 0.6, wrong: 0.1 } };

/** One right pair against N − 1 wrong ones: both pushes on the bias on a logarithmic scale. */
export function BiasLab() {
  const [power, setPower] = useState(15), [b, setB] = useState(0), [moment, setMoment] = useState('start');
  const N = 2 ** power, { right, wrong } = MOMENTS[moment], p = pushes(N, b, right, wrong);
  const ratio = p.wrong / p.right, side = ratio > 1.5 ? 'The wrong pairs push harder' : ratio < 1 / 1.5 ? 'The right pair pushes harder' : 'The two sides nearly balance';
  return <FlowLab id="vlm-bias-lab" label="Which bias balances the two sides?">
    <Canvas max={340} height={122} label={`Batch of ${thousands(N)}, bias ${num(b, 1)}. Wrong pairs push the bias down with ${amount(p.wrong)}, the right pair pushes it up with ${amount(p.right)}.`}>
      {E => { const x0 = 4, w = E - 8, px = v => x0 + (Math.log10(Math.max(v, 1e-6)) + 6) / 11 * w;
        const bar = (y, name, v, c) => <g><T x={x0} y={y} a="start" c={c}>{name}</T><T x={x0 + w} y={y} a="end" c={ink.text} b>{amount(v)}</T><R x={x0} y={y + 5} w={px(v) - x0} h={13} c={c} fill={c} o={0.5} r={0} /></g>;
        return <g>{bar(12, 'wrong pairs, down', p.wrong, ink.bad)}{bar(52, 'right pair, up', p.right, ink.good)}
          <L plain c={ink.truth} sw={1.4} dash="3 3" p={[[px(1), 17], [px(1), 96]]} />
          <L plain c={ink.axis} sw={1} p={[[x0, 96], [x0 + w, 96]]} />
          {[[1e-6, 'a millionth', 'start'], [1, '1', 'middle'], [1e5, '100,000', 'end']].map(([v, s, a]) => <T key={s} x={px(v)} y={110} a={a} c={ink.muted}>{s}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Bias b" value={b} min={-15} max={0} step={0.5} onChange={setB} format={v => num(v, 1)} />
      <FlowSlider name="Pictures in the batch" value={power} min={3} max={15} step={1} onChange={setPower} format={v => thousands(2 ** v)} />
      <FlowChoice label="Moment" options={[['start', 'start'], ['later', 'later']]} value={moment} onChange={setMoment} />
    </FlowControls>
    <FlowReadout>Loss for one picture: <strong>{amount(p.loss)}</strong>. {side}{ratio > 1.5 || ratio < 1 / 1.5 ? (ratio > 1 ? ', so b would fall.' : ', so b would rise.') : ', so b would hardly move.'}</FlowReadout>
  </FlowLab>;
}

const KINDS = [['color', 'color'], ['place', 'place'], ['presence', 'presence']];

/** Saved answers of the trained bridges on test scenes; nothing is computed here. */
export function AnswersLab() {
  const [i, setI] = useState(0), [kind, setKind] = useState('color'), [shown, setShown] = useState('own');
  const row = saved.scenes[i], q = row.questions[kind], got = q[shown], other = shown !== 'own';
  const scene = other ? q.otherScene : row.scene;
  const word = w => <strong>{w}</strong>, mark = w => (w === got.right ? 'right' : 'wrong');
  return <FlowLab id="vlm-answers-lab" label="What did the trained bridges answer?">
    <Canvas max={320} height={166} label={`Scene ${i + 1}, ${other ? 'replaced by another scene' : 'its own picture'}. Question: ${q.text} Pooled bridge: ${got.pooled}. Patch bridge: ${got.patches}. Probe on the patches: ${got.probe}. Right for the picture shown: ${got.right}.`}>
      {E => <g><Scene x={0} y={0} size={96} scene={scene} />
        <T x={106} y={12} a="start" c={ink.muted}>right answer for</T><T x={106} y={26} a="start" c={ink.muted}>this picture</T><T x={106} y={42} a="start" c={ink.truth} b>{got.right}</T>
        {[['bridge, pooled', got.pooled], ['bridge, patches', got.patches], ['probe, patches', got.probe]].map(([name, w], j) => <g key={name}>
          <T x={0} y={116 + j * 19} a="start" c={ink.neutral}>{name}</T><T x={106} y={116 + j * 19} a="start" c={w === got.right ? ink.good : ink.bad} b>{w}</T><T x={E} y={116 + j * 19} a="end" c={w === got.right ? ink.good : ink.bad}>{mark(w)}</T></g>)}</g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Scene" value={i + 1} min={1} max={saved.scenes.length} step={1} onChange={v => setI(v - 1)} />
      <FlowChoice label="Question" options={KINDS} value={kind} onChange={setKind} />
      <FlowChoice label="Picture" options={[['own', 'its own'], ['other', 'another']]} value={shown} onChange={setShown} />
    </FlowControls>
    <FlowReadout>“{q.text}” {other ? <>The question stayed, the picture changed. The patch bridge says {word(got.patches)}; with the first picture it said {word(q.own.patches)}.</> : <>The patch bridge says {word(got.patches)}, the pooled one {word(got.pooled)}.</>}</FlowReadout>
  </FlowLab>;
}

/** Ten people, one answer: the leave-one-out score. */
export function TenPeopleLab() {
  const [couch, setCouch] = useState(5), [sofa, setSofa] = useState(2), [answer, setAnswer] = useState('sofa');
  const s = sofa, people = [...Array(couch).fill('couch'), ...Array(s).fill('sofa'), ...Array(10 - couch - s).fill('bed')];
  const rows = leaveOneOut(answer, people), count = people.filter(a => a === answer).length;
  return <FlowLab id="vlm-people-lab" label="What is this answer worth?">
    <Canvas max={330} height={124} label={`Ten people: ${couch} said couch, ${s} said sofa, ${10 - couch - s} said bed. The model said ${answer}. Score when each person is left out: ${rows.map(r => fixed(r.score, 2)).join(', ')}.`}>
      {E => { const w = Math.min(62, E / 5), x0 = (E - 5 * w) / 2; return <g>{people.map((a, i) => { const x = x0 + (i % 5) * w, y = 2 + Math.floor(i / 5) * 60, hit = a === answer;
        return <g key={i}><R x={x + 2} y={y} w={w - 4} h={24} c={hit ? ink.good : ink.line} fill={ink.fill} sw={hit ? 2.2 : 1.2} /><T x={x + w / 2} y={y + 16} c={hit ? ink.good : ink.neutral}>{a}</T><T x={x + w / 2} y={y + 40} c={ink.text}>{fixed(rows[i].score, 2)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="People who say couch" value={couch} min={0} max={10} step={1} onChange={v => { setCouch(v); setSofa(Math.min(sofa, 10 - v)); }} />
      <FlowSlider name="People who say sofa" value={s} min={0} max={10} step={1} onChange={v => { setSofa(v); setCouch(Math.min(couch, 10 - v)); }} />
      <FlowChoice label="The model says" options={[['couch', 'couch'], ['sofa', 'sofa'], ['bed', 'bed']]} value={answer} onChange={setAnswer} />
    </FlowControls>
    <FlowReadout>{count} of ten people gave the model’s answer. Mean of the ten scores: <strong>{fixed(vqaAccuracy(answer, people), 2)}</strong>. The short formula gives {fixed(shortFormula(answer, people), 2)}.</FlowReadout>
  </FlowLab>;
}
