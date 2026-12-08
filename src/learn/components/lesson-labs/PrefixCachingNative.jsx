import { useState } from 'react';
import { color } from '../../data/prefix-caching-models.js';
import { Figure, Graph, Edge, Node, Controls, Select, Stepper, Table, useObservations, Status, vec } from './PrefixCachingShared.jsx';
function SnapshotColumn({ x, column, narrow }) {
  const rows = column === 0 ? 8 : 20;
  const [lw, cw, gap, y0] = narrow ? [16, 50, 52, 120] : [18, 75, 78, 112];
  return <g>
    <text x={narrow ? x + lw + 4 : x} y={y0 - (narrow ? 6 : 12)}>{narrow ? 'K / V' : 'position · K / V vectors'}</text>
    {Array.from({ length: rows }, (_, p) => {
      const occupied = column === 0 || p < 12, tone = p < 8 ? color(p + 1) : column === 1 ? '#6daeff' : '#ff91b4';
      return <g key={p}>
        <text x={x + lw} y={y0 + 16 + p * 22} textAnchor="end">{p}</text>
        {['K', 'V'].map((name, f) => <g key={name}>
          <rect x={x + lw + 4 + f * gap} y={y0 + p * 22} width={cw} height="21" fill={occupied ? `${tone}22` : '#222630'} stroke={occupied ? tone : '#575e6d'} strokeDasharray={!occupied ? '3 3' : undefined} />
          <text x={x + lw + 4 + cw / 2 + f * gap} y={y0 + 16 + p * 22} textAnchor="middle">{occupied ? `${name}[${p},:]` : 'unused'}</text>
        </g>)}
      </g>;
    })}
  </g>;
}
export function PcSnapshot() {
  return <Figure id="D19" caption="Schematic occupied-position view of the executed TinyLM snapshot: each drawn position represents K and V across two layers, four heads and four features. Only eight occupied rows are copied (4096 bytes); each branch reserves capacity twenty (10240 bytes). Symbols show identity and extent, not invented tensor values.">
    <Graph label="Kept prefix copied into two capacity-backed K/V arrays" width={760} height={680} narrow={{ width: 380, height: 615 }}>
      {narrow => narrow ? <>
        <path d="M64 40V26H316V36" fill="none" stroke="#62d7e2" strokeWidth="2" />
        <Edge x1={190} y1={26} x2={190} y2={40} tone="#62d7e2" />
        <Edge x1={316} y1={28} x2={316} y2={40} tone="#62d7e2" />
        <text x="190" y="16" textAnchor="middle" fill="#62d7e2">copy rows 0–7</text>
        <Node x={4} y={42} width={120} height={50} label="base: 8" sub="kept prefix" tone="#62d7e2" />
        <Node x={130} y={42} width={120} height={50} label="branch A: 12" sub="tail 9–12" tone="#6daeff" />
        <Node x={256} y={42} width={120} height={50} label="branch B: 12" sub="tail 13–16" tone="#ff91b4" />
        {[4, 130, 256].map((x, column) => <SnapshotColumn key={x} x={x} column={column} narrow />)}
        <text x="4" y="584">Rows 8–11: new suffix work.</text>
        <text x="4" y="606">Dashed rows 12–19: capacity, not history.</text>
      </> : <>
        <Node x={30} y={15} width={200} height={55} label="base: length 8" sub="unchanged occupied prefix" tone="#62d7e2" />
        <Node x={300} y={15} width={190} height={55} label="branch A: length 12" sub="same-weight tail 9–12" tone="#6daeff" />
        <Node x={545} y={15} width={195} height={55} label="branch B: length 12" sub="same-weight tail 13–16" tone="#ff91b4" />
        <Edge x1={230} y1={42} x2={298} y2={42} label="copy" tone="#62d7e2" />
        {[30, 300, 545].map((x, column) => <SnapshotColumn key={x} x={x} column={column} />)}
        <path d="M130 300V610H525V42H530" fill="none" stroke="#62d7e2" strokeWidth="2" />
        <Edge x1={525} y1={42} x2={543} y2={42} tone="#62d7e2" />
        <text x="140" y="595" fill="#62d7e2">copy occupied 0–7 to B</text>
        <text x="30" y="655">Rows 8–11 are new suffix work. Dashed rows 12–19 are capacity, not valid history.</text>
      </>}
    </Graph>
  </Figure>;
}
export function PcNative() {
  const { data, error, retry } = useObservations(), [caseId, setCase] = useState('0');
  if (!data) return <Figure id="D20" caption="The saved four-case CPU comparison."><Status error={error} retry={retry} /></Figure>;
  const row = data.native.cases[Number(caseId)], c = row.comparison;
  return <Figure id="D20" caption="These are the saved Pythia-14m FP64/eager results, not a browser model run. Each branch copies DynamicCache; equal logits within the criterion do not establish zero-copy storage or speed.">
    <div className="pc-idlist">
      <p>Prefix IDs, positions 0–{row.prefix_length - 1} ({row.prefix_length} rows):</p>
      <p className="pc-ids">{row.prefix_ids.join(' ')}</p>
      <p>Tail {row.tail_index} IDs, positions {row.prefix_length}–{row.prefix_length + row.tail_ids.length - 1}:</p>
      <p className="pc-ids">{row.tail_ids.join(' ')}</p>
    </div>
    <Controls reset={() => setCase('0')}>
      <Select label="Saved native comparison" value={caseId} onChange={setCase} options={data.native.cases.map((r, i) => [String(i), `Prefix ${r.prefix_length}, tail ${r.tail_index}`])} />
    </Controls>
    <Table label="All-tail numerical and memory evidence" headers={['Quantity', 'Saved value']} rows={[['Maximum absolute error', c.max_absolute_error], ['Copied prefix bytes', row.copied_prefix_bytes], ['Branch occupied / backing bytes', `${row.branch.occupied_bytes} / ${row.branch.backing_bytes}`], ['K and V shape at each of 6 layers', vec(row.branch.layers[0].keys)], ['Compared logits', c.compared_elements], ['Absolute / relative tolerance', `${c.atol} / ${c.rtol}`], ['Tolerance failures', c.mismatched_elements], ['Top-1 IDs agree', c.top1_matches ? 'yes' : 'no'], ['Base prefix unchanged', row.base_unchanged ? 'yes' : 'no'], ['Independent branch storage', row.independent_branch_storage ? 'yes (copies)' : 'no'], ['Versions', `Torch ${data.native.torch}; Transformers ${data.native.transformers}`]]} />
    <p>Four cases, {data.native.calls} forwards in total. Criterion: |cached − reference| ≤ atol + rtol × |reference|.</p>
  </Figure>;
}
export function PcAllocator() {
  const { data, error, retry } = useObservations(), [step, setStep] = useState(6), [layer, setLayer] = useState('0');
  if (!data) return <Figure id="D21" caption="Pinned allocator state and backing addresses."><Status error={error} retry={retry} /></Figure>;
  const events = data.allocator_events, e = events[Math.min(step, events.length - 1)], s = e.state, addresses = data.allocator.addresses[Number(layer)], blocks = [5, 4, 3, 2];
  const refs = n => Object.entries(s.tables).filter(([, t]) => t.includes(n)).map(([r]) => r), base = addresses.A_key_addresses[0];
  const sub = n => refs(n).length ? `owners ${refs(n).join('+')}` : s.retained.includes(n) ? 'inactive, reusable' : s.free_sectors === 4 ? 'sector returned' : 'unowned';
  return <Figure id="D21" caption="Observed allocator IDs and state. The shared-reference dictionary lists only multiply referenced blocks, so absence there is not a zero-owner claim. Owner labels in the drawing come from the observed request tables. The address comparison is the saved both-active observation at the selected layer.">
    <Graph label="Native physical blocks with current observed owners" width={740} height={275} narrow={{ width: 380, height: 336 }}>
      {narrow => <>
        {blocks.map((n, i) => {
          const x = narrow ? 4 + (i % 2) * 192 : 10 + i * 183, y = narrow ? Math.floor(i / 2) * 140 : 0, w = narrow ? 180 : 170;
          const occupied = refs(n).length || s.retained.includes(n);
          return <g key={n}>
            <Node x={x} y={y + (narrow ? 8 : 35)} width={w} height={narrow ? 58 : 70} label={`block ${n}`} sub={sub(n)} tone={n >= 4 ? '#62d7e2' : n === 3 ? '#6daeff' : '#ff91b4'} />
            {[0, 1, 2, 3].map(j => <rect key={j} x={x + 10 + j * (narrow ? 40 : 38)} y={y + (narrow ? 74 : 125)} width={narrow ? 36 : 35} height={narrow ? 30 : 36} fill={occupied ? '#62d7e218' : '#252833'} stroke="#81899b" />)}
            <text x={x} y={y + (narrow ? 126 : 192)}>512 B / 2 layers</text>
          </g>;
        })}
        {narrow ? <>
          <text x="4" y="304">Two required trash sectors add 1024 B;</text>
          <text x="4" y="326">total backing allocation is 3072 B.</text>
        </> : <text x="10" y="245">Two required trash sectors add 1024 B; total backing allocation is 3072 B.</text>}
      </>}
    </Graph>
    <Stepper step={Math.min(step, events.length - 1)} setStep={setStep} max={events.length - 1} reset={() => setStep(6)} />
    <p><strong>Event: {e.name}</strong></p>
    <Table label="Exact event state" headers={['Field', 'Observed value']} rows={Object.entries(s.tables).map(([r, t]) => [r + ' table', vec(t)]).concat([['Inactive, reusable blocks', vec(s.retained)], ['Free blocks', s.free_blocks], ['Free sectors', s.free_sectors], ['Shared-reference dictionary', JSON.stringify(s.shared_ref_counts).replace(/,/g, ', ')]])} />
    <p>{s.free_sectors === 4 ? 'All four sectors are returned outward; zero assigned free blocks does not mean a leak.' : 'The free-block count belongs to the allocator; the outer free-sector count is separate.'}</p>
    <Controls reset={() => setLayer('0')}>
      <Select label="Address layer" value={layer} onChange={setLayer} options={[[0, 'Layer 0'], [1, 'Layer 1']]} />
    </Controls>
    <Table label={`Both-active byte offsets from A's first key address (${base}); this comparison does not depend on the event above`} headers={['Position', 'A key offset', 'B key offset', 'A value offset', 'B value offset']} rows={addresses.A_key_addresses.map((n, i) => [i, n - base, addresses.B_key_addresses[i] - base, addresses.A_value_addresses[i] - base, addresses.B_value_addresses[i] - base])} />
  </Figure>;
}
