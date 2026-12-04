/* Labs for Greedy Algorithms & Exchange Arguments. Each lab sits inline in the reading flow: its title is
   the section's accessible name only, the lesson prose states its question just before it, the drawing
   comes first and the controls sit directly under it. Drawing vocabulary: see GreedyExchangeFigures.jsx. */
import { useId, useMemo, useState } from 'react';
import { allocateCapacity, capacityItems, deadlineSchedule, defaultJobs, exchangeAdjacent, formatRational, intervalOptimum, intervalPresets, parseIntervals, rational, selectIntervals, wholeCapacityOptimum } from '../../data/greedy-exchange-models.js';
import { TimeRows, fit } from './GreedyExchangeFigures.jsx';
import './greedy-exchange-labs.css';

const W = 340;
const textWidth = (text, size = 13) => String(text).length * size * 0.56;
const signed = value => value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0';
const minus = value => value < 0 ? `−${-value}` : String(value);
const listAnd = items => items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items.join('');

function Lab({ name, title, children }) {
  const id = useId();
  return <section className="gx-lab" data-gx-lab={name} data-live-exploration="" aria-labelledby={id}><h3 id={id} className="gx-hidden">{title}</h3>{children}</section>;
}

/* ---------- Interval selection ---------- */

const RULES = { finish: 'earliest finish', start: 'earliest start', duration: 'shortest duration' };
const DEFAULT_REQUESTS = intervalPresets.appointments.map(([start, finish]) => `${start} ${finish}`).join('; ');
function parseRequests(text) {
  const rows = text.split(/[;\n]+/).map(row => row.trim()).filter(Boolean);
  if (rows.some(row => !/^\d+(\s*,\s*|\s+)\d+$/.test(row))) throw new Error('Write each request as “start finish”, with semicolons between requests.');
  return parseIntervals(rows.join('\n'));
}

export function IntervalSelectionLab() {
  const [draft, setDraft] = useState(DEFAULT_REQUESTS);
  const [rule, setRule] = useState('finish');
  const [intervals, setIntervals] = useState(() => parseRequests(DEFAULT_REQUESTS));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const model = useMemo(() => selectIntervals(intervals, rule), [intervals, rule]);
  const optimum = useMemo(() => intervalOptimum(intervals, 'count'), [intervals]);
  const last = model.frames.length - 1;
  const state = model.frames[Math.min(step, last)];
  const rejected = state.examined.filter(id => !state.selected.includes(id));
  const maxTime = Math.max(1, ...intervals.map(item => item.finish));
  const rows = intervals.map(item => ({
    key: item.id,
    label: `[${item.start}, ${item.finish})`,
    items: [{ ...item, className: `${state.selected.includes(item.id) ? 'is-kept' : ''}${rejected.includes(item.id) ? ' is-rejected' : ''}${state.current === item.id ? ' is-current' : ''}` }]
  }));
  function apply(event) {
    event.preventDefault();
    try {
      setIntervals(parseRequests(draft));
      setStep(0);
      setError('');
    } catch (caught) {
      setError(caught.message);
    }
  }
  function reset() {
    setDraft(DEFAULT_REQUESTS);
    setRule('finish');
    setIntervals(parseRequests(DEFAULT_REQUESTS));
    setStep(0);
    setError('');
  }
  let readout;
  if (!model.order.length) readout = 'There are no requests, so every rule keeps none.';
  else if (step === 0) readout = `Order by ${RULES[rule]}: ${model.order.join(', ')}. The next step examines ${model.order[0]}.`;
  else readout = `${state.message} Kept so far: ${state.selected.join(', ') || 'none'}.`;
  if (model.order.length && step === last) {
    const kept = state.selected.length;
    readout += optimum.score > kept ? ` ${RULES[rule][0].toUpperCase() + RULES[rule].slice(1)} kept ${kept}, but ${optimum.selected.join(', ')} are ${optimum.score} compatible requests, so this rule fails on these requests.` : ` ${RULES[rule][0].toUpperCase() + RULES[rule].slice(1)} kept ${kept}, the largest number of compatible requests here. That is one input; the proof below covers every input.`;
  }
  return <Lab name="intervals" title="Which ordering rule keeps the most compatible requests?">
      <TimeRows maxTime={maxTime} rows={rows} labelWidth={64} rowLabelClass="gx-t12-5 gx-mono gx-dim" label={`Requests on a time axis from 0 to ${maxTime}: ${intervals.map(item => `${item.id} [${item.start}, ${item.finish})`).join(', ') || 'none'}. Kept so far: ${state.selected.join(', ') || 'none'}.`} />
      <p className="gx-key">Light bar = kept · dashed = rejected · amber outline = request being examined.</p>
      <div className="gx-steps">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span>Examined {step} of {model.order.length}</span>
        <button type="button" disabled={step === last} onClick={() => setStep(step + 1)}>Next step</button>
        <button type="button" disabled={step === last} onClick={() => setStep(last)}>Finish</button>
      </div>
      <div className="gx-controls">
        <label>Rule<select value={rule} onChange={event => {
          setRule(event.target.value);
          setStep(0);
        }}>{Object.entries(RULES).map(([value, name]) => <option key={value} value={value}>{name[0].toUpperCase() + name.slice(1)}</option>)}</select></label>
        <form onSubmit={apply} className="gx-inline-form">
          <label>Requests: start finish; …<input type="text" spellCheck="false" value={draft} onChange={event => setDraft(event.target.value)} /></label>
          <button type="submit">Apply</button>
        </form>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      {error && <p role="alert" className="gx-error">{error}</p>}
      <p className="gx-readout" aria-live="polite">{readout}</p>
    </Lab>;
}

