import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Checks,
  Slider,
  Readout,
  Table,
  Drawing,
  Wire,
  Box,
  Label,
  Evidence,
  colours,
  fmt,
} from './InferenceEngineElements.jsx';
import { runEngine, anchorJobs } from '../../data/inference-engine-lifecycle-models.js';
import * as m from '../../data/inference-engine-metrics-models.js';
import './inference-engine-metrics.css';

const ints = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, String(a + i)]);
function SmallText({ x, y, children, colour = '#ddd', anchor = 'start', size = 14 }) {
  return (
    <Label x={x} y={y} colour={colour} anchor={anchor} size={size}>
      {children}
    </Label>
  );
}
function Identity({ id, children }) {
  return (
    <span className="engine-metric-identity" style={{ '--request': colours[id] }}>
      {id}
      {children}
    </span>
  );
}
function Hatch({ id, colour }) {
  return (
    <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#1b1b1b" />
      <line x1="0" y1="0" x2="0" y2="8" stroke={colour} strokeOpacity=".35" strokeWidth="3" />
    </pattern>
  );
}

function poolLayout(snapshot, pool, size, tick, selected, narrow) {
  const pageOwner = (index) =>
    Object.entries(snapshot.addresses).find(([, ps]) => ps.includes(index))?.[0];
  const patterns = (
    <defs>
      <Hatch id="engine-hatch-A" colour={colours.A} />
      <Hatch id="engine-hatch-B" colour={colours.B} />
    </defs>
  );
  const cells = (left, top, gap, cellW, cellH, labelX) =>
    Array.from({ length: pool }, (_, p) => {
      const id = pageOwner(p),
        order = id ? snapshot.addresses[id].indexOf(p) : 0;
      return (
        <g key={p}>
          <SmallText x={labelX} y={top + p * gap + cellH / 2 + 5}>
            p{p}
          </SmallText>
          {Array.from({ length: size }, (_, c) => {
            const row = order * size + c,
              live = id && row < snapshot.states[id].cacheRows;
            return (
              <g key={c}>
                <rect
                  x={left + c * (cellW + 6)}
                  y={top + p * gap}
                  width={cellW}
                  height={cellH}
                  fill={live ? colours[id] : id ? `url(#engine-hatch-${id})` : '#222'}
                  stroke={id ? colours[id] : '#666'}
                  strokeDasharray={id && !live ? '4 3' : undefined}
                />
                <SmallText
                  x={left + c * (cellW + 6) + cellW / 2}
                  y={top + p * gap + cellH / 2 + 5}
                  anchor="middle"
                  colour={live ? '#111' : '#eee'}
                >
                  {id ? `${id}:${row}` : 'free'}
                </SmallText>
              </g>
            );
          })}
        </g>
      );
    });
  if (!narrow)
    return {
      width: 900,
      height: Math.max(390, pool * 56 + 70),
      children: (
        <>
          {patterns}
          <SmallText x={20} y={24}>
            Request page tables · tick {tick}
          </SmallText>
          <SmallText x={470} y={24}>
            Page address → row slots
          </SmallText>
          {['A', 'B'].map((id, i) => {
            const s = snapshot.states[id],
              pages = snapshot.addresses[id] ?? [];
            return (
              <g key={id}>
                <Box x={20} y={70 + i * 180} w={210} h={44} label={`${id} · ${s.phase}`} colour={colours[id]} selected={selected === id} />
                <SmallText x={20} y={139 + i * 180}>
                  {pages.length ? `table [${pages.join(', ')}]` : 'no reserved address'}
                </SmallText>
                <SmallText x={20} y={164 + i * 180}>
                  {s.cacheRows} live rows · {s.pages} pages
                </SmallText>
                {pages.map((p) => (
                  <Wire key={p} x1={230} y1={92 + i * 180} x2={462} y2={68 + p * 56} colour={colours[id]} />
                ))}
              </g>
            );
          })}
          {cells(470, 48, 56, 76, 40, 476 + size * 82)}
        </>
      ),
    };
  return {
    width: 380,
    height: 150 + pool * 46,
    children: (
      <>
        {patterns}
        <SmallText x={10} y={18}>
          Request page tables · tick {tick}
        </SmallText>
        {['A', 'B'].map((id, i) => {
          const s = snapshot.states[id],
            pages = snapshot.addresses[id] ?? [];
          const x = 10 + i * 190;
          return (
            <g key={id}>
              <Box x={x} y={28} w={170} h={40} label={`${id} · ${s.phase}`} colour={colours[id]} selected={selected === id} size={14} />
              <SmallText x={x} y={88}>
                {pages.length ? `table [${pages.join(', ')}]` : 'no reserved address'}
              </SmallText>
              <SmallText x={x} y={108}>
                {s.cacheRows} live rows · {s.pages} pages
              </SmallText>
            </g>
          );
        })}
        <SmallText x={10} y={138}>
          Page address → row slots
        </SmallText>
        {cells(40, 150, 46, 78, 36, 8)}
      </>
    ),
  };
}
export function ReservationPool() {
  const [pool, setPool] = useState(5),
    [size, setSize] = useState(2),
    [tick, setTick] = useState(1),
    [selected, setSelected] = useState('A');
  const run = runEngine({ jobs: anchorJobs, poolPages: pool, pageSize: size });
  const snapshots = m.addressSnapshots(run),
    snapshot = snapshots.filter((s) => s.time <= tick).at(-1) ?? snapshots[0];
  return (
    <Figure id="D09" label="Reservation pages and live cache rows">
      <Drawing
        label="Logical reservation table mapped to illustrative numbered physical pages"
        {...poolLayout(snapshot, pool, size, tick, selected, false)}
        narrow={poolLayout(snapshot, pool, size, tick, selected, true)}
      />
      <Controls
        reset={() => {
          setPool(5);
          setSize(2);
          setTick(1);
          setSelected('A');
        }}
      >
        <Slider label="Logical tick" value={tick} onChange={setTick} min={0} max={5} step={1} />
        <Select label="Pool pages" value={pool} onChange={(x) => setPool(Number(x))} options={ints(5, 8)} />
        <Select label="Rows per page" value={size} onChange={(x) => setSize(Number(x))} options={ints(1, 4)} />
        <Select label="Outlined request" value={selected} onChange={setSelected} options={['A', 'B'].map((x) => [x, x])} />
      </Controls>
      <Readout>
        {pool - snapshot.freePages}/{pool} reserved pages; {snapshot.freePages} free. A needs{' '}
        {m.reservation(3, 3, size).pages}, B needs {m.reservation(4, 2, size).pages}. Filled cells
        are written cache rows; dashed, hatched cells are reserved but unwritten. Addresses stay
        assigned until release.
      </Readout>
      <p>
        Page addresses illustrate one deterministic first-free layout. The finite engine counts
        reservations; it does not allocate physical model tensors.
      </p>
    </Figure>
  );
}

