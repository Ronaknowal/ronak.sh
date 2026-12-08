import { useEffect, useId, useRef, useState } from 'react';
import {
  requestColours,
  requestFixture,
  tokenSchedule,
  defaultTokenRequests,
  routeWork,
  deadlineTrace,
  retryTrace,
  delayedCapacity,
  hysteresisTrace,
  parseAzureCsv,
  traceReplay,
  sloCohort,
  quantile,
  cumulativeBuckets,
  histogramQuantile,
  fcfs,
  pooledQueue,
} from '../../data/llm-serving-queue-models.js';
import {
  Figure,
  Drawing,
  Controls,
  Select,
  Slider,
  Table,
  TimeAxis,
  Lanes,
  number,
  say,
  useFrame,
  clampX,
  wrap,
  textWidth,
  TextLines,
} from './ServingQueueFigures.jsx';

const assetBase = '/learn/examples/llm-serving-queues/';
const requests = new Map();

function loadData(filename, parser) {
  if (!requests.has(filename)) {
    const request = fetch(assetBase + filename)
      .then((response) => {
        if (!response.ok || /text\/html/i.test(response.headers.get('content-type') ?? ''))
          throw new Error('Dataset unavailable');
        return response.text();
      })
      .then(parser)
      .catch((error) => {
        requests.delete(filename);
        throw error;
      });
    requests.set(filename, request);
  }
  return requests.get(filename);
}

