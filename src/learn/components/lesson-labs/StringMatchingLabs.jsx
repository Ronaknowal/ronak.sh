import { useLayoutEffect, useRef, useState } from 'react';
import { defaultMatchingPattern, defaultMatchingText, kmpTrace, prefixTrace, rollingTrace, streamTrace } from '../../data/string-matching-models.js';
import './string-matching-labs.css';

/* Labs for String Matching, Prefix Functions & Rolling Hashes. They sit inline (no frame, banner or
   visible heading; the title is the section's accessible name). Each shows its drawing first, then one
   control row and the stepper, then one live sentence. Symbol strips are HTML cells sized in em, wrapped
   into rows whose length is computed from the measured column width, so nothing scrolls sideways and no
   label falls below 12 px. Aligned rows (text over pattern) wrap together and stay vertically paired.
   Colours follow the Algorithms section vocabulary: shaded = retained equality, amber = active step,
   sand top bar = prefix candidate, blue bottom bar = the same symbols as a suffix. No green. */

const CELL_EM = 1.9, GAP_PX = 3, MAX_PER_ROW = 12;

function displaySymbol(symbol) {
  if (symbol === ' ') return '␠';
  if (symbol === '\n') return '↵';
  if (symbol === '\t') return '⇥';
  if (/\p{Mark}/u.test(symbol)) return `◌${symbol}`;
  return symbol;
}

