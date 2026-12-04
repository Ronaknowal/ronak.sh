import { useId, useState } from 'react';
import { HEAP_SAMPLE, HEAP_RAW_SAMPLE, TOP_K_SAMPLE, heapOperationTrace, heapViolations, topKStreamTrace, parseHeapKey, buildTrie, trieWords, trieOperationTrace, parseTrieWords, parseTrieQuery, TRIE_SAMPLE } from '../../data/heap-trie-models.js';
import { HEAP_DRAW_LIMIT, HEAP_BOX, heapTreeGeometry, buildTreeGeometry, trieTreeGeometry } from './heap-trie-geometry.js';
import './heap-trie-labs.css';

const wordLabel = word => word === '' ? 'ε' : word;
// SVGs keep their natural size at a 16 px text size and grow with the reader's text size until the column limits them.
const svgSize = width => ({ maxWidth: `${width / 16}em` });
const TRIE_WORD_LIMIT = 6,
  TRIE_LETTER_LIMIT = 5;

/** A lab sits inline in the reading flow. Its title stays as the section's accessible name only;
 * the lesson prose states the question just before it. */
function Investigation({ name, title, children }) {
  const id = useId();
  return <section className="heap-trie-lab" data-lab={name} data-live-exploration="" aria-labelledby={id}><h3 id={id} className="heap-trie-hidden">{title}</h3>{children}</section>;
}
function Stepper({ trace, step, setStep, reset }) {
  return <div className="heap-trie-steps"><button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>Back</button><span>Step {step + 1} of {trace.length}</span><button type="button" onClick={() => setStep(step + 1)} disabled={step === trace.length - 1}>Next step</button><button type="button" onClick={reset}>Reset</button></div>;
}
function Feedback({ state }) {
  return <p className="heap-trie-feedback" role="status"><strong>{state.phase}.</strong> {state.note}</p>;
}

function HeapPicture({ values, activeIndices = [], comparedIndices = [], swappedIndices = [], movingIndex = null, subLabel = index => `i = ${index}`, label }) {
  const geometry = heapTreeGeometry(values),
    active = new Set(activeIndices),
    compared = new Set(comparedIndices),
    swapped = new Set(swappedIndices);
  const stateClass = index => `${active.has(index) ? ' is-active' : ''}${compared.has(index) ? ' is-compared' : ''}${swapped.has(index) ? ' is-swapped' : ''}${movingIndex === index ? ' is-moving' : ''}`;
  const description = geometry.nodes.map(node => `${subLabel(node.index)} stores ${node.value}; parent ${node.index === 0 ? 'none' : Math.floor((node.index - 1) / 2)}`).join('; ');
  return <div className="heap-array-tree">
    <ol className="heap-array-strip" aria-label={`${label} as an array`}>{values.map((value, index) => <li key={index} className={stateClass(index).trim()}><small>{subLabel(index)}</small><strong>{value}</strong></li>)}{!values.length && <li className="heap-array-empty">[ ] empty array</li>}</ol>
    <svg className="heap-trie-svg" style={svgSize(geometry.width)} viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="img" aria-label={values.length ? `${label} as a complete tree. ${description}` : `${label}: empty, no root`}>
      {geometry.edges.map(edge => <line key={edge.child} className={active.has(edge.parent) && active.has(edge.child) ? 'heap-edge is-active' : 'heap-edge'} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} />)}
      {geometry.nodes.map(node => <g key={node.index} className={`heap-node${stateClass(node.index)}`}>
        <rect x={node.x - HEAP_BOX.width / 2} y={node.y - HEAP_BOX.height / 2} width={HEAP_BOX.width} height={HEAP_BOX.height} rx="6" />
        <text className="heap-node-value" x={node.x} y={node.y + 3} textAnchor="middle">{node.value}</text>
        <text className="heap-node-index" x={node.x} y={node.y + 21} textAnchor="middle">{subLabel(node.index)}</text>
      </g>)}
      {!values.length && <text className="heap-empty-root" x={geometry.width / 2} y="46" textAnchor="middle">root: ⊥ (empty)</text>}
    </svg>
  </div>;
}

