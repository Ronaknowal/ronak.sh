import { useId } from 'react';
import './hashing-amortized-labs.css';

/* Drawing vocabulary for this lesson: see the header of hashing-amortized-labs.css. */
export const KEY_HUE = { 1: 'blue', 9: 'rose', 17: 'violet', 25: 'cream' };
export const hueOf = key => KEY_HUE[key] ?? 'sand';
const MARK = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0', rose: '#ee9f8d', violet: '#c6b0f0', cream: '#f1e6cc', faint: '#6f6552' };

/** Arrowheads in every hue, plus the hatch used for DELETED slots. */
export function Defs({ id }) {
  return <defs>
    {Object.entries(MARK).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}
    <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#1d1a15" /><line x1="0" y1="0" x2="0" y2="7" stroke="#6f6552" strokeWidth="3" /></pattern>
  </defs>;
}

/** A drawn reference. hue picks the stroke and head; kind 'new', 'old' or 'order' changes the dash. */
export function Arrow({ id, d, hue = 'sand', kind = '' }) {
  const head = kind === 'old' || kind === 'order' ? 'faint' : kind === 'new' ? 'amber' : hue;
  const cls = kind ? ` is-${kind}` : hue === 'sand' ? '' : ` is-${hue}`;
  return <path d={d} className={`hs-line${cls}`} markerEnd={`url(#${id}-${head})`} />;
}

/** ⊥ drawn as strokes, centred on (cx, cy): None, or an EMPTY slot. */
export function NoneMark({ cx, cy, size = 7, amber = false }) {
  return <path d={`M${cx} ${cy - size} V${cy + size * .75} M${cx - size} ${cy + size * .75} H${cx + size}`} className={`hs-none${amber ? ' is-amber' : ''}`} />;
}

/** × drawn as strokes, centred on (cx, cy): a replaced reference. */
export function Strike({ cx, cy, size = 6 }) {
  return <path d={`M${cx - size} ${cy - size} L${cx + size} ${cy + size} M${cx + size} ${cy - size} L${cx - size} ${cy + size}`} className="hs-strike" />;
}

/** A chain node [key | next]. next is 'dot' (a reference leaves here) or 'none' (⊥). */
export function NodeBox({ x, y, w = 76, h = 26, label, hue = 'sand', next = 'dot', active = false, size = 't15' }) {
  const half = w / 2;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" className={`hs-slot hue-${hue}${active ? ' is-active' : ''}`} />
    <path d={`M${x + half} ${y + 4} V${y + h - 4}`} className="hs-divider" />
    <text x={x + half / 2} y={y + h / 2 + 5} textAnchor="middle" className={`${size} is-bold is-${hue}`}>{label}</text>
    {next === 'dot' ? <circle cx={x + half * 1.5} cy={y + h / 2} r="4" className="hs-dot" /> : <NoneMark cx={x + half * 1.5} cy={y + h / 2 - 1} size={Math.min(7, h / 4)} />}
  </g>;
}

