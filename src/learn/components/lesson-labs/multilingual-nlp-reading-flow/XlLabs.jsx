import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num } from './XlShared.jsx';
import { Lines } from './XlFigures.jsx';
import { knownTexts, languages, mean, secondLanguage, systems, textsA } from '../../../data/multilingual-nlp-model.js';
import { curves, pairCounts } from '../../../data/multilingual-nlp-results.js';

/* Labs of the multilingual lesson. The first computes in the page; the second shows saved results of
 * known_words.py; the third works on a published table. */

/* ------------------------------------------------------------ section 3 */
export function MoveLab() {
  const [shift, setShift] = useState(2), [turn, setTurn] = useState(0), [repair, setRepair] = useState('none'), [sample, setSample] = useState('all');
  const b = secondLanguage(textsA, knownTexts, { shift, turn, repair, sample });
  const reach = 8, tall = 6.6;
  const middle = Math.hypot(mean(b.points.map(p => p.x)), mean(b.points.map(p => p.y))), clean = middle < 0.01;
  const moved = [shift > 0 && 'move', turn > 0 && 'turn'].filter(Boolean).join(' and the '), all = b.right === 24;
  const why = !moved && (repair === 'none' || clean) ? 'B lies exactly on A, so there is nothing to repair.'
    : repair === 'none' ? (all ? `The ${moved} ${shift && turn ? 'are' : 'is'} too small to matter.` : `The ${moved} ${shift && turn ? 'are' : 'is'} not repaired.`)
      : !clean ? `A mean of sport texts alone takes the topic away too${all ? ', but no text crossed over' : ''}.`
        : repair === 'turn' ? 'B lies on A again.'
          : !turn ? 'The move is gone, and B lies on A again.' : all ? 'The mean is right, and the turn left over does no harm.' : 'The mean is right, but the turn is still there.';
  return <FlowLab id="xlng-move-lab" label="When does a boundary learned in one language work in another?">
    <Key items={[{ name: 'sport', shape: 'circle', c: ink.neutral }, { name: 'business', shape: 'square', c: ink.neutral }, { name: 'small, hollow, amber: A', shape: 'circle', hollow: true, c: ink.a }, { name: 'filled, blue: B (with “Centre and turn”, two larger marks: the known pairs)', shape: 'circle', c: ink.b }]} />
    <FlowControls>
      <FlowSlider name="Move B along x by" value={shift} min={0} max={4} step={0.5} onChange={setShift} format={v => num(v, 1)} />
      <FlowSlider name="Turn B by" value={turn} min={0} max={180} step={15} onChange={setTurn} format={v => `${v}°`} />
    </FlowControls>
    <Canvas max={360} height={E => E * tall / reach + 4} label={`Texts of language B. Move ${num(shift, 1)}, turn ${turn} degrees, repair: ${repair}. ${b.right} of 24 on the right side of the boundary.`}>
      {E => { const k = E / 2 / reach, h = E * tall / reach, px = x => E / 2 + x * k, py = y => h / 2 - y * k; return <g>
        <R x={1} y={1} w={E - 2} h={h} c={ink.axis} r={0} /><L plain c={ink.axis} sw={0.8} p={[[1, h / 2], [E - 1, h / 2]]} />
        <L plain c={ink.text} dash="4 3" sw={1.8} p={[[px(0), 1], [px(0), h]]} />
        {textsA.map((p, i) => <Mark key={`a${i}`} x={px(p.x)} y={py(p.y)} shape={p.topic === 'sport' ? 'circle' : 'square'} hollow c={ink.a} size={2.6} />)}
        {b.points.map((p, i) => <Mark key={i} x={px(p.x)} y={py(p.y)} shape={p.topic === 'sport' ? 'circle' : 'square'} c={ink.b} size={knownTexts.includes(i) && repair === 'turn' ? 5.4 : 3.6} />)}
        <T x={E - 6} y={14} a="end" c={ink.neutral}>says sport</T><T x={6} y={14} a="start" c={ink.neutral}>says business</T>
      </g>; }}
    </Canvas>
    <FlowReadout><strong>{b.right} of 24</strong> texts of B are on the right side. {why}{repair === 'none' && sample === 'sport' ? ' (The mean is not used.)' : ''}</FlowReadout>
    <FlowControls>
      <FlowChoice label="Repair" options={[['none', 'None'], ['centre', 'Centre'], ['turn', 'Centre and turn']]} value={repair} onChange={setRepair} />
      <FlowChoice label="Mean of B from" options={[['all', 'All texts'], ['sport', 'Only sport']]} value={sample} onChange={setSample} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */
const texts = { full: ['30,000 texts', '30,000 texts in B'], mid: ['5,000', '5,000 texts in B'], low: ['1,000', '1,000 texts in B'], random: ['30,000, random order', '30,000 texts in B, words in random order'] };
export function PairsLab() {
  const [at, setAt] = useState(3), [kind, setKind] = useState('full');
  const c = curves[kind], n = pairCounts[at], value = c.rotation[at], rival = c.listed[at], gap = rival === null ? null : value - rival;
  const [low, high] = c.splits[at];
  return <FlowLab id="xlng-pairs-lab" label="How many known words does it take?">
    <Lines xs={pairCounts.map(p => num(p))} xName="known word pairs" at={at} series={[{ name: 'rotation learned from the pairs', c: ink.b, shape: 'circle', values: c.rotation }, { name: 'only the listed words', c: ink.base, shape: 'square', dash: '5 3', values: c.listed }]}
      label={`Accuracy in B with ${texts[kind][1]}. ${pairCounts.map((p, i) => `${p} pairs: rotation ${fixed(c.rotation[i], 1)}${c.listed[i] === null ? '' : `, listed words ${fixed(c.listed[i], 1)}`}`).join('; ')}.`} />
    <FlowControls>
      <FlowSlider name="Known pairs" value={at} min={0} max={pairCounts.length - 1} step={1} onChange={setAt} format={v => num(pairCounts[v])} />
      <FlowChoice label="Text in B" options={Object.entries(texts).map(([k, v]) => [k, v[0]])} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>{num(n)} pairs, {texts[kind][1]}: the rotation gets <strong>{fixed(value, 1)}%</strong> (single splits {fixed(low, 1)} to {fixed(high, 1)}). {gap === null ? 'Without a pair there is no rotation and no list to read, so B is only centred.' : <>The listed words alone get {fixed(rival, 1)}%, so the rotation is <strong>{fixed(Math.abs(gap), 1)} points {gap > 0 ? 'ahead' : 'behind'}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */
export function AverageLab() {
  const [key, setKey] = useState('mbert'), [on, setOn] = useState(languages.map(() => true)), [need, setNeed] = useState(65);
  const { name, scores } = systems[key], order = languages.map((_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b), used = order.filter(i => on[i]);
  const avg = mean(used.map(i => scores[i])), worst = used[used.length - 1], under = used.filter(i => scores[i] < need), lo = 45, hi = 95;
  return <FlowLab id="xlng-average-lab" label="Is this model good enough for the languages I need?">
    <Key items={[{ name: 'English, the language of the labels', shape: 'circle', c: ink.a }, { name: 'other language, good enough', shape: 'circle', c: ink.b }, { name: 'below what you need', shape: 'cross', c: ink.b }, { name: 'what you need', line: true, c: ink.warn }, { name: 'average of the chosen ones', line: true, c: ink.neutral, dash: '5 3' }]} />
    <FlowControls>
      <FlowChoice label="Model" options={Object.entries(systems).map(([k, s]) => [k, s.name])} value={key} onChange={setKey} />
    </FlowControls>
    <Canvas max={360} height={used.length * 17 + 46} label={`${name}: ${used.map(i => `${languages[i]} ${fixed(scores[i], 1)}`).join(', ')}. Average ${fixed(avg, 1)}. You need ${need}.`}>
      {E => { const x0 = 72, px = v => x0 + 4 + (v - lo) / (hi - lo) * (E - x0 - 44), end = 18 + used.length * 17; return <g>
        <T x={Math.max(x0 + 26, px(avg))} y={11} c={ink.neutral}>average</T>
        <L plain c={ink.neutral} dash="5 3" sw={1.6} p={[[px(avg), 15], [px(avg), end]]} /><L plain c={ink.warn} sw={1.8} p={[[px(need), 15], [px(need), end]]} />
        {used.map((i, r) => { const y = 27 + r * 17; return <g key={i}><T x={2} y={y + 3.6} a="start" c={scores[i] < need ? ink.warn : ink.neutral}>{languages[i]}</T><Mark x={px(scores[i])} y={y} shape={scores[i] < need ? 'cross' : 'circle'} c={i ? ink.b : ink.a} size={3.8} /><T x={E - 2} y={y + 3.6} a="end" c={ink.text}>{fixed(scores[i], 1)}</T></g>; })}
        <L plain c={ink.axis} p={[[x0, end], [E - 36, end]]} />{[50, 60, 70, 80, 90].map(v => <T key={v} x={px(v)} y={end + 14} c={ink.muted}>{v}</T>)}
      </g>; }}
    </Canvas>
    <FlowReadout>{name}, {num(used.length)} {used.length === 1 ? 'language' : 'languages'}: average <strong>{fixed(avg, 1)}</strong>{used.length > 1 && <>, lowest <strong>{languages[worst]} with {fixed(scores[worst], 1)}</strong></>}. {under.length === 0 ? 'Every chosen language reaches what you need.' : `${under.length} of ${used.length} ${under.length === 1 && used.length === 1 ? 'does' : under.length === 1 ? 'does' : 'do'} not reach ${need}${avg >= need ? ', although the average does' : ''}.`}</FlowReadout>
    <FlowControls>
      <FlowSlider name="Accuracy you need" value={need} min={50} max={90} step={1} onChange={setNeed} format={v => `${v}%`} />
      <div className="xlng-langs" role="group" aria-label="Languages you need"><span>Languages you need</span>{languages.map((l, i) => <button key={l} type="button" aria-pressed={on[i]} disabled={on[i] && used.length === 1} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>{l}</button>)}</div>
    </FlowControls>
  </FlowLab>;
}
