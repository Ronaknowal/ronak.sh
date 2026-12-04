import { useId, useState } from "react";
import { Investigation, Stepper } from "./LessonInvestigation.jsx";
import { arrayMovementTrace, textModel, hashTrace } from "../../data/array-map-foundations-model";
import { Arrow, Markers } from "./ArrayMapFigures.jsx";
import './array-map-figures.css';

export function ArrayMovementLab() {
  const uid = useId(),
    [operation, setOperation] = useState('insert'),
    [full, setFull] = useState(false),
    [step, setStep] = useState(0);
  const trace = arrayMovementTrace(operation, full),
    s = trace[step],
    newY = s.oldCells ? 147 : 92;
  const cellX = i => 26 + i * 50;
  const row = (cells, y, old = false) => cells.map((value, i) => {
    const active = !old && s.to === i;
    return <g key={i}>
      <rect x={cellX(i)} y={y} width="46" height="43" className={`am-slot${active ? ' is-active' : value === null ? ' is-spare' : ''}`} />
      <text x={cellX(i) + 23} y={y + 28} textAnchor="middle" className={`t17 is-bold${active ? ' is-amber' : value === null ? ' is-dim' : ''}`}>{value ?? '·'}</text>
      <text x={cellX(i) + 23} y={y + 61} textAnchor="middle" className="t14 is-dim">{i}</text>
    </g>;
  });
  const reset = () => setStep(0);
  return <Investigation id="array-movement" kicker="Logical length and allocated capacity" title="Why can inserting one item move several others?">
    <svg className="am-svg" viewBox={`0 0 360 ${s.oldCells ? 230 : 180}`} role="img" aria-label={`Backing cells ${s.cells.map(v => v ?? 'unused').join(', ')}; ${s.writes} element writes${s.oldCells ? '; original storage remains during copying' : ''}`}>
      <Markers id={uid} />
      {s.oldCells && <><text x="26" y="20" className="t14 is-dim">Old backing array · still holds the sequence</text>{row(s.oldCells, 33, true)}</>}
      <text x={s.oldCells ? 226 : 26} y={s.oldCells ? 136 : 21} className="t14 is-dim">{s.oldCells ? 'New backing array' : 'Backing array'}</text>{row(s.cells, newY)}
      {s.from !== null && s.to !== null && <Arrow id={uid} hue="amber" d={s.oldCells ? `M${cellX(s.from) + 23} 98 C${cellX(s.from) + 23} 114,${cellX(s.to) + 23} 119,${cellX(s.to) + 23} 143` : `M${cellX(s.from) + 23} ${newY - 4} C${cellX(s.from) + 23} ${newY - 55},${cellX(s.to) + 23} ${newY - 55},${cellX(s.to) + 23} ${newY - 4}`} />}
    </svg>
    <p className="am-readout">Logical length {s.length} · backing capacity {s.capacity} · element writes {s.writes}</p>
    <p className="nt-feedback" aria-live="polite">{s.note}</p>
    <Stepper step={step} count={trace.length} setStep={setStep} />
    <div className="am-controls"><label>Sequence operation<select value={operation} onChange={e => {
          setOperation(e.target.value);
          reset();
        }}><option value="front">Insert X at index 0</option><option value="insert">Insert X at index 1</option><option value="append">Append X at index 3</option><option value="delete">Delete B at index 1</option></select></label><label>Starting capacity<select value={String(full)} onChange={e => {
          setFull(e.target.value === 'true');
          reset();
        }}><option value="false">4 slots · one spare</option><option value="true">3 slots · full</option></select></label></div>
  </Investigation>;
}

