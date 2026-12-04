import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, Lines, NumberField, ink, textWidth, wrap } from './data-processing-loading/DpShared.jsx';
import { Cell } from './data-processing-loading/DpFigures.jsx';
import { paddingPlan, dataOwnership } from '../../data/data-processing-models.js';

const LINE = 1.3;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ============================================================ §4 · padded batch rectangles */

function paddingLayout(W, fs, plan) {
  const gutter = textWidth('ID 4', fs) + 0.7 * fs;
  const widest = Math.max(...plan.batches.map(b => b.width));
  const gap = 0.2 * fs;
  const cell = Math.min(1.8 * fs, (W - gutter - 8 - (widest - 1) * gap) / widest);
  let y = 4;
  const batches = plan.batches.map((batch, b) => {
    const slots = batch.width * batch.rows.length;
    const real = batch.rows.reduce((s, r) => s + r.length, 0);
    const title = wrap(`batch ${b + 1} · ${batch.rows.length} × ${batch.width} = ${slots} slots, ${slots - real} padding`, fs, W - 8);
    const titleY = y; y += title.length * LINE * fs + 0.25 * fs;
    const rows = batch.rows.map(() => { const at = y; y += cell + gap; return at; });
    y += 0.9 * fs;
    return { batch, title, titleY, rows };
  });
  return { gutter, cell, gap, batches, height: y - 0.9 * fs + 6 };
}

function PaddingDrawing({ plan }) {
  const describe = `${plan.batches.map((batch, b) => `Batch ${b + 1} is ${batch.rows.length} rows by ${batch.width} positions: ${batch.rows.map(r => `ID ${r.id} has ${r.length} real positions and ${batch.width - r.length} padding`).join('; ')}.`).join(' ')} In total ${plan.valid} real positions use ${plan.allocated} allocated slots.`;
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => paddingLayout(W, fs, plan).height}>{({ width: W, fs }) => {
    const L = paddingLayout(W, fs, plan);
    const out = [];
    L.batches.forEach(({ batch, title, titleY, rows }, b) => {
      out.push(<Lines key={`t${b}`} x={4} y={titleY + 0.95 * fs} lines={title} fs={fs} fill={ink.text} weight={600} />);
      batch.rows.forEach((row, r) => {
        const y = rows[r];
        out.push(<Label key={`id${b}${r}`} x={4} y={y + L.cell / 2 + 0.36 * fs} fill={ink.data}>{`ID ${row.id}`}</Label>);
        for (let p = 0; p < batch.width; p += 1) {
          const realCell = p < row.length;
          out.push(<Cell key={`c${b}${r}${p}`} x={L.gutter + p * (L.cell + L.gap)} y={y} w={L.cell} h={L.cell} text={realCell ? '1' : '0'} role={realCell ? 'data' : 'dim'} hatch={realCell ? undefined : 'dp-pad-hatch'} fs={fs} />);
        }
      });
    });
    return <>
      <defs><pattern id="dp-pad-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="#111213" /><line x1="0" y1="0" x2="0" y2="6" stroke="#4a4e53" strokeWidth="2" />
      </pattern></defs>
      {out}
    </>;
  }}</Canvas>;
}

