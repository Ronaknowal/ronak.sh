import { useState } from 'react';
import { PagePool, pageAttention, simulate, servingRequests, requestColor } from '../../data/continuous-batching-models.js';
import { Figure, Controls, Range, Select, Choice, Check, Pair, Table, Tokens, Arrow, Bars, Drawing, textWidth, fmt, vec } from './ContinuousBatchingShared.jsx';
import { Pool, Identity, Head } from './ContinuousBatchingStructures.jsx';
const seeded = (pages = 5, length = 5) => {
  const pool = new PagePool(pages, 3);
  pool.create('A');
  pool.append('A', Array.from({ length }, (_, i) => i + 1));
  return pool;
};
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const fraction = (numerator, denominator) => {
  const d = gcd(numerator, denominator) * Math.sign(denominator);
  const n = numerator / d, m = denominator / d;
  return m === 1 ? fmt(n) : `${fmt(n)}/${m}`;
};
export function CbAddresses() {
  const [position, setPosition] = useState(5);
  const [moved, setMoved] = useState(false);
  const pool = new PagePool(7, 3);
  pool.tables = { A: [4, 1, moved ? 2 : 6] };
  pool.lengths = { A: 7 };
  pool.free = [0, 3, 5, moved ? 6 : 2];
  pool.tables.A.forEach((page, block) => {
    pool.refs[page] = 1;
    for (let offset = 0; offset < 3; offset++) {
      pool.keys[page][offset] = block * 3 + offset + 1;
      pool.values[page][offset] = -(block * 3 + offset + 1);
    }
  });
  const block = Math.floor(position / 3), offset = position % 3, page = pool.tables.A[block];
  return <Figure id="D10" caption="The logical read is unchanged when the final page's values and its table entry move together. Allocated addressability does not grant permission to read beyond valid length 7.">
    <Tokens title="Logical positions" items={Array.from({ length: 8 }, (_, i) => i)} valid={7} selected={position} color={requestColor('A')} />
    <Arrow>{position} ÷ 3 → block {block}, offset {offset} → table[{block}] = page {page}</Arrow>
    <Controls reset={() => {
      setPosition(5);
      setMoved(false);
    }}>
      <Range label="Logical position" value={position} min={0} max={7} onChange={setPosition} />
      <Check label="Relocate final page 6 → 2, including its values" checked={moved} onChange={setMoved} />
    </Controls>
    <p>{position < 7 ? `Valid read: K ${pool.keys[page][offset]}, V ${fmt(pool.values[page][offset])}.` : 'Read refused: position 7 is outside the request’s valid history.'}</p>
    <Pool pool={pool} selected={position < 7 ? [page, offset] : undefined} />
  </Figure>;
}
export function CbSlack() {
  const [size, setSize] = useState(16);
  const [first, setFirst] = useState(137);
  const [divisible, setDivisible] = useState(false);
  const lengths = divisible ? [size * 4, size * 3, size * 8, size * 2] : [first, 89, 512, 50];
  const allocated = lengths.map(length => Math.ceil(length / size) * size);
  const useful = lengths.reduce((a, b) => a + b, 0), total = allocated.reduce((a, b) => a + b, 0);
  const reserve = 4 * Math.max(...lengths);
  const widest = Math.max(...allocated);
  return <Figure id="D11" caption="All bars use token slots on the same scale. Byte storage multiplies these slots by the per-token K/V footprint; table entries and reference counters are additional metadata.">
    <p>Lanes share one slot scale; lines mark pages and hatching marks unused tails.</p>
    <div className="cb-lanes">{lengths.map((length, i) => <div className="cb-lane" key={i}>
      <Identity id={'ABCD'[i]} /><div style={{ height: '1.5em', background: '#242731', position: 'relative' }}>
        <div className="cb-invalid" style={{ position: 'absolute', top: 0, bottom: 0, left: `${100 * length / widest}%`, width: `${100 * (allocated[i] - length) / widest}%`, borderRight: '1px solid white' }} />
        <div style={{ position: 'absolute', inset: 0, width: `${100 * length / widest}%`, background: requestColor('ABCD'[i]), opacity: .65 }} />
        {Array.from({ length: allocated[i] / size }, (_, page) => <i key={page} style={{ position: 'absolute', left: `${100 * page * size / widest}%`, top: 0, bottom: 0, borderLeft: '1px solid #eee' }} />)}
      </div>
    </div>)}</div>
    <p>Unused allocated tail: {total - useful} slots. Allocation / reservation: {fmt(100 * total / reserve, 2)}%. Tail / allocation: {fmt(100 * (total - useful) / total, 2)}%.</p>
    <Controls reset={() => {
      setSize(16);
      setFirst(137);
      setDivisible(false);
    }}>
      <Select label="Page size" value={size} options={[4, 8, 16, 32].map(n => [n, n])} onChange={v => setSize(Number(v))} />
      <Range label="A valid length" value={first} min={1} max={256} onChange={setFirst} disabled={divisible} />
      <Check label="Use page-divisible lengths" checked={divisible} onChange={setDivisible} />
    </Controls>
    <Table label="Each request's last-page slack" headers={['quantity', 'A', 'B', 'C', 'D']} rows={[['valid', ...lengths], ['pages', ...lengths.map(length => Math.ceil(length / size))], ['allocated', ...allocated], ['tail slack', ...allocated.map((a, i) => a - lengths[i])]]} />
    <Bars title="Storage comparison in token slots" names={['useful', 'paged allocation', 'maximum reservation']} values={[useful, total, reserve]} maximum={reserve} />
  </Figure>;
}
export function CbTransaction() {
  const [capacity, setCapacity] = useState(3);
  const [phase, setPhase] = useState(0);
  const pool = seeded(capacity);
  const before = JSON.stringify(pool.snapshot());
  let error = null;
  if (phase === 2 || capacity === 2) {
    try {
      pool.append('A', [6, 7]);
    } catch (failure) {
      error = failure.message;
    }
  }
  return <Figure id="D12" caption="The two-row append is one transaction. Insufficient capacity leaves every stored value, table entry, length, reference count and free-list entry unchanged.">
    <Tokens indexLabel="stage" title="Append transaction" items={['before: length 5', 'reserve 1 page', 'commit: length 7']} selected={phase} />
    <Controls reset={() => {
      setCapacity(3);
      setPhase(0);
    }}>
      <Range label="Pool page capacity" value={capacity} min={2} max={4} onChange={n => {
        setCapacity(n);
        setPhase(0);
      }} />
      <button type="button" disabled={Boolean(error) || phase === 2} onClick={() => setPhase(n => n + 1)}>Next transaction stage</button>
    </Controls>
    <p>{error ? `${error}. Whole state unchanged: ${before === JSON.stringify(pool.snapshot()) ? 'yes' : 'no'}.` : phase === 1 ? 'Reservation plan: the current tail receives 6, the new page receives 7. Published storage is still unchanged.' : phase === 2 ? 'Committed logical keys [1, 2, 3, 4, 5, 6, 7].' : 'A has one unused tail slot; the second new row requires another page.'}</p>
    <Pool pool={pool} />
  </Figure>;
}
export function CbRelease() {
  const [step, setStep] = useState(0);
  const [childFirst, setChildFirst] = useState(false);
  const pool = seeded(2, 3);
  pool.fork('A', 'B', 3);
  const order = childFirst ? ['B', 'A'] : ['A', 'B'];
  if (step >= 1) pool.release(order[0]);
  if (step >= 2) pool.release(order[1]);
  if (step >= 3) {
    pool.create('C');
    pool.append('C', [91, 92, 93, 94]);
  }
  return <Figure id="D13" caption="An address can be reused after its last reference disappears. The old request has no table, so the new contents do not resurrect its history.">
    <Pool pool={pool} origins={step < 3 ? { 0: 'A' } : { 0: 'C', 1: 'C' }} />
    <Controls reset={() => {
      setStep(0);
      setChildFirst(false);
    }}>
      <Range label="Release / reuse stage" value={step} min={0} max={3} onChange={setStep} />
      <Check label="Release child B first (from stage 1)" checked={childFirst} onChange={setChildFirst} disabled={step === 0} />
    </Controls>
    <p>{['A and B both reference page 0.', `${order[0]} released; the surviving request still owns page 0.`, 'Both released; page 0 is now free.', 'C consumes the free list, including old page 0, and stores new values.'][step]}</p>
  </Figure>;
}
export function CbFork() {
  const [prefix, setPrefix] = useState(4);
  const pool = seeded(3);
  pool.fork('A', 'B', prefix);
  return <Figure id="D14" caption="The tables may point to the same physical cell while their valid lengths differ. B's shorter prefix cannot read A's later tail value merely because that value is physically present.">
    <Pool pool={pool} />
    <Controls reset={() => setPrefix(4)}><Range label="B shared prefix length" value={prefix} min={0} max={5} onChange={setPrefix} /></Controls>
    <Pair><Tokens title="A's permitted logical keys" items={pool.dense('A')} color={requestColor('A')} />
      <Tokens title="B's permitted logical keys" items={pool.dense('B')} color={requestColor('B')} /></Pair>
    {!prefix && <p>B has an empty table and adds no references.</p>}
  </Figure>;
}
export function CbCopyOnWrite() {
  const [aligned, setAligned] = useState(false);
  const [limited, setLimited] = useState(false);
  const [append, setAppend] = useState(false);
  const pool = seeded(limited ? 2 : 4, aligned ? 6 : 5);
  pool.fork('A', 'B', aligned ? 6 : 4);
  const before = JSON.stringify(pool.snapshot()), parent = vec(pool.dense('A'));
  const oldTable = [...pool.tables.B], oldRefs = [...pool.refs];
  let result, error;
  if (append) {
    try {
      result = pool.append('B', [99]);
    } catch (failure) {
      error = failure.message;
    }
  }
  return <Figure id="D15" caption="A partial shared tail must become private before B writes. At an aligned boundary B allocates a fresh page and copies zero old rows. Both paths keep A's values.">
    <Pool pool={pool} />
    <Controls reset={() => {
      setAligned(false);
      setLimited(false);
      setAppend(false);
    }}>
      <Check label="Aligned parent and child length 6" checked={aligned} onChange={v => {
        setAligned(v);
        setAppend(false);
      }} />
      <Check label="Only two physical pages" checked={limited} onChange={v => {
        setLimited(v);
        setAppend(false);
      }} />
      <button type="button" disabled={append} onClick={() => setAppend(true)}>Append key 99 to B</button>
    </Controls>
    {result && <Arrow>{aligned ? `No tail copy → new page ${result.new_pages[0]} offset 0 receives 99` : `Old page ${oldTable.at(-1)}, offset 0: K 4 / V −4 → new page ${result.new_pages[0]}, offset 0; offset 1 receives K 99 / V −99`}</Arrow>}
    {error && <p role="status">{error}. Entire state unchanged: {before === JSON.stringify(pool.snapshot()) ? 'yes' : 'no'}.</p>}
    <Table label="B's write: before → after" headers={['quantity', 'before', 'after']} rows={[['copied valid rows', '—', result?.copied_valid_rows ?? (error ? 'append refused' : 'not appended')], ['new pages', '—', result ? vec(result.new_pages) : 'none'], ['B table', vec(oldTable), vec(pool.tables.B)], ['page references', vec(oldRefs), vec(pool.refs)], ['B permitted keys', aligned ? '[1, 2, 3, 4, 5, 6]' : '[1, 2, 3, 4]', vec(pool.dense('B'))], ['parent keys', parent, vec(pool.dense('A'))], ['parent unchanged', '—', parent === vec(pool.dense('A')) ? 'yes' : 'no']]} />
  </Figure>;
}
// Each page's (mass, weighted sum) pair feeds one global ratio; the shortcut divides each page first.
function NormalizationDrawing({ pages, values }) {
  const totalMass = pages.reduce((s, p) => s + p.mass, 0), totalSum = pages.reduce((s, p) => s + p.sum, 0);
  const local = pages.map(p => fraction(p.sum, p.mass));
  const averageNum = pages[0].sum * pages[1].mass + pages[1].sum * pages[0].mass, averageDen = 2 * pages[0].mass * pages[1].mass;
  const average = averageNum / averageDen;
  const label = `Pages read in order ${pages.map(p => p.id).join(', ')}. ${pages.map(p => `page ${p.id}: weights ${p.masses.join(', ')}, values ${p.values.join(', ')}, mass ${p.mass}, weighted sum ${p.sum}, page-alone output ${local[pages.indexOf(p)]}`).join('; ')}. Global: mass ${totalMass}, sum ${totalSum}, output ${fraction(totalSum, totalMass)} = ${fmt(totalSum / totalMass, 3)}. Equal average of page outputs: ${fraction(averageNum, averageDen)} ≈ ${fmt(average, 3)}.`;
  return <Drawing label={label}>{({ width, size }) => {
    const line = size * 1.3, edge = 12, gap = size * 1.2;
    const groupW = (width - 2 * edge - gap) / 2;
    const barMax = size * 4.5, maxMass = 4;
    const barTop = line + 6, barBottom = barTop + barMax;
    const groupX = i => edge + i * (groupW + gap);
    const textTop = barBottom + 2 * line + 8;
    const pairY = textTop + 2 * line;
    const aloneY = pairY + line;
    const routeY = aloneY + 14;
    const boxTop = routeY + 26, boxH = 2 * line + 12;
    const wrongTop = boxTop + boxH + 30;
    const wrongText = [`equal average of page outputs`, `(${local[0]} + ${local[1]})/2 = ${fraction(averageNum, averageDen)} ≈ ${fmt(average, 3)}`];
    const body = <g>
      {pages.map((page, i) => {
        const gx = groupX(i), barW = Math.min(size * 3, (groupW - 12) / 2);
        return <g key={page.id}>
          <rect x={gx} y={2} width={groupW} height={aloneY + 6} fill="none" stroke="#535766" />
          <text x={gx + 6} y={line - 2}>page {page.id}</text>
          {page.masses.map((mass, k) => {
            const bx = gx + 6 + k * (barW + 6), h = barMax * mass / maxMass;
            return <g key={k}><rect x={bx} y={barBottom - h} width={barW} height={h} fill={requestColor('ABCD'[page.id * 2 + k])} fillOpacity=".7" />
              <text x={bx} y={barBottom + line}>w {mass}</text><text x={bx} y={barBottom + 2 * line}>v {page.values[k]}</text></g>;
          })}
          <text x={gx + 6} y={pairY - 4} style={{ fill: '#ffd27a' }}>mass {page.mass} · sum {page.sum}</text>
          <text x={gx + 6} y={aloneY - 2} style={{ fill: '#bfc1cb' }}>alone: {local[i]}</text>
          <path d={`M${gx + groupW / 2} ${aloneY + 8}V${boxTop - 2}`} stroke="#ffc04d" strokeWidth="2.5" />
          <Head x={gx + groupW / 2} y={boxTop} dx={0} dy={1} color="#ffc04d" />
          <path d={`M${i ? gx + groupW - 6 : gx + 6} ${aloneY + 8}V${routeY}H${i ? width - 4 : 4}V${wrongTop + boxH / 2}H${i ? width - edge + 2 - 2 : edge}`} stroke="#ff83ad" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
          <Head x={i ? width - edge : edge} y={wrongTop + boxH / 2} dx={i ? -1 : 1} dy={0} color="#ff83ad" size={6} />
        </g>;
      })}
      <rect x={edge} y={boxTop} width={width - 2 * edge} height={boxH} fill="#ffc04d" fillOpacity=".1" stroke="#ffc04d" />
      <text x={edge + 8} y={boxTop + line} style={{ fill: '#ffd27a' }}>global: mass {totalMass}, sum {totalSum}</text>
      <text x={edge + 8} y={boxTop + 2 * line}>output {totalSum}/{totalMass} = {fmt(totalSum / totalMass, 3)}</text>
      <rect x={edge} y={wrongTop} width={width - 2 * edge} height={boxH} fill="none" stroke="#ff83ad" strokeDasharray="4 3" />
      <text x={edge + 8} y={wrongTop + line} style={{ fill: '#ff9cbd' }}>{wrongText[0]}</text>
      <text x={edge + 8} y={wrongTop + 2 * line}>{wrongText[1]}</text>
    </g>;
    return { height: wrongTop + boxH + 4, body };
  }}</Drawing>;
}
export function CbPageNormalization() {
  const [reverse, setReverse] = useState(false);
  const [equal, setEqual] = useState(false);
  const masses = equal ? [1, 2, 1, 2] : [1, 2, 3, 4], values = [2, 0, 4, 1];
  const pages = [0, 1].map(page => {
    const m = masses.slice(page * 2, page * 2 + 2), v = values.slice(page * 2, page * 2 + 2);
    return { id: page, masses: m, values: v, mass: m[0] + m[1], sum: m[0] * v[0] + m[1] * v[1] };
  });
  if (reverse) pages.reverse();
  const totalMass = pages.reduce((s, p) => s + p.mass, 0), numerator = pages.reduce((s, p) => s + p.sum, 0);
  return <Figure id="D16" caption="Page-local outputs must be weighted by their masses. Averaging them equally works in the special equal-mass case, not as a general page-attention rule.">
    <p>Bars are unnormalized weights exp(score); each page passes its (mass, weighted sum) pair down to one global division.</p>
    <NormalizationDrawing pages={pages} values={values} />
    <Controls reset={() => {
      setReverse(false);
      setEqual(false);
    }}>
      <Check label="Read page 1 first" checked={reverse} onChange={setReverse} />
      <Check label="Use equal page masses" checked={equal} onChange={setEqual} />
    </Controls>
    <p>Total weighted sum {numerator}; total mass {totalMass}; output {fmt(numerator / totalMass)}.</p>
    <Table label="Unnormalized weights exp(score) and values" headers={['page', 'weights', 'values', 'mass', 'weighted sum', 'local output']} rows={pages.map(p => [`page ${p.id}`, vec(p.masses), vec(p.values), p.mass, p.sum, fraction(p.sum, p.mass)])} />
  </Figure>;
}
export function CbOnlineSoftmax() {
  const [step, setStep] = useState(2);
  const [offset, setOffset] = useState(0);
  const [mask, setMask] = useState('none');
  const scores = [1, 2, 3, 4].map(n => Math.log(n) + offset);
  const allowed = [0, 1, 2, 3].map(i => mask === 'none' || mask === 'first' && i >= 2);
  const result = pageAttention(scores, [2, 0, 4, 1], 2, allowed);
  const registers = result.registers.slice(0, step);
  const current = registers.at(-1), previous = registers.at(-2);
  return <Figure id="D17" caption="When the running maximum changes, both old accumulators rescale by the same factor. A masked-only page is skipped; an all-invalid history has no normalized output.">
    <Tokens indexLabel="key row" title="Score rows, with a page boundary after row 1" items={scores.map((value, i) => allowed[i] ? fmt(value) : 'masked')} />
    <Controls reset={() => {
      setStep(2);
      setOffset(0);
      setMask('none');
    }}>
      <Range label="Pages consumed" value={step} min={0} max={2} onChange={setStep} />
      <Select label="Common score offset" value={offset} options={[-1000, 0, 1000].map(n => [n, fmt(n)])} onChange={v => setOffset(Number(v))} />
      <Select label="Mask" value={mask} options={[['none', 'none'], ['first', 'first page'], ['all', 'every row']]} onChange={setMask} />
    </Controls>
    <Table label="Online registers after each processed page" headers={['register', 'page 0', 'page 1']} rows={[['new maximum m', ...[0, 1].map(i => registers[i] ? registers[i].skipped ? 'skipped' : registers[i].maximum : '—')], ['old rescale', ...[0, 1].map(i => registers[i] && !registers[i].skipped ? registers[i].rescale : '—')], ['mass ℓ', ...[0, 1].map(i => registers[i] ? registers[i].mass : '—')], ['numerator u', ...[0, 1].map(i => registers[i] ? registers[i].numerator : '—')], ['u / ℓ', ...[0, 1].map(i => registers[i]?.output ?? '—')]]} />
    <p>{current && !current.skipped ? `Page ${registers.length - 1}: old ℓ and u × ${fmt(current.rescale)}; m ${previous && !previous.skipped ? fmt(previous.maximum) : '−∞'} → ${fmt(current.maximum)}, ℓ ${fmt(previous?.mass ?? 0)} → ${fmt(current.mass)}, u ${fmt(previous?.numerator ?? 0)} → ${fmt(current.numerator)}. ` : current?.skipped ? 'The last page was skipped: no permitted rows. ' : 'No page consumed yet. '}Stable dense output {fmt(result.dense)}; {step === 2 ? `online output ${fmt(result.output)}.` : 'the online output needs both pages.'}</p>
  </Figure>;
}
export function CbAdmission() {
  const [pages, setPages] = useState(10);
  const [cap, setCap] = useState(8);
  const [reserve, setReserve] = useState(true);
  const requests = servingRequests.map(row => ({ ...row, cap: row.identity === 'long' ? row.cap : cap }));
  let used = 0, blocked = false;
  const rows = requests.map(row => {
    const needed = reserve ? Math.ceil((row.prompt + row.cap - 1) / 4) : Math.ceil(Math.min(4, row.prompt) / 4);
    const state = needed > pages ? 'infeasible alone' : blocked ? 'wait: earlier FIFO request blocked' : used + needed > pages ? 'wait: capacity occupied' : 'admit';
    const before = used;
    if (state === 'admit') used += needed;
    if (state.startsWith('wait')) blocked = true;
    return [<Identity key={row.identity} id={row.identity} />, row.prompt, row.cap, needed, `${before} + ${needed} ${before + needed <= pages ? '≤' : '>'} ${pages}`, state];
  });
  return <Figure id="D18" caption="This boundary presents A, B, then long in FIFO order. Cap reservation uses declared upper bounds, never hidden completion lengths. Incremental first-chunk admission may need later growth or preemption.">
    <Table label="Admission ledger, page size 4" headers={['ID', 'prompt', 'output cap', 'requested pages', 'inequality', 'decision']} rows={rows} />
    <Controls reset={() => {
      setPages(10);
      setCap(8);
      setReserve(true);
    }}>
      <Range label="Pool pages" value={pages} min={2} max={14} onChange={setPages} />
      <Range label="A/B output cap" value={cap} min={1} max={16} onChange={setCap} />
      <Check label="Reserve through output cap" checked={reserve} onChange={setReserve} />
    </Controls>
    <div className="cb-lanes">{['admit', 'wait', 'infeasible'].map(state => <div className="cb-lane" key={state}>
      <span>{state}</span><div className="cb-rail">{rows.flatMap((row, i) => row[5].startsWith(state) ? [<Identity key={i} id={requests[i].identity} />] : [])}</div>
    </div>)}</div>
    <Bars title="Physical page budget" names={['admitted requirement', 'capacity']} values={[used, pages]} maximum={Math.max(used, pages)} />
  </Figure>;
}
function rebuildRun(pages, cancel) {
  const requests = servingRequests.map(row => ({ ...row, ...(cancel && row.identity === 'B' ? { cancel_at: 1.2 } : {}) }));
  return { requests, result: simulate(requests, { pages }) };
}
function RebuildTotals() {
  const [pages, setPages] = useState(5);
  const [cancel, setCancel] = useState(false);
  const { result } = rebuildRun(pages, cancel);
  const events = result.events.filter(e => ['preempt', 'canceled'].includes(e.event));
  return <Figure id="D19-totals" caption="Whole-run accounting for the same workload, with its own pool-size and cancellation controls (independent of the figure above): repeated rows are counted apart from new rows, and a preempted request never emits its old outputs again.">
    <Controls reset={() => {
      setPages(5);
      setCancel(false);
    }}>
      <Select label="Pool pages" value={pages} options={[5, 8, 10].map(n => [n, n])} onChange={v => setPages(Number(v))} />
      <Check label="Cancel B at the first boundary at or after 1.2 s" checked={cancel} onChange={setCancel} />
    </Controls>
    <Table label="Whole-run request accounting" headers={['quantity', ...Object.keys(result.requests)]} rows={[['new rows', ...Object.values(result.requests).map(r => r.useful_rows)], ['repeated rows', ...Object.values(result.requests).map(r => r.repeated_rows)], ['preemptions', ...Object.values(result.requests).map(r => r.preemptions)], ['emitted', ...Object.values(result.requests).map(r => r.generated)], ['terminal', ...Object.values(result.requests).map(r => r.status)]]} />
    <p>Preemption and cancellation boundaries: {events.length ? events.map(e => `${e.id} ${e.event === 'preempt' ? 'preempted' : 'canceled'} at ${fmt(e.time)} s`).join('; ') : 'none in this run'}.</p>
  </Figure>;
}
export function CbRebuild() {
  const [pages, setPages] = useState(5);
  const [index, setIndex] = useState(0);
  const [cancel, setCancel] = useState(false);
  const { requests, result } = rebuildRun(pages, cancel);
  const selected = Math.min(index, result.iterations.length - 1), iteration = result.iterations[selected];
  const ids = requests.map(row => row.identity);
  const work = Object.fromEntries(iteration.work.map(row => [row.id, row]));
  const cell = (id, key) => work[id] ? work[id][key] : '—';
  const known = ids.map(id => {
    const row = requests.find(r => r.identity === id);
    const emitted = result.events.filter(e => e.id === id && e.event === 'emit' && e.time <= iteration.end).length;
    const done = result.events.some(e => e.id === id && ['finished', 'canceled'].includes(e.event) && e.time <= iteration.end);
    return { emitted, target: row.prompt + Math.max(0, emitted - 1), resident: iteration.pool.lengths[id] ?? 'none', pending: done ? 'none: done' : emitted ? `output ${emitted}` : 'prompt rows' };
  });
  return <>
    <Figure id="D19" caption="Recomputation restores already-known prefix rows after a victim's pages were released. It does not emit those old outputs again. The high-water mark separates new rows from repeated work.">
      <Pool pool={iteration.pool} compact />
      <Controls reset={() => {
        setPages(5);
        setIndex(0);
        setCancel(false);
      }}>
        <Select label="Pool pages" value={pages} options={[5, 8, 10].map(n => [n, n])} onChange={v => {
          setPages(Number(v));
          setIndex(0);
        }} />
        <Range label="Iteration index" value={selected} min={0} max={result.iterations.length - 1} onChange={setIndex} />
        <Check label="Cancel B at the first boundary at or after 1.2 s" checked={cancel} onChange={v => {
          setCancel(v);
          setIndex(0);
        }} />
      </Controls>
      <Table label="Known response versus resident history at this boundary" headers={['quantity', ...ids]} rows={[['outputs emitted', ...known.map(k => k.emitted)], ['prefix target', ...known.map(k => k.target)], ['resident', ...known.map(k => k.resident)], ['pending input', ...known.map(k => k.pending)]]} />
      <Table label={`Iteration ${selected + 1}: ${fmt(iteration.begin)} → ${fmt(iteration.end)} modeled seconds`} headers={['quantity', ...ids]} rows={[['kind', ...ids.map(id => cell(id, 'kind'))], ['position begin', ...ids.map(id => cell(id, 'begin'))], ['rows', ...ids.map(id => cell(id, 'rows'))], ['new', ...ids.map(id => cell(id, 'new_rows'))], ['repeated', ...ids.map(id => cell(id, 'repeated_rows'))]]} />
    </Figure>
    <RebuildTotals />
  </>;
}
