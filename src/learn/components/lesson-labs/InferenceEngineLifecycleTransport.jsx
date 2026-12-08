import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Readout,
  Table,
  Drawing,
  Wire,
  Box,
  Label,
  Code,
  fmt,
  colours,
} from './InferenceEngineElements';
import {
  anchorJobs,
  runEngine,
  packedPrompts,
  decodeSteps,
  commitRecords,
  terminalPhases,
  utf8Wire,
  parseWire,
  sseFixtures,
  sharedOwnership,
} from '../../data/inference-engine-lifecycle-models';
import './inference-engine-lifecycle.css';

const idText = (x) => (x === 0 ? 'EOS(0)' : String(x));
const list = (xs) => `[${xs.map(idText).join(', ')}]`;
const hue = (id) => colours[id] ?? '#bbb';
const text = (x, y, value, colour = '#ddd', anchor = 'start', size = 15) => (
  <Label x={x} y={y} colour={colour} anchor={anchor} size={size}>
    {value}
  </Label>
);
function StepButtons({ index, setIndex, max }) {
  return (
    <div className="engine-life-steps">
      <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
        Previous
      </button>
      <output>
        Step {index + 1} of {max + 1}
      </output>
      <button type="button" disabled={index === max} onClick={() => setIndex(index + 1)}>
        Next
      </button>
    </div>
  );
}

function prefillLayout(result, narrow) {
  const s = narrow ? 14 : 15;
  const cell = narrow ? 34 : 37,
    gridLeft = 60,
    gridTop = narrow ? 60 : 66,
    rowGap = narrow ? 32 : 36;
  const lastRowMid = gridTop + 2 * rowGap + 14;
  const decodeTop = narrow ? 215 : 205,
    decodeGap = narrow ? 84 : 86;
  const decodeCell = narrow ? 44 : 49,
    decodeLeft = narrow ? 10 : 110;
  const height = decodeTop + Math.max(1, result.decodeInputs.length) * decodeGap + 4;
  const body = (
    <>
      {text(10, 22, 'A · prefill: queries ↓, keys →', colours.A, 'start', s)}
      {[11, 12, 13].map((token, c) =>
        text(gridLeft + 16 + c * cell, gridTop - 10, token, colours.A, 'middle', s),
      )}
      {[11, 12, 13].map((token, r) => (
        <g key={token}>
          {text(gridLeft - 10, gridTop + 21 + r * rowGap, token, colours.A, 'end', s)}
          {[11, 12, 13].map((k, c) => (
            <g key={k}>
              <rect
                x={gridLeft + c * cell}
                y={gridTop + r * rowGap}
                width={cell - 5}
                height={rowGap - 6}
                fill={c <= r ? colours.A : '#151515'}
                fillOpacity={c <= r ? 0.3 : 1}
                stroke={c <= r ? colours.A : '#555'}
                strokeDasharray={c > r ? '3 3' : undefined}
              />
              {text(
                gridLeft + (cell - 5) / 2 + c * cell,
                gridTop + 20 + r * rowGap,
                c <= r ? '●' : '×',
                c <= r ? colours.A : '#999',
                'middle',
                s,
              )}
            </g>
          ))}
        </g>
      ))}
      <Wire
        x1={gridLeft + 3 * cell}
        y1={lastRowMid}
        x2={narrow ? 210 : 267}
        y2={lastRowMid}
        colour={colours.A}
      />
      <Box
        x={narrow ? 215 : 275}
        y={lastRowMid - 18}
        w={narrow ? 150 : 124}
        label="output 21"
        colour={colours.A}
        size={s}
      />
      {narrow
        ? text(10, gridTop + 3 * rowGap + 26, 'Last prompt row selects output 1', '#ddd', 'start', s)
        : text(415, lastRowMid + 5, 'Last prompt row selects output 1')}
      {result.decodeInputs.map((token, r) => {
        const y = decodeTop + r * decodeGap;
        const cells = [11, 12, 13, ...result.decodeInputs.slice(0, r + 1)];
        const end = decodeLeft + cells.length * decodeCell;
        return (
          <g key={r}>
            {narrow
              ? text(10, y, `Feed ${token}`, colours.A, 'start', s)
              : text(15, y + 30, `Feed ${token}`, colours.A)}
            {cells.map((k, c) => (
              <g key={c}>
                <rect
                  x={decodeLeft + c * decodeCell}
                  y={narrow ? y + 10 : y + 8}
                  width={decodeCell - 6}
                  height={32}
                  stroke={colours.A}
                  fill={colours.A}
                  fillOpacity=".22"
                />
                {text(
                  decodeLeft + c * decodeCell + (decodeCell - 6) / 2,
                  (narrow ? y + 10 : y + 8) + 21,
                  k,
                  colours.A,
                  'middle',
                  s,
                )}
              </g>
            ))}
            <Wire
              x1={end + 2}
              y1={(narrow ? y + 10 : y + 8) + 16}
              x2={narrow ? 262 : 425}
              y2={(narrow ? y + 10 : y + 8) + 16}
              colour={colours.A}
            />
            <Box
              x={narrow ? 266 : 430}
              y={(narrow ? y + 10 : y + 8) - 2}
              w={narrow ? 114 : 140}
              label={`output ${idText(result.outputs[r + 1])}`}
              colour={colours.A}
              size={s}
            />
          </g>
        );
      })}
      {!result.decodeInputs.length &&
        text(10, decodeTop + 20, 'No decode forward: cap 1 stops after prefill.', '#ddd', 'start', s)}
    </>
  );
  return { width: narrow ? 380 : 700, height, children: body };
}
export function PrefillDecodeFigure() {
  const [cap, setCap] = useState(3),
    result = decodeSteps(cap);
  return (
    <Figure id="D04" label="Consumed inputs and emitted outputs">
      <Drawing
        label="Causal prompt attention and one-row decode attention; all input and output IDs belong to A"
        {...prefillLayout(result, false)}
        narrow={prefillLayout(result, true)}
      />
      <Controls reset={() => setCap(3)}>
        <Slider label="Positive output cap" value={cap} onChange={setCap} min={1} max={4} step={1} />
      </Controls>
      <div className="engine-life-inputs" style={{ '--entity': colours.A }}>
        <strong>Stored K/V input positions</strong>
        <div>
          {result.consumed.map((token, i) => (
            <span key={i}>
              p{i}
              <b>{token}</b>
            </span>
          ))}
        </div>
        <strong>Final output outside K/V</strong>
        <div>
          <span className="engine-life-unfed">
            {idText(result.outputs.at(-1))}
            <small>not fed again</small>
          </span>
        </div>
      </div>
      <Readout>
        Actual: {result.actualRows} cached inputs, {result.outputs.length} outputs,{' '}
        {result.decodeInputs.length} decode forwards. Stop: {result.stop}. Positive-cap bound: 3 +{' '}
        {cap} − 1 = {result.budget.maxRows} rows.
      </Readout>
      <p>
        Filled attention cells are allowed; × blocks future prompt positions. The declared runner
        keeps outputs [21, 22, 0]. Cap 4 reserves a six-row bound, but EOS still stops after five
        actual input rows.
      </p>
    </Figure>
  );
}