export function DataView({ filename, parser = JSON.parse, children, label }) {
  const host = useRef(null);
  const [near, setNear] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px' },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let active = true;
    setError(false);
    loadData(filename, parser)
      .then((value) => {
        if (active) setData(value);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [filename, parser, near, attempt]);
  return (
    <div ref={host} className="sq-data">
      {data !== null ? (
        children(data)
      ) : error ? (
        <p role="alert">
          {label} could not load.{' '}
          <button type="button" onClick={() => setAttempt((value) => value + 1)}>
            Retry
          </button>
        </p>
      ) : (
        <p role="status">
          {near ? `Loading ${label}…` : `${label} loads as this view approaches.`}
        </p>
      )}
    </div>
  );
}

export function MemoryFigure() {
  const frame = useFrame();
  const { W, narrow } = frame;
  const [blocks, setBlocks] = useState(8);
  const [selected, setSelected] = useState(1);
  const model = tokenSchedule({ blocks });
  const last = Math.max(1, model.iterations.length);
  const shownIteration = Math.min(selected, last);
  const iteration = model.iterations[shownIteration - 1];
  const reserved = iteration?.reservedBefore ?? {};
  const committed = iteration?.committedAfter ?? {};
  const owners = Object.entries(reserved).flatMap(([id, count]) =>
    Array.from({ length: count }, (_, block) => ({ id, committed: block < committed[id] })),
  );
  const free = blocks - owners.length;
  const waiting = iteration
    ? model.rows.filter(
        (row) =>
          row.arrival <= iteration.end && row.admitted !== null && row.admitted > iteration.start,
      )
    : [];
  const colourOf = (id) =>
    requestColours[defaultTokenRequests.findIndex((item) => item.id === id)];
  const cols = narrow ? Math.max(2, Math.floor((W - 24) / 111)) : 4;
  const gridX = narrow ? 12 : 190;
  const gridY = narrow ? 66 : 48;
  const gridRows = Math.ceil(blocks / cols);
  const legendY = Math.max(narrow ? 0 : 300, gridY + gridRows * 53 + 22);
  const height = legendY + 21 + 20;
  return (
    <Figure id="D16" frame={frame}>
      <Drawing
        label="CPU waiting IDs outside the reserved and committed KV block grid"
        height={height}
        width={W}
      >
        {narrow ? (
          <text x="12" y="22">
            CPU waiting:{' '}
            {waiting.length
              ? waiting.map((row, index) => (
                  <tspan key={row.id} fill={colourOf(row.id)}>
                    {index ? ', ' : ''}
                    {row.id}
                  </tspan>
                ))
              : 'none'}
          </text>
        ) : (
          <>
            <text x="25" y="28">
              CPU waiting
            </text>
            {waiting.length ? (
              waiting.map((row, index) => (
                <text key={row.id} x="30" y={65 + index * 35} fill={colourOf(row.id)}>
                  {row.id}
                </text>
              ))
            ) : (
              <text x="25" y="65">
                None
              </text>
            )}
            <line x1="155" x2="155" y1="20" y2="280" className="sq-guide" />
          </>
        )}
        <text x={gridX} y={narrow ? 46 : 28}>
          KV: {blocks} blocks × 4 token slots
        </text>
        {Array.from({ length: blocks }, (_, block) => {
          const owner = owners[block];
          const colour = owner ? colourOf(owner.id) : '#777';
          const x = gridX + (block % cols) * 111;
          const y = gridY + Math.floor(block / cols) * 53;
          return (
            <g key={block}>
              <rect
                x={x}
                y={y}
                width="100"
                height="35"
                fill={owner?.committed ? colour : 'none'}
                fillOpacity={owner?.committed ? '.6' : undefined}
                stroke={colour}
                strokeDasharray={owner && !owner.committed ? '4 3' : undefined}
              />
              {[1, 2, 3].map((slot) => (
                <g key={slot}>
                  <line x1={x + slot * 25} x2={x + slot * 25} y1={y} y2={y + 6} stroke="#9a9a9a" />
                  <line
                    x1={x + slot * 25}
                    x2={x + slot * 25}
                    y1={y + 29}
                    y2={y + 35}
                    stroke="#9a9a9a"
                  />
                </g>
              ))}
              <text x={x + 50} y={y + 23} textAnchor="middle">
                {owner ? `${owner.id} ${owner.committed ? 'KV' : 'reserve'}` : 'free'}
              </text>
            </g>
          );
        })}
        <text x={gridX} y={legendY}>
          Solid: committed blocks
        </text>
        <text x={gridX} y={legendY + 21}>
          Dashed: reserved, not committed
        </text>
      </Drawing>
      <Controls
        reset={() => {
          setBlocks(8);
          setSelected(1);
        }}
      >
        <Slider
          label="Available KV blocks"
          value={blocks}
          change={(value) => {
            setBlocks(value);
            setSelected(1);
          }}
          min={2}
          max={16}
          step={2}
        />
        <Slider
          label="Iteration"
          value={shownIteration}
          change={setSelected}
          min={1}
          max={last}
        />
      </Controls>
      <p className="sq-readout" aria-live="polite">
        {iteration
          ? `Iteration ${shownIteration}, after work and before release: reserved ${owners.length}, free ${free}, total ${blocks}. Released at end: ${iteration.released.join(', ') || 'none'}.`
          : 'No admitted operation.'}
      </p>
      <Table
        label="Admission outcomes from the complete toy trace"
        headers={['ID', 'Peak blocks', 'Admission (s)', 'Final status']}
        rows={model.rows.map((row) => [row.id, row.reserved, number(row.admitted), row.status])}
      />
      <figcaption>
        Reservations use known output targets in this toy. Requests rejected for impossible peak
        memory never enter the grid.
      </figcaption>
    </Figure>
  );
}

export function IterationFigure() {
  const frame = useFrame();
  const { W, narrow } = frame;
  const patternId = useId();
  const [budget, setBudget] = useState(4);
  const [policy, setPolicy] = useState('chunked');
  const [targets, setTargets] = useState('default');
  const model = tokenSchedule({
    budget,
    chunked: policy === 'chunked',
    requests:
      targets === 'zero'
        ? defaultTokenRequests.map((row) => ({ ...row, outputTarget: 0 }))
        : defaultTokenRequests,
  });
  const col = narrow ? 70 : 90;
  const box = col - 15;
  const left = 55;
  const perBand = Math.max(1, Math.floor((W - left - 12) / col));
  const bands = Math.max(1, Math.ceil(model.iterations.length / perBand));
  const bandHeight = 232;
  const legend = wrap('P: hatched prompt inputs; D: solid decode input; dot: output emitted', W - 24);
  const height = bands * bandHeight + 10 + legend.length * 21;
  return (
    <Figure id="D17" frame={frame}>
      {model.iterations.length ? (
        <Drawing
          label="Request rows and actual input-token slabs per iteration"
          width={W}
          height={height}
        >
          <defs>
            <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse">
              <path d="M0 7L7 0" stroke="#111" strokeWidth="2" />
            </pattern>
          </defs>
          {model.iterations.map((iteration, index) => {
            const band = Math.floor(index / perBand);
            const column = index % perBand;
            const by = band * bandHeight;
            const x = left + column * col;
            return (
              <g key={index}>
                <text x={x + box / 2} y={by + 30} textAnchor="middle">
                  Iter {index + 1}
                </text>
                {defaultTokenRequests.map((request, row) => {
                  const operation = iteration.operations.find((item) => item.id === request.id);
                  const y = by + 70 + row * 60;
                  return (
                    <g key={request.id}>
                      <rect x={x} y={y} width={box} height="32" fill="none" stroke="#666" />
                      {operation && (
                        <>
                          <rect
                            x={x}
                            y={y}
                            width={(box * operation.inputs) / budget}
                            height="32"
                            fill={requestColours[row]}
                            fillOpacity={operation.phase === 'decode' ? '.85' : '.35'}
                          />
                          {operation.phase === 'prefill' && (
                            <rect
                              x={x}
                              y={y}
                              width={(box * operation.inputs) / budget}
                              height="32"
                              fill={`url(#${patternId})`}
                            />
                          )}
                          <text x={x + box / 2} y={y + 22} textAnchor="middle">
                            {operation.phase === 'decode' ? 'D' : 'P'} {operation.inputs}
                          </text>
                        </>
                      )}
                      {iteration.emitted.includes(request.id) && (
                        <circle cx={x + box + 7} cy={y + 16} r="4" fill={requestColours[row]} />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
          {Array.from({ length: bands }, (_, band) =>
            defaultTokenRequests.map((row, index) => (
              <text
                key={`${band}-${row.id}`}
                x="10"
                y={band * bandHeight + 92 + index * 60}
                fill={requestColours[index]}
              >
                {row.id}
              </text>
            )),
          )}
          <TextLines x={12} y={bands * bandHeight + 10} lines={legend} />
        </Drawing>
      ) : (
        <p>No model inputs are scheduled: all output targets are zero.</p>
      )}
      <Controls
        reset={() => {
          setBudget(4);
          setPolicy('chunked');
          setTargets('default');
        }}
      >
        <Slider
          label="Input-token budget"
          value={budget}
          change={setBudget}
          min={4}
          max={16}
          step={4}
        />
        <Select
          label="Prompt policy"
          value={policy}
          change={setPolicy}
          options={[
            ['chunked', 'Chunked prefill'],
            ['full', 'Full prefill only'],
          ]}
        />
        <Select
          label="Output targets"
          value={targets}
          change={setTargets}
          options={[
            ['default', 'A3, B2, C1'],
            ['zero', 'All zero (canceled before output)'],
          ]}
        />
      </Controls>
      <Table
        label="Processed inputs and emitted outputs"
        headers={['ID', 'Prompt inputs', 'Decode inputs', 'Outputs', 'Status']}
        rows={model.rows.map((row) => [
          row.id,
          row.processedPrompt,
          row.decodeInputs,
          row.generated,
          row.status,
        ])}
      />
      <figcaption>
        Each column's outlined box is the full input-token budget, shared across rows. Rectangle width is input
        count, not elapsed time. Unused space is visible. Outputs are markers, not extra processed
        inputs. A request with one output needs no later decode input, so its count is 0.
      </figcaption>
    </Figure>
  );
}

export function CostClockFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [budget, setBudget] = useState(4);
  const [sequences, setSequences] = useState(3);
  const [blocks, setBlocks] = useState(8);
  const model = tokenSchedule({ budget, sequences, blocks });
  const horizon = Math.max(0.01, ...model.iterations.map((row) => row.end));
  const x = (time) => 60 + (time / horizon) * span;
  return (
    <Figure id="D18" frame={frame}>
      <Drawing
        label="Actual iteration duration split into fictional cost operands"
        height={330}
        width={W}
      >
        {model.iterations.map((row) => {
          const pieces = [0.02, 0.005 * row.prefill, 0.01 * row.decode, 0.0001 * row.context];
          let left = row.start;
          return (
            <g key={row.index}>
              {pieces.map((cost, index) => {
                const start = left;
                left += cost;
                return (
                  <rect
                    key={index}
                    x={x(start)}
                    y="45"
                    width={x(left) - x(start)}
                    height="35"
                    fill={requestColours[index]}
                  />
                );
              })}
              <line x1={x(row.end)} x2={x(row.end)} y1="40" y2="230" className="sq-guide" />
            </g>
          );
        })}
        {model.rows.map((row, index) => (
          <g key={row.id}>
            <text x="14" y={126 + index * 38} fill={requestColours[index]}>
              {row.id}
            </text>
            <line
              x1={x(row.arrival)}
              x2={x(row.finish ?? row.arrival)}
              y1={120 + index * 38}
              y2={120 + index * 38}
              stroke={requestColours[index]}
              strokeDasharray="4 3"
            />
            {row.outputs.map((time, output) => (
              <circle
                key={output}
                cx={x(time)}
                cy={120 + index * 38}
                r="5"
                fill={requestColours[index]}
              />
            ))}
          </g>
        ))}
        <TimeAxis max={horizon} y={260} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setBudget(4);
          setSequences(3);
          setBlocks(8);
        }}
      >
        <Slider
          label="Input-token budget"
          value={budget}
          change={setBudget}
          min={4}
          max={16}
          step={4}
        />
        <Slider
          label="Active-sequence limit"
          value={sequences}
          change={setSequences}
          min={2}
          max={3}
        />
        <Slider label="KV blocks" value={blocks} change={setBlocks} min={4} max={16} step={4} />
      </Controls>
      <Table
        label="Derived request latency (toy seconds)"
        headers={['ID', 'TTFT', 'TPOT', 'E2E']}
        rows={model.rows.map((row) => [
          row.id,
          number(row.ttft, 6),
          number(row.tpot, 6),
          number(row.e2e, 6),
        ])}
      />
      <figcaption>
        The top cost strip uses a local role encoding: blue overhead .02 s, amber .005×prompt
        inputs, violet .01×decode requests, rose .0001×decode-context tokens. Lower lanes keep
        request identity. Coefficients are fictional; markers come from the scheduler's actual
        operands. A request with one output has no TPOT, shown as a dash.
      </figcaption>
    </Figure>
  );
}

export function RoutingFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [policy, setPolicy] = useState('count');
  const [long, setLong] = useState(8);
  const actual = routeWork([long], [1, 1], 2, policy === 'estimated' ? 'work' : policy);
  const selected = policy === 'estimated' ? 0 : actual.selected;
  const horizon = Math.max(10, long + 2);
  const x = (work) => 60 + (work / horizon) * span;
  return (
    <Figure id="D19" frame={frame}>
      <Drawing
        label="Unfinished jobs and the new request's actual chosen service lane"
        height={260}
        width={W}
      >
        {[[long], [1, 1]].map((queue, worker) => {
          let position = 0;
          return (
            <g key={worker}>
              <text x="10" y={68 + worker * 75}>
                W{worker}
              </text>
              {queue.map((work, index) => {
                const start = position;
                position += work;
                const colour = requestColours[worker ? index + 1 : 0];
                return (
                  <g key={index}>
                    <rect
                      x={x(start)}
                      y={45 + worker * 75}
                      width={(work / horizon) * span}
                      height="30"
                      fill={colour}
                    />
                    <text
                      x={x(start + work / 2)}
                      y={(work > 0 ? 66 : 35) + worker * 75}
                      textAnchor="middle"
                      fill={work > 0 ? '#111' : '#ddd'}
                      className={work > 0 ? 'sq-on-fill' : undefined}
                    >
                      {work}
                    </text>
                  </g>
                );
              })}
              {selected === worker && (
                <>
                  <rect
                    x={x(position)}
                    y={45 + worker * 75}
                    width={(2 / horizon) * span}
                    height="30"
                    fill={requestColours[3]}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={clampX(x(position + 1), 'New D', W)}
                    y={100 + worker * 75}
                    textAnchor="middle"
                  >
                    New D
                  </text>
                </>
              )}
            </g>
          );
        })}
        <TimeAxis max={horizon} y={190} right={R} label="Unfinished work (units)" />
      </Drawing>
      <Controls
        reset={() => {
          setPolicy('count');
          setLong(8);
        }}
      >
        <Select
          label="Routing quantity"
          value={policy}
          change={setPolicy}
          options={[
            ['count', 'Shortest queue count'],
            ['work', 'Exact remaining work (oracle)'],
            ['estimated', 'Wrong estimate: W0 = 1'],
          ]}
        />
        <Slider label="Worker 0 unfinished work" value={long} change={setLong} max={12} unit="units" />
      </Controls>
      <figcaption>
        Counts: 1 versus 2. Actual work: {long} versus 2. Selected worker {selected}; new D's actual
        residence at unit rate is {number(actual.work[selected] + 2)} s.{' '}
        {policy === 'estimated'
          ? 'Constructed estimate says worker 0 has only 1 unit left; its predicted 3 seconds disagrees with actual work.'
          : 'Count and work policies use their stated quantities; ties choose worker 0.'}
      </figcaption>
    </Figure>
  );
}

export function DeadlineFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [deadline, setDeadline] = useState(2);
  const [estimate, setEstimate] = useState(2);
  const [policy, setPolicy] = useState('waiting');
  const rows = [
    { id: 'A', arrival: 0, service: 4, deadline: 10 },
    { id: 'B', arrival: 0.5, service: 1, deadline },
    { id: 'C', arrival: 1, service: 2, deadline: 5 },
  ];
  const model = deadlineTrace(rows, policy !== 'ignore', policy === 'running');
  const x = (time) => 60 + (time / 7) * span;
  const parts = [
    { start: 0, length: 1, label: 'Elapsed', colour: requestColours[0] },
    { start: 1, length: estimate, label: 'Estimated wait', colour: requestColours[1] },
    { start: 1 + estimate, length: 2, label: 'Estimated service', colour: requestColours[2] },
  ];
  return (
    <Figure id="D20" frame={frame}>
      <Drawing
        label="Estimated elapsed, queued and service time against a fixed deadline"
        height={300}
        width={W}
      >
        {parts.map((part, index) => (
          <g key={part.label}>
            <line x1="60" x2={R} y1={50 + index * 56} y2={50 + index * 56} className="sq-guide" />
            <rect
              x={x(part.start)}
              y={38 + index * 56}
              width={(part.length / 7) * span}
              height="24"
              fill={part.colour}
            />
            {part.length === 0 && (
              <line
                x1={x(part.start)}
                x2={x(part.start)}
                y1={38 + index * 56}
                y2={62 + index * 56}
                stroke={part.colour}
                strokeWidth="3"
              />
            )}
            <text x="12" y={30 + index * 56}>
              {part.label}: {number(part.length)} s
            </text>
          </g>
        ))}
        {[
          [35, 65],
          [91, 121],
          [147, 186],
        ].map(([from, to]) => (
          <line
            key={from}
            x1={x(5)}
            x2={x(5)}
            y1={from}
            y2={to}
            stroke="white"
            strokeDasharray="4 4"
          />
        ))}
        <text x={clampX(x(5), 'Deadline 5 s', W)} y="206" textAnchor="middle">
          Deadline 5 s
        </text>
        <TimeAxis max={7} y={230} right={R} />
      </Drawing>
      <Controls reset={() => setEstimate(2)}>
        <Slider
          label="Estimated queue delay"
          value={estimate}
          change={setEstimate}
          max={4}
          step={0.5}
          unit="s"
        />
      </Controls>
      <figcaption>
        Separate constructed estimate: elapsed 1 + estimated wait {estimate} + estimated service 2 ={' '}
        {3 + estimate} s; deadline margin {2 - estimate} s. This prediction is distinct from the
        actual cancellation trace below.
      </figcaption>
      <Lanes
        rows={model.rows}
        max={7}
        frame={frame}
        title="Deadline-aware service work, including canceled waiting requests"
      />
      <Controls
        reset={() => {
          setDeadline(2);
          setPolicy('waiting');
        }}
      >
        <Slider
          label="B absolute deadline"
          value={deadline}
          change={setDeadline}
          min={0.5}
          max={6}
          step={0.5}
          unit="s"
        />
        <Select
          label="Cancellation handling"
          value={policy}
          change={setPolicy}
          options={[
            ['waiting', 'Cancel waiting work'],
            ['running', 'Cancel waiting and running work'],
            ['ignore', 'Ignore cancellation'],
          ]}
        />
      </Controls>
      <figcaption>
        B's absolute deadline is {deadline} s. Policy:{' '}
        {policy === 'ignore'
          ? 'cancellation ignored'
          : policy === 'running'
            ? 'waiting and running cancellation honored'
            : 'waiting cancellation honored'}
        . Total actual work spent {model.work} s; canceling queued work leaves no service interval.
      </figcaption>
      <Table
        label="Deadline and worker outcomes"
        headers={['ID', 'Deadline', 'Start', 'Finish', 'Work spent', 'Outcome']}
        rows={model.rows.map((row) => [
          row.id,
          row.deadline,
          row.start === null || row.start === undefined ? 'not started' : number(row.start),
          row.finish === null || row.finish === undefined ? '—' : number(row.finish),
          row.work,
          row.status,
        ])}
      />
    </Figure>
  );
}

function RetryLoaded({ data, frame }) {
  const { W, R, span } = frame;
  const [policy, setPolicy] = useState('jitter');
  const [capacity, setCapacity] = useState(2);
  const [delay, setDelay] = useState(0.4);
  const model = retryTrace(policy, capacity, delay, data.retryUniforms);
  const x = (time) => 60 + (time / 2) * span;
  const lane = (attempt) => model.logical.findIndex((row) => row.id === attempt.logicalId);
  // Attempts closer than a node's width in the same row are lifted above the row, so no
  // node covers another node's number.
  const place = new Map();
  const lastX = new Map();
  for (const attempt of [...model.attempts].sort((p, q) => p.arrival - q.arrival)) {
    const index = lane(attempt);
    const cx = x(attempt.arrival);
    const crowded = lastX.has(index) && cx - lastX.get(index) < 26;
    place.set(attempt.id, { cx, cy: 54 + index * 72 - (crowded ? 28 : 0), lifted: crowded });
    if (!crowded) lastX.set(index, cx);
  }
  return (
    <>
      <Drawing label="Logical request rows, timed attempts and parent links" height={380} width={W}>
        {model.logical.map((row, index) => (
          <text key={row.id} x="12" y={60 + index * 72} fill={requestColours[index]}>
            {row.id}
          </text>
        ))}
        {model.attempts.map((attempt) => {
          const parent = model.attempts.find((item) => item.id === attempt.parent);
          const index = lane(attempt);
          if (!parent) return null;
          const from = place.get(parent.id);
          const to = place.get(attempt.id);
          return (
            <line
              key={`link-${attempt.id}`}
              x1={from.cx + (12 * (to.cx - from.cx)) / (Math.hypot(to.cx - from.cx, to.cy - from.cy) || 1)}
              x2={to.cx - (12 * (to.cx - from.cx)) / (Math.hypot(to.cx - from.cx, to.cy - from.cy) || 1)}
              y1={from.cy + (12 * (to.cy - from.cy)) / (Math.hypot(to.cx - from.cx, to.cy - from.cy) || 1)}
              y2={to.cy - (12 * (to.cy - from.cy)) / (Math.hypot(to.cx - from.cx, to.cy - from.cy) || 1)}
              stroke={requestColours[index]}
              strokeDasharray="4 3"
            />
          );
        })}
        {model.attempts.map((attempt) => {
          const index = lane(attempt);
          const { cx, cy, lifted } = place.get(attempt.id);
          return (
            <g key={attempt.id}>
              <circle
                cx={cx}
                cy={cy}
                r="12"
                fill={attempt.status === 'completed' ? requestColours[index] : '#171717'}
                stroke={requestColours[index]}
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy + 5}
                textAnchor="middle"
                fill={attempt.status === 'completed' ? '#101010' : requestColours[index]}
                className={attempt.status === 'completed' ? 'sq-on-fill' : undefined}
              >
                {attempt.number}
              </text>
              {attempt.status === 'rejected' && (
                <path
                  d={lifted ? `M${cx + 15} ${cy - 4}l8 8m-8 0l8 -8` : `M${cx - 8} ${cy + 18}l16 8m-16 0l16 -8`}
                  stroke={requestColours[index]}
                />
              )}
            </g>
          );
        })}
        <TimeAxis max={2} y={312} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setPolicy('jitter');
          setCapacity(2);
          setDelay(0.4);
        }}
      >
        <Select
          label="Retry policy"
          value={policy}
          change={setPolicy}
          options={[
            ['none', 'No retries'],
            ['synchronized', 'Synchronized, cap 2'],
            ['jitter', 'Jittered, cap 2'],
          ]}
        />
        <Select
          label="Resident capacity"
          value={capacity}
          change={(value) => setCapacity(Number(value))}
          options={[
            [2, 'Two residents'],
            [0, 'Zero: reject all'],
          ]}
        />
        <Slider
          label="Backoff scale"
          value={delay}
          change={setDelay}
          min={0.1}
          max={0.8}
          step={0.1}
          unit="s"
        />
      </Controls>
      <p className="sq-readout" aria-live="polite">
        {model.offered} offered attempts for four logical requests; {model.successes} logical
        successes.
      </p>
      <Table
        label="Attempt ancestry and actual outcomes"
        headers={['Attempt', 'Parent', 'Offer (s)', 'Start (s)', 'Outcome']}
        rows={model.attempts.map((row) => [
          row.id,
          row.parent ?? 'first attempt',
          number(row.arrival, 6),
          row.start === null || row.start === undefined ? 'not started' : number(row.start),
          row.status,
        ])}
      />
      <figcaption>
        Each retry keeps its parent's request hue. A cross beneath a node means rejected; the table
        names every outcome. Jitter uses two saved backoff draws from a generator seeded with 17;
        changing the backoff scale multiplies those same draws.
      </figcaption>
    </>
  );
}

export function RetryFigure() {
  const frame = useFrame();
  return (
    <Figure id="D21" frame={frame}>
      <DataView filename="runtime-library-view.json" label="Saved jitter draws">
        {(data) => <RetryLoaded data={data} frame={frame} />}
      </DataView>
    </Figure>
  );
}

export function CapacityFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [delay, setDelay] = useState(5);
  const model = delayedCapacity(delay);
  const samples = hysteresisTrace(delay);
  const horizon = Math.max(model.ready, model.drain);
  const x = (time) => 60 + (time / horizon) * span;
  const maxQueue = Math.max(1, ...model.history.map((row) => row.waiting));
  const path = model.history
    .map(
      (row, index) =>
        `${index ? 'H' : 'M'}${x(row.time)}${index ? `V${272 - (row.waiting / maxQueue) * 120}` : `,${272 - (row.waiting / maxQueue) * 120}`}`,
    )
    .join(' ');
  const textX = narrow ? 12 : 60;
  return (
    <Figure id="D22" frame={frame}>
      <Drawing
        label="Pending readiness, installed workers and actual queued work"
        height={355}
        width={W}
      >
        <rect
          x={x(10)}
          y="28"
          width={x(model.ready) - x(10)}
          height="22"
          fill="none"
          stroke={requestColours[1]}
          strokeDasharray="5 4"
        />
        <text x={textX} y="20">
          Pending worker: request 10 → ready {number(model.ready)}
        </text>
        <line
          x1="60"
          x2={x(model.ready)}
          y1="85"
          y2="85"
          stroke={requestColours[0]}
          strokeWidth="3"
        />
        <line
          x1={x(model.ready)}
          x2={R}
          y1="65"
          y2="65"
          stroke={requestColours[0]}
          strokeWidth="3"
        />
        <line x1={x(model.ready)} x2={x(model.ready)} y1="85" y2="65" stroke={requestColours[0]} />
        <text x={textX} y="112">
          Installed workers: 2, then 3
        </text>
        <path
          d={`${path}V272H${x(model.history[0].time)}Z`}
          fill={requestColours[2]}
          fillOpacity=".18"
        />
        <path d={path} fill="none" stroke={requestColours[2]} strokeWidth="3" />
        <text x={textX} y="140">
          Waiting population: 0 to {maxQueue}
        </text>
        <TimeAxis max={horizon} y={282} right={R} />
      </Drawing>
      <Controls reset={() => setDelay(5)}>
        <Select
          label="Startup delay"
          value={delay}
          change={(value) => setDelay(Number(value))}
          options={[
            [0, '0 s'],
            [5, '5 s'],
            [30, '30 s'],
          ]}
        />
      </Controls>
      <figcaption>
        Thirty unit-service jobs arrive at 3/s during the burst. Readiness {number(model.ready)} s;
        last completion {number(model.drain)} s; queue area {number(model.area)} request-seconds.
        The third worker gives no service while pending, and readiness does not erase waiting work.
      </figcaption>
      <Table
        label="Separate sampled controller: ten-second low-queue hold"
        headers={[
          'Sample time',
          'Queue',
          'Busy',
          'Installed',
          'Pending ready',
          'Low since',
          'Action',
        ]}
        rows={samples.map((row) => [
          row.time,
          row.queue,
          row.busy,
          row.installed,
          row.pending === null || row.pending === undefined ? 'none' : number(row.pending),
          row.lowSince === null || row.lowSince === undefined ? 'not low' : number(row.lowSince),
          row.actions.join('; ') || 'hold',
        ])}
      />
      <figcaption>
        The sampled controller acts only at its observation times. A low queue must span 10 seconds
        and a server must be idle before scale-in; the warm floor is two. These samples are not the
        burst simulation plotted above.
      </figcaption>
    </Figure>
  );
}

function TraceLoaded({ rows, frame }) {
  const { W, R, span } = frame;
  const [selected, setSelected] = useState(1);
  const row = rows[selected - 1];
  const maxInput = Math.max(...rows.map((item) => item.input));
  const maxOutput = Math.max(...rows.map((item) => item.output));
  const horizon = rows.at(-1).arrival;
  const groupColour = (index) => requestColours[Math.floor(index / 128)];
  return (
    <>
      <Drawing
        label="Observed arrival dots and input/output token scatter with exact source-row selection"
        height={385}
        width={W}
      >
        <text x="12" y="25">
          Arrival clock, first 512 source rows
        </text>
        {rows.map((item, index) => (
          <circle
            key={item.source_row}
            cx={60 + (item.arrival / horizon) * span}
            cy="55"
            r={selected === item.source_row ? 7 : 2.5}
            fill={groupColour(index)}
            stroke={selected === item.source_row ? 'white' : 'none'}
          />
        ))}
        <TimeAxis max={horizon} y={75} right={R} />
        <line x1="60" x2={R} y1="310" y2="310" className="sq-axis" />
        <line x1="60" x2="60" y1="155" y2="310" className="sq-axis" />
        <text x="12" y="150">
          Output tokens: 0 to {maxOutput}
        </text>
        <text x={R} y="350" textAnchor="end">
          Input tokens: 0 to {maxInput}
        </text>
        {rows.map((item, index) => (
          <circle
            key={item.source_row}
            cx={60 + (item.input / maxInput) * span}
            cy={310 - (item.output / maxOutput) * 145}
            r={selected === item.source_row ? 7 : 2.5}
            fill={groupColour(index)}
            stroke={selected === item.source_row ? 'white' : 'none'}
          />
        ))}
      </Drawing>
      <Controls reset={() => setSelected(1)}>
        <Slider label="Source row" value={selected} change={setSelected} min={1} max={512} />
      </Controls>
      <figcaption>
        Colour groups consecutive 128-row cohorts; white outlines the same selected row in both
        drawings. Source row {row.source_row}: raw timestamp <code>{row.TIMESTAMP}</code>, relative
        arrival {number(row.arrival, 6)} s, input {row.input}, output {row.output}. These fields
        contain no observed service duration or GPU latency. Relative time keeps the source
        microseconds.
      </figcaption>
    </>
  );
}

export function TraceFigure() {
  const frame = useFrame();
  return (
    <Figure id="D23" frame={frame}>
      <DataView
        filename="azure-conversation-512.csv"
        parser={parseAzureCsv}
        label="Licensed observed request rows"
      >
        {(rows) => <TraceLoaded rows={rows} frame={frame} />}
      </DataView>
    </Figure>
  );
}

function ReplayLoaded({ rows, frame }) {
  const [stretch, setStretch] = useState(1);
  const [alpha, setAlpha] = useState(0.0002);
  const [beta, setBeta] = useState(0.003);
  const [window, setWindow] = useState('drain');
  const model = traceReplay(rows, stretch, alpha, beta);
  const cutoff = rows.at(-1).arrival * stretch;
  const completed = model.records.filter((row) => window === 'drain' || row.departure <= cutoff);
  const selected = model.records.slice(0, 12);
  const horizon = Math.max(1, ...selected.map((row) => row.departure));
  return (
    <>
      <Lanes
        rows={selected}
        max={horizon}
        frame={frame}
        title="First twelve source requests under the explicitly fictional service proxy"
      />
      <Controls
        reset={() => {
          setStretch(1);
          setAlpha(0.0002);
          setBeta(0.003);
          setWindow('drain');
        }}
      >
        <Select
          label="Arrival stretch"
          value={stretch}
          change={(value) => setStretch(Number(value))}
          options={[
            [0.5, '.5'],
            [1, '1'],
            [2, '2'],
          ]}
        />
        <Slider
          label="α seconds per input token"
          value={alpha}
          change={setAlpha}
          max={0.0004}
          step={0.0001}
        />
        <Slider
          label="β seconds per output token"
          value={beta}
          change={setBeta}
          max={0.006}
          step={0.001}
        />
        <Select
          label="Completion observation window"
          value={window}
          change={setWindow}
          options={[
            ['drain', 'Drain all work'],
            ['arrival', 'Stop at last arrival'],
          ]}
        />
      </Controls>
      <figcaption>
        Visible lanes are source rows 1–12; the summary uses all 512. Proxy service is
        α×input+β×output seconds. Full drained-cohort mean {say(model.meanResponse, 's')}, p99{' '}
        {say(model.p99, 's')}. Selected {window === 'drain' ? 'drained' : 'arrival-window'} view:{' '}
        {completed.length} completed, {512 - completed.length} unfinished by{' '}
        {window === 'drain' ? 'drain' : `${number(cutoff)} s`}; completed-only p99{' '}
        {say(quantile(completed.map((row) => row.response)), 's')}. This is a CPU model, not Azure
        measured latency.
      </figcaption>
    </>
  );
}

export function ReplayFigure() {
  const frame = useFrame();
  return (
    <Figure id="D24" frame={frame}>
      <DataView
        filename="azure-conversation-512.csv"
        parser={parseAzureCsv}
        label="Observed replay inputs"
      >
        {(rows) => <ReplayLoaded rows={rows} frame={frame} />}
      </DataView>
    </Figure>
  );
}

export function SloFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [window, setWindow] = useState(2);
  const [ttft, setTtft] = useState(0.5);
  const [e2e, setE2e] = useState(1);
  const model = sloCohort({ window, ttft, e2e });
  const x = (time) => 60 + (time / 2) * span;
  return (
    <Figure id="D25" frame={frame}>
      <Drawing
        label="All offered IDs, including rejection and cancellation, under latency targets"
        height={345}
        width={W}
      >
        {model.records.map((row, index) => (
          <g key={row.id}>
            <text x="12" y={40 + index * 45} fill={requestColours[index]}>
              {row.id}
            </text>
            <line
              x1={x(row.arrival)}
              x2={x(Math.min(row.finish ?? row.arrival, window))}
              y1={35 + index * 45}
              y2={35 + index * 45}
              stroke={requestColours[index]}
              strokeDasharray={row.completed ? undefined : '4 4'}
            />
            <circle cx={x(row.arrival)} cy={35 + index * 45} r="5" fill={requestColours[index]} />
            {row.clocks.outputs.map((time, output) => (
              <circle
                key={output}
                cx={x(time)}
                cy={35 + index * 45}
                r="4"
                fill={requestColours[index]}
              />
            ))}
            <text x={narrow ? 40 : 80} y={58 + index * 45}>
              {row.finish !== null && row.finish > window ? 'unfinished by window' : row.status};{' '}
              {row.good ? 'meets targets' : 'misses targets'}
            </text>
          </g>
        ))}
        {model.records
          .map((_, index) => [index ? 64 + (index - 1) * 45 : 15, 42 + index * 45])
          .concat([[64 + (model.records.length - 1) * 45, 260]])
          .map(([from, to]) => (
            <line
              key={from}
              x1={x(window)}
              x2={x(window)}
              y1={from}
              y2={to}
              stroke="white"
              strokeDasharray="4 4"
            />
          ))}
        <TimeAxis max={2} y={280} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setWindow(2);
          setTtft(0.5);
          setE2e(1);
        }}
      >
        <Slider label="Window end" value={window} change={setWindow} max={2} step={0.1} unit="s" />
        <Slider label="TTFT target" value={ttft} change={setTtft} max={1.5} step={0.1} unit="s" />
        <Slider label="E2E target" value={e2e} change={setE2e} max={2} step={0.1} unit="s" />
      </Controls>
      <p className="sq-readout" aria-live="polite">
        Offered {model.offered}; admitted {model.admitted}; completed {model.completed}; in-target{' '}
        {model.good}. Goodput {say(model.goodput, '/s')}; in-target/offered{' '}
        {say(model.offeredFraction)}, in-target/admitted {say(model.admittedFraction)}.
      </p>
      <Table
        label="Current observed clocks and target membership"
        headers={['ID', 'TTFT (s)', 'TPOT (s)', 'E2E (s)', 'In target']}
        rows={model.records.map((row) => [
          row.id,
          number(row.clocks.ttft),
          number(row.clocks.tpot),
          number(row.clocks.e2e),
          row.good ? 'yes' : 'no',
        ])}
      />
      <figcaption>
        Gap target .3 s. B has no between-output gap, so its TPOT is not defined. A zero-width
        window has no defined rates. Dashes in the table mark clocks that do not exist.
      </figcaption>
    </Figure>
  );
}