/* ---------- Deadline exchange ---------- */

const JOB_HUE = { A: 'gx-hue-blue', B: 'gx-hue-violet', C: 'gx-hue-cream' };
const DEFAULT_JOBS = defaultJobs.map(job => `${job.processing} ${job.deadline}`).join('; ');
function parseJobs(text) {
  const rows = text.split(/[;\n]+/).map(row => row.trim()).filter(Boolean);
  if (rows.length < 2 || rows.length > 3 || rows.some(row => !/^\d+(\s*,\s*|\s+)\d+$/.test(row))) throw new Error('Give two or three jobs as “processing deadline”, with semicolons between jobs.');
  const jobs = rows.map((row, index) => {
    const [processing, deadline] = row.split(/[\s,]+/).map(Number);
    return { id: 'ABC'[index], processing, deadline };
  });
  if (jobs.some(job => job.processing < 1 || job.processing > 8 || job.deadline > 30)) throw new Error('Use processing times 1–8 and deadlines 0–30.');
  return jobs;
}

function DeadlineStrip({ schedule, span, label }) {
  const left = 24, right = 12;
  const scale = (W - left - right) / span;
  const x = time => left + time * scale;
  const step = [1, 2, 5, 10].find(candidate => candidate * scale >= 22) || 10;
  const axisY = 40;
  const rowTop = index => 64 + index * 30;
  const height = rowTop(schedule.scheduled.length) + 2;
  const ticks = [];
  for (let time = 0; time <= span; time += step) ticks.push(time);
  return <svg className="gx-svg" viewBox={`0 0 ${W} ${height}`} style={fit(W)} role="img" aria-label={label}>
      {schedule.scheduled.map(job => {
      const width = job.processing * scale - 2;
      return <g key={job.id} className={`gx-job ${JOB_HUE[job.id]}`}>
            <rect x={x(job.start) + 1} y="6" width={width} height="26" rx="2" />
            {width >= 11 && <text x={x(job.start) + 1 + width / 2} y="24" className="gx-t14 gx-mid gx-strong">{job.id}</text>}
          </g>;
    })}
      <line x1={x(0)} x2={x(span)} y1={axisY} y2={axisY} className="gx-axis" />
      {ticks.map(time => <g key={time}><line x1={x(time)} x2={x(time)} y1={axisY - 3} y2={axisY + 3} className="gx-axis" /><text x={x(time)} y={axisY + 15} className="gx-t12-5 gx-mid gx-dim">{time}</text></g>)}
      {schedule.scheduled.map((job, index) => {
      const y = rowTop(index) + 18;
      const xd = x(job.deadline), xc = x(job.completion);
      const text = `${signed(job.lateness)}${job.lateness === schedule.maximumLateness ? ' max' : ''}`;
      const width = textWidth(text);
      const high = Math.max(xd, xc) + 9, low = Math.min(xd, xc) - 9;
      const place = high + width <= W ? { x: high, y: y + 4.5, anchor: 'start' } : low - width >= left + 4 ? { x: low, y: y + 4.5, anchor: 'end' } : { x: Math.min(W - width / 2, Math.max(left + width / 2, (xd + xc) / 2)), y: y - 9, anchor: 'middle' };
      const hue = JOB_HUE[job.id].replace('gx-hue-', 'is-');
      return <g key={job.id}>
            <text x="2" y={y + 4.5} className={`gx-t13 gx-strong gx-hue-text ${hue}`}>{job.id}</text>
            {job.lateness !== 0 && <line x1={xd} x2={xc} y1={y} y2={y} className={job.lateness > 0 ? 'gx-late' : 'gx-early'} />}
            <line x1={xc} x2={xc} y1={y - 6} y2={y + 6} className={job.lateness > 0 ? 'gx-late' : 'gx-cap'} />
            <polygon points={`${xd},${y - 5} ${xd + 5},${y} ${xd},${y + 5} ${xd - 5},${y}`} className={`gx-deadline ${hue}`} />
            <text x={place.x} y={place.y} textAnchor={place.anchor} className={`gx-t13 ${job.lateness > 0 ? 'gx-late-text' : 'gx-dim'}${job.lateness === schedule.maximumLateness ? ' gx-strong' : ''}`}>{text}</text>
          </g>;
    })}
    </svg>;
}
const describe = schedule => `${schedule.scheduled.map(job => `${job.id} completes at ${job.completion}, deadline ${job.deadline}, lateness ${minus(job.lateness)}`).join('; ')}. Maximum lateness ${minus(schedule.maximumLateness)}.`;

