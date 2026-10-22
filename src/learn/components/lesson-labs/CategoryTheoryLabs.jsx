import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider, flowNumber } from './LessonFlow.jsx';
import { Arrow, CtFigure, Dot, ObjectBox, Region, Tag, ink, useMarkers } from './CategoryTheoryDrawingKit.jsx';
import {
  adjunctionSnapshot, adjunctionSources, compositionSnapshot, naturalitySnapshot, productSnapshot,
  schemaSnapshot, stochasticCopySnapshot, tangentSnapshot
} from '../../data/category-theory-models.js';
import './category-theory-labs.css';

const fmt = value => flowNumber(value, 4);
const listText = values => values.length ? `[${values.join(', ')}]` : '[ ]';
function Reset({ onClick }) {
  return <button type="button" onClick={onClick}>Reset</button>;
}

// L1 with drawing C01: follow one element through f, g and h.
export function CompositionLab() {
  const [input, setInput] = useState(0);
  const result = compositionSnapshot(input);
  const m = useMarkers();
  const xs = [40, 140, 240, 340];
  const y = value => 64 + value * 54;
  return <FlowLab id="L1" label="Follow one element through three typed functions">
    <CtFigure id="C01" viewBox="0 0 380 222" maxWidth={500}
      label={`Four three-element sets A, B, C, D in columns, joined by the functions f, g and h. The traced element ${input} follows ${result.path.join(' to ')}.`}>
      {m.defs}
      {['A', 'B', 'C', 'D'].map((name, i) => <Tag key={name} x={xs[i]} y={24} tone="muted">{name}</Tag>)}
      {['f', 'g', 'h'].map((name, i) => <Tag key={name} x={(xs[i] + xs[i + 1]) / 2} y={24} size="small" tone="muted">{name}</Tag>)}
      {result.maps.flatMap((mapping, column) => mapping.map((target, source) => {
        const active = result.path[column] === source;
        return <Arrow key={`${column}-${source}`} from={[xs[column], y(source)]} to={[xs[column + 1], y(target)]}
          r1={14} r2={15} tone={active ? 'amber' : 'faint'} width={active ? 2.4 : 1.3} markers={m} />;
      }))}
      {xs.map((x, column) => [0, 1, 2].map(value => <Dot key={`${column}-${value}`} x={x} y={y(value)} r={14}
        label={String(value)} tone={result.path[column] === value ? 'amber' : 'pale'} />))}
    </CtFigure>
    <FlowControls>
      <FlowChoice label="Starting element in A" options={[[0, '0'], [1, '1'], [2, '2']]} value={input} onChange={setInput} />
      <Reset onClick={() => setInput(0)} />
    </FlowControls>
    <FlowReadout>Both h∘(g∘f) and (h∘g)∘f send <strong>{input}</strong> to <strong>{result.path[3]}</strong>, along {result.path.join(' → ')}. Over all three starting elements both groupings have the table <strong>({result.left.join(', ')})</strong>. Swapping the first two functions is a different question: g∘f = ({result.gf.join(', ')}) but f∘g = ({result.fg.join(', ')}).</FlowReadout>
  </FlowLab>;
}

