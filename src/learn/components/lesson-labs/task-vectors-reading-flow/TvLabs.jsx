import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './TvShared.jsx';
import { METHODS, median, plot, short } from './TvFigures.jsx';
import results from '../../../data/task-vectors-results.js';
import { NOTE, TOWN_A, TOWN_B, Y, arrowFare, fare, machines, ridgePrices, run, stepPath, tokens } from '../../../data/task-vectors-model.js';

/* Labs of the lesson Task Vectors & Gradient Descent in Transformers. */

// ------------------------------------------------------------------ one step
const RECEIPTS = [[1, 0, 2], [0, 1, -1], [1, 1, 1.6]], TRUE = [2, -1], RIDE = [2, 1];
export function StepLab() {
  const [on, setOn] = useState([true, true, false]), [size, setSize] = useState(1), [J, setJ] = useState(1);
  const used = RECEIPTS.filter((_, i) => on[i]), path = stepPath(used, size, J), now = path[path.length - 1];
  const best = ridgePrices(used, 0), pulled = ridgePrices(used, 0.25);
  return <FlowLab id="tvg-step-lab" label="Where do gradient steps take the prices?">
    <Canvas label={`${used.length} receipts, ${J} steps of size ${fixed(size, 2)}. Prices now ${fixed(now[0], 2)} and ${fixed(now[1], 2)}. Least squares ${fixed(best[0], 2)} and ${fixed(best[1], 2)}, ridge ${fixed(pulled[0], 2)} and ${fixed(pulled[1], 2)}, the town’s prices 2 and minus 1.`} height={182} fit max={330}>
      {E => { const b = plot({ x0: 34, x1: E - 8, y0: 14, y1: 148, xs: [-0.5, 2.8], ys: [-1.5, 1.9] }); return <g>
        <T x={2} y={10} a="start">price of standing time</T><T x={E - 4} y={178} a="end">price of distance</T>
        <L plain c={ink.axis} p={[[b.x(-0.5), b.y(0)], [b.x(2.8), b.y(0)]]} /><L plain c={ink.axis} p={[[b.x(0), b.y(-1.5)], [b.x(0), b.y(1.9)]]} />
        {[1, 2].map(v => <T key={v} x={b.x(v)} y={b.y(-1.5) + 11}>{v}</T>)}{[-1, 1].map(v => <T key={v} x={b.x(-0.5) + 2} y={b.y(v) + 3.5} a="start">{v < 0 ? '−1' : '1'}</T>)}
        {path.length > 1 && <L plain c={ink.step} sw={1.8} p={path.map(([u, v]) => [b.x(u), b.y(v)])} />}
        {path.slice(1, -1).map(([u, v], i) => <Mark key={i} x={b.x(u)} y={b.y(v)} c={ink.step} size={2.2} />)}
        <Mark x={b.x(0)} y={b.y(0)} c={ink.neutral} hollow /><Mark x={b.x(TRUE[0])} y={b.y(TRUE[1])} shape="diamond" c={ink.note} />
        <Mark x={b.x(best[0])} y={b.y(best[1])} shape="triangle" c={ink.muted} hollow /><Mark x={b.x(pulled[0])} y={b.y(pulled[1])} shape="square" c={ink.limit} size={4} />
        <Mark x={b.x(now[0])} y={b.y(now[1])} c={ink.step} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'start', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'after the steps', shape: 'circle', c: ink.step }, { name: 'least squares', shape: 'triangle', c: ink.muted, hollow: true }, { name: 'ridge', shape: 'square', c: ink.limit }, { name: 'the town’s prices', shape: 'diamond', c: ink.note }]} />
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Receipts in use"><span className="flow-choice-label">Receipts</span>
        {RECEIPTS.map(([a, c, y], i) => <button key={i} type="button" aria-pressed={on[i]} onClick={() => setOn(on.map((v, k) => (k === i ? !v : v)))}>{`(${a}, ${c}) cost ${short(y)}`}</button>)}</div>
      <FlowSlider name="Step size" value={size} min={0.05} max={1} step={0.05} onChange={setSize} format={v => fixed(v, 2)} />
      <FlowSlider name="Steps" value={J} min={1} max={12} step={1} onChange={setJ} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>{used.length === 0 ? <>Without receipts every step stays at <strong>(0, 0)</strong>, the average town.</> : <>After {J} {J === 1 ? 'step' : 'steps'} the prices are <strong>({fixed(now[0], 2)}, {fixed(now[1], 2)})</strong>. A ride of (2, 1) then costs <strong>{fixed(fare(now, RIDE), 2)}</strong>; with least squares {fixed(fare(best, RIDE), 2)}, with ridge {fixed(fare(pulled, RIDE), 2)}, at the town’s real prices 3.{on[2] ? ' The third receipt carries a slip of 0.6, so fitting all receipts exactly is not the same as finding the town’s prices.' : ''}</>}</FlowReadout>
  </FlowLab>;
}

