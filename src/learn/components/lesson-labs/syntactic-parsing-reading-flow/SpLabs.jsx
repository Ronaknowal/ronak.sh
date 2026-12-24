import { useState } from 'react';
import { flushSync } from 'react-dom';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, ink, num } from './SpShared.jsx';
import { ArcTable, SmallTree, StackRow } from './SpFigures.jsx';
import { act, actionsFor, allowed, arcTable, bestHeads, candidates, chooseAntecedent, extraPhrases, fillChart, loopWords, oneRoot, rankedTrees, reachable, reachesRoot, readings, sentence, softmax, startState, treeWords } from '../../../data/syntactic-parsing-model.js';

/* Labs of the parsing and coreference lesson. Every state is computed in the page. */

const base = ['Mia', 'spotted', 'the', 'otter'];

export function ChartLab() {
  const [phrases, setPhrases] = useState(1), [start, setStart] = useState(1);
  const words = [...base, ...extraPhrases.slice(0, phrases).flatMap(p => p.split(' '))];
  const { n, cell } = fillChart(words), whole = cell(0, n).S.count;
  const rows = Array.from({ length: n - 1 }, (_, i) => [i, Object.entries(cell(i, n))[0]]).filter(([, entry]) => entry);
  const change = v => { setPhrases(v); setStart(1); };
  // Opening a row closes the one above it. Keep the pressed button where it was on the screen.
  const toggle = (event, i) => {
    const button = event.currentTarget, before = button.getBoundingClientRect().top;
    flushSync(() => setStart(i === start ? null : i));
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' });
  };
  return <FlowLab id="synp-chart-lab" label="Where do the extra parses come from?">
    <p className="synp-sentence">{words.join(' ')}</p>
    <FlowControls><FlowSlider name="Phrases after “otter”" value={phrases} min={0} max={4} step={1} onChange={change} format={v => num(v)} /></FlowControls>
    <FlowReadout>The whole sentence of {num(n)} words has <strong>{num(whole)} {whole === 1 ? 'parse' : 'parses'}</strong>.</FlowReadout>
    <div className="synp-spans">{rows.map(([i, [label, v]]) => <div key={i} data-on={i === start || undefined}>
      <button type="button" aria-expanded={i === start} onClick={event => toggle(event, i)}><span>{words.slice(i).join(' ')}</span> <strong>{label}, {v.count} {v.count === 1 ? 'way' : 'ways'}</strong></button>
      {i === start && <ul>{v.ways.map(p => <li key={`${p.split}${p.left}`}>cut after “{words[p.split - 1]}”: <em>{p.left}</em> {cell(i, p.split)[p.left].count} × <em>{p.right}</em> {cell(p.split, n)[p.right].count} = {p.count}</li>)}</ul>}</div>)}</div>
  </FlowLab>;
}

export function StackLab() {
  const [done, setDone] = useState([]);
  let state = startState(sentence.length);
  for (const a of done) state = act(state, a);
  const legal = allowed(state), trees = reachable(state), verb = trees.has(readings.verb.heads.join()), noun = trees.has(readings.noun.heads.join()), finished = !legal.length;
  const status = verb && noun ? 'Both readings are still possible.' : verb ? 'Only “Mia used the binoculars” is still possible, not the other reading.' : noun ? 'Only “the otter had the binoculars” is still possible, not the other reading.' : 'Neither reading can be reached any more.';
  const built = state.heads.map((h, i) => (h === null ? null : `${['ROOT', ...sentence][h]} → ${sentence[i]}`)).filter(Boolean);
  return <FlowLab id="synp-stack-lab" label="Which action changes the meaning?">
    <Canvas label={`Stack: ${state.stack.map(i => ['ROOT', ...sentence][i]).join(', ')}. Buffer: ${state.buffer.map(i => sentence[i - 1]).join(', ') || 'empty'}.`} height={112} max={330}>{E => <StackRow stack={state.stack} buffer={state.buffer} E={E} />}</Canvas>
    <FlowControls>
      {['Shift', 'Left-Arc', 'Right-Arc'].map(a => <button key={a} type="button" disabled={!legal.includes(a)} onClick={() => setDone([...done, a])}>{a}</button>)}
      <button type="button" disabled={!done.length} onClick={() => setDone(done.slice(0, -1))}>Undo</button>
      <button type="button" onClick={() => setDone(actionsFor.verb.slice(0, 6))}>Go to step 7</button>
      <button type="button" disabled={!done.length} onClick={() => setDone([])}>Start again</button>
    </FlowControls>
    <FlowReadout>{finished ? <>Finished after {done.length} actions. {verb ? <strong>This is the reading “Mia used the binoculars”.</strong> : noun ? <strong>This is the reading “the otter had the binoculars”.</strong> : <strong>This tree is neither of the two readings.</strong>}</> : <>After {done.length} {done.length === 1 ? 'action' : 'actions'}, {num(trees.size)} finished {trees.size === 1 ? 'tree' : 'trees'} can still be reached. <strong>{status}</strong></>} Arcs so far: {built.length ? built.join(', ') : 'none'}.</FlowReadout>
  </FlowLab>;
}