export function HeapOperationsLab() {
  const [trace, setTrace] = useState(() => heapOperationTrace()),
    [step, setStep] = useState(0),
    [operation, setOperation] = useState('push'),
    [keyText, setKeyText] = useState('3'),
    [error, setError] = useState('');
  const state = trace[step],
    finished = trace.at(-1),
    violations = heapViolations(state.heap);
  const start = next => {
    setTrace(next);
    setStep(0);
    setError('');
  };
  const run = event => {
    event.preventDefault();
    if (operation === 'build') return start(heapOperationTrace(HEAP_RAW_SAMPLE, 'build'));
    if (operation === 'pop') return start(heapOperationTrace(finished.heap, 'pop'));
    const parsed = parseHeapKey(keyText);
    if (!parsed.valid) return setError(parsed.error);
    if (finished.heap.length >= HEAP_DRAW_LIMIT) return setError(`This drawing holds ${HEAP_DRAW_LIMIT} positions, three full levels. Pop the minimum first.`);
    start(heapOperationTrace(finished.heap, 'push', parsed.key));
  };
  return <Investigation name="heap-operations" title="Heap lab: repair one path after a push or pop">
    <HeapPicture values={state.heap} label="Heap" {...state} />
    <p className="heap-trie-legend">Blue fill follows the value being repaired. Amber outlines mark this step's positions: dashed means compared, thick means just swapped.</p>
    <Stepper trace={trace} step={step} setStep={setStep} reset={() => start(heapOperationTrace())} />
    <form className="heap-trie-controls" onSubmit={run}>
      <label>Next operation<select value={operation} onChange={event => setOperation(event.target.value)}><option value="push">Push a value</option><option value="pop">Pop the minimum</option><option value="build">Build from 7, 2, 9, 1, 5</option></select></label>
      {operation === 'push' && <label>Value<input inputMode="numeric" size="4" value={keyText} onChange={event => setKeyText(event.target.value)} /></label>}
      <button type="submit">Run on the finished heap</button>
    </form>
    {error && <p className="heap-trie-error" role="alert">{error} The current trace was kept.</p>}
    <Feedback state={state} />
    <p className="heap-trie-metrics"><span>{state.heap.length} {state.heap.length === 1 ? 'entry' : 'entries'}</span><span>{state.comparisonCount} {state.comparisonCount === 1 ? 'comparison' : 'comparisons'}</span><span>{state.swapCount} {state.swapCount === 1 ? 'swap' : 'swaps'}</span>{state.popped !== null && <span>returned minimum {state.popped}</span>}</p>
    <p className={violations.length ? 'heap-trie-warning' : 'heap-trie-valid'}>{violations.length ? `Order still needs repair at ${violations.map(edge => `${edge.parent} → ${edge.child}`).join(', ')}.` : 'Every parent is ≤ each existing child.'}</p>
  </Investigation>;
}

