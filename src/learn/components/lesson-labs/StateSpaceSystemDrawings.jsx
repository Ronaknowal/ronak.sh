import { StateDrawing as Drawing, StateLabel as Label } from './StateSpaceDrawings.jsx';
import { flowNumber as number } from './LessonFlow.jsx';

const input = '#79c5d8', computed = '#baa1e3', ink = '#dedede', wire = '#898989', target = '#83b4e8';
const left = 56, right = 350;
// Scales move only between round limits, so a small edit changes the marks and not the axis.
const round = value => [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find(limit => limit >= value - 1e-9) ?? value;

// One plot over the steps of the sequence. `slot` places a step; `at` places a value.
function Panel({
  top,
  height = 88,
  steps,
  values,
  first = -1,
  xLabel,
  children
}) {
  const high = Math.max(0, ...values),
    low = Math.min(0, ...values);
  const upper = high > 1e-9 ? round(high) : low < -1e-9 ? 0 : 1,
    lower = low < -1e-9 ? -round(-low) : 0;
  const slot = step => left + (step + 1.5) * (right - left) / (steps + 1);
  const at = value => top + height * (upper - value) / (upper - lower);
  const every = steps > 8 ? 3 : 1;
  const ticks = [];
  for (let step = first; step < steps; step += every) ticks.push(step);
  return <g>
    <path d={`M ${left},${top} V ${top + height}`} stroke={wire} fill="none" />
    <line x1={left} x2={right} y1={at(0)} y2={at(0)} stroke={wire} />
    {(at(0) - top > 20) && <Label x={left - 6} y={top + 9} anchor="end" size={13}>{number(upper, 2)}</Label>}
    {(top + height - at(0) > 20) && <Label x={left - 6} y={top + height + 1} anchor="end" size={13}>{number(lower, 2)}</Label>}
    <Label x={left - 6} y={at(0) + (at(0) - top > 20 ? top + height - at(0) > 20 ? 5 : 1 : 9)} anchor="end" size={13}>0</Label>
    {ticks.map(step => <Label key={step} x={slot(step)} y={top + height + 18} anchor="middle" size={13}>{number(step)}</Label>)}
    <Label x={left - 6} y={top + height + 18} anchor="end" size={13}>{xLabel}</Label>
    {children(slot, at)}
  </g>;
}
const trail = (points, dash, colour) => <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={colour} strokeWidth="2" strokeDasharray={dash} />;

/* Two memory numbers over time, what one input unit leaves behind, and the weighted
   sum that becomes the output. Every control of the system labs moves a part of this. */
export function StateSystemDrawing({
  system,
  result
}) {
  const steps = system.inputs.length,
    index = system.inputs.map((_, i) => i);
  const memories = [0, 1].map(mode => [system.initial[mode], ...result.states.map(row => row[mode])]);
  const direct = system.inputs.map(value => value * system.direct);
  const bar = Math.min(11, (right - left) / (steps + 1) / 3);
  return <Drawing name="system-over-time" height={612} label={`Four plots over ${steps} steps. Inputs: ${system.inputs.map(value => number(value, 2)).join(', ')}. Two memory numbers begin at ${number(system.initial[0], 2)} and ${number(system.initial[1], 2)}. Outputs: ${result.recurrent.map(value => number(value, 3)).join(', ')}.`}>
    <Label x={12} y={20} role="input">input u</Label>
    <Panel top={34} steps={steps} values={system.inputs} first={0} xLabel="step">{(slot, at) => index.map(i => <g key={i}><line x1={slot(i)} x2={slot(i)} y1={at(0)} y2={at(system.inputs[i])} stroke={input} strokeWidth="2" /><circle cx={slot(i)} cy={at(system.inputs[i])} r="4" fill={input} /></g>)}</Panel>
    <Label x={12} y={172}>memory</Label>
    <line x1="90" x2="112" y1="167" y2="167" stroke={computed} strokeWidth="2" /><Label x={118} y={172} role="computed">mode 0</Label>
    <line x1="196" x2="218" y1="167" y2="167" stroke={ink} strokeWidth="2" strokeDasharray="5 3" /><Label x={224} y={172}>mode 1</Label>
    <Panel top={186} steps={steps} values={memories.flat()} xLabel="step">{(slot, at) => memories.map((values, mode) => <g key={mode}>{trail(values.map((value, i) => [slot(i - 1), at(value)]), mode ? '5 3' : undefined, mode ? ink : computed)}
      {values.map((value, i) => mode ? <rect key={i} x={slot(i - 1) - 3} y={at(value) - 3} width="6" height="6" fill={ink} /> : <circle key={i} cx={slot(i - 1)} cy={at(value)} r="4" fill={computed} />)}</g>)}</Panel>
    <Label x={12} y={324} role="computed">what 1 input unit adds, by delay</Label>
    <Panel top={338} steps={steps} values={result.kernel} first={0} xLabel="lag">{(slot, at) => index.map(i => <g key={i}><line x1={slot(i)} x2={slot(i)} y1={at(0)} y2={at(result.kernel[i])} stroke={computed} strokeWidth="2" /><circle cx={slot(i)} cy={at(result.kernel[i])} r="4" fill={computed} /></g>)}</Panel>
    <Label x={12} y={476}>output</Label>
    <rect x="90" y="465" width="12" height="12" fill={computed} /><Label x={108} y={476} role="computed">read</Label>
    <rect x="164" y="465" width="12" height="12" fill={input} /><Label x={182} y={476} role="input">direct</Label>
    <circle cx="256" cy="471" r="5" fill="none" stroke={ink} strokeWidth="2" /><Label x={268} y={476}>total</Label>
    <Panel top={490} steps={steps} values={[...result.memory, ...direct, ...result.recurrent]} first={0} xLabel="step">{(slot, at) => index.map(i => <g key={i}>
      <rect x={slot(i) - bar} y={Math.min(at(0), at(result.memory[i]))} width={bar} height={Math.abs(at(0) - at(result.memory[i]))} fill={computed} />
      <rect x={slot(i)} y={Math.min(at(0), at(direct[i]))} width={bar} height={Math.abs(at(0) - at(direct[i]))} fill={input} />
      <circle cx={slot(i)} cy={at(result.recurrent[i])} r="5" fill="none" stroke={ink} strokeWidth="2" /></g>)}</Panel>
  </Drawing>;
}

// Two memories see the same events; only their gates differ.
export function StateSelectionDrawing({
  settings,
  trace,
  selected
}) {
  const top = 122, height = 220, steps = trace.length;
  const slot = i => left + (i + .5) * (right - left) / steps;
  const at = value => top + height * (10 - value) / 20;
  const marker = (i, value, x = slot(i), y = at(value)) => settings.marked[i] ? <path d={`M ${x},${y - 7} L ${x + 7},${y} L ${x},${y + 7} L ${x - 7},${y} Z`} fill={input} /> : <circle cx={x} cy={y} r="5" fill="#0a0a0a" stroke={input} strokeWidth="1.5" />;
  return <Drawing name="selection-over-time" height={386} label={`${steps} events. With a gate chosen per event the memory ends at ${number(trace.at(-1).state, 3)}; with one fixed gate it ends at ${number(trace.at(-1).fixed, 3)}. The latest marked value is ${trace.at(-1).target === null ? 'not there yet' : number(trace.at(-1).target)}.`}>
    <path d="M 21,11 L 28,18 L 21,25 L 14,18 Z" fill={input} /><Label x={40} y={23} role="input">marked event</Label>
    <circle cx="201" cy="18" r="5" fill="none" stroke={input} strokeWidth="1.5" /><Label x={216} y={23} role="input">distraction</Label>
    <line x1="12" x2="34" y1="44" y2="44" stroke={target} strokeWidth="4" strokeOpacity=".7" /><text x="40" y="49" fill={target} fontSize="14">latest marked value</text>
    <line x1="12" x2="34" y1="70" y2="70" stroke={computed} strokeWidth="2.5" /><Label x={40} y={75} role="computed">memory, gate per event</Label>
    <line x1="12" x2="34" y1="96" y2="96" stroke={ink} strokeWidth="2" strokeDasharray="5 3" /><Label x={40} y={101}>memory, one fixed gate</Label>
    <path d={`M ${left},${top} V ${top + height}`} stroke={wire} fill="none" /><line x1={left} x2={right} y1={at(0)} y2={at(0)} stroke={wire} />
    {[10, 0, -10].map(value => <Label key={value} x={left - 6} y={at(value) + 5} anchor="end" size={13}>{number(value)}</Label>)}
    {trace.map((row, i) => row.target !== null && <line key={i} x1={slot(i - .5)} x2={slot(i + .5)} y1={at(row.target)} y2={at(row.target)} stroke={target} strokeWidth="5" strokeOpacity=".55" />)}
    {trail(trace.map((row, i) => [slot(i), at(row.state)]), undefined, computed)}
    {trail(trace.map((row, i) => [slot(i), at(row.fixed)]), '5 3', ink)}
    {trace.map((row, i) => <g key={i}><circle cx={slot(i)} cy={at(row.state)} r="4" fill={computed} /><rect x={slot(i) - 3} y={at(row.fixed) - 3} width="6" height="6" fill={ink} />{marker(i, row.input)}
      {(steps <= 8 || i % 3 === 0) && <Label x={slot(i)} y={top + height + 24} anchor="middle" size={13}>{i}</Label>}</g>)}
    {selected !== undefined && <path d={`M ${slot(selected) - 9},${top + height + 30} h 18`} stroke={ink} strokeWidth="3" />}
    <Label x={left - 6} y={top + height + 24} anchor="end" size={13}>event</Label>
  </Drawing>;
}