function stateTrace(scenario) {
  const options =
    scenario === 'cancel'
      ? { cancelAt: { A: 1 } }
      : scenario === 'error'
        ? { failure: ['A', 1] }
        : scenario === 'late'
          ? { cancelAt: { A: 3 } }
          : {};
  const result = runEngine({ ...options, poolPages: 5 });
  return result.events
    .map((event, i) => ({ event, snapshot: result.snapshots[i] }))
    .filter((x) => x.event.request === 'A');
}
function stateGraph(phase, narrow) {
  if (!narrow) {
    const nodes = [
      ['queued', 15, 60],
      ['prefill', 220, 60],
      ['decode', 425, 60],
      ['finished', 630, 60],
      ['canceled', 15, 280],
      ['error', 323, 280],
      ['deadline', 630, 280],
    ];
    return {
      width: 795,
      height: 430,
      children: (
        <g transform="translate(0 60)">
          <path d="M292 60V-25H702" fill="none" stroke="#bbb" strokeWidth="1.5" />
          <Wire x1={702} y1={-25} x2={702} y2={58} />
          {text(495, -35, 'first output is EOS or reaches cap', '#bbb', 'middle')}
          {[0, 1, 2].map((i) => (
            <Wire key={i} x1={nodes[i][1] + 145} y1={82} x2={nodes[i + 1][1] - 2} y2={82} />
          ))}
          <path d="M470 60 C475 0 550 0 550 60" fill="none" stroke="#bbb" strokeWidth="1.5" />
          {text(515, 4, 'next ID', '#bbb', 'middle')}
          <path
            d="M87 105V200H702V270 M292 105V200 M497 105V200"
            fill="none"
            stroke="#999"
            strokeDasharray="4 4"
          />
          <Wire x1={87} y1={200} x2={87} y2={278} dashed />
          <Wire x1={702} y1={200} x2={702} y2={278} dashed />
          {text(100, 222, 'safe-point cancel', '#bbb')}
          {text(100, 242, 'or expiry', '#bbb')}
          <path d="M310 105V235H400 M520 105V235H400" fill="none" stroke="#aaa" />
          <Wire x1={400} y1={235} x2={400} y2={278} />
          {text(425, 262, 'prefill / decode: runner failure', '#bbb')}
          {nodes.map(([name, x, y]) => (
            <g key={name}>
              <Box
                x={x}
                y={y}
                w={145}
                h={45}
                label={name}
                selected={phase === name}
                colour={phase === name ? colours.A : '#aaa'}
              />
              {phase === name && <circle cx={x + 12} cy={y + 13} r="5" fill={colours.A} />}
            </g>
          ))}
        </g>
      ),
    };
  }
  const chain = [
    ['queued', 40],
    ['prefill', 125],
    ['decode', 210],
    ['finished', 310],
  ];
  const exits = [
    ['canceled', 40],
    ['deadline', 125],
    ['error', 225],
  ];
  const box = (name, x, y, label = name) => (
    <g key={name}>
      <Box
        x={x}
        y={y}
        w={130}
        h={42}
        label={label}
        size={14}
        selected={phase === name}
        colour={phase === name ? colours.A : '#aaa'}
      />
      {phase === name && <circle cx={x + 11} cy={y + 11} r="5" fill={colours.A} />}
    </g>
  );
  return {
    width: 380,
    height: 450,
    children: (
      <>
        {chain.map(([name, y], i) => (
          <g key={name}>
            {box(name, 30, y, name === 'decode' ? ['decode', '↻ next ID'] : name)}
            {i < 3 && <Wire x1={95} y1={y + 42} x2={95} y2={chain[i + 1][1] - 2} />}
          </g>
        ))}
        <path d="M30 146H14V331H22" fill="none" stroke="#bbb" strokeWidth="1.5" />
        <Wire x1={20} y1={331} x2={29} y2={331} />
        {exits.map(([name, y]) => box(name, 240, y))}
        <path
          d="M160 61H192M160 146H192M160 228H192M192 61V146"
          fill="none"
          stroke="#999"
          strokeDasharray="4 4"
        />
        <Wire x1={192} y1={61} x2={239} y2={61} dashed />
        <Wire x1={192} y1={146} x2={239} y2={146} dashed />
        <path d="M192 146V228" fill="none" stroke="#999" strokeDasharray="4 4" />
        <path d="M160 152H208V246M160 240H208" fill="none" stroke="#bbb" />
        <Wire x1={208} y1={246} x2={239} y2={246} />
        {text(10, 385, 'Left path: the first output is EOS or the cap.', '#bbb', 'start', 14)}
        {text(10, 408, 'Dashed: safe-point cancel or expiry.', '#bbb', 'start', 14)}
        {text(10, 431, 'Solid: runner failure in prefill or decode.', '#bbb', 'start', 14)}
      </>
    ),
  };
}
export function LifecycleFigure() {
  const [scenario, setScenario] = useState('eos'),
    [index, setIndex] = useState(5),
    trace = stateTrace(scenario),
    selected = trace[Math.min(index, trace.length - 1)],
    e = selected.event;
  const raw = selected.snapshot.states.A.phase,
    phase = terminalPhases.includes(raw)
      ? raw === 'eos' || raw === 'limit'
        ? 'finished'
        : raw
      : raw === 'future'
        ? 'arriving'
        : raw;
  return (
    <Figure id="D05" label="A request moves through a persistent state machine">
      <Drawing
        label="State graph with fixed legal exits and A's selected event"
        {...stateGraph(phase, false)}
        narrow={stateGraph(phase, true)}
      />
      <Controls
        reset={() => {
          setScenario('eos');
          setIndex(5);
        }}
      >
        <Select
          label="Lifecycle case"
          value={scenario}
          onChange={(v) => {
            setScenario(v);
            setIndex(0);
          }}
          options={[
            ['eos', 'EOS'],
            ['cancel', 'Cancel, tick 1'],
            ['error', 'Runner fails, tick 1'],
            ['late', 'Late cancel'],
          ]}
        />
        <StepButtons
          index={Math.min(index, trace.length - 1)}
          setIndex={setIndex}
          max={trace.length - 1}
        />
      </Controls>
      <Readout>
        Tick {e.time}: {e.event}
        {e.reason ? ` (${e.reason})` : ''}
        {e.token != null ? ` ${idText(e.token)}` : ''}. A keeps its cyan identity; the white
        outline marks the current state.
      </Readout>
      <Table
        label="A's record at the selected event"
        headers={['Outputs', 'Live rows', 'Pages', 'Terminal events']}
        rows={[
          [
            list(selected.snapshot.states.A.outputs),
            selected.snapshot.states.A.cacheRows,
            selected.snapshot.states.A.pages,
            trace.filter((r) => r.event.event === 'terminal').length,
          ],
        ]}
      />
      <p>
        Arrows into cancellation, error or deadline represent exits from unfinished work. The event
        boundary is explicit: an emit record precedes terminal cleanup. A late cancel adds no second
        terminal event.
      </p>
    </Figure>
  );
}