// L2 with drawing C06: a schema category and its instance in finite sets.
export function SchemaFunctorLab() {
  const [sensor, setSensor] = useState(1);
  const [direct, setDirect] = useState([0, 1, 1]);
  const result = schemaSnapshot(sensor, direct);
  const m = useMarkers();
  const sy = i => 214 + i * 46;          // sensors s0, s1, s2
  const dy = i => [226, 306][i];         // devices d0, d1
  const ty = i => [226, 306][i];         // sites North, South (boxes)
  const siteLeft = 346;
  const viaDevice = result.composed[sensor];
  const shortcutBend = [-70, 150, 110][sensor]; // route each stored shortcut clear of the device column
  return <FlowLab id="L2" label="Check a schema instance against its path equation">
    <CtFigure id="C06" viewBox="0 0 440 372" maxWidth={560}
      label={`Top: the schema category with objects Sensor, Device and Site, arrows deviceOf and siteOf, and a direct arrow directSite. Bottom: its instance as sets of rows. Sensor ${result.sensors[sensor]} reaches ${result.sites[viaDevice]} through its device and ${result.sites[direct[sensor]]} by its stored shortcut.`}>
      {m.defs}
      <Region x={8} y={8} width={424} height={136} label="schema category" />
      <ObjectBox x={66} y={98} width={92} label="Sensor" />
      <ObjectBox x={220} y={98} width={92} label="Device" />
      <ObjectBox x={382} y={98} width={76} label="Site" />
      <Arrow from={[114, 98]} to={[172, 98]} label="deviceOf" labelOffset={36} markers={m} />
      <Arrow from={[268, 98]} to={[342, 98]} label="siteOf" labelOffset={36} markers={m} />
      <Arrow from={[66, 80]} to={[382, 80]} bend={-40} label="directSite" labelOffset={-8} markers={m} />
      <Region x={8} y={160} width={424} height={206} label="instance in finite sets" />
      {[66, 220, 382].map(x => <line key={x} x1={x} y1={116} x2={x} y2={160} stroke={ink.faint} strokeWidth="1.3" strokeDasharray="2 5" />)}
      {result.deviceOf.map((d, s) => <Arrow key={`d${s}`} from={[66, sy(s)]} to={[220, dy(d)]} r1={16} r2={16}
        tone={s === sensor ? 'amber' : 'faint'} width={s === sensor ? 2.2 : 1.2} markers={m} />)}
      {result.siteOf.map((t, d) => <Arrow key={`t${d}`} from={[220, dy(d)]} to={[siteLeft, ty(t)]} r1={16} r2={2}
        tone={d === result.deviceOf[sensor] ? 'amber' : 'faint'} width={d === result.deviceOf[sensor] ? 2.2 : 1.2} markers={m} />)}
      <Arrow from={[66, sy(sensor)]} to={[siteLeft, ty(direct[sensor]) + (shortcutBend > 0 ? 10 : -10)]} r1={16} r2={2} bend={shortcutBend}
        tone="cyan" style="dashed" width={2} markers={m} />
      {result.sensors.map((name, i) => <g key={name} role="button" tabIndex={0} aria-pressed={sensor === i}
        aria-label={`Select sensor ${name}`} className="ct-hit" onClick={() => setSensor(i)}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSensor(i); } }}>
        <Dot x={66} y={sy(i)} r={15} label={name} tone={sensor === i ? 'amber' : 'pale'} />
      </g>)}
      {result.devices.map((name, i) => <Dot key={name} x={220} y={dy(i)} r={15} label={name} tone={result.deviceOf[sensor] === i ? 'amber' : 'pale'} />)}
      {result.sites.map((name, i) => <ObjectBox key={name} x={siteLeft + 36} y={ty(i)} width={72} height={30} label={name}
        tone={viaDevice === i ? 'amber' : 'pale'} />)}
    </CtFigure>
    <FlowControls>
      <FlowChoice label={`Stored directSite for ${result.sensors[sensor]}`} options={[[0, 'North'], [1, 'South']]}
        value={direct[sensor]} onChange={value => setDirect(old => old.map((site, i) => i === sensor ? value : site))} />
      <Reset onClick={() => { setSensor(1); setDirect([0, 1, 1]); }} />
    </FlowControls>
    <FlowReadout>Select a sensor on the drawing. {result.sensors[sensor]}: through its device (amber) it reaches <strong>{result.sites[viaDevice]}</strong>; its stored shortcut (cyan, dashed) says <strong>{result.sites[direct[sensor]]}</strong>. {result.violations.length
      ? <>The equation directSite = siteOf ∘ deviceOf fails at <strong>{result.violations.map(i => result.sensors[i]).join(', ')}</strong>, so this data is not an instance of the schema.</>
      : <>Every sensor satisfies directSite = siteOf ∘ deviceOf, so this data, with identity lookups, is an instance of the schema.</>}</FlowReadout>
  </FlowLab>;
}