export function TopKStreamLab() {
  const [k, setK] = useState(3),
    [trace, setTrace] = useState(() => topKStreamTrace()),
    [step, setStep] = useState(0);
  const state = trace[step],
    retained = new Set(state.heap.map(entry => entry.sourceIndex)),
    discarded = new Set(state.discarded.map(entry => entry.sourceIndex)),
    currentIndex = state.current?.sourceIndex ?? null,
    movingIndex = currentIndex === null ? null : state.heap.findIndex(entry => entry.sourceIndex === currentIndex);
  const chooseK = value => {
    setK(value);
    setTrace(topKStreamTrace(TOP_K_SAMPLE, value));
    setStep(0);
  };
  const status = index => retained.has(index) ? 'kept' : discarded.has(index) ? 'discarded' : currentIndex === index ? 'candidate' : 'unread';
  return <Investigation name="top-k-stream" title="Top-k lab: the smallest retained value guards the largest k">
    <ol className="top-k-stream-ribbon" aria-label="Stream occurrences and decisions">{state.stream.map((value, index) => <li key={index} className={`is-${status(index)}${currentIndex === index ? ' is-current' : ''}`}><small>#{index + 1}</small><strong>{value}</strong><span>{{ kept: 'kept', discarded: 'out', candidate: 'now', unread: '—' }[status(index)]}</span></li>)}</ol>
    <HeapPicture values={state.heap.map(entry => entry.value)} label="Retained occurrences heap" activeIndices={state.processed >= state.k ? [0] : []} movingIndex={movingIndex >= 0 ? movingIndex : null} subLabel={index => `#${state.heap[index].sourceIndex + 1}`} />
    <p className="heap-trie-legend">The ribbon is the stream in arrival order: kept, out (discarded), now (being read) or — (not yet read). The heap holds the retained occurrences, labelled by arrival number. Blue follows the occurrence being read. The amber root is the kth‑largest boundary once k values have arrived.</p>
    <div className="heap-trie-controls"><label>k<select value={k} onChange={event => chooseK(Number(event.target.value))}>{[1, 2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value}</option>)}</select></label><Stepper trace={trace} step={step} setStep={setStep} reset={() => chooseK(3)} /></div>
    <p className="top-k-boundary"><span>kth‑largest boundary</span> <strong>{state.kth === null ? '—' : state.kth}</strong> <small>{state.processed < state.k ? `${state.k - state.processed} more occurrence${state.k - state.processed === 1 ? '' : 's'} needed before a kth‑largest value exists.` : 'A larger candidate replaces this root; a smaller or equal one is discarded.'}</small></p>
    <Feedback state={state} />
  </Investigation>;
}

function TriePicture({ trie, state = {}, label, removedPrefixes = [] }) {
  const geometry = trieTreeGeometry(trie, wordLabel),
    visited = new Set(state.visitedIds || []),
    markerId = useId();
  const description = geometry.nodes.map(node => `prefix ${wordLabel(node.prefix)}, ${node.terminal ? 'stored word' : 'not stored'}, children ${Object.keys(node.children).sort().join(', ') || 'none'}`).join('; ');
  const words = trieWords(trie);
  return <div className="trie-picture">
    <svg className="heap-trie-svg" style={svgSize(geometry.width)} viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="img" aria-label={`${label}. ${description}`}>
      <defs><marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" className="trie-arrowhead" /></marker></defs>
      {geometry.edges.map(edge => {
        const onPath = visited.has(edge.fromId) && visited.has(edge.toId),
          active = state.edge?.fromId === edge.fromId && state.edge?.toId === edge.toId;
        return <line key={edge.toId} className={`trie-edge${onPath ? ' is-path' : ''}${active ? ' is-active' : ''}`} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} markerEnd={`url(#${markerId})`} />;
      })}
      {geometry.nodes.map(node => <g key={node.id} className={`trie-node${visited.has(node.id) ? ' is-path' : ''}${state.activeId === node.id ? ' is-active' : ''}${node.terminal ? ' is-terminal' : ''}${state.createdId === node.id ? ' is-created' : ''}`}>
        {node.terminal && <circle className="trie-terminal-ring" cx={node.x} cy={node.y} r={geometry.terminalRadius} />}
        <circle className="trie-node-circle" cx={node.x} cy={node.y} r={geometry.nodeRadius} />
        <text className="trie-node-char" x={node.x} y={node.y + 5.5} textAnchor="middle">{node.character ?? 'ε'}</text>
        {node.label && <text className="trie-word-label" x={node.label.x} y={node.label.y} textAnchor={node.label.anchor}>{node.label.text}</text>}
      </g>)}
    </svg>
    <p className="heap-trie-legend">Each circle shows the character on the edge into it; the top circle, ε, is the root (the empty prefix). An amber double ring marks a stored word and is labelled with that word.{state.visitedIds ? ' Blue traces the query’s path.' : ''} Stored words: {words.length ? words.map(wordLabel).join(' · ') : 'none'}.{removedPrefixes.length ? ` Pruned: ${removedPrefixes.map(wordLabel).join(', ')}.` : ''}</p>
  </div>;
}