export function CommitFigure() {
  const [index, setIndex] = useState(0),
    row = commitRecords(index);
  return (
    <Figure id="D06" label="Forward consumption differs from output commit">
      <div className="engine-life-commit-flow">
        <span>
          Forward consumes <b>{list(row.input)}</b>
        </span>
        <span aria-hidden="true">→</span>
        <span>
          Cache now has <b>{row.before.cached} input positions</b>
        </span>
        <span aria-hidden="true">→</span>
        <span>
          Commit appends <b>{idText(row.after.outputs.at(-1))}</b>
        </span>
      </div>
      <Controls reset={() => setIndex(0)}>
        <Select
          label="Output commit"
          value={index}
          onChange={(v) => setIndex(Number(v))}
          options={[
            [0, 'First: 21'],
            [1, 'Second: 22'],
            [2, 'Third: EOS'],
          ]}
        />
      </Controls>
      <Readout>
        Appending output {idText(row.after.outputs.at(-1))} changes the output list, not the cached
        input count.
        {row.terminal
          ? ' This is the instant before terminal cleanup; cleanup then returns three pages and clears the live cache counter.'
          : ' The new ID enters K/V only if a later forward consumes it.'}
      </Readout>
      <Table
        label="The record immediately before and after this output commit"
        headers={['Field', 'Before', 'After']}
        rows={[
          ['Prompt cursor', 3, 3],
          ['Fed inputs', row.before.fed, row.after.fed],
          ['Cached rows', row.before.cached, row.after.cached],
          ['Outputs', list(row.before.outputs), list(row.after.outputs)],
          ['Phase', row.before.phase, row.after.phase],
        ]}
      />
    </Figure>
  );
}

function packedLayout(p, narrow) {
  const s = narrow ? 14 : 15;
  const cell = narrow ? 30 : 42,
    left = narrow ? 74 : 125,
    top = narrow ? 56 : 58,
    side = left + 7 * cell;
  const rows = p.rows.map((row, i) => (
    <g key={i}>
      {text(left + i * cell + (cell - 4) / 2, top - 12, `${row.owner}${row.position}`, hue(row.owner), 'middle', s)}
      {text(narrow ? 6 : 18, top + i * cell + cell / 2 + 6, `r${i}: ${row.owner} p${row.position}`, hue(row.owner), 'start', s)}
      {p.rows.map((key, j) => (
        <g key={j}>
          <rect
            x={left + j * cell}
            y={top + i * cell}
            width={cell - 4}
            height={cell - 4}
            fill={p.allowed[i][j] ? hue(row.owner) : '#181818'}
            fillOpacity={p.allowed[i][j] ? 0.25 : 1}
            stroke={row.owner === key.owner ? hue(row.owner) : '#555'}
            strokeDasharray={row.owner !== key.owner ? '3 3' : undefined}
          />
          {text(
            left + j * cell + (cell - 4) / 2,
            top + i * cell + cell / 2 + 5,
            p.allowed[i][j] ? '●' : '×',
            p.allowed[i][j] ? hue(row.owner) : '#999',
            'middle',
            narrow ? 14 : 15,
          )}
        </g>
      ))}
      {p.lastRows[row.owner] === i &&
        (narrow ? (
          <>
            <Wire x1={side} y1={top + i * cell + cell / 2 - 2} x2={side + 22} y2={top + i * cell + cell / 2 - 2} colour={hue(row.owner)} />
            {text(side + 27, top + i * cell + cell / 2 + 3, `row ${i} → ${row.owner}`, hue(row.owner), 'start', s)}
          </>
        ) : (
          <>
            <Wire x1={side + 4} y1={top + i * cell + 19} x2={493} y2={top + i * cell + 19} colour={hue(row.owner)} />
            <Box x={503} y={top + i * cell + 1} w={215} label={`row ${i} → request ${row.owner}`} colour={hue(row.owner)} />
          </>
        ))}
    </g>
  ));
  const legendY = top + 7 * cell + (narrow ? 26 : 34);
  return {
    width: narrow ? 390 : 735,
    height: legendY + (narrow ? 32 : 12),
    children: (
      <>
        {text(narrow ? 6 : 15, 20, 'query rows ↓ / key rows →', '#ddd', 'start', s)}
        {rows}
        {narrow ? (
          <>
            {text(6, legendY, '● allowed · × blocked', '#ddd', 'start', s)}
            {text(6, legendY + 22, 'dashed cells cross a request boundary', '#ddd', 'start', s)}
          </>
        ) : (
          text(15, legendY, '● allowed · × blocked · dashed cells cross a request boundary')
        )}
      </>
    ),
  };
}
export function PackedFigure() {
  const [reverse, setReverse] = useState(false),
    p = packedPrompts(reverse);
  return (
    <Figure id="D07" label="Packed prompts preserve independent causal blocks">
      <Drawing
        label="Seven by seven causal mask with complete prompt rows and scatter destinations"
        {...packedLayout(p, false)}
        narrow={packedLayout(p, true)}
      />
      <Controls reset={() => setReverse(false)}>
        <Select
          label="Packing order"
          value={reverse ? 'BA' : 'AB'}
          onChange={(v) => setReverse(v === 'BA')}
          options={[
            ['AB', 'A then B'],
            ['BA', 'B then A'],
          ]}
        />
      </Controls>
      <Readout>
        Offsets [{p.offsets.join(', ')}]. Last rows:{' '}
        {Object.entries(p.lastRows)
          .map(([id, i]) => `${id} → ${i}`)
          .join(', ')}
        . {p.count} allowed cells; zero cross-request attention cells.
      </Readout>
      <Table
        label="Packed arrays aligned by flat row"
        headers={['Row', 'Req.', 'ID', 'Pos.', 'Last']}
        rows={p.rows.map((r) => [
          r.row,
          r.owner,
          r.token,
          r.position,
          p.lastRows[r.owner] === r.row ? 'yes' : 'no',
        ])}
      />
      <p>
        Each block contains a complete prompt. An incomplete prompt chunk has no prompt-end output
        to scatter yet. Reordering moves the rows, while A and B keep their identities.
      </p>
    </Figure>
  );
}