// L3 with drawing C08: the naturality square for List and the element map flip.
function Tokens({ x, y, values, tone = 'pale' }) {
  if (!values.length) return <Tag x={x} y={y + 5} tone="muted">[ ]</Tag>;
  const w = 26;
  const start = x - (values.length * w) / 2;
  return <g>{values.map((v, i) => <g key={i}>
    <rect x={start + i * w + 1} y={y - 13} width={w - 2} height={26} rx="4" fill="#171717" stroke={ink[tone]} strokeWidth="1.4" />
    <text x={start + i * w + w / 2} y={y + 5} textAnchor="middle" className="ct-label" fill={ink.text}>{v}</text>
  </g>)}</g>;
}
export function NaturalityLab() {
  const [operation, setOperation] = useState('reverse');
  const [listKey, setListKey] = useState('distinct');
  const result = naturalitySnapshot(listKey, operation);
  const m = useMarkers();
  const name = { reverse: 'reverse', sort: 'sort', length: 'length' }[operation];
  // Length lands in ℕ, so its outputs are numbers, not lists.
  const show = values => operation === 'length' ? `the number ${values[0]}` : listText(values);
  return <FlowLab id="L3" label="Go around the naturality square both ways">
    <CtFigure id="C08" viewBox="0 0 440 280" maxWidth={560}
      label={`Naturality square. Top left ${listText(result.values)}. Across the top, ${name}. Down the left, apply flip to every entry. Bottom right: convert then translate gives ${listText(result.convertThenTranslate)}; translate then convert gives ${listText(result.translateThenConvert)}.`}>
      {m.defs}
      <Tag x={92} y={22} tone="muted" size="small">List(A)</Tag>
      <Tag x={348} y={22} tone="muted" size="small">{operation === 'length' ? 'ℕ' : 'List(A)'}</Tag>
      <Tag x={92} y={272} tone="muted" size="small">List(B)</Tag>
      <Tag x={348} y={272} tone="muted" size="small">{operation === 'length' ? 'ℕ' : 'List(B)'}</Tag>
      <Tokens x={92} y={48} values={result.values} />
      <Tokens x={348} y={48} values={result.transformed} tone="amber" />
      <Tokens x={92} y={240} values={result.mapped} tone="cyan" />
      <Tokens x={348} y={196} values={result.convertThenTranslate} tone="amber" />
      <Tokens x={348} y={240} values={result.translateThenConvert} tone="cyan" />
      <Arrow from={[160, 48]} to={[276, 48]} tone="amber" label={`η_A = ${name}`} markers={m} />
      <Arrow from={[348, 66]} to={[348, 176]} tone="amber" label={operation === 'length' ? 'id' : 'map flip'} labelOffset={-38} markers={m} />
      <Arrow from={[92, 66]} to={[92, 222]} tone="cyan" style="dashed" label="map flip" labelOffset={38} markers={m} />
      <Arrow from={[160, 240]} to={[276, 240]} tone="cyan" style="dashed" label={`η_B = ${name}`} labelOffset={-11} markers={m} />
    </CtFigure>
    <FlowControls>
      <FlowChoice label="Proposed transformation η" options={[['reverse', 'Reverse'], ['sort', 'Sort'], ['length', 'Length']]} value={operation} onChange={setOperation} />
      <FlowChoice label="Input list" options={[['distinct', '[2, 0, 1]'], ['repeated', '[2, 0, 2, 1]'], ['constant', '[1, 1]'], ['empty', '[ ]']]} value={listKey} onChange={setListKey} />
      <Reset onClick={() => { setOperation('reverse'); setListKey('distinct'); }} />
    </FlowControls>
    <FlowReadout>Convert then translate (amber) gives <strong>{show(result.convertThenTranslate)}</strong>; translate then convert (cyan) gives <strong>{show(result.translateThenConvert)}</strong>. {result.agree
      ? 'They agree on this input. One agreeing square is evidence, not a proof for every list and every map.'
      : <>They disagree, so <strong>{name}</strong> is not natural: one failing square is a complete refutation.</>}</FlowReadout>
  </FlowLab>;
}

