import { useId, useState } from "react";
import { Investigation, Stepper } from "./LessonInvestigation.jsx";
import { reverseTrace, bracketTrace, ringTrace } from "../../data/linked-foundations-model";
import { Markers, NodeBox, Ref, Tag, RingFigure, NODE_HUE } from "./LinkedListFigures.jsx";

const NODE_X = { A: 10, B: 140, C: 270 };
const TAG_HUE = { head: 'amber', previous: 'amber', current: 'amber', following: 'blue' };

function reachable(nodes, head) {
  const seen = new Set();
  for (let id = head; id !== null && !seen.has(id); id = nodes.find(n => n.id === id)?.next ?? null) seen.add(id);
  return seen;
}

function ReversalDrawing({ s }) {
  const id = useId();
  const y = 60, live = reachable(s.nodes, s.head);
  const names = { head: s.head, previous: s.previous, current: s.current, following: s.saved };
  const tagsOf = node => Object.keys(names).filter(name => names[name] === node);
  return <svg className="ll-svg" viewBox="0 0 360 140" role="img" aria-label={s.nodes.map(n => `${n.id} value ${n.value}, next ${n.next ?? 'None'}${live.has(n.id) ? '' : ', unreachable from head'}`).join('; ') + '. ' + Object.entries(names).map(([k, v]) => `${k} → ${v ?? 'None'}`).join(', ') + '.'}>
    <Markers id={id} />
    {s.nodes.filter(n => n.next !== null).map(n => {
      const sx = NODE_X[n.id] + 60, tx = NODE_X[n.next];
      if (tx > NODE_X[n.id]) return <Ref key={n.id} id={id} d={`M${sx} ${y + 17} H${tx - 1}`} kind={live.has(n.id) ? '' : 'faint'} />;
      const ly = n.id === 'C' ? 122 : 132, ex = tx + 70;
      return <Ref key={n.id} id={id} kind={live.has(n.id) ? '' : 'faint'} d={`M${sx} ${y + 17} V${ly - 8} Q${sx} ${ly} ${sx - 8} ${ly} H${ex + 8} Q${ex} ${ly} ${ex} ${ly - 8} V${y + 35}`} />;
    })}
    {s.nodes.map(n => {
      const tags = tagsOf(n.id);
      return <g key={n.id}>
        <NodeBox x={NODE_X[n.id]} y={y} value={n.value} next={n.next === null ? 'none' : 'dot'} hue={NODE_HUE[n.id]} active={s.current === n.id} lost={!live.has(n.id)} />
        <text x={NODE_X[n.id] + 20} y={y + 52} textAnchor="middle" className={`t15 is-bold ${live.has(n.id) ? `is-${NODE_HUE[n.id]}` : 'is-faint'}`}>{n.id}</text>
        {tags.map((name, k) => {
          const lower = k === tags.length - 1;
          return <Tag key={name} cx={NODE_X[n.id] + 40} y={lower ? 30 : 4} text={name} hue={TAG_HUE[name]} toY={lower ? y - 1 : null} />;
        })}
      </g>;
    })}
  </svg>;
}

export function LinkedReversalLab() {
  const [size, setSize] = useState(3),
    [broken, setBroken] = useState(false),
    [step, setStep] = useState(0),
    trace = reverseTrace(size, broken),
    s = trace[step];
  const pointer = name => (name === 'following' ? s.saved : s[name]) ?? '⊥ None';
  return <Investigation id="linked-reversal" kicker="Reversal" title="How do you reverse links without losing the rest of the list?">
    {s.nodes.length ? <ReversalDrawing s={s} /> : <p className="ll-empty">head → ⊥ None: there are no nodes to visit, and reversing returns None.</p>}
    <p className="ll-readout" aria-live="polite">{s.phase} · {['head', 'previous', 'current', 'following'].map(name => `${name} → ${pointer(name)}`).join(' · ')}</p>
    <p className="ll-note">{s.note}</p>
    <div className="ll-controls"><label>List<select value={size} onChange={e => {
          setSize(Number(e.target.value));
          setStep(0);
        }}><option value="3">A → B → C</option><option value="1">One node</option><option value="0">Empty list</option></select></label><label>Order of the two writes<select value={String(broken)} onChange={e => {
          setBroken(e.target.value === 'true');
          setStep(0);
        }}><option value="false">Save, then overwrite</option><option value="true">Bug: overwrite first</option></select></label></div>
    <Stepper step={step} count={trace.length} setStep={setStep} />
  </Investigation>;
}