export function TriePrefixLab() {
  const [draftWords, setDraftWords] = useState(TRIE_SAMPLE.join(', ')),
    [words, setWords] = useState(TRIE_SAMPLE),
    [query, setQuery] = useState('ca'),
    [operation, setOperation] = useState('exact'),
    [trace, setTrace] = useState(() => trieOperationTrace(buildTrie(), 'ca', 'exact')),
    [step, setStep] = useState(0),
    [error, setError] = useState('');
  const state = trace[step],
    original = trace[0].trie,
    removedPrefixes = state.removedIds.map(id => original.nodes.find(node => node.id === id)?.prefix).filter(prefix => prefix !== undefined);
  const start = (nextWords, nextQuery, nextOperation) => {
    setTrace(trieOperationTrace(buildTrie(nextWords), nextQuery, nextOperation));
    setStep(0);
    setError('');
  };
  const run = event => {
    event.preventDefault();
    const parsed = parseTrieQuery(query);
    if (!parsed.valid || parsed.query.length > TRIE_LETTER_LIMIT) return setError(`Use 0–${TRIE_LETTER_LIMIT} lowercase a–z letters. Blank or ε means the empty string.`);
    if (operation === 'insert' && trieTreeGeometry(buildTrie([...words, parsed.query])).leaves > TRIE_WORD_LIMIT) return setError(`This drawing holds ${TRIE_WORD_LIMIT} word branches. Delete a word or change the starting words first.`);
    start(words, parsed.query, operation);
  };
  const applyWords = event => {
    event.preventDefault();
    const parsed = parseTrieWords(draftWords);
    if (!parsed.valid || parsed.words.length > TRIE_WORD_LIMIT || parsed.words.some(word => word.length > TRIE_LETTER_LIMIT)) return setError(`Use at most ${TRIE_WORD_LIMIT} comma‑separated lowercase a–z words of 1–${TRIE_LETTER_LIMIT} letters. Use ε for an empty stored word.`);
    setWords(parsed.words);
    start(parsed.words, parseTrieQuery(query).valid ? parseTrieQuery(query).query : '', operation);
  };
  const reset = () => {
    setDraftWords(TRIE_SAMPLE.join(', '));
    setWords(TRIE_SAMPLE);
    setQuery('ca');
    setOperation('exact');
    start(TRIE_SAMPLE, 'ca', 'exact');
  };
  const consumedLength = [...state.consumed].length;
  return <Investigation name="trie-prefix" title="Trie lab: a shared path is not the same as a stored word">
    <TriePicture trie={state.trie} state={state} label="Trie for this step" removedPrefixes={removedPrefixes} />
    <p className="trie-query-strip" aria-label="Query characters consumed so far"><span>query</span>{[...state.query].map((character, index) => <strong key={index} className={index < consumedLength ? 'is-consumed' : ''}>{character}<small>{index < consumedLength ? 'read' : 'next'}</small></strong>)}{!state.query && <strong>ε<small>empty</small></strong>}</p>
    <Stepper trace={trace} step={step} setStep={setStep} reset={reset} />
    <form className="heap-trie-controls" onSubmit={run}>
      <label>Word or prefix<input size="6" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Operation<select value={operation} onChange={event => setOperation(event.target.value)}><option value="exact">Exact word lookup</option><option value="prefix">Prefix suggestions</option><option value="insert">Insert the word</option><option value="delete">Delete the word</option></select></label>
      <button type="submit">Trace</button>
    </form>
    {error && <p className="heap-trie-error" role="alert">{error} The current trace was kept.</p>}
    <Feedback state={state} />
    {state.operation === 'prefix' && state.result === 'found' && <p className="trie-suggestions">Suggestions for {wordLabel(state.query)}: {state.matches.length ? state.matches.map(wordLabel).join(' · ') : 'none'}</p>}
    <details className="heap-trie-words"><summary>Change the starting words</summary><form className="heap-trie-controls" onSubmit={applyWords}><label>Words, comma‑separated<input value={draftWords} onChange={event => setDraftWords(event.target.value)} /></label><button type="submit">Use these words</button></form></details>
  </Investigation>;
}

