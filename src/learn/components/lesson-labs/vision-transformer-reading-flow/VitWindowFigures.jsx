import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { composeInfluence, softmax, windowRead } from '../../../data/vision-transformer-models.js';
import { Box, Canvas, Figure, Grid, Label, Ledger, Outline, Panel, Panels, Select, Split, Wire, hue, ink, round, share, tw, vec, violet } from './VitShared.jsx';

const tint = (colour, alpha) => `${colour}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
const at = (i, side) => `(${Math.floor(i / side)}, ${i % side})`;

/** Borders of square windows of side M, shifted by s, on a side × side grid. */
function Windows({ x, y, cell, side, M, s, colour = '#fff', width = 3 }) {
  const cuts = [0, ...Array.from({ length: side - 1 }, (_, i) => i + 1).filter(i => (((i - s) % M) + M) % M === 0), side];
  return <g pointerEvents="none">{cuts.map(c => <path key={c} d={`M${x + c * cell},${y} v${side * cell} M${x},${y + c * cell} h${side * cell}`} stroke={colour} strokeWidth={width} />)}</g>;
}
/** A numbered grid with row and column coordinates. */
function Board({ label, side, maxWidth = 250, coordinates = true, axis, cells, children, onPick, stroke }) {
  const layout = (W, fs) => { const m = coordinates ? 1.5 * fs : 2; return { m, cell: (W - m - 2.5) / side, height: W + 1 }; };
  return <Canvas label={label} layout={layout} maxWidth={maxWidth} divisor={16}>{({ m, cell, fs, W }) => <g>
    {coordinates && Array.from({ length: side }, (_, i) => <g key={i}><Label x={m + (i + 0.5) * cell} y={fs} anchor="middle" fill={ink.muted}>{axis?.[i] ?? i}</Label><Label x={m - 0.5 * fs} y={m + (i + 0.5) * cell + 0.35 * fs} anchor="end" fill={ink.muted}>{axis?.[i] ?? i}</Label></g>)}
    <Grid x={m} y={m} cell={cell} rows={side} cols={side} fs={fs} onPick={onPick} names={i => `patch ${at(i, side)}`} stroke={stroke} {...cells({ cell, fs })} />
    {children?.({ m, cell, fs, W })}
  </g>}</Canvas>;
}

/* ------------------------------------------------------------ the canonical shifted-window picture */

const room = i => (Math.floor(i / 8) ? 2 : 0) + (i % 4 > 1 ? 1 : 0);
const coloured = alpha => () => ({ fill: i => tint(hue[room(i)], alpha), text: i => 'ABCD'[room(i)] });
export function ShiftedWindowsFigure() {
  return <Figure id="vit-shifted-windows"><Panels count={3}>
    <Panel title="Read 1: regular windows" note="Each patch averages the four patches in its own window, so after this read it holds one window's mixture: A, B, C or D.">
      <Board side={4} label="A four by four patch grid divided into four windows labelled A, B, C and D" cells={coloured(0.32)}>
        {({ m, cell }) => <Windows x={m} y={m} cell={cell} side={4} M={2} s={0} />}</Board></Panel>
    <Panel title="Read 2: windows shifted by 1" note="The borders move, the patches do not. The circled patch (2, 2) now shares a window with an A, a B, a C and a D.">
      <Board side={4} label="The same coloured grid with window borders moved by one patch. The centre window holds one patch from each earlier window" cells={coloured(0.32)}>
        {({ m, cell }) => <g><Windows x={m} y={m} cell={cell} side={4} M={2} s={1} /><Outline x={m + cell} y={m + cell} w={2 * cell} colour={ink.param} width={4} />
          <circle cx={m + 2.5 * cell} cy={m + 2.5 * cell} r={0.4 * cell} fill="none" stroke="#fff" strokeWidth="2" /></g>}</Board></Panel>
    <Panel title="What reached patch (2, 2)" note="All 16 original patches, each with the share 1/4 × 1/4 = 1/16.">
      <Board side={4} label="Every original patch reaches the receiver with a share of one sixteenth" cells={() => ({ fill: i => tint(hue[room(i)], 0.32), text: () => '1/16' })}>
        {({ m, cell }) => <circle cx={m + 2.5 * cell} cy={m + 2.5 * cell} r={0.47 * cell} fill="none" stroke="#fff" strokeWidth="2" />}</Board></Panel>
  </Panels></Figure>;
}

/* ------------------------------------------------------------ rolling the grid */

const corner = { 0: 0, 5: 1, 30: 2, 35: 3 };
const names = ['a', 'b', 'c', 'd'];
export function RollFigure() {
  const rolledSource = i => ((Math.floor(i / 6) + 1) % 6) * 6 + (((i % 6) + 1) % 6);
  const paint = map => () => ({ fill: i => (corner[map(i)] === undefined ? ink.fill : tint(hue[corner[map(i)]], 0.45)), text: i => names[corner[map(i)]] ?? '' });
  return <Figure id="vit-window-roll"><Panels count={3}>
    <Panel title="On the image" note="Shifted by 1, the windows at the edges are cut off. The corner patches a, b, c and d each sit alone.">
      <Board side={6} label="A six by six grid with windows shifted by one. Four corner patches a, b, c and d sit in four separate one-patch windows" cells={paint(i => i)}>
        {({ m, cell }) => <Windows x={m} y={m} cell={cell} side={6} M={2} s={1} width={2.4} />}</Board></Panel>
    <Panel title="In memory, rolled by 1" note="Rolling the grid up and left makes nine equal windows. The last one now holds all four corners.">
      <Board side={6} label="The rolled grid has nine equal windows. The bottom right window holds patches d, c, b and a" cells={paint(rolledSource)}>
        {({ m, cell }) => <g><Windows x={m} y={m} cell={cell} side={6} M={2} s={0} width={2.4} /><Outline x={m + 4 * cell} y={m + 4 * cell} w={2 * cell} colour={ink.param} width={4} /></g>}</Board></Panel>
    <Panel title="Who may read whom there" note="Rows read columns. Without a mask all 16 reads would happen; the mask (×) leaves each corner only itself.">
      <Board side={4} axis="dcba" label="A four by four table of readers and sources d, c, b and a. Only the diagonal is allowed" cells={() => ({ fill: i => (i % 5 === 0 ? tint(hue[3 - i / 5], 0.45) : ink.fill), text: i => (i % 5 === 0 ? 'reads' : '') })}>
        {({ m, cell }) => <g>{Array.from({ length: 16 }, (_, i) => i).filter(i => i % 5).map(i => { const x = m + (i % 4 + 0.5) * cell, y = m + (Math.floor(i / 4) + 0.5) * cell, r = 0.16 * cell;
          return <path key={i} d={`M${x - r},${y - r} l${2 * r},${2 * r} M${x + r},${y - r} l${-2 * r},${2 * r}`} stroke={ink.muted} strokeWidth="2" />; })}</g>}</Board></Panel>
  </Panels></Figure>;
}

/* ------------------------------------------------------------ labs: reach, and the edge mask */

const cells6 = Array.from({ length: 36 }, (_, i) => [i, at(i, 6)]);
const reachStart = { M: 2, s: 1, reads: 2, receiver: 14, source: 0 };
export function WindowReachLab() {
  const [state, setState] = useState(reachStart);
  const set = change => setState(old => ({ ...old, ...change }));
  const { M, s, reads, receiver, source } = state;
  const { first, second, both } = useMemo(() => {
    const zeros = Array(36).fill(0), one = windowRead(zeros, 6, 6, M, 0).weights, two = windowRead(zeros, 6, 6, M, s).weights;
    return { first: one, second: two, both: composeInfluence(two, one) };
  }, [M, s]);
  const reach = reads === 2 ? both[receiver] : first[receiver], top = Math.max(...reach);
  const middles = second[receiver].map((w, i) => [i, w, first[i][source]]).filter(([, w, f]) => w > 0 && f > 0);
  return <FlowLab id="vision-window-reach" label="Which patches reach a receiver through windows">
    <FlowControls>
      <FlowChoice label="Window side" value={M} options={[[2, '2'], [3, '3']]} onChange={v => set({ M: v, s: Math.min(s, v - 1) })} />
      <FlowChoice label="Shift" value={s} options={Array.from({ length: M }, (_, i) => [i, String(i)])} onChange={v => set({ s: v })} />
      <FlowChoice label="Reads" value={reads} options={[[1, 'one'], [2, 'two']]} onChange={v => set({ reads: v })} />
    </FlowControls>
    <div className="vt-reach"><Split first={
      <Panel title={reads === 2 ? 'Who is read in read 2' : 'Read 2 is off'}>
        <Board side={6} maxWidth={340} onPick={i => set({ receiver: i })} label={`Shifted windows. Receiver ${at(receiver, 6)} reads the shaded patches`}
          cells={() => ({ fill: i => (reads === 2 && second[receiver][i] > 0 ? violet(0.45) : ink.fill), text: i => (reads === 2 && second[receiver][i] > 0 ? share(second[receiver][i]) : ''), })}>
          {({ m, cell }) => <g><Windows x={m} y={m} cell={cell} side={6} M={M} s={reads === 2 ? s : 0} width={1.8} colour="#a9a397" />
            {reads === 2 && middles.map(([i]) => <Outline key={i} x={m + (i % 6) * cell + 4} y={m + Math.floor(i / 6) * cell + 4} w={cell - 8} colour={ink.param} width={2} />)}
            <Outline x={m + (receiver % 6) * cell + 1} y={m + Math.floor(receiver / 6) * cell + 1} w={cell - 2} /></g>}</Board></Panel>
    } second={
      <Panel title={reads === 2 ? 'Shares after 2 reads' : 'Shares after read 1'}>
        <Board side={6} maxWidth={340} onPick={i => set({ source: i })} label={`Share of every original patch in the value that reaches receiver ${at(receiver, 6)}`}
          cells={() => ({ fill: i => violet(0.75 * (reach[i] / top)), text: i => (reach[i] > 0 ? share(reach[i]) : '') })}>
          {({ m, cell }) => <g><Windows x={m} y={m} cell={cell} side={6} M={M} s={0} width={1.8} colour="#a9a397" />
            <Outline x={m + (source % 6) * cell + 1} y={m + Math.floor(source / 6) * cell + 1} w={cell - 2} colour={ink.param} /></g>}</Board></Panel>
    }>
    <FlowReadout>Share of {at(source, 6)} in {at(receiver, 6)}: <strong>{share(reach[source])}</strong>{reads === 2 && (middles.length ? `, through ${middles.length} amber ${middles.length === 1 ? 'patch' : 'patches'}` : ', no path')}.</FlowReadout>
    </Split></div>
    <FlowControls>
      <Select inline accent="#fff" name="Reader" value={receiver} options={cells6} onChange={v => set({ receiver: Number(v) })} />
      <Select inline accent={ink.param} name="Source" value={source} options={cells6} onChange={v => set({ source: Number(v) })} />
      <button type="button" onClick={() => setState(reachStart)}>Reset</button>
    </FlowControls>
  </FlowLab>;
}

export function EdgeMaskLab() {
  const [signal, setSignal] = useState(35);
  const [masked, setMasked] = useState(true);
  const values = Array.from({ length: 36 }, (_, i) => (i === signal ? 16 : 0));
  const out = windowRead(values, 6, 6, 2, 1, { wrap: !masked }).output;
  return <FlowLab id="vision-edge-mask" label="A shifted read with and without the edge mask">
    <Panels count={2}>
      <Panel title="Before the read"><Board side={6} maxWidth={320} label={`A value of 16 at patch ${at(signal, 6)}, zeros elsewhere`} cells={() => ({ fill: i => (values[i] ? tint(hue[corner[i]], 0.5) : ink.fill), text: i => values[i] })}>
        {({ m, cell }) => <Windows x={m} y={m} cell={cell} side={6} M={2} s={1} width={2} colour="#a9a397" />}</Board></Panel>
      <Panel title="After one shifted read"><Board side={6} maxWidth={320} label={`Output after one shifted read ${masked ? 'with' : 'without'} the edge mask`} cells={() => ({ fill: i => (out[i] > 0 ? tint(hue[corner[signal]], 0.2 + out[i] / 40) : ink.fill), text: i => round(out[i], 2) })}>
        {({ m, cell }) => <Windows x={m} y={m} cell={cell} side={6} M={2} s={1} width={2} colour="#a9a397" />}</Board></Panel>
    </Panels>
    <FlowControls>
      <FlowChoice label="Edge mask" value={masked} options={[[true, 'on'], [false, 'off']]} onChange={setMasked} />
      <Select name="Corner with value 16" value={signal} options={Object.keys(corner).map(i => [i, at(Number(i), 6)])} onChange={v => setSignal(Number(v))} />
    </FlowControls>
    <FlowReadout>{masked ? <>With the mask, the value stays at {at(signal, 6)}: the opposite corners still read <strong>0</strong>.</>
      : <>Without the mask, all four corners of the image read <strong>4</strong>. Three of them never touched patch {at(signal, 6)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ relative position bias */

const biasStart = () => ({ query: 3, bias: Array(9).fill(0), values: [10, 0, 0, 0] });
const offsetName = i => `(${round(Math.floor(i / 3) - 1)}, ${round((i % 3) - 1)})`;
const biasNumbers = [...Array.from({ length: 9 }, (_, i) => [`b${i}`, `bias ${offsetName(i)}`]), ...hue.map((_, i) => [`v${i}`, `value ${'ABCD'[i]}`])];
export function RelativeBiasLab() {
  const [state, setState] = useState(biasStart);
  const [edit, setEdit] = useState('b8');
  const { query, bias, values } = state, index = Number(edit[1]), isBias = edit[0] === 'b';
  const offsets = [0, 1, 2, 3].map(k => [Math.floor(query / 2) - Math.floor(k / 2), (query % 2) - (k % 2)]);
  const slots = offsets.map(([r, c]) => (r + 1) * 3 + c + 1), scores = slots.map(i => bias[i]), weights = softmax(scores);
  const output = weights.reduce((t, w, i) => t + w * values[i], 0);
  const layout = (W, fs) => { const c = Math.min(4.6 * fs, (W - 2 * fs) / 5.6); return { c, x2: W - 3 * c - 1, height: 3.2 * fs + 3 * c }; };
  return <FlowLab id="vision-relative-bias" label="How a learned relative-position bias changes attention weights">
    <Canvas label={`A two by two window whose patch ${'ABCD'[query]} is the query, and the three by three table of relative biases it looks up`} layout={layout} maxWidth={460}>
      {({ c, x2, fs }) => <g>
        <Label x={1} y={1.1 * fs}>one window</Label><Label x={x2} y={1.1 * fs} fill={ink.param}>bias table</Label>
        <Grid x={2} y={1.8 * fs} cell={c} rows={2} cols={2} fs={fs} fill={i => tint(hue[i], 0.35)} text={i => 'ABCD'[i]} onPick={i => setState(old => ({ ...old, query: i }))} names={i => `query ${'ABCD'[i]}`} />
        <Outline x={3 + (query % 2) * c} y={1.8 * fs + 1 + Math.floor(query / 2) * c} w={c - 2} />
        <Label x={2} y={1.8 * fs + 2 * c + 1.4 * fs}>query {'ABCD'[query]}</Label>
        <Grid x={x2} y={1.8 * fs} cell={c} rows={3} cols={3} fs={fs} stroke={ink.param} fill={i => (slots.includes(i) ? tint(hue[slots.indexOf(i)], 0.35) : ink.fill)} text={i => round(bias[i], 1)} onPick={i => setEdit(`b${i}`)} names={i => `offset ${offsetName(i)}`} />
        {isBias && <Outline x={x2 + 1 + (index % 3) * c} y={1.8 * fs + 1 + Math.floor(index / 3) * c} w={c - 2} />}
      </g>}
    </Canvas>
    <FlowControls>
      <Select name="Number to change" value={edit} options={biasNumbers} onChange={setEdit} />
      <FlowSlider name="Its value" value={isBias ? bias[index] : values[index]} min={isBias ? -4 : 0} max={isBias ? 4 : 16} step={isBias ? 0.1 : 1} format={v => round(v, 1)}
        onChange={v => setState(old => ({ ...old, [isBias ? 'bias' : 'values']: (isBias ? old.bias : old.values).map((x, i) => (i === index ? v : x)) }))} />
      <FlowChoice label="Query" value={query} options={[0, 1, 2, 3].map(i => [i, 'ABCD'[i]])} onChange={v => setState(old => ({ ...old, query: v }))} />
      <button type="button" onClick={() => { setState(biasStart()); setEdit('b8'); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Query {'ABCD'[query]} returns <strong>{round(output, 3)}</strong>{isBias && !slots.includes(index) ? `; bias ${offsetName(index)} is unused.` : '.'}</FlowReadout>
    <Ledger maxWidth={460} label="For each patch in the window: its offset from the query, the bias found there, its weight, and its contribution" rows={[
      { title: 'key', cells: ['A', 'B', 'C', 'D'], hues: hue },
      { title: 'offset: query − key', cells: offsets.map(([r, c]) => `${round(r)},${round(c)}`), hues: hue },
      { op: 'next', title: 'bias at that offset', cells: scores.map(v => round(v, 2)), hues: hue },
      { op: 'next', title: 'softmax: weights', cells: weights.map(v => round(v, 3)), hues: hue, bars: weights },
      { op: '×', title: 'values', cells: values.map(v => round(v, 2)), hues: hue, mark: isBias ? -1 : index },
      { op: 'Σ', title: 'output', cells: [round(output, 3)], colour: ink.computed },
    ]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ merging and stages */

export function PatchMergeFigure() {
  const records = [[1, 2], [5, 6], [3, 4], [7, 8]], joined = records.flat(), place = [0, 2, 1, 3];
  const mean = 4.5, divisor = Math.sqrt(joined.reduce((t, v) => t + (v - mean) ** 2, 0) / 8 + 1e-5), z = joined.map(v => (v - mean) / divisor);
  const output = [0, 1, 2, 3].map(i => z[i] + z[i + 4]), hues = [0, 1, 2, 3].flatMap(i => [hue[place[i]], hue[place[i]]]);
  const layout = (W, fs) => { const c = Math.min(6 * fs, (W - 5 * fs) / 3); return { c, height: 2 * c + 1.8 * fs, gap: W - 3 * c - 2 }; };
  return <Figure id="vit-patch-merge">
    <Canvas label="Four neighbouring records, each two numbers wide, become one record four numbers wide" layout={layout} maxWidth={440}>
      {({ c, gap, fs, H }) => { const mid = 1.5 * fs + c; return <g>
        <Label x={1} y={1.05 * fs}>4 records, width 2</Label>
        <Grid x={2} y={1.5 * fs} cell={c} rows={2} cols={2} fs={fs} fill={i => tint(hue[i], 0.3)} text={i => ['1, 2', '3, 4', '5, 6', '7, 8'][i]} />
        <Wire points={[[2 * c + 8, mid], [2 * c + gap - 4, mid]]} />
        <Box x={2 * c + gap} y={mid - c / 2} w={c} h={c} fs={fs} lines={['1 record', 'width 4']} stroke={ink.computed} /></g>; }}
    </Canvas>
    <Ledger maxWidth={560} label="The four records are joined into eight numbers, normalized, and reduced to four numbers by a learned map" rows={[
      { title: 'join: top-left, bottom-left, top-right, bottom-right', cells: joined.map(v => round(v)), hues },
      { op: 'next', title: 'normalize all eight together', cells: z.map(v => round(v, 1)), hues },
      { op: 'next', title: '4×8 learned map: add entries 1 + 5, 2 + 6, 3 + 7, 4 + 8', cells: output.map(v => round(v, 2)), colour: ink.computed },
    ]} /></Figure>;
}

export function SwinStagesFigure() {
  const stages = [[56, 96], [28, 192], [14, 384], [7, 768]];
  return <Figure id="vit-swin-stages">
    <Canvas maxWidth={640} label="Four Swin stages drawn to scale. The grid shrinks from 56 by 56 to 7 by 7 while the record width grows from 96 to 768"
      layout={(W, fs) => { const left = tw('56×56 grid', fs) + fs, tall = Math.min(9 * fs, 0.3 * W), unit = tall / 56; let y = 0.5 * fs; const rows = stages.map(([side]) => { const h = Math.max(side * unit, 3 * fs), r = { y, h }; y += h + 1.1 * fs; return r; });
        return { left, unit, rows, span: W - left - 0.8 * fs - 4 * unit, height: y }; }}>
      {({ left, unit, rows, span, fs }) => <g>{stages.map(([side, width], i) => {
        const s = side * unit, w = (width / 768) * span, d = s * 0.5, { y, h } = rows[i], top = y + (h - s) / 2 + 0, x = left;
        const front = `M${x},${top + d * 0} h${w} v${s} h${-w} Z`;
        return <g key={side}>
          <Label x={1} y={y + h / 2 - 0.2 * fs} fill={hue[0]}>{side}×{side} grid</Label><Label x={1} y={y + h / 2 + 1.15 * fs} fill={ink.computed}>{width} wide</Label>
          <path d={`M${x},${top} l${d},${-Math.min(d * 0.3, 0.45 * fs)} h${w} l${-d},${Math.min(d * 0.3, 0.45 * fs)} Z`} fill="#4d3f61" stroke={ink.computed} strokeWidth="1" />
          <path d={`M${x + w},${top} l${d},${-Math.min(d * 0.3, 0.45 * fs)} v${s} l${-d},${Math.min(d * 0.3, 0.45 * fs)} Z`} fill="#352b45" stroke={ink.computed} strokeWidth="1" />
          <path d={front} fill="#6f5a8f" stroke={ink.computed} strokeWidth="1" />
        </g>; })}</g>}
    </Canvas></Figure>;
}

/* ------------------------------------------------------------ Swin V2 */

const normalize = row => { const mean = row.reduce((a, b) => a + b) / row.length, d = Math.sqrt(row.reduce((t, v) => t + (v - mean) ** 2, 0) / row.length + 1e-5); return row.map(v => (v - mean) / d); };
const plus = (a, b) => a.map((v, i) => v + b[i]), show = row => row.map(v => round(v, 2));
export function NormOrderFigure() {
  const x = [1, 2, 3, 4], b = [0.5, -1, 2, 0], pre = plus(normalize(x), b), post = normalize(plus(x, b));
  return <Figure id="vit-norm-order"><Panels count={2}>
    <Panel title="V1: normalize first"><Ledger maxWidth={330} skips={[{ from: 0, to: 3 }]} label="Pre-normalization: normalize x, add the branch bias, then add the saved x" rows={[
      { title: 'x, also saved', cells: show(x), colour: ink.input },
      { op: 'next', title: 'normalize', cells: show(normalize(x)), colour: ink.computed },
      { op: 'next', title: 'branch: add its bias', cells: show(pre), colour: ink.computed },
      { op: 'next', title: 'add saved x', cells: show(plus(x, pre)), colour: ink.text }]} /></Panel>
    <Panel title="V2: normalize last"><Ledger maxWidth={330} skips={[{ from: 0, to: 3 }]} label="Residual post-normalization: add the branch bias to x, normalize, then add the saved x" rows={[
      { title: 'x, also saved', cells: show(x), colour: ink.input },
      { op: 'next', title: 'branch: add its bias', cells: show(plus(x, b)), colour: ink.computed },
      { op: 'next', title: 'normalize', cells: show(post), colour: ink.computed },
      { op: 'next', title: 'add saved x', cells: show(plus(x, post)), colour: ink.text }]} /></Panel>
  </Panels></Figure>;
}

export function CosineFigure() {
  return <Figure id="vit-cosine-score"><Canvas maxWidth={420} label="Query [3, 4] and key [0, 2] drawn as arrows. Each is shortened to the unit circle, and the cosine of the angle between them is 0.8"
    layout={(W, fs) => { const u = Math.min((W - 8 * fs) / 4.6, 4 * fs); return { u, height: 4.6 * u + 2.4 * fs }; }}>
    {({ u, fs, H }) => { const ox = 7 * fs, oy = H - 2 * fs, p = (x, y) => [ox + x * u, oy - y * u]; return <g>
      <path d={`M${ox},${oy - 4.5 * u} V${oy} H${ox + 3.6 * u}`} stroke={ink.axis} fill="none" />
      <path d={`M${ox},${oy - u} A${u},${u} 0 0 1 ${ox + u},${oy}`} stroke={ink.muted} fill="none" strokeDasharray="4 4" />
      <Wire points={[p(0, 0), p(3, 4)]} colour={hue[0]} /><Wire points={[p(0, 0), p(0, 2)]} colour={hue[1]} width={2.4} />
      <circle cx={p(0.6, 0.8)[0]} cy={p(0.6, 0.8)[1]} r="5" fill={hue[0]} stroke="#fff" /><circle cx={p(0, 1)[0]} cy={p(0, 1)[1]} r="5" fill={hue[1]} stroke="#fff" />
      <Label x={p(3, 4)[0] - 0.9 * fs} y={p(3, 4)[1] + 0.4 * fs} anchor="end" fill={hue[0]}>query [3, 4]</Label>
      <Label x={ox - 0.7 * fs} y={p(0, 2)[1] + 0.3 * fs} anchor="end" fill={hue[1]}>key [0, 2]</Label>
      <Label x={ox - 0.7 * fs} y={p(0, 1)[1] + 0.35 * fs} anchor="end" fill={hue[1]}>[0, 1]</Label>
      <Label x={p(0.6, 0.8)[0] + 1.1 * fs} y={p(0.6, 0.8)[1] + 0.3 * fs} fill={hue[0]}>[0.6, 0.8]</Label>
      <Label x={ox + u} y={oy + 1.4 * fs} anchor="middle" fill={ink.muted}>length 1</Label></g>; }}
  </Canvas></Figure>;
}

export function ContinuousBiasFigure() {
  const scaled = [16 / 3, -8 / 3], t = scaled.map(v => (Math.sign(v) * Math.log2(Math.abs(v) + 1)) / 3);
  const hidden = [Math.max(0, t[0] + t[1]), Math.max(0, t[0] - t[1])], out = 0.5 * hidden[0] - 0.25 * hidden[1];
  return <Figure id="vit-continuous-bias"><Ledger maxWidth={440} label="An offset of 2 rows and minus 1 column is scaled, passed through a logarithm, then through a small network that returns one bias" rows={[
    { title: 'offset: rows, columns', cells: ['2', '−1'], colour: ink.input },
    { op: 'next', title: '÷ 3, then × 8', cells: scaled.map(v => round(v, 3)), colour: ink.computed },
    { op: 'next', title: 'sign(v) · log₂(1 + |v|) ÷ 3', cells: t.map(v => round(v, 3)), colour: ink.computed },
    { op: 'next', title: 'hidden units: sum and difference, negatives cut to 0', cells: hidden.map(v => round(v, 3)), colour: ink.computed },
    { op: 'next', title: '0.5 × first − 0.25 × second', cells: [round(out, 3)], colour: ink.computed },
    { op: 'next', title: '16 × sigmoid: the bias', cells: [round(16 / (1 + Math.exp(-out)), 3)], colour: ink.param },
  ]} /></Figure>;
}
