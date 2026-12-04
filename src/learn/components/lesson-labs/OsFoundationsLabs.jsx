import { useRef, useState } from "react";
import { Investigation } from "./LessonInvestigation.jsx";
import { Arrow, Drawing, OsDefs, StopMark, Unmapped, useOsIds } from "./OsFigures.jsx";
import { scheduleTrace, waitingIntervals, translationModel, translationText, sharingTrace } from "../../data/os-foundations-model";
import "./os-drawing.css";

/** Back / Next / first / last for a stepped trace that opens on its final state. */
function StepButtons({ step, count, setStep, what }) {
  return <div>
    <button type="button" disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next</button>
    <button type="button" disabled={!step} onClick={() => setStep(0)}>Start</button>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(count - 1)}>End</button>
    <span className="os-step" aria-live="polite">{what}</span>
  </div>;
}

function Toggle({ label, options, value, onChange }) {
  return <div role="group" aria-label={label}><span className="os-group-label" aria-hidden="true">{label}</span>
    {options.map(([v, text]) => <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>)}
  </div>;
}

// Section 2: one CPU, two saved contexts.
const stripStates = [["ready", "Ready"], ["running", "Running"], ["waiting", "Waiting"], ["exited", "Exited"]];
export function SchedulingLab() {
  const [quantum, setQuantum] = useState(1), [io, setIo] = useState(true);
  const trace = scheduleTrace(quantum, io), last = trace.length - 1;
  const [step, setStep] = useState(last);
  const s = trace[Math.min(step, last)], waits = waitingIntervals(trace, Math.min(step, last));
  const ids = useOsIds();
  const choose = (q, withIo) => { setQuantum(q); setIo(withIo); setStep(scheduleTrace(q, withIo).length - 1); };
  const cellW = 53, x0 = 34;
  const label = `Time ${s.time}. A: counter ${s.jobs.A.value}, ${s.jobs.A.state}. B: counter ${s.jobs.B.value}, ${s.jobs.B.state}. CPU so far: ${s.timeline.join(', ') || 'nothing yet'}.${waits.length ? ` A waited for I/O in intervals ${waits.map(i => `${i} to ${i + 1}`).join(' and ')}.` : ''}`;
  return <Investigation id="os-scheduler" kicker="One CPU, two saved contexts" title="Where does a paused calculation keep its place?">
    <div className="os-lab-body">
      <Drawing W={360} H={318} label={label}>
        <OsDefs ids={ids} />
        {stripStates.map(([key, name], i) => {
          const x = i * 92, on = Object.values(s.jobs).some(j => j.state === key), here = ['A', 'B'].filter(id => s.jobs[id].state === key);
          return <g key={key}>
            <rect x={x} y="2" width="84" height="52" rx="14" className={on ? "os-node os-node--on" : "os-node"} />
            <text x={x + 42} y="21" textAnchor="middle" className={on ? "os-t-h" : "os-t-s"}>{name}</text>
            {here.map((id, k) => <g key={id}><circle cx={x + 42 + (k - (here.length - 1) / 2) * 22} cy="38" r="9" className={id === 'A' ? "os-token-a" : "os-token-b"} /><text x={x + 42 + (k - (here.length - 1) / 2) * 22} y="43" textAnchor="middle" className="os-t-dark">{id}</text></g>)}
          </g>;
        })}
        <text x="0" y="78" className="os-t-s">CPU time: one interval per box</text>
        {['A', 'B'].map((id, r) => <g key={id}>
          <text x="10" y={106 + r * 32} className={`os-t-b ${id === 'A' ? 'os-t-a' : 'os-t-bl'}`}>{id}</text>
          {Array.from({ length: 6 }, (_, i) => {
            const ran = s.timeline[i] === id, wait = id === 'A' && waits.includes(i), code = ran ? trace[i + 1].jobs[id].code[trace[i + 1].jobs[id].pc - 1] : '';
            return <g key={i}>
              <rect x={x0 + i * cellW} y={88 + r * 32} width={cellW - 2} height="26" fill={wait ? `url(#${ids.hatchA})` : undefined} className={ran ? `os-fill-${id === 'A' ? 'a' : 'b'}` : wait ? "os-wait" : "os-box os-box--band"} />
              <text x={x0 + i * cellW + 26} y={106 + r * 32} textAnchor="middle" className={ran ? "os-t-b" : "os-t-a"}>{ran ? code : wait ? 'wait' : ''}</text>
            </g>;
          })}
        </g>)}
        {Array.from({ length: 7 }, (_, k) => <text key={k} x={x0 + k * cellW - 1} y="168" textAnchor="middle" className={k === s.time ? "os-t-b" : "os-t-s"}>{k}</text>)}
        {s.time > 0 && <path d={`M${x0 + s.time * cellW - 1},84 L${x0 + s.time * cellW - 1},152`} className="os-select" />}
        {['A', 'B'].map((id, c) => {
          const j = s.jobs[id], x = c * 186, tone = id === 'A' ? 'a' : 'b';
          return <g key={id}>
            <rect x={x} y="186" width="174" height="128" rx="6" className={`os-box os-box--${tone}`} />
            <text x={x + 10} y="206" className={`os-t-h ${tone === 'a' ? 'os-t-a' : 'os-t-bl'}`}>{id}'s saved context</text>
            <text x={x + 10} y="230">counter = <tspan className="os-t-b">{j.value}</tspan></text>
            {j.code.map((code, i) => <g key={i}>
              <rect x={x + 10 + i * 52} y="242" width="48" height="28" className={i < j.pc ? "os-box os-box--band" : "os-box"} />
              {i === j.pc && <rect x={x + 10 + i * 52} y="242" width="48" height="28" className="os-select" />}
              <text x={x + 34 + i * 52} y="261" textAnchor="middle" className={i < j.pc ? "os-t-dim os-t-m" : "os-t-m"}>{code}</text>
            </g>)}
            <text x={x + 10} y="296" className="os-t-s">{j.pc >= j.code.length ? 'all three done' : `next: instruction ${j.pc + 1}`}</text>
          </g>;
        })}
      </Drawing>
      <div className="os-controls">
        <StepButtons step={step} count={trace.length} setStep={setStep} what={`time ${s.time} of ${last}`} />
        <label>Time slice<select value={quantum} onChange={e => choose(Number(e.target.value), io)}><option value="1">1 interval</option><option value="2">2 intervals</option></select></label>
        <label>A's middle instruction<select value={String(io)} onChange={e => choose(quantum, e.target.value === 'true')}><option value="true">request I/O</option><option value="false">add 1</option></select></label>
      </div>
      <p className="os-readout" aria-live="polite"><strong>Time {s.time}.</strong> {s.note}{s.ready.length ? ` Ready queue: ${s.ready.join(' → ')}.` : ''}</p>
    </div>
  </Investigation>;
}