export function DeadlineExchangeLab() {
  const [draft, setDraft] = useState(DEFAULT_JOBS);
  const [schedule, setSchedule] = useState(() => deadlineSchedule(defaultJobs));
  const [before, setBefore] = useState(null);
  const [pair, setPair] = useState(0);
  const [message, setMessage] = useState('Start with A then B: A has the later deadline, so this pair is a deadline inversion.');
  const [error, setError] = useState('');
  const span = Math.max(1, schedule.total, ...schedule.jobs.map(job => job.deadline));
  const position = Math.min(pair, schedule.order.length - 2);
  function swap() {
    const result = exchangeAdjacent(schedule, position);
    const [first, second] = result.pair;
    const [d1, d2] = result.pair.map(id => schedule.jobs.find(job => job.id === id).deadline);
    setBefore(result.before);
    setSchedule(result.after);
    setMessage(result.inverted ? `${first} then ${second} became ${second} then ${first}, removing a deadline inversion. Only these two rows moved, and the larger of their two latenesses did not grow.` : `${first} then ${second} became ${second} then ${first}. This pair was not an inversion (${first}’s deadline ${d1} ≤ ${second}’s deadline ${d2}), so the exchange carries no guarantee; it may raise the maximum.`);
  }
  function sortByDeadline() {
    const order = [...schedule.jobs].sort((a, b) => a.deadline - b.deadline || a.id.localeCompare(b.id)).map(job => job.id);
    setBefore(schedule);
    setSchedule(deadlineSchedule(schedule.jobs, order));
    setMessage(`Sorted by deadline: ${order.join(', ')}. No inversion is left; the proof below shows that no order has a smaller maximum lateness.`);
  }
  function load(jobs, text) {
    setSchedule(deadlineSchedule(jobs));
    setBefore(null);
    setPair(0);
    setError('');
    setMessage(text);
  }
  function apply(event) {
    event.preventDefault();
    try {
      load(parseJobs(draft), 'New jobs applied in A, B, C order. Choose an adjacent pair to exchange.');
    } catch (caught) {
      setError(caught.message);
    }
  }
  function reset() {
    setDraft(DEFAULT_JOBS);
    load(defaultJobs, 'Default jobs restored in A, B, C order.');
  }
  const title = (prefix, value) => <p className="gx-strip-title">{prefix}: {value.order.join(', ')} · maximum lateness <strong>{minus(value.maximumLateness)}</strong></p>;
  return <Lab name="deadlines" title="What does one adjacent exchange change in a schedule?">
      {before && <>{title('Before the exchange', before)}<DeadlineStrip schedule={before} span={span} label={`Before: ${describe(before)}`} /></>}
      {title(before ? 'After' : 'Order', schedule)}
      <DeadlineStrip schedule={schedule} span={span} label={`${before ? 'After' : 'Current order'}: ${describe(schedule)}`} />
      <p className="gx-key">Bars: jobs in order on one processor, width = processing time. Each row below runs from the job’s deadline ◆ to its completion: solid when late, dashed when early. The number is its lateness C − d.</p>
      <div className="gx-controls">
        <label>Pair<select value={position} onChange={event => setPair(Number(event.target.value))}>{schedule.order.slice(0, -1).map((id, index) => <option key={index} value={index}>{id} ↔ {schedule.order[index + 1]}</option>)}</select></label>
        <button type="button" onClick={swap}>Exchange pair</button>
        <button type="button" onClick={sortByDeadline}>Sort by deadline</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      <form onSubmit={apply} className="gx-controls gx-inline-form">
        <label>Jobs A, B, C: processing deadline; …<input type="text" spellCheck="false" value={draft} onChange={event => setDraft(event.target.value)} /></label>
        <button type="submit">Apply</button>
      </form>
      {error && <p role="alert" className="gx-error">{error}</p>}
      <p className="gx-readout" aria-live="polite">{message} Completions {schedule.scheduled.map(job => `${job.id} ${job.completion}`).join(', ')}; latenesses {schedule.scheduled.map(job => `${job.id} ${minus(job.lateness)}`).join(', ')}; maximum lateness {minus(schedule.maximumLateness)}, maximum tardiness {schedule.maximumTardiness}.</p>
    </Lab>;
}