const UNIT_HUES = ['amber', 'blue', 'violet', 'rose', 'cream'];
const isCombining = char => /\p{M}/u.test(char);
/** Every code point bracketed to its UTF-8 bytes at once, under the characters a reader sees. */
function TextUnitsDrawing({ model }) {
  const n = model.bytes.length, gap = 4, bw = (344 - gap * (n - 1)) / n;
  const bx = i => 8 + i * (bw + gap);
  const span = (start, count) => [bx(start), bx(start + count - 1) + bw];
  const graphemes = [];
  model.units.forEach(unit => {
    if (isCombining(unit.char) && graphemes.length) graphemes.at(-1).units.push(unit);
    else graphemes.push({ units: [unit] });
  });
  return <svg className="am-svg" viewBox="0 0 360 226" role="img" aria-label={`${graphemes.length} visible character${graphemes.length === 1 ? '' : 's'}, ${model.length} code point${model.length === 1 ? '' : 's'} and ${n} UTF-8 byte${n === 1 ? '' : 's'}. ${model.units.map(u => `${u.code} uses byte${u.bytes.length === 1 ? '' : 's'} ${u.bytes.map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}`).join('; ')}.`}>
    <text x="8" y="14" className="t14 is-dim">What you see · {graphemes.length} character{graphemes.length === 1 ? '' : 's'}</text>
    {graphemes.map((g, i) => {
      const first = g.units[0], last = g.units.at(-1), [x0, x1] = span(first.byteOffset, last.byteOffset + last.bytes.length - first.byteOffset);
      return <g key={i}><rect x={x0} y="20" width={x1 - x0} height="36" className="am-slot" /><text x={(x0 + x1) / 2} y="45" textAnchor="middle" className="t20">{g.units.map(u => u.char).join('')}</text></g>;
    })}
    <text x="8" y="76" className="t14 is-dim">Code points · len = {model.length} · index 0 to {model.length - 1}</text>
    {model.units.map((u, i) => {
      const hue = UNIT_HUES[i % UNIT_HUES.length], [x0, x1] = span(u.byteOffset, u.bytes.length), cx = (x0 + x1) / 2;
      return <g key={i}>
        <rect x={x0} y="82" width={x1 - x0} height="50" className={`am-slot hue-${hue === 'cream' ? 'sand' : hue}`} />
        <text x={cx} y="104" textAnchor="middle" className={`t18 is-${hue === 'cream' ? 'sand' : hue}`}>{u.code === 'U+0301' ? '◌́' : u.char}</text>
        <text x={cx} y="124" textAnchor="middle" className="t13 am-mono is-dim">{u.code}</text>
        <path d={`M${cx} 134 V142 M${x0 + 3} 152 V145 H${x1 - 3} V152`} className={`am-line is-${hue === 'cream' ? 'sand' : hue}`} />
      </g>;
    })}
    {model.units.map((u, i) => {
      const hue = UNIT_HUES[i % UNIT_HUES.length];
      return u.bytes.map((byte, k) => {
        const index = u.byteOffset + k, x = bx(index);
        return <g key={`${i}-${k}`}>
          <rect x={x} y="156" width={bw} height="44" className={`am-slot hue-${hue === 'cream' ? 'sand' : hue}`} />
          <text x={x + bw / 2} y="176" textAnchor="middle" className="t16 am-mono">{byte.toString(16).toUpperCase().padStart(2, '0')}</text>
          <text x={x + bw / 2} y="194" textAnchor="middle" className="t13 is-dim">byte {index}</text>
        </g>;
      });
    })}
    <text x="8" y="220" className="t14 is-dim">UTF-8 bytes · {n} in total</text>
  </svg>;
}

export function TextUnitsLab() {
  const [kind, setKind] = useState('decomposed'),
    [normalize, setNormalize] = useState(false);
  const m = textModel(kind, normalize);
  return <Investigation id="text-units" kicker="Visible text, code points and encoded bytes" title="Can two identical-looking names have different lengths?">
    <TextUnitsDrawing model={m} />
    <p className="am-readout" aria-live="polite">{m.original} → {m.text}: {m.length} code point{m.length === 1 ? '' : 's'} · {m.bytes.length} UTF-8 byte{m.bytes.length === 1 ? '' : 's'} · {m.changed ? 'a different code-point sequence from the input' : 'the same code-point sequence as the input'}</p>
    <div className="am-controls"><label>Text sample<select value={kind} onChange={e => setKind(e.target.value)}><option value="ascii">cat · ASCII</option><option value="composed">café · one é</option><option value="decomposed">café · e + accent</option><option value="emoji">🙂 · emoji</option></select></label><label>Text operation<select value={String(normalize)} onChange={e => setNormalize(e.target.value === 'true')}><option value="false">Keep code points</option><option value="true">NFC normalize</option></select></label></div>
    <p className="am-note">The dotted circle only makes the combining accent visible on its own; it is not an extra code point. Byte numbers are offsets in the encoded bytes, so the string index and the byte offset of the same code point can differ.</p>
  </Investigation>;
}

