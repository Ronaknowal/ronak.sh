import { useState } from 'react';
import { cacheColors, poolFixture, appendPool, releasePool, quantize, precisionTrace, latentTrace } from '../../data/kv-cache-models.js';
import { Figure, Controls, Range, Check, Select, Scroll, Table, Matrix, Pair, Arrow, Tokens, Bars, VectorPlot, Slots, fmt, vec } from './KvCacheShared.jsx';

export function KvPages() {
  const [pool, setPool] = useState(poolFixture);
  const [position, setPosition] = useState(9);
  const row = pool.requests.A;
  const selected = Math.min(position, row.length - 1);
  const logical = Math.floor(selected / pool.size);
  const physical = row.table[logical];
  const offset = selected % pool.size;
  return <Figure id="D20" caption="A scalar record coordinate makes addresses inspectable; the same table addresses complete K/V rows in paged_storage.py. Pages are exclusive here. Request B's release can free a nonadjacent page; exhausted appends leave live state unchanged.">
    <Arrow>A's position {selected} → logical block {logical}, offset {offset} → physical page {physical}</Arrow>
    <Matrix compact corner="page" title="Physical page pool · one row per page, columns are offsets 0–3" rows={pool.pages.map(page => page.map(value => value == null ? 'free' : value))}
      rowLabels={pool.pages.map((_, index) => String(index))} selected={physical} columnLabels={['0', '1', '2', '3']} />
    <Controls>
      <Range label="A's logical record position" value={selected} min={0} max={row.length - 1} onChange={setPosition} />
      <button type="button" onClick={() => setPool(previous => appendPool(previous, 'A', [previous.requests.A.length]))}>Append one A record</button>
      <button type="button" disabled={!pool.requests.B} onClick={() => setPool(previous => releasePool(previous, 'B'))}>Release request B</button>
      <button type="button" onClick={() => { setPool(poolFixture()); setPosition(9); }}>Restore the starting pool</button>
    </Controls>
    <p>Read record: {pool.pages[physical][offset]}. Free pages: {vec(pool.free)}.</p>
    {pool.error && <p role="status">{pool.error}</p>}
    <Table label="Request block tables" headers={['request', 'occupied records', 'physical pages in logical order']} cards
      rows={Object.entries(pool.requests).map(([id, entry]) => [id, entry.length, vec(entry.table)])} />
  </Figure>;
}

export function KvSharedPrefix() {
  return <Figure id="D21" caption="A shared read-only prefix can serve two continuations when its complete computation identity agrees. This drawing motivates sharing; this lesson's exclusive pool does not implement reference counts or copy-on-write.">
    <Tokens title="One valid prefix object" items={['the', 'cat', 'sat']} />
    <div className="kv-fork"><div className="kv-fork-line" /><Pair>
      <div><Arrow>↙ request A references the same prefix</Arrow><Tokens title="A owned continuation" items={['down', 'quietly']} offset={3} color={cacheColors[0]} /></div>
      <div><Arrow>↘ request B references the same prefix</Arrow><Tokens title="B owned continuation" items={['beside', 'Alice']} offset={3} color={cacheColors[1]} /></div>
    </Pair></div>
    <Slots title="A shared page of size 4 with three valid prefix cells" length={3} capacity={4} color={cacheColors[2]} labels />
    <p>The fourth slot is physically free but the page is shared. A continuation must not overwrite another request's history; private writable storage or copy-on-write resolves that next.</p>
  </Figure>;
}

