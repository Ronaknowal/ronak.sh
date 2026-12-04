import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, Lines, Markers, Slider, ink, round, textWidth, whole, wrap } from './gpu-computing/GpuShared.jsx';
import { OWNERSHIP_LAB, TRAFFIC_LAB, gpuAccounting } from '../../data/gpu-computing-models.js';

/* ============================================================ §2 · launch grid and grid-stride ownership */

const range = (a, b) => (a === b ? `${a}` : `${a}–⁠${b}`); // word joiner: never break inside a range

function ownershipLayout(W, fs, size, blocks, threads) {
  const stride = blocks * threads;
  const passes = Math.max(1, Math.ceil(size / stride));
  const right = passes > 1 ? textWidth(`+${stride}`, fs) + 1.4 * fs : 0.4 * fs;
  const need = textWidth('23', fs) + 4;
  const longGutter = Math.max(textWidth('pass 9', fs), textWidth('thread', fs)) + 0.6 * fs;
  const shortGutter = textWidth('p12', fs) + 0.6 * fs;
  const wide = (W - 4 - longGutter - right) / stride >= need;
  const gutter = wide ? longGutter : shortGutter;
  const x0 = 2 + gutter, colW = (W - 4 - gutter - right) / stride;
  const rowH = 1.75 * fs;
  let y = 2;
  const blockY = y; y += rowH;
  const threadY = y; y += rowH + 0.7 * fs;
  const rows = Array.from({ length: passes }, () => { const top = y; y += rowH; return top; });
  return { stride, passes, wide, gutter, x0, colW, rowH, blockY, threadY, rows, right, height: y + 4 };
}

function OwnershipDrawing({ size, blocks, threads }) {
  const stride = blocks * threads;
  const passes = Math.max(1, Math.ceil(size / stride));
  const describe = `Launch grid of ${blocks} block${blocks > 1 ? 's' : ''} with ${threads} threads each, global threads 0 to ${stride - 1}. Below it the array indices 0 to ${size - 1} are folded into rows of ${stride}, one row per pass of the grid-stride loop, so the column of an index is the thread that writes it. ${passes * stride - size > 0 ? `Indices ${size} to ${passes * stride - 1} are past the end and drawn dashed; their threads stop.` : 'The last row is full.'}`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => ownershipLayout(W, fs, size, blocks, threads).height}>{({ width: W, fs }) => {
    const L = ownershipLayout(W, fs, size, blocks, threads);
    const out = [];
    const cx = t => L.x0 + L.colW * (t + 0.5);
    const shade = b => (b % 2 ? '#2a2d31' : '#1b1d20');
    if (L.wide) {
      out.push(<Label key="gb" x={2} y={L.blockY + 1.2 * fs} fill={ink.muted}>block</Label>);
      out.push(<Label key="gt" x={2} y={L.threadY + 1.2 * fs} fill={ink.muted}>thread</Label>);
    }
    for (let b = 0; b < blocks; b += 1) {
      const x = L.x0 + b * threads * L.colW, w = threads * L.colW;
      const text = textWidth(`block ${b}`, fs) + 6 <= w ? `block ${b}` : `b${b}`;
      out.push(<g key={`b${b}`}>
        <rect x={x + 1} y={L.blockY + 1} width={w - 2} height={L.rowH - 2} fill={shade(b)} stroke={ink.axis} strokeWidth="1.2" rx="3" />
        <Label x={x + w / 2} y={L.blockY + 1.2 * fs} anchor="middle" fill={ink.text}>{text}</Label>
      </g>);
    }
    for (let t = 0; t < L.stride; t += 1) {
      out.push(<g key={`t${t}`}>
        <rect x={L.x0 + t * L.colW + 1} y={L.threadY + 1} width={L.colW - 2} height={L.rowH - 2} fill={shade(Math.floor(t / threads))} stroke={ink.axis} strokeWidth="1" />
        <Label x={cx(t)} y={L.threadY + 1.2 * fs} anchor="middle" fill={ink.text}>{String(t)}</Label>
      </g>);
    }
    L.rows.forEach((top, p) => {
      out.push(<Label key={`p${p}`} x={2} y={top + 1.2 * fs} fill={ink.muted}>{L.wide ? `pass ${p + 1}` : `p${p + 1}`}</Label>);
      for (let t = 0; t < L.stride; t += 1) {
        const index = p * L.stride + t;
        const inside = index < size;
        out.push(<g key={`c${p}-${t}`}>
          <rect x={L.x0 + t * L.colW + 1.5} y={top + 2} width={L.colW - 3} height={L.rowH - 4}
            fill={inside ? ink.deviceFill : 'none'} stroke={inside ? ink.device : ink.dim} strokeWidth={inside ? 1.3 : 1.1} strokeDasharray={inside ? undefined : '3 3'} />
          <Label x={cx(t)} y={top + 1.2 * fs} anchor="middle" fill={inside ? ink.text : ink.dim}>{String(index)}</Label>
        </g>);
      }
    });
    if (L.passes > 1) {
      const ax = W - L.right + 0.5 * fs;
      const y1 = L.rows[0] + L.rowH / 2, y2 = L.rows[1] + L.rowH / 2;
      out.push(<line key="arrow" x1={ax} x2={ax} y1={y1} y2={y2 - 2} stroke={ink.device} strokeWidth="1.6" markerEnd="url(#gpu-own-device)" />);
      out.push(<Label key="arrowl" x={ax + 0.4 * fs} y={(y1 + y2) / 2 + 0.35 * fs} fill={ink.device}>{`+${L.stride}`}</Label>);
    }
    return <><Markers id="gpu-own" />{out}</>;
  }}</Canvas>;
}