// Section 4: translate one virtual byte for A or B.
const pageNames = [["page 0", "r-x"], ["page 1", "rw-"], ["page 2", "rw-"], ["page 3", "unmapped"]];
function useRoving(count, value, onPick) {
  const refs = useRef([]);
  const keyDown = e => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next = null;
    if (delta) next = (value + delta + count) % count;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    if (next === null) return;
    e.preventDefault(); onPick(next); refs.current[next]?.focus();
  };
  return { refs, keyDown };
}
export function AddressTranslationLab() {
  const ids = useOsIds();
  const [process, setProcess] = useState('A'), [address, setAddress] = useState(22), [access, setAccess] = useState('read');
  const m = translationModel(process, address, access), text = translationText(m);
  const tone = process === 'A' ? 'a' : 'b', tt = process === 'A' ? 'os-t-a' : 'os-t-bl';
  const pages = useRoving(4, m.page, p => setAddress(p * 16 + m.offset));
  const cells = useRoving(16, m.offset, o => setAddress(m.page * 16 + o));
  const reached = m.physical !== null, cw = 22.5, cx = m.offset * cw;
  const frameLabel = m.kind === 'resident' ? `frame ${m.frame}` : m.kind === 'demand' ? `new frame ${m.frame}` : 'no frame';
  return <Investigation id="os-translation" kicker="Virtual byte, page entry, physical byte" title="Can the same address identify different data?">
    <div className="os-lab-body">
      <Drawing W={360} H={310} interactive label={`Translation for process ${process}: ${text.split}; ${text.entry}; ${m.physical === null ? "no physical byte" : "physical byte " + m.physical}. Choose a page, then a byte; arrow keys move within each row.`}>
        <OsDefs ids={ids} />
        <text x="0" y="14" className={`os-t-h ${tt}`}>Process {process} · virtual pages</text>
        <g role="radiogroup" aria-label={`Virtual page of process ${process}`}>
          {pageNames.map(([name, rights], i) => {
            const x = i * 91.33, on = i === m.page;
            return <g key={i} role="radio" aria-checked={on} aria-label={`${name}, ${rights === 'unmapped' ? 'unmapped' : rights + (i === 2 ? ', not resident' : '')}`} tabIndex={on ? 0 : -1} ref={el => (pages.refs.current[i] = el)} onKeyDown={pages.keyDown} onClick={() => setAddress(i * 16 + m.offset)}>
              {i === 3 ? <Unmapped ids={ids} x={x} y={22} w={86} h={44} /> : <rect x={x} y="22" width="86" height="44" className={i === 2 ? `os-out-${tone}` : `os-fill-${tone}`} />}
              {on && <rect x={x} y="22" width="86" height="44" className="os-select" />}
              <rect x={x + 2} y="24" width="82" height="40" className="os-focus" />
              <text x={x + 43} y="41" textAnchor="middle" className={i === 3 ? "os-t-dim" : on ? "os-t-b" : ""}>{name}</text>
              <text x={x + 43} y="58" textAnchor="middle" className={i === 3 ? "os-t-dim" : i === 2 ? "" : "os-t-m"}>{i === 2 ? 'rw-, absent' : rights}</text>
            </g>;
          })}
        </g>
        <text x="0" y="92" className="os-t-b">page {m.page}: virtual bytes</text><text x="360" y="92" textAnchor="end" className="os-t-s">offset {m.offset}</text>
        <g role="radiogroup" aria-label={`Byte within page ${m.page}`}>
          {Array.from({ length: 16 }, (_, k) => {
            const on = k === m.offset, v = m.page * 16 + k;
            return <g key={k} role="radio" aria-checked={on} aria-label={`virtual byte ${v}, offset ${k}`} tabIndex={on ? 0 : -1} ref={el => (cells.refs.current[k] = el)} onKeyDown={cells.keyDown} onClick={() => setAddress(v)}>
              <rect x={k * cw} y="100" width={cw} height="28" className={on ? "os-fill-n" : "os-box"} />
              <rect x={k * cw + 1.5} y="101.5" width={cw - 3} height="25" className="os-focus" />
              <text x={k * cw + cw / 2} y="119" textAnchor="middle" className={on ? "os-t-b" : "os-t-s"}>{v}</text>
            </g>;
          })}
        </g>
        <rect x={cx} y="100" width={cw} height="28" className="os-select" pointerEvents="none" />
        <Arrow ids={ids} d={`M${cx + cw / 2},130 L${cx + cw / 2},150`} tone={tone} />
        <rect x="0" y="152" width="360" height="34" rx="4" className={m.kind === 'resident' ? "os-box" : m.kind === 'demand' ? "os-box--ghost" : "os-box os-box--stop"} />
        <text x="10" y="174" className={m.entry ? "" : "os-t-stop"}>{text.entry.replace(`${process}'s page table: `, 'page table: ')}</text>
        {reached && <Arrow ids={ids} d={`M${cx + cw / 2},188 L${cx + cw / 2},212`} tone={tone} />}
        {reached ? Array.from({ length: 16 }, (_, k) => <g key={k}>
          <rect x={k * cw} y="216" width={cw} height="28" className={k === m.offset ? `os-fill-${tone}` : "os-box"} />
          <text x={k * cw + cw / 2} y="235" textAnchor="middle" className={k === m.offset ? "os-t-b" : "os-t-s"}>{m.frame * 16 + k}</text>
        </g>) : <g><rect x="0" y="216" width="360" height="28" className="os-box--ghost" /><StopMark x={cx + cw / 2} y={230} /><text x={cx + cw / 2 > 180 ? cx - 6 : cx + cw + 6} y="235" textAnchor={cx + cw / 2 > 180 ? "end" : "start"} className="os-t-stop">no physical byte</text></g>}
        <text x="0" y="264" className={`os-t-b ${reached ? tt : 'os-t-stop'}`}>{frameLabel}</text>
        {reached && <text x="360" y="264" textAnchor="end" className="os-t-s">physical bytes {m.frame * 16}–{m.frame * 16 + 15}</text>}
        <text x="0" y="288" className="os-t-m">{text.split}</text>
        <text x="0" y="306" className={`os-t-m ${reached ? tt : 'os-t-stop'}`}>{reached ? `physical ${m.physical} = ${m.frame} × 16 + ${m.offset}` : m.kind === 'protection' ? 'protection fault' : 'invalid access'}</text>
      </Drawing>
      <div className="os-controls">
        <Toggle label="Process" options={[['A', 'A'], ['B', 'B']]} value={process} onChange={setProcess} />
        <Toggle label="Access" options={[['read', 'Read'], ['write', 'Write 99']]} value={access} onChange={setAccess} />
      </div>
      <p className="os-readout" aria-live="polite">{text.result}</p>
    </div>
  </Investigation>;
}

