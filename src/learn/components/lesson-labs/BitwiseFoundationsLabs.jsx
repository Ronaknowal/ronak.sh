import { useId, useState } from 'react';
import { packedSetView, parityTrace, sparseBitTrace, toggleMember, twoSingletonPartition, wordBits, wordInterpretation } from '../../data/bitwise-foundations-models.js';
import { Arrow, Markers } from './ArrayMapFigures.jsx';
import './array-map-figures.css';
import './bitwise-foundations-labs.css';
const showSet = members => `{${members.join(', ')}}`;
function BitRow({
  value,
  width,
  label,
  onToggle,
  emphasis = []
}) {
  const cells = wordBits(value, width);
  return <div className="bitwise-row">
    <span className="bitwise-row__label">{label}</span>
    <div className="bitwise-cells" style={{
      '--bit-columns': width
    }}>
      {cells.map(cell => {
        const cellClass = `bitwise-cell${cell.bit ? ' is-one' : ''}${emphasis.includes(cell.position) ? ' is-emphasized' : ''}`;
        const content = <><small>b{cell.position}</small><strong>{cell.bit}</strong></>;
        return onToggle ? <button type="button" className={cellClass} key={cell.position} aria-label={`${label}, bit ${cell.position}`} aria-pressed={cell.bit === 1} onClick={() => onToggle(cell.position)}>{content}</button> : <span className={cellClass} key={cell.position}>{content}</span>;
      })}
    </div>
    <span className="bitwise-row__value">{value}</span>
  </div>;
}
function StepButtons({
  step,
  count,
  setStep,
  label = 'Step'
}) {
  return <div className="bitwise-buttons">
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
    <span>{label} {step} of {count - 1}</span>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next</button>
    <button type="button" onClick={() => setStep(0)}>Restart trace</button>
  </div>;
}
function LabFrame({ id, title, children }) {
  const titleId = `${id}-title`;
  return <section className="bitwise-lab" id={id} aria-labelledby={titleId}><h3 id={titleId} className="am-sr">{title}</h3>{children}</section>;
}
export function PackedSetLab() {
  const [width, setWidth] = useState(6);
  const [left, setLeft] = useState(37);
  const [right, setRight] = useState(22);
  const [operation, setOperation] = useState('intersection');
  const [notice, setNotice] = useState('Toggle any labelled bit to add or remove that member.');
  const view = packedSetView(left, right, width, operation);
  const operationLabels = {
    intersection: 'A ∩ B',
    union: 'A ∪ B',
    difference: 'A ∖ B',
    symmetric: 'A △ B',
    complement: 'Universe ∖ A'
  };
  function reset() {
    setWidth(6);
    setLeft(37);
    setRight(22);
    setOperation('intersection');
    setNotice('Reset to A = {0, 2, 5}, B = {1, 2, 4}, with six possible members.');
  }
  return <LabFrame id="packed-set-lab" title="Can one integer answer a set query?">
    <BitRow value={left} width={width} label="A" onToggle={position => setLeft(toggleMember(left, width, position))} />
    <p className="bitwise-members">A = {showSet(view.leftMembers)}</p>
    <BitRow value={right} width={width} label="B" onToggle={position => setRight(toggleMember(right, width, position))} />
    <p className="bitwise-members">B = {showSet(view.rightMembers)}</p>
    <div className="bitwise-result"><BitRow value={view.result} width={width} label="Result" />
      <p aria-live="polite">{operationLabels[operation]} = <strong>{showSet(view.resultMembers)}</strong> · mask {view.result}</p>
    </div>
    <div className="bitwise-controls">
      <label>Set query<select aria-label="Set query" value={operation} onChange={event => setOperation(event.target.value)}>
        <option value="intersection">AND · both</option><option value="union">OR · either</option>
        <option value="difference">A minus B</option><option value="symmetric">XOR · exactly one</option>
        <option value="complement">Complement A</option>
      </select></label>
      <label>Universe width<select aria-label="Universe width" value={width} onChange={event => {
          const nextWidth = Number(event.target.value);
          setWidth(nextWidth);
          setLeft(left % 2 ** nextWidth);
          setRight(right % 2 ** nextWidth);
          setNotice(`Universe is now 0 through ${nextWidth - 1}. Higher positions were discarded; expanding does not restore them.`);
        }}><option value="4">4 members</option><option value="6">6 members</option><option value="8">8 members</option></select></label>
    </div>
    <p role="status">{notice}</p><button type="button" onClick={reset}>Reset sets</button>
    <p className="bitwise-note">Columns run from the high bit down to bit 0. The decimal mask is the sum of the occupied powers of two; its size is not the number of members. Complement ignores B and depends on the universe width.</p>
  </LabFrame>;
}