export function TreeLab() {
  const [root, setRoot] = useState(6), [mia, setMia] = useState(7);
  const table = arcTable(root, mia), greedy = bestHeads(table), ranked = rankedTrees(table), best = ranked[0], tie = ranked[1].total === best.total;
  const good = oneRoot(greedy) && reachesRoot(greedy), loop = loopWords(greedy);
  const say = heads => heads.map((h, i) => `${treeWords[i + 1]} ← ${treeWords[h]}`).join(', ');
  return <FlowLab id="synp-tree-lab" label="When is the best head for every word not a tree?">
    <Canvas label={`Best heads: ${say(greedy)}. Best tree: ${say(best.heads)}, total ${best.total}.`} height={180} max={280}>
      {E => <g><ArcTable table={table} chosen={greedy} tree={best.heads} E={E} /><T x={2} y={118} a="start" c={ink.neutral}>best tree</T><SmallTree heads={best.heads} E={E} y={164} /></g>}
    </Canvas>
    <Key items={[{ name: 'best head of each word on its own', line: true, c: ink.learned, dash: '4 3' }, { name: 'arcs of the best tree', line: true, c: ink.text }]} />
    <FlowControls>
      <FlowSlider name="Score of ROOT → spotted" value={root} min={0} max={10} step={1} onChange={setRoot} format={v => num(v)} />
      <FlowSlider name="Score of Mia → spotted" value={mia} min={0} max={10} step={1} onChange={setMia} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>{good ? 'The best heads already form a tree.' : loop.length ? `The best heads form a loop between ${loop.map(w => treeWords[w]).join(' and ')}.` : 'The best heads do not form a tree with one root.'} Best of all trees with one root: <strong>{say(best.heads)}</strong>, total <strong>{num(best.total)}</strong>. {tie ? 'Another tree has the same total, so the scores do not decide between them.' : `The next best has ${num(ranked[1].total)}.`}</FlowReadout>
  </FlowLab>;
}

export function AntecedentLab() {
  const [drawer, setDrawer] = useState(0.4), [melon, setMelon] = useState(2.1), [rule, setRule] = useState('nearest');
  const list = [candidates[0], { ...candidates[1], score: melon }, { ...candidates[2], score: drawer }], scores = list.map(c => c.score), share = softmax([0, ...scores]), picked = chooseAntecedent(scores, rule);
  const reach = 4;
  return <FlowLab id="synp-antecedent-lab" label="Does the nearest or the best candidate win?">
    <Canvas label={`Scores for It: ${list.map(c => `${c.name} ${num(c.score)}`).join(', ')}. Chosen: ${picked === null ? 'no antecedent' : list[picked].name}.`} height={98} max={300}>
      {E => { const x0 = 66 + (E - 74) / 2, k = (E - 74) / 2 / reach; return <g>
        <T x={x0} y={11} c={ink.muted}>0</T><L plain c={ink.axis} p={[[x0, 15], [x0, 94]]} />
        {list.map((c, i) => { const y = 20 + i * 26, on = picked === i; return <g key={c.name}>
          <T x={60} y={y + 12} a="end" c={ink[c.entity]} b={on}>{c.name}</T>
          <R x={Math.min(x0, x0 + c.score * k)} y={y + 1} w={Math.max(1, Math.abs(c.score) * k)} h={15} r={0} c={on ? ink.text : ink.score} sw={on ? 2.4 : 1.2} fill={ink.score} o={0.35} />
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Rule" options={[['nearest', 'nearest above 0'], ['best', 'highest, or none']]} value={rule} onChange={setRule} />
      <FlowSlider name="Score of “a drawer”" value={drawer} min={-3} max={3} step={0.1} onChange={setDrawer} format={v => num(v, 1)} />
      <FlowSlider name="Score of “a melon”" value={melon} min={-3} max={3} step={0.1} onChange={setMelon} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout><strong>{picked === null ? '“It” starts a new entity.' : `“It” joins ${list[picked].name}.`}</strong> {rule === 'best' ? <>Shares: none {Math.round(share[0] * 100)}%, {list.map((c, i) => `${c.name} ${Math.round(share[i + 1] * 100)}%`).join(', ')}.</> : <>Read backwards from “It”, the first candidate above 0 is taken, whatever stands before it.</>}</FlowReadout>
  </FlowLab>;
}