function budgetLayout(cfg, r, regions, narrow) {
  const maximum = Math.max(cfg.total, cfg.weights + cfg.workspace + cfg.reserve);
  const left = narrow ? 10 : 35,
    span = narrow ? 360 : 720,
    x = (v) => left + (span * v) / maximum;
  let cursor = 0;
  const bars = regions.map(([name, count, colour]) => {
    const start = cursor;
    cursor += count;
    return (
      count > 0 && (
        <rect key={name} x={x(start)} y={narrow ? 56 : 52} width={x(cursor) - x(start)} height={narrow ? 48 : 60} fill={colour} />
      )
    );
  });
  const capacity = `capacity ${cfg.total.toLocaleString('en-US')} B`;
  return {
    width: narrow ? 380 : 800,
    height: narrow ? 150 : 175,
    children: (
      <>
        {narrow ? (
          <>
            <SmallText x={10} y={18}>Declared budget in bytes,</SmallText>
            <SmallText x={10} y={38}>not a device measurement</SmallText>
          </>
        ) : (
          <SmallText x={35} y={24}>Declared analytic budget · bytes, not a device measurement</SmallText>
        )}
        {bars}
        <line x1={x(cfg.total)} y1={narrow ? 48 : 40} x2={x(cfg.total)} y2={narrow ? 116 : 124} stroke="white" strokeWidth="3" />
        <SmallText x={left} y={narrow ? 136 : 150}>
          0
        </SmallText>
        <SmallText x={x(cfg.total)} y={narrow ? 136 : 150} anchor="end">
          {capacity}
        </SmallText>
      </>
    ),
  };
}
export function DeviceMemoryBudget() {
  const [context, setContext] = useState(5),
    [bytes, setBytes] = useState(2),
    [over, setOver] = useState('normal');
  const cfg = {
    total: 8192,
    weights: over === 'normal' ? 2048 : 9000,
    workspace: 1024,
    reserve: 1024,
    layers: 2,
    heads: 2,
    width: 16,
    bytes,
    pageSize: 2,
    context,
  };
  const r = m.memoryBudget(cfg),
    regions = [
      ['Weights', cfg.weights, '#c5a3ed'],
      ['Workspace', cfg.workspace, '#efb66b'],
      ['Reserve', cfg.reserve, '#aaa'],
      ['KV budget', Math.max(0, r.available), '#83d9dc'],
    ];
  return (
    <Figure id="D10" label="Explicit device byte budget and reserved cache slack">
      <div className="engine-metric-legend">
        {regions.map(([name, , colour]) => (
          <span key={name}>
            <i style={{ background: colour }} />
            {name}
          </span>
        ))}
      </div>
      <Drawing
        label="One byte scale for the full device budget"
        {...budgetLayout(cfg, r, regions, false)}
        narrow={budgetLayout(cfg, r, regions, true)}
      />
      <Controls
        reset={() => {
          setContext(5);
          setBytes(2);
          setOver('normal');
        }}
      >
        <Select
          label="Fixed occupants"
          value={over}
          onChange={setOver}
          options={[
            ['normal', '2,048 B weights'],
            ['over', '9,000 B weights (too large)'],
          ]}
        />
        <Select
          label="Bytes per element"
          value={bytes}
          onChange={(x) => setBytes(Number(x))}
          options={[1, 2, 4].map((x) => [x, String(x)])}
        />
        <Slider label="Cached context rows" value={context} onChange={setContext} min={1} max={20} step={1} />
      </Controls>
      <Readout>
        Weights {cfg.weights.toLocaleString('en-US')} B; residual {r.available.toLocaleString('en-US')} B. {r.perRow} B
        per row, {r.perPage} B per page → {r.pages} whole pages. {context} live rows need {r.demand}{' '}
        pages ({r.slack} slack {r.slack === 1 ? 'row' : 'rows'}).{' '}
        {r.feasible
          ? 'This declared arithmetic budget fits.'
          : r.available < 0
            ? 'Infeasible: fixed occupants already exceed capacity.'
            : 'Infeasible: the requested KV reservation exceeds this budget.'}
      </Readout>
      <div className="engine-metric-pages" role="group" aria-label="Two rows in each reserved KV page; live rows and rounding slack">
        {Array.from({ length: r.demand }, (_, p) => (
          <div key={p}>
            <strong>page {p}</strong>
            <div>
              {[0, 1].map((c) => {
                const i = 2 * p + c;
                return (
                  <span key={c} className={i < context ? 'live' : 'slack'}>
                    {i < context ? `row ${i}` : 'slack'}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p>
        Workspace and reserve stay 1,024 B each. One row holds keys and values: 2 × 2 layers × 2
        local KV heads × 16 channels × bytes per element. GiB = 2³⁰ bytes. Capacity here is 8,192 B,
        about 7.6 × 10⁻⁶ GiB. The page zoom shows the
        requested layout even when it is infeasible; it does not claim the pages were allocated.
      </p>
    </Figure>
  );
}

function clocksLayout(produced, received, terminal, count, known, narrow) {
  const L = narrow ? 20 : 100,
    R = narrow ? 360 : 690,
    x = (t) => L + (t / 1.4) * (R - L);
  const y1 = narrow ? 82 : 80,
    y2 = narrow ? 190 : 200;
  const gapLabel = `${known === 'tokens' ? 'Token gap' : 'Content-event gap'}: 0.20 s between marks`;
  return {
    width: narrow ? 380 : 800,
    height: narrow ? 375 : 425,
    children: (
      <>
        <SmallText x={narrow ? 10 : 20} y={24}>
          {narrow ? 'Internal clock · queue 0 → 0.10 s' : 'Constructed internal clock · queue 0 → 0.10 s'}
        </SmallText>
        <line x1={x(0)} x2={x(1.4)} y1={y1} y2={y1} stroke="#888" />
        <rect x={x(0)} y={y1 - 18} width={x(0.1) - x(0)} height={18} fill="#efb66b" />
        {narrow ? (
          <SmallText x={x(0)} y={y1 - 28}>
            arrival 0 · start 0.10
          </SmallText>
        ) : (
          <>
            <SmallText x={x(0)} y={110}>
              arrival 0
            </SmallText>
            <SmallText x={x(0.1)} y={50}>
              start 0.10
            </SmallText>
          </>
        )}
        {produced.map((t, i) => (
          <g key={i}>
            <circle cx={x(t)} cy={y1} r={6} fill={colours.A} />
            <SmallText x={x(t)} y={y1 + 26} anchor="middle">
              {fmt(t)}
            </SmallText>
          </g>
        ))}
        <SmallText x={narrow ? 10 : 20} y={narrow ? 140 : 155}>
          {narrow ? 'Client clock · own origin, delayed' : 'Client elapsed clock · delayed delivery, independent origin'}
        </SmallText>
        <line x1={x(0)} x2={x(1.4)} y1={y2} y2={y2} stroke="#888" />
        {received.map((t, i) => (
          <g key={i}>
            <circle cx={x(t)} cy={y2} r={6} fill={colours.A} />
            <SmallText x={x(t)} y={y2 + 26} anchor="middle">
              {fmt(t)}
            </SmallText>
          </g>
        ))}
        <rect x={x(terminal) - 5} y={y2 - 7} width={10} height={14} fill="#f29f91" />
        <SmallText x={x(terminal)} y={y2 - 16} anchor={narrow && x(terminal) > 300 ? 'end' : 'middle'}>
          terminal {fmt(terminal)}
        </SmallText>
        <path d={`M${x(0)},${y2 + 44}v8H${x(received[0])}v-8`} fill="none" stroke={colours.A} />
        <SmallText x={x(0)} y={y2 + 72}>
          first delivery {fmt(received[0])} s
        </SmallText>
        <path d={`M${x(0)},${y2 + 92}v8H${x(terminal)}v-8`} fill="none" stroke="#f29f91" />
        <SmallText x={x(0)} y={y2 + 120}>
          terminal latency {fmt(terminal)} s
        </SmallText>
        {count > 1 ? (
          <>
            <path d={`M${x(received[0])},${y2 + 140}v8H${x(received[1])}v-8`} fill="none" stroke={colours.A} />
            <SmallText x={narrow ? 10 : x(received[0])} y={y2 + 168}>
              {gapLabel}
            </SmallText>
          </>
        ) : (
          <SmallText x={narrow ? 10 : 100} y={y2 + 168}>
            One mark: there is no inter-output gap.
          </SmallText>
        )}
      </>
    ),
  };
}
export function RequestClocks() {
  const [delay, setDelay] = useState(0),
    [count, setCount] = useState(3),
    [known, setKnown] = useState('tokens');
  const produced = [0.3, 0.5, 0.7].slice(0, count),
    received = produced.map((x) => Math.round((x + delay) * 100) / 100),
    terminal = Math.round((0.8 + delay) * 100) / 100;
  const row = m.requestMetrics({
    id: 'A',
    arrival: 0,
    content: received,
    tokens: known === 'tokens' ? received : null,
    terminal,
    outcome: 'completed',
    quality: true,
    admitted: null,
  });
  const gap = (value) => (value === null ? 'not defined for one output' : `${fmt(value)} s`);
  return (
    <Figure id="D15" label="Coherent output clocks, gaps and terminal boundary">
      <Drawing
        label="Constructed internal and client elapsed timelines; each uses its own zero"
        {...clocksLayout(produced, received, terminal, count, known, false)}
        narrow={clocksLayout(produced, received, terminal, count, known, true)}
      />
      <Controls
        reset={() => {
          setDelay(0);
          setCount(3);
          setKnown('tokens');
        }}
      >
        <Slider label="Constructed delivery delay, seconds" value={delay} onChange={(v) => setDelay(Math.round(v * 100) / 100)} min={0} max={0.5} step={0.05} />
        <Select
          label="Output observations"
          value={count}
          onChange={(x) => setCount(Number(x))}
          options={[
            [3, 'Three outputs'],
            [1, 'One output: no gap'],
          ]}
        />
        <Select
          label="Correspondence evidence"
          value={known}
          onChange={setKnown}
          options={[
            ['tokens', 'One known token per mark'],
            ['events', 'Content events only'],
          ]}
        />
      </Controls>
      <Readout>
        {known === 'tokens'
          ? `Known token correspondence: TTFT ${fmt(row.tokenFirst)} s; TPOT ${gap(row.tokenGap)}.`
          : `Content-event correspondence only: first content ${fmt(row.first)} s; mean content gap ${gap(row.contentGap)}. Token TTFT and TPOT are unknown.`}{' '}
        Last-output latency {fmt(received.at(-1))} s; terminal latency {fmt(terminal)} s.
      </Readout>
      <p>
        All numbers are constructed examples. The edit adds a declared delivery delay to client
        events; it does not infer a real server-to-client offset. The internal queue duration is
        measured only on the internal clock.
      </p>
    </Figure>
  );
}

function outcomeLayout(rows, narrow) {
  const note = (r) => (r.good ? 'good: latency + quality pass' : `in denominator: ${r.reasons[0]}`);
  if (!rows.length)
    return {
      width: narrow ? 380 : 800,
      height: 80,
      children: <SmallText x={narrow ? 10 : 25} y={46}>No offered requests · no success fraction</SmallText>,
    };
  if (!narrow)
    return {
      width: 800,
      height: 270,
      children: rows.map((r, i) => (
        <g key={r.id}>
          <Box x={25 + i * 195} y={25} w={160} label={`${r.id} · offered`} colour={colours[r.id]} />
          <Wire x1={105 + i * 195} y1={61} x2={105 + i * 195} y2={128} colour={colours[r.id]} />
          <Box x={25 + i * 195} y={130} w={160} h={44} label={r.outcome} colour={colours[r.id]} selected={r.good} dashed={r.outcome === 'censored'} />
          <SmallText x={105 + i * 195} y={210} anchor="middle">
            {r.good ? 'in good numerator' : 'kept in denominator'}
          </SmallText>
          <SmallText x={105 + i * 195} y={240} anchor="middle">
            {r.good ? 'latency + quality pass' : r.reasons[0]}
          </SmallText>
        </g>
      )),
    };
  return {
    width: 380,
    height: 16 + rows.length * 82,
    children: rows.map((r, i) => {
      const y = 10 + i * 82;
      return (
        <g key={r.id}>
          <Box x={10} y={y} w={130} h={38} label={`${r.id} · offered`} colour={colours[r.id]} size={14} />
          <Wire x1={140} y1={y + 19} x2={176} y2={y + 19} colour={colours[r.id]} />
          <Box x={178} y={y} w={140} h={38} label={r.outcome} colour={colours[r.id]} selected={r.good} dashed={r.outcome === 'censored'} size={14} />
          <SmallText x={10} y={y + 62}>
            {note(r)}
          </SmallText>
        </g>
      );
    }),
  };
}
export function OfferedGoodput() {
  const [limit, setLimit] = useState(0.5),
    [empty, setEmpty] = useState('four');
  const r = m.cohortMetrics(empty === 'four' ? m.cohortFixture() : [], { firstLimit: limit });
  const missing = (value, row) => (value === null ? `none (${row.outcome})` : fmt(value));
  return (
    <Figure id="D16" label="Goodput keeps all offered outcomes">
      <Drawing
        label="Every offered request keeps its identity and outcome"
        {...outcomeLayout(r.rows, false)}
        narrow={outcomeLayout(r.rows, true)}
      />
      <Controls
        reset={() => {
          setLimit(0.5);
          setEmpty('four');
        }}
      >
        <Select
          label="Arrival cohort"
          value={empty}
          onChange={setEmpty}
          options={[
            ['four', 'Four offered requests'],
            ['empty', 'No arrivals'],
          ]}
        />
        <Slider label="First-content SLO, seconds" value={limit} onChange={(v) => setLimit(Math.round(v * 10) / 10)} min={0.1} max={1} step={0.1} disabled={empty === 'empty'} />
      </Controls>
      {r.rows.length > 0 && (
      <Readout>
        Arrival window [0, 2) s; cutoff 2 s. {r.offered} offered → {r.completed} completed →{' '}
        {r.good} good. Offered success{' '}
        {r.fraction === null ? 'has no value without offers' : `${fmt(100 * r.fraction)}%`};
        completed-only success{' '}
        {r.conditional === null ? 'has no value without completions' : `${fmt(100 * r.conditional)}%`}
        ; goodput {fmt(r.goodput)} good requests/s.
      </Readout>
      )}
        <Table
          label="SLO decisions with missing values kept visible"
          headers={['Request', 'First content (s)', 'Terminal latency (s)', 'Decision']}
          rows={r.rows.map((row) => [
            <Identity id={row.id} />,
            missing(row.first, row),
            missing(row.terminal, row),
            row.good ? 'good' : row.reasons.join('; '),
          ])}
        />
    </Figure>
  );
}

function ClaimLinks({ claim }) {
  if (!claim) return <>No pinned source states this proposition.</>;
  return (
    <>
      <span>{claim.explanation}</span>
      {claim.sources.map((id) => (
        <a key={id} href={m.evidence.sources[id].url} target="_blank" rel="noreferrer">
          Pinned {id} source
        </a>
      ))}
      {claim.observation && <a href={claim.observation}>Saved CPU run (observations.json)</a>}
    </>
  );
}
const layerOptions = [
  ['observed', 'Sources plus the local CPU run'],
  ['source', 'Sources only'],
];
export function EngineEvidenceMatrix() {
  return (
    <>
      <EngineStatusFigure />
      <EngineStatementFigure />
    </>
  );
}

function EngineStatusFigure() {
  const [proposition, setProposition] = useState('route.windows_cpu_pythia14m_f16_observed'),
    [layer, setLayer] = useState('observed');
  const claims = m.evidence.engines.map((e) => [e, m.engineClaim(e, proposition, layer === 'observed')]);
  return (
    <Figure id="D20" label="Six engines and exact scoped evidence">
      <p>
        Evidence as of {m.evidence.as_of}. Status describes the selected proposition, not the engine
        as a whole.
      </p>
      <Controls
        reset={() => {
          setProposition('route.windows_cpu_pythia14m_f16_observed');
          setLayer('observed');
        }}
      >
        <Select label="Evidence layer" value={layer} onChange={setLayer} options={layerOptions} />
        <Select label="Proposition" value={proposition} onChange={setProposition} options={m.requirementOptions} />
      </Controls>
      <ul className="engine-metric-statuses" aria-live="polite" aria-label="Status of each engine for the selected proposition">
        {claims.map(([e, c]) => (
          <li key={e.id}>
            <strong>{e.name}</strong> {c?.status ?? 'unknown'} · basis {c?.basis ?? 'none'}
          </li>
        ))}
      </ul>
      <p>
        The local run establishes only the exact llama.cpp CPU route; without it, sources alone leave
        that route unknown for every engine. Other joint routes with no source stay unknown. The
        figure below shows one engine's statement and sources.
      </p>
    </Figure>
  );
}

function EngineStatementFigure() {
  const [proposition, setProposition] = useState('route.windows_cpu_pythia14m_f16_observed'),
    [engineId, setEngineId] = useState('llama.cpp');
  const engine = m.evidence.engines.find((e) => e.id === engineId) ?? m.evidence.engines[0];
  const claim = m.engineClaim(engine, proposition, true);
  return (
    <Figure id="D20-statement" label="One engine's statement and sources for one proposition">
      <Controls
        reset={() => {
          setProposition('route.windows_cpu_pythia14m_f16_observed');
          setEngineId('llama.cpp');
        }}
      >
        <Select label="Proposition" value={proposition} onChange={setProposition} options={m.requirementOptions} />
        <Select
          label="Engine"
          value={engineId}
          onChange={setEngineId}
          options={m.evidence.engines.map((e) => [e.id, e.name])}
        />
      </Controls>
      <div className="engine-metric-detail" aria-live="polite">
        <strong>
          {engine.name}: {claim?.status ?? 'unknown'} · basis {claim?.basis ?? 'none'}
        </strong>
        <div className="engine-metric-evidence">
          <ClaimLinks claim={claim} />
        </div>
      </div>
      <p>Sources plus the local CPU run. Choosing “Sources only” in the figure above changes only the llama.cpp CPU route.</p>
    </Figure>
  );
}

function durationLayout(rows, colour, narrow) {
  const max = 1000;
  const left = narrow ? 10 : 120,
    span = narrow ? 300 : 620,
    x = (t) => left + (t / max) * span;
  const rowTop = (i) => (narrow ? 30 + i * 80 : 40 + i * 85);
  const axisY = narrow ? 192 : 215;
  return {
    width: narrow ? 380 : 800,
    height: narrow ? 228 : 255,
    children: (
      <>
        {rows.map((row, i) => {
          let time = 0;
          return (
            <g key={i}>
              <SmallText x={narrow ? 10 : 15} y={narrow ? rowTop(i) - 8 : rowTop(i) + 25}>
                {i ? 'Edited' : 'Baseline'}
              </SmallText>
              {Object.entries(row).map(([key, v]) => {
                const start = time;
                time += v;
                return (
                  <g key={key}>
                    <rect x={x(start)} y={rowTop(i)} width={x(time) - x(start)} height={narrow ? 32 : 38} fill={colour[key]} />
                    {v === 0 && (
                      <SmallText x={x(start)} y={rowTop(i) + (narrow ? 52 : 60)}>
                        {key}: 0
                      </SmallText>
                    )}
                  </g>
                );
              })}
              <SmallText x={x(time) + 8} y={rowTop(i) + (narrow ? 22 : 25)}>
                {time} ms
              </SmallText>
            </g>
          );
        })}
        <line x1={x(0)} x2={x(max)} y1={axisY} y2={axisY} stroke="#888" />
        {[0, 250, 500, 750, 1000].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={axisY} y2={axisY + 6} stroke="#888" />
            <SmallText x={x(t)} y={axisY + 25} anchor={t === 0 && narrow ? 'start' : 'middle'}>
              {t}
            </SmallText>
          </g>
        ))}
      </>
    ),
  };
}
export function BoundaryDurations() {
  const [which, setWhich] = useState('queue'),
    [value, setValue] = useState(100);
  const base = { queue: 100, compute: 200, delivery: 50 },
    changed = { ...base, [which]: value };
  const colour = { queue: '#efb66b', compute: '#c5a3ed', delivery: '#83d9dc' };
  return (
    <Figure id="D24" label="Locate delay on a common time scale">
      <Drawing
        label="Constructed baseline and edited queue, compute and delivery intervals in milliseconds"
        {...durationLayout([base, changed], colour, false)}
        narrow={durationLayout([base, changed], colour, true)}
      />
      <div className="engine-metric-legend">
        {Object.keys(base).map((k) => (
          <span key={k}>
            <i style={{ background: colour[k] }} />
            {k}: {base[k]} → {changed[k]} ms
          </span>
        ))}
      </div>
      <Controls
        reset={() => {
          setWhich('queue');
          setValue(100);
        }}
      >
        <Select
          label="Changed boundary"
          value={which}
          onChange={(x) => {
            setWhich(x);
            setValue(base[x]);
          }}
          options={Object.keys(base).map((k) => [k, k])}
        />
        <Slider label="Edited duration, milliseconds" value={value} onChange={setValue} min={0} max={500} step={10} />
      </Controls>
      <Readout>
        Baseline 350 ms; edited {Object.values(changed).reduce((a, b) => a + b, 0)} ms.{' '}
        {which === 'compute'
          ? 'Instrument model execution for this constructed change.'
          : which === 'queue'
            ? 'Inspect admission and preprocessing boundaries for this constructed change.'
            : 'Inspect emission, proxy and client-arrival boundaries with compatible clocks.'}
      </Readout>
    </Figure>
  );
}

function stairLayout(rows, field, label, colour, narrow) {
  const maximum = Math.max(1, ...rows.map((r) => r[field])),
    last = Math.max(1, ...rows.map((r) => r.tick));
  const left = narrow ? 44 : 70,
    right = narrow ? 360 : 710;
  const x = (t) => left + (t / (last + 0.15)) * (right - left),
    y = (v) => 170 - (v / maximum) * 125;
  let path = `M${x(0)},${y(0)}`;
  for (const r of rows) path += `H${x(r.tick)}V${y(r[field])}`;
  path += `H${x(last + 0.15)}`;
  return {
    width: narrow ? 380 : 800,
    height: 232,
    children: (
      <>
        <SmallText x={narrow ? 10 : 20} y={22}>
          {label}
        </SmallText>
        <path d={`M${left},40V170H${right}`} fill="none" stroke="#888" />
        <path d={path} fill="none" stroke={colour} strokeWidth={3} />
        {[0, maximum].map((v) => (
          <SmallText key={v} x={left - 10} y={y(v) + 5} anchor="end">
            {v}
          </SmallText>
        ))}
        {Array.from({ length: last + 1 }, (_, t) => (
          <SmallText key={t} x={x(t)} y={196} anchor="middle">
            {t}
          </SmallText>
        ))}
        <SmallText x={narrow ? 10 : 350} y={224}>
          logical tick · not seconds
        </SmallText>
      </>
    ),
  };
}
function StairPlot({ rows, field, label, colour }) {
  return (
    <Drawing
      label={label}
      {...stairLayout(rows, field, label, colour, false)}
      narrow={stairLayout(rows, field, label, colour, true)}
    />
  );
}
export function EventCounters() {
  const [pool, setPool] = useState(5),
    [cancel, setCancel] = useState('none');
  const run = runEngine({
      jobs: anchorJobs,
      poolPages: pool,
      cancelAt: cancel === 'A' ? { A: 1 } : {},
    }),
    rows = m.eventSeries(run);
  return (
    <Figure id="D25" label="Output counter and waiting occupancy from exact finite events">
      <StairPlot rows={rows} field="outputs" label="Cumulative emitted output IDs" colour="#83d9dc" />
      <StairPlot rows={rows} field="queued" label="Requests waiting after each event" colour="#c5a3ed" />
      <Controls
        reset={() => {
          setPool(5);
          setCancel('none');
        }}
      >
        <Select
          label="Safe-point cancellation"
          value={cancel}
          onChange={setCancel}
          options={[
            ['none', 'No cancellation'],
            ['A', 'Cancel A at tick 1'],
          ]}
        />
        <Select
          label="Reservation pool"
          value={pool}
          onChange={(x) => setPool(Number(x))}
          options={[
            [5, 'Five pages'],
            [6, 'Six pages'],
          ]}
        />
      </Controls>
      <details className="engine-details">
        <summary>Show every event in order ({rows.length} events)</summary>
        <Table
          label="Event order, including events at the same tick"
          headers={['Event index', 'Tick', 'Request', 'Event', 'Outputs total', 'Waiting']}
          rows={rows.map((r) => [r.index, r.tick, <Identity id={r.request} />, r.event, r.outputs, r.queued])}
        />
      </details>
      <Readout>
        {rows.at(-1)?.outputs ?? 0} outputs in total. Vertical changes at the same tick follow the
        event order listed under “Show every event in order”. A tick-based slope is outputs per
        logical tick, not native tokens/s or a latency percentile.
      </Readout>
    </Figure>
  );
}

const shortHash = (value) =>
  typeof value === 'string' && /^[0-9a-f]{64}$/.test(value) ? (
    <span title={value}>
      {value.slice(0, 4)}…{value.slice(-4)}
    </span>
  ) : null;
function manifestValue(key, value) {
  const hash = shortHash(value);
  if (hash) return hash;
  if (key === 'workload')
    return value
      .map((w) => `${w.request_id}: IDs [${w.prompt_ids.join(', ')}], cap ${w.cap}, arrival ${w.arrival_offset_s} s`)
      .join('; ');
  return String(value);
}
const manifestOrder = ['workload', 'cache_policy', 'precision'];
export function MatchedManifest() {
  const [change, setChange] = useState('none'),
    r = m.manifestPair(change);
  const keys = [...manifestOrder, ...Object.keys(r.left).filter((k) => !manifestOrder.includes(k))];
  return (
    <Figure id="D26" label="Match controlled identities before comparing runs">
      <Controls reset={() => setChange('none')}>
        <Select
          label="Right-run control"
          value={change}
          onChange={setChange}
          options={[
            ['none', 'Matched'],
            ['cap', 'A cap 2 → 3'],
            ['cache', 'Cold → warm cache'],
            ['precision', 'Different precision'],
          ]}
        />
      </Controls>
      <Readout>
        {r.comparable
          ? 'Held controls match. The runtime treatment is named separately; every offered request still needs an outcome row.'
          : `Comparison blocked: ${r.differences.map((d) => d.replaceAll('_', ' ')).join(', ')} differs. No aggregate performance claim is produced.`}
      </Readout>
      <ul className="engine-manifest" aria-label="Held manifest fields; a white bar marks a changed control">
        {keys.map((k) =>
          r.differences.includes(k) ? (
            <li key={k} className="engine-metric-confound">
              <b>{k.replaceAll('_', ' ')}</b>: left {manifestValue(k, r.left[k])}; right{' '}
              {manifestValue(k, r.right[k])}
            </li>
          ) : (
            <li key={k}>
              <b>{k.replaceAll('_', ' ')}</b>: both {manifestValue(k, r.left[k])}
            </li>
          ),
        )}
      </ul>
      <p>
        Both runs are declared teaching records. The hashes are placeholders (hover to see the full
        value), not real model identities. A matching manifest cannot prove that a dishonest record
        describes reality.
      </p>
    </Figure>
  );
}

function cohortLayout(rows, narrow) {
  const goodLabel = (row) =>
    row.good
      ? ['good:', 'counted']
      : row.quality === null && row.outcome === 'completed'
        ? ['quality', 'unknown']
        : ['not', 'counted'];
  if (!narrow)
    return {
      width: 1040,
      height: 365,
      children: (
        <>
          <Box x={20} y={150} w={150} h={46} label="4 offers A–D" />
          {rows.map((row, i) => (
            <g key={row.id}>
              <Wire x1={170} y1={173} x2={213} y2={50 + i * 85} colour={colours[row.id]} dashed={row.outcome === 'censored'} />
              <Box x={215} y={28 + i * 85} w={195} h={44} label={!row.admitted ? `${row.id} · never admitted` : `${row.id} · admitted`} colour={colours[row.id]} dashed={!row.admitted} />
              <Wire x1={410} y1={50 + i * 85} x2={503} y2={50 + i * 85} colour={colours[row.id]} />
              <Box x={505} y={28 + i * 85} w={195} h={44} label={`${row.id} · ${row.outcome}`} colour={colours[row.id]} dashed={row.outcome === 'censored'} />
              <Wire x1={700} y1={50 + i * 85} x2={793} y2={50 + i * 85} colour={colours[row.id]} />
              <Box x={795} y={28 + i * 85} w={205} h={44} label={goodLabel(row).join(' ')} colour={colours[row.id]} selected={row.good} />
            </g>
          ))}
        </>
      ),
    };
  return {
    width: 380,
    height: 40 + rows.length * 76,
    children: (
      <>
        <SmallText x={10} y={18}>
          4 offers, one row each
        </SmallText>
        {rows.map((row, i) => {
          const y = 32 + i * 76;
          return (
            <g key={row.id}>
              <SmallText x={10} y={y + 27} colour={colours[row.id]} size={16}>
                {row.id}
              </SmallText>
              <Box x={30} y={y} w={100} h={44} label={row.admitted ? 'admitted' : ['never', 'admitted']} colour={colours[row.id]} dashed={!row.admitted} size={14} />
              <Wire x1={130} y1={y + 22} x2={148} y2={y + 22} colour={colours[row.id]} head={6} />
              <Box x={150} y={y} w={100} h={44} label={row.outcome} colour={colours[row.id]} dashed={row.outcome === 'censored'} size={14} />
              <Wire x1={250} y1={y + 22} x2={268} y2={y + 22} colour={colours[row.id]} head={6} />
              <Box x={270} y={y} w={100} h={44} label={goodLabel(row)} colour={colours[row.id]} selected={row.good} size={14} />
            </g>
          );
        })}
      </>
    ),
  };
}
export function CohortCutoff() {
  const [cutoff, setCutoff] = useState(2),
    [quality, setQuality] = useState('known');
  const traces = m.cohortFixture();
  if (quality === 'unknown') traces[0].quality = null;
  const r = m.cohortMetrics(traces, { windowEnd: 0.4, cutoff });
  return (
    <Figure id="D27" label="Offered cohort outcomes through an observation cutoff">
      <Drawing
        label="Every offered identity reaches one observed outcome branch"
        {...cohortLayout(r.rows, false)}
        narrow={cohortLayout(r.rows, true)}
      />
      <Controls
        reset={() => {
          setCutoff(2);
          setQuality('known');
        }}
      >
        <Slider label="Observation cutoff, seconds" value={cutoff} onChange={(v) => setCutoff(Math.round(v * 100) / 100)} min={0.4} max={2} step={0.05} />
        <Select
          label="A quality evidence"
          value={quality}
          onChange={setQuality}
          options={[
            ['known', 'Quality passes'],
            ['unknown', 'Quality unavailable'],
          ]}
        />
      </Controls>
      <Readout>
        Arrivals [0, 0.4) s; outcomes through {fmt(cutoff)} s. Offered 4 ={' '}
        {Object.entries(r.outcomes)
          .map(([k, v]) => `${v} ${k}`)
          .join(' + ')}
        . {r.completed} completed; {r.good} good. Offered success {fmt(100 * r.fraction)}%.
      </Readout>
      <p>
        Censoring keeps the request in the denominator. A known future terminal time stays hidden
        until the cutoff reaches it; absent quality is not success. This shortened arrival window is
        separate from the two-second window of the goodput example in section 8.
      </p>
    </Figure>
  );
}

function pairLayout(paired, narrow) {
  const left = narrow ? 20 : 100,
    scale = narrow ? 340 : 600;
  const laneY = (i) => (narrow ? 70 + i * 80 : 75 + i * 95);
  const axisY = laneY(paired.length) - (narrow ? 22 : 40);
  return {
    width: narrow ? 380 : 800,
    height: axisY + (narrow ? 42 : 45),
    children: (
      <>
        {narrow ? (
          <>
            <SmallText x={10} y={18}>Terminal latency in seconds;</SmallText>
            <SmallText x={10} y={38}>circle = left run, square = right run</SmallText>
          </>
        ) : (
          <SmallText x={20} y={24}>
            Terminal latency (seconds); circle = left run, square = right run
          </SmallText>
        )}
        {paired.map((p, i) => {
          const y = laneY(i);
          return (
            <g key={p.request_id}>
              <SmallText x={narrow ? 10 : 20} y={narrow ? y - 14 : y + 5} colour={colours[p.request_id]}>
                {p.request_id}
              </SmallText>
              {p.completed_pair ? (
                <>
                  <line x1={left} x2={left + scale} y1={y} y2={y} stroke="#555" />
                  <line x1={left + p.left.terminal_latency_s * scale} x2={left + p.right.terminal_latency_s * scale} y1={y} y2={y} stroke={colours[p.request_id]} strokeWidth={3} />
                  <circle cx={left + p.left.terminal_latency_s * scale} cy={y} r={7} fill={colours[p.request_id]} />
                  <rect x={left - 7 + p.right.terminal_latency_s * scale} y={y - 7} width={14} height={14} fill={colours[p.request_id]} />
                </>
              ) : (
                <SmallText x={narrow ? 30 : left} y={y + 5}>
                  Rejected in both · no completion pair
                </SmallText>
              )}
            </g>
          );
        })}
        <line x1={left} x2={left + scale} y1={axisY} y2={axisY} stroke="#888" />
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={left + t * scale} x2={left + t * scale} y1={axisY} y2={axisY + 6} stroke="#888" />
            <SmallText x={left + t * scale} y={axisY + 26} anchor={narrow && t === 1 ? 'end' : narrow && t === 0 ? 'start' : 'middle'}>
              {t}
            </SmallText>
          </g>
        ))}
      </>
    ),
  };
}
export function PairedObservations() {
  const [mode, setMode] = useState('matched-pair');
  const controls = (
    <Controls reset={() => setMode('matched-pair')}>
      <Select
        label="Saved finite case"
        value={mode}
        onChange={setMode}
        options={[
          ['matched-pair', 'Matched: one completed pair'],
          ['cache-confound', 'Cache policy differs'],
          ['missing-offered-trace', "Right run lacks B's outcome"],
        ]}
      />
    </Controls>
  );
  return (
    <Figure id="D28" label="Saved matched comparison example, not a native benchmark">
      <Evidence>
        {(data) => {
          const result = data.finite.cases.find((c) => c.name === mode).result;
          if (!result.comparable)
            return (
              <>
                <p>Saved finite-driver example · declared elapsed times · no model or engine benchmark.</p>
                {controls}
                <Readout>
                  Comparison blocked:{' '}
                  {result.audit.held_fields_differ.map((d) => d.replaceAll('_', ' ')).join(', ') ||
                    `the right run has no outcome row for ${result.audit.missing_traces.right.join(', ')}`}
                  .
                </Readout>
                <Table
                  label="Raw outcomes stay visible after a refused comparison"
                  headers={['Side', 'Request', 'Outcome', 'Terminal (s)']}
                  rows={Object.entries(result.raw_traces).flatMap(([side, rows]) =>
                    rows.map((r) => [side, <Identity id={r.request_id} />, r.outcome, fmt(r.terminal)]),
                  )}
                />
              </>
            );
          const paired = result.paired_rows;
          return (
            <>
              <p>Saved finite-driver example · declared elapsed times · no model or engine benchmark.</p>
              <Drawing
                label="Left circles and right squares on one terminal-latency axis"
                {...pairLayout(paired, false)}
                narrow={pairLayout(paired, true)}
              />
              {controls}
              <Readout>
                {result.left_cohort.offered} offers per side; {result.completed_pair_count} completed
                pair. Mean right − left for completed pairs only ={' '}
                {fmt(result.mean_terminal_delta_s_completed_pairs_only)} s. B's rejected outcome
                stays in both offered cohorts.
              </Readout>
              <Table
                label="Paired values from the saved finite run"
                headers={['Request', 'Left terminal latency', 'Right terminal latency', 'Paired difference']}
                rows={paired.map((p) => [
                  <Identity id={p.request_id} />,
                  p.completed_pair ? fmt(p.left.terminal_latency_s) : 'none (rejected)',
                  p.completed_pair ? fmt(p.right.terminal_latency_s) : 'none (rejected)',
                  p.completed_pair ? fmt(p.right_minus_left_terminal_s_completed_pair_only) : 'no pair',
                ])}
              />
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}

function oversizeLayout(demand, pool, narrow) {
  const items = [
    [`A demand ${demand.pages}`, demand.pages, colours.A],
    [`Pool capacity ${pool}`, pool, '#aaa'],
    ['B demand 2', 2, colours.B],
  ];
  return {
    width: narrow ? 380 : 850,
    height: narrow ? 270 : 285,
    children: (
      <>
        <SmallText x={narrow ? 10 : 20} y={22}>
          One outlined square = one logical page
        </SmallText>
        {items.map(([label, n, colour], i) => (
          <g key={label}>
            <SmallText x={narrow ? 10 : 20} y={narrow ? 58 + i * 76 : 85 + i * 80} colour={colour === '#aaa' ? '#ddd' : colour}>
              {label}
            </SmallText>
            {Array.from({ length: n }, (_, p) => (
              <rect
                key={p}
                x={(narrow ? 10 : 205) + p * 42}
                y={narrow ? 68 + i * 76 : 60 + i * 80}
                width={36}
                height={36}
                fill="none"
                stroke={colour}
                strokeWidth={2}
              />
            ))}
          </g>
        ))}
      </>
    ),
  };
}
export function OversizeProgress() {
  const [cap, setCap] = useState(11),
    pool = 6,
    size = 2;
  let demand, run, error;
  try {
    demand = m.reservation(3, cap, size);
    run = runEngine({
      jobs: [
        { id: 'A', prompt: [11, 12, 13], cap, arrival: 0 },
        { id: 'B', prompt: [41, 42, 43], cap: 1, arrival: 0 },
      ],
      poolPages: pool,
      pageSize: size,
      scripts: { A: [21, 22, 0], B: [0] },
    });
  } catch (e) {
    error = e.message;
  }
  const controls = (
    <Controls reset={() => setCap(11)}>
      <Select
        label="A output cap"
        value={cap}
        onChange={(x) => setCap(Number(x))}
        options={[
          [11, '11: seven pages'],
          [9, '9: six pages'],
          [1, '1: two pages'],
          [0, '0: invalid request'],
        ]}
      />
    </Controls>
  );
  return (
    <Figure id="D30" label="Permanently oversized work does not block feasible work forever">
      {error ? (
        <>
          {controls}
          <Readout role="alert">
            Request refused before allocation: {error}. No reservation or progress is invented.
          </Readout>
        </>
      ) : (
        <>
          <Drawing
            label="Demand and physical pool on the same page-count scale"
            {...oversizeLayout(demand, pool, false)}
            narrow={oversizeLayout(demand, pool, true)}
          />
          {controls}
          <Readout>
            A: ⌈(3 + {cap} − 1)/2⌉ = {demand.pages}{' '}
            {demand.pages > pool
              ? '> 6: permanently infeasible, rejected.'
              : '≤ 6: eligible subject to current reservations.'}{' '}
            B needs two pages. Final free pages {run.freePages}/6.
          </Readout>
          <Table
            label="Finite admission and terminal sequence"
            headers={['Tick', 'Request', 'Event', 'Result']}
            rows={run.events
              .filter((e) => ['admit', 'terminal'].includes(e.event))
              .map((e) => [e.time, <Identity id={e.request} />, e.event, e.reason ?? `${e.pages} pages reserved`])}
          />
        </>
      )}
    </Figure>
  );
}

const shortRequirement = {
  'route.windows_cpu_pythia14m_f16_observed': 'Windows CPU route',
  'interface.http_streaming': 'HTTP streaming',
  'interface.offline_python': 'offline Python',
  'backend.tensorrt_available': 'TensorRT backend',
  'model_family.gpt_neox_listed': 'GPTNeoX listed',
  'maintenance.accepts_new_major_features': 'new major features',
};
function candidateReason({ decision, rows }) {
  const names = (result) =>
    rows
      .filter((r) => r.result === result)
      .map((r) => shortRequirement[r.proposition] ?? r.proposition)
      .join(', ');
  if (decision === 'excluded') return `source says no: ${names('conflict')}`;
  if (decision === 'unknown') return `no supporting source: ${names('unknown')}`;
  return rows.length > 1 ? 'every requirement supported' : 'requirement supported';
}

export function EngineRequirements() {
  const initial = ['route.windows_cpu_pythia14m_f16_observed'];
  const [requirements, setRequirements] = useState(initial),
    [layer, setLayer] = useState('observed');
  const rows = requirements.length ? m.selectCandidates(requirements, layer === 'observed') : [];
  return (
    <Figure id="D31" label="Requirements produce eligible, unknown and excluded sets">
      <Controls
        reset={() => {
          setRequirements(initial);
        }}
      >
        <Checks label="Hard requirements (all must hold)" values={requirements} onChange={setRequirements} options={m.requirementOptions} />
      </Controls>
      <div className="engine-metric-candidates" aria-label="Candidate sets for the selected requirements">
        <Readout>
          {requirements.length
            ? `${requirements.length} hard requirement${requirements.length > 1 ? 's' : ''}: ${rows.filter((r) => r.decision === 'eligible').length} eligible, ${rows.filter((r) => r.decision === 'unknown').length} unknown, ${rows.filter((r) => r.decision === 'excluded').length} excluded.`
            : 'Choose at least one hard requirement.'}
        </Readout>
        {['eligible', 'unknown', 'excluded'].map((status) => (
          <section key={status}>
            <strong>{status}</strong>
            {rows
              .filter((r) => r.decision === status)
              .map((r) => (
                <span className={`engine-metric-candidate ${status}`} key={r.engine.id}>
                  {r.engine.name}
                  <small>{candidateReason(r)}</small>
                </span>
              ))}
            {!rows.some((r) => r.decision === status) && <span>∅ empty set</span>}
          </section>
        ))}
      </div>
      <Controls reset={() => setLayer('observed')}>
        <Select label="Evidence available" value={layer} onChange={setLayer} options={layerOptions} />
      </Controls>
      <p>
        Each engine must satisfy every selected requirement; missing evidence stays unknown, and
        eligibility is not a fastest or cheapest ranking. With no eligible engine, change a
        requirement or obtain the missing joint compatibility evidence rather than picking an
        arbitrary winner. The statement and pinned source behind each engine's status for one requirement are in the
        evidence figure in section 10.
      </p>
    </Figure>
  );
}

export const memoryMetricsFigures = {
  D09: ReservationPool,
  D10: DeviceMemoryBudget,
  D15: RequestClocks,
  D16: OfferedGoodput,
  D20: EngineEvidenceMatrix,
  D24: BoundaryDurations,
  D25: EventCounters,
  D26: MatchedManifest,
  D27: CohortCutoff,
  D28: PairedObservations,
  D30: OversizeProgress,
  D31: EngineRequirements,
};