export function GpuIndexLab() {
  const { initial } = OWNERSHIP_LAB;
  const [size, setSize] = useState(initial.size);
  const [blocks, setBlocks] = useState(initial.blocks);
  const [threads, setThreads] = useState(String(initial.threads));
  const perBlock = Number(threads);
  const stride = blocks * perBlock;
  const q = Math.floor(size / stride), r = size % stride;
  let summary;
  if (size < stride) {
    summary = `Only ${size} of the ${stride} threads ${size === 1 ? 'gets' : 'get'} an index. Thread${stride - size > 1 ? 's' : ''} ${range(size, stride - 1)} start${stride - size > 1 ? '' : 's'} at an index that is already ${size} or more, so the bound check stops ${stride - size > 1 ? 'them' : 'it'} before any write.`;
  } else if (r === 0) {
    summary = `N = ${size} = ${q} × ${stride}: every thread writes exactly ${q} element${q > 1 ? 's' : ''}, one per pass, and no cell is past the end.`;
  } else {
    summary = `N = ${size} = ${q} × ${stride} + ${r}: thread${r > 1 ? 's' : ''} ${range(0, r - 1)} write${r > 1 ? '' : 's'} ${q + 1} elements and thread${stride - r > 1 ? 's' : ''} ${range(r, stride - 1)} write${stride - r > 1 ? '' : 's'} ${q}; the dashed cells are past the end.`;
  }
  return <Investigation id="gpu-thread-ownership" kicker="Investigation" title="Which thread writes each index?">
    <Key items={[
      { name: 'index written by the thread above it', colour: ink.device, fill: ink.deviceFill, mark: 'box' },
      { name: 'index ≥ N: the loop stops', colour: ink.dim, dash: '3 3', mark: 'box' },
    ]} />
    <OwnershipDrawing size={size} blocks={blocks} threads={perBlock} />
    <div className="gpu-controls">
      <Slider label="Elements N:" value={size} onChange={setSize} min={OWNERSHIP_LAB.size[0]} max={OWNERSHIP_LAB.size[1]} step={1} format={v => String(v)} />
      <Slider label="Blocks:" value={blocks} onChange={setBlocks} min={OWNERSHIP_LAB.blocks[0]} max={OWNERSHIP_LAB.blocks[1]} step={1} format={v => String(v)} />
      <Choice label="Threads per block" value={threads} onChange={setThreads} options={OWNERSHIP_LAB.threads.map(n => [String(n), String(n)])} />
      <button type="button" className="gpu-reset" onClick={() => { setSize(initial.size); setBlocks(initial.blocks); setThreads(String(initial.threads)); }}>Reset</button>
    </div>
    <p className="gpu-readout" aria-live="polite">Stride = {blocks} × {perBlock} = {stride}. {summary}</p>
  </Investigation>;
}

