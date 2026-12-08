import React, { useState } from 'react';
import * as m from "../../../data/inference-cost-models.js";
import { Figure, Controls, Choice, NumberControl, Readout, Note, Bars, Strip, Matrix, ResetScope, attempt, n } from './CostPrimitives.jsx';
const ROSE = '#ff83ad',
  BLUE = '#5da9ff';
function Arrowhead({
  id,
  color = '#ddd'
}) {
  return <defs><marker id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill={color} /></marker></defs>;
}
export function SequenceWork() {
  const [input, setInput] = useState(16),
    [output, setOutput] = useState(2);
  const decode = Math.max(0, output - 1),
    rows = input + decode,
    size = Math.max(1, rows),
    cell = Math.min(12, 170 / size),
    top = 40,
    bottom = top + rows * cell,
    usd = (input * 2 + output * 10) / 1e6;
  const unit = Math.min(16, 330 / (input + 1.4 * decode + 1));
  const ledger = bottom + 26,
    bill = ledger + 82,
    height = bill + 70;
  return <Figure id="D03" label="Prefill and dependent decode work"><svg className="cost-chart cost-chart-narrow" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Causal grid with ${input} prefill query rows and ${decode} decode rows, beside work and billing ledgers`}>
      <text x="4" y="14">rows: queries ↓ · columns: keys →</text>
      <text x="30" y="33">0</text>{size > 1 && <text x={30 + size * cell} y="33" textAnchor="end">{size - 1}</text>}
      <text x="24" y={top + cell - 1} textAnchor="end">0</text>{rows > 1 && <text x="24" y={top + rows * cell - 1} textAnchor="end">{rows - 1}</text>}
      {Array.from({
      length: rows
    }, (_, r) => Array.from({
      length: size
    }, (_, c) => <rect key={`${r}-${c}`} x={30 + c * cell} y={top + r * cell} width={cell} height={cell} fill={c <= r ? r < input ? BLUE : ROSE : '#1d1d22'} stroke="#3a3a42" strokeWidth=".6" />))}
      <text x={360} y={top + Math.min(input, rows) * cell / 2 + 4} textAnchor="end">{input ? `prefill: ${input} rows` : ''}</text>
      {decode > 0 && <text x={360} y={top + (input + decode / 2) * cell + 4} textAnchor="end">decode: {decode} {decode === 1 ? 'row' : 'rows'}</text>}
      <text x="8" y={ledger}>Work, in time order</text>
      {input > 0 && <rect x="8" y={ledger + 8} width={input * unit} height="16" fill={BLUE} />}
      {Array.from({
      length: decode
    }, (_, i) => <rect key={i} x={8 + input * unit + unit * .4 + i * unit * 1.4} y={ledger + 8} width={unit} height="16" fill={ROSE} />)}
      <text x="8" y={ledger + 42}>1 prefill forward over {input} rows</text>
      <text x="8" y={ledger + 60}>{decode ? `then ${decode} decode ${decode === 1 ? 'forward' : 'forwards'}, 1 row each` : 'no decode forward follows'}</text>
      <text x="8" y={bill}>Billing</text>
      {input > 0 && <rect x="8" y={bill + 8} width={input * 2 * 2} height="16" fill={BLUE} />}
      {output > 0 && <rect x={8 + input * 4} y={bill + 8} width={output * 10 * 2} height="16" fill={ROSE} />}
      <text x="8" y={bill + 42}>input {input} × $2/M + output {output} × $10/M</text>
      <text x="8" y={bill + 60}>= ${n(usd, 6)}</text>
    </svg><p className="cost-axis">Blue: input positions (prefill). Rose: decode rows, one per later forward. Bar lengths in the billing row use one dollar scale.</p><Controls><Choice name="Work shape" value={`${input}-${output}`} onChange={v => {
        const [i, o] = v.split('-').map(Number);
        setInput(i);
        setOutput(o);
      }} options={[['16-2', 'Long input / short output'], ['2-16', 'Short input / long output'], ['16-0', 'Zero emitted output']]} /></Controls><Readout>{input} prefill query rows; {decode} subsequent decode {decode === 1 ? 'forward' : 'forwards'} for {output} outputs under this drawing's schedule. Billed input {input}; billed output {output}.</Readout><Note>Constructed schedule. Each decode row attends to every earlier position, including earlier outputs. Zero emitted output is an accounting case; this drawing does not prescribe a native engine's zero-cap execution policy.</Note></Figure>;
}
export function WeightBytes() {
  const [parameters, setParameters] = useState(7e9),
    [bytes, setBytes] = useState(2),
    [known, setKnown] = useState(true);
  const r = m.weightStorage(parameters, bytes);
  const tiles = Math.min(14, parameters / 1e9);
  return <Figure id="D05" label="Parameter elements occupy byte cells">
    {known ? <>{parameters === 0 ? <span className="cost-empty-region">Zero stored elements: empty weight extent</span> : <svg className="cost-chart cost-chart-narrow" viewBox={`0 0 360 ${Math.ceil(tiles / 7) * 54 + 4}`} role="img" aria-label={`${tiles} tiles of one billion elements, each with ${bytes} byte cells`}>{Array.from({
          length: tiles
        }, (_, i) => {
          const x = 8 + i % 7 * 50,
            y = 6 + Math.floor(i / 7) * 54;
          return <g key={i}><rect x={x} y={y} width="44" height="46" fill="#1d1a26" stroke={m.physicalColors.weights} strokeWidth="1.5" />{Array.from({
              length: bytes
            }, (_, j) => <rect key={j} x={x + 4 + j * 10} y={y + 30} width="8" height="10" fill={m.physicalColors.weights} />)}</g>;
        })}</svg>}
      <p className="cost-axis">Each tile = one billion elements; small squares = bytes per element ({bytes}).{parameters / 1e9 > 14 ? ` 14 of ${n(parameters / 1e9)} tiles drawn.` : ''}</p>
      <Bars rows={[{
        label: 'Weight element bytes',
        value: r.occupied,
        color: m.physicalColors.weights
      }, {
        label: 'Device capacity',
        value: r.capacity,
        color: m.physicalColors.free
      }]} maximum={Math.max(r.occupied, r.capacity)} unit="bytes" label="one common byte scale" /></> : <div className="cost-unknown" aria-label="Unknown weight extent">Unknown element count × {bytes} bytes per element → unknown occupied extent</div>}
    <Controls><Choice name="Stored parameters" value={parameters} onChange={setParameters} disabled={!known} options={[[7e9, '7 billion'], [70e9, '70 billion'], [0, 'Zero']]} /><Choice name="Element bytes" value={bytes} onChange={setBytes} options={[[1, '1 byte'], [2, '2 bytes'], [4, '4 bytes']]} /><Choice name="Parameter evidence" value={known} onChange={setKnown} options={[[true, 'Known count'], [false, 'Unknown count']]} /></Controls>
    <Readout>{known ? `${n(parameters)} × ${bytes} = ${n(r.occupied)} bytes (${n(r.occupied / 1e9)} GB). ${r.overflow ? `${n(r.overflow)} bytes exceed the 80 GB device capacity.` : `${n(r.free)} bytes remain before other occupants.`}` : 'Storage is unresolved: parameter count is unknown.'}</Readout>
    <Note>{known ? 'The exact count and the common-scale bars show the complete amount.' : 'Hatching means unknown extent, not occupied elements. The count control is disabled while the count is unknown; no total storage bar is inferred.'} Each element still uses the selected byte count. Quantization metadata and other runtime state are additional.</Note>
  </Figure>;
}
function KvSlabs({
  heads,
  positions,
  hasRequest
}) {
  const drawn = Math.min(heads, 8);
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 132" role="img" aria-label={`K and V for one layer of request A: ${heads} KV heads, ${positions} positions each`}>{['K', 'V'].map((kind, k) => {
      const x0 = k * 184,
        color = m.physicalColors[kind];
      return <g key={kind}><rect x={x0} y="0" width="176" height="130" fill="none" stroke={color} strokeWidth="1.5" /><text x={x0 + 8} y="18">{kind} · {hasRequest ? 'request A' : 'no requests'}</text>{hasRequest && positions > 0 ? Array.from({
          length: drawn
        }, (_, h) => {
          const x = x0 + 10 + h % 4 * 41,
            y = 32 + Math.floor(h / 4) * 48;
          return <g key={h}><path d={`M ${x} ${y + 8} L ${x + 8} ${y} L ${x + 32} ${y} L ${x + 24} ${y + 8} Z M ${x} ${y + 8} L ${x + 24} ${y + 8} L ${x + 24} ${y + 24} L ${x} ${y + 24} Z M ${x + 24} ${y + 8} L ${x + 32} ${y} L ${x + 32} ${y + 16} L ${x + 24} ${y + 24} Z`} fill={color} fillOpacity=".55" stroke={color} /><text x={x + 2} y={y + 40}>h{h}</text></g>;
        }) : <text x={x0 + 8} y="60">{hasRequest ? '0 positions: empty' : '0 requests: empty'}</text>}</g>;
    })}</svg>;
}
export function CacheBytes() {
  const [heads, setHeads] = useState(8),
    [query, setQuery] = useState(32),
    [positions, setPositions] = useState(4096),
    [requests, setRequests] = useState(4),
    [unequal, setUnequal] = useState(false);
  const lengths = [4096, 2048, 1024, 512],
    shownPositions = unequal ? lengths[0] : positions,
    hasRequest = unequal || requests > 0;
  const {
    result: r,
    error
  } = attempt(() => m.kvStorage({
    heads,
    positions,
    requests,
    lengths: unequal ? lengths : null
  }));
  return <Figure id="D06" label="KV tensor axes"><KvSlabs heads={heads} positions={shownPositions} hasRequest={hasRequest} /><p className="cost-axis">One layer of request A. Each slab is one KV head: {n(shownPositions)} positions × 128 values, 2 bytes per value.{heads > 8 ? ` 8 of ${heads} heads drawn.` : ''}</p>
    <Controls><Choice name="KV heads" value={heads} onChange={setHeads} options={[[1, '1'], [4, '4'], [8, '8'], [32, '32']]} /><Choice name="Query heads (not stored)" value={query} onChange={setQuery} options={[[32, '32'], [64, '64']]} /><Choice name="Lengths" value={unequal} onChange={setUnequal} options={[[false, 'Equal'], [true, 'Four unequal']]} /><NumberControl name="Positions per request" value={positions} max={8192} step={512} onChange={setPositions} disabled={unequal} /><NumberControl name="Requests" value={requests} max={16} onChange={setRequests} disabled={unequal} /></Controls>
    <Readout>{r ? <>{unequal && 'Four requests: A 4,096 + B 2,048 + C 1,024 + D 512 = 7,680 positions. '}2 tensors × 32 layers × {heads} KV heads × 128 width × {n(r.positions)} total request positions × 2 bytes = {n(r.bytes)} bytes ({n(r.bytes / 2 ** 30)} GiB). Query heads: {query}; {query / heads} query heads share each KV head. Query heads do not enter this stored tensor count.</> : `Calculation refused: ${error}`}</Readout>
    <Note>Slabs show axis structure, not individual values. All offered query/KV pairs divide exactly. Unequal mode fixes four lengths and disables the equal-length fields.</Note>
  </Figure>;
}
export function DeviceFit() {
  const [requests, setRequests] = useState(4),
    [positions, setPositions] = useState(4096);
  const {
    result: r,
    error
  } = attempt(() => m.memoryFit(requests, positions));
  return <Figure id="D07" label="Whole caches fit within device bytes">{r ? <><div className="cost-device-capacity"><span>Device boundary: 24,000,000,000 bytes</span><Strip legend={false} total={Math.max(r.device, r.occupied)} pieces={[{
        label: 'Weights',
        value: r.weights,
        color: m.physicalColors.weights
      }, {
        label: 'Workspace',
        value: r.workspace,
        color: m.physicalColors.workspace
      }, ...Array.from({
        length: requests
      }, (_, i) => ({
        label: `Request ${i + 1} KV`,
        value: r.perRequest,
        color: i % 2 ? m.physicalColors.V : m.physicalColors.K
      })), {
        label: 'Free',
        value: Math.max(0, r.device - r.occupied),
        color: m.physicalColors.free
      }]} /><div className="cost-legend"><span><i style={{
            background: m.physicalColors.weights
          }} />Weights 14 GB</span><span><i style={{
            background: m.physicalColors.workspace
          }} />Workspace 2 GB</span><span><i style={{
            background: m.physicalColors.K
          }} /><i style={{
            background: m.physicalColors.V
          }} />{requests} request caches, alternating colours</span><span><i style={{
            background: m.physicalColors.free
          }} />Free</span></div></div></> : <div className="cost-unknown">No placement drawn for these inputs.</div>}<Controls><button type="button" onClick={() => {
        setRequests(14);
        setPositions(4096);
      }}>Last fitting count</button><button type="button" onClick={() => {
        setRequests(15);
        setPositions(4096);
      }}>First overflowing count</button><NumberControl name="Concurrent requests" value={requests} max={32} onChange={setRequests} /><NumberControl name="Context positions" value={positions} max={8192} step={512} onChange={setPositions} /></Controls>{r && <Bars rows={[{
        label: 'All occupants',
        value: r.occupied,
        color: r.fits ? '#59d9ed' : ROSE
      }, {
        label: 'Device boundary',
        value: r.device,
        color: '#888'
      }]} unit="bytes" />}<Readout>{r ? `${n(r.occupied)} occupied bytes: ${r.fits ? 'fits' : 'does not fit'}. ${n(r.perRequest)} bytes per request; maximum ${r.maximum === null ? 'unbounded under this zero-cache-only estimate' : r.maximum} whole caches after weights and workspace.` : `Calculation refused: ${error}`}</Readout></Figure>;
}
export function Experts() {
  const [selected, setSelected] = useState([0]),
    [sharded, setSharded] = useState(false);
  return <Figure id="D08" label="Resident and active expert parameters"><div className="cost-experts"><div className="cost-shared">Shared weights · 1B parameters · always used</div><span>router ↓ selects outlined experts</span><div className="cost-expert-grid">{[0, 1, 2, 3].map(i => {
          const place = sharded ? `device ${i < 2 ? 'A' : 'B'}` : 'same device';
          return <button key={i} type="button" style={{
            '--entity-color': m.identityColors[i]
          }} aria-label={`Expert ${i + 1}: 6B resident parameters, ${place}`} aria-pressed={selected.includes(i)} onClick={() => setSelected(v => v.includes(i) ? v.filter(x => x !== i) : [...v, i].slice(-2))}><strong>Expert {i + 1}</strong> <span>6B resident</span> <span>{place}</span></button>;
        })}</div>{sharded && <div className="cost-dependency">Device A ↔ routed activations ↔ Device B · communication cost unknown</div>}</div><Controls><Choice name="Placement" value={sharded} onChange={setSharded} options={[[false, 'One placement'], [true, 'Split across devices']]} /><button type="button" onClick={() => setSelected([0])}>One selected expert</button></Controls><Readout>Resident: 1B + 4 × 6B = 25B parameters = 50 GB at two bytes. Selected active path: {1 + 6 * selected.length}B parameters. {selected.length === 0 ? 'Shared-only state illustrates counting; it is not a valid complete expert inference.' : 'Unselected expert weights remain resident.'}</Readout><Note>Select up to two experts. Colour identifies each expert; the white outline marks selection.</Note></Figure>;
}
export function Projection() {
  const [batch, setBatch] = useState(2),
    [selected, setSelected] = useState([0, 0]);
  const r = m.projection(batch),
    [i, j] = [Math.min(selected[0], Math.max(0, batch - 1)), selected[1]];
  return <Figure id="D09" label="Matrix products and compulsory traffic"><div className="cost-matrix-equation"><Matrix rows={r.w} label="W · 4×3 (used as Wᵀ)" selectedRow={j} color="#b595ff" /></div><div className="cost-matrix-equation"><Matrix rows={r.x} label={`X · ${batch}×3`} selectedRow={i} color={BLUE} /><span>× Wᵀ →</span><Matrix rows={r.y} label={`Y · ${batch}×4`} selected={[i, j]} onSelect={setSelected} color="#59d9ed" /></div><Controls><Choice name="Input rows" value={batch} onChange={setBatch} options={[[2, 'Two rows'], [8, 'Eight rows'], [0, 'Zero rows']]} /></Controls><Readout>{batch > 0 ? `Y[${i},${j}] = ${r.x[i].map((x, k) => `${x}×${r.w[j][k]}`).join(' + ')} = ${r.y[i][j]}. ` : 'No output rows. '}Nominal multiply/add operations: {r.operations}; compulsory two-byte traffic: {r.bytes} bytes; {n(r.intensity)} operations/byte.</Readout><Note>Select a Y cell to outline its input and weight rows. Zero rows keep the declared weight-read term only as a counting convention; no real empty kernel traffic is claimed.</Note></Figure>;
}
function HistoryDrawing({
  batch,
  history,
  prefill,
  decode
}) {
  const height = Math.max(210, 70 + batch * 52 + 26);
  const cellW = 140 / 32;
  return <svg className="cost-chart cost-chart-narrow" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Shared W read by 16 prefill rows and by ${batch} decode requests, each with ${history} private cached positions`}>
    <Arrowhead id="cost-d10-arrow" />
    <rect x="110" y="4" width="140" height="30" fill="#1d1a26" stroke="#b595ff" strokeWidth="1.5" /><text x="180" y="24" textAnchor="middle">shared W · 4×3</text>
    <path d="M 140 34 L 90 48" stroke="#b595ff" strokeWidth="1.5" fill="none" markerEnd="url(#cost-d10-arrow)" /><path d="M 220 34 L 270 48" stroke="#b595ff" strokeWidth="1.5" fill="none" markerEnd="url(#cost-d10-arrow)" />
    <text x="8" y="66">Prefill · 16 rows</text>
    {Array.from({
      length: 16
    }, (_, i) => <rect key={i} x="8" y={74 + i * 7} width="150" height="5" fill={BLUE} />)}
    <text x="8" y="202">{prefill.operations} ops · {prefill.bytes} B</text>
    <text x="190" y="66">Decode · {batch} × 1 query</text>
    {Array.from({
      length: batch
    }, (_, i) => {
      const y = 74 + i * 52,
        color = m.identityColors[i];
      return <g key={i}><text x="190" y={y + 10} fill={color} style={{
          fill: color
        }}>request {i + 1}: x[{i}]·Wᵀ</text>{['K', 'V'].map((kind, k) => <g key={kind}><text x="190" y={y + 27 + k * 16}>{kind}</text>{history === 0 ? <text x="206" y={y + 27 + k * 16}>empty</text> : Array.from({
            length: history
          }, (_, p) => <rect key={p} x={206 + p * cellW} y={y + 18 + k * 16} width={cellW - .8} height="11" fill={m.physicalColors[kind]} />)}</g>)}</g>;
    })}
    <text x="190" y={74 + batch * 52 + 12}>{decode.operations} ops · {decode.bytes} B</text>
  </svg>;
}
export function PrefillDecodeProjection() {
  const [batch, setBatch] = useState(4),
    [history, setHistory] = useState(16);
  const prefill = m.projection(16),
    decode = m.projection(batch);
  return <Figure id="D10" label="Shared projection weights and private history">
    <HistoryDrawing batch={batch} history={history} prefill={prefill} decode={decode} />
    <p className="cost-axis">Each small K or V cell is one cached position of that request (positions 0–{Math.max(0, history - 1)}), not a byte measurement. Counts under each branch cover the projection only.</p>
    <Controls><Choice name="Decode batch" value={batch} onChange={setBatch} options={[[1, 'One request'], [4, 'Four requests']]} /><Choice name="Cached positions" value={history} onChange={setHistory} options={[[16, '16'], [32, '32'], [0, 'None']]} /></Controls>
    <Readout>Projection-only traffic includes X, W and Y. A history of {history} positions changes each request's private attention work; it does not remove this projection. Full attention and runtime traffic are additional.</Readout>
    <Note>The two projection cases are alternatives; the arrows from W show reuse within each case. Each request keeps its own K and V.</Note>
  </Figure>;
}
function RooflinePlot({
  result,
  arithmetic
}) {
  const maxX = Math.max(result.crossover, result.intensity) * 1.5;
  const x = value => 50 + 290 * value / maxX,
    y = value => 180 - 130 * value / arithmetic;
  const cx = x(result.crossover);
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 232" role="img" aria-label="Roofline with a linear FLOP-per-byte axis and a linear usable teraflops-per-second axis">
    <line x1="50" y1="180" x2="345" y2="180" /><line x1="50" y1="180" x2="50" y2="30" />
    <text x="50" y="20">usable TFLOP/s</text><text x="345" y="226" textAnchor="end">intensity · FLOP/byte</text>
    <polyline points={`50,180 ${cx},50 ${x(maxX)},50`} fill="none" stroke="#b595ff" strokeWidth="4" />
    <text x="340" y="42" textAnchor="end">arithmetic roof</text>
    <circle cx={x(result.intensity)} cy={y(Math.min(arithmetic, result.intensity * result.bandwidthTB))} r="6" fill="#59d9ed" stroke="#111" />
    <text x="44" y="185" textAnchor="end">0</text><text x="44" y="55" textAnchor="end">{n(arithmetic)}</text>
    <line x1={cx} y1="180" x2={cx} y2="186" /><text x={Math.max(66, cx)} y="200" textAnchor="middle">{n(result.crossover)}</text><text x="345" y="200" textAnchor="end">{n(maxX)}</text>
  </svg>;
}
export function Roofline() {
  const [batch, setBatch] = useState(false),
    [arithmetic, setArithmetic] = useState(100),
    [bandwidth, setBandwidth] = useState(1);
  const {
    result: r,
    error
  } = attempt(() => ({
    ...m.roofline(batch, arithmetic, bandwidth),
    bandwidthTB: bandwidth
  }));
  return <Figure id="D11" label="Arithmetic and traffic lower bounds">{r ? <><RooflinePlot result={r} arithmetic={arithmetic} /><p className="cost-axis">Violet: throughput ceiling; its bend is the crossover intensity (labelled under the bend). Cyan point: the selected work item. Both axes are linear.</p></> : <div className="cost-unknown">No bound drawn: the machine rates must be positive.</div>}<Controls><Choice name="Work item" value={batch} onChange={setBatch} options={[[false, '400 GFLOP / 20 GB'], [true, 'Eight: 3.2 TFLOP / 22 GB']]} /><NumberControl name="Usable TFLOP/s" value={arithmetic} step={10} max={10000} onChange={setArithmetic} /><NumberControl name="Usable TB/s" value={bandwidth} step={.25} max={100} onChange={setBandwidth} /></Controls>{r && <Bars rows={[{
        label: 'Arithmetic pipeline',
        value: r.mathMs,
        color: '#b595ff'
      }, {
        label: 'Traffic pipeline',
        value: r.trafficMs,
        color: '#59d9ed'
      }]} maximum={Math.max(40, r.mathMs, r.trafficMs)} unit="ms" />}<Readout>{r ? `max(${n(r.mathMs)} ms, ${n(r.trafficMs)} ms) = ${n(r.boundMs)} ms under ideal overlap; ${n(r.perItemMs)} ms per item. Intensity ${n(r.intensity)} FLOP/byte; crossover ${n(r.crossover)} FLOP/byte.` : `Calculation refused: ${error}`}</Readout><Note>Constructed lower bound, not measured latency. The slower pipeline limits the overlapped result.</Note></Figure>;
}
function TilesLab() {
  const [batch, setBatch] = useState(false),
    [selected, setSelected] = useState([0, 0]);
  const r = m.projection(batch ? 4 : 1),
    i = Math.min(selected[0], r.x.length - 1),
    j = selected[1],
    shard = j < 2 ? 'A' : 'B';
  return <Figure id="D12" label="Output tiles across processing lanes and devices">
    <div className="cost-processor-lanes">{[0, 1, 2, 3].map(lane => <div key={lane}><strong>L{lane + 1}</strong>{[0, 1, 2, 3].map(tile => <span key={tile} className={batch || lane === 0 ? 'cost-tile-active' : 'cost-tile-idle'} style={{
          '--entity-color': m.identityColors[lane]
        }}>{batch || lane === 0 ? `[${lane},${tile}]` : 'idle'}</span>)}</div>)}</div>
    <p className="cost-axis">{batch ? 'Batched matrix: every lane has output tiles to compute.' : 'Small matrix: one row of output tiles, so three lanes sit idle.'} Lanes L1–L4; each tile [row,col] is one output cell of Y.</p>
    <Controls><Choice name="Available independent tiles" value={batch} onChange={setBatch} options={[[false, 'Small matrix'], [true, 'Batched matrix']]} /></Controls>
    <div className="cost-device-shards">{['A', 'B'].map((device, d) => <div key={device}><strong>Device {device} · columns {d * 2}–{d * 2 + 1}</strong><div className="cost-shard-tiles">{r.y.flatMap((row, a) => row.map((value, b) => b >= d * 2 && b < d * 2 + 2 ? <button type="button" key={`${a}-${b}`} aria-pressed={i === a && j === b} onClick={() => setSelected([a, b])}>Y[{a},{b}]={value}</button> : null))}</div></div>)}</div>
    <div className="cost-matrix-equation"><Matrix rows={r.x} label="X rows" selectedRow={i} color={BLUE} /><span>×</span><Matrix rows={r.w} label="W rows" selectedRow={j} color="#b595ff" /></div>
    <Readout>Selected tile Y[{i},{j}] on device {shard}: {r.x[i].map((x, k) => `${x}×${r.w[j][k]}`).join(' + ')} = {r.y[i][j]}.</Readout>
    <Note>Lanes show which output tiles can run at once. Columns 0–1 of Y live on device A and columns 2–3 on device B. White outlines connect the selected tile's input and weight rows.</Note>
  </Figure>;
}
function ScheduleLab() {
  const [overlap, setOverlap] = useState(false),
    [communication, setCommunication] = useState('3');
  const known = communication !== 'unknown',
    total = known ? overlap ? Math.max(32, Number(communication)) : 32 + Number(communication) : null;
  return <Figure id="D12-schedule" label="Compute and collective dependency schedule"><CommunicationSchedule overlap={overlap} communication={communication} /><p className="cost-axis">Bar lengths share one time axis. The join box is a dependency node, not extra elapsed work.</p><Controls><Choice name="Dependency schedule" value={overlap} onChange={setOverlap} options={[[false, 'Unoverlapped collective'], [true, 'Explicitly valid overlap']]} /><Choice name="Communication" value={communication} onChange={setCommunication} options={[["3", '3 ms'], ["0", 'Zero'], ["unknown", 'Unknown']]} /></Controls><Readout>{known ? `${overlap ? 'Declared valid overlap: max' : 'Serial dependency: sum'}(32, ${communication}) = ${total} ms.` : 'End-to-end bound is unresolved: communication duration is unknown.'}</Readout><Note>Constructed dependency models. In the overlap example the collective's inputs are ready at 0 ms and independent compute runs concurrently; both must finish before the next dependent stage. The serial example makes collective inputs available only after compute. Neither asserts that an arbitrary same-layer collective can overlap its producer.</Note></Figure>;
}
export function Parallelism() {
  return <><ResetScope component={TilesLab} label="D12 tiles" /><ResetScope component={ScheduleLab} label="D12 schedule" /></>;
}
function CommunicationSchedule({
  overlap,
  communication
}) {
  const known = communication !== 'unknown',
    duration = known ? Number(communication) : null,
    start = overlap ? 0 : 32,
    end = known ? overlap ? Math.max(32, duration) : 32 + duration : null;
  const x = t => 20 + t * 8;
  const collectiveEnd = known ? x(start + duration) : x(start) + 48;
  const title = !known ? `Collective · unknown${overlap ? ' (concurrent)' : ''}` : duration === 0 ? 'Collective · none (0 ms)' : `Collective · ${start}–${start + duration} ms${overlap ? ' (concurrent)' : ''}`;
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 236" role="img" aria-label={known ? `${overlap ? 'Concurrent' : 'Serial'} compute and collective join at ${end} milliseconds` : 'Compute 32 milliseconds; collective duration and join time unknown'}>
    <Arrowhead id="cost-schedule-arrow" />
    <text x="20" y="18">Compute · 0–32 ms</text>
    <rect x={x(0)} y="26" width={32 * 8} height="24" fill="#b595ff" fillOpacity=".35" stroke="#b595ff" />
    <text x="20" y="84">{title}</text>
    {known && duration > 0 && <rect x={x(start)} y="92" width={duration * 8} height="24" fill="#59d9ed" fillOpacity=".45" stroke="#59d9ed" />}
    {!known && <rect x={x(start)} y="92" width="48" height="24" fill="none" stroke="#bbb" strokeDasharray="5 4" />}
    {!overlap && duration !== 0 && <path d={`M ${x(32)} 50 V 88`} fill="none" stroke="#ddd" strokeWidth="1.5" markerEnd="url(#cost-schedule-arrow)" />}
    <line x1="20" y1="132" x2="340" y2="132" />{[0, 10, 20, 30, 40].map(t => <line key={t} x1={x(t)} y1="132" x2={x(t)} y2="137" />)}{[0, 10, 20, 30].map(t => <text key={t} x={x(t)} y="152" textAnchor="middle">{t}</text>)}<text x="352" y="152" textAnchor="end">40 ms</text>
    {(overlap || duration === 0) && <path d={`M ${x(32)} 50 V 160 H 250 V 176`} fill="none" stroke="#ddd" strokeWidth="1.5" markerEnd="url(#cost-schedule-arrow)" />}
    {duration !== 0 && <path d={`M ${collectiveEnd} 116 V 124 H ${overlap ? 120 : 282} V 176`} fill="none" stroke="#59d9ed" strokeWidth="1.5" markerEnd="url(#cost-schedule-arrow)" />}
    <rect x="70" y="180" width="220" height="48" fill="#17171b" stroke="#ddd" /><text x="180" y="200" textAnchor="middle">Join → next stage</text><text x="180" y="220" textAnchor="middle">{known ? `ready at ${end} ms` : 'ready time unknown'}</text>
  </svg>;
}