/** A shift drawn as movement: an arrow from each surviving source bit to its destination,
 * dotted cells for bits that fall out, blue dashed cells for positions the shift fills. */
function ShiftDrawing({ pattern, width, shift, direction, results }) {
  const id = useId();
  const gap = 4, cw = (344 - gap * (width - 1)) / width, cx = c => 8 + c * (cw + gap) + cw / 2;
  const right = direction === 'right';
  const dest = c => right ? c + shift : c - shift;
  const dropped = c => right ? c >= width - shift : c < shift;
  const filled = c => right ? c < shift : c >= width - shift;
  const cells = (bits, y, kind) => bits.map((cell, c) => {
    const out = kind === 'source' && dropped(c), fill = kind === 'result' && filled(c);
    const cls = out ? ' is-out' : fill ? ' is-fill' : cell.bit ? ' is-one' : '';
    return <g key={c}>
      <rect x={cx(c) - cw / 2} y={y} width={cw} height="46" className={`am-slot${cls}`} />
      <text x={cx(c)} y={y + 15} textAnchor="middle" className="t13 is-dim">b{cell.position}</text>
      <text x={cx(c)} y={y + 39} textAnchor="middle" className={`t18 am-mono is-bold${out ? ' is-dim' : fill ? ' is-blue' : cell.bit ? ' is-amber' : ''}`}>{cell.bit}</text>
    </g>;
  });
  const height = 20 + 46 + 40 + results.length * 76;
  return <svg className="am-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={`${right ? 'Right' : 'Left'} shift by ${shift} of pattern ${pattern.map(c => c.bit).join('')}. ${results.map(r => `${r.label}: ${r.bits.map(c => c.bit).join('')}`).join('. ')}.`}>
    <Markers id={id} />
    <text x="8" y="14" className="t14">Pattern {pattern.map(c => c.bit).join('')}{shift ? ' · dotted bits fall out' : ''}</text>
    {cells(pattern, 20, 'source')}
    {pattern.map((cell, c) => dropped(c) ? null : <Arrow key={c} id={id} hue={shift ? 'amber' : 'sand'} d={`M${cx(c)} 68 L${cx(dest(c))} 104`} />)}
    {results.map((result, r) => {
      const y = 106 + r * 76;
      return <g key={result.label}>
        {cells(result.bits, y, 'result')}
        <text x="8" y={y + 66} className={`t14${r === 0 ? ' is-amber' : ''}`}>{result.label}</text>
      </g>;
    })}
  </svg>;
}