export function HistogramFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [kind, setKind] = useState('default');
  const [probability, setProbability] = useState(0.99);
  const a = [0.2, 0.4, 2];
  const b = [0.3, 0.5, kind === 'overflow' ? 8 : 4];
  const edges = [0.5, 1, 3, 5, Infinity];
  const countsA = cumulativeBuckets(a, edges);
  const edgesB = kind === 'incompatible' ? [0.5, 1, 4, 5, Infinity] : edges;
  const countsB = cumulativeBuckets(b, edgesB);
  const merged = countsA.map((value, index) => value + countsB[index]);
  const bucket = kind === 'incompatible' ? null : histogramQuantile(merged, edges, probability);
  const targetCount = probability * merged.at(-1);
  const targetIndex = merged.findIndex((count) => count >= targetCount);
  const lowerEdge = targetIndex > 0 ? edges[targetIndex - 1] : 0;
  const upperEdge = edges[targetIndex];
  const x = (value) => 60 + (value / 8) * span;
  // Bucket labels and counts: place each pair in the first tier where it clears its neighbour.
  const labels = edges.map((edge, index) => ({
    x: Number.isFinite(edge) ? x(edge) : Math.min(R - 12, x(5) + 70),
    name: Number.isFinite(edge) ? `≤${edge}` : '+Inf',
    count: kind === 'incompatible' ? '—' : String(merged[index]),
  }));
  const tierEnds = [-Infinity, -Infinity];
  for (const label of labels) {
    const half = Math.max(textWidth(label.name), textWidth(label.count)) / 2;
    label.tier = label.x - half > tierEnds[0] + 6 ? 0 : 1;
    tierEnds[label.tier] = label.x + half;
  }
  const extra = labels.some((label) => label.tier === 1) ? 52 : 0;
  const message =
    kind === 'incompatible'
      ? wrap('A has edge 3; B has edge 4: merged counts unavailable', W - 72)
      : wrap(`Quantile target: ${number(targetCount)} of ${merged.at(-1)} samples`, W - 72);
  const lineY = 230 + extra + message.length * 21;
  const axisY = lineY + 35;
  return (
    <Figure id="D26" frame={frame}>
      <Drawing
        label="Raw replica samples, cumulative counts and bucket interpolation"
        height={axisY + 70}
        width={W}
      >
        {[a, b].map((values, lane) => (
          <g key={lane}>
            <text x="15" y={48 + lane * 48} fill={requestColours[lane]}>
              {lane ? 'B' : 'A'}
            </text>
            {values.map((value, index) => (
              <circle key={index} cx={x(value)} cy={42 + lane * 48} r="6" fill={requestColours[lane]} />
            ))}
          </g>
        ))}
        {edges.slice(0, -1).map((edge) => (
          <line
            key={edge}
            x1={x(edge)}
            x2={x(edge)}
            y1="20"
            y2="122"
            className="sq-guide"
          />
        ))}
        {labels.map((label) => (
          <g key={label.name}>
            <text x={label.x} y={148 + label.tier * 52} textAnchor="middle">
              {label.name}
            </text>
            <text x={label.x} y={172 + label.tier * 52} textAnchor="middle">
              {label.count}
            </text>
          </g>
        ))}
        <TextLines x={60} y={216 + extra} lines={message} />
        {bucket !== null && (
          <g>
            <line
              x1={x(lowerEdge)}
              x2={x(upperEdge)}
              y1={lineY}
              y2={lineY}
              stroke="white"
              strokeWidth="3"
            />
            <line
              x1={x(bucket)}
              x2={x(bucket)}
              y1={lineY - 15}
              y2={axisY}
              stroke="white"
              strokeDasharray="4 3"
            />
            <circle cx={x(bucket)} cy={lineY} r="5" fill="white" />
          </g>
        )}
        <TimeAxis max={8} y={axisY} right={R} label="Latency (s)" />
      </Drawing>
      <Controls
        reset={() => {
          setKind('default');
          setProbability(0.99);
        }}
      >
        <Select
          label="Replica case"
          value={kind}
          change={setKind}
          options={[
            ['default', 'Same finite edges'],
            ['overflow', 'B has 8 s: tail in +Inf'],
            ['incompatible', 'Different edges: refuse'],
          ]}
        />
        <Select
          label="Quantile probability"
          value={probability}
          change={(value) => setProbability(Number(value))}
          options={[
            [0.5, '.5'],
            [0.9, '.9'],
            [0.99, '.99'],
          ]}
        />
      </Controls>
      <p className="sq-readout" aria-live="polite">
        {kind === 'incompatible'
          ? "Replica B's edge set differs: refuse the merge; no bucket estimate."
          : bucket === null || !Number.isFinite(bucket)
            ? 'Merged target falls in +Inf: no finite bucket estimate.'
            : `Merged bucket estimate ${number(bucket)} s.`}{' '}
        Raw type-7 quantile {number(quantile([...a, ...b], probability))} s; average of local raw
        quantiles {number((quantile(a, probability) + quantile(b, probability)) / 2)} s.
      </p>
      <Table
        label="Declared bucket edges and cumulative counts"
        headers={['A edge (s)', 'A count', 'B edge (s)', 'B count', 'Merged']}
        rows={edges.map((edge, index) => [
          number(edge),
          countsA[index],
          number(edgesB[index]),
          countsB[index],
          kind === 'incompatible' ? 'not merged' : merged[index],
        ])}
      />
      <figcaption>
        Upper rows of the drawing: bucket edges, then merged cumulative counts. Merge counts before
        estimating; a target inside +Inf has no finite uniform-within-bucket estimate. The white
        interval marks the selected finite bucket, and its dot is the interpolated estimate.
      </figcaption>
    </Figure>
  );
}