/** §2: the same colliding keys under separate chaining and under linear probing. */
export function CollisionLayoutFigure() {
  const id = useId();
  const keys = [1, 9, 17];
  const rowY = b => 58 + b * 32;
  const nodeX = [100, 186, 272];
  const slotX = i => 8 + i * 43;
  const placed = { 1: 1, 2: 9, 3: 17 };
  return <figure className="hs-figure">
    <p className="hs-panel-title">Separate chaining: one bucket holds a chain of candidates</p>
    <svg className="hs-svg" viewBox="0 0 360 314" role="img" aria-label="Keys 1, 9 and 17 each pass through the hash box k mod 8, which gives 1 for all three. An amber arrow leads to bucket 1 of a column of eight buckets numbered 0 to 7. Bucket 1 points to a chain of three nodes: key 1, then key 9, then key 17, whose next field is None. Every other bucket holds None.">
      <Defs id={id} />
      {keys.map((key, i) => <g key={key}>
        <rect x={8 + i * 38} y="6" width="32" height="28" rx="3" className={`hs-slot hue-${hueOf(key)}`} />
        <text x={24 + i * 38} y="26" textAnchor="middle" className={`t16 is-bold is-${hueOf(key)}`}>{key}</text>
      </g>)}
      <Arrow id={id} d="M118 20 H134" />
      <rect x="138" y="6" width="150" height="28" rx="3" className="hs-slot" />
      <text x="213" y="26" textAnchor="middle" className="t16">k mod 8 = <tspan className="is-amber is-bold">1</tspan></text>
      <Arrow id={id} hue="amber" d={`M152 34 V46 H12 V${rowY(1) + 13} H24`} />
      {Array.from({ length: 8 }, (_, b) => {
        const y = rowY(b), active = b === 1;
        return <g key={b}>
          <rect x="26" y={y} width="50" height="26" className={`hs-slot${active ? ' is-active' : ''}`} />
          <text x="51" y={y + 18} textAnchor="middle" className={`t15${active ? ' is-amber is-bold' : ' is-dim'}`}>[{b}]</text>
          {!active && <NoneMark cx={96} cy={y + 13} />}
          {b === 0 && <text x="114" y={y + 18} className="t14 is-dim">⊥ = no entry (None)</text>}
        </g>;
      })}
      <Arrow id={id} d={`M76 ${rowY(1) + 13} H96`} />
      {keys.map((key, i) => <g key={key}>
        <NodeBox x={nodeX[i]} y={rowY(1)} label={key} hue={hueOf(key)} next={i < 2 ? 'dot' : 'none'} />
        {i < 2 && <Arrow id={id} d={`M${nodeX[i] + 57} ${rowY(1) + 13} H${nodeX[i + 1] - 1}`} />}
      </g>)}
    </svg>
    <p className="hs-panel-title">Linear probing: the same keys take neighbouring slots</p>
    <svg className="hs-svg" viewBox="0 0 360 190" role="img" aria-label="An eight-slot array, slots 0 to 7. An amber tag marks home 1. Key 1 sits in slot 1. Key 9 finds slot 1 taken and steps on once to slot 2. Key 17 finds slots 1 and 2 taken and steps on twice to slot 3. The other slots are EMPTY, drawn as None. A bracket under slots 1 to 3 marks the cluster.">
      <Defs id={id + 'p'} />
      <g className="hs-tag"><rect x="39" y="6" width="64" height="22" rx="3" /><text x="71" y="22" textAnchor="middle" className="t14 is-bold">home 1</text></g>
      <Arrow id={id + 'p'} hue="amber" d="M71 28 V89" />
      <Arrow id={id + 'p'} hue="rose" d="M82 92 Q95 70 108 91" />
      <Arrow id={id + 'p'} hue="violet" d="M78 92 Q95 48 112 91" />
      <Arrow id={id + 'p'} hue="violet" d="M118 92 Q137 48 155 91" />
      <text x="166" y="60" className="t14 is-violet">17 steps on to slot 3</text>
      <text x="166" y="82" className="t14 is-rose">9 steps on to slot 2</text>
      {Array.from({ length: 8 }, (_, i) => {
        const key = placed[i], x = slotX(i);
        return <g key={i}>
          <rect x={x} y="92" width="40" height="40" className={`hs-slot${key ? ` hue-${hueOf(key)}` : ''}`} />
          {key ? <text x={x + 20} y="118" textAnchor="middle" className={`t17 is-bold is-${hueOf(key)}`}>{key}</text> : <NoneMark cx={x + 20} cy={112} />}
          <text x={x + 20} y="150" textAnchor="middle" className="t14 is-dim">{i}</text>
        </g>;
      })}
      <path d="M51 157 V164 H177 V157" className="hs-line" />
      <text x="114" y="182" textAnchor="middle" className="t14">cluster</text>
    </svg>
  </figure>;
}

/** §4: rebuild places each key by its new home; copying old positions strands keys behind EMPTY. */
export function RehashLocationsFigure() {
  const id = useId();
  const oldX = i => 6 + i * 44, oldCx = i => oldX(i) + 20;
  const newX = j => 6 + j * 22, newCx = j => newX(j) + 10;
  const oldSlots = { 1: 1, 2: 9, 3: 17, 4: 25 };
  const rebuilt = { 1: 1, 2: 17, 9: 9, 10: 25 };
  const moves = [[1, 1, 1], [2, 9, 9], [3, 2, 17], [4, 10, 25]];
  const newRow = (contents, y, h, mark = {}) => Array.from({ length: 16 }, (_, j) => {
    const key = contents[j], x = newX(j), cls = mark[j] || (key ? ` hue-${hueOf(key)}` : '');
    return <g key={j}>
      <rect x={x} y={y} width="20" height={h} className={`hs-slot${cls}`} />
      {key ? <text x={x + 10} y={y + h / 2 + 5} textAnchor="middle" className={`t14 is-bold is-${hueOf(key)}`}>{key}</text> : <NoneMark cx={x + 10} cy={y + h / 2 - 1} size={5} amber={mark[j] === ' is-active'} />}
    </g>;
  });
  return <figure className="hs-figure">
    <p className="hs-panel-title">Rebuild: place every key again by its home modulo 16</p>
    <svg className="hs-svg" viewBox="0 0 360 192" role="img" aria-label="Top: the old eight-slot table holds 1, 9, 17 and 25 in slots 1 to 4. Bottom: the new sixteen-slot table. Arrows show where each key is placed: 1 to slot 1 and 9 to slot 9, their new homes; 17 to slot 2 and 25 to slot 10, each one step past its taken home, shown by a small arc.">
      <Defs id={id} />
      <text x="6" y="14" className="t14 is-dim">capacity 8</text>
      {Array.from({ length: 8 }, (_, i) => {
        const key = oldSlots[i], x = oldX(i);
        return <g key={i}>
          <text x={x + 20} y="38" textAnchor="middle" className="t14 is-dim">{i}</text>
          <rect x={x} y="43" width="40" height="36" className={`hs-slot${key ? ` hue-${hueOf(key)}` : ''}`} />
          {key ? <text x={x + 20} y="67" textAnchor="middle" className={`t16 is-bold is-${hueOf(key)}`}>{key}</text> : <NoneMark cx={x + 20} cy={60} />}
        </g>;
      })}
      {moves.map(([from, to, key]) => <Arrow key={key} id={id} hue={hueOf(key)} d={`M${oldCx(from)} 80 L${newCx(to)} 121`} />)}
      <text x="354" y="114" textAnchor="end" className="t14 is-dim">capacity 16</text>
      {newRow(rebuilt, 124, 30)}
      <Arrow id={id} hue="violet" d={`M${newCx(1)} 155 Q${newCx(1) + 11} 172 ${newCx(2)} 157`} />
      <Arrow id={id} hue="cream" d={`M${newCx(9)} 155 Q${newCx(9) + 11} 172 ${newCx(10)} 157`} />
      {Array.from({ length: 16 }, (_, j) => <text key={j} x={newCx(j)} y="186" textAnchor="middle" className="t14 is-dim">{j}</text>)}
    </svg>
    <p className="hs-panel-title">Wrong: copy the old positions into the larger array</p>
    <svg className="hs-svg" viewBox="0 0 360 132" role="img" aria-label="The sixteen-slot table with 1, 9, 17 and 25 copied into slots 1 to 4 unchanged. A lookup for 9 starts at its new home, slot 9, which is EMPTY, so the lookup stops there. Keys 9 and 25 are stranded: both have home 9 now, but sit in slots 2 and 4.">
      <Defs id={id + 'c'} />
      <g className="hs-tag"><rect x={newCx(9) - 92} y="4" width="184" height="22" rx="3" /><text x={newCx(9)} y="20" textAnchor="middle" className="t14 is-bold">get 9 starts at home 9</text></g>
      <Arrow id={id + 'c'} hue="amber" d={`M${newCx(9)} 26 V47`} />
      {newRow(oldSlots, 50, 30, { 2: ' is-wrong', 4: ' is-wrong', 9: ' is-active' })}
      {Array.from({ length: 16 }, (_, j) => <text key={j} x={newCx(j)} y="98" textAnchor="middle" className="t14 is-dim">{j}</text>)}
      <text x={newCx(9)} y="122" textAnchor="middle" className="t14 is-amber is-bold">EMPTY: lookup stops</text>
      <text x={newCx(3)} y="122" textAnchor="middle" className="t14 is-rose">9, 25 stranded</text>
    </svg>
  </figure>;
}