// L4 with drawing C11: does the candidate give exactly one mediator for every pair?
export function UniversalProductLab() {
  const [mode, setMode] = useState('complete');
  const [pair, setPair] = useState([0, 0]);
  const result = productSnapshot(mode, ...pair);
  const m = useMarkers();
  const cellX = column => 184 + column * 52;
  const cellY = row => 40 + row * 52;
  return <FlowLab id="L4" label="Count mediators into a product candidate">
    <CtFigure id="C11" viewBox="0 0 420 300" maxWidth={520}
      label={`Product cone. A one-point object Z at the bottom has arrows a and b to A and B. The candidate P above holds points arranged by their projections. For the pair (${pair.join(', ')}) there ${result.mediators.length === 1 ? 'is one mediator' : `are ${result.mediators.length} mediators`}.`}>
      {m.defs}
      <rect x={140} y={14} width={140} height={132} rx="8" fill="none" stroke={ink.faint} strokeWidth="1.3" />
      <Tag x={150} y={36} tone="muted" size="small" anchor="start">P</Tag>
      {[0, 1].map(r => [0, 1].map(c => {
        const here = result.points.filter(p => p.row === r && p.column === c);
        const chosen = pair[0] === r && pair[1] === c;
        return <g key={`${r}${c}`} role="button" tabIndex={0} className="ct-hit" aria-pressed={chosen}
          aria-label={`Ask for the pair (${r}, ${c})`} onClick={() => setPair([r, c])}
          onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setPair([r, c]); } }}>
          <rect x={cellX(c) - 24} y={cellY(r) - 2} width={48} height={48} rx="5" fill={chosen ? '#2c2517' : '#171717'}
            stroke={chosen ? ink.amber : ink.faint} strokeWidth="1.3" />
          {here.length ? here.map((p, i) => <Tag key={p.id} x={cellX(c)} y={cellY(r) + 18 + i * 16} size="small" tone={chosen ? 'amber' : 'text'}>{p.id}</Tag>)
            : <Tag x={cellX(c)} y={cellY(r) + 27} size="small" tone="muted">none</Tag>}
        </g>;
      }))}
      <ObjectBox x={60} y={210} width={70} label="A" />
      <ObjectBox x={360} y={210} width={70} label="B" />
      <ObjectBox x={210} y={276} width={70} label="Z = {•}" />
      <Arrow from={[140, 132]} to={[80, 192]} label="π_A" labelOffset={14} markers={m} />
      <Arrow from={[280, 132]} to={[340, 192]} label="π_B" labelOffset={-14} markers={m} />
      <Arrow from={[176, 270]} to={[90, 226]} label={`a = ${pair[0]}`} labelOffset={12} markers={m} />
      <Arrow from={[244, 270]} to={[330, 226]} label={`b = ${pair[1]}`} markers={m} />
      {result.mediators.map((p, i) => {
        // Enter the chosen cell from its outer side so the dotted mediator never crosses another cell.
        const side = pair[1] === 0 ? -1 : 1;
        const offset = (i - (result.mediators.length - 1) / 2) * 10;
        return <Arrow key={p.id} from={[210 + side * 12 + offset, 258]} to={[cellX(pair[1]) + side * 24, cellY(pair[0]) + 22 + offset]}
          bend={side * 70} tone="amber" style="dotted" markers={m} />;
      })}
    </CtFigure>
    <FlowControls>
      <FlowChoice label="Candidate object P" options={[['complete', 'All four pairs once'], ['missing', 'p00 removed'], ['duplicate', 'Extra q00']]} value={mode} onChange={setMode} />
      <Reset onClick={() => { setMode('complete'); setPair([0, 0]); }} />
    </FlowControls>
    <FlowReadout>Click a cell to ask for a pair. For ({pair.join(', ')}) there {result.mediators.length === 1 ? <>is <strong>one</strong> mediator</> : <>are <strong>{result.mediators.length}</strong> mediators</>}{result.mediators.length ? `: ${result.mediators.map(p => p.id).join(', ')}` : ''}. {result.universal
      ? 'Every pair has exactly one, so this candidate is a product.'
      : <>The pair (0, 0) has <strong>{result.counts[0][0]}</strong>, so this candidate is not a product{result.counts[0][0] === 0 ? ': existence fails' : ': uniqueness fails'}.</>}</FlowReadout>
  </FlowLab>;
}