function LibraryLoaded({ data, frame }) {
  const [kind, setKind] = useState('saved');
  const rows =
    kind === 'saved'
      ? data.simpy.library.records
      : pooledQueue(
          [
            { id: 'A', arrival: 0, service: 2 },
            { id: 'B', arrival: 1, service: 1 },
            { id: 'C', arrival: 2, service: 1 },
          ],
          2,
        );
  const scratch = kind === 'saved' ? fcfs() : rows;
  return (
    <>
      <Lanes
        rows={rows}
        frame={frame}
        title={
          kind === 'saved'
            ? 'SimPy 4.1.2 request and release clocks from the saved run'
            : 'Two-worker tied-event case reconstructed in the browser'
        }
      />
      <Controls reset={() => setKind('saved')}>
        <Select
          label="Event case"
          value={kind}
          change={setKind}
          options={[
            ['saved', 'Saved one-worker run'],
            ['ties', 'Two-worker ties (browser)'],
          ]}
        />
      </Controls>
      <figcaption>
        {kind === 'saved' ? (
          'Saved SimPy 4.1.2 default trace; it matched the scratch clocks and areas. An ordinary CPU event simulation, not inference.'
        ) : (
          <>
            A browser model of the two-worker tied case; the saved native run matched it, but its
            full trace is not stored. Reproduce it with{' '}
            <code>python simpy_<wbr />reference.py --servers 2 --ties</code>.
          </>
        )}
      </figcaption>
      {kind === 'saved' ? (
        <Table
          label="Library and scratch event correspondence"
          headers={['ID', 'Library start', 'Library release', 'Scratch start', 'Scratch release']}
          rows={rows.map((row, index) => [
            row.id,
            row.start,
            row.departure,
            scratch[index].start,
            scratch[index].departure,
          ])}
        />
      ) : (
        <Table
          label="Browser reconstruction of the two-worker case"
          headers={['ID', 'Worker', 'Start', 'Release']}
          rows={rows.map((row) => [row.id, row.server, row.start, row.departure])}
        />
      )}
    </>
  );
}