/* ============================================================ §4 · residency, fusion and the modelled cost */

const terms = [
  { key: 'transfer', name: 'host link', colour: ink.link, opacity: 0.7 },
  { key: 'traffic', name: 'device memory', colour: ink.device, opacity: 0.7 },
  { key: 'launch', name: 'launches', colour: ink.launch, opacity: 0.55 },
];

function tickStep(max, span, fs) {
  for (const step of [100, 200, 250, 500, 1000, 2000]) {
    if ((step / max) * span >= textWidth(whole(max), fs) + fs) return step;
  }
  return 2000;
}

function trafficLayout(W, fs, bars) {
  const right = textWidth('4,720 μs', fs) + 0.8 * fs;
  const x0 = 2, x1 = W - right - 4;
  let y = 2;
  const rows = bars.map(bar => {
    const title = wrap(bar.title, fs, W - 4);
    const titleY = y; y += title.length * 1.3 * fs + 0.15 * fs;
    const barY = y, barH = 1.6 * fs; y += barH + 0.25 * fs;
    const termsY = y; y += 1.3 * fs + 0.9 * fs;
    return { ...bar, title, titleY, barY, barH, termsY };
  });
  const axisY = y; y += 1.7 * fs;
  return { right, x0, x1, rows, axisY, height: y + 4 };
}

function TrafficDrawing({ baseline, current, currentTitle }) {
  const bars = [
    { title: 'Baseline: copy each stage, 3 kernels', result: baseline },
    { title: `Your setting: ${currentTitle}`, result: current },
  ];
  const max = baseline.total;
  const describe = `Modelled cost in microseconds on a common scale from 0 to ${whole(max)}. ${bars.map(bar => `${bar.title}: host link ${round(bar.result.transfer, 1)}, device memory ${round(bar.result.traffic, 1)}, launches ${round(bar.result.launch, 1)}, total ${round(bar.result.total, 1)} microseconds.`).join(' ')}`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => trafficLayout(W, fs, bars).height}>{({ width: W, fs }) => {
    const L = trafficLayout(W, fs, bars);
    const at = v => L.x0 + (v / max) * (L.x1 - L.x0);
    const out = [];
    L.rows.forEach((row, i) => {
      out.push(<Lines key={`t${i}`} x={2} y={row.titleY + 0.95 * fs} lines={row.title} fs={fs} fill={ink.text} />);
      let acc = 0;
      terms.forEach(term => {
        const v = row.result[term.key];
        const a = at(acc); acc += v;
        if (v > 0) out.push(<rect key={`s${i}${term.key}`} x={a} y={row.barY} width={Math.max(0.8, at(acc) - a)} height={row.barH} fill={term.colour} fillOpacity={term.opacity} stroke={term.colour} strokeWidth="1" />);
      });
      out.push(<Label key={`v${i}`} x={at(acc) + 0.4 * fs} y={row.barY + 1.15 * fs} fill={ink.text}>{`${whole(row.result.total)} μs`}</Label>);
      out.push(<text key={`e${i}`} className="gpu-label" x={2} y={row.termsY + 0.95 * fs}>
        <tspan style={{ fill: ink.link }}>{whole(row.result.transfer)}</tspan>
        <tspan style={{ fill: ink.muted }}>{' + '}</tspan>
        <tspan style={{ fill: ink.device }}>{whole(row.result.traffic)}</tspan>
        <tspan style={{ fill: ink.muted }}>{' + '}</tspan>
        <tspan style={{ fill: ink.launch }}>{whole(row.result.launch)}</tspan>
        <tspan style={{ fill: ink.muted }}>{' μs'}</tspan>
      </text>);
    });
    const step = tickStep(max, L.x1 - L.x0, fs);
    out.push(<line key="axis" x1={L.x0} x2={L.x1} y1={L.axisY} y2={L.axisY} stroke={ink.axis} strokeWidth="1.2" />);
    const ticks = [];
    for (let v = 0; v <= max + 1e-9; v += step) ticks.push(v);
    ticks.forEach(v => {
      const x = at(v);
      out.push(<line key={`k${v}`} x1={x} x2={x} y1={L.axisY} y2={L.axisY + 0.35 * fs} stroke={ink.axis} strokeWidth="1.2" />);
      const fits = x + textWidth(whole(v), fs) / 2 <= L.x1 + L.right - 6;
      if (fits) out.push(<Label key={`kl${v}`} x={x} y={L.axisY + 1.35 * fs} anchor={v === 0 ? 'start' : 'middle'} fill={ink.muted}>{whole(v)}</Label>);
    });
    return <>{out}</>;
  }}</Canvas>;
}