/* ---------- Fractional capacity ---------- */

function CapacityPicture({ model }) {
  const left = 24, unit = 5;
  const x = value => left + value * unit;
  const ranked = [...model.taken].sort((a, b) => b.value * a.weight - a.value * b.weight);
  const shade = item => ['gx-dens-hi', 'gx-dens-mid', 'gx-dens-lo'][Math.min(2, ranked.findIndex(other => other.id === item.id))];
  let used = 0;
  const segments = model.taken.filter(item => item.amount > 0).map(item => {
    const segment = { ...item, from: used };
    used += item.amount;
    return segment;
  });
  const rowTop = index => 98 + index * 46;
  const label = `Capacity ${model.capacity}: ${segments.map(item => `${item.id} ${item.amount}`).join(', ') || 'nothing'}${model.remaining ? `, ${model.remaining} unused` : ''}.`;
  return <svg className="gx-svg" viewBox={`0 0 ${W} ${rowTop(model.taken.length) - 6}`} style={fit(W)} role="img" aria-label={label}>
      <text x={left} y="14" className="gx-t13 gx-label">capacity W = {model.capacity}</text>
      {model.capacity > 0 && <rect x={x(0)} y="22" width={model.capacity * unit} height="28" className="gx-cap-outline" />}
      {segments.map(item => {
      const width = item.amount * unit;
      const words = `${item.id} ${item.amount}`;
      const text = width >= textWidth(words) + 6 ? words : width >= 12 ? item.id : '';
      return <g key={item.id} className={`gx-dens ${shade(item)}`}>
            <rect x={x(item.from)} y="22" width={width} height="28" />
            {text && <text x={x(item.from) + width / 2} y="41" className="gx-t13 gx-mid">{text}</text>}
          </g>;
    })}
      {model.remaining > 0 && model.remaining * unit >= textWidth(`unused ${model.remaining}`) + 6 && <text x={x(used + model.remaining / 2)} y="41" className="gx-t13 gx-mid gx-dim">unused {model.remaining}</text>}
      {model.capacity === 0 && <text x={x(0)} y="41" className="gx-t13 gx-dim">W = 0: nothing fits</text>}
      <line x1={x(0)} x2={x(60)} y1="60" y2="60" className="gx-axis" />
      {[0, 10, 20, 30, 40, 50, 60].map(value => <g key={value}><line x1={x(value)} x2={x(value)} y1="57" y2="63" className="gx-axis" /><text x={x(value)} y="77" className="gx-t12-5 gx-mid gx-dim">{value}</text></g>)}
      {model.taken.map((item, index) => {
      const y = rowTop(index);
      const result = item.amount > 0 ? `${item.amount} of ${item.weight} → ${formatRational(item.contribution)}` : model.divisible || model.capacity === 0 ? `none left → 0` : 'does not fit → 0';
      return <g key={item.id}>
            <text x={left} y={y} className="gx-t12-5 gx-label"><tspan className="gx-strong">{item.id}</tspan> · weight {item.weight} · value {item.value} · {formatRational(rational(item.value, item.weight))} per unit</text>
            <rect x={x(0)} y={y + 8} width={item.weight * unit} height="18" className="gx-item-outline" />
            {item.amount > 0 && <rect x={x(0)} y={y + 8} width={item.amount * unit} height="18" className={`gx-dens-fill ${shade(item)}`} />}
            <text x={x(item.weight) + 7} y={y + 22} className="gx-t12-5">{result}</text>
          </g>;
    })}
    </svg>;
}