export function WordInterpretationLab() {
  const [width, setWidth] = useState(8);
  const [unsigned, setUnsigned] = useState(246);
  const [shift, setShift] = useState(2);
  const view = wordInterpretation(unsigned, width, shift);
  const pattern = wordBits(unsigned, width);
  const signBit = view.cells[0].bit;
  const weightSum = signed => view.cells.filter(cell => cell.bit).map(cell => signed ? cell.signedWeight : cell.weight).join(' + ').replace(/\+ -/g, '− ').replace(/^-/, '−') || '0';
  const signedText = value => String(value).replace('-', '−');
  return <LabFrame id="word-interpretation-lab" title="What does the highest bit mean?">
    <BitRow value={unsigned} width={width} label="Pattern" onToggle={position => setUnsigned(toggleMember(unsigned, width, position))} />
    <div className="bitwise-controls"><label>Word width<select aria-label="Word width" value={width} onChange={event => {
          const nextWidth = Number(event.target.value);
          setWidth(nextWidth);
          setUnsigned(unsigned % 2 ** nextWidth);
          setShift(Math.min(shift, nextWidth));
        }}><option value="4">4 bits</option><option value="8">8 bits</option></select></label></div>
    <div className="bitwise-interpretations">
      <div><h4>Unsigned weights</h4><p>{weightSum(false)} = <strong>{unsigned}</strong></p></div>
      <div><h4>Signed: highest weight is negative</h4><p>{weightSum(true)} = <strong>{signedText(view.signed)}</strong></p></div>
    </div>
    <h4>Right shift by {shift}</h4>
    <ShiftDrawing pattern={pattern} width={width} shift={shift} direction="right" results={[
      { label: `Logical · fill 0 → ${view.logical}`, bits: wordBits(view.logical, width) },
      { label: `Arithmetic · fill sign bit ${signBit} → ${signedText(view.arithmetic)}`, bits: wordBits(view.arithmeticWord, width) }
    ]} />
    <p>Blue dashed cells are filled, not moved; both right shifts make the same moves and differ only in the fill. The arithmetic result's stored word has unsigned value {view.arithmeticWord}; read with the signed contract it is {signedText(view.arithmetic)}.</p>
    <h4>Left shift by {shift}</h4>
    <ShiftDrawing pattern={pattern} width={width} shift={shift} direction="left" results={[
      { label: `Bounded · fill 0 → ${view.leftWord}`, bits: wordBits(view.leftWord, width) }
    ]} />
    <div className="bitwise-controls"><label>Shift positions<select aria-label="Shift positions" value={shift} onChange={event => setShift(Number(event.target.value))}>
        {Array.from({
            length: width + 1
          }, (_, value) => <option key={value} value={value}>{value}</option>)}
      </select></label></div>
    <p aria-live="polite">Discarding overflow gives {view.leftWord}. Python’s unbounded nonnegative shift gives {view.unboundedLeft}; masking it to {width} bits gives the bounded result.</p>
    <button type="button" onClick={() => {
      setWidth(8);
      setUnsigned(246);
      setShift(2);
    }}>Reset word</button>
    <p className="bitwise-note">Narrowing the width discards higher bits; widening zero-extends the retained unsigned pattern. This explicit word model is not a claim about every language’s signed overflow or shift rules. Python right shift of a negative integer uses floor division.</p>
  </LabFrame>;
}
const parityPresets = {
  single: [12, 5, 12, 9, 5],
  two: [4, 9, 4, 12, 9, 7],
  triple: [6, 6, 6, 2, 2],
  absent: [1, 2, 3],
  zero: [8, 0, 8]
};
export function XorParityLab() {
  const [values, setValues] = useState(parityPresets.single);
  const [draft, setDraft] = useState(parityPresets.single.join(', '));
  const [preset, setPreset] = useState('single');
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const trace = parityTrace(values);
  const state = trace.states[step];
  function install(nextValues, nextPreset = 'custom') {
    setValues([...nextValues]);
    setDraft(nextValues.join(', '));
    setPreset(nextPreset);
    setStep(0);
    setError('');
  }
  function apply(event) {
    event.preventDefault();
    try {
      const tokens = draft.trim().split(',').map(token => token.trim());
      if (tokens.some(token => !/^\d+$/.test(token))) throw new Error('Use comma-separated nonnegative whole numbers.');
      const nextValues = tokens.map(Number);
      parityTrace(nextValues);
      install(nextValues);
    } catch (failure) {
      setError(`${failure.message} The active trace is unchanged.`);
    }
  }
  const promise = trace.oneSingletonPromise ? 'Exactly one singleton; every other value is paired.' : trace.twoSingletonPromise ? 'Two singletons; one XOR gives their combined parity, not either answer.' : 'The paired-plus-one promise fails. The XOR remains defined, but its singleton interpretation does not.';
  return <LabFrame id="xor-parity-lab" title="What survives when matching events cancel?">
    <div className="bitwise-stream" aria-label="Event order">{values.map((value, index) => <span key={index} className={index < step ? 'is-consumed' : ''}><small>event {index}</small><strong>{value}</strong><small>{index < step ? 'processed' : 'waiting'}</small></span>)}</div>
    <BitRow value={state.before} width={8} label="Before" />
    <BitRow value={state.value ?? 0} width={8} label={state.value === null ? 'No input' : 'XOR input'} />
    <div className="bitwise-result"><BitRow value={state.accumulator} width={8} label="Parity" /></div>
    <p role="status">{step === 0 ? 'Empty prefix: start at 0.' : `After ${step} event${step === 1 ? '' : 's'}, the prefix XOR is ${state.accumulator}. Each 1 marks a bit supplied an odd number of times so far.`}</p>
    <StepButtons step={step} count={trace.states.length} setStep={setStep} />
    <div className="bitwise-controls">
      <label>Parity scenario<select aria-label="Parity scenario" value={preset} onChange={event => install(parityPresets[event.target.value], event.target.value)}>
        <option value="single">One singleton</option><option value="two">Two singletons</option>
        <option value="triple">Odd triple · no singleton</option><option value="absent">XOR result is absent</option>
        <option value="zero">Zero is the singleton</option>{preset === 'custom' && <option value="custom">Custom input</option>}
      </select></label>
    </div>
    <form onSubmit={apply} className="bitwise-controls">
      <label>Events · 1–12 integers from 0–255<input aria-label="Events · 1–12 integers from 0–255" value={draft} onChange={event => setDraft(event.target.value)} maxLength={72} /></label>
      <button type="submit">Apply events</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <h4>Diagnostic frequency audit · extra storage</h4>
    <div className="bitwise-frequencies">{trace.frequencies.map(([value, count]) => <span key={value}>{value} × {count}</span>)}</div>
    <p>{promise}</p>
    <p className="bitwise-note">The algorithm needs the current value and one accumulator. This trace and the whole-input frequency audit keep extra data; they are not part of the constant-word workspace claim. The browser uses unsigned bytes; the complete Python program also checks signed and zero examples.</p>
  </LabFrame>;
}
export function SparseBitLab() {
  const [value, setValue] = useState(180);
  const [step, setStep] = useState(0);
  const trace = sparseBitTrace(value);
  const state = trace.states[step];
  const removedPositions = state.clearedPosition === null ? [] : [state.clearedPosition];
  return <LabFrame id="sparse-bit-lab" title="Why does x AND (x − 1) remove exactly one bit?">
    <BitRow value={value} width={8} label="Start" onToggle={position => {
      setValue(toggleMember(value, 8, position));
      setStep(0);
    }} />
    <div className="bitwise-controls"><label>Counting case<select aria-label="Counting case" value={[0, 1, 128, 180, 255].includes(value) ? value : 'custom'} onChange={event => {
          setValue(Number(event.target.value));
          setStep(0);
        }}>
      <option value="180">180 · several sparse ones</option><option value="128">128 · one high bit</option><option value="255">255 · every bit set</option>
      <option value="1">1 · lowest bit</option><option value="0">0 · no iterations</option>{![0, 1, 128, 180, 255].includes(value) && <option value="custom">Custom byte</option>}
    </select></label></div>
    <BitRow value={state.current} width={8} label="x" emphasis={removedPositions} />
    {state.minusOne !== null ? <>
      <BitRow value={state.minusOne} width={8} label="x − 1" emphasis={Array.from({
        length: state.clearedPosition + 1
      }, (_, index) => index)} />
      <div className="bitwise-result"><BitRow value={state.next} width={8} label="AND" emphasis={removedPositions} /></div>
      <p role="status">Remove bit {state.clearedPosition}, whose weight is {2 ** state.clearedPosition}: {state.current} becomes {state.next}. The outlined suffix shows the borrow; the outlined result cell is the one removed.</p>
    </> : <p role="status">Reached 0. Stop before subtracting again: {state.removed} one{state.removed === 1 ? '' : 's'} were removed.</p>}
    <StepButtons step={step} count={trace.states.length} setStep={setStep} />
    <div className="bitwise-count"><strong>{state.removed}</strong><span>removed</span><span>+</span><strong>{trace.population - state.removed}</strong><span>remaining</span><span>=</span><strong>{trace.population}</strong><span>original ones</span></div>
    <p>The original value {value} {trace.isPowerOfTwo ? 'is' : 'is not'} a positive power of two: it has {trace.population} set bit{trace.population === 1 ? '' : 's'}. Zero satisfies the raw AND equality but fails the positive-value guard.</p>
    <button type="button" onClick={() => {
      setValue(180);
      setStep(0);
    }}>Reset counting lab</button>
    <p className="bitwise-note">At most eight removal steps are needed here. A Python helper must reject negative input or explicitly choose a finite word width; infinite sign extension does not have a finite count of set positions.</p>
  </LabFrame>;
}
export function SingletonPartitionFigure() {
  const view = twoSingletonPartition([4, 9, 4, 12, 9, 7]);
  return <figure className="bitwise-figure">
    <figcaption>One distinguishing bit separates the two survivors</figcaption>
    <p className="bitwise-partition-total">Total XOR {view.total} = {wordBits(view.total, 4).map(cell => cell.bit).join('')} · lowest set bit has weight {view.separatingBit}</p>
    <div className="bitwise-partition">{view.groups.map((group, index) => <div key={index}>
      <h4>Bit 0 is {index}</h4><p>{group.join(' → ')}</p><span className="bitwise-down" aria-hidden="true">↓</span>
      <p>Matching {index === 0 ? '4s' : '9s'} cancel</p><strong>Survivor {view.answers[index]}</strong>
    </div>)}</div>
    <p className="bitwise-note">The input promise gives exactly two singletons. Equal pairs always enter the same group. The result is the unordered pair {'{12, 7}'}, not two positions in the original input.</p>
  </figure>;
}