function laneEvents(result, id) {
  const events = result.events.filter((e) => e.request === id),
    arrival = events.find((e) => e.event === 'arrive'),
    admit = events.find((e) => e.event === 'admit'),
    terminal = events.find((e) => e.event === 'terminal');
  return {
    events,
    arrival,
    terminal,
    waitEnd: admit?.time ?? terminal?.time ?? arrival.time,
  };
}
function iterationLayout(result, ids, deadlines, narrow) {
  const last = Math.max(4, ...result.events.map((e) => e.time), ...Object.values(deadlines));
  if (!narrow) {
    const lane = 175,
      left = 120,
      scale = 94,
      width = left + (last + 1) * scale + 65,
      laneY = (i) => 100 + i * lane;
    const height = laneY(ids.length - 1) + 140;
    return {
      width,
      height,
      children: (
        <>
          {Array.from({ length: last + 1 }, (_, tick) => (
            <g key={tick}>
              {text(left + tick * scale, 20, tick, '#ddd', 'middle')}
              <line x1={left + tick * scale} x2={left + tick * scale} y1={28} y2={38} stroke="#888" />
            </g>
          ))}
          {ids.map((id, i) => {
            const y = laneY(i),
              { events, arrival, terminal, waitEnd } = laneEvents(result, id);
            return (
              <g key={id}>
                {text(12, y + 5, `Request ${id}`, hue(id))}
                {deadlines[id] != null && text(12, y + 27, `deadline ${deadlines[id]}`, '#fff')}
                <line x1={left} x2={width - 20} y1={y + 30} y2={y + 30} stroke="#555" />
                {Array.from({ length: last + 1 }, (_, tick) => (
                  <line key={tick} x1={left + tick * scale} x2={left + tick * scale} y1={y + 26} y2={y + 34} stroke="#666" />
                ))}
                <circle cx={left + arrival.time * scale} cy={y + 30} r="5" fill="#111" stroke={hue(id)} strokeWidth="2" />
                {waitEnd > arrival.time && (
                  <>
                    <rect
                      x={left + arrival.time * scale + 4}
                      y={y - 15}
                      width={(waitEnd - arrival.time) * scale - 8}
                      height="34"
                      fill="none"
                      stroke={hue(id)}
                      strokeDasharray="5 4"
                    />
                    {text(left + arrival.time * scale + 14, y + 8, 'waiting', hue(id))}
                  </>
                )}
                {events
                  .filter((e) => e.event === 'forward')
                  .map((e, j) => (
                    <g key={j}>
                      <rect x={left + e.time * scale + 7} y={y - 14} width="77" height="36" fill={hue(id)} fillOpacity=".23" stroke={hue(id)} />
                      {text(left + e.time * scale + 45, y + 9, e.phase === 'prefill' ? `P${e.input_ids.length}` : `in ${e.input_ids[0]}`, hue(id), 'middle')}
                    </g>
                  ))}
                {events
                  .filter((e) => e.event === 'emit')
                  .map((e, j) => (
                    <g key={j}>
                      <line x1={left + e.time * scale + 45} x2={left + e.time * scale + 45} y1={y + 22} y2={y + 42} stroke={hue(id)} />
                      <circle cx={left + e.time * scale + 45} cy={y + 48} r="5" fill={hue(id)} />
                      {text(left + e.time * scale + 45, y + 74, idText(e.token), hue(id), 'middle')}
                    </g>
                  ))}
                {terminal && (
                  <>
                    {text(left + terminal.time * scale + 8, events.some((e) => e.event === 'emit') ? y + 100 : y + 52, terminal.reason, hue(id))}
                    <line x1={left + terminal.time * scale + 88} x2={left + terminal.time * scale + 88} y1={y - 17} y2={y + 25} stroke={hue(id)} strokeWidth="3" />
                  </>
                )}
                {deadlines[id] != null && (
                  <line x1={left + deadlines[id] * scale} x2={left + deadlines[id] * scale} y1={y - 32} y2={y + 36} stroke="#fff" strokeWidth="2" strokeDasharray="2 3" />
                )}
              </g>
            );
          })}
          {text(12, height - 12, 'Tick →    P = prompt input rows · in = one decode input · ● = emitted ID')}
        </>
      ),
    };
  }
  const width = 400,
    gutter = 34,
    colW = (width - gutter) / ids.length,
    top = Object.keys(deadlines).length ? 56 : 40,
    rowH = 66,
    rowY = (t) => top + t * rowH;
  const height = rowY(last + 1) + 54;
  return {
    width,
    height,
    children: (
      <>
        {Array.from({ length: last + 1 }, (_, tick) => (
          <g key={tick}>
            {text(14, rowY(tick) + 24, tick, '#ddd', 'middle', 14)}
            <line x1={2} x2={26} y1={rowY(tick)} y2={rowY(tick)} stroke="#555" />
          </g>
        ))}
        {ids.map((id, i) => {
          const x = gutter + i * colW,
            { events, arrival, terminal, waitEnd } = laneEvents(result, id);
          return (
            <g key={id}>
              {text(x + 6, 18, `Request ${id}`, hue(id), 'start', 14)}
              {deadlines[id] != null && text(x + 6, 38, `deadline ${deadlines[id]}`, '#fff', 'start', 14)}
              <line x1={x + 2} x2={x + 2} y1={top} y2={rowY(last + 1)} stroke="#444" />
              <circle cx={x + 9} cy={rowY(arrival.time) + 19} r="4" fill="#111" stroke={hue(id)} strokeWidth="2" />
              {waitEnd > arrival.time && (
                <>
                  <rect
                    x={x + 4}
                    y={rowY(arrival.time) + 3}
                    width={colW - 10}
                    height={(waitEnd - arrival.time) * rowH - 6}
                    fill="none"
                    stroke={hue(id)}
                    strokeDasharray="5 4"
                  />
                  {text(x + 18, rowY(arrival.time) + 24, 'waiting', hue(id), 'start', 14)}
                </>
              )}
              {events
                .filter((e) => e.event === 'forward')
                .map((e, j) => (
                  <g key={j}>
                    <rect x={x + 16} y={rowY(e.time) + 6} width="46" height="26" fill={hue(id)} fillOpacity=".23" stroke={hue(id)} />
                    {text(x + 39, rowY(e.time) + 24, e.phase === 'prefill' ? `P${e.input_ids.length}` : `in ${e.input_ids[0]}`, hue(id), 'middle', 14)}
                  </g>
                ))}
              {events
                .filter((e) => e.event === 'emit')
                .map((e, j) => (
                  <g key={j}>
                    <circle cx={x + 70} cy={rowY(e.time) + 19} r="4" fill={hue(id)} />
                    {text(x + 78, rowY(e.time) + 24, e.token === 0 ? 'EOS' : e.token, hue(id), 'start', 14)}
                  </g>
                ))}
              {terminal && (
                <>
                  <line x1={x + 6} x2={x + colW - 10} y1={rowY(terminal.time) + 39} y2={rowY(terminal.time) + 39} stroke={hue(id)} strokeWidth="3" />
                  {text(x + 8, rowY(terminal.time) + 57, terminal.reason, hue(id), 'start', 14)}
                </>
              )}
              {deadlines[id] != null && (
                <line x1={x + 4} x2={x + colW - 6} y1={rowY(deadlines[id])} y2={rowY(deadlines[id])} stroke="#fff" strokeWidth="2" strokeDasharray="2 3" />
              )}
            </g>
          );
        })}
        {text(6, height - 30, 'Tick ↓ · P = prompt rows · in = decode input', '#ddd', 'start', 14)}
        {text(6, height - 8, '● = emitted ID (EOS = 0) · dashed = deadline', '#ddd', 'start', 14)}
      </>
    ),
  };
}
function IterationDrawing({ result, ids = ['A', 'B'], deadlines = {} }) {
  return (
    <Drawing
      label="Logical iteration lanes: filled inputs, separate output circles and terminal marks"
      {...iterationLayout(result, ids, deadlines, false)}
      narrow={iterationLayout(result, ids, deadlines, true)}
    />
  );
}
export function IterationsFigure() {
  const [pages, setPages] = useState(6),
    [arrival, setArrival] = useState(1),
    [cap, setCap] = useState(2);
  const result = runEngine({
    jobs: [anchorJobs[0], { ...anchorJobs[1], arrival, cap }],
    poolPages: pages,
  });
  return (
    <Figure id="D08" label="Requests join and leave between iterations">
      <IterationDrawing result={result} />
      <Controls
        reset={() => {
          setPages(6);
          setArrival(1);
          setCap(2);
        }}
      >
        <Select
          label="Page pool"
          value={pages}
          onChange={(v) => setPages(Number(v))}
          options={[
            [5, 'Five pages'],
            [6, 'Six pages'],
          ]}
        />
        <Slider label="B arrival tick" value={arrival} onChange={setArrival} min={0} max={4} step={1} />
        <Slider label="B output cap" value={cap} onChange={setCap} min={1} max={3} step={1} />
      </Controls>
      <Readout>
        {['A', 'B']
          .map(
            (id) =>
              `${id} emits at ticks ${result.events
                .filter((e) => e.request === id && e.event === 'emit')
                .map((e) => e.time)
                .join(', ')}`,
          )
          .join('; ')}
        . All {pages} reserved pages are free after termination.
      </Readout>
      <p>
        These are logical iterations, not milliseconds. Admission runs before forwards: pages
        released during a tick are available to the next admission scan unless released at the
        earlier safe point. B keeps the declared [31, 0] sequence; cap 3 still ends at its second
        output.
      </p>
    </Figure>
  );
}

