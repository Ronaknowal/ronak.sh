import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Photo, R, T, fixed, ink } from './MaevShared.jsx';
import * as photos from '../../../data/masked-autoencoders-photos.js';
import { BASE, alone, bill, blend, blockHoles, gridHoles, inverse, pictureAddress, points, randomHoles, shuffled, twoAnswers, unpack } from '../../../data/masked-autoencoders-model.js';

/* Labs of the lesson on masked autoencoders. */

const SIDE = 112;
const percent = v => `${Math.round(100 * v).toString().replace('-', '−')}%`;
const CREDITS = { coffee: 'Photograph: Rachel Michetti, CC0', astronaut: 'Photograph: Eileen Collins, NASA, public domain', brick: 'Photograph: CC0Textures, CC0' };

/* ------------------------------------------------ 1. what is left to copy from */
export function BlendLab() {
  const [name, setName] = useState('coffee'), [share, setShare] = useState(75), [shape, setShape] = useState('random'), [seed, setSeed] = useState(1);
  const picture = useMemo(() => unpack(photos[name]), [name]);
  const state = useMemo(() => {
    const hidden = shape === 'random' ? randomHoles(share / 100, seed) : shape === 'blocks' ? blockHoles(share / 100, seed) : gridHoles(seed);
    const covered = picture.map((v, p) => (hidden[Math.floor(p / SIDE / 8) * 14 + Math.floor((p % SIDE) / 8)] ? 12 : v)), result = blend(picture, SIDE, hidden);
    return { hidden, covered: pictureAddress(covered, SIDE), filled: pictureAddress(result.filled, SIDE), gain: result.gain, count: hidden.filter(Boolean).length, alone: alone(hidden) };
  }, [picture, share, shape, seed]);
  const pick = kind => { setShape(kind); if (kind === 'regular') setShare(75); };
  return <FlowLab id="maev-blend-lab" label="How much of the holes can be filled by blending alone?" note={`${CREDITS[name]}. Shown with 112 by 112 grey pixels; a patch is 8 by 8.`}>
    <Canvas label={`${name}, ${share} percent hidden. Left the visible patches, right the holes filled by blending.`} height={131} fit max={330}>
      {E => { const w = Math.min(112, E / 2 - 4), a = E / 4 - w / 2, b = 3 * E / 4 - w / 2; return <g><Photo x={a} y={2} size={w} src={state.covered} /><Photo x={b} y={2} size={w} src={state.filled} /><T x={a + w / 2} y={w + 13}>what is left</T><T x={b + w / 2} y={w + 13}>blended</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Hidden" value={share} min={10} max={90} step={5} onChange={v => { setShare(v); if (shape === 'regular') setShape('random'); }} format={v => `${v}%`} />
      <FlowChoice label="Photograph" value={name} onChange={setName} options={[['coffee', 'coffee'], ['astronaut', 'astronaut'], ['brick', 'brick wall']]} />
      <FlowChoice label="Holes" value={shape} onChange={pick} options={[['random', 'random'], ['blocks', 'blocks'], ['regular', '3 of every 4']]} />
      <div className="flow-choice"><button type="button" onClick={() => setSeed(seed + 1)}>Other holes</button></div>
    </FlowControls>
    <FlowReadout>{state.gain >= 0 ? <>Blending takes away <strong>{percent(state.gain)}</strong> of the miss of one grey tone.</> : <>Blending misses by <strong>{percent(-state.gain)} more</strong> than one grey tone.</>} {state.alone} of {state.count} holes have no visible patch beside, above or below.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 2. follow the patches */
const HUES = ['#e4b752', '#8ab4f8', '#d59bf6', '#f08a7a', '#cfc9bd'];
const STEPS = [['shuffled', 'The random order decides which patch comes first.'], ['kept', 'Only the first ones stay. The encoder never sees the rest.'], ['encoded', 'The encoder turns each visible patch into features (tinted).'], ['filled up', 'One and the same mask token m stands in for every hole (dashed).'], ['put back', 'The inverse order brings every patch home; now each gets its place again.'], ['answered', 'The decoder answers everywhere. Only the answers in the holes are scored (dashed).']];
export function RouteLab() {
  const [visible, setVisible] = useState(4), [seed, setSeed] = useState(1), [step, setStep] = useState(1);
  const order = shuffled(16, seed), back = inverse(order), seen = order.slice(0, visible), isSeen = p => back[p] < visible;
  const row = [order.map(p => [p, String(p)]), seen.map(p => [p, String(p)]), seen.map(p => [p, `h${p}`]), order.map((p, i) => (i < visible ? [p, `h${p}`] : [null, 'm'])),
    order.map((_, p) => (isSeen(p) ? [p, `h${p}`] : [null, 'm'])), order.map((_, p) => [p, isSeen(p) ? '·' : `a${p}`, !isSeen(p)])];
  return <FlowLab id="maev-route-lab" label="Which patch is where on the way through a masked autoencoder?">
    <Canvas label={`Sixteen patches in the order ${order.join(', ')}. Visible: ${seen.join(', ')}. Step ${step}: ${STEPS[step - 1][0]}.`} height={210} fit max={350}>
      {E => { const w = (E - 4) / 16; return row.map((cells, r) => { const y = 12 + r * 34, on = r === step - 1; return <g key={STEPS[r][0]}>
        {on && <R x={0} y={y - 11} w={E} h={32} c={ink.text} sw={1.6} r={3} />}
        <T x={4} y={y - 1} a="start" c={on ? ink.text : ink.muted} b={on}>{`${r + 1}. ${STEPS[r][0]}`}</T>
        {cells.map(([p, text, scored], i) => { const x = 2 + i * w, c = p === null || text === '·' ? ink.axis : HUES[p % 5], coded = text[0] === 'h'; return <g key={i}><R x={x + 0.6} y={y + 3} w={w - 1.2} h={15} c={c} fill={coded ? c : 'none'} o={coded ? 0.3 : undefined} dash={p === null || scored ? '3 2' : undefined} sw={1.3} r={1.5} />
          <T x={x + w / 2} y={y + 14} c={p === null ? ink.muted : ink.text}>{w > 19 || !/^[ha]/.test(text) ? text : text.slice(1)}</T></g>; })}</g>; }); }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step" value={step} min={1} max={6} step={1} onChange={setStep} />
      <FlowChoice label="Hidden" value={visible} onChange={setVisible} options={[[12, '25%'], [8, '50%'], [4, '75%']]} />
      <div className="flow-choice"><button type="button" onClick={() => setSeed(seed + 1)}>New shuffle</button></div>
    </FlowControls>
    <FlowReadout>{STEPS[step - 1][1]} Visible now: <strong>{seen.join(', ')}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 3. what does it cost */
export function BillLab() {
  const [share, setShare] = useState(75), [depth, setDepth] = useState(8), b = bill(share / 100, depth);
  return <FlowLab id="maev-bill-lab" label="How much work does the encoder save?">
    <Key items={[{ name: 'encoder', shape: 'square', c: ink.neutral }, { name: 'decoder', shape: 'square', c: ink.axis }]} />
    <Canvas label={`Work with holes left out: encoder ${percent(b.encoder)}, decoder ${percent(b.decoder)} of a full encoder pass.`} height={92} fit max={340}>
      {E => { const u = (E - 6) / 1.7; return <g>{[['holes left out', b.encoder, 12], ['holes in the encoder too', 1, 54]].map(([name, e, y]) => <g key={name}><T x={3} y={y} a="start" c={ink.text}>{name}</T>
        <R x={3} y={y + 5} w={u * e} h={18} c={ink.neutral} fill={ink.neutral} o={0.75} r={0} /><R x={3 + u * e} y={y + 5} w={u * b.decoder} h={18} c={ink.axis} fill={ink.axis} o={0.7} r={0} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Hidden" value={share} min={0} max={90} step={5} onChange={setShare} format={v => `${v}%`} />
      <FlowSlider name="Decoder blocks" value={depth} min={1} max={12} step={1} onChange={setDepth} />
    </FlowControls>
    <FlowReadout>The encoder gets {b.v} of {BASE.N} patches and does <strong>{percent(b.encoder)}</strong> of its full work. {share === 0 ? 'Nothing is saved.' : <>With the decoder counted, holes in the encoder would cost <strong>{fixed(b.saved, 1)} times</strong> as much.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 4. where are the points */
const PARTS = [['lamp', '#f1ede4'], ['weave', '#e4b752'], ['grain', '#6e675c']];
export function PointsLab() {
  const [lamp, setLamp] = useState(0.3), [weave, setWeave] = useState(0.1), [grain, setGrain] = useState(0.1), [evened, setEvened] = useState(false);
  const v = points({ lamp, weave, grain }, evened);
  const say = !v.win ? 'There is nothing to win here.' : <>Of what can be won, the lamp holds <strong>{percent(v.lampShare)}</strong> and the weave <strong>{percent(v.weaveShare)}</strong>.</>;
  return <FlowLab id="maev-points-lab" label="Which part of a mat holds the points?">
    <Key items={PARTS.map(([name, c]) => ({ name: name === 'grain' ? 'grain (nobody can guess it)' : name, shape: 'square', c }))} />
    <Canvas label={PARTS.map(([name]) => `${name} ${v.total ? percent(v.part[name] / v.total) : '0%'}`).join(', ')} height={78} fit max={340}>
      {E => { let x = 3; return v.total === 0 ? <T x={E / 2} y={40}>every pixel is grey</T> : <g><T x={3} y={11} a="start">average squared size of each part</T>{PARTS.map(([name, c]) => { const q = v.part[name] / v.total, w = q * (E - 6), at = x; x += w; return <g key={name}><R x={at} y={18} w={w} h={26} c={c} fill={c} o={0.7} r={0} /></g>; })}
        {PARTS.map(([name, c], i) => <T key={name} x={[3, E / 2, E - 3][i]} y={62} a={['start', 'middle', 'end'][i]} c={c === '#6e675c' ? ink.muted : c}>{`${name} ${percent(v.part[name] / v.total)}`}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Lamp" value={lamp} min={0} max={0.5} step={0.02} onChange={setLamp} format={q => fixed(q, 2)} />
      <FlowSlider name="Weave" value={weave} min={0} max={0.3} step={0.02} onChange={setWeave} format={q => fixed(q, 2)} />
      <FlowSlider name="Grain" value={grain} min={0} max={0.3} step={0.02} onChange={setGrain} format={q => fixed(q, 2)} />
      <FlowChoice label="Asked for" value={evened} onChange={setEvened} options={[[false, 'brightness'], [true, 'patches without their mean']]} />
    </FlowControls>
    <FlowReadout>{say}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 5. one hole, two answers */
export function TwoAnswersLab() {
  const [p, setP] = useState(50), v = twoAnswers(p / 100), grey = Math.round(127.5 * (v.tone + 1) * 0.86 + 18), sure = p === 0 || p === 100;
  return <FlowLab id="maev-two-lab" label="What is the best answer when the hole can be dark or light?">
    <Canvas label={`Dark with chance ${p} percent. Best single tone ${fixed(v.tone, 2)}. Two bars: dark ${p} percent, light ${100 - p} percent.`} height={104} fit max={340}>
      {E => { const m = E / 2; return <g><T x={m / 2} y={11} c={ink.text}>one tone</T><T x={1.5 * m} y={11} c={ink.text}>a chance for each</T>
        <R x={m / 2 - 24} y={20} w={48} h={48} c={ink.line} fill={`rgb(${grey},${grey},${grey})`} r={0} /><T x={m / 2} y={82}>{fixed(v.tone, 2)}</T>
        {[['dark', p, ink.muted], ['light', 100 - p, ink.text]].map(([name, q, c], i) => <g key={name}><R x={1.5 * m - 38 + i * 44} y={68 - 0.46 * q} w={32} h={0.46 * q} c={c} fill={c} o={0.7} r={0} /><L plain c={ink.axis} p={[[1.5 * m - 42 + i * 44, 68], [1.5 * m - 2 + i * 44, 68]]} /><T x={1.5 * m - 22 + i * 44} y={82}>{name}</T><T x={1.5 * m - 22 + i * 44} y={96} c={ink.muted}>{`${q}%`}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Chance of a dark stripe" value={p} min={0} max={100} step={5} onChange={setP} format={q => `${q}%`} /></FlowControls>
    <FlowReadout>{sure ? 'No doubt is left. Both answers are right and cost nothing.' : <>This pixel is never <strong>{fixed(v.tone, 2)}</strong>, only −1 or +1, and the average squared miss of that tone is {fixed(v.miss, 2)}. The two chances keep both answers apart; their loss is {fixed(v.surprise, 2)}.</>}</FlowReadout>
  </FlowLab>;
}
