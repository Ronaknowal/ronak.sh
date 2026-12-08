import { useEffect, useState } from 'react';
import { color, namespace, hashChain, lifecycle, admission, trace } from '../../data/prefix-caching-models.js';
import { Figure, Controls, Range, Check, Select, Graph, Edge, Node, Table, Pool, Stepper, vec, shortDigest } from './PrefixCachingShared.jsx';
import { AliasGraph, Sub } from './PrefixCachingFoundations.jsx';
const STAGES = [['free', 'none'], ['reserved', 'A'], ['complete active', 'A'], ['inactive, reusable', 'none'], ['reclaimed, free', 'none']];
const STEPS = ['admit', 'compute', 'last release', 'evict inactive entry'];
export function PcStates() {
  const wide = [[20, 30], [270, 30], [520, 30], [520, 230], [20, 230]];
  const cells = (x, y, i, w = 42, gap = 45, h = 35) => [0, 1, 2, 3].map(j => <g key={j}>
    <rect x={x + j * gap} y={y} width={w} height={h} fill={i === 2 || i === 3 ? `${color(j + 1)}22` : '#262a34'} stroke={color(j + 1)} strokeDasharray={i === 1 ? '3 3' : undefined} />
    <text x={x + w / 2 + j * gap} y={y + h / 2 + 5} textAnchor="middle">{i === 2 || i === 3 ? j + 1 : '—'}</text>
  </g>);
  return <Figure id="D10" caption="The same physical slot changes state. Reservation has no computed payload yet. Completing its K/V makes a full page indexable; final release makes it evictable, not immediately absent. A reclaimed slot is free again.">
    <Graph label="Physical page state transitions" width={760} height={380} narrow={{ width: 380, height: 520 }}>
      {narrow => narrow ? <>
        {STAGES.map(([name, owner], i) => <g key={name}>
          <Node x={8} y={10 + i * 100} width={196} height={56} label={`p0 · ${name}`} sub={`owner: ${owner}`} tone="#62d7e2" dashed={i === 1} />
          {cells(214, 18 + i * 100, i, 32, 36, 40)}
          {i < 4 && <Edge x1={100} y1={66 + i * 100} x2={100} y2={109 + i * 100} label={STEPS[i]} lx={114} ly={93 + i * 100} anchor="start" />}
        </g>)}
        <text x="8" y="508">The reclaimed slot can be admitted again.</text>
      </> : <>
        {STAGES.map(([name, owner], i) => {
          const [x, y] = wide[i];
          return <g key={name}>
            <Node x={x} y={y} width={215} height={95} label={`p0 · ${name}`} sub={`owner: ${owner}`} tone="#62d7e2" dashed={i === 1} />
            {cells(x + 18, y + 107, i)}
          </g>;
        })}
        <Edge x1={235} y1={77} x2={270} y2={77} />
        <text x="252" y="18" textAnchor="middle">admit</text>
        <Edge x1={485} y1={77} x2={520} y2={77} />
        <text x="502" y="18" textAnchor="middle">compute</text>
        <Edge x1={628} y1={176} x2={628} y2={228} label="last release" />
        <Edge x1={518} y1={290} x2={236} y2={290} label="evict inactive entry" />
        <Edge x1={125} y1={227} x2={125} y2={176} label="free slot" />
      </>}
    </Graph>
  </Figure>;
}
export function PcOwners() {
  const [step, setStep] = useState(0);
  const events = lifecycle(), s = events[step];
  return <Figure id="D11" caption="Each page card shows its slot and generation, its owners (or free or inactive) and whether its contents are full, reserved, partial or empty. Each event updates the request tables, references and inactive queue together. Back and Reset rebuild the state without acquiring or releasing a second time.">
    <Pool state={s} />
    <Stepper step={step} setStep={setStep} max={events.length - 1} />
    <p><strong>{s.label}</strong></p>
    <Table label="Live request page tables" headers={['Request', 'Physical table', 'Computed']} rows={Object.keys(s.requests).length ? Object.entries(s.requests).map(([id, r]) => [id, vec(r.table), r.computed ? 'yes' : 'not yet']) : [['No requests yet', '—', '—']]} />
  </Figure>;
}
export function PcAdmission() {
  const [capacity, setCapacity] = useState(4), [pin, setPin] = useState(true);
  const r = admission(capacity, pin);
  return <Figure id="D12" caption="C has thirteen IDs, including A's first full block. Its four-page table needs one protected match plus three new pages. Plan the entire deficit before changing storage.">
    <Pool state={r.before} label="Before C admission" />
    <Controls reset={() => { setCapacity(4); setPin(true); }}>
      <Check label="A remains active" value={pin} onChange={setPin} />
      <Range label="Physical pool pages" value={capacity} min={4} max={8} onChange={setCapacity} />
    </Controls>
    <Pool state={r.after} label={r.plan.accepted ? `After: accepted. Evicted ${vec(r.plan.evicted)}; allocated ${vec(r.plan.allocated)}.` : `After: denied. Entire state unchanged: ${r.unchanged ? 'yes' : 'no'}.`} note={`Protected matches ${vec(r.plan.matched)}; new pages needed ${r.plan.needed}; free before ${vec(r.plan.availableFree)}; unprotected inactive candidates ${vec(r.plan.evictable)}.`} />
  </Figure>;
}
export function PcUnion() {
  const [tails, setTails] = useState(1);
  const a = [0, 1, ...Array.from({ length: tails }, (_, i) => 2 + i)], b = [0, 1, ...Array.from({ length: tails }, (_, i) => 2 + tails + i)];
  const pages = [{ id: 0, tokens: [1, 2, 3, 4], shared: true }, { id: 1, tokens: [5, 6, 7, 8], shared: true }, ...Array.from({ length: 2 * tails }, (_, i) => ({ id: i + 2, tokens: [i < tails ? 9 : 11, i < tails ? 10 : 12], owner: i < tails ? 'A' : 'B' }))];
  return <Figure id="D13" caption="Each tail page is a separate physical allocation; the repeated tail labels are a storage-counting example. Shared full pages are counted once in the union. The 512-byte block size includes both K and V across all layers.">
    <AliasGraph a={a} b={b} pages={pages} />
    <Controls reset={() => setTails(1)}>
      <Range label="Private tail pages per request" value={tails} min={1} max={3} onChange={setTails} />
    </Controls>
    <p>{a.length + b.length} logical references × 512 = {(a.length + b.length) * 512} reference-counted bytes; {pages.length} unique pages × 512 = {pages.length * 512} allocated data-block bytes. Only {1024 + tails * 512} bytes contain valid rows: two full shared pages plus two occupied positions in each private tail. Dashed slots are reserved but unused. Metadata and inactive allocations are additional.</p>
  </Figure>;
}
export function PcFork() {
  return <Figure id="D14" caption="Full immutable pages remain shared. The writable partial tail is copied before either branch appends; otherwise the later write would replace its sibling's fourth value.">
    <Graph label="Partial-page copy before two divergent writes" width={760} height={370} narrow={{ width: 380, height: 330 }}>
      {narrow => narrow ? <>
        <Node x={40} y={10} width={300} label="earlier full pages: shared" sub="unchanged K/V; owners A+B" tone="#62d7e2" />
        <Node x={60} y={90} width={260} height={60} label="shared tail [5, 6, 7, —]" sub="copy before the second write" tone="#ffc266" />
        <Edge x1={130} y1={152} x2={97} y2={198} tone="#6daeff" />
        <Edge x1={250} y1={152} x2={283} y2={198} tone="#ff91b4" />
        <text x="104" y="174" textAnchor="end" fill="#6daeff">A private</text>
        <text x="278" y="174" fill="#ff91b4">B copy</text>
        <Node x={8} y={200} width={178} height={60} label="A [5, 6, 7, 8]" sub="writes 8 in its slot" tone="#6daeff" />
        <Node x={194} y={200} width={178} height={60} label="B [5, 6, 7, 9]" sub="writes 9 in its slot" tone="#ff91b4" />
        <path d="M40 34H18V190" fill="none" stroke="#62d7e2" strokeWidth="2" strokeDasharray="5 5" />
        <Edge x1={18} y1={186} x2={18} y2={199} tone="#62d7e2" />
        <path d="M340 34H362V190" fill="none" stroke="#62d7e2" strokeWidth="2" strokeDasharray="5 5" />
        <Edge x1={362} y1={186} x2={362} y2={199} tone="#62d7e2" />
        <text x="8" y="294">Wrong: one shared tail. A writes 8, then B</text>
        <text x="8" y="316">writes 9; both references now see 9.</text>
      </> : <>
        <Node x={250} y={15} width={235} label="earlier full pages: shared" sub="unchanged K/V; owners A+B" tone="#62d7e2" />
        <Node x={245} y={100} width={245} height={65} label="shared tail [5, 6, 7, —]" sub="copy before the second write" tone="#ffc266" />
        <Edge x1={280} y1={168} x2={160} y2={226} tone="#6daeff" />
        <Edge x1={450} y1={168} x2={605} y2={226} tone="#ff91b4" />
        <text x="190" y="186" textAnchor="end" fill="#6daeff">A private</text>
        <text x="548" y="186" fill="#ff91b4">B copy</text>
        <Node x={25} y={230} width={270} height={65} label="A [5, 6, 7, 8]" sub="write 8 to its own fourth slot" tone="#6daeff" />
        <Node x={475} y={230} width={270} height={65} label="B [5, 6, 7, 9]" sub="write 9 to its own fourth slot" tone="#ff91b4" />
        <path d="M250 40H40V220" fill="none" stroke="#62d7e2" strokeWidth="2" strokeDasharray="5 5" />
        <Edge x1={40} y1={216} x2={40} y2={229} tone="#62d7e2" />
        <path d="M485 40H720V220" fill="none" stroke="#62d7e2" strokeWidth="2" strokeDasharray="5 5" />
        <Edge x1={720} y1={216} x2={720} y2={229} tone="#62d7e2" />
        <text x="20" y="344">Wrong shared tail: A writes 8 → B writes 9 → both references see 9.</text>
      </>}
    </Graph>
  </Figure>;
}
export function PcHash() {
  const [collision, setCollision] = useState(false), [edit, setEdit] = useState(false), [data, setData] = useState(null);
  const b = edit ? [8, 6, 5, 7] : [1, 3, 5, 7];
  useEffect(() => {
    let live = true;
    setData(null);
    Promise.all([hashChain([1, 3, 5, 7], 2, namespace, collision), hashChain(b, 2, namespace, collision)]).then(([a, c]) => { if (live) setData({ a, b: c }); });
    return () => { live = false; };
  }, [collision, edit]);
  return <Figure id="D15" caption="The parent digest carries earlier context into the next hash. A forced zero digest makes both buckets collide, but complete-prefix equality still rejects a different causal history.">
    <Graph label="Parent-dependent block hash chain" width={730} height={185} narrow={{ width: 380, height: 330 }}>
      {narrow => narrow ? <>
        <Node x={95} y={10} width={190} height={52} label="namespace bytes" sub="model / adapter / trust" tone="#62d7e2" />
        <Edge x1={190} y1={62} x2={190} y2={100} label="parent" lx={202} ly={87} anchor="start" />
        <Node x={95} y={102} width={190} height={52} label={<>block 0 → h<Sub>0</Sub></>} sub={vec(b.slice(0, 2))} tone={color(b[0])} />
        <Edge x1={190} y1={154} x2={190} y2={192} label="h₀ + IDs" lx={202} ly={179} anchor="start" />
        <Node x={95} y={194} width={190} height={52} label={<>block 1 → h<Sub>1</Sub></>} sub={vec(b.slice(2))} tone={color(b[2])} />
        <text x="8" y="284">The exact comparator also keeps the</text>
        <text x="8" y="306">namespace and the entire prefix.</text>
      </> : <>
        <Node x={10} y={40} width={170} height={52} label="namespace bytes" sub="model / adapter / trust" tone="#62d7e2" />
        <Edge x1={180} y1={66} x2={258} y2={66} label="parent" />
        <Node x={260} y={40} width={170} height={52} label={<>block 0 → h<Sub>0</Sub></>} sub={vec(b.slice(0, 2))} tone={color(b[0])} />
        <Edge x1={430} y1={66} x2={528} y2={66} label="h₀ + IDs" />
        <Node x={530} y={40} width={185} height={52} label={<>block 1 → h<Sub>1</Sub></>} sub={vec(b.slice(2))} tone={color(b[2])} />
        <text x="10" y="145">The exact comparator also keeps the namespace and the entire prefix.</text>
      </>}
    </Graph>
    <Controls reset={() => { setCollision(false); setEdit(false); }}>
      <Check label="Force a zero digest (a collision)" value={collision} onChange={setCollision} />
      <Check label="Change B's first block to [8, 6]" value={edit} onChange={setEdit} />
    </Controls>
    {data ? <>
      <Table label={collision ? 'Forced one-byte digest, not SHA-256' : 'Browser SHA-256, first 8 of 64 hex digits'} headers={['Block', 'Digest']} rows={[...data.a.map((r, i) => [`A${i}`, shortDigest(r.digest)]), ...data.b.map((r, i) => [`B${i}`, shortDigest(r.digest)])]} />
      <p>Last digest {data.a[1].digest === data.b[1].digest ? 'equal' : 'different'}; exact prefix {data.a[1].exact === data.b[1].exact ? 'equal: the reuse candidate passes.' : 'different: reuse refused, even if the digest collides.'}</p>
    </> : <p role="status">Computing the selected digest…</p>}
  </Figure>;
}
export function PcTrace() {
  const [capacity, setCapacity] = useState(4), [step, setStep] = useState(0), [order, setOrder] = useState('ACB');
  const r = trace([...order], capacity), s = r.events[Math.min(step, r.events.length - 1)];
  return <Figure id="D16" caption="Selected requests arrive one at a time; each completes and releases before the next. The finite store computes the actual prefix matches and reclamation decisions. Four-page A → C → B is the saved trace from the table below; three pages give the pressure case.">
    <Pool state={s} />
    <Controls reset={() => { setCapacity(4); setStep(0); setOrder('ACB'); }}>
      <Range label="Event" value={Math.min(step, r.events.length - 1)} min={0} max={r.events.length - 1} onChange={setStep} />
      <button type="button" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>Back</button>
      <button type="button" disabled={step >= r.events.length - 1} onClick={() => setStep(Math.min(r.events.length - 1, step + 1))}>Next</button>
      <Select label="Request sequence" value={order} onChange={v => { setOrder(v); setStep(0); }} options={[['A', 'Cold A'], ['ABA', 'A → B → A'], ['ACB', 'A → C → B']]} />
      <Range label="Trace pool pages" value={capacity} min={3} max={8} onChange={v => { setCapacity(v); setStep(0); }} />
    </Controls>
    <p><strong>{s.label}</strong></p>
    <p>Current request: matched {vec(s.plan.matched)}, new query rows {s.plan.new_query_rows}; eviction {vec(s.plan.evicted ?? [])}. Whole trace: {r.reused}/{r.requested} rows reused, {r.newQueries} new queries.</p>
  </Figure>;
}
export function PcHistory() {
  const r = trace(['A', 'C', 'B'], 4);
  return <Figure id="D17" caption="Read each physical slot downward through time. The generation increases when a slot holds a new allocation; reuse of the slot is not continued residence of its old content. This is the same four-page A → C → B trace.">
    <Table label="Physical pages across the finite events" headers={['Event', ...Array.from({ length: 4 }, (_, i) => `p${i}`)]} rows={r.events.map(s => [s.label, ...s.pages.map(p => <span key={p.id} style={{ color: p.tokens.length ? color(p.tokens[0]) : '#bdc2ce' }}>g{p.generation} · {p.owners.length ? `active ${p.owners.join('+')}` : s.free.includes(p.id) ? 'free' : 'inactive'}<br />{vec(p.tokens)}{p.reserved ? ' reserved' : ''}</span>)])} />
  </Figure>;
}
export function PcDenominators() {
  const [choice, setChoice] = useState('acb4');
  const presets = {
    acb4: [['A', 10, 0], ['C', 10, 4], ['B', 10, 8]],
    acb3: [['A', 10, 0], ['C', 10, 4], ['B', 10, 4]],
    longMiss: [['D', 4, 3], ['E', 4, 3], ['F', 100, 0]],
    empty: []
  };
  const rows = presets[choice], hit = rows.filter(([, , p]) => p > 0).length, total = rows.reduce((s, [, l]) => s + l, 0), reuse = rows.reduce((s, [, , p]) => s + p, 0);
  return <Figure id="D18" caption="A request hit contributes one regardless of its length. The token numerator weights the reused rows. The first two choices are the four-page and three-page A → C → B traces from the table above; the third isolates a long miss and does not use the four-row page policy.">
    <Table label="Requests and reused rows" headers={['Request', 'Prompt rows', 'Reused rows', 'Hit?']} rows={rows.map(([n, l, p]) => [n, l, p, p > 0 ? 'yes' : 'no'])} />
    <Controls reset={() => setChoice('acb4')}>
      <Select label="Requests" value={choice} onChange={setChoice} options={[['acb4', 'A, C, B; 4 pages'], ['acb3', 'A, C, B; 3 pages'], ['longMiss', 'One long miss'], ['empty', 'No requests']]} />
    </Controls>
    <p>Request hit fraction: {rows.length ? `${hit}/${rows.length} = ${(100 * hit / rows.length).toFixed(2)}%` : 'not applicable (0/0)'}.</p>
    <p>Reused-token fraction: {total ? `${reuse}/${total} = ${(100 * reuse / total).toFixed(2)}%` : 'not applicable (0/0)'}. New query rows: {total - reuse}.</p>
  </Figure>;
}