const BUILD_FILL = ['#1c1a16', '#3b301b', '#664f24', '#9a7530'];
export function HeapConstructionFigure() {
  const geometry = buildTreeGeometry(15),
    heights = [3, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    order = index => index <= 6 ? 7 - index : null,
    r = geometry.radius;
  return <figure className="heap-trie-figure">
    <svg className="heap-trie-svg" style={svgSize(geometry.width)} viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="img" aria-label="Complete 15-position tree. Each node shows how many levels it can sink: the 8 leaves 0, the 4 parents above them 1, the 2 nodes below the root 2, and the root 3. Repair visits indices 6, 5, 4, 3, 2, 1, 0 in that order.">
      {geometry.nodes.slice(1).map(node => {
        const parent = geometry.nodes[Math.floor((node.index - 1) / 2)],
          dx = node.x - parent.x,
          dy = node.y - parent.y,
          length = Math.hypot(dx, dy);
        return <line key={node.index} className="heap-edge" x1={parent.x + dx / length * r} y1={parent.y + dy / length * r} x2={node.x - dx / length * r} y2={node.y - dy / length * r} />;
      })}
      {geometry.nodes.map(node => <g key={node.index}>
        <circle cx={node.x} cy={node.y} r={r} fill={BUILD_FILL[heights[node.index]]} className="build-node" />
        <text className="build-node-budget" x={node.x} y={node.y + 5.5} textAnchor="middle">{heights[node.index]}</text>
        {order(node.index) && <g className="build-order-tag"><circle cx={node.x + r + 13} cy={node.y} r="10" /><text x={node.x + r + 13} y={node.y + 4.5} textAnchor="middle">{order(node.index)}</text></g>}
      </g>)}
    </svg>
    <figcaption>The number in each node is how many levels its value can sink: its height. Darker amber means a greater height. The small amber tags give the repair order, starting with index 6 and ending at the root. The eight leaves cost nothing; the budget is 8 × 0 + 4 × 1 + 2 × 2 + 1 × 3 = 11 downward moves, not 15 × 3. At each tagged node, both child subtrees already satisfy heap order.</figcaption>
  </figure>;
}

export function TrieSharingFigure() {
  const trie = buildTrie();
  return <figure className="heap-trie-figure"><TriePicture trie={trie} label="Trie storing car, cart, cat and dog" /><figcaption>All three c-words share the path c → a. The r node is both a stored word (car) and the start of cart’s t edge. The a node has a path but no ring, so ca is not stored. dog starts its own branch from the root. The {trie.nodes.length} circles include the root; no node exists for a missing character.</figcaption></figure>;
}

const JOB_CLASS = { report: 'job-report', save: 'job-save', paint: 'job-paint' };
export function StaleEntryFigure() {
  const markerId = useId();
  const rows = [
    { tuple: '(0, 3, report)', job: 'report', live: true, map: 'report' },
    { tuple: '(1, 1, paint)', job: 'paint', live: false, note: 'paint: cancelled' },
    { tuple: '(1, 2, save)', job: 'save', live: true, map: 'save' },
    { tuple: '(4, 0, report)', job: 'report', live: false, note: 'old report: replaced' },
  ];
  const top = index => 30 + index * 46;
  return <figure className="heap-trie-figure">
    <svg className="heap-trie-svg" style={svgSize(340)} viewBox="0 0 340 216" role="img" aria-label="Heap list in index order: 0 (0, 3, report), current; 1 (1, 1, paint), stale because paint was cancelled; 2 (1, 2, save), current; 3 (4, 0, report), stale because report was updated. The current map points report to index 0 and save to index 2.">
      <defs><marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" className="stale-arrowhead" /></marker></defs>
      <text className="stale-heading" x="0" y="16">current map</text>
      <text className="stale-heading" x="176" y="16">heap list (stored)</text>
      {rows.map((row, index) => <g key={index} className={`${JOB_CLASS[row.job]}${row.live ? ' is-live' : ' is-stale'}`}>
        {row.map ? <><rect className="stale-key" x="0" y={top(index) + 5} width="92" height="28" rx="4" /><text className="stale-key-text" x="46" y={top(index) + 24} textAnchor="middle">{row.map}</text><line className="stale-arrow" x1="94" y1={top(index) + 19} x2="172" y2={top(index) + 19} markerEnd={`url(#${markerId})`} /></> : <text className="stale-note" x="0" y={top(index) + 24}>{row.note}</text>}
        <rect className="stale-cell" x="176" y={top(index)} width="164" height="38" rx="4" />
        <text className="stale-index" x="188" y={top(index) + 24}>{index}</text>
        <text className="stale-tuple" x="206" y={top(index) + 24}>{row.tuple}</text>
        {!row.live && <line className="stale-strike" x1="204" y1={top(index) + 19} x2="326" y2={top(index) + 19} />}
      </g>)}
    </svg>
    <ol className="stale-pops">
      <li>First pop: (0, 3, report) is the map’s current entry for report, so return report.</li>
      <li>Second pop: (1, 1, paint) is no longer current, so skip it; then (1, 2, save) is current, so return save.</li>
      <li>(4, 0, report) stays stored until a later pop discards it or <code>compact()</code> rebuilds the list.</li>
    </ol>
    <figcaption>After four puts and one cancellation. Each job keeps its colour: report amber, save blue, paint grey. Arrows are the map’s current entries; a struck, dashed cell is stale storage with no arrow.</figcaption>
  </figure>;
}

const RUNS = [
  { name: 'run 0', values: [1, 4, 9], used: 1, hue: 'run-a' },
  { name: 'run 1', values: [], used: 0, hue: 'run-none' },
  { name: 'run 2', values: [1, 3, 10], used: 0, hue: 'run-b' },
  { name: 'run 3', values: [2, 8], used: 0, hue: 'run-c' },
];
export function MergeFrontierFigure() {
  const rowTop = index => 30 + index * 42,
    heap = [{ value: 1, run: 2, hue: 'run-b', x: 272, y: 58 }, { value: 2, run: 3, hue: 'run-c', x: 232, y: 134 }, { value: 4, run: 0, hue: 'run-a', x: 312, y: 134 }];
  return <figure className="heap-trie-figure">
    <svg className="heap-trie-svg" style={svgSize(340)} viewBox="0 0 340 250" role="img" aria-label="Four sorted runs: run 0 is 1, 4, 9 with 1 already output and head 4; run 1 is empty; run 2 is 1, 3, 10 with head 1; run 3 is 2, 8 with head 2. The frontier heap holds the three heads: root 1 from run 2, children 2 from run 3 and 4 from run 0. Output so far: 1 from run 0. The next pop returns 1 from run 2.">
      <text className="merge-heading" x="0" y="16">sorted runs (head outlined)</text>
      <text className="merge-heading" x="272" y="16" textAnchor="middle">frontier heap</text>
      {RUNS.map((run, index) => <g key={run.name} className={run.hue}>
        <text className="merge-run-name" x="0" y={rowTop(index) + 21}>{run.name}</text>
        {run.values.length ? run.values.map((value, j) => <g key={j} className={j < run.used ? 'is-used' : j === run.used ? 'is-head' : ''}><rect className="merge-cell" x={56 + j * 38} y={rowTop(index)} width="34" height="32" rx="3" /><text className="merge-cell-text" x={73 + j * 38} y={rowTop(index) + 21} textAnchor="middle">{value}</text></g>) : <text className="merge-empty" x="56" y={rowTop(index) + 21}>⊥ empty</text>}
      </g>)}
      <line className="heap-edge" x1="272" y1="78" x2="240" y2="114" /><line className="heap-edge" x1="272" y1="78" x2="304" y2="114" />
      {heap.map(node => <g key={node.run} className={`${node.hue} is-head`}><circle className="merge-node" cx={node.x} cy={node.y} r="20" /><text className="merge-cell-text" x={node.x} y={node.y + 5.5} textAnchor="middle">{node.value}</text></g>)}
      <text className="merge-run-name" x="296" y="63">run 2</text>
      <text className="merge-run-name" x="232" y="172" textAnchor="middle">run 3</text>
      <text className="merge-run-name" x="312" y="172" textAnchor="middle">run 0</text>
      <text className="merge-run-name" x="0" y="223">output</text>
      <g className="run-a"><rect className="merge-cell" x="56" y="202" width="34" height="32" rx="3" /><text className="merge-cell-text" x="73" y="223" textAnchor="middle">1</text></g>
      <text className="merge-next" x="102" y="223">next pop: 1 from run 2</text>
    </svg>
    <figcaption>After the first output. Each run keeps its colour in the runs, the heap and the output; run 1 is empty (⊥) and never enters the heap. The first 1 came from run 0, so run 0’s next record, 4, took its place in the frontier.</figcaption>
  </figure>;
}

export function PrefixPolicyFigure() {
  const markerId = useId();
  const path = [{ x: 200, y: 26, c: 'ε' }, { x: 150, y: 88, c: 'a', t: true }, { x: 150, y: 150, c: 'p' }, { x: 150, y: 212, c: 'p', t: true }, { x: 150, y: 274, c: 'l' }, { x: 150, y: 336, c: 'e', t: true }],
    other = [{ x: 262, y: 88, c: 'm' }, { x: 262, y: 150, c: 'a' }, { x: 262, y: 212, c: 'p', t: true }];
  const edge = (from, to, key, className) => {
    const rFrom = from.t ? 20 : 15,
      rTo = to.t ? 20 : 15,
      dx = to.x - from.x,
      dy = to.y - from.y,
      l = Math.hypot(dx, dy);
    return <line key={key} className={className} x1={from.x + dx / l * rFrom} y1={from.y + dy / l * rFrom} x2={to.x - dx / l * rTo} y2={to.y - dy / l * rTo} markerEnd={`url(#${markerId})`} />;
  };
  const node = (n, key, onPath) => <g key={key} className={`trie-node${onPath ? ' is-path' : ''}${n.t ? ' is-terminal' : ''}`}>{n.t && <circle className="trie-terminal-ring" cx={n.x} cy={n.y} r="20" />}<circle className="trie-node-circle" cx={n.x} cy={n.y} r="15" /><text className="trie-node-char" x={n.x} y={n.y + 5.5} textAnchor="middle">{n.c}</text></g>;
  return <figure className="heap-trie-figure">
    <p className="trie-query-strip" aria-label="Query applesauce: a, p, p, l, e are read; s has no edge"><span>query</span>{[...'applesauce'].map((character, index) => <strong key={index} className={index < 5 ? 'is-consumed' : index === 5 ? 'is-missing' : 'is-unread'}>{character}<small>{index < 5 ? 'read' : index === 5 ? 'no edge' : ' '}</small></strong>)}</p>
    <svg className="heap-trie-svg" style={svgSize(330)} viewBox="0 0 330 400" role="img" aria-label="Trie storing a, app, apple and map. The query applesauce follows a, p, p, l, e, passing stored words a, app and apple, then finds no s edge. The shortest policy stops at a; the longest policy returns apple.">
      <defs><marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" className="trie-arrowhead" /></marker></defs>
      {path.slice(1).map((n, i) => edge(path[i], n, `p${i}`, 'trie-edge is-path'))}
      {edge(path[0], other[0], 'o0', 'trie-edge')}{edge(other[0], other[1], 'o1', 'trie-edge')}{edge(other[1], other[2], 'o2', 'trie-edge')}
      <line className="trie-edge is-missing" x1="150" y1="356" x2="150" y2="388" />
      {path.map((n, i) => node(n, `pn${i}`, true))}{other.map((n, i) => node(n, `on${i}`, false))}
      <text className="prefix-tag" x="124" y="93" textAnchor="end">shortest: a</text>
      <text className="trie-word-label" x="124" y="217" textAnchor="end">passes app</text>
      <text className="prefix-tag" x="124" y="341" textAnchor="end">longest: apple</text>
      <text className="trie-word-label" x="262" y="250" textAnchor="middle">map</text>
      <text className="trie-word-label" x="164" y="384">next s: no edge</text>
    </svg>
    <figcaption>Stored keys a, app, apple and map. The blue path reads “apple” from “applesauce” and passes three amber‑ringed stored words. Shortest‑prefix matching stops at the first ring; longest‑prefix matching remembers each ring and returns the last one when the s edge is missing.</figcaption>
  </figure>;
}
