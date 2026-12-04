import { useState } from "react";
import { Investigation } from "./LessonInvestigation.jsx";
import { Check, Cross, Drawing } from "./ScientificFileFigures.jsx";
import { changedCell, csvLine, gateModel, measurementCases, publicationTrace } from "../../data/scientific-file-models.js";
import "./file-io.css";

const gateLabels = [
  'sample_id: three digits, not used before',
  'convert temperature: blank → None, else float',
  'temperature: None, or finite from −80 to 80',
  'unit: exactly C',
  'site: not blank',
];

/** The source text of one record, with the field this variation changes underlined in amber. */
function SourceLine({ row, mark, y }) {
  const parts = row.map(cell => cell.includes(',') ? `"${cell}"` : cell);
  return <text x="68" y={y} className="fio-m">{parts.map((part, i) => <tspan key={i}>{i > 0 && ','}{i === mark ? <tspan className="fio-ta" fontWeight="700" textDecoration="underline">{part}</tspan> : part}</tspan>)}</text>;
}

// Section 3: three records pass through the schema's gates, top to bottom.
export function FileSchemaLab() {
  const [caseId, setCaseId] = useState('valid');
  const model = gateModel(caseId);
  const changed = changedCell[caseId];
  const failure = model.failures[0];
  const top = g => 146 + g * 64, col = r => r * 121;
  const verdict = model.accepted
    ? <><strong>Accepted: 3 records, 2 measured, 1 missing.</strong> The mean of the measured values is (18.5 + 0.0) / 2 = 9.25 °C.</>
    : <><strong>Rejected: nothing is published.</strong> Record {failure.record + 1} stops at the {['sample_id', 'conversion', 'range', 'unit', 'site'][failure.gate]} gate: {failure.detail}.</>;
  const label = `Header: sample_id, temperature, unit, site, accepted. ${model.cells.map((row, g) => `${gateLabels[g]}: ${row.map((cell, r) => `record ${r + 1} ${cell.text || 'no value'} ${cell.status === 'pass' ? 'passes' : cell.status === 'fail' ? 'fails' : ''}`).join('; ')}`).join('. ')}. Batch ${model.accepted ? 'accepted' : 'rejected, nothing published'}.`;
  return <Investigation id="file-schema" kicker="Schema gates" title="Which gate should stop this batch?">
    <div className="fio-lab-body">
      <Drawing W={360} H={512} label={`Source text: ${model.rows.map((row, r) => `record ${r + 1} ${csvLine(row)}`).join('; ')}. ${label}`}>
        <text x="0" y="12" className="fio-s">source text, one line per record</text>
        {model.rows.map((row, r) => <g key={r}><text x="0" y={34 + r * 20} className="fio-s">record {r + 1}</text><SourceLine row={row} y={34 + r * 20} mark={changed && changed[0] === r ? changed[1] : null} /></g>)}
        {[0, 1, 2].map(r => <text key={r} x={col(r) + 58} y="92" textAnchor="middle" className="fio-s">record {r + 1}</text>)}
        <rect x="0" y="100" width="360" height="40" className="fio-box" />
        <text x="10" y="116" className="fio-s">header: four names, in this order</text>
        <text x="10" y="133" className="fio-m">sample_id,temperature,unit,site</text>
        <Check x={344} y={124} />
        {model.cells.map((row, g) => <g key={g}>
          <text x="0" y={top(g) + 14} className="fio-s">{gateLabels[g]}</text>
          {row.map((cell, r) => {
            const x = col(r), y = top(g) + 20;
            const box = cell.status === 'fail' ? 'fio-box fio-box--x' : cell.status === 'skip' ? 'fio-box fio-box--ghost' : g === 1 || g === 2 ? 'fio-box fio-box--a' : 'fio-box';
            return <g key={r}>
              <rect x={x} y={y} width="118" height="34" className={box} />
              <text x={x + 4} y={y + 22} className={cell.status === 'skip' ? 'fio-dim' : `fio-m${cell.status === 'fail' ? ' fio-tx' : g === 1 || g === 2 ? ' fio-ta' : ''}`}>{cell.text}</text>
              {cell.status === 'pass' && <Check x={x + 110} y={y + 17} r={4} />}
              {cell.status === 'fail' && <Cross x={x + 110} y={y + 17} r={4} />}
            </g>;
          })}
        </g>)}
        {caseId === 'duplicate' && <path d={`M${col(2) + 30},${top(0) + 54} L${col(2) + 30},${top(0) + 59} L${col(0) + 30},${top(0) + 59} L${col(0) + 30},${top(0) + 54}`} className="fio-ln fio-ln--x" />}
        <rect x="0" y="472" width="360" height="40" className={model.accepted ? 'fio-box fio-box--a' : 'fio-box fio-box--x'} />
        {model.accepted ? <Check x={16} y={492} /> : <Cross x={16} y={492} />}
        <text x="32" y="497" className={model.accepted ? 'fio-h' : 'fio-h fio-tx'}>{model.accepted ? 'batch accepted: 3 records' : 'batch rejected: nothing published'}</text>
      </Drawing>
      <div className="fio-controls"><label>File variation<select value={caseId} onChange={e => setCaseId(e.target.value)}>
        {measurementCases.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label></div>
      <p className={model.accepted ? 'fio-readout' : 'fio-readout is-error'} aria-live="polite">{verdict}</p>
    </div>
  </Investigation>;
}

/** One file drawn as a card: its name, its role and its exact text, line by line. */
function FileCard({ y, contents, name, role, tone }) {
  const nameClass = `fio-m fio-h ${tone === 'published' ? 'fio-ta' : 'fio-tb'}`;
  if (contents === null) return <g>
    <rect x="0" y={y} width="360" height="70" className="fio-box fio-box--ghost" />
    <text x="10" y={y + 22} className={nameClass}>{name}</text>
    <text x="10" y={y + 42} className="fio-s">{role}</text>
    <text x="10" y={y + 62} className="fio-dim">no file at this name</text>
  </g>;
  const lines = contents.split('\n').filter(Boolean);
  const records = Math.max(0, lines.length - 1);
  return <g>
    <rect x="0" y={y} width="360" height="132" className={`fio-box fio-box--${tone === 'published' ? 'a' : 'b'}`} />
    <text x="10" y={y + 22} className={nameClass}>{name}</text>
    <text x="350" y={y + 22} textAnchor="end">{lines.length ? `${records} of 2 records` : 'empty: 0 bytes'}</text>
    <text x="10" y={y + 42} className="fio-s">{role}</text>
    <rect x="10" y={y + 50} width="340" height="74" className="fio-box" />
    {lines.map((line, i) => <text key={i} x="20" y={y + 70 + i * 20} className="fio-m">{line}</text>)}
    {lines.length > 0 && records < 2 && <g>
      <rect x="16" y={y + 56 + lines.length * 20} width="328" height="22" className="fio-box fio-box--split" />
      <text x="26" y={y + 72 + lines.length * 20} className="fio-tx">{2 - records} expected record{records === 1 ? '' : 's'} not written</text>
    </g>}
    {lines.length === 0 && <text x="20" y={y + 70} className="fio-dim">no header, no records</text>}
  </g>;
}

// Section 7: the published name and the staging name while a writer runs. Opens on the failed direct write.
export function FilePublicationLab() {
  const [strategy, setStrategy] = useState('direct');
  const [outcome, setOutcome] = useState('fail');
  const trace = publicationTrace(strategy, outcome === 'fail');
  const [step, setStep] = useState(trace.length - 1);
  const last = trace.length - 1, at = Math.min(step, last), state = trace[at];
  const choose = (s, o) => { setStrategy(s); setOutcome(o); setStep(publicationTrace(s, o === 'fail').length - 1); };
  const describe = (c, n) => c === null ? `${n}: no file` : c === '' ? `${n}: empty file` : `${n}: ${c.trim().split('\n').join(' / ')}`;
  return <Investigation id="file-publication" kicker="Publishing a file" title="What would a new reader find after a failed write?">
    <div className="fio-lab-body">
      <Drawing W={360} H={state.temporary === null ? 220 : 282} label={`${state.label}. ${describe(state.destination, 'Published name measurements.csv')}. ${describe(state.temporary, 'Staging name measurements.tmp')}.`}>
        <FileCard y={0} contents={state.destination} name="measurements.csv" role="published name: what a new reader opens" tone="published" />
        <FileCard y={150} contents={state.temporary} name="measurements.tmp" role="staging name: not yet published" tone="staging" />
      </Drawing>
      <div className="fio-controls">
        <label>Strategy<select value={strategy} onChange={e => choose(e.target.value, outcome)}><option value="direct">Write directly</option><option value="replace">Stage, then replace</option></select></label>
        <label>Writer<select value={outcome} onChange={e => choose(strategy, e.target.value)}><option value="fail">Fails after one record</option><option value="success">Finishes</option></select></label>
        <div>
          <button type="button" disabled={!at} onClick={() => setStep(at - 1)}>Back</button>
          <button type="button" disabled={at === last} onClick={() => setStep(at + 1)}>Next</button>
          <span className="fio-step">step {at + 1} of {trace.length}</span>
        </div>
      </div>
      <p className="fio-readout" aria-live="polite"><strong>{state.label}.</strong> {state.note}</p>
    </div>
  </Investigation>;
}