export function KvPacking() {
  const [value, setValue] = useState(7 / 15);
  const [count, setCount] = useState(5);
  const [bits, setBits] = useState(4);
  const [constant, setConstant] = useState(false);
  const values = Array.from({ length: count }, (_, index) => constant ? 2.5 : [0, 1, value, 8 / 15, 3 / 15, .25, .7, .9][index]);
  const group = quantize(values, bits);
  return <Figure id="D22" caption="Each input array is one flattened group. Four-bit codes occupy low then high nibbles; an odd final count leaves one unused high nibble. One FP32 scale plus one FP32 offset costs eight bytes, separate from shape metadata and any full-precision residual.">
    <Matrix compact corner="i" identity={false} title="One group, one row per coordinate: input → code → decoded value"
      columnLabels={['FP32 input', `${bits}-bit code`, 'decoded']} rowLabels={group.source.map((_, index) => String(index))}
      rows={group.source.map((source, index) => [source, group.codes[index], group.reconstructed[index]])} />
    <Controls>
      <Range label="Coordinate 2 value" value={value} min={0} max={1} step="any" onChange={setValue} disabled={constant} />
      <button type="button" disabled={constant} onClick={() => setValue(7 / 15)}>Starting value 7/15</button>
      <Range label="Group coordinates" value={count} min={3} max={8} onChange={setCount} />
      <Select label="Code bits" value={bits} options={[[4, '4'], [8, '8']]} onChange={next => setBits(Number(next))} />
      <Check label="Constant group [2.5, …]" checked={constant} onChange={setConstant} />
    </Controls>
    <Matrix compact corner="byte" identity={false} title={bits === 4 ? 'Packed bytes: high nibble holds the odd code, low nibble the even code' : 'Packed bytes: one code per byte'}
      columnLabels={bits === 4 ? ['value', 'high', 'low'] : ['value', 'bits']} rowLabels={group.payload.map((_, index) => String(index))}
      rows={group.payload.map((byte, index) => bits === 4 ? [byte, 2 * index + 1 < count ? byte >> 4 : 'unused', byte & 15] : [byte, byte.toString(2).padStart(8, '0')])} />
    <p>Offset {fmt(group.offset)}; scale {fmt(group.scale)}. A constant group stores scale 0 and code 0 and reconstructs the offset.</p>
    <p>Storage: {group.bytes} uint8 payload bytes + 8 bytes for the FP32 scale and offset = {group.bytes + 8} bytes. The same values in FP16 take {group.fp16} bytes.</p>
  </Figure>;
}

function PrecisionWeights() {
  const [qx, setQx] = useState(.7);
  const [route, setRoute] = useState('both');
  const trace = precisionTrace({ qx, route });
  return <Figure id="D23b" caption="The same three stored records, read by the selected route. Quantized keys move the softmax weights; quantized values change the rows those weights mix.">
    <Pair keep><Bars title="Unquantized weights" values={trace.exact.weights} maximum={1} />
      <Bars title="Selected-route weights" values={trace.current.weights} maximum={1} /></Pair>
    <Controls>
      <Select label="Quantized parts" value={route} options={[["keys", 'K only'], ['values', 'V only'], ['both', 'K and V']]} onChange={setRoute} />
      <Range label="Query x (query y stays −0.4)" value={qx} min={-2} max={2} step={.05} onChange={setQx} />
    </Controls>
    <Pair><Matrix compact digits={3} title="Keys read" rows={trace.currentKeys} corner="" />
      <Matrix compact digits={3} title="Values read" rows={trace.currentValues} corner="" /></Pair>
  </Figure>;
}

export function KvPrecision() {
  const [qx, setQx] = useState(.7);
  const [value, setValue] = useState(.12);
  const [route, setRoute] = useState('both');
  const [equal, setEqual] = useState(false);
  const trace = precisionTrace({ qx, value, route, equal });
  const threshold = quantize([0, .49, 1]);
  return <><Figure id="D23" caption="Changing K changes scores and weights; changing V changes the values being mixed. These are numerical-coordinate experiments, not measured language-model quality. Equal values give a useful zero-effect case even if attention weights move.">
    <VectorPlot title="Unquantized and quantized attention outputs" vectors={[
      { label: 'unquantized', value: trace.exact.output, color: cacheColors[0] },
      { label: 'selected route', value: trace.current.output, color: cacheColors[2] },
    ]} />
    <Controls>
      <Select label="Quantized parts" value={route} options={[["keys", 'K only'], ['values', 'V only'], ['both', 'K and V']]} onChange={setRoute} />
      <Range label="Query x (query y stays −0.4)" value={qx} min={-2} max={2} step={.05} onChange={setQx} />
      <Range label="First value x" value={value} min={-1} max={1} step={.01} onChange={setValue} disabled={equal} />
      <Check label="All V coordinates equal 0.75" checked={equal} onChange={setEqual} />
    </Controls>
    <p>Maximum absolute output difference: {fmt(trace.error)}.</p>
    <Table label="Separate constructed close-decision example" headers={['coordinate', 'unquantized', 'reconstructed', 'above 0.48?']} cards
      rows={[["middle of [0, .49, 1]", .49, threshold.reconstructed[1], 'unquantized yes; reconstructed no']]} />
  </Figure><PrecisionWeights /></>;
}