const hex = (bytes) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
const visible = (value) => value.replaceAll('\r', '␍').replaceAll('\n', '␊');
function ByteCells({ bytes, offset = 0 }) {
  return (
    <div className="engine-life-bytes">
      {Array.from(bytes, (b, i) => (
        <span key={i} className={b >= 128 ? 'multibyte' : ''} title={`byte ${offset + i}`}>
          <b>{hex([b])}</b>
          <span>
            {b === 10
              ? 'LF'
              : b === 13
                ? 'CR'
                : b >= 32 && b < 127
                  ? String.fromCharCode(b)
                  : b >= 128
                    ? 'UTF-8'
                    : 'byte'}
          </span>
        </span>
      ))}
    </div>
  );
}
export function Utf8Figure() {
  const special = utf8Wire.indexOf(195) + 1,
    [split, setSplit] = useState(special),
    result = parseWire(utf8Wire, 1, split);
  const first = result.reads[0],
    second = result.reads[1],
    pending = split === special;
  return (
    <Figure id="D11" label="UTF-8 character boundaries differ from network reads">
      <p>
        Wire bytes: <Code>{'data: {"content":"é"}␊␊'}</Code>. Byte indices are zero-based; C3 and
        A9 together encode é.
      </p>
      <div className="engine-life-read">
        <strong>
          Read 1 · bytes [0, {split})
        </strong>
        <ByteCells bytes={utf8Wire.slice(0, split)} />
        {split === 0 && <p>Empty first read.</p>}
        <div className="engine-life-decoder">
          <span>Incremental UTF-8 decoder →</span>
          <Code>{first?.text ? visible(first.text) : '(no decoded text)'}</Code>
          <span>{pending ? 'C3 is held: é is incomplete' : 'No incomplete character at this boundary'}</span>
        </div>
      </div>
      <Controls reset={() => setSplit(special)}>
        <Slider
          label="Split after this many bytes"
          value={split}
          onChange={setSplit}
          min={0}
          max={utf8Wire.length}
          step={1}
        />
      </Controls>
      <Readout>
        Dispatched SSE data: {result.events.length ? <Code>{result.events.join(' | ')}</Code> : 'none'}.
        Parsed content: {result.records[0]?.content ?? '—'}.{' '}
        {pending
          ? 'The second read completes the held character.'
          : 'Changing a read boundary keeps the complete event.'}
      </Readout>
      <div className="engine-life-read">
        <strong>
          Read 2 · bytes [{split}, {utf8Wire.length})
        </strong>
        <ByteCells bytes={utf8Wire.slice(split)} offset={split} />
        {split === utf8Wire.length && <p>Empty second read.</p>}
        <div className="engine-life-decoder">
          <span>Incremental UTF-8 decoder →</span>
          <Code>{second?.text ? visible(second.text) : '(no decoded text)'}</Code>
        </div>
      </div>
      <p>
        The accent bytes keep their blue identity across either read. A read boundary is an outline
        between groups, not a character, event or token boundary.
      </p>
    </Figure>
  );
}