const megabytes = bytes => `${whole(bytes / 1e6)} MB`;

export function GpuTrafficLab() {
  const [stages, setStages] = useState(TRAFFIC_LAB.initialStages);
  const [residency, setResidency] = useState('resident');
  const [fusion, setFusion] = useState('fused');
  const settings = { elements: TRAFFIC_LAB.elements, stages, hostBandwidth: TRAFFIC_LAB.hostBandwidth, deviceBandwidth: TRAFFIC_LAB.deviceBandwidth, launchCost: TRAFFIC_LAB.launchCost };
  const baseline = gpuAccounting({ ...settings, resident: false, fused: false });
  const current = gpuAccounting({ ...settings, resident: residency === 'resident', fused: fusion === 'fused' });
  const currentTitle = `${residency === 'resident' ? 'resident' : 'copy each stage'}, ${fusion === 'fused' ? '1 fused kernel' : '3 kernels'}`;
  const sentence = result => `${megabytes(result.hostBytes)} over the link, ${megabytes(result.deviceBytes)} through device memory and ${result.kernels} launch${result.kernels > 1 ? 'es' : ''}: ${whole(result.transfer)} + ${whole(result.traffic)} + ${whole(result.launch)} = ${whole(result.total)} μs`;
  return <Investigation id="gpu-traffic-accounting" kicker="Investigation" title="Which change removes which cost?">
    <Key items={[
      { name: 'host link copies', colour: ink.link, fill: ink.link, mark: 'box' },
      { name: 'device memory traffic', colour: ink.device, fill: ink.device, mark: 'box' },
      { name: 'launch overhead', colour: ink.launch, fill: ink.launch, mark: 'box' },
    ]} />
    <TrafficDrawing baseline={baseline} current={current} currentTitle={currentTitle} />
    <div className="gpu-controls">
      <Slider label="Stages:" value={stages} onChange={setStages} min={TRAFFIC_LAB.stages[0]} max={TRAFFIC_LAB.stages[1]} step={1} format={v => String(v)} />
      <Choice label="Arrays between stages" value={residency} onChange={setResidency} options={[['resident', 'Resident'], ['copy', 'Copy each stage']]} />
      <Choice label="Kernels per stage" value={fusion} onChange={setFusion} options={[['fused', '1 fused'], ['separate', '3 separate']]} />
      <button type="button" className="gpu-reset" onClick={() => { setStages(TRAFFIC_LAB.initialStages); setResidency('resident'); setFusion('fused'); }}>Reset</button>
    </div>
    <p className="gpu-readout" aria-live="polite">
      Your setting: {sentence(current)}. Baseline: {sentence(baseline)}.
      {stages === 1 ? ' With one stage, both residency choices copy the vector in once and out once.' : ''}
    </p>
  </Investigation>;
}