export function LibraryFigure() {
  const frame = useFrame();
  return (
    <Figure id="D27" frame={frame}>
      <DataView filename="runtime-library-view.json" label="Saved SimPy output">
        {(data) => <LibraryLoaded data={data} frame={frame} />}
      </DataView>
    </Figure>
  );
}

export function MetricFigure() {
  const frame = useFrame();
  const { W, R, narrow } = frame;
  const [requeue, setRequeue] = useState(0);
  const frontend = 0.1;
  const core = 0.2;
  const first = 3 + requeue;
  const clientFirst = first + 0.1;
  const horizon = 5;
  const left = 110;
  const x = (time) => left + (time / horizon) * (R - left);
  const textX = narrow ? 12 : left;
  const coreLines = wrap('Core queue .2 → scheduled 1; dashed means waiting', W - textX - 10);
  return (
    <Figure id="D28" frame={frame}>
      <Drawing label="Constructed client, frontend and core event rulers" height={360} width={W}>
        {['Client', 'Frontend', 'Core'].map((label, index) => (
          <g key={label}>
            <text x="12" y={58 + index * 85}>
              {label}
            </text>
            <line x1={left} x2={R} y1={52 + index * 85} y2={52 + index * 85} className="sq-axis" />
          </g>
        ))}
        <circle cx={x(0)} cy="52" r="5" fill={requestColours[0]} />
        <circle cx={x(clientFirst)} cy="52" r="5" fill={requestColours[0]} />
        <text x={textX} y="30">
          Send 0 → first client output {number(clientFirst)}
        </text>
        <circle cx={x(frontend)} cy="137" r="5" fill={requestColours[1]} />
        <circle cx={x(first)} cy="137" r="5" fill={requestColours[1]} />
        <text x={textX} y="115">
          Frontend receive .1 → first output {number(first)}
        </text>
        <line
          x1={x(core)}
          x2={x(1)}
          y1="222"
          y2="222"
          stroke={requestColours[2]}
          strokeDasharray="5 4"
          strokeWidth="4"
        />
        {requeue > 0 && (
          <line
            x1={x(1.4)}
            x2={x(1.4 + requeue)}
            y1="222"
            y2="222"
            stroke={requestColours[2]}
            strokeDasharray="5 4"
            strokeWidth="4"
          />
        )}
        <circle cx={x(1)} cy="222" r="5" fill={requestColours[2]} />
        <TextLines x={textX} y={200 - (coreLines.length - 1) * 21} lines={coreLines} />
        <TimeAxis max={5} y={295} left={left} right={R} />
      </Drawing>
      <Controls reset={() => setRequeue(0)}>
        <Slider
          label="Constructed requeue interval"
          value={requeue}
          change={setRequeue}
          max={1}
          step={0.1}
          unit="s"
        />
      </Controls>
      <figcaption>
        Constructed client TTFT {number(clientFirst)} s; frontend TTFT {number(first - frontend)} s;
        core-origin first-output interval {number(first - core)} s. Initial core wait .8 s plus
        requeue wait {number(requeue)} s → accumulated queue time {number(0.8 + requeue)} s. Metric
        names must keep their source-defined clock boundaries; this diagram is not a captured vLLM
        endpoint.
      </figcaption>
    </Figure>
  );
}
