import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  requestColours,
  requestFixture,
  tokenClocks,
  fcfs,
  queueAreas,
  arrivalDiagnostics,
  clientArrivals,
  mm1,
  survival,
  pk,
  kingman,
  processorSharing,
  pooledQueue,
  erlangC,
  finiteQueue,
} from '../../data/llm-serving-queue-models.js';
import './serving-queue-figures.css';

/** Rounded number for drawings and tables; a missing quantity prints a dash. */
export function number(value, digits = 4) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return '∞';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : text;
}

/** Number for running text: a missing quantity is named in words. */
export function say(value, unit = '', digits = 4) {
  if (value === null || value === undefined || Number.isNaN(value)) return 'not defined';
  const text = number(value, digits);
  return unit ? (unit.startsWith('/') ? text + unit : `${text} ${unit}`) : text;
}

/* Drawing frame. Drawings are laid out in user units with 16-unit text. When the column is
   too narrow to show that text at 13 CSS px, the drawing uses a narrower coordinate width
   instead of shrinking, so its labels stay legible and nothing scrolls sideways. */
const MIN_SCALE = 13 / 16;
const CHAR = 9.8;

export function useFrame(base = 672) {
  const ref = useRef(null);
  const [available, setAvailable] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => setAvailable(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const W =
    available && available < base * MIN_SCALE ? Math.max(300, Math.floor(available / MIN_SCALE)) : base;
  return { ref, W, R: W - 47, span: W - 107, narrow: W < base };
}

/** Estimated advance of a label at the drawing's 16-unit text size. */
export const textWidth = (text, size = 16) => String(text).length * CHAR * (size / 16);

/** Keep a middle-anchored label of this text inside [0, W]. */
export function clampX(x, text, W, pad = 4) {
  const half = textWidth(text) / 2;
  return Math.min(W - half - pad, Math.max(half + pad, x));
}

/** Split text into lines that fit the given width in user units. */
export function wrap(text, width) {
  const limit = Math.max(4, Math.floor(width / CHAR));
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    if (line && (line + ' ' + word).length > limit) {
      lines.push(line);
      line = word;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Several lines of left-anchored text. */
export function TextLines({ x, y, lines, step = 21, fill }) {
  return (
    <>
      {lines.map((line, index) => (
        <text key={index} x={x} y={y + index * step} fill={fill}>
          {line}
        </text>
      ))}
    </>
  );
}

export function Figure({ id, children, frame }) {
  return (
    <figure ref={frame?.ref} className="sq-figure" data-queue-figure={id}>
      {children}
    </figure>
  );
}

export function Scroller({ label, children, className = '' }) {
  const host = useRef(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = host.current;
    const measure = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    const observeContents = () => {
      for (const child of node.querySelectorAll('svg, table, .katex-display, .katex-html')) {
        observer.observe(child);
      }
      measure();
    };
    observeContents();
    const mutations = new MutationObserver(observeContents);
    mutations.observe(node, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [children]);
  return (
    <div>
      <div
        ref={host}
        className={`sq-scroll ${className}`}
        tabIndex={overflow ? 0 : undefined}
        role="region"
        aria-label={label}
      >
        {children}
      </div>
      {overflow && (
        <p className="sq-scroll-hint">
          Scroll horizontally to inspect the remaining structure. Keyboard: focus this region and
          use the arrow keys.
        </p>
      )}
    </div>
  );
}

/** A drawing scaled to its column: `width` is the coordinate width chosen by useFrame. */
export function Drawing({ label, height = 250, children, width = 672 }) {
  const id = useId();
  return (
    <div className="sq-drawing">
      <svg role="img" aria-labelledby={id} viewBox={`0 0 ${width} ${height}`}>
        <title id={id}>{label}</title>
        {children}
      </svg>
    </div>
  );
}

export function Controls({ children, reset }) {
  return (
    <div className="sq-controls">
      {children}
      {reset && (
        <button type="button" onClick={reset}>
          Reset
        </button>
      )}
    </div>
  );
}

/** A choice among a few named options, as a wrapping radio group (labels never clip). */
export function Select({ label, value, change, options }) {
  const name = useId();
  return (
    <fieldset className="sq-choice">
      <legend>{label}</legend>
      {options.map(([key, text]) => (
        <label key={key}>
          <input
            type="radio"
            name={name}
            value={key}
            checked={String(value) === String(key)}
            onChange={() => change(String(key))}
          />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Slider({
  label,
  value,
  change,
  min = 0,
  max = 10,
  step = 1,
  unit = '',
  disabled = false,
  shown,
}) {
  const id = useId();
  return (
    <div className="sq-slider">
      <label htmlFor={id}>
        <span>{label}:</span>{' '}
        <span>
          {shown ?? number(value)} {unit}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled || min === max}
        onChange={(event) => change(Number(event.target.value))}
      />
    </div>
  );
}

const emptyCell = (cell) => cell === '' || cell === null || cell === undefined;
const cellText = (cell) => (emptyCell(cell) ? '—' : cell);

/** Teaching table: cells wrap first; if the table still does not fit its column, each row
    becomes a labelled card. Nothing scrolls sideways. */
export function Table({ label, headers, rows }) {
  const host = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const key = rows.map((row) => row.map((cell) => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
  useLayoutEffect(() => {
    const node = host.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setMode('table');
  }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !host.current) return;
    const table = host.current.querySelector('table');
    if (table && table.scrollWidth > host.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return (
    <div ref={host} className="sq-table">
      {mode === 'table' ? (
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) =>
                  column === 0 ? (
                    <th scope="row" key={column}>
                      {cellText(cell)}
                    </th>
                  ) : (
                    <td key={column}>{cellText(cell)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="sq-cards">
          <p className="sq-cards-caption">{label}</p>
          <ul>
            {rows.map((row, index) => (
              <li key={index}>
                <dl>
                  {row.map((cell, column) => (
                    <div key={column}>
                      <dt>{headers[column]}</dt>
                      <dd>{cellText(cell)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function TimeAxis({ max, y = 210, left = 60, right = 625, ticks, label = 'Time (s)' }) {
  const count = ticks ?? (right - left < 400 ? 4 : 5);
  return (
    <g className="sq-axis">
      <line x1={left} x2={right} y1={y} y2={y} />
      {Array.from({ length: count + 1 }, (_, index) => {
        const x = left + ((right - left) * index) / count;
        return (
          <g key={index}>
            <line x1={x} x2={x} y1={y} y2={y + 6} />
            <text x={x} y={y + 25} textAnchor="middle">
              {number((max * index) / count, 2)}
            </text>
          </g>
        );
      })}
      <text x={right} y={y + 48} textAnchor="end">
        {label}
      </text>
    </g>
  );
}

export function Lanes({ rows, max, title, frame, height }) {
  const { W, R, span } = frame;
  const horizon =
    max ?? Math.max(1, ...rows.map((row) => row.departure ?? row.finish ?? row.arrival));
  const x = (time) => 60 + (time / horizon) * span;
  const total = height ?? 32 + rows.length * 42 + 90;
  return (
    <Drawing label={title} height={total} width={W}>
      {rows.map((row, index) => {
        const y = 32 + index * 42;
        const colour =
          requestColours[requestFixture.findIndex((item) => item.id === row.id)] ??
          requestColours[index % requestColours.length];
        const end = row.departure ?? row.finish;
        return (
          <g key={row.id}>
            <text x="12" y={y + 6} fill={colour}>
              {row.id}
            </text>
            <line x1="60" x2={R} y1={y + 14} y2={y + 14} className="sq-guide" />
            <circle cx={x(row.arrival)} cy={y} r="5" fill={colour} />
            {row.start !== null && row.start !== undefined && (
              <>
                <line
                  x1={x(row.arrival)}
                  x2={x(row.start)}
                  y1={y}
                  y2={y}
                  stroke={colour}
                  strokeDasharray="5 4"
                  strokeWidth="4"
                />
                <rect
                  x={x(row.start)}
                  y={y - 9}
                  width={Math.max(0, x(end) - x(row.start))}
                  height="18"
                  fill={colour}
                  fillOpacity=".8"
                />
                <circle cx={x(end)} cy={y} r="4" fill={colour} />
              </>
            )}
          </g>
        );
      })}
      <TimeAxis max={horizon} y={total - 60} right={R} />
    </Drawing>
  );
}

export function ClockFigure() {
  const frame = useFrame();
  const { W, R, narrow } = frame;
  const [mode, setMode] = useState('many');
  const [text, setText] = useState('3, 3.4, 4');
  const id = useId();
  const outputs =
    mode === 'zero'
      ? []
      : text.split(',').map((value) => (value.trim() === '' ? NaN : Number(value)));
  let model;
  try {
    if (
      outputs.length !== (mode === 'many' ? 3 : mode === 'two' ? 2 : mode === 'one' ? 1 : 0) ||
      outputs.some((value) => !Number.isFinite(value) || value > 30)
    )
      throw new Error('Enter the selected number of finite timestamps, no later than 30 s.');
    model = tokenClocks(0, 1, outputs);
  } catch (error) {
    model = { error: error.message };
  }
  const horizon = model.error ? 5 : Math.max(5, ...outputs);
  const left = narrow ? 112 : 185;
  const x = (time) => left + (time / horizon) * (R - left);
  const events = [
    { label: 'Arrival', time: 0 },
    { label: 'Scheduled', time: 1 },
    ...outputs.map((time, index) => ({ label: `Output ${index + 1}`, time })),
  ];
  const centred = (from, to, label, y) => (
    <text x={clampX((x(from) + x(to)) / 2, label, W)} y={y} textAnchor="middle">
      {label}
    </text>
  );
  return (
    <Figure id="D01" frame={frame}>
      {model.error ? (
        <p role="alert">
          Invalid clock sequence: {model.error} Clocks are not computed until the sequence is valid.
        </p>
      ) : (
        <Drawing
          label="Arrival, scheduling, output gaps and complete response clocks"
          height={511}
          width={W}
        >
          {events.map((event, index) => (
            <g key={event.label} data-clock-event={event.label}>
              <text x="10" y={44 + index * 36}>
                {event.label}
              </text>
              <line
                x1={left}
                x2={R}
                y1={40 + index * 36}
                y2={40 + index * 36}
                className="sq-guide"
              />
              <circle cx={x(event.time)} cy={40 + index * 36} r="6" fill={requestColours[0]} />
              <text
                x={clampX(x(event.time), `${number(event.time)} s`, W)}
                y={24 + index * 36}
                textAnchor="middle"
              >
                {number(event.time)} s
              </text>
            </g>
          ))}
          <line x1={x(0)} x2={x(1)} y1="213" y2="213" stroke={requestColours[0]} />
          {centred(0, 1, 'Wait 1 s', 236)}
          {outputs.length > 0 && (
            <>
              <line x1={x(0)} x2={x(outputs[0])} y1="261" y2="261" stroke={requestColours[0]} />
              {centred(0, outputs[0], `TTFT ${number(model.ttft)} s`, 284)}
            </>
          )}
          {model.gaps.map((gap, index) => (
            <g key={index}>
              <line
                x1={x(outputs[index])}
                x2={x(outputs[index + 1])}
                y1={308 + index * 43}
                y2={308 + index * 43}
                stroke={requestColours[0]}
              />
              {centred(outputs[index], outputs[index + 1], `Gap ${index + 1}: ${number(gap)} s`, 331 + index * 43)}
            </g>
          ))}
          {outputs.length > 0 && (
            <>
              <line
                x1={x(0)}
                x2={x(outputs.at(-1))}
                y1="401"
                y2="401"
                stroke={requestColours[0]}
              />
              {centred(0, outputs.at(-1), `Complete response ${number(model.e2e)} s`, 424)}
            </>
          )}
          <TimeAxis max={horizon} y={456} left={left} right={R} />
        </Drawing>
      )}
      <Controls
        reset={() => {
          setMode('many');
          setText('3, 3.4, 4');
        }}
      >
        <Select
          label="Output count"
          value={mode}
          change={(value) => {
            setMode(value);
            setText(
              value === 'many'
                ? '3, 3.4, 4'
                : value === 'two'
                  ? '3, 3.4'
                  : value === 'one'
                    ? '3'
                    : '',
            );
          }}
          options={[
            ['many', 'Three outputs'],
            ['two', 'Two outputs'],
            ['one', 'One output'],
            ['zero', 'No output (canceled)'],
          ]}
        />
        <label htmlFor={id} className="sq-field">
          Output timestamps (seconds, comma separated)
          <textarea
            id={id}
            rows={2}
            value={text}
            disabled={mode === 'zero'}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
      </Controls>
      {!model.error && (
        <figcaption>
          Wait {say(model.wait, 's')}; TTFT {say(model.ttft)}; output gaps{' '}
          {model.gaps.length ? model.gaps.map((gap) => number(gap)).join(', ') : 'none'}; TPOT{' '}
          {say(model.tpot)}; E2E {say(model.e2e)}. With no output, TTFT and E2E are not defined;
          with one output, there is no gap and TPOT is not defined.
        </figcaption>
      )}
    </Figure>
  );
}

export function WaitingFigure() {
  const frame = useFrame();
  const [first, setFirst] = useState(3);
  const [lastArrival, setLastArrival] = useState(6);
  const rows = fcfs(
    requestFixture.map((row, index) =>
      index === 0
        ? { ...row, service: first }
        : index === 3
          ? { ...row, arrival: lastArrival }
          : row,
    ),
  );
  return (
    <Figure id="D02" frame={frame}>
      <Lanes
        rows={rows}
        frame={frame}
        title="FCFS arrivals, dashed waits and solid service intervals"
      />
      <Controls
        reset={() => {
          setFirst(3);
          setLastArrival(6);
        }}
      >
        <Slider
          label="A service"
          value={first}
          change={setFirst}
          min={1}
          max={5}
          step={0.5}
          unit="s"
        />
        <Slider
          label="D arrival"
          value={lastArrival}
          change={setLastArrival}
          min={6}
          max={10}
          step={0.5}
          unit="s"
        />
      </Controls>
      <figcaption>
        Dot: arrival. Dashed line: waiting. Solid interval: service. A's service changes all
        following starts through the carried departure clock.
      </figcaption>
      <Table
        label="FCFS recurrence (seconds)"
        headers={['ID', 'Arrival', 'Service', 'Start', 'Departure', 'Wait']}
        rows={rows.map((row) => [
          row.id,
          row.arrival,
          row.service,
          row.start,
          row.departure,
          row.wait,
        ])}
      />
    </Figure>
  );
}

export function AreaFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(7);
  const [kind, setKind] = useState('system');
  const [selected, setSelected] = useState('A');
  const rows = fcfs();
  const model = queueAreas(rows, Math.min(left, right), Math.max(left, right))[kind];
  const x = (time) => 60 + (time / 7) * span;
  const baseline = 345;
  const note = wrap('Population at the same clock: one vertical unit per resident', W - 72);
  const path = model.segments
    .map(
      (segment, index) =>
        `${index ? 'H' : 'M'}${x(segment.start)}${index ? `V${baseline - segment.count * 28}` : `,${baseline - segment.count * 28}`}H${x(segment.end)}`,
    )
    .join(' ');
  return (
    <Figure id="D03" frame={frame}>
      <Drawing
        label="Clipped request intervals and their exact population step area"
        height={420}
        width={W}
      >
        {model.contributions.map((row, index) => (
          <g key={row.id}>
            <text x="12" y={49 + index * 35} fill={requestColours[index]}>
              {row.id}
            </text>
            <rect
              x={x(row.start)}
              y={30 + index * 35}
              width={x(row.end) - x(row.start)}
              height="26"
              fill={requestColours[index]}
              fillOpacity=".7"
              stroke={row.id === selected ? 'white' : 'none'}
              strokeWidth="2"
            />
          </g>
        ))}
        <rect
          x={x(model.left)}
          y="20"
          width={x(model.right) - x(model.left)}
          height="150"
          fill="none"
          stroke="white"
          strokeDasharray="4 4"
        />
        <TextLines x={60} y={note.length > 1 ? 198 : 205} lines={note} />
        {[0, 1, 2, 3].map((count) => (
          <g key={count}>
            <text x="40" y={baseline - count * 28 + 5} textAnchor="end">
              {count}
            </text>
            <line
              x1="60"
              x2={R}
              y1={baseline - count * 28}
              y2={baseline - count * 28}
              className="sq-guide"
            />
          </g>
        ))}
        {path && (
          <>
            <path
              d={`${path}V${baseline}H${x(model.left)}Z`}
              fill={requestColours[0]}
              fillOpacity=".18"
            />
            <path d={path} fill="none" stroke={requestColours[0]} strokeWidth="3" />
          </>
        )}
        <TimeAxis max={7} y={baseline} right={R} />
        <text x="12" y="412">
          Both areas = {number(model.area)} request-seconds
        </text>
      </Drawing>
      <Controls
        reset={() => {
          setLeft(0);
          setRight(7);
          setKind('system');
          setSelected('A');
        }}
      >
        <Select
          label="Outlined request"
          value={selected}
          change={setSelected}
          options={requestFixture.map((row) => [row.id, row.id])}
        />
        <Select
          label="Population"
          value={kind}
          change={setKind}
          options={[
            ['system', 'N: all residents'],
            ['queue', 'Q: waiting only'],
          ]}
        />
        <Slider label="Boundary one" value={left} change={setLeft} max={7} step={0.5} unit="s" />
        <Slider label="Boundary two" value={right} change={setRight} max={7} step={0.5} unit="s" />
      </Controls>
      <p className="sq-readout" aria-live="polite">
        {kind === 'system' ? 'N, all residents' : 'Q, waiting only'}: sweep area {number(model.area)}; interval sum {number(model.intervalArea)}; average
        population {say(model.average)}. Request {selected}:{' '}
        {number(model.contributions.find((row) => row.id === selected).area)} request-seconds.
      </p>
      <Table
        label="Occupancy sweep"
        headers={['Interval (s)', 'Population', 'Area (request·s)']}
        rows={model.segments.map((row) => [
          `${number(row.start)}–${number(row.end)}`,
          row.count,
          number(row.area),
        ])}
      />
      <figcaption>
        N counts residents from arrival to departure; Q counts waiting requests from arrival to
        start. The sweep area and the separately summed intervals agree. The outlined request keeps its
        hue. Equal boundaries leave a zero-width window, so the average is not defined.
      </figcaption>
    </Figure>
  );
}

export function ArrivalFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [kind, setKind] = useState('regular');
  const [width, setWidth] = useState(2);
  const [edited, setEdited] = useState(null);
  const fieldId = useId();
  const fixtures = {
    regular: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    bunched: [0, 0.1, 0.2, 0.3, 4, 5, 8.7, 8.8, 8.9, 9],
    singleton: [4],
  };
  const text = edited ?? fixtures[kind].join(', ');
  let model;
  try {
    const times = text.split(',').map((value) => (value.trim() ? Number(value) : NaN));
    if (times.some((time) => !Number.isFinite(time) || time >= 10))
      throw new Error('Use finite offered times in [0, 10), preserving their order.');
    model = arrivalDiagnostics(times, width, 10);
  } catch (error) {
    model = { error: error.message };
  }
  const highestCount = model.error ? 1 : Math.max(1, ...model.bins.map((bin) => bin.count));
  const multiplicities = new Map();
  if (!model.error) {
    for (const time of model.times) multiplicities.set(time, (multiplicities.get(time) ?? 0) + 1);
  }
  const highestMultiplicity = Math.max(1, ...multiplicities.values());
  const dotStep = Math.min(12, 72 / Math.max(1, highestMultiplicity - 1));
  const seenTimes = new Map();
  const note = wrap('Each dot is an offered request; identical times stack', W - 72);
  const base = 300 + (note.length - 1) * 21;
  const t = (time) => 60 + (time / 10) * span;
  return (
    <Figure id="D04" frame={frame}>
      {model.error ? (
        <p role="alert">Invalid arrival timestamps: {model.error}</p>
      ) : (
        <Drawing label="Actual arrival dots and count bins" height={380 + base - 300} width={W}>
          {model.times.map((time, index) => {
            const duplicateIndex = seenTimes.get(time) ?? 0;
            seenTimes.set(time, duplicateIndex + 1);
            return (
              <circle
                key={index}
                cx={t(time)}
                cy={32 + duplicateIndex * dotStep}
                r="4"
                fill={requestColours[index % 5]}
              />
            );
          })}
          {[...multiplicities]
            .filter(([, count]) => count > 1)
            .map(([time, count]) => (
              <text key={time} x={clampX(t(time), `×${count}`, W)} y="130" textAnchor="middle">
                ×{count}
              </text>
            ))}
          <TextLines x={60} y={154} lines={note} />
          <text
            x="22"
            y={base - 50}
            textAnchor="middle"
            transform={`rotate(-90 22 ${base - 50})`}
          >
            Requests/bin
          </text>
          {[...new Set([0, Math.ceil(highestCount / 2), highestCount])].map((count) => (
            <g key={count}>
              <line
                x1="54"
                x2={R}
                y1={base - (count / highestCount) * 100}
                y2={base - (count / highestCount) * 100}
                className="sq-guide"
              />
              <text x="48" y={base + 5 - (count / highestCount) * 100} textAnchor="end">
                {count}
              </text>
            </g>
          ))}
          {model.bins.map((bin, index) => (
            <g key={index}>
              <rect
                x={t(bin.left)}
                y={base - (bin.count / highestCount) * 100}
                width={((bin.right - bin.left) / 10) * span - 3}
                height={(bin.count / highestCount) * 100}
                fill={requestColours[0]}
                fillOpacity=".6"
              />
              <text
                x={t((bin.left + bin.right) / 2)}
                y={base - 10 - (bin.count / highestCount) * 100}
                textAnchor="middle"
              >
                {bin.count}
              </text>
            </g>
          ))}
          <TimeAxis max={10} y={base} right={R} />
        </Drawing>
      )}
      <Controls
        reset={() => {
          setKind('regular');
          setWidth(2);
          setEdited(null);
        }}
      >
        <Select
          label="Offered timestamps"
          value={kind}
          change={(value) => {
            setKind(value);
            setEdited(null);
          }}
          options={[
            ['regular', 'Regular gaps'],
            ['bunched', 'Bunched: same count, first and last'],
            ['singleton', 'Single request'],
          ]}
        />
        <label htmlFor={fieldId} className="sq-field">
          Editable offered times (seconds)
          <textarea
            id={fieldId}
            rows={3}
            value={text}
            onChange={(event) => setEdited(event.target.value)}
          />
        </label>
        <Slider label="Bin width" value={width} change={setWidth} min={1} max={5} unit="s" />
      </Controls>
      {!model.error && (
        <figcaption>
          Gap mean {say(model.meanGap, 's')}; gap squared CV {say(model.caSquared)}. Bin width {width}{' '}
          s; the last bin's actual exposure is shown by its boundaries. A single request has no
          arrival gap, so neither gap statistic is defined.
        </figcaption>
      )}
    </Figure>
  );
}

export function ClientFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [service, setService] = useState(1);
  const model = clientArrivals(service);
  const max = Math.max(4, model.closed.at(-1).arrival);
  return (
    <Figure id="D05" frame={frame}>
      <Drawing
        label="Fixed open arrivals compared with completion-paced closed arrivals"
        height={240}
        width={W}
      >
        {[model.open, model.closed].map((rows, lane) => (
          <g key={lane}>
            <text x={narrow ? 12 : 60} y={30 + lane * 75}>
              {lane ? 'Closed: completions pace the next' : 'Open: timestamp plan stays fixed'}
            </text>
            <line x1="60" x2={R} y1={55 + lane * 75} y2={55 + lane * 75} className="sq-axis" />
            {rows.map((row, index) => (
              <circle
                key={row.id}
                cx={60 + (row.arrival / max) * span}
                cy={55 + lane * 75 + (lane ? (row.client ? 7 : -7) : 0)}
                r="5"
                fill={requestColours[index % 5]}
              />
            ))}
          </g>
        ))}
        <TimeAxis max={max} y={170} right={R} />
      </Drawing>
      <Controls reset={() => setService(1)}>
        <Slider
          label="Service per request"
          value={service}
          change={setService}
          min={0.5}
          max={3}
          step={0.5}
          unit="s"
        />
      </Controls>
      <figcaption>
        Eight planned requests in each case. By observation time 4 s: open offered{' '}
        {model.open.filter((row) => row.arrival <= 4).length}, unfinished{' '}
        {model.open.filter((row) => row.arrival <= 4 && row.arrival + service > 4).length}; closed
        offered {model.closed.filter((row) => row.arrival <= 4).length}, unfinished{' '}
        {model.closed.filter((row) => row.arrival <= 4 && row.arrival + service > 4).length}. Closed
        last offer {number(model.closed.at(-1).arrival)} s; open last offer{' '}
        {number(model.open.at(-1).arrival)} s. Closed clients share no single-worker bottleneck
        here; each represents its own completion-paced service slot.
      </figcaption>
    </Figure>
  );
}

function StateChain({ probabilities, lambda, mu, servers = 1, finite = false, frame }) {
  const count = probabilities.length;
  const { narrow } = frame;
  const fits = Math.floor((frame.W - 80) / 72);
  const perRow = narrow && count > fits ? Math.ceil(count / 2) : count;
  const rows = Math.ceil(count / perRow);
  const step = narrow ? Math.min(82, (frame.W - 80) / perRow) : 82;
  const width = narrow ? frame.W : Math.max(672, count * 82 + 70);
  const radius = Math.min(24, step * 0.3);
  const barHalf = Math.min(24, step * 0.32);
  const rowHeight = 235;
  const top = finite ? 18 : 0;
  const cx = (n) => (narrow ? 40 + step / 2 : 55) + (n % perRow) * step;
  const oy = (n) => top + Math.floor(n / perRow) * rowHeight;
  const lambdaText = `λ ${number(lambda)}`;
  const arrow = (x1, x2, y, key) => {
    const dir = x2 > x1 ? 1 : -1;
    return (
      <path
        key={key}
        d={`M${x1} ${y}H${x2}l${-6 * dir} -4m${6 * dir} 4l${-6 * dir} 4`}
        fill="none"
        stroke="#bbb"
      />
    );
  };
  return (
    <Drawing
      label={`${finite ? 'Finite' : 'Infinite truncated'} birth-death states and rates`}
      height={top + rows * rowHeight}
      width={width}
    >
      {finite && (
        <g>
          <path
            d={`M${cx(count - 1) - 10} ${oy(count - 1) + 90 - radius}c-30 -44 50 -44 20 0l6 -4m-6 4l-2 -7`}
            fill="none"
            stroke={requestColours[1]}
          />
          <text
            x={clampX(cx(count - 1), `Blocked ${lambdaText}`, width)}
            y={oy(count - 1) + 22}
            textAnchor="middle"
          >
            Blocked {lambdaText}
          </text>
        </g>
      )}
      {probabilities.map((probability, n) => {
        const x = cx(n);
        const y = oy(n);
        const last = n === count - 1;
        const wraps = !last && Math.floor((n + 1) / perRow) !== Math.floor(n / perRow);
        const muText = number(Math.min(n + 1, servers) * mu);
        return (
          <g key={n}>
            <circle
              cx={x}
              cy={y + 90}
              r={radius}
              fill={n >= servers ? requestColours[2] : requestColours[0]}
              fillOpacity=".18"
              stroke={n >= servers ? requestColours[2] : requestColours[0]}
            />
            <text x={x} y={y + 96} textAnchor="middle">
              {n}
            </text>
            <rect
              x={x - barHalf}
              y={y + 205 - probability * 70}
              width={barHalf * 2}
              height={probability * 70}
              fill={requestColours[0]}
            />
            <text x={x} y={y + 225} textAnchor="middle">
              {number(probability, 3)}
            </text>
            {!last && !wraps && (
              <>
                {arrow(x + radius + 1, x + step - radius - 1, y + 67, 'up')}
                <text x={x + step / 2} y={y + 51} textAnchor="middle">
                  {lambdaText}
                </text>
                {arrow(x + step - radius - 1, x + radius + 1, y + 123, 'down')}
                <text x={x + step / 2} y={y + 148} textAnchor="middle">
                  {muText}
                </text>
              </>
            )}
            {wraps && (
              <>
                {arrow(x + radius + 1, width - 6, y + 67, 'up-out')}
                <text x={(x + radius + width - 6) / 2} y={y + 51} textAnchor="middle">
                  {lambdaText}
                </text>
                {arrow(width - 6, x + radius + 1, y + 123, 'down-in')}
                <text x={(x + radius + width - 6) / 2} y={y + 148} textAnchor="middle">
                  {muText}
                </text>
                {arrow(6, cx(n + 1) - radius - 1, oy(n + 1) + 67, 'up-in')}
                <text x={(6 + cx(n + 1) - radius) / 2} y={oy(n + 1) + 51} textAnchor="middle">
                  {lambdaText}
                </text>
                {arrow(cx(n + 1) - radius - 1, 6, oy(n + 1) + 123, 'down-out')}
                <text x={(6 + cx(n + 1) - radius) / 2} y={oy(n + 1) + 148} textAnchor="middle">
                  {muText}
                </text>
              </>
            )}
          </g>
        );
      })}
    </Drawing>
  );
}

export function BirthDeathFigure() {
  const frame = useFrame();
  const [lambda, setLambda] = useState(0.8);
  const model = mm1(lambda, 1);
  return (
    <Figure id="D06" frame={frame}>
      {model.stable ? (
        <StateChain probabilities={model.probabilities} lambda={lambda} mu={1} frame={frame} />
      ) : (
        <p role="status">
          ρ={number(model.rho)}: no stationary distribution on this infinite queue.
        </p>
      )}
      <Controls reset={() => setLambda(0.8)}>
        <Slider
          label="Arrival rate λ"
          value={lambda}
          change={setLambda}
          min={0}
          max={1.2}
          step={0.05}
          unit="/s"
        />
      </Controls>
      {model.stable && (
        <figcaption>
          Top arrows add residents at λ; bottom arrows remove one at μ=1/s. State probability bars
          share one scale. Visible mass {number(1 - model.omittedTail)}; omitted n≥9 mass{' '}
          {number(model.omittedTail)}; total 1. At λ=0, all probability is in state 0.
        </figcaption>
      )}
    </Figure>
  );
}

export function MeanFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [rho, setRho] = useState(0.8);
  const [mu, setMu] = useState(1);
  const model = mm1(rho * mu, mu);
  const height = 310;
  const maxY = 20 / mu;
  const x = (load) => 60 + load * span;
  const y = (value) => 245 - (value / maxY) * 190;
  const path = (wait) =>
    Array.from({ length: 96 }, (_, index) => {
      const load = index / 100;
      const value = (wait ? load : 1) / (mu * (1 - load));
      return `${index ? 'L' : 'M'}${x(load)},${y(value)}`;
    }).join(' ');
  return (
    <Figure id="D07" frame={frame}>
      <Drawing label="Mean residence and wait on one load/time scale" height={height} width={W}>
        <path d={path(false)} fill="none" stroke={requestColours[0]} strokeWidth="3" />
        <path
          d={path(true)}
          fill="none"
          stroke={requestColours[1]}
          strokeWidth="3"
          strokeDasharray="7 4"
        />
        <line x1="60" x2={R} y1={y(1 / mu)} y2={y(1 / mu)} className="sq-guide" />
        <text x="64" y="25">
          Seconds; top of scale {number(maxY)} s
        </text>
        <text x={60 + span * 0.51} y="55" fill={requestColours[0]}>
          Residence
        </text>
        <text x={60 + span * 0.51} y="80" fill={requestColours[1]}>
          Wait (dashed)
        </text>
        {model.stable && (
          <>
            <circle cx={x(rho)} cy={y(model.meanResponse)} r="6" fill={requestColours[0]} />
            <circle cx={x(rho)} cy={y(model.meanWait)} r="6" fill={requestColours[1]} />
          </>
        )}
        <TimeAxis max={1} y={245} right={R} label="Load ρ" />
      </Drawing>
      <Controls
        reset={() => {
          setRho(0.8);
          setMu(1);
        }}
      >
        <Slider label="Load ρ" value={rho} change={setRho} max={1} step={0.05} />
        <Slider
          label="Service rate μ"
          value={mu}
          change={setMu}
          min={0.5}
          max={3}
          step={0.5}
          unit="/s"
        />
      </Controls>
      <figcaption>
        {model.stable
          ? `At ρ=${number(rho)}: residence ${number(model.meanResponse)} s, wait ${number(model.meanWait)} s, isolated service ${number(model.meanService)} s.`
          : 'At critical or overload input, the stationary means are not defined.'}
      </figcaption>
    </Figure>
  );
}

export function TailFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [rho, setRho] = useState(0.9);
  const [probability, setProbability] = useState(0.99);
  const [deadline, setDeadline] = useState(10);
  const model = mm1(rho, 1, probability);
  const violation = survival(rho, 1, deadline);
  const horizon = 50;
  const top = narrow ? 92 : 72;
  const bottom = top + 170;
  const sx = (time) => 60 + (time / horizon) * span;
  const sy = (value) => bottom - value * 170;
  const path = (key) =>
    Array.from(
      { length: 101 },
      (_, index) =>
        `${index ? 'L' : 'M'}${sx((index / 100) * horizon)},${sy(survival(rho, 1, (index / 100) * horizon)[key])}`,
    ).join(' ');
  const atomText = `Wait atom ${number(model.waitAtom)} (bar at 0 s)`;
  return (
    <Figure id="D08" frame={frame}>
      <Drawing
        label="Response and waiting survival with the wait-at-zero atom"
        height={bottom + 65}
        width={W}
      >
        <text x="12" y="22">
          Survival probability, 0 to 1
        </text>
        <text x="12" y="46" fill={requestColours[0]}>
          Response
        </text>
        <text x={12 + textWidth('Response  ')} y="46" fill={requestColours[1]}>
          Wait (dashed)
        </text>
        <text
          x={narrow ? 12 : 12 + textWidth('Response  Wait (dashed)  ')}
          y={narrow ? 68 : 46}
          fill={requestColours[1]}
        >
          {atomText}
        </text>
        <path d={path('response')} stroke={requestColours[0]} strokeWidth="3" fill="none" />
        <path
          d={path('wait')}
          stroke={requestColours[1]}
          strokeDasharray="6 4"
          strokeWidth="3"
          fill="none"
        />
        <line
          x1="60"
          x2={R}
          y1={sy(1 - probability)}
          y2={sy(1 - probability)}
          className="sq-guide"
        />
        <line x1="60" x2="60" y1={top} y2={sy(rho)} stroke={requestColours[1]} strokeWidth="5" />
        {[0, 0.5, 1].map((value) => (
          <text key={value} x="45" y={sy(value) + 5} textAnchor="end">
            {value}
          </text>
        ))}
        <line
          x1={sx(deadline)}
          x2={sx(deadline)}
          y1={top}
          y2={bottom}
          stroke="white"
          strokeDasharray="4 4"
        />
        {['response', 'wait'].map((key, index) => (
          <circle
            key={key}
            cx={sx(deadline)}
            cy={sy(violation[key])}
            r="5"
            fill={requestColours[index]}
          />
        ))}
        {[model.responseQuantile, model.waitQuantile].map((time, index) =>
          Number.isFinite(time) && time <= horizon ? (
            <circle
              key={index}
              cx={sx(time)}
              cy={sy(index === 1 && time === 0 ? rho : 1 - probability)}
              r="5"
              fill={requestColours[index]}
              stroke="white"
            />
          ) : null,
        )}
        <TimeAxis max={horizon} y={bottom} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setRho(0.9);
          setProbability(0.99);
          setDeadline(10);
        }}
      >
        <Slider label="Load ρ" value={rho} change={setRho} max={0.95} step={0.05} />
        <Select
          label="Quantile p"
          value={probability}
          change={(value) => setProbability(Number(value))}
          options={[
            [0.05, '.05'],
            [0.5, '.5'],
            [0.99, '.99'],
            [1, '1'],
          ]}
        />
        <Slider label="Deadline" value={deadline} change={setDeadline} max={50} step={5} unit="s" />
      </Controls>
      <figcaption>
        Quantile p={number(probability)}: response {say(model.responseQuantile, 's')}; wait{' '}
        {say(model.waitQuantile, 's')}. The wait quantile is zero when p falls in the no-wait atom.
        p=1 gives an infinite upper quantile for positive exponential tails. At deadline {deadline}{' '}
        s (white ruler), response violation {number(violation.response)} and wait violation{' '}
        {number(violation.wait)}. Outlined dots mark finite positive quantiles on the target
        survival level; a zero-wait quantile sits at the lower end of the atom.{' '}
        {rho === 0 &&
          'At zero arrivals, the response law describes a hypothetical test job; there is no offered flow to measure.'}
      </figcaption>
    </Figure>
  );
}

export function ResidualFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [kind, setKind] = useState('mixture');
  const [observedAt, setObservedAt] = useState(7);
  const durations = kind === 'mixture' ? [...Array(9).fill(0.5), 5.5] : Array(10).fill(1);
  const total = durations.reduce((sum, value) => sum + value, 0);
  let offset = 0;
  const triangles = durations.map((duration, index) => {
    const start = offset;
    offset += duration;
    return { start, duration, index };
  });
  const source = pk(0.8, kind);
  const observed = triangles.find(
    (row) => observedAt >= row.start && observedAt < row.start + row.duration,
  );
  const residual = observed.start + observed.duration - observedAt;
  const header = [
    ...wrap(`Ten completed jobs; total length ${number(total)} s`, W - 24),
    ...wrap('Residual height falls to zero during each service', W - 24),
  ];
  const top = 22 + header.length * 21;
  const baseline = top + 150;
  const x = (time) => 60 + (time / total) * span;
  return (
    <Figure id="D09" frame={frame}>
      <Drawing
        label="Service intervals and residual-work triangles"
        height={baseline + 70}
        width={W}
      >
        <TextLines x={12} y={22} lines={header} />
        {triangles.map((row) => (
          <g key={row.index}>
            <rect
              x={x(row.start)}
              y={top}
              width={(row.duration / total) * span}
              height="22"
              fill={requestColours[row.index % 5]}
            />
            <path
              d={`M${x(row.start)} ${baseline}v${-row.duration * 20}l${(row.duration / total) * span} ${row.duration * 20}Z`}
              fill={requestColours[row.index % 5]}
              fillOpacity=".25"
              stroke={requestColours[row.index % 5]}
            />
          </g>
        ))}
        <line
          x1={x(observedAt)}
          x2={x(observedAt)}
          y1={top - 6}
          y2={baseline}
          stroke="white"
          strokeDasharray="4 4"
        />
        <circle
          cx={x(observedAt)}
          cy={baseline - residual * 20}
          r="6"
          fill={requestColours[observed.index % 5]}
          stroke="white"
          strokeWidth="2"
        />
        <TimeAxis max={total} y={baseline} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setKind('mixture');
          setObservedAt(7);
        }}
      >
        <Select
          label="Service distribution"
          value={kind}
          change={setKind}
          options={[
            ['mixture', 'Nine .5 s, one 5.5 s'],
            ['constant', 'Ten 1 s jobs'],
          ]}
        />
        <Slider
          label="Time observation"
          value={observedAt}
          change={setObservedAt}
          max={9.5}
          step={0.5}
          unit="s"
        />
      </Controls>
      <figcaption>
        The nine short jobs and one long job occupy different shares of observed time. Each triangle
        has area s²/2. Mean residual from this repeating distribution: {number(source.residualMean)}{' '}
        s; second moment {number(source.secondMoment)} s². Observation at {observedAt} s falls
        inside a {observed.duration} s service, with {number(residual)} s remaining; the white ruler
        selects it.
      </figcaption>
    </Figure>
  );
}

export function VariabilityFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [kind, setKind] = useState('mixture');
  const [lambda, setLambda] = useState(0.8);
  const model = pk(lambda, kind);
  return (
    <Figure id="D10" frame={frame}>
      <Drawing label="Selected service duration distribution" height={255} width={W}>
        {kind === 'exponential' ? (
          <>
            <path
              d={Array.from(
                { length: 101 },
                (_, index) =>
                  `${index ? 'L' : 'M'}${60 + (index / 100) * span},${195 - Math.exp((-index / 100) * 6) * 120}`,
              ).join(' ')}
              fill="none"
              stroke={requestColours[2]}
              strokeWidth="3"
            />
            <text x={narrow ? 70 : 250} y="45">
              Density e⁻ˢ; continuous support
            </text>
          </>
        ) : (
          model.support.map((row, index) => (
            <g key={index}>
              <line
                x1={60 + (row.duration / 6) * span}
                x2={60 + (row.duration / 6) * span}
                y1="195"
                y2={195 - row.probability * 120}
                stroke={requestColours[index]}
                strokeWidth="12"
              />
              <text
                x={clampX(60 + (row.duration / 6) * span, `p=${number(row.probability)}`, W)}
                y={180 - row.probability * 120}
                textAnchor="middle"
              >
                p={number(row.probability)}
              </text>
            </g>
          ))
        )}
        <TimeAxis max={6} y={195} right={R} label="Service duration (s)" />
      </Drawing>
      <Controls
        reset={() => {
          setKind('mixture');
          setLambda(0.8);
        }}
      >
        <Select
          label="Service law"
          value={kind}
          change={setKind}
          options={[
            ['constant', 'Constant'],
            ['exponential', 'Exponential'],
            ['mixture', 'Two-point mixture'],
          ]}
        />
        <Slider
          label="Arrival rate λ"
          value={lambda}
          change={setLambda}
          max={0.95}
          step={0.05}
          unit="/s"
        />
      </Controls>
      <figcaption>
        Mean service {number(model.mean)} s, second moment {number(model.secondMoment)} s², service
        squared CV {number(model.csSquared)}. P-K wait {say(model.meanWait, 's')}; residence{' '}
        {say(model.meanResponse, 's')}. p99 is not determined by these moments.
      </figcaption>
    </Figure>
  );
}

export function KingmanFigure() {
  const frame = useFrame();
  const { W, narrow } = frame;
  const [ca, setCa] = useState(4);
  const [cs, setCs] = useState(1);
  const [rho, setRho] = useState(0.8);
  const [renewal, setRenewal] = useState('yes');
  const [mean, setMean] = useState(1);
  const model = kingman(ca, cs, rho, mean, renewal === 'yes');
  const P = narrow ? Math.max(150, W - 60 - 130) : 400;
  return (
    <Figure id="D11" frame={frame}>
      <Drawing
        label="Arrival and service variability plane at the selected load"
        height={345}
        width={W}
      >
        {[2, 4, 6].map((sum) => (
          <g key={sum}>
            <line
              x1={60 + (Math.max(0, sum - 5) / 5) * P}
              x2={60 + (Math.min(5, sum) / 5) * P}
              y1={260 - (Math.min(5, sum) / 5) * 200}
              y2={260 - (Math.max(0, sum - 5) / 5) * 200}
              stroke="#888"
              strokeDasharray="5 4"
            />
            {sum <= 5 ? (
              <text x={60 + (sum / 5) * P} y="288" textAnchor="middle">
                {sum}
              </text>
            ) : (
              <text x={60 + P + 10} y={265 - ((sum - 5) / 5) * 200}>
                {sum}
              </text>
            )}
          </g>
        ))}
        <line x1="60" x2={60 + P} y1="260" y2="260" className="sq-axis" />
        <line x1="60" x2="60" y1="60" y2="260" className="sq-axis" />
        <text x="12" y="24">
          Cₛ²: 0 at bottom, 5 at top
        </text>
        <text x="12" y="48">
          Dashed lines: Cₐ²+Cₛ² = 2, 4, 6
        </text>
        <text x={60 + P} y="318" textAnchor="end">
          Cₐ²: 0 to 5
        </text>
        <circle
          cx={60 + (ca / 5) * P}
          cy={260 - (cs / 5) * 200}
          r="8"
          fill={requestColours[2]}
          stroke="white"
          strokeWidth="2"
        />
      </Drawing>
      <Controls
        reset={() => {
          setCa(4);
          setCs(1);
          setRho(0.8);
          setMean(1);
          setRenewal('yes');
        }}
      >
        <Slider label="Arrival squared CV Cₐ²" value={ca} change={setCa} max={5} step={0.5} />
        <Slider label="Service squared CV Cₛ²" value={cs} change={setCs} max={5} step={0.5} />
        <Slider label="Load ρ" value={rho} change={setRho} max={0.95} step={0.05} />
        <Slider
          label="Mean service"
          value={mean}
          change={setMean}
          min={0.5}
          max={2}
          step={0.5}
          unit="s"
        />
        <Select
          label="Arrival assumption"
          value={renewal}
          change={setRenewal}
          options={[
            ['yes', 'Independent gaps'],
            ['no', 'Correlated gaps (outside the model)'],
          ]}
        />
      </Controls>
      <figcaption>
        {model.applicable
          ? `Variability factor ${number(model.variability)} × load factor ${number(model.loadMultiplier)} × mean service ${number(mean)} s → approximate wait ${number(model.estimate)} s. Independent renewal gaps and finite variances assumed.`
          : 'Correlated arrivals fall outside this approximation, so the drawing gives no estimate.'}
      </figcaption>
    </Figure>
  );
}

export function SharingFigure() {
  const frame = useFrame();
  const { W, R, span, narrow } = frame;
  const [capacity, setCapacity] = useState(1);
  const [work, setWork] = useState(1);
  const requests = [
    { id: 'A', arrival: 0, service: 4 },
    { id: 'B', arrival: 1, service: work },
  ];
  const model = processorSharing(requests, capacity);
  const fifo = fcfs(requests.map((row) => ({ ...row, service: row.service / capacity })));
  const horizon = Math.max(1, ...model.rows.map((row) => row.departure));
  const x = (time) => 60 + (time / horizon) * span;
  const dy = narrow ? 44 : 0;
  const base = 245 + dy;
  return (
    <Figure id="D12" frame={frame}>
      <Drawing
        label="Attained work slopes under equal processor sharing"
        height={310 + dy}
        width={W}
      >
        {requests.map((row, index) => (
          <g key={row.id}>
            <text x={narrow ? 12 : 70} y={35 + dy + index * 25 - (narrow ? 20 : 0)} fill={requestColours[index]}>
              {row.id}, required work {row.service}
            </text>
            {model.segments.flatMap((segment, i) =>
              segment.contributions
                .filter((item) => item.id === row.id)
                .map((item) => (
                  <line
                    key={i}
                    x1={x(segment.start)}
                    x2={x(segment.end)}
                    y1={base - (item.attainedBefore / 4) * 160}
                    y2={base - ((item.attainedBefore + segment.elapsedOperand * item.rate) / 4) * 160}
                    stroke={requestColours[index]}
                    strokeWidth="3"
                  />
                )),
            )}
          </g>
        ))}
        <text x={narrow ? 12 : 330} y={narrow ? 22 : 35}>
          Vertical: attained work, 0 to 4
        </text>
        <TimeAxis max={horizon} y={base} right={R} />
      </Drawing>
      <Controls
        reset={() => {
          setCapacity(1);
          setWork(1);
        }}
      >
        <Slider
          label="Aggregate capacity"
          value={capacity}
          change={setCapacity}
          min={1}
          max={2}
          step={0.5}
          unit="unit/s"
        />
        <Slider label="B required work" value={work} change={setWork} max={3} step={0.5} unit="units" />
      </Controls>
      <figcaption>
        Total work {number(model.work)} units; aggregate rate {capacity} unit/s. Slopes change at
        arrivals and completions. Zero-size B completes at its arrival without occupying a share.
      </figcaption>
      <Table
        label="Equal-work PS and FCFS completion clocks"
        headers={['Request', 'Arrival', 'Work', 'PS departure', 'PS residence', 'FCFS departure']}
        rows={model.rows.map((row, index) => [
          row.id,
          row.arrival,
          row.service,
          number(row.departure),
          number(row.response),
          number(fifo[index].departure),
        ])}
      />
    </Figure>
  );
}

export function PoolingFigure() {
  const frame = useFrame();
  const { W, R, span } = frame;
  const [policy, setPolicy] = useState('pooled');
  const rows = pooledQueue(
    requestFixture,
    policy === 'fast' ? 1 : 2,
    policy === 'split' ? [0, 0, 0, 1] : null,
    policy === 'fast' ? 2 : 1,
  );
  return (
    <Figure id="D13" frame={frame}>
      <Drawing label="Service intervals assigned to actual worker lanes" height={260} width={W}>
        {Array.from({ length: policy === 'fast' ? 1 : 2 }, (_, worker) => (
          <g key={worker}>
            <text x="10" y={69 + worker * 70}>
              W{worker}
            </text>
            <line
              x1="60"
              x2={R}
              y1={84 + worker * 70}
              y2={84 + worker * 70}
              className="sq-guide"
            />
            {rows
              .filter((row) => row.server === worker)
              .map((row) => {
                const colour =
                  requestColours[requestFixture.findIndex((item) => item.id === row.id)];
                return (
                  <g key={row.id}>
                    <rect
                      x={60 + (row.start / 7) * span}
                      y={50 + worker * 70}
                      width={((row.departure - row.start) / 7) * span}
                      height="30"
                      fill={colour}
                    />
                    <text
                      x={60 + ((row.start + row.departure) / 14) * span}
                      y={71 + worker * 70}
                      textAnchor="middle"
                      fill="#101010"
                      className="sq-on-fill"
                    >
                      {row.id}
                    </text>
                  </g>
                );
              })}
          </g>
        ))}
        <TimeAxis max={7} y={185} right={R} />
      </Drawing>
      <Controls reset={() => setPolicy('pooled')}>
        <Select
          label="Architecture"
          value={policy}
          change={setPolicy}
          options={[
            ['pooled', 'Two workers, pooled queue'],
            ['split', 'Two workers, uneven split'],
            ['fast', 'One double-speed worker'],
          ]}
        />
      </Controls>
      <Lanes
        rows={rows}
        frame={frame}
        title="The same requests: arrival dots, dashed queue waits and solid service"
      />
      <figcaption>
        {policy === 'pooled'
          ? 'One queue sends the next request to the first idle worker.'
          : policy === 'split'
            ? 'A/B/C are assigned to worker 0; worker 1 can be idle while that queue waits.'
            : 'One worker serves every individual request at twice the rate.'}
      </figcaption>
      <Table
        label="Dispatch and actual service clocks"
        headers={['ID', 'Worker', 'Start', 'Departure', 'Wait']}
        rows={rows.map((row) => [row.id, row.server, row.start, row.departure, row.wait])}
      />
    </Figure>
  );
}

export function ErlangFigure() {
  const frame = useFrame();
  const [lambda, setLambda] = useState(3);
  const [servers, setServers] = useState(2);
  const model = erlangC(lambda, 2, servers);
  return (
    <Figure id="D14" frame={frame}>
      {model.stable ? (
        <StateChain
          probabilities={model.probabilities}
          lambda={lambda}
          mu={2}
          servers={servers}
          frame={frame}
        />
      ) : (
        <p role="status">
          Offered load reaches or exceeds capacity: no stationary distribution to draw.
        </p>
      )}
      <Controls
        reset={() => {
          setLambda(3);
          setServers(2);
        }}
      >
        <Slider label="Arrival rate λ" value={lambda} change={setLambda} max={6} step={0.5} unit="/s" />
        <Slider label="Worker count c" value={servers} change={setServers} min={1} max={3} />
      </Controls>
      <figcaption>
        Resident n has departure rate min(n,c)×2/s. Violet states n≥c have every worker occupied;
        arrivals then wait.{' '}
        {model.stable
          ? `Probability of waiting C=${number(model.probabilityWait)}; mean wait ${number(model.meanWait)} s; mean residence ${number(model.meanResponse)} s. Omitted n≥9 probability ${number(model.omittedTail)}.`
          : 'Offered load reaches or exceeds capacity: no stationary Erlang-C mean.'}
      </figcaption>
    </Figure>
  );
}

export function FiniteFigure() {
  const frame = useFrame();
  const [lambda, setLambda] = useState(1);
  const [capacity, setCapacity] = useState(3);
  const model = finiteQueue(lambda, 1, capacity);
  return (
    <Figure id="D15" frame={frame}>
      <StateChain probabilities={model.probabilities} lambda={lambda} mu={1} finite frame={frame} />
      <Controls
        reset={() => {
          setLambda(1);
          setCapacity(3);
        }}
      >
        <Slider
          label="Offered rate λ"
          value={lambda}
          change={setLambda}
          max={2}
          step={0.25}
          unit="/s"
        />
        <Slider
          label="Total resident bound K"
          value={capacity}
          change={setCapacity}
          min={1}
          max={6}
        />
      </Controls>
      <figcaption>
        State K={capacity} blocks new offers: probability {number(model.blocking)}. Finite resident
        mean {number(model.population)}; admitted throughput {number(model.admittedRate)}/s;
        admitted mean residence {say(model.response, 's')}. This is a resident bound, not a hard
        service-duration bound.
      </figcaption>
    </Figure>
  );
}
