import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, HornPlay, L, R, T, ink, num } from './AaShared.jsx';
import { Board, Horn, ShareBars, Verdict } from './AaFigures.jsx';
import { GATES, drawBoard, playHorn, sayWords, threeChecks, threeShares } from '../../../data/any-to-any-model.js';
import trace from '../../../data/any-to-any-trace.json';

const percent = v => (v > 0 && v < 0.0005 ? 'under 0.1%' : v < 1 && v > 0.9995 ? 'over 99.9%' : `${num(100 * v, 1)}%`);
const KINDS = [['words', ink.words], ['board colours', ink.board], ['horn codes', ink.horn], ['marks', ink.truth]];
const kindOf = code => (code < 21 ? 0 : code < 25 ? 1 : code < 33 ? 2 : 3);

/** Saved shares of one drawn answer in two kinds: a board, then a horn call. */
export function FollowLab() {
  const [place, setPlace] = useState(41), [allowed, setAllowed] = useState(false);
  const step = trace.steps[place - 1], inside = step.block, count = step.count;
  const raw = step.groups, ends = step.end;
  /* inside a block the allowed list leaves its own kind and, where it may close, the end mark */
  const mayEnd = inside === 'board' ? count === 48 : count > 0;
  const rest = inside === 'board' ? raw[1] : raw[2];
  const keep = inside === 'none' ? raw : [0, inside === 'board' && count < 48 ? rest : 0, inside === 'horn' ? rest : 0, mayEnd ? ends : 0];
  const total = keep.reduce((a, b) => a + b, 0), shown = allowed ? keep.map(v => v / total) : raw;
  const who = { open: 'We wrote this opening mark, because both kinds were asked for. The bars show what the network would have done.', fixed: 'A board is full after 48 colours, so this end mark is fixed by the length.', model: 'The network drew this code from its shares.' }[step.who];
  const board = trace.steps.filter((s, i) => i < place && s.block === 'board' && s.code < 25).map(s => s.code - 21);
  const horn = trace.steps.filter((s, i) => i < place && s.block === 'horn' && s.code < 33).map(s => s.code - 25);
  return <FlowLab id="aa-follow-lab" label="Follow one answer">
    <Canvas label={`Asked: ${trace.asked.join(' ')}. Place ${place} of ${trace.steps.length}: ${step.name}. Shares: ${KINDS.map(([n], i) => `${n} ${percent(shown[i])}`).join(', ')}.`} height={214} max={320}>
      {E => { const lab = 96, w = E - lab - 2; return <g><T x={0} y={11} a="start" c={ink.words}>{`asked: ${trace.asked[0]}`}</T><T x={0} y={25} a="start" c={ink.words}>{trace.asked[1]}</T>
        <Board x={2} y={34} s={9} codes={[...board, ...Array(48 - board.length).fill(0)]} upto={board.length} />
        <Horn x={92} y={46} w={E - 96} h={40} codes={horn} slots={19} />
        <T x={0} y={107} a="start" c={ink.muted}>{`place ${place}: `}</T><T x={E} y={107} a="end" c={KINDS[kindOf(step.code)][1]} b>{step.name}</T>
        {KINDS.map(([name, c], i) => { const y = 118 + i * 24; return <g key={name}><T x={0} y={y + 11} a="start" c={c}>{name}</T>
          <R x={lab} y={y} w={w} h={15} c={ink.faint} r={0} sw={1} /><R x={lab} y={y} w={shown[i] * w} h={15} c="none" sw={0} r={0} fill={c} /></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Place in the answer" value={place} min={1} max={trace.steps.length} step={1} onChange={setPlace} />
      <FlowChoice label="Allowed list" options={[[false, 'off'], [true, 'on']]} value={allowed} onChange={setAllowed} />
    </FlowControls>
    <FlowReadout>{who} Shares by kind: words {percent(shown[0])}, board {percent(shown[1])}, horn {percent(shown[2])}, marks {percent(shown[3])}. The code itself had <strong>{percent(step.own)}</strong>{allowed ? ' before the list' : ''}.</FlowReadout>
  </FlowLab>;
}

/** Captions of 15 word codes against pictures: three shares. */
export function MixLab() {
  const [share, setShare] = useState(50), [codes, setCodes] = useState(1024), [weight, setWeight] = useState(1);
  const kinds = [[100 - share, 15, weight], [share, codes, 1]], loss = threeShares(kinds)[2][0];
  return <FlowLab id="aa-mix-lab" label="Set the mix">
    <ShareBars names={['words', 'pictures']} colors={[ink.words, ink.board]} kinds={kinds} />
    <FlowControls>
      <FlowSlider name="Examples that ask for a picture" value={share} min={10} max={90} step={10} onChange={setShare} format={v => `${v}%`} />
      <FlowChoice label="Codes per picture" options={[[48, '48'], [256, '256'], [1024, '1,024']]} value={codes} onChange={setCodes} />
      <FlowSlider name="Weight of a word code" value={weight} min={1} max={10} step={1} onChange={setWeight} />
    </FlowControls>
    <FlowReadout>Of 100 examples, {100 - share} ask for a caption of 15 codes. The words make up <strong>{num(100 * loss, 1)}%</strong> of the loss.</FlowReadout>
  </FlowLab>;
}

/** Two answers, three checks. */
export function CheckLab() {
  const [bg, setBg] = useState(0), [bw, setBw] = useState(2), [hg, setHg] = useState(0), [hw, setHw] = useState(3);
  const b = [bg, 0, 1, bw], h = [hg, 0, 1, hw], c = threeChecks([0, 1], b, h), fits = c.request[0] && c.request[1];
  const gate = [[0, 'north'], [2, 'south']], text = ok => (ok ? 'nothing found' : 'fault found');
  return <FlowLab id="aa-check-lab" label="Three checks on two answers">
    <Canvas label={`Asked: north gate open, two ships, water high. Board: ${GATES[bg]} gate, water ${bw + 1}. Horn: ${GATES[hg]} gate, water ${hw + 1}. Details compared: ${text(c.each)}. Compared through words: ${text(c.words)}. Compared with the request: ${text(fits)}.`} height={194} max={310}>
      {E => { const s = 11; return <g>
        <T x={0} y={11} a="start" c={ink.words}>asked: north gate open,</T><T x={0} y={25} a="start" c={ink.words}>two ships, water high</T>
        <Board x={1} y={34} s={s} codes={drawBoard(b)} /><Horn x={104} y={48} w={E - 106} h={42} codes={playHorn(h)} slots={14} />
        <T x={1} y={114} a="start" c={ink.board}>{`${GATES[bg]}, ${bw + 1}`}</T><T x={104} y={114} a="start" c={ink.horn}>{`${GATES[hg]}, ${hw + 1}`}</T>
        <L plain c={ink.faint} p={[[0, 124], [E, 124]]} />
        <Verdict x={0} y={142} ok={c.each}>details compared</Verdict><Verdict x={0} y={162} ok={c.words}>compared through words</Verdict><Verdict x={0} y={182} ok={fits}>compared with request</Verdict></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Gate on the board" options={gate} value={bg} onChange={setBg} />
      <FlowSlider name="Water on the board" value={bw + 1} min={1} max={4} step={1} onChange={v => setBw(v - 1)} />
      <FlowChoice label="Gate in the horn call" options={gate} value={hg} onChange={setHg} />
      <FlowSlider name="Water in the horn call" value={hw + 1} min={1} max={4} step={1} onChange={v => setHw(v - 1)} />
    </FlowControls>
    <FlowReadout>In words, the board says “{sayWords(b)}” and the horn says “{sayWords(h)}”. {c.each && fits ? 'The two agree, and both fit the request.' : c.each ? 'The two agree, and both miss the request. Only the comparison with the request finds it.' : fits ? 'Both fit the request, and they still disagree. Only the comparison of the details finds it.' : c.words ? 'The details differ, though the words are the same, and the request is missed.' : 'All three checks find a fault.'}</FlowReadout>
    <HornPlay codes={playHorn(h)} />
  </FlowLab>;
}