// L5 with drawing C15: copy one draw, or draw twice?
function JointGrid({ x, y, joint, title }) {
  // Each cell: the probability as text in its top row, and as a bar of that height fraction below it.
  const w = 66;
  const h = 58;
  const bar = 22;
  return <g>
    <Tag x={x + w} y={y - 12} tone="muted" size="small">{title}</Tag>
    {joint.map((row, i) => row.map((p, j) => <g key={`${i}${j}`}>
      <rect x={x + j * w} y={y + i * h} width={w - 4} height={h - 4} fill="#171717" stroke={ink.faint} strokeWidth="1.2" />
      <rect x={x + j * w + 6} y={y + i * h + (h - 10) - bar * p} width={w - 16} height={bar * p} fill={ink.amber} opacity="0.8" />
      <Tag x={x + j * w + (w - 4) / 2} y={y + i * h + 21} size="small">{fmt(p)}</Tag>
    </g>))}
    <Tag x={x - 12} y={y + 32} size="small" tone="muted">0</Tag>
    <Tag x={x - 12} y={y + h + 32} size="small" tone="muted">1</Tag>
    <Tag x={x + (w - 4) / 2} y={y + 2 * h + 12} size="small" tone="muted">0</Tag>
    <Tag x={x + w + (w - 4) / 2} y={y + 2 * h + 12} size="small" tone="muted">1</Tag>
  </g>;
}
// The two wirings of C15, drawn from a left edge x0 and top y0.
function CopyWiring({ x0 = 0, y0 = 0 }) {
  return <g transform={`translate(${x0} ${y0})`}>
    <rect x={30} y={44} width={54} height={34} rx="4" fill="#171717" stroke={ink.pale} strokeWidth="1.6" />
    <Tag x={57} y={66}>coin</Tag>
    <line x1={84} y1={61} x2={120} y2={61} stroke={ink.pale} strokeWidth="1.8" />
    <circle cx={124} cy={61} r={5} fill={ink.pale} />
    <path d="M124 61C140 61 140 36 172 36" fill="none" stroke={ink.pale} strokeWidth="1.8" />
    <path d="M124 61C140 61 140 86 172 86" fill="none" stroke={ink.pale} strokeWidth="1.8" />
    <Tag x={120} y={110} size="small" tone="muted">copy node</Tag>
    <Tag x={180} y={40} size="small" anchor="start">bit</Tag>
    <Tag x={180} y={90} size="small" anchor="start">same bit</Tag>
  </g>;
}
function IndependentWiring({ x0 = 0, y0 = 0 }) {
  return <g transform={`translate(${x0} ${y0})`}>
    {[36, 86].map(y => <g key={y}>
      <rect x={0} y={y - 17} width={54} height={34} rx="4" fill="#171717" stroke={ink.pale} strokeWidth="1.6" />
      <Tag x={27} y={y + 5}>coin</Tag>
      <line x1={54} y1={y} x2={98} y2={y} stroke={ink.pale} strokeWidth="1.8" />
    </g>)}
    <Tag x={106} y={40} size="small" anchor="start">first</Tag>
    <Tag x={106} y={90} size="small" anchor="start">second</Tag>
  </g>;
}
export function StochasticCopyLab() {
  const [percent, setPercent] = useState(50);
  const result = stochasticCopySnapshot(percent);
  const m = useMarkers();
  // Narrow composition: each wiring directly above its own joint grid, the copy experiment first.
  const narrow = { viewBox: '0 0 250 600', maxWidth: '16em', children: <>
    <CopyWiring x0={-14} />
    <JointGrid x={60} y={154} joint={result.copied} title="joint after copying" />
    <IndependentWiring x0={56} y0={300} />
    <JointGrid x={60} y={454} joint={result.independent} title="two independent draws" />
  </> };
  return <FlowLab id="L5" label="Copy one random draw, or draw twice">
    <CtFigure id="C15" viewBox="0 0 440 290" maxWidth={560} narrow={narrow}
      label={`Left string diagram: one coin box feeds a copy node whose two output wires carry the same bit. Right: two coin boxes side by side. Under each, a two by two joint grid; with chance ${fmt(result.p)} of 1 the copied grid has diagonal ${fmt(result.copied[0][0])} and ${fmt(result.copied[1][1])}, the independent grid ${result.independent.flat().map(fmt).join(', ')}.`}>
      {m.defs}
      <CopyWiring />
      <IndependentWiring x0={262} />
      <JointGrid x={44} y={150} joint={result.copied} title="joint after copying" />
      <JointGrid x={276} y={150} joint={result.independent} title="two independent draws" />
    </CtFigure>
    <FlowControls>
      <FlowSlider name="Chance of a 1" value={percent} min={0} max={100} step={5} onChange={setPercent} format={value => `${value} %`} />
      <Reset onClick={() => setPercent(50)} />
    </FlowControls>
    <FlowReadout>In both grids each bit alone has chance <strong>{fmt(result.p)}</strong> of 1: rows and columns add to ({result.marginal.map(fmt).join(', ')}). The two bits disagree with probability <strong>0</strong> after copying and <strong>{fmt(result.independentDisagreement)}</strong> for independent draws. {result.deterministic ? 'At this deterministic endpoint the grids coincide.' : 'Equal marginals do not determine the joint distribution.'}</FlowReadout>
  </FlowLab>;
}