export function PaddingBudgetLab() {
  const [lengths, setLengths] = useState([2, 9, 3, 8]), [order, setOrder] = useState('adjacent');
  const plan = paddingPlan(lengths, order === 'length'), baseline = paddingPlan(lengths, false);
  const saved = baseline.allocated - plan.allocated;
  return <Investigation id="padding-budget" kicker="Investigation" title="Batch the same sequences with less empty space">
    <Key items={[
      { name: 'real token, mask 1', colour: ink.data, fill: ink.dataFill, mark: 'box' },
      { name: 'padding, mask 0', colour: ink.dim, dash: '4 3', mark: 'box' },
    ]} />
    <PaddingDrawing plan={plan} />
    <div className="dp-controls">
      <p className="dp-group-label">Lengths, 1 to 12</p>
      <div className="dp-numbers">{lengths.map((length, index) => <NumberField key={index} label={`ID ${index + 1}`} ariaLabel={`ID ${index + 1} length`} value={length} min={1} max={12}
        onChange={value => setLengths(current => current.map((item, at) => (at === index ? value : item)))} />)}</div>
      <Choice label="Pair sequences by" value={order} onChange={setOrder} options={[['adjacent', 'Adjacent IDs'], ['length', 'Nearby lengths']]} />
      <button type="button" className="dp-reset" onClick={() => { setLengths([2, 9, 3, 8]); setOrder('adjacent'); }}>Reset</button>
    </div>
    <p className="dp-readout" aria-live="polite">
      {plan.valid} real tokens in {plan.allocated} allocated slots, so {plural(plan.padding, 'padding slot')}.{' '}
      {order === 'length'
        ? (saved > 0 ? `Pairing by length saves ${plural(saved, 'slot')} against adjacent IDs (${baseline.allocated}).` : `Adjacent IDs need ${baseline.allocated} slots as well, so sorting saves nothing here.`)
        : 'Switch to nearby lengths to compare the same sequences.'}
    </p>
  </Investigation>;
}

/* ============================================================ §5 · worker ownership */

const rankInk = [
  { stroke: ink.data, fill: ink.dataFill, text: ink.data },
  { stroke: ink.param, fill: ink.paramFill, text: ink.param },
  { stroke: ink.computed, fill: ink.computedFill, text: ink.computed },
];

function ownershipLayout(W, fs, result, count) {
  const cell = textWidth('15', fs) + 0.8 * fs, ch = 1.6 * fs, gap = 0.3 * fs;
  const perRow = Math.max(1, Math.min(count, Math.floor((W - 8 + gap) / (cell + gap))));
  const streamRows = Math.ceil(count / perRow);
  const pos = id => ({ x: 4 + (id % perRow) * (cell + gap), row: Math.floor(id / perRow) });
  let y = 4;
  const head = wrap(result.replicated
    ? `source IDs 0–${count - 1}; every worker reads all of them`
    : `source IDs 0–${count - 1}; the number under each ID is its owner q = i mod ${result.ownerCount}`, fs, W - 8);
  const headY = y; y += head.length * LINE * fs + 0.3 * fs;
  const streamTop = y; const streamRowH = ch + 1.35 * fs;
  y += streamRows * streamRowH + 0.5 * fs;
  const lanes = result.owners.map(owner => {
    const label = wrap(`owner ${owner.owner} = rank ${owner.rank}, worker ${owner.worker}${result.replicated ? ` · reads all ${count}` : ` · ${plural(owner.ids.length, 'row')}`}`, fs, W - 8);
    const labelY = y; y += label.length * LINE * fs + 0.2 * fs;
    const top = y;
    const rowsUsed = owner.ids.length ? Math.floor(owner.ids[owner.ids.length - 1] / perRow) + 1 : 1;
    y += rowsUsed * (ch + gap) + 0.6 * fs;
    return { owner, label, labelY, top };
  });
  return { cell, ch, gap, perRow, pos, head, headY, streamTop, streamRowH, lanes, height: y - 0.6 * fs + 6 };
}