export function KvOffload() {
  return <Figure id="D24" caption="Storage-tier schedule, not measured transfer time. The host keeps other layers' cache; the device keeps model weights and the layer currently being processed. Arrows move cache state, not model weights.">
    <div className="kv-tier-grid">
      <div className="kv-stage"><p>Host RAM</p><Slots title="Layer 1 cache" length={4} capacity={4} color={cacheColors[0]} />
        <Slots title="Layer 2 cache" length={4} capacity={4} color={cacheColors[1]} /><Slots title="Layer 3 cache" length={4} capacity={4} color={cacheColors[2]} /></div>
      <div className="kv-stage"><p>Device memory</p><p>Model weights remain here</p><Slots title="Current layer 2 cache" length={4} capacity={4} color={cacheColors[1]} /></div>
    </div>
    <Scroll label="Host-device ordered transfer diagram">
      <svg viewBox="0 0 620 250" className="kv-transfer-drawing" role="img" aria-label="Ordered baseline: fetch layer 1, compute it, return its cache, then repeat for layers 2 and 3. Horizontal spacing is event order, not elapsed time. The table describes possible overlap separately.">
        <text x="4" y="66">host</text><text x="4" y="196">device</text>
        <path d="M92 58H612" stroke="#767a87" fill="none" />
        {[0, 1, 2].map((layer, index) => {
          const base = 104 + index * 168;
          return <g key={layer}>
            <path d={`M${index ? base - 50 : 92} 188H${base + 12}M${base + 118} 188H${index === 2 ? 612 : base + 120}`} stroke="#767a87" fill="none" />
            <path d={`M${base} 62v106l-6-11m6 11l6-11`} stroke={cacheColors[layer]} fill="none" strokeWidth="2.5" />
            <rect x={base + 12} y="172" width="106" height="32" stroke={cacheColors[layer]} fill="#202127" />
            <text x={base + 65} y="196" textAnchor="middle">layer {layer + 1}</text>
            <text x={base} y="34" textAnchor="middle">fetch</text>
            <path d={`M${base + 130} 168v-106l-6 11m6-11l6 11`} stroke={cacheColors[layer]} fill="none" strokeWidth="2.5" />
            <text x={base + 130} y="240" textAnchor="middle">return</text>
          </g>;
        })}
      </svg>
    </Scroll>
    <p>Each down arrow fetches that layer's K/V to the device; each up arrow returns it to the host. Horizontal order shows dependencies only; widths are not measured durations. A transfer contains the layer's cache payload M bytes.</p>
    <Table label="Ordered transfer and compute events" headers={['stage', 'cache operation', 'overlap opportunity']} cards
      rows={[[1, 'fetch layer 1 cache → compute layer 1', 'prefetch layer 2 if resources permit'],
        [2, 'return layer 1; use layer 2', 'prefetch layer 3'], [3, 'return layer 2; use layer 3', 'later cleanup/return']]} />
    <p>Moving M bytes over effective bandwidth β bytes/second requires at least M/β seconds for that transfer. With no overlap, transfer and compute times add; ideal overlap can hide only the part that actually runs concurrently. A round trip counts both directions.</p>
  </Figure>;
}