// L6 with the forward lanes of C16: where must g′ be evaluated?
export function TangentLab() {
  const [x, setX] = useState(0);
  const r = tangentSnapshot(x);
  const m = useMarkers();
  const xs = [106, 246, 386];
  return <FlowLab id="L6" label="Carry the point beside its tangent">
    <CtFigure id="C16f" viewBox="0 0 428 196" maxWidth={560}
      label={`Point lane ${fmt(r.input)}, ${fmt(r.intermediate)}, ${fmt(r.output)} and tangent lane 1, 1, ${fmt(r.tangentAfterG)}, for f(x) = x + 1 then g(y) = y squared.`}>
      {m.defs}
      {['x', 'f(x) = x + 1', 'g(f(x))'].map((name, i) => <Tag key={name} x={xs[i]} y={20} tone="muted" size="small">{name}</Tag>)}
      <Tag x={8} y={66} anchor="start" size="small" tone="muted">point</Tag>
      <Tag x={8} y={152} anchor="start" size="small" tone="muted">tangent</Tag>
      <Arrow from={[xs[0], 62]} to={[xs[1], 62]} r1={31} r2={31} label="f" markers={m} />
      <Arrow from={[xs[1], 62]} to={[xs[2], 62]} r1={31} r2={31} label="g" markers={m} />
      {[r.input, r.intermediate, r.output].map((v, i) => <Dot key={i} x={xs[i]} y={62} r={31} label={fmt(v)} />)}
      <Arrow from={[xs[0], 148]} to={[xs[1], 148]} r1={31} r2={31} tone="amber" label={`× f′(${fmt(r.input)}) = 1`} labelOffset={-40} markers={m} />
      <Arrow from={[xs[1], 148]} to={[xs[2], 148]} r1={31} r2={31} tone="amber" label={`× g′(${fmt(r.intermediate)}) = ${fmt(r.secondDerivative)}`} labelOffset={-40} markers={m} />
      {[1, r.tangentAfterF, r.tangentAfterG].map((v, i) => <Dot key={i} x={xs[i]} y={148} r={31} label={fmt(v)} tone="amber" />)}
      <line x1={xs[1]} y1={95} x2={xs[1]} y2={115} stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />
    </CtFigure>
    <FlowControls>
      <FlowSlider name="Input x" value={x} min={-3} max={3} step={0.5} onChange={setX} />
      <Reset onClick={() => setX(0)} />
    </FlowControls>
    <FlowReadout>The composite derivative at x = <strong>{fmt(x)}</strong> is f′(x)·g′(f(x)) = 1 · <strong>{fmt(r.secondDerivative)}</strong>. Evaluating g′ at x instead would give <strong>{fmt(r.wrongDerivative)}</strong>, which is wrong at every x because f(x) = x + 1 never equals x. The dotted line marks the saved point f(x) that the second step needs.</FlowReadout>
  </FlowLab>;
}