export function FractionalCapacityLab() {
  const [capacity, setCapacity] = useState(50);
  const [divisible, setDivisible] = useState(true);
  const model = allocateCapacity(capacityItems, capacity, divisible);
  const whole = wholeCapacityOptimum(capacityItems, capacity);
  const taken = model.taken.filter(item => item.amount > 0);
  const total = formatRational(model.total);
  const sum = taken.length > 1 ? `${taken.map(item => formatRational(item.contribution)).join(' + ')} = ${total}` : total;
  let readout;
  if (!taken.length) readout = `Capacity ${capacity} holds nothing, so the value is 0.`;
  else if (divisible) readout = `Density order takes ${listAnd(taken.map(item => item.amount === item.weight ? `all of ${item.id}` : `${item.amount} of ${item.id}’s ${item.weight}`))}: value ${sum}. With divisible items and linear value, no allocation of this capacity does better.`;
  else {
    const totalValue = model.total.numerator / model.total.denominator;
    readout = `Whole items in density order: ${listAnd(taken.map(item => item.id))} for ${sum}. The best whole-item choice is ${listAnd(whole.selected)} for ${whole.value}${totalValue < whole.value ? ', so density order loses: the fractional exchange is no longer legal.' : ', so density order happens to match it at this capacity.'}`;
  }
  return <Lab name="capacity" title="How does taking part of an item change the density rule?">
      <CapacityPicture model={model} />
      <div className="gx-controls">
        <label className="gx-range">Capacity W = {capacity}<input type="range" min="0" max="60" value={capacity} onChange={event => setCapacity(Number(event.target.value))} /></label>
        <label className="gx-check"><input type="checkbox" checked={divisible} onChange={event => setDivisible(event.target.checked)} />Allow fractions of an item</label>
        <button type="button" onClick={() => {
          setCapacity(50);
          setDivisible(true);
        }}>Reset</button>
      </div>
      <p className="gx-readout" aria-live="polite">{readout}</p>
    </Lab>;
}