const KEY_HUE = { 10: 'blue', 14: 'violet', 18: 'amber', 22: 'cream' };
const hueText = hue => hue === 'cream' ? 'sand' : hue;
/** Key → hash → bucket index → chain of entries, with each comparison written beside its entry. */
function HashTableDrawing({ s, capacity }) {
  const id = useId();
  const rowH = 64, top = 70, rowY = b => top + b * rowH, entryX = i => 102 + i * 90;
  const keyHue = KEY_HUE[s.key];
  const slotCy = rowY(s.bucket) + 20;
  return <svg className="am-svg" viewBox={`0 0 362 ${top + capacity * rowH}`} role="img" aria-label={`Key ${s.key}, ${s.key} mod ${capacity} = ${s.bucket}. ${s.buckets.map((bucket, b) => `Bucket ${b}: ${bucket.length ? bucket.map(e => `${e.key} → ${e.value}`).join(', then ') : 'empty'}`).join('. ')}. ${s.comparisons} key comparison${s.comparisons === 1 ? '' : 's'} so far.`}>
    <Markers id={id} />
    <rect x="8" y="8" width="66" height="36" className={`am-slot hue-${hueText(keyHue)}`} />
    <text x="41" y="32" textAnchor="middle" className={`t16 is-bold is-${hueText(keyHue)}`}>key {s.key}</text>
    <Arrow id={id} d="M76 26 H96" />
    <rect x="100" y="8" width="200" height="36" className="am-slot" />
    <text x="200" y="32" textAnchor="middle" className="t16">hash: {s.key} mod {capacity} = <tspan className="is-amber is-bold">{s.bucket}</tspan></text>
    <Arrow id={id} hue="amber" d={`M120 44 V58 H12 V${slotCy} H22`} />
    {s.buckets.map((bucket, b) => {
      const y = rowY(b), active = b === s.bucket;
      return <g key={b}>
        <rect x="26" y={y} width="58" height="40" className={`am-slot${active ? ' is-active' : ''}`} />
        <text x="55" y={y + 26} textAnchor="middle" className={`t16${active ? ' is-amber is-bold' : ' is-dim'}`}>[{b}]</text>
        {bucket.length ? <Arrow id={id} d={`M84 ${y + 20} H100`} /> : <text x="98" y={y + 26} className="t14 is-dim">empty</text>}
        {bucket.map((entry, i) => {
          const x = entryX(i), hue = hueText(KEY_HUE[entry.key]);
          const compared = active && i < s.comparisons, current = active && i === s.comparisons - 1;
          const equal = entry.key === s.key;
          return <g key={entry.key}>
            {i > 0 && <Arrow id={id} d={`M${x - 20} ${y + 20} H${x - 2}`} />}
            <rect x={x} y={y} width="70" height="40" className={`am-slot hue-${hue}${current ? ' is-active' : ''}`} />
            <text x={x + 35} y={y + 26} textAnchor="middle" className="t15"><tspan className={`is-${hue} is-bold`}>{entry.key}</tspan> → {entry.value}</text>
            {compared && <text x={x + 35} y={y + 58} textAnchor="middle" className={`t14${equal ? ' is-amber is-bold' : ' is-dim'}`}>{entry.key} {equal ? '=' : '≠'} {s.key}{equal ? ' ✓' : ''}</text>}
          </g>;
        })}
      </g>;
    })}
  </svg>;
}

export function HashBucketLab() {
  const [key, setKey] = useState(18),
    [capacity, setCapacity] = useState(4),
    [step, setStep] = useState(0);
  const trace = hashTrace(key, capacity, 'get'),
    s = trace[step];
  return <Investigation id="hash-buckets" kicker="Hash narrows, equality decides" title="What stops a collision from returning the wrong value?">
    <HashTableDrawing s={s} capacity={capacity} />
    <p className="am-readout">Key comparisons: {s.comparisons} · result: {s.result === null ? '—' : s.result}</p>
    <p className="nt-feedback" aria-live="polite">{s.note}</p>
    <Stepper step={step} count={trace.length} setStep={setStep} />
    <div className="am-controls"><label>Look up key<select value={key} onChange={e => {
          setKey(Number(e.target.value));
          setStep(0);
        }}>{[10, 14, 18, 22].map(k => <option key={k}>{k}</option>)}</select></label><label>Bucket count<select value={capacity} onChange={e => {
          setCapacity(Number(e.target.value));
          setStep(0);
        }}><option>4</option><option>5</option></select></label></div>
  </Investigation>;
}