// ------------------------------------------------------------------ three machines and a swap
const NAMES = [['in place', 'in place'], ['note at the arrow', 'note at the arrow'], ['note at the asked ride', 'note at the ride']];
const WHAT = [['none', 'nothing'], ['arrow', 'arrow'], ['ride', 'asked ride'], ['slots', 'note slots of the ride']];
export function MachinesLab() {
  const [name, setName] = useState('note at the arrow'), [what, setWhat] = useState('arrow'), [after, setAfter] = useState(1);
  const blocks = machines[name](1, 2), n = blocks.length, at = Math.min(after, n);
  const prompt = town => tokens(town.receipts, town.ride), source = run(prompt(TOWN_A), blocks);
  const token = what === 'arrow' ? 1 : 2, state = source[at][source[at].length - token];
  const swap = what === 'none' ? null : { after: at, token, state, slots: what === 'slots' ? NOTE : null };
  const states = run(prompt(TOWN_B), blocks, swap), out = arrowFare(states);
  const plain = (receipts, ride) => arrowFare(run(tokens(receipts, ride), blocks));
  const cands = [['A’s prices on B’s ride: the tariff moved', plain(TOWN_A.receipts, TOWN_B.ride)], ['B’s prices on B’s ride: nothing moved', plain(TOWN_B.receipts, TOWN_B.ride)], ['A’s prices on A’s ride: the fare moved', plain(TOWN_A.receipts, TOWN_A.ride)], ['B’s prices on A’s ride: only the ride moved', plain(TOWN_B.receipts, TOWN_A.ride)]];
  const hit = cands.find(([, v]) => Math.abs(v - out) < 1e-9);
  const cell = z => { const note = z[NOTE[0]] || z[NOTE[1]]; return [short(z[Y]), note ? [short(z[NOTE[0]]), short(z[NOTE[1]])] : ['·']]; };
  return <FlowLab id="tvg-machines-lab" label="Which swap moves the tariff in which machine?">
    <Canvas label={`Machine ${name}, town B’s prompt. ${what === 'none' ? 'Nothing is swapped.' : `Swapped in from town A after block ${at}: ${WHAT.find(([k]) => k === what)[1]}.`} The arrow says ${short(out)}.`} height={142} fit max={330}>
      {E => { const x0 = 62, w = (E - x0 - 2) / 4; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>town B</T><T x={x0 + w * (n + 1) / 2 + w * 0.5} y={24} c={ink.muted}>after block</T>
        {['start', '1', '2', '3'].slice(0, n + 1).map((h, i) => <T key={h} x={x0 + w * (i + 0.5)} y={11} c={ink.muted}>{h}</T>)}
        {[['ride', 2], ['arrow', 1]].map(([rowName, back], r) => <g key={rowName}>
          <T x={2} y={34 + 56 * r} a="start" c={ink.text}>{rowName}</T><T x={2} y={48 + 56 * r} a="start" c={ink.muted}>slot</T><T x={2} y={62 + 56 * r} a="start" c={ink.muted}>note</T>
          {states.map((Z, i) => { const [slot, note] = cell(Z[Z.length - back]), swapped = swap && i === at && back === token; return <g key={i}>
            {swapped && <R x={x0 + w * i + 2} y={36 + 56 * r} w={w - 4} h={42} c={ink.note} sw={2} />}
            <T x={x0 + w * (i + 0.5)} y={48 + 56 * r} c={back === 1 && i === n ? ink.fare : ink.neutral} b={back === 1 && i === n}>{slot}</T>
            {note.map((v, k) => <T key={k} x={x0 + w * (i + 0.5)} y={62 + 12 * k + 56 * r} c={ink.note}>{v}</T>)}</g>; })}</g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Machine" options={NAMES} value={name} onChange={v => { setName(v); if (v !== 'note at the asked ride' && what === 'slots') setWhat('ride'); }} />
      <FlowChoice label="Swap in from town A" options={name === 'note at the asked ride' ? WHAT : WHAT.slice(0, 3)} value={what} onChange={setWhat} />
      <FlowChoice label="After block" options={blocks.map((_, i) => [i + 1, String(i + 1)])} value={at} onChange={setAfter} />
    </FlowControls>
    <FlowReadout>The arrow says <strong>{short(out)}</strong>. {hit ? <>That is {hit[0]}.</> : 'That is none of the four candidates.'} (The four are {cands.map(([, v]) => short(v)).join(', ')}.)</FlowReadout>
  </FlowLab>;
}

// ------------------------------------------------------------------ how many receipts
const ROWS = [['say 0', 'say 0'], ['nearest receipt', 'nearest receipt'], ['one step', 'one step'], ['four steps of one size', 'four steps, one size'], ['four steps, one set of sizes for every K', 'four steps, one set for all K'], ['four steps, each its own size', 'four steps, own sizes'], ['conjugate gradient, 2 steps', 'conjugate gradient, 2 steps'], ['ridge, known noise (the limit)', 'ridge (the limit)']];
export function ReceiptsLab() {
  const [i, setI] = useState(5), K = results.K[i], N = String(results.N), nets = results.share[K][N], free = nets.slice(0, 5), first = nets.slice(5, 10), top = 1.1;
  const tone = key => (key.startsWith('ridge') ? ink.limit : key.includes('step') ? ink.step : ink.muted);
  return <FlowLab id="tvg-receipts-lab" label="Who is ahead with how many receipts?">
    <Canvas label={`${K} receipts. ${ROWS.map(([key, name]) => `${name} ${fixed(results.rivals[K][key], 3)}`).join(', ')}. Free networks ${fixed(Math.min(...free), 3)} to ${fixed(Math.max(...free), 3)}, read-first networks ${fixed(Math.min(...first), 3)} to ${fixed(Math.max(...first), 3)}.`} height={22 * (ROWS.length + 2) + 8} fit max={340}>
      {E => { const x0 = 4, w = E - 50, x = v => x0 + w * Math.min(v, top) / top; return <g>
        {ROWS.map(([key, name], r) => { const v = results.rivals[K][key], y = 22 * r; return <g key={key}><T x={2} y={y + 10} a="start">{name}</T><R x={x0} y={y + 13} w={x(v) - x0} h={6} c="none" r={0} fill={tone(key)} /><T x={x(v) + 4} y={y + 20} a="start" c={ink.text}>{v > top ? `${fixed(v, 2)} →` : fixed(v, 3)}</T></g>; })}
        {[['free network, 5 seeds', free, 'circle', ink.text, false], ['read-first network, 5 seeds', first, 'square', ink.note, true]].map(([name, values, shape, c, hollow], r) => { const y = 22 * (ROWS.length + r); return <g key={name}>
          <T x={2} y={y + 10} a="start">{name}</T><L plain c={ink.axis} p={[[x0, y + 16], [x0 + w, y + 16]]} />{values.map((v, s) => <Mark key={s} x={x(v)} y={y + 16} shape={shape} c={c} size={2.8} hollow={hollow} />)}
          <T x={E - 2} y={y + 20} a="end" c={ink.text}>{fixed(median(values), 3)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Receipts K" value={i} min={0} max={results.K.length - 1} step={1} onChange={setI} format={v => String(results.K[v])} /></FlowControls>
    <FlowReadout>With <strong>{K}</strong> receipts the free networks leave <strong>{fixed(median(free), 3)}</strong> (median of five), four steps with their own sizes {fixed(results.rivals[K]['four steps, each its own size'], 3)}, ridge {fixed(results.rivals[K]['ridge, known noise (the limit)'], 3)}.{K === 16 ? ' No network was trained with more than 12 receipts.' : ''}</FlowReadout>
  </FlowLab>;
}

// ------------------------------------------------------------------ swaps in the trained networks
const TESTS = [['arrow | no receipts', 'arrow, into a prompt without receipts'], ['arrow | town B', 'arrow, into town B’s prompt'], ['asked ride | town B', 'asked ride, into town B’s prompt']];
const CANDS = [['tariff', 'tariff', ink.note], ['nothing', 'nothing', ink.muted], ['fare', 'fare', ink.fare], ['other', 'B’s prices, A’s ride', ink.step]];
export function SwapLab() {
  const [kind, setKind] = useState('free'), [test, setTest] = useState('arrow | no receipts'), [block, setBlock] = useState(2);
  const rows = results.swap[String(results.N)][kind].tests[test][block], shown = CANDS.filter(([key]) => rows[key]);
  return <FlowLab id="tvg-swap-lab" label="What moves when a state is swapped in a trained network?">
    <Canvas label={`${kind === 'free' ? 'Free' : 'Read-first'} networks, ${TESTS.find(([k]) => k === test)[1]}, after block ${block}. ${shown.map(([key, name]) => `${name} ${fixed(rows[key].median, 2)}`).join(', ')}; R squared ${fixed(rows.r2.median, 2)}.`} height={26 * shown.length + 30} fit max={340}>
      {E => { const x0 = 108, w = E - x0 - 44, x = v => x0 + w * (Math.max(-0.1, Math.min(1.1, v)) + 0.1) / 1.2; return <g>
        {[0, 1].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} dash="2 4" p={[[x(v), 2], [x(v), 26 * shown.length + 4]]} /><T x={x(v)} y={26 * shown.length + 17} c={ink.muted}>{v}</T></g>)}
        {shown.map(([key, name, c], r) => { const v = rows[key]; return <g key={key}><T x={2} y={26 * r + 17} a="start" c={c}>{key === 'other' ? 'B on A’s ride' : name}</T>
          <L plain c={c} sw={5} p={[[x(0), 26 * r + 13], [x(v.median), 26 * r + 13]]} />{v.each.map((e, s) => <Mark key={s} x={x(e)} y={26 * r + 13} c={ink.text} size={2.2} hollow />)}
          <T x={E - 2} y={26 * r + 17} a="end" c={ink.text}>{fixed(v.median, 2)}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'median of five networks', line: true, c: ink.neutral }, { name: 'each network', shape: 'circle', c: ink.text, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Networks" options={[['free', 'free'], ['read_first', 'read-first']]} value={kind} onChange={setKind} />
      <FlowChoice label="Swap in from town A" options={TESTS.map(([k, n]) => [k, n])} value={test} onChange={setTest} />
      <FlowSlider name="After block" value={block} min={0} max={4} step={1} onChange={setBlock} format={v => (v ? String(v) : '0 (the embedding)')} />
    </FlowControls>
    <FlowReadout>Weights of the fit: {shown.map(([key, name], r) => <span key={key}>{r ? ', ' : ''}{key === 'other' ? 'B’s prices on A’s ride' : name} <strong>{fixed(rows[key].median, 2)}</strong></span>)}. {rows.r2.median < 0 ? <>The fit explains none of the swapped output (R², median, <strong>below 0</strong>)</> : <>The fit explains <strong>{fixed(rows.r2.median, 2)}</strong> of the swapped output (R², median)</>}{rows.r2.median < 0.5 ? '; with so little explained, the weights say little' : ''}. The output is {fixed(rows.size.median, 2)} times as large as an ordinary fare.</FlowReadout>
  </FlowLab>;
}
