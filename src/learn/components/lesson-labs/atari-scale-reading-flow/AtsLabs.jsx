import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, ink, num } from './AtsShared.jsx';
import { AGENTS, Building, GAME_KEY, GamesPlot, SCORES, f2 } from './AtsFigures.jsx';
import { CHANGES, SUMMARIES, WINDOW, WINGS, meanError, memoryLines } from '../../../data/atari-scale-models.js';
import { WALKS } from '../../../data/atari-scale-results.js';

/* ------------------------------------------------------------ section 4 */

export function MemoryLab() {
  const [change, setChange] = useState('small'), [carry, setCarry] = useState(0.95), [lead, setLead] = useState(10);
  const lines = useMemo(() => memoryLines(change, carry, lead), [change, carry, lead]);
  const zero = meanError('zero', change, carry, lead), stored = meanError('stored', change, carry, lead);
  const styles = { truth: ['true memory', ink.point, undefined], zero: ['zero start', ink.violet, '5 4'], stored: ['stored start', ink.amber, undefined] };
  const top = Math.max(1.2, ...Object.values(lines).flat().map(Math.abs)) * 1.05;
  return <FlowLab id="ats-memory-lab" label="How long must the lead-in be?">
    <Canvas label={`Memory along a lead-in of ${lead} steps. At the first trained step the true memory is ${f2(lines.truth[lead])}, after a zero start ${f2(lines.zero[lead])}, after a stored start ${f2(lines.stored[lead])}.`} max={440} height={196}>
      {E => { const x0 = 26, X = i => x0 + 8 + ((WINDOW - lead + i) / WINDOW) * (E - x0 - 22), Y = v => 88 - (v / top) * 68;
        return <g>{[-Math.floor(top), 0, Math.floor(top)].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash={v ? '2 4' : undefined} p={[[x0, Y(v)], [E - 4, Y(v)]]} /><T x={x0 - 4} y={Y(v) + 3.6} a="end">{num(v)}</T></g>)}
          <L plain c={ink.blue} sw={1.6} p={[[X(lead), 18], [X(lead), 158]]} />
          {['zero', 'stored', 'truth'].map(name => <g key={name}>{lead > 0 && <L plain c={styles[name][1]} dash={styles[name][2]} sw={name === 'truth' ? 2.8 : 2.2} p={lines[name].map((v, i) => [X(i), Y(v)])} />}<Mark x={X(lead)} y={Y(lines[name][lead])} size={name === 'truth' ? 3.4 : 4.4} shape={{ zero: 'square', stored: 'diamond', truth: 'circle' }[name]} c={styles[name][1]} hollow={name !== 'truth'} /></g>)}
          {[40, 20, 0].map((s, i) => <T key={s} x={X(lead - s)} y={171} a={i === 2 ? 'end' : 'middle'}>{s}</T>)}<T x={2} y={10} a="start">memory</T><T x={E - 4} y={10} a="end" c={ink.blue}>training begins</T><T x={(x0 + E) / 2} y={190}>steps before the first trained step</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Weights since the piece was stored" options={Object.entries(CHANGES)} value={change} onChange={setChange} />
      <FlowSlider name="Lead-in, steps" value={lead} min={0} max={WINDOW} step={1} onChange={setLead} />
      <FlowSlider name="Carry" value={carry} min={0.8} max={0.99} step={0.01} onChange={setCarry} format={f2} />
    </FlowControls>
    <Key items={[{ name: 'true memory', shape: 'circle', c: ink.point }, { name: 'zero start', shape: 'square', c: ink.violet, hollow: true }, { name: 'stored start', shape: 'diamond', c: ink.amber, hollow: true }]} />
    <FlowReadout>The lines show one stream. Averaged over all streams, the error when training begins is <strong>{f2(zero)}</strong> after a zero start and <strong>{f2(stored)}</strong> after a stored start, in units of the memory’s own spread. {stored < 0.005 && change !== 'none' && lead > 0 ? 'The stored error is not exactly 0, only too small to print.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const KINDS = { tonight: 'new tonight', lifetime: 'new in my life', product: 'product' };
const count = rooms => rooms.reduce((n, r) => ({ ...n, [r]: (n[r] || 0) + 1 }), {});
export function NightsLab() {
  const [kind, setKind] = useState('tonight'), [night, setNight] = useState(1);
  const walk = WALKS[kind][night - 1], steps = count(walk.slice(1)), before = new Set(WALKS[kind].slice(0, night).flat());
  const different = new Set(walk).size, wing = WINGS.map((w, i) => (walk.some(r => w.includes(r)) ? ['short', 'middle', 'long'][i] : null)).filter(Boolean);
  return <FlowLab id="ats-nights-lab" label="Where does the clerk walk on night n?">
    <Canvas label={`Night ${night} with the bonus ${KINDS[kind]}. The walk: ${walk.map(r => (r ? `room ${r}` : 'desk')).join(', ')}. ${before.size} of 14 rooms seen so far.`} max={300} height={116}>{E => <Building E={E} steps={steps} ever={before} last={walk[8]} />}</Canvas>
    <FlowControls>
      <FlowChoice label="Bonus" options={Object.entries(KINDS)} value={kind} onChange={setKind} />
      <FlowSlider name="Night" value={night} min={1} max={60} step={1} onChange={setNight} />
    </FlowControls>
    <Key items={[{ name: 'number: steps spent there tonight', shape: 'square', c: ink.blue }, { name: 'seen, tonight or before', shape: 'square', c: ink.amber, hollow: true }, { name: '? never seen', shape: 'square', c: ink.axis, hollow: true }, { name: 'thick frame: where the night ends', shape: 'square', c: ink.point, hollow: true }]} />
    <FlowReadout>Night {night}: <strong>{different}</strong> different rooms, the desk included{wing.length ? `, in the ${wing.join(' and the ')} wing` : ''}. So far <strong>{before.size} of 14</strong> rooms have been seen.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10 */

const HOW = { mean: 'mean', median: 'median', middle: 'middle half', capped: 'capped mean' };
export function RankingLab() {
  const [how, setHow] = useState('capped'), [power, setPower] = useState(2), cap = 10 ** power;
  const totals = Object.fromEntries(Object.keys(AGENTS).map(a => [a, SUMMARIES[how](SCORES[a], cap)]));
  const [first, second] = totals.agent57 > totals.muzero ? ['agent57', 'muzero'] : ['muzero', 'agent57'];
  const show = v => Math.round(v * 10) / 10, print = v => show(v).toLocaleString('en-US', { minimumFractionDigits: 1 });
  return <FlowLab id="ats-ranking-lab" label="Which program comes first?">
    <Canvas label={`All 57 scores of both programs. ${HOW[how]}: Agent57 ${print(totals.agent57)}, MuZero ${print(totals.muzero)}.`} max={440} height={196}>{E => <GamesPlot E={E} height={196} marks={totals} cap={how === 'capped' ? cap : undefined} />}</Canvas>
    <FlowControls>
      <FlowChoice label="One number for 57 games" options={Object.entries(HOW)} value={how} onChange={setHow} />
      {how === 'capped' && <FlowSlider name="Cap, % of human" value={power} min={1.4} max={5} step={0.02} onChange={setPower} format={v => Math.round(10 ** v).toLocaleString('en-US')} />}
    </FlowControls>
    <Key items={[...GAME_KEY.filter((_, i) => i !== 1), ...(how === 'capped' ? [{ name: 'lighter ground: above the cap', shape: 'square', c: ink.axis }] : []), { name: 'short stroke with a dotted line: the summary', line: true, c: ink.neutral }]} />
    <FlowReadout><strong>{AGENTS[first].name}</strong> is first with {print(totals[first])}%, {AGENTS[second].name} has {print(totals[second])}%.{how === 'capped' ? ` Everything above ${Math.round(cap).toLocaleString('en-US')}% counts as ${Math.round(cap).toLocaleString('en-US')}%, everything below 0 as 0.` : ''}</FlowReadout>
  </FlowLab>;
}
