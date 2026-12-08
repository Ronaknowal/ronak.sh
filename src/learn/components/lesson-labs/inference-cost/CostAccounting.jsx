import React, { useState } from 'react';
import * as m from "../../../data/inference-cost-models.js";
import { Figure, Controls, Choice, NumberControl, Select, Readout, Note, Bars, Strip, Brk, attempt, useSavedJson, Loading, n, money } from './CostPrimitives.jsx';
export function TokenObjects() {
  const state = useSavedJson('/learn/examples/inference-cost/native-prompts.json');
  const [which, setWhich] = useState('0'),
    [selected, setSelected] = useState(0);
  if (!state.data) return <Figure id="D01" label="Text bytes and token objects"><Loading state={state} /></Figure>;
  const data = state.data,
    extra = data.tokenizer_only_fixtures;
  const examples = [...data.requests, ...(extra || [])];
  const item = examples[Number(which)],
    text = item.source_text ?? item.text,
    ids = item.input_ids,
    offsets = item.offsets,
    index = Math.min(selected, ids.length - 1);
  const span = index >= 0 ? offsets[index] : null;
  return <Figure id="D01" label="Text bytes and token objects"><blockquote className="cost-text">{span ? <>{Array.from(text).slice(0, span[0]).join('')}<mark>{Array.from(text).slice(...span).join('')}</mark>{Array.from(text).slice(span[1]).join('')}</> : text || '(empty text)'}</blockquote><div className="cost-token-sequence" role="group" aria-label="Input token positions">{ids.map((id, i) => <button type="button" key={i} aria-pressed={index === i} aria-label={`Position ${i}: piece ${item.pieces[i]}, ID ${id}`} onClick={() => setSelected(i)}><span>{i}</span><code>{item.pieces[i]}</code><span>{id}</span></button>)}{ids.length === 0 && <span className="cost-empty-region">Zero input IDs</span>}</div><p className="cost-axis">Each box: position, raw byte-token spelling, vocabulary ID.</p><Controls><Select name="Saved input" value={which} options={examples.map((row, i) => [String(i), row.request_id || (row.text ? 'Unicode example' : 'Empty text')])} onChange={v => {
        setWhich(v);
        setSelected(0);
      }} /></Controls><Readout>Whole text: {item.source_characters ?? item.codepoints} code points; {item.source_bytes_utf8 ?? item.utf8_bytes} UTF-8 bytes; {item.source_token_count ?? ids.length} tokenizer IDs. Model input: {ids.length} IDs.{span && <> Piece {index} spells <code>{item.pieces[index]}</code> and covers code points [{span[0]}, {span[1]}).</>}</Readout><Note>Saved tokenizer output, no added special tokens. The highlighted decoded span is distinct from the raw byte-token spelling. Output IDs appear in the saved model run of section 14.</Note></Figure>;
}
export function RequestBill() {
  const [counts, setCounts] = useState([1000, 0, 0, 0, 200]);
  const {
    result,
    error
  } = attempt(() => m.bill(counts));
  return <Figure id="D02" label="Disjoint bill categories">{result ? <Bars rows={result.parts.map(p => ({
      label: `${p.name}: ${p.count} × $${p.rate}/M`,
      value: p.usd,
      color: p.color
    }))} unit="USD" maximum={Math.max(.008, ...result.parts.map(p => p.usd))} label="each charged category on the same money scale" /> : <div className="cost-unknown">No bars: a count is not a whole nonnegative number.</div>}<Controls>{counts.map((count, i) => <NumberControl key={i} name={m.categoryNames[i]} value={count} onChange={value => setCounts(old => old.map((x, j) => i === j ? value : x))} />)}</Controls><Readout>{result ? `Total $${result.exact}. Every input token belongs to one charged input category.` : `Calculation refused: ${error}`}</Readout><Note>Constructed usage at the dated quoted rates. Integer tenths of a micro-dollar keep the category arithmetic exact.</Note></Figure>;
}
export function Reservation() {
  const [active, setActive] = useState(80),
    [devices, setDevices] = useState(2),
    [contract, setContract] = useState('reserved');
  const {
    result: r,
    error
  } = attempt(() => m.rental(active, devices, contract));
  return <Figure id="D04" label="Occupied and reserved device time">{r ? <div className="cost-lanes" role="img" aria-label={`${devices} device lanes, each ${active} busy hours within 720 hours`}>{Array.from({
        length: devices
      }, (_, i) => <div key={i} className="cost-lane"><span>Device {i + 1}</span><div className="cost-strip"><span style={{
            flexBasis: `${active / 720 * 100}%`,
            background: m.identityColors[i % 5]
          }} /><span style={{
            flexBasis: `${(720 - active) / 720 * 100}%`,
            background: '#555'
          }} /></div></div>)}{devices === 0 && <span className="cost-empty-region">No devices reserved</span>}<p className="cost-axis">Each lane spans the 720-hour horizon: coloured = busy {n(active)} h, grey = idle {n(720 - active)} h.</p></div> : <div className="cost-unknown">No lanes drawn for these inputs.</div>}<Controls><NumberControl name="Active hours" value={active} max={720} onChange={setActive} /><NumberControl name="Devices" value={devices} max={8} onChange={setDevices} /><Choice name="Billing assumption" value={contract} onChange={setContract} options={[['reserved', '720-hour reservation'], ['active', 'Active hours only']]} /></Controls><Readout>{r ? <>{devices} devices × {n(r.hours)} billable hours × $4.29 = {money(r.charge, 2)}.{active === 0 && ' No work: cost per completed token has no denominator.'}</> : `Calculation refused: ${error}`}</Readout><Note>Choosing another contract changes which hours are billed, not the occupancy drawn.</Note></Figure>;
}
export function HardwareDenominator() {
  const [fraction, setFraction] = useState(.25),
    [rate, setRate] = useState(200);
  const {
    result: r,
    error
  } = attempt(() => m.hardwareCost(fraction, rate));
  return <Figure id="D13" label="Hardware expense and delivered output denominator"><div className="cost-equation-chain"><span className="cost-device">Device A<br />720 h × $4.29</span><span>+</span><span className="cost-device">Device B<br />720 h × $4.29</span><span>→ $6,177.60</span></div>{r ? <Strip total={1} pieces={[{
      label: 'Delivering output',
      value: fraction,
      color: '#59d9ed'
    }, {
      label: 'Other reserved time',
      value: 1 - fraction,
      color: '#555'
    }]} /> : <div className="cost-unknown">No delivered fraction drawn for these inputs.</div>}<Controls><NumberControl name="Delivered fraction" value={fraction} max={1} step={.05} onChange={setFraction} /><NumberControl name="Aggregate output tokens/s" value={rate} max={100000} onChange={setRate} /></Controls><Readout>{r ? <>{rate} aggregate tokens/s × {fraction} × 2,592,000 s = {n(r.tokens)} output tokens. Hardware expense per million output tokens: {r.perMillion === null ? '— (no delivered output tokens, so no denominator)' : money(r.perMillion, 6)}.</> : `Calculation refused: ${error}`}</Readout><Note>Constructed occupancy and aggregate rate. Successful tasks, input tokens and provider margin remain unknown.</Note></Figure>;
}
export function Attribution() {
  const [a, setA] = useState(.5),
    [b, setB] = useState(.25),
    [known, setKnown] = useState(true),
    [storage, setStorage] = useState(0);
  const {
    result: r,
    error
  } = attempt(() => m.attribution(a, b, storage, known));
  return <Figure id="D14" label="Expense attribution">{r && r.allocations ? <Strip total={r.lease} pieces={r.allocations.map((value, i) => ({
      value,
      label: ['Workload A', 'Workload B', 'Unallocated'][i],
      color: m.identityColors[i]
    }))} /> : <div className="cost-unknown">Lease $6,177.60 — allocation unknown</div>}<Controls><NumberControl name="Workload A share" value={a} step={.05} max={1} onChange={setA} /><NumberControl name="Workload B share" value={b} step={.05} max={1} onChange={setB} /><NumberControl name="Separate storage USD" value={storage} onChange={setStorage} /><Choice name="Attribution policy" value={known} onChange={setKnown} options={[[true, 'Declared shares'], [false, 'Unknown allocation']]} /></Controls><Readout>{r ? `Lease ${money(r.lease, 2)} + independent storage ${money(storage, 2)} = ${money(r.total, 2)}. Attribution partitions the lease; it does not add another expense.` : `Calculation refused: ${error}`}</Readout></Figure>;
}
const letters = ['A', 'B', 'C'];
function PrefixTree({
  r,
  prefix,
  cached
}) {
  const identities = cached && prefix > 0 ? [...new Set(r.rows.map(row => row.identity))] : [];
  const total = Math.max(1, ...r.rows.map(row => row.counts.reduce((s, c) => s + c, 0)));
  const rowY = i => 70 + i * 58;
  const trunkColor = id => id === 'Q' ? '#ff83ad' : '#b595ff';
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 236" role="img" aria-label="Prefix ancestry and per-request token bars">
    {identities.length === 0 && <text x="8" y="30">{prefix === 0 ? 'Zero prefix tokens: nothing to reuse' : 'Cache disabled: no reusable prefix'}</text>}
    {identities.map((id, k) => {
      const x0 = k === 0 ? 8 : 190;
      const members = r.rows.map((row, i) => row.identity === id ? i : -1).filter(i => i >= 0);
      const trunk = k === 0 ? 14 : 24;
      return <g key={id}><rect x={x0} y="8" width="162" height="32" rx="3" fill="#17171b" stroke={trunkColor(id)} strokeWidth="2" /><text x={x0 + 8} y="29">Prefix {id} · {n(prefix)} tokens</text><path d={`M ${k === 0 ? trunk : x0 + 10} 40 ${k === 0 ? '' : `V 48 H ${trunk}`} V ${rowY(Math.max(...members)) + 28}`} fill="none" stroke={trunkColor(id)} strokeWidth="2" />{members.map(i => <path key={i} d={`M ${trunk} ${rowY(i) + 28} H 34`} fill="none" stroke={trunkColor(id)} strokeWidth="2" />)}</g>;
    })}
    {r.rows.map((row, i) => {
      let x = 36;
      const y = rowY(i);
      const status = prefix === 0 || !cached ? 'no prefix reuse' : row.hit ? `reads ${letters[row.source]}'s write` : 'writes prefix';
      return <g key={i}><text x="36" y={y + 12}>{letters[i]} · {status} · {money(row.usd)}</text>{row.counts.map((count, c) => {
          const w = count / total * 314,
            rect = <rect key={c} x={x} y={y + 19} width={w} height="18" fill={m.categoryColors[c]} stroke="#111" strokeWidth=".5" />;
          x += w;
          return count ? rect : null;
        })}</g>;
    })}
  </svg>;
}
function CacheTimeline({
  rows
}) {
  const end = Math.max(1, ...rows.map(row => row.expires || row.start)),
    x = t => 30 + 310 * t / end;
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 236" role="img" aria-label="Request starts, write availability and exclusive expiry in seconds">
    {rows.map((row, i) => {
      const y = 46 + i * 56;
      return <g key={i}><text x="4" y={y + 5}>{letters[i]}</text>{row.available > row.start && <line x1={x(row.start)} y1={y} x2={x(row.available)} y2={y} style={{
          stroke: '#888',
          strokeWidth: 8,
          strokeDasharray: '4 3'
        }} />}<line x1={x(row.available)} y1={y} x2={x(row.expires)} y2={y} style={{
          stroke: row.hit ? '#59d9ed' : '#ffc04d',
          strokeWidth: 8
        }} /><circle cx={x(row.start)} cy={y} r="6" fill="#fff" stroke="#111" /><circle cx={x(row.expires)} cy={y} r="5" fill="#111" stroke={row.hit ? '#59d9ed' : '#ffc04d'} strokeWidth="2" /><text x={x(row.start)} y={y - 12}>{row.start}s</text><text x={x(row.expires)} y={y + 24} textAnchor="end">expiry {row.expires}s</text></g>;
    })}
    <line x1="30" y1="206" x2="340" y2="206" /><text x="30" y="226">0</text><text x="185" y="226" textAnchor="middle">seconds</text><text x="340" y="226" textAnchor="end">{end}</text>
  </svg>;
}
export function PrefixBilling({
  timing = false
}) {
  const [pattern, setPattern] = useState('ordinary'),
    [ttl, setTtl] = useState(300),
    [delay, setDelay] = useState(0),
    [prefix, setPrefix] = useState(900),
    [changed, setChanged] = useState(false),
    [cached, setCached] = useState(true);
  const starts = pattern === 'late' ? [0, 360, 720] : pattern === 'overlap' ? [0, 1, 5] : [0, 120, 240];
  const r = m.prefixCosts({
    starts,
    ttl,
    delay,
    prefix,
    identities: ['P', changed ? 'Q' : 'P', 'P'],
    cached
  });
  const uncached = m.prefixCosts({
    starts,
    prefix,
    cached: false
  }).total;
  if (timing) return <Figure id="D21" label="Cache availability and expiry"><CacheTimeline rows={r.rows} /><p className="cost-axis">White dot: start. Dashed: write pending. Amber: own write; cyan: refreshed read. End dot: exclusive expiry.</p><Controls><Choice name="Arrival pattern" value={pattern} onChange={setPattern} options={[['ordinary', '0 / 120 / 240 s'], ['late', '0 / 360 / 720 s'], ['overlap', '0 / 1 / 5 s']]} /><Choice name="Lifetime" value={ttl} onChange={setTtl} options={[[300, 'Five minutes'], [3600, 'One hour']]} /><NumberControl name="Write availability delay (s)" value={delay} max={100} onChange={v => setDelay(v === "" ? 0 : Math.max(0, Math.min(100, v)))} /></Controls><Readout><span className="cost-readout-line">Total {money(r.total)}; uncached comparison {money(uncached)}.</span>{r.rows.map((row, i) => <span key={i} className="cost-readout-line">{letters[i]} at {row.start}s: {row.hit ? `reads ${letters[row.source]}'s entry, now expiring ${row.expires}s` : `miss, writes; usable ${row.available}–${row.expires}s`}; {money(row.usd)}.</span>)}</Readout><Note>Each lane shows the state just after that request. Reads refresh the eligible write with the latest expiry. A pending write does not erase an earlier eligible write.</Note></Figure>;
  return <Figure id="D20" label="Shared prefix billing"><PrefixTree r={r} prefix={prefix} cached={cached} /><div className="cost-legend">{m.categoryNames.map((name, i) => <span key={name}><i style={{
          background: m.categoryColors[i]
        }} />{name}</span>)}</div><Controls><NumberControl name="Common prefix tokens" value={prefix} max={10000} onChange={v => setPrefix(v === "" ? 0 : Math.max(0, Math.min(10000, Math.floor(v))))} /><Choice name="Request B identity" value={changed} onChange={setChanged} options={[[false, 'Same prefix P'], [true, 'Different prefix Q']]} /><Choice name="Cache" value={cached} onChange={setCached} options={[[true, 'Enabled'], [false, 'Uncached']]} /></Controls><Readout>Total {money(r.total)}; uncached comparison {money(uncached)}. Each request adds a 100-token private suffix and a 200-token output.</Readout><Note>Constructed cache contract, suffix and output counts. Identity, availability and lifetime jointly determine reuse.</Note></Figure>;
}
export function MixedUsage() {
  const [mode, setMode] = useState('complete');
  const r = m.mixedUsage(mode);
  return <Figure id="D22" label="Mixed cache usage fields"><div className="cost-json-tree"><span><Brk text="input_tokens:" /> 2048 → uncached</span><span><Brk text="cache_read_input_tokens:" /> 1800 → read</span><strong><Brk text="cache_creation_input_tokens:" /> 248 → parent subtotal only</strong><div><span>↳ <Brk text="ephemeral_5m_input_tokens:" /> {mode === 'missing' ? '?' : 148}</span><br /><span>↳ <Brk text="ephemeral_1h_input_tokens:" /> {mode === 'inconsistent' ? 101 : 100}</span></div><span><Brk text="output_tokens:" /> 503 → output</span></div>{r.valid ? <Bars rows={r.parts.map(p => ({
      label: p.name,
      value: p.usd,
      color: p.color
    }))} unit="USD" /> : <div className="cost-unknown">No bill: the usage record cannot be priced.</div>}<Controls><Choice name="Returned usage case" value={mode} onChange={setMode} options={[['complete', 'Complete'], ['missing', 'Missing TTL split'], ['inconsistent', 'Inconsistent subtotal'], ['reversed', 'Reversed TTL boundary']]} /></Controls><Readout>{r.valid ? `Total $${r.exact}. The 248 parent subtotal is not a sixth billed category.` : `Unresolved: ${r.reason}`}</Readout><Note>Documentation example, not a paid request invoice.</Note></Figure>;
}
export function Aggregation() {
  const [zero, setZero] = useState(false),
    [known, setKnown] = useState(true);
  const r = m.aggregation(zero, known);
  return <Figure id="D31" label="Joined request and task denominators"><div className="cost-join">{r.rows.map((row, i) => <div key={row.id} style={{
        borderColor: m.identityColors[i]
      }}>Request {row.id} → attempt {row.id} → task {row.id}<br />{money(row.cost)}; {row.tokens} output tokens<br />Outcome: {known ? 'success' : 'missing'}</div>)}</div><Strip pieces={r.rows.map((row, i) => ({
      label: `Request ${row.id} output tokens`,
      value: row.tokens,
      color: m.identityColors[i]
    }))} /><Controls><Choice name="Output count" value={zero} onChange={setZero} options={[[false, '20 and 300'], [true, 'Both zero']]} /><Choice name="Outcome join" value={known} onChange={setKnown} options={[[true, 'Known outcomes'], [false, 'Missing outcomes']]} /></Controls><Readout>{r.ratio === null ? `Total expense ${money(r.cost)} over 0 output tokens: no per-token ratio and no mean of request ratios (zero denominators).` : `Total expense ${money(r.cost)} / ${r.tokens} total output tokens = ${money(r.ratio, 8)} per output token. Unweighted mean of request ratios: ${money(r.mean)}.`} {known ? 'Two successful tasks give $0.017 per success.' : 'Cost per successful task is unresolved: outcomes are missing.'}</Readout></Figure>;
}