function useMeasure() {
  const ref = useRef(null), [size, setSize] = useState({ width: 0, base: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setSize({ width: element.clientWidth, base: parseFloat(getComputedStyle(element).fontSize) || 16 });
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/* tracks: [{ name, cells }], every cells array has the same length; a null cell is an empty column. */
function WrappedTracks({ tracks, label }) {
  const [ref, { width, base }] = useMeasure();
  const columns = Math.max(1, ...tracks.map(track => track.cells.length));
  const cell = CELL_EM * base;
  const perRow = width ? Math.max(1, Math.min(MAX_PER_ROW, Math.floor((width + GAP_PX) / (cell + GAP_PX)))) : MAX_PER_ROW;
  const groups = Array.from({ length: Math.ceil(columns / perRow) }, (_, group) => group * perRow);
  return <div className="string-strip" ref={ref} role="group" aria-label={label}>
    {groups.map(from => <div className="string-strip-group" key={from}>
      {tracks.map(track => {
        const slice = track.cells.slice(from, from + perRow);
        if (!slice.some(Boolean) && tracks.length > 1) return null;
        return <div key={track.name}>
          {tracks.length > 1 && <span className="string-track-label">{track.name}</span>}
          <div className="string-cells" style={{ gridTemplateColumns: `repeat(${perRow}, ${CELL_EM}em)` }}>
            {slice.map((item, offset) => item ? <span key={offset} className={`string-cell ${item.className || ''}`}>
              {item.index !== undefined && <span className="string-index">{item.index}</span>}
              <span className="string-symbol">{item.symbol}</span>
              {item.value !== undefined && <span className="string-value">{item.value}</span>}
            </span> : <span key={offset} className="string-cell is-gap" aria-hidden="true" />)}
          </div>
        </div>;
      })}
    </div>)}
  </div>;
}

function letterCells(letters, classFor = () => '', valueFor) {
  return letters.map((letter, index) => ({
    symbol: displaySymbol(letter),
    index,
    className: classFor(index),
    ...(valueFor ? { value: valueFor(index) } : {})
  }));
}

function TraceControls({ index, setIndex, count, nextLabel = 'Next state' }) {
  return <div className="string-controls">
    <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
    <button type="button" disabled={index + 1 >= count} onClick={() => setIndex(index + 1)}>{nextLabel}</button>
    <button type="button" disabled={index + 1 >= count} onClick={() => setIndex(count - 1)}>Finish</button>
    <button type="button" onClick={() => setIndex(0)}>Reset</button>
    <span>State {index + 1} / {count}</span>
  </div>;
}

function useAppliedTrace(initialInput, build) {
  const [draft, setDraft] = useState(initialInput);
  const [trace, setTrace] = useState(() => build(initialInput));
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  function apply(event) {
    event?.preventDefault();
    try {
      const next = build(draft);
      setTrace(next);
      setIndex(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  return { draft, setDraft, trace, index, setIndex, error, apply };
}

export function PrefixBorderLab() {
  const state = useAppliedTrace('ababaca', prefixTrace);
  const current = state.trace.states[state.index];
  const completed = ['equal', 'commit', 'initial'].includes(current.kind);
  const end = current.position + (completed ? 1 : 0);
  const inPrefix = index => index < current.matched;
  const inSuffix = index => index >= end - current.matched && index < end;
  const cells = letterCells(state.trace.letters, index => [inPrefix(index) ? 'string-prefix-bar' : '', inSuffix(index) ? 'string-suffix-bar' : '', index === current.position ? 'string-current' : ''].join(' '), index => current.table[index] === null ? 'π ·' : `π ${current.table[index]}`);
  return <section className="string-lab" data-lab="prefix-border" aria-label="Which part of the border can extend?">
    <p className="string-row-label">Candidate border length {current.matched}; the suffix copy ends before {end}</p>
    {cells.length ? <WrappedTracks label="Pattern cells with index, symbol and stored π value" tracks={[{ name: 'pattern', cells }]} /> : <span className="string-empty">∅</span>}
    <form className="string-form" onSubmit={state.apply}>
      <label>Pattern (up to 18 symbols)<input value={state.draft} onChange={event => state.setDraft(event.target.value)} /></label>
      <button type="submit">Apply pattern</button>
    </form>
    {state.error && <p role="alert">{state.error} The previous trace remains.</p>}
    <TraceControls index={state.index} setIndex={state.setIndex} count={state.trace.states.length} />
    <p className="string-action" aria-live="polite" data-result="prefix-action">{current.action}</p>
    <p className="lesson-note">Try aaaa, then abc. Which one has the most reusable borders? This trace performs real equality checks; the cells are positions, not a timing benchmark.</p>
  </section>;
}

export function KmpAlignmentLab() {
  const state = useAppliedTrace({ text: defaultMatchingText, pattern: defaultMatchingPattern }, input => kmpTrace(input.text, input.pattern));
  const { trace } = state;
  const current = trace.states[state.index];
  const start = current.consumed - current.matched;
  const columns = Math.max(trace.letters.length + 1, start + trace.needle.length, 1);
  const textCells = Array.from({ length: columns }, (_, index) => {
    if (index < trace.letters.length) {
      return { symbol: displaySymbol(trace.letters[index]), index, className: [index >= start && index < current.consumed ? 'string-kept' : '', index === current.consumed ? 'string-current' : ''].join(' ') };
    }
    if (index === trace.letters.length) return { symbol: '│', index, value: 'end', className: index === current.consumed ? 'string-current' : '' };
    return null;
  });
  const scanning = current.consumed < trace.letters.length && current.kind !== 'done';
  const patternCells = Array.from({ length: columns }, (_, column) => {
    const index = column - start;
    if (index < 0 || index >= trace.needle.length) return null;
    return { symbol: displaySymbol(trace.needle[index]), index, className: index < current.matched ? 'string-kept' : index === current.matched && scanning ? 'string-current' : '' };
  });
  return <section className="string-lab" data-lab="kmp-alignment" aria-label="Move the candidate, keep the unread symbol">
    <p className="string-row-label">{current.consumed} text symbols consumed · candidate start {start} · q={current.matched}</p>
    <WrappedTracks label="Text and pattern aligned on one shared coordinate axis" tracks={[{ name: 'text', cells: textCells }, { name: 'pattern', cells: patternCells }]} />
    {(!trace.letters.length || !trace.needle.length) && <p className="lesson-note">{!trace.letters.length ? 'The text row is empty. ' : ''}{!trace.needle.length ? 'The pattern row is empty.' : ''}</p>}
    <form className="string-form" onSubmit={state.apply}>
      <label>Text (up to 40 symbols)<input value={state.draft.text} onChange={event => state.setDraft({ ...state.draft, text: event.target.value })} /></label>
      <label>Pattern (up to 18 symbols)<input value={state.draft.pattern} onChange={event => state.setDraft({ ...state.draft, pattern: event.target.value })} /></label>
      <button type="submit">Apply search</button>
    </form>
    {state.error && <p role="alert">{state.error} The previous trace remains.</p>}
    <TraceControls index={state.index} setIndex={state.setIndex} count={trace.states.length} />
    <p className="string-action" aria-live="polite" data-result="kmp-action">{current.action} Comparisons so far: <span data-result="kmp-comparisons">{current.comparisons}</span>. Reported starts: <span data-result="kmp-matches">{current.matches.join(', ') || 'none'}</span>.{current.compared ? ` The comparison just made was text[${current.compared[0]}] with pattern[${current.compared[1]}].` : ''}</p>
    <p className="lesson-note">An empty pattern follows the all-boundaries contract; a pattern longer than the text produces no occurrence.</p>
  </section>;
}

export function ChunkMatcherLab() {
  const state = useAppliedTrace({ chunks: 'xxa||b|aba', pattern: 'aba', faulty: false }, input => streamTrace(input.chunks.split('|'), input.pattern, input.faulty));
  const current = state.trace.states[state.index];
  const cells = letterCells(state.trace.needle, index => index < current.matched ? 'string-kept' : '');
  return <section className="string-lab" data-lab="chunk-matcher" aria-label="Feed a chunk without starting over">
    <ol className="string-chunks" aria-label="Deliveries">{state.trace.chunks.map((chunk, index) => <li key={index} className={index < current.fed ? 'string-fed' : 'is-waiting'}><small>chunk {index + 1} · {index < current.fed ? 'fed' : 'waiting'}</small><span className="string-chunk-text">{chunk || '∅ empty'}</span></li>)}</ol>
    <p className="string-row-label">Pattern, retained prefix q={current.matched} shaded</p>
    {cells.length ? <WrappedTracks label={`Pattern with retained prefix of length ${current.matched}`} tracks={[{ name: 'pattern', cells }]} /> : <span className="string-empty">∅</span>}
    <form className="string-form" onSubmit={state.apply}>
      <label>Chunks separated by | (up to 12 chunks, 40 symbols)<input value={state.draft.chunks} onChange={event => state.setDraft({ ...state.draft, chunks: event.target.value })} /></label>
      <label>Pattern (up to 18 symbols)<input value={state.draft.pattern} onChange={event => state.setDraft({ ...state.draft, pattern: event.target.value })} /></label>
      <label className="string-checkbox"><input type="checkbox" checked={state.draft.faulty} onChange={event => state.setDraft({ ...state.draft, faulty: event.target.checked })} />Fault: reset q at every seam</label>
      <button type="submit">Apply chunks</button>
    </form>
    {state.error && <p role="alert">{state.error} The previous trace remains.</p>}
    <TraceControls index={state.index} setIndex={state.setIndex} count={state.trace.states.length} nextLabel="Feed next chunk" />
    <p aria-live="polite" className="string-action" data-result="stream-action">After {current.fed} chunks: offset={current.consumed}, q={current.matched}; new starts this delivery: {current.added.join(', ') || 'none'}; all starts: {current.matches.join(', ') || 'none'}.</p>
    <p className="lesson-note">An empty chunk consumes nothing. The | character is reserved as the chunk delimiter. This simulates already decoded strings, not a network or UTF-8 decoder.</p>
  </section>;
}

export function RollingFingerprintLab() {
  const state = useAppliedTrace({ text: 'adbaad', pattern: 'ba', modulus: 7 }, input => rollingTrace(input.text, input.pattern, 3, input.modulus));
  const { trace } = state;
  const row = trace.rows[state.index];
  const inWindow = index => row && index >= row.start && index < row.start + trace.needle.length;
  const cells = letterCells(trace.letters, index => inWindow(index) ? 'string-current' : '');
  const verdict = row ? row.exact ? `Exact match: report start ${row.start}.` : row.candidate ? 'Hash collision: rejected after the exact comparison.' : 'Different hashes: rejected without comparing symbols.' : '';
  return <section className="string-lab" data-lab="rolling-fingerprint" aria-label="Watch a collision survive the hash and fail the match">
    <p className="string-row-label">Text, current window in amber · B=3, Q={trace.modulus}</p>
    {cells.length ? <WrappedTracks label="Text with the current window" tracks={[{ name: 'text', cells }]} /> : <span className="string-empty">∅</span>}
    <form className="string-form" onSubmit={state.apply}>
      <label>Text (up to 40 symbols)<input value={state.draft.text} onChange={event => state.setDraft({ ...state.draft, text: event.target.value })} /></label>
      <label>Pattern (up to 18 symbols)<input value={state.draft.pattern} onChange={event => state.setDraft({ ...state.draft, pattern: event.target.value })} /></label>
      <label>Modulus Q<select value={state.draft.modulus} onChange={event => state.setDraft({ ...state.draft, modulus: Number(event.target.value) })}><option value={7}>7</option><option value={101}>101</option><option value={1009}>1009</option></select></label>
      <button type="submit">Apply fingerprints</button>
    </form>
    {state.error && <p role="alert">{state.error} The previous trace remains.</p>}
    {row ? <>
      <TraceControls index={state.index} setIndex={state.setIndex} count={trace.rows.length} nextLabel="Next window" />
      <p className="string-action" aria-live="polite" data-result="rolling-action">Window start {row.start}: fingerprint {row.value} {row.candidate ? '=' : '≠'} pattern fingerprint {trace.target}. <span data-result="rolling-verdict">{verdict}</span> Verification comparisons: {row.checks}.</p>
      {row.update ? <div className="string-arithmetic" aria-label="Calculated rolling update to the next window">
        <div><span>1 · remove the outgoing symbol's weight</span><code>({row.value} − {row.update.outgoing} × {trace.power}) mod {trace.modulus} = {row.update.remainder}</code></div>
        <div><span>2 · shift and append the incoming code point</span><code>({row.update.remainder} × {trace.base} + {row.update.incoming}) mod {trace.modulus} = {row.update.next}</code></div>
      </div> : <p className="lesson-note">This is the last complete window.</p>}
    </> : <p className="string-action" data-result="rolling-action">{trace.needle.length ? 'Pattern longer than text: no complete windows.' : `Empty pattern: all boundaries ${trace.matches.join(', ')}. No rolling arithmetic needed.`}</p>}
    <p className="lesson-note">Try aaaaa / aaa: every window is a true hit, and every exact verification reads three symbols. More hashing cannot remove that verification cost.</p>
  </section>;
}