const BRACKET_HUE = { '(': 'blue', ')': 'blue', '[': 'rose', ']': 'rose', '{': 'violet', '}': 'violet' };
function BracketDrawing({ text, s }) {
  const cellX = i => 12 + i * 56, cellCx = i => cellX(i) + 24;
  const x0 = 230, width = 80, cellH = 36, bottom = 222, depth = 3;
  const top = bottom - depth * cellH;
  const chars = Array.from(text);
  return <svg className="ll-svg" viewBox="0 0 360 248" role="img" aria-label={`Input ${text || 'empty'}; ${s.index >= 0 && s.index < chars.length ? `reading position ${s.index}, ${chars[s.index]}` : s.index < 0 ? 'not started' : 'end of input'}. Stack bottom to top: ${s.stack.map(e => `${e.char} from position ${e.index}`).join(', ') || 'empty'}.`}>
    <text x="12" y="14" className="t13 is-dim">input position</text>
    {chars.map((char, i) => <g key={i}>
      <text x={cellCx(i)} y="34" textAnchor="middle" className={`t13${i === s.index ? ' is-amber is-bold' : ' is-dim'}`}>{i}</text>
      <rect x={cellX(i)} y="42" width="48" height="40" rx="2" className={`ll-cell${i === s.index ? ' is-active' : i < s.index ? ' is-done' : ''}`} />
      <text x={cellCx(i)} y="69" textAnchor="middle" className={`t18 is-bold is-${BRACKET_HUE[char] ?? 'sand'}`}>{char}</text>
    </g>)}
    {!chars.length && <text x="12" y="69" className="t15 is-dim">empty input</text>}
    {s.stack.map((entry, k) => {
      const y = bottom - (k + 1) * cellH;
      return <g key={entry.index}>
        <path d={`M${cellCx(entry.index)} 83 L${x0 + 3} ${y + cellH / 2}`} className={`ll-link is-${BRACKET_HUE[entry.char]}`} />
        <rect x={x0 + 4} y={y + 3} width={width - 8} height={cellH - 6} rx="2" className={`ll-node hue-${BRACKET_HUE[entry.char]}`} />
        <text x={x0 + width / 2} y={y + cellH / 2 + 6} textAnchor="middle" className={`t17 is-bold is-${BRACKET_HUE[entry.char]}`}>{entry.char}</text>
      </g>;
    })}
    <path d={`M${x0} ${top} V${bottom} H${x0 + width} V${top}`} className="ll-column" />
    {s.stack.length > 0 ? <Tag cx={340} y={bottom - s.stack.length * cellH + cellH / 2 - 11} text="top" /> : <text x={x0 + width / 2} y={bottom - 12} textAnchor="middle" className="t14 is-dim">empty</text>}
    <text x={x0 + width / 2} y={bottom + 20} textAnchor="middle" className="t13 is-dim">stack</text>
  </svg>;
}

export function BracketStackLab() {
  const [text, setText] = useState('([])'),
    [step, setStep] = useState(0),
    trace = bracketTrace(text),
    s = trace[step];
  return <Investigation id="bracket-stack" kicker="Bracket stack" title="Why are equal bracket counts not enough?">
    <BracketDrawing text={text} s={s} />
    <p className="ll-readout" aria-live="polite">{s.result === null ? 'Still scanning' : s.result ? 'Accept: nested and closed' : 'Reject: mismatch or missing partner'}</p>
    <p className="ll-note">{s.note}</p>
    <div className="ll-controls"><label>Bracket input<select value={text} onChange={e => {
          setText(e.target.value);
          setStep(0);
        }}>{['([])', '([)]', ')', '(()', ''].map(v => <option key={v} value={v}>{v || '(empty input)'}</option>)}</select></label></div>
    <Stepper step={step} count={trace.length} setStep={setStep} />
  </Investigation>;
}

export function CircularQueueLab() {
  const [capacity, setCapacity] = useState(4),
    [step, setStep] = useState(0),
    trace = ringTrace(capacity),
    s = trace[step];
  return <Investigation id="circular-queue" kicker="Ring buffer" title="How can a queue reuse the front without shifting every item?">
    <RingFigure state={s} capacity={capacity} />
    <p className="ll-readout" aria-live="polite">{s.event ?? 'Initialize'} · head {s.head} · size {s.size} · next insertion slot {s.tail}</p>
    <p className="ll-note">{s.note} Logical order, oldest first: {s.logical.join(' → ') || 'empty'}. Already served: {s.output.join(' → ') || 'none'}.</p>
    <div className="ll-controls"><label>Buffer capacity<select value={capacity} onChange={e => {
          setCapacity(Number(e.target.value));
          setStep(0);
        }}><option value="3">3 jobs</option><option value="4">4 jobs</option></select></label></div>
    <Stepper step={step} count={trace.length} setStep={setStep} />
  </Investigation>;
}