function OwnershipDrawing({ result, count, ranks, workers }) {
  const describe = result.replicated
    ? `${count} source IDs and ${result.ownerCount} workers (${ranks} ranks × ${workers} workers). Every worker reads every ID, so each ID is yielded ${result.ownerCount} times: ${result.yielded} records, ${count} unique.`
    : `${count} source IDs shared among ${result.ownerCount} owners (${ranks} ranks × ${workers} workers). ID i goes to owner i mod ${result.ownerCount}. ${result.owners.map(o => `Owner ${o.owner} (rank ${o.rank}, worker ${o.worker}) receives ${o.ids.length ? o.ids.join(', ') : 'no IDs'}.`).join(' ')}`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => ownershipLayout(W, fs, result, count).height}>{({ width: W, fs }) => {
    const L = ownershipLayout(W, fs, result, count);
    const out = [];
    out.push(<Lines key="hd" x={4} y={L.headY + 0.95 * fs} lines={L.head} fs={fs} fill={ink.text} weight={600} />);
    for (let id = 0; id < count; id += 1) {
      const p = L.pos(id), y = L.streamTop + p.row * L.streamRowH;
      const owner = id % result.ownerCount, rank = Math.floor(owner / workers);
      const s = result.replicated ? { stroke: ink.axis, fill: '#141516', text: ink.text } : rankInk[rank];
      out.push(<g key={`s${id}`}>
        <rect x={p.x} y={y} width={L.cell} height={L.ch} rx="2" fill={s.fill} stroke={s.stroke} strokeWidth="1.3" />
        <Label x={p.x + L.cell / 2} y={y + L.ch / 2 + 0.36 * fs} anchor="middle" fill={s.text}>{String(id)}</Label>
        {!result.replicated && <Label x={p.x + L.cell / 2} y={y + L.ch + 1.05 * fs} anchor="middle" fill={ink.muted}>{String(owner)}</Label>}
      </g>);
    }
    L.lanes.forEach(({ owner, label, labelY, top }) => {
      const s = rankInk[owner.rank];
      out.push(<Lines key={`l${owner.owner}`} x={4} y={labelY + 0.95 * fs} lines={label} fs={fs} fill={s.text} />);
      owner.ids.forEach(id => {
        const p = L.pos(id);
        out.push(<Cell key={`c${owner.owner}-${id}`} x={p.x} y={top + p.row * (L.ch + L.gap)} w={L.cell} h={L.ch} text={String(id)} role={result.replicated && result.ownerCount > 1 ? 'wrong' : ['data', 'param', 'computed'][owner.rank]} fs={fs} />);
      });
      if (!owner.ids.length) out.push(<Label key={`e${owner.owner}`} x={4} y={top + L.ch / 2 + 0.36 * fs} fill={ink.muted}>no rows</Label>);
    });
    return out;
  }}</Canvas>;
}

export function DataOwnershipLab() {
  const [count, setCount] = useState(13), [ranks, setRanks] = useState(2), [workers, setWorkers] = useState(2), [rule, setRule] = useState('partition');
  const replicated = rule === 'replicate';
  const result = { ...dataOwnership(count, ranks, workers, replicated), replicated };
  return <Investigation id="data-ownership" kicker="Investigation" title="Who owns each stream record?">
    <OwnershipDrawing result={result} count={count} ranks={ranks} workers={workers} />
    <div className="dp-controls">
      <div className="dp-numbers">
        <NumberField label="Source rows" value={count} onChange={setCount} min={1} max={16} />
        <NumberField label="Ranks R" value={ranks} onChange={setRanks} min={1} max={3} />
        <NumberField label="Workers K" value={workers} onChange={setWorkers} min={1} max={3} />
      </div>
      <Choice label="Each worker" value={rule} onChange={setRule} options={[['partition', 'Keeps IDs it owns'], ['replicate', 'Reads every row (bug)']]} />
      <button type="button" className="dp-reset" onClick={() => { setCount(13); setRanks(2); setWorkers(2); setRule('partition'); }}>Reset</button>
    </div>
    <p className="dp-readout" aria-live="polite">
      {result.yielded} yielded · {result.unique} unique · {result.duplicates} duplicate {result.duplicates === 1 ? 'copy' : 'copies'}.{' '}
      {result.duplicates
        ? 'Training would still run while silently repeating observations; only the IDs reveal it.'
        : 'Every source ID has exactly one owner. Scheduling can still interleave the owners differently.'}
    </p>
  </Investigation>;
}