// Section 6: copy-on-write against an explicitly shared mapping.
export function CopyOnWriteLab() {
  const ids = useOsIds();
  const [shared, setShared] = useState(false), trace = sharingTrace(shared), last = trace.length - 1;
  const [step, setStep] = useState(last), s = trace[step];
  const fy = { 3: 40, 4: 128, 5: 216 };
  const entry = (id) => shared ? 'rw- · shared' : step >= 2 && id === 'B' ? 'rw- · own copy' : 'r-- · copy on write';
  return <Investigation id="os-sharing" kicker="Private behaviour can start with shared storage" title="Why can copying wait until the first write?">
    <div className="os-lab-body">
      <Drawing W={360} H={292} label={`${s.phase}. A's page 1 maps to frame ${s.aFrame} and reads ${s.aValue}. B's page 1 maps to frame ${s.bFrame} and reads ${s.bValue}. Frames: ${Object.entries(s.frames).map(([f, v]) => `frame ${f} holds ${v}`).join(', ')}.`}>
        <OsDefs ids={ids} />
        <text x="0" y="14" className="os-t-s">page-table entries</text><text x="232" y="14" className="os-t-s">physical frames</text>
        {['A', 'B'].map((id, i) => {
          const y = 40 + i * 176, tone = id === 'A' ? 'a' : 'b', f = id === 'A' ? s.aFrame : s.bFrame, v = id === 'A' ? s.aValue : s.bValue;
          const ty = fy[f] + 30 + (s.aFrame === s.bFrame ? (id === 'A' ? -9 : 9) : 0);
          return <g key={id}>
            <rect x="0" y={y} width="164" height="60" rx="5" className={`os-box os-box--${tone}`} />
            <text x="10" y={y + 20} className={`os-t-b ${tone === 'a' ? 'os-t-a' : 'os-t-bl'}`}>{id}'s page 1 → frame {f}</text>
            <text x="10" y={y + 38} className="os-t-m">{entry(id)}</text>
            <text x="10" y={y + 54} className="os-t-s">reads {v}</text>
            <path d={`M166,${y + 30} C198,${y + 30} 198,${ty} 228,${ty}`} className={`os-ln os-ln--${tone}`} markerEnd={`url(#${ids[tone]})`} />
          </g>;
        })}
        {[3, 4, 5].map(f => {
          const has = f in s.frames, y = fy[f];
          return <g key={f}>
            <rect x="232" y={y} width="128" height="60" rx="4" className={has ? "os-box" : "os-box--ghost"} />
            <text x="244" y={y + 24} className={has ? "os-t-b" : "os-t-dim"}>frame {f}</text>
            <text x="244" y={y + 46} className={has ? "" : "os-t-dim"}>{has ? `value ${s.frames[f]}` : f === 4 ? 'other data' : 'free'}</text>
          </g>;
        })}
      </Drawing>
      <div className="os-controls">
        <Toggle label="Mapping" options={[[false, 'Private (copy on write)'], [true, 'Shared']]} value={shared} onChange={v => { setShared(v); setStep(sharingTrace(v).length - 1); }} />
        <StepButtons step={step} count={trace.length} setStep={setStep} what={`step ${step + 1} of ${trace.length}: ${s.phase.toLowerCase()}`} />
      </div>
      <p className="os-readout" aria-live="polite">{s.note}</p>
    </div>
  </Investigation>;
}