export function KvLatent() {
  const [coefficient, setCoefficient] = useState(2);
  const [angle, setAngle] = useState(60);
  const row = latentTrace(coefficient, angle * Math.PI / 180);
  return <Figure id="D25" caption="Both paths use the same unscaled content scores and softmax. Reassociation is exact for these linear content projections; a position-dependent rotation cannot generally be moved through an arbitrary projection. The separate rotary-key cache is additional state.">
    <Pair><Matrix compact title="Uₖ: latent → key" rows={row.upKeys} identity={false} />
      <Matrix compact title="Uᵥ: latent → value" rows={row.upValues} identity={false} /></Pair>
    <Matrix compact title="Latent cache C · token rows, latent coordinates" rows={row.latent} />
    <div className="kv-stage" style={{ '--kv-identity': cacheColors[0] }}>
      <p>Expanded route: C × Uₖ → K and C × Uᵥ → V</p>
      <Pair><Matrix compact title="Expanded K" rows={row.keys} /><Matrix compact title="Expanded V" rows={row.values} /></Pair>
      <p>q = {vec(row.query[0])}; direct scores {vec(row.scores)}.</p>
    </div>
    <Controls>
      <Range label="C row 0, coordinate 1" value={coefficient} min={-2} max={3} step={.1} onChange={setCoefficient} />
    </Controls>
    <div className="kv-stage" style={{ '--kv-identity': cacheColors[2] }}>
      <p>Absorbed route: q × Uₖᵀ reads C directly</p>
      <Matrix compact title="Absorbed query" rows={row.absorbed} identity={false} />
      <p>Latent scores {vec(row.absorbedScores)}; shared weights {vec(row.weights)}.</p>
      <Matrix compact title="Mixed latent aC, then multiplied by Uᵥ" rows={row.mixed} identity={false} />
    </div>
    <p>Same content result: a × expanded V = {vec(row.direct)}; (aC) × Uᵥ = {vec(row.output)}.</p>
    <VectorPlot title="Projection and rotation order" vectors={[
      { label: 'project then rotate', value: row.after, color: cacheColors[0] },
      { label: 'rotate then project', value: row.before, color: cacheColors[2] },
    ]} />
    <Controls>
      <Range label="Rotation angle in degrees" value={angle} min={0} max={90} onChange={setAngle} />
    </Controls>
    <div className="kv-stage"><p>Decoupled positional branch</p><p>position query × cached rotary key → add to content score</p>
      <Slots title="Paper example · latent components (8 of 512 shown)" length={8} capacity={8} color={cacheColors[3]} />
      <Slots title="Rotary components (2 of 64 shown)" length={2} capacity={2} color={cacheColors[4]} />
      <p>Actual dimensions: 512 + 64 = 576 elements per token per layer. The drawing shows representative columns, not a scale comparison.</p></div>
  </Figure>;
}

export function KvDiagnosis() {
  return <Figure id="D26" caption="A concrete wrong-offset failure: [2, 0] comes from reading only record 0. More capacity or fewer bits cannot repair that permission error.">
    <Pair><Matrix compact corner="" title="Wrong upper-left mask · query at logical position 3" rows={[[1, 0, 0, 0]]} columnLabels={['key 0', 'key 1', 'key 2', 'key 3']} rowLabels={['allowed']} permitted={[[true, false, false, false]]} />
      <Matrix compact corner="" title="Correct offset mask · same query and records" rows={[[1, 1, 1, 1]]} columnLabels={['key 0', 'key 1', 'key 2', 'key 3']} rowLabels={['allowed']} /></Pair>
    <Pair><VectorPlot title="Observed wrong read" vectors={[{ label: 'only V₀', value: [2, 0] }]} />
      <VectorPlot title="Repaired read" vectors={[{ label: 'weighted V over all four', value: [1, 9 / 11], color: cacheColors[1] }]} /></Pair>
    <div className="kv-stack">{[
      ['1 · same input function', 'Compare weights, IDs and evaluation state. A mismatch here changes the intended computation.'],
      ['2 · positions and permission cells', 'Inspect the actual query/key indices. This example fails here: only key 0 is permitted.'],
      ['3 · each layer’s state', 'Check stored lengths, head dimensions and reset after an edited prefix; poison unused slots.'],
      ['4 · numerical comparison', 'Report fixed-tolerance failures and discrete-ID agreement separately.'],
      ['5 · capacity, then performance', 'Count actual owned payload before interpreting matched timings, including slow calls.'],
    ].map(([title, text], index) => <div className="kv-stage" key={title} style={{ '--kv-identity': cacheColors[index] }}><p>{title}</p><p>{text}</p></div>)}</div>
  </Figure>;
}