// L7 with drawing C18: image ⊣ preimage, by clicking elements.
export function ImagePreimageLab() {
  const [sourceMask, setSourceMask] = useState(2);
  const [targetMask, setTargetMask] = useState(10);
  const r = adjunctionSnapshot(sourceMask, targetMask);
  const m = useMarkers();
  const sy = i => 50 + i * 54;
  const ty = i => 50 + i * 54;
  const toggle = (setter, bit) => setter(old => old ^ (1 << bit));
  const key = (setter, bit) => event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(setter, bit); } };
  const names = list => `{${list.map(i => adjunctionSources[i]).join(', ')}}`;
  return <FlowLab id="L7" label="Compare a forward question with a backward filter">
    <CtFigure id="C18" viewBox="0 0 400 270" maxWidth={480}
      label={`Map f from a, b, c, d to 0, 1, 2, 3: a to 0, b and c to 1, d to 2; nothing reaches 3. Source subset S = ${names(r.source)}, target subset U = {${r.target.join(', ')}}.`}>
      {m.defs}
      <Tag x={90} y={20} tone="muted" size="small">click to choose S</Tag>
      <Tag x={310} y={20} tone="muted" size="small">click to choose U</Tag>
      {r.mapping.map((t, s) => <Arrow key={s} from={[90, sy(s)]} to={[310, ty(t)]} r1={18} r2={18}
        tone={r.source.includes(s) ? 'amber' : 'faint'} width={r.source.includes(s) ? 2.2 : 1.3} markers={m} />)}
      {adjunctionSources.map((name, s) => <g key={name} role="button" tabIndex={0} className="ct-hit" aria-pressed={r.source.includes(s)}
        aria-label={`Include source ${name} in S`} onClick={() => toggle(setSourceMask, s)} onKeyDown={key(setSourceMask, s)}>
        <Dot x={90} y={sy(s)} r={17} label={name} tone={r.source.includes(s) ? 'amber' : 'pale'} filled={r.source.includes(s)} />
        {r.preimage.includes(s) && <Tag x={40} y={sy(s) + 5} size="small" tone="cyan">in f⁻¹(U)</Tag>}
      </g>)}
      {[0, 1, 2, 3].map(t => <g key={t} role="button" tabIndex={0} className="ct-hit" aria-pressed={r.target.includes(t)}
        aria-label={`Include target ${t} in U`} onClick={() => toggle(setTargetMask, t)} onKeyDown={key(setTargetMask, t)}>
        <circle cx={310} cy={ty(t)} r={17} fill="#171717" stroke={r.target.includes(t) ? ink.cyan : ink.pale}
          strokeWidth={r.target.includes(t) ? 3 : 1.8} strokeDasharray={r.target.includes(t) ? '6 4' : undefined} />
        <Tag x={310} y={ty(t) + 5}>{t}</Tag>
        {r.image.includes(t) && <Tag x={360} y={ty(t) + 5} size="small" tone="amber">in f(S)</Tag>}
      </g>)}
    </CtFigure>
    <FlowControls>
      <Reset onClick={() => { setSourceMask(2); setTargetMask(10); }} />
    </FlowControls>
    <FlowReadout>With S = {names(r.source)} and U = {`{${r.target.join(', ')}}`}: f(S) = <strong>{`{${r.image.join(', ')}}`}</strong> and f⁻¹(U) = <strong>{names(r.preimage)}</strong>. “f(S) ⊆ U” is <strong>{String(r.imageContained)}</strong> and “S ⊆ f⁻¹(U)” is <strong>{String(r.sourceContained)}</strong>{r.sourceFailures.length
      ? <>: {adjunctionSources[r.sourceFailures[0]]} is in S but lands on {r.mapping[r.sourceFailures[0]]}, outside U, which breaks both.</>
      : '. They always agree.'} Round trips: f⁻¹(f(S)) = {names(r.saturation)} and f(f⁻¹(U)) = {`{${r.imageOfPreimage.join(', ')}}`}.</FlowReadout>
  </FlowLab>;
}