const streamOptions = [
  ['lf', 'LF'],
  ['crlf', 'BOM, comment, CRLF'],
  ['cr', 'CR, two data lines'],
  ['partial', 'EOF before blank line'],
  ['invalid', 'Byte FF'],
  ['incomplete', 'EOF inside é'],
  ['done', '[DONE]'],
];
const streamName = (key) => sseFixtures[key].label;
function SseReadFigure() {
  const [fixture, setFixture] = useState('crlf'),
    [chunk, setChunk] = useState(1),
    [readIndex, setReadIndex] = useState(0);
  const result = parseWire(sseFixtures[fixture].bytes, chunk),
    selectedIndex = Math.min(readIndex, Math.max(0, result.reads.length - 1)),
    selected = result.reads[selectedIndex];
  return (
    <Figure id="D12" label="One network read passes through decoding and line framing before JSON">
      <div className="engine-life-pipeline" aria-label="One read through the parser stages">
        <div>
          <strong>1 · Bytes in this read</strong>
          <code>{selected ? hex(selected.bytes) : 'decoder refused the input'}</code>
        </div>
        <b aria-hidden="true">↓</b>
        <div>
          <strong>2 · Decoded characters</strong>
          <Code>{selected ? visible(selected.text) || '(none yet)' : '(no decoded text)'}</Code>
        </div>
        <b aria-hidden="true">↓</b>
        <div>
          <strong>3 · Pending line and data fields</strong>
          <Code>{`line: ${JSON.stringify(selected?.pendingLine ?? '')}`}</Code>
          <Code>{`fields: ${JSON.stringify(selected?.pendingFields ?? [])}`}</Code>
        </div>
        <b aria-hidden="true">↓</b>
        <div>
          <strong>4 · Events dispatched by this read</strong>
          <Code>{JSON.stringify(selected?.events ?? [])}</Code>
        </div>
      </div>
      <Controls
        reset={() => {
          setFixture('crlf');
          setChunk(1);
          setReadIndex(0);
        }}
      >
        <Select
          label="Byte stream"
          value={fixture}
          onChange={(v) => {
            setFixture(v);
            setReadIndex(0);
          }}
          options={streamOptions}
        />
        <Slider
          label="Bytes per read"
          value={chunk}
          onChange={(v) => {
            setChunk(v);
            setReadIndex(0);
          }}
          min={1}
          max={40}
          step={1}
        />
        <Slider
          label="Inspect read number"
          value={selectedIndex + 1}
          onChange={(v) => setReadIndex(v - 1)}
          min={1}
          max={Math.max(1, result.reads.length)}
          step={1}
          disabled={!result.reads.length}
        />
      </Controls>
      <Readout role={result.error ? 'status' : undefined}>
        {streamName(fixture)}. Read {result.reads.length ? selectedIndex + 1 : 0} of{' '}
        {result.reads.length} successful reads.{' '}
        {result.error
          ? `Local refusal: ${result.error}`
          : result.partial
            ? 'EOF discards the unfinished event; it is not promoted to a record.'
            : `${result.events.length} complete data events assembled.`}
      </Readout>
      <p>
        Incomplete bytes wait in the decoder; a blank line dispatches an event; comments are
        ignored; one read may dispatch zero, one or several events.
      </p>
    </Figure>
  );
}
function SseStreamFigure() {
  const [whole, setWhole] = useState('crlf');
  const complete = parseWire(sseFixtures[whole].bytes, 1);
  return (
    <Figure id="D12-stream" label="A whole byte stream: completed lines and native JSON records">
      <p className="engine-panel-title">
        The whole stream at once: every completed line and the native JSON records.
      </p>
      <Table
        label={`Line-parser trace: ${streamName(whole)}`}
        headers={['Completed line', 'Framing action', 'Dispatched data']}
        rows={complete.trace.map((t) => [
          t.line ? <Code>{t.line}</Code> : '(blank)',
          t.action,
          t.event == null ? '—' : <Code>{t.event}</Code>,
        ])}
      />
      <Controls reset={() => setWhole('crlf')}>
        <Select label="Byte stream" value={whole} onChange={setWhole} options={streamOptions} />
      </Controls>
      <div className="engine-life-json">
        <strong>Native JSON adapter, after event framing</strong>
        {complete.records.map((r, i) => (
          <pre key={i}>{JSON.stringify(r).replace(/,"/g, ', "')}</pre>
        ))}
        {!complete.records.length && (
          <p>
            No native record produced.{' '}
            {complete.error
              ? `Local refusal: ${complete.error}`
              : complete.partial
                ? 'EOF discarded the unfinished event.'
                : ''}
          </p>
        )}
      </div>
      <p>
        ␍ means CR and ␊ means LF; the trace omits line delimiters. The native adapter checks stop,
        content and tokens when they are present; an empty JSON object is allowed. [DONE] is refused
        as JSON. This parser uses strict UTF-8, unlike EventSource replacement decoding; it
        implements no reconnection or event-ID behavior.
      </p>
    </Figure>
  );
}
export function SseFigure() {
  return (
    <>
      <SseReadFigure />
      <SseStreamFigure />
    </>
  );
}

function cancelLayout(delay, narrow) {
  const cancel = 0.45,
    safe = cancel + delay;
  const s = narrow ? 14 : 15;
  const left = narrow ? 20 : 130,
    right = narrow ? 370 : 730,
    width = narrow ? 390 : 770;
  const x = (value) => left + (right - left) * value;
  const lanes = narrow ? [60, 140, 220, 300] : [90, 158, 226, 294];
  const axisY = narrow ? 338 : 330;
  const names = ['Client', 'HTTP handler', 'Engine', 'Allocator'];
  const beside = (anchor, y, value, colour, length) => {
    const room = anchor + 12 + length <= width - 6;
    return text(room ? anchor + 12 : anchor - 12, y, value, colour, room ? 'start' : 'end', s);
  };
  const charW = s * 0.56;
  const residual = `${fmt(delay)} s residual`,
    safeLabel = `safe point ${fmt(safe)} s`,
    release = 'release local ownership';
  return {
    width,
    height: narrow ? 400 : 385,
    children: (
      <>
        {names.map((name, i) => (
          <g key={name}>
            {narrow ? text(10, lanes[i] - 10, name, '#ddd', 'start', s) : text(8, lanes[i] + 5, name)}
            <line x1={left} x2={right} y1={lanes[i]} y2={lanes[i]} stroke="#555" />
          </g>
        ))}
        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke="#888" />
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={axisY} y2={axisY + 6} stroke="#888" />
            {text(x(t), axisY + 24, fmt(t), '#ddd', t === 0 ? 'start' : t === 1 ? 'end' : 'middle', s)}
          </g>
        ))}
        <circle cx={x(cancel)} cy={lanes[0]} r="6" fill={colours.A} />
        {narrow
          ? beside(x(cancel), lanes[0] - 10, `cancel ${fmt(cancel)} s`, colours.A, 13 * charW)
          : text(x(cancel), lanes[0] - 26, `cancel ${fmt(cancel)} s`, colours.A, 'middle')}
        <Wire x1={x(cancel)} y1={lanes[0] + 7} x2={x(cancel)} y2={lanes[1] - 4} colour={colours.A} />
        <Wire x1={x(cancel)} y1={lanes[1] + 4} x2={x(cancel)} y2={lanes[2] - 16} colour={colours.A} />
        {delay > 0 && (
          <>
            <rect x={x(cancel)} y={lanes[2] - 14} width={x(safe) - x(cancel)} height="28" fill={colours.A} fillOpacity=".25" stroke={colours.A} />
            {beside(x(safe), narrow ? lanes[2] + 30 : lanes[2] - 22, residual, colours.A, residual.length * charW)}
          </>
        )}
        <circle cx={x(safe)} cy={lanes[2]} r="6" fill="#111" stroke="#fff" strokeWidth="2" />
        <Wire x1={x(safe)} y1={lanes[2] + 16} x2={x(safe)} y2={lanes[3] - 8} colour={colours.A} />
        <circle cx={x(safe)} cy={lanes[3]} r="6" fill={colours.A} />
        {beside(x(safe), narrow ? lanes[2] + 50 : lanes[2] + 36, safeLabel, '#fff', safeLabel.length * charW)}
        {beside(x(safe), lanes[3] + 22, release, colours.A, release.length * charW)}
        {text(narrow ? 10 : 12, narrow ? 392 : 378, narrow ? 'Constructed seconds · one clock' : 'Constructed seconds → · same clock for every subtraction', '#ddd', 'start', s)}
      </>
    ),
  };
}
export function CancellationFigure() {
  const [delay, setDelay] = useState(0.05),
    safe = 0.45 + delay;
  return (
    <Figure id="D13" label="Cancellation is acknowledged at a later safe point">
      <Drawing
        label="Four lanes on one constructed seconds axis: client, HTTP, engine, allocator"
        {...cancelLayout(delay, false)}
        narrow={cancelLayout(delay, true)}
      />
      <Controls reset={() => setDelay(0.05)}>
        <Slider
          label="Safe-point delay (seconds)"
          value={delay}
          onChange={(v) => setDelay(Math.round(v * 100) / 100)}
          min={0}
          max={0.4}
          step={0.01}
        />
      </Controls>
      <Readout>
        {fmt(safe)} − 0.45 = {fmt(delay)} seconds before acknowledgement.
        {delay === 0
          ? ' The residual interval is empty; release follows at the same time coordinate.'
          : ' The shaded interval is work or delay already in progress before the safe point.'}
      </Readout>
      <p>
        A closed connection expresses cancellation; it does not itself prove the engine has released
        its state. These times are constructed, not observed native cancellation latency.
      </p>
    </Figure>
  );
}