const RANDOM_AXIS = [4, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 2, 4];
const SEQUENCE_AXIS = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
function AxisPlot({ id, values, maximum, ticks, guide, guideLabel, first, last, label }) {
  const base = 126, unit = 96 / maximum, x = i => 38 + i * 19.5;
  return <svg className="hs-svg" viewBox="0 0 360 152" role="img" aria-label={label}>
    <Defs id={id} />
    <path d="M34 26 V126 H354" className="hs-axis" />
    {ticks.map(tick => <text key={tick} x="28" y={base - tick * unit + 4} textAnchor="end" className="t14 is-dim">{tick}</text>)}
    {values.map((value, i) => <rect key={i} x={x(i)} y={base - value * unit} width="15" height={value * unit} className="hs-bar is-done" />)}
    <path d={`M34 ${base - guide * unit} H354`} className="hs-guide" />
    <text x="216" y={base - guide * unit - 7} className="t14 is-blue">{guideLabel}</text>
    <text x={x(0) + 7} y="146" textAnchor="middle" className="t14 is-dim">{first}</text>
    <text x="354" y="146" textAnchor="end" className="t14 is-dim">{last}</text>
  </svg>;
}

/** §5: expectation averages across hash choices; amortization sums along one operation sequence. */
export function HashCostAxesFigure() {
  const id = useId();
  return <figure className="hs-figure">
    <p className="hs-panel-title">Across hash choices: one fixed query, many possible functions</p>
    <AxisPlot id={id + 'r'} values={RANDOM_AXIS} maximum={4} ticks={[0, 2, 4]} guide={1.625} guideLabel="mean 1.625" first="a = 1" last="a = 16" label="Bars for sixteen hash choices, a equals 1 to 16 with b equal to 0, show the candidate-bucket length of query 9 among keys 1, 5, 9 and 13: 4, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 2, 4. A dashed blue line marks their mean, 1.625." />
    <p className="hs-caption">Candidate-bucket length of query 9 among keys 1, 5, 9 and 13, under 16 of the hash choices from section 5's family (b = 0). The keys and query never change; only the function does.</p>
    <p className="hs-panel-title">Across an operation sequence: one fixed run of updates</p>
    <AxisPlot id={id + 's'} values={SEQUENCE_AXIS} maximum={9} ticks={[0, 3, 9]} guide={3} guideLabel="3 per append" first="op 1" last="op 16" label="Bars for sixteen appends to a doubling array that starts with one slot: costs 1, 2, 3, 1, 5, 1, 1, 1, 9, then 1 seven times. A dashed blue line marks a charge of 3 per append." />
    <p className="hs-caption">Counted work of 16 appends to a doubling array that starts with one slot (section 6). The spikes are resizes; the dashed line is a flat charge of 3 per append.</p>
  </figure>;
}
