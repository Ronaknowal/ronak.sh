import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink } from './NtmShared.jsx';
import { RackGrid, TICKS, Trace, traceKeys } from './NtmFigures.jsx';
import { KEY, NEW_SLIP, RACK, RING_HOLES, STORED, WALK_HOLES, addSlip, byContent, draws, gated, newRack, rackTurn, read, ringChance, rubOut, sharpen, shift, walk } from '../../../data/ntm-model.js';
import results from '../../../data/ntm-results.js';

/* Labs of the lesson Neural Turing Machines & Differentiable Memory. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Runs `begin` once when the box comes into view, unless the reader asked for less motion. */
function useOnView(begin) {
  const box = useRef(null), seen = useRef(false);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; begin(); } }, { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return [box, seen];
}

export function WriteLab() {
  const [aim, setAim] = useState(0.9), [erase, setErase] = useState(1);
  const shares = [0, 1 - aim, aim, 0], after = addSlip(rubOut(RACK, shares, [erase, erase, erase]), shares, NEW_SLIP), out = read(after, shares);
  const cut = out.map(v => (Math.round(v * 100) >= 50 ? 1 : 0)), wrong = TICKS.filter((_, j) => cut[j] !== NEW_SLIP[j]);
  return <FlowLab id="ntm-write-lab" label="How careful must a write be?">
    <Canvas label={`The rack after the write. Read with the same shares: taxi ${fixed(out[0], 2)}, breakfast ${fixed(out[1], 2)}, wake-up ${fixed(out[2], 2)}.`} height={90} fit max={340}>
      {E => <RackGrid E={E} y={0} rack={after} title="the rack after the write" side={out} sideName="read" />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Share on hole 2 (the rest on hole 1)" value={aim} min={0} max={1} step={0.01} onChange={setAim} format={v => fixed(v, 2)} />
      <FlowSlider name="Erase, for all three ticks" value={erase} min={0} max={1} step={0.01} onChange={setErase} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>The new slip says wake-up only. A read with the same shares gives {TICKS.map((t, j) => `${t} ${fixed(out[j], 2)}`).join(', ')}. Cut at one half: {wrong.length ? <><strong>{wrong.join(' and ')}</strong> {wrong.length > 1 ? 'come' : 'comes'} out wrong.</> : <strong>all three ticks are right.</strong>}</FlowReadout>
  </FlowLab>;
}

function Bars({ E, y, values, name, colour }) {
  const x0 = 84, w = (E - x0 - 2) / values.length;
  return <g><T x={2} y={y + 20} a="start">{name}</T><L plain c={ink.axis} p={[[x0, y + 24], [E - 2, y + 24]]} />
    {values.map((v, i) => <g key={i}><R x={x0 + w * i + 4} y={y + 24 - 11 * v} w={w - 8} h={11 * v} c="none" r={0} fill={colour} /><T x={x0 + w * (i + 0.5)} y={y + 20.5 - 11 * v}>{fixed(v, 2)}</T></g>)}</g>;
}
export function DialsLab() {
  const [strength, setStrength] = useState(5), [gate, setGate] = useState(1), [on, setOn] = useState(0.9), [gamma, setGamma] = useState(3);
  const before = [0, 0, 1, 0], found = byContent(STORED, KEY, strength), kept = gated(gate, found, before), moved = shift(kept, 0, 1 - on, on), final = sharpen(moved, gamma), top = final.indexOf(Math.max(...final));
  return <FlowLab id="ntm-dials-lab" label="What does each dial do to the shares?">
    <Canvas label={`Shares of four holes after each step. In the end hole ${top} has ${fixed(final[top], 2)}.`} height={151} fit max={340}>
      {E => <g>{[0, 1, 2, 3].map(i => <T key={i} x={84 + (E - 86) / 4 * (i + 0.5)} y={11}>{i}</T>)}<T x={2} y={11} a="start">hole</T>
        <Bars E={E} y={14} values={before} name="last turn" colour={ink.muted} /><Bars E={E} y={41} values={found} name="by content" colour={ink.muted} /><Bars E={E} y={68} values={kept} name="after gate" colour={ink.muted} />
        <Bars E={E} y={95} values={moved} name="after shift" colour={ink.muted} /><Bars E={E} y={122} values={final} name="sharpened" colour={ink.read} /></g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Key strength β" value={strength} min={0} max={20} step={0.5} onChange={setStrength} format={v => fixed(v, 1)} />
      <FlowSlider name="Gate g (0: keep the old place)" value={gate} min={0} max={1} step={0.05} onChange={setGate} format={v => fixed(v, 2)} />
      <FlowSlider name="Shift: share that moves on" value={on} min={0} max={1} step={0.05} onChange={setOn} format={v => fixed(v, 2)} />
      <FlowSlider name="Sharpening γ" value={gamma} min={1} max={6} step={0.25} onChange={setGamma} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>{final[top] - [...final].sort((a, b) => b - a)[1] < 0.005 ? <>No hole leads: the largest share is {fixed(final[top], 2)}.</> : <>Hole <strong>{top}</strong> leads with a share of <strong>{fixed(final[top], 2)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

const LAST = 40;
export function WalkLab() {
  const [on, setOn] = useState(0.9), [gamma, setGamma] = useState(1), [step, setStep] = useState(0), [playing, setPlaying] = useState(false);
  const [box, seen] = useOnView(() => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    if (step >= LAST) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setStep(s => s + 1), 130);
    return () => clearTimeout(timer);
  }, [playing, step]);
  const w = walk(step, on, gamma), top = Math.max(...w), at = w.indexOf(top), shown = 48;
  return <FlowLab id="ntm-walk-lab" label="Does a head that walks forty holes still know where it is?">
    <div ref={box}><Canvas label={`After ${step} moves the largest share is ${fixed(top, 2)}, at hole ${at}. Hole ${step} has ${fixed(w[step], 2)}.`} height={108} fit max={340}>
      {E => { const x0 = 26, x1 = E - 6, bw = (x1 - x0) / shown, y = v => 72 - 54 * v; return <g>
        <T x={2} y={10} a="start">reading share</T>{[0, 0.5, 1].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.5} a="end">{v}</T>)}<L plain c={ink.axis} p={[[x0, 18], [x0, 72], [x1, 72]]} />
        {w.slice(0, shown).map((v, i) => (v > 0.001 ? <R key={i} x={x0 + bw * i + 0.4} y={y(v)} w={bw - 0.8} h={72 - y(v)} c="none" r={0} fill={ink.read} /> : null))}
        <L c={ink.write} sw={2} p={[[x0 + bw * (step + 0.5), 88], [x0 + bw * (step + 0.5), 75]]} head={4.5} />
        {[0, 10, 20, 30, 40].map(v => (Math.abs(v - step) < 3 ? null : <T key={v} x={x0 + bw * (v + 0.5)} y={85}>{v}</T>))}<T x={(x0 + x1) / 2} y={103}>hole</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Moves" value={step} min={0} max={LAST} step={1} onChange={v => { seen.current = true; setPlaying(false); setStep(v); }} />
      <FlowSlider name="Shift: share that moves on" value={on} min={0.5} max={1} step={0.05} onChange={setOn} format={v => fixed(v, 2)} />
      <FlowSlider name="Sharpening γ" value={gamma} min={1} max={3} step={0.1} onChange={setGamma} format={v => fixed(v, 1)} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { seen.current = true; if (step >= LAST) setStep(0); setPlaying(!playing); }}>{playing ? 'Pause' : step >= LAST ? 'Walk again' : 'Walk'}</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">After {step} {step === 1 ? 'move' : 'moves'} hole {step} should have everything. It has <strong>{fixed(w[step], 2)}</strong>{at === step ? ', the largest share.' : `; the largest share, ${fixed(top, 2)}, lies at hole ${at}.`}</FlowReadout>
  </FlowLab>;
}

const TURNS = 200;
export function FullRackLab() {
  const [waiting, setWaiting] = useState(6), [state, setState] = useState(newRack), [playing, setPlaying] = useState(false);
  const [box, seen] = useOnView(() => setPlaying(true));
  const go = s => (s.turn >= TURNS ? s : rackTurn(s, waiting, draws[s.turn]));
  useEffect(() => {
    if (!playing) return undefined;
    if (state.turn >= TURNS) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setState(go), state.turn < 12 ? 550 : 60);
    return () => clearTimeout(timer);
  }, [playing, state, waiting]);
  const restart = k => { seen.current = true; setWaiting(k); setState(newRack()); setPlaying(!calm()); };
  const row = (E, y, name, { holes, lost }, pointer) => { const w = (E - 4) / RING_HOLES; return <g><T x={2} y={y + 10} a="start" c={ink.text}>{name}</T><T x={E - 2} y={y + 10} a="end" c={lost ? ink.warn : ink.neutral}>{`lost ${lost}`}</T>
    {holes.map((slip, i) => <g key={i}><R x={2 + w * i} y={y + 17} w={w} h={24} c={ink.line} r={0} fill={slip === null ? ink.ground : ink.write} o={slip === null ? 1 : 0.35} />{slip !== null && <T x={2 + w * (i + 0.5)} y={y + 33} c={ink.text}>{slip}</T>}</g>)}
    {pointer !== undefined && <L c={ink.write} sw={2} p={[[2 + w * (pointer + 0.5), y + 57], [2 + w * (pointer + 0.5), y + 44]]} head={4.5} />}</g>; };
  return <FlowLab id="ntm-full-rack-lab" label="What if slips stay in the rack while new ones come?">
    <div ref={box}><Canvas label={`Turn ${state.turn}. Lost by the head that always moves on: ${state.ring.lost}. Lost with a list of free holes: ${state.free.lost}. Collected: ${state.collected}.`} height={112} fit max={340}>
      {E => <g>{row(E, 0, 'always the next hole', state.ring, state.place)}{row(E, 66, 'an empty hole', state.free)}</g>}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Slips waiting at a time" value={waiting} min={1} max={RING_HOLES} step={1} onChange={restart} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { seen.current = true; if (state.turn >= TURNS) restart(waiting); else setPlaying(!playing); }}>{playing ? 'Pause' : state.turn >= TURNS ? 'Play again' : 'Play'}</button><button type="button" disabled={state.turn >= TURNS} onClick={() => { seen.current = true; setPlaying(false); setState(go); }}>One turn</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">{state.turn} {state.turn === 1 ? 'slip has' : 'slips have'} come, {state.collected} {state.collected === 1 ? 'was' : 'were'} asked for. The walking head had overwritten <strong>{state.ring.lost}</strong> of those{state.collected ? ` (${fixed(100 * state.ring.lost / state.collected, 0)}%; in the long run ${fixed(100 * ringChance(waiting), 1)}%)` : ''}; the list of free holes <strong>{state.free.lost}</strong>.</FlowReadout>
  </FlowLab>;
}

export function TraceLab() {
  const runs = results.traceRuns, [id, setId] = useState(runs[0].id), [n, setN] = useState(10);
  const trace = results.traces.find(t => t.id === id && t.n === n), wrong = trace.right.filter(v => !v).length;
  return <FlowLab id="ntm-trace-lab" label="What are the failed runs doing?">
    <Canvas label={`${runs.find(r => r.id === id).name}, ${n} slips, 24 holes: ${n - wrong} of ${n} slips right.`} height={304} fit max={340}>{E => <Trace E={E} trace={trace} />}</Canvas>
    <FlowControls>
      <FlowChoice label="Run" options={runs.map(r => [r.id, r.name])} value={id} onChange={setId} />
      <FlowChoice label="Slips" options={[[10, '10'], [20, '20'], [30, '30']]} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout><strong>{n - wrong} of {n}</strong> slips come back entirely right.{n > 24 ? ' The rack has only 24 holes.' : ''}</FlowReadout>
    <Key items={traceKeys} />
  </FlowLab>;
}
export { WALK_HOLES };