function ownershipGraph(s, title) {
  const W = 380;
  const req = [
    ['A', 10, 'X'],
    ['B', 240, 'Y'],
  ];
  return {
    width: W,
    height: 330,
    children: (
      <>
        {text(10, 20, title, '#ddd', 'start', 14)}
        {req.map(([id, x, tail]) => {
          const active = s.active.includes(id);
          const towardP = id === 'A' ? [100, 82, 146, 120] : [280, 82, 234, 120];
          return (
            <g key={id}>
              <Box x={x} y={38} w={130} h={42} label={`${id}: ${active ? 'active' : 'finished'}`} colour={hue(id)} dashed={!active} size={14} />
              {active && (
                <>
                  <Wire x1={towardP[0]} y1={towardP[1]} x2={towardP[2]} y2={towardP[3]} colour={hue(id)} />
                  <Wire x1={x + 30} y1={82} x2={x + 30} y2={226} colour={hue(id)} />
                </>
              )}
              <rect x={x} y={230} width="130" height="48" fill={active ? hue(id) : 'none'} fillOpacity=".2" stroke={hue(id)} strokeDasharray={active ? undefined : '4 4'} />
              {text(x + 65, 259, `tail ${tail}: ${active ? 'live' : 'free'}`, hue(id), 'middle', 14)}
            </g>
          );
        })}
        <rect x="135" y="122" width="110" height="82" fill={s.resident ? '#efb66b' : 'none'} fillOpacity=".2" stroke="#efb66b" strokeDasharray={s.resident ? undefined : '4 4'} />
        {text(190, 145, 'page P', '#efb66b', 'middle', 14)}
        {text(190, 166, `${s.refs} active ${s.refs === 1 ? 'ref' : 'refs'}`, '#efb66b', 'middle', 14)}
        {text(190, 187, s.resident ? 'resident' : 'evicted', '#efb66b', 'middle', 14)}
        {text(10, 302, 'Arrows are active references;', '#ddd', 'start', 14)}
        {text(10, 322, 'dashed outlines are freed or finished.', '#ddd', 'start', 14)}
      </>
    ),
  };
}
export function SharedOwnershipFigure() {
  const [stage, setStage] = useState(1),
    [retain, setRetain] = useState(true),
    state = sharedOwnership(stage, retain);
  const before = sharedOwnership(0, true);
  const currentTitle =
    stage === 0
      ? 'Now: neither request finished'
      : stage === 1
        ? 'Now: A canceled, B continues'
        : 'Now: A and B finished';
  return (
    <Figure id="D14" label="Shared prefix reference count differs from cache residency">
      <div className="engine-pair">
        <Drawing label="Before cancellation: A and B own references" {...ownershipGraph(before, 'Before: A and B own references')} />
        <Drawing label={currentTitle} {...ownershipGraph(state, currentTitle)} />
      </div>
      <Controls
        reset={() => {
          setStage(1);
          setRetain(true);
        }}
      >
        <Select
          label="Request ownership"
          value={stage}
          onChange={(v) => setStage(Number(v))}
          options={[
            [0, 'A and B active'],
            [1, 'Cancel A; keep B'],
            [2, 'Both finished'],
          ]}
        />
        <Select
          label="Page P with no active reference"
          value={retain ? 'retain' : 'evict'}
          onChange={(v) => setRetain(v === 'retain')}
          options={[
            ['retain', 'Keep as reusable prefix'],
            ['evict', 'Evict'],
          ]}
        />
      </Controls>
      <Readout>
        Active references to P: {state.refs}. Private X {state.privateA ? 'live' : 'free'}; private
        Y {state.privateB ? 'live' : 'free'}. P is {state.resident ? 'resident' : 'evicted'}.
        {state.refs === 0 && state.resident
          ? ' The reusable-cache policy keeps P despite zero active references.'
          : ''}
        {state.refs > 0 ? ' The residency policy matters only once no request references P.' : ''}
      </Readout>
      <p>
        P has its own amber page identity; A and B keep cyan and violet references. This
        constructed sharing graph extends ownership. The finite engine itself reserves private
        logical pages and does not implement shared K/V.
      </p>
    </Figure>
  );
}

export function DeadlinesFigure() {
  const [deadline, setDeadline] = useState(2),
    [limit, setLimit] = useState(2);
  const jobs = [
    anchorJobs[0],
    { ...anchorJobs[1], deadline },
    { id: 'C', prompt: [17], cap: 1, arrival: 1 },
  ];
  const result = runEngine({
    jobs,
    poolPages: 3,
    queueLimit: limit,
    scripts: { A: [21, 22, 0], B: [31, 0], C: [41] },
  });
  return (
    <Figure id="D29" label="Deadline and waiting capacity decide whether work is submitted">
      <IterationDrawing result={result} ids={['A', 'B', 'C']} deadlines={{ B: deadline }} />
      <Controls
        reset={() => {
          setDeadline(2);
          setLimit(2);
        }}
      >
        <Slider label="B deadline tick" value={deadline} onChange={setDeadline} min={1} max={6} step={1} />
        <Slider label="Maximum waiting requests" value={limit} onChange={setLimit} min={1} max={3} step={1} />
      </Controls>
      <Readout>
        Deadline {deadline}: B is {result.states.B.phase}. Waiting limit {limit}: C is{' '}
        {result.states.C.phase}.
      </Readout>
      <Table
        label="Terminal reasons and runner submission counts"
        headers={['Request', 'Arrival', 'Deadline', 'Runner forwards', 'Terminal reason']}
        rows={jobs.map((j) => [
          j.id,
          j.arrival,
          j.deadline ?? 'none',
          result.events.filter((e) => e.request === j.id && e.event === 'forward').length,
          result.states[j.id].phase,
        ])}
      />
      <p>
        B expires when its deadline is at or before the current tick. The waiting limit counts queued
        requests before the admission scan. A holds all three pages until tick 2 finishes. The next admission scan is tick 3. The
        deadline check runs before that scan and before the runner; equality therefore prevents
        submission. Arrivals and waiting-limit checks occur first, so rejection and deadline expiry
        remain distinct reasons. There is no automatic retry.
      </p>
    </Figure>
  );
}
export const lifecycleTransportFigures = {
  D04: PrefillDecodeFigure,
  D05: LifecycleFigure,
  D06: CommitFigure,
  D07: PackedFigure,
  D08: IterationsFigure,
  D11: Utf8Figure,
  D12: SseFigure,
  D13: CancellationFigure,
  D14: SharedOwnershipFigure,
  D29: DeadlinesFigure,
};
