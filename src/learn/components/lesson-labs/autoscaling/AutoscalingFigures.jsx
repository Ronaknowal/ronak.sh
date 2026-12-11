import { useMemo, useState } from 'react';
import { FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { HUE, useFrame, Label, Arrow, Figure, ticks, wrap, textWidth, fmt } from './AutoscalingDrawing.jsx';
import { demandTrace, simulate, summarise, MU, DAY } from './autoscalingModel.js';

/* ---------- 1. One real hour of traffic ---------- */

// Prompt + generated tokens per minute in the Azure LLM inference trace (conversation
// service, 16 Nov 2023, CC BY 4.0), minutes 0-57; trace_replay.py computes the same sums.
export const AZURE_TOKENS_PER_MINUTE = [216228, 327865, 416523, 494254, 439968, 410767, 417433, 362924, 479539,
  468095, 467209, 460969, 506438, 472277, 372962, 388881, 373340, 383637, 457195, 478649, 505736, 492191,
  622670, 626290, 606567, 633455, 698560, 756764, 730569, 695764, 684397, 800837, 681748, 489638, 469503,
  399902, 428719, 345352, 390704, 344242, 353734, 356455, 465847, 502369, 504202, 514076, 464699, 357682,
  293067, 329459, 326852, 340658, 300236, 312561, 299361, 309479, 293038, 288410];

export function TraceFigure() {
  const frame = useFrame(680);
  const { W } = frame;
  const H = 290;
  const demand = AZURE_TOKENS_PER_MINUTE.map(v => v / 60000);
  const L = 50; const R = W - 14; const T = 40; const B = H - 46;
  const x = m => L + (m / demand.length) * (R - L);
  const y = v => B - (v / 14) * (B - T);
  const bw = (R - L) / demand.length;
  const mean = demand.reduce((a, b) => a + b, 0) / demand.length;
  const from = 17; const to = 22;
  const rise = demand[to] - demand[from];
  const tickEvery = W < 560 ? 15 : 10;
  return <Figure frame={frame} id="azure-hour" height={H}
    label={`Bar chart of token demand per minute over one real hour: between ${fmt(Math.min(...demand))} and ${fmt(Math.max(...demand))} thousand tokens per second, mean ${fmt(mean)}; the largest five-minute rise is ${fmt(rise)}.`}>
    {ticks(14, 7).map(v => <g key={v}>
      <line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="#333" />
      <Label x={L - 8} y={y(v) + 5} anchor="end" fill={HUE.muted}>{v}</Label>
    </g>)}
    {demand.map((v, m) => <rect key={m} x={x(m) + 0.5} y={y(v)} width={Math.max(1, bw - 1)} height={B - y(v)}
      fill={m >= from && m <= to ? HUE.text : HUE.demand} opacity={m >= from && m <= to ? 0.95 : 0.45} />)}
    <line x1={L} x2={R} y1={y(mean)} y2={y(mean)} stroke={HUE.text} strokeWidth="2" strokeDasharray="7 5" />
    <Label x={R} y={y(mean) - 8} anchor="end" fill={HUE.text}>{`mean ${fmt(mean)}`}</Label>
    <Label x={x(to + 1)} y={y(11) + 5} anchor="end" fill={HUE.text} weight="600">{`+${fmt(rise)} in 5 min`}</Label>
    <line x1={L} x2={R} y1={B} y2={B} stroke={HUE.line} />
    {Array.from({ length: Math.floor(57 / tickEvery) + 1 }, (_, i) => i * tickEvery).map(m => <g key={m}>
      <line x1={x(m) + bw / 2} x2={x(m) + bw / 2} y1={B} y2={B + 5} stroke={HUE.line} />
      <Label x={x(m) + bw / 2} y={B + 22} anchor="middle" fill={HUE.muted}>{m}</Label>
    </g>)}
    <Label x={(L + R) / 2} y={H - 4} anchor="middle" fill={HUE.muted}>minute of the trace</Label>
    <Label x={4} y={18} fill={HUE.muted}>k tok/s (prompt + generated)</Label>
  </Figure>;
}

/* ---------- 2. The control loop ---------- */

const STATIONS = [
  { key: 'lb', title: 'Load balancer', note: 'sends requests to Ready replicas' },
  { key: 'pods', title: 'Replicas on GPU nodes', note: 'engines report waiting, KV use, first-token time' },
  { key: 'prom', title: 'Prometheus', note: 'stores the metrics' },
  { key: 'hpa', title: 'Autoscaler (HPA/KEDA)', note: 'computes a replica count' },
  { key: 'deploy', title: 'Deployment', note: 'replicas 4 → 5: a pod is created' },
  { key: 'sched', title: 'Scheduler + node autoscaler', note: 'no free GPU: pod Pending, node added' },
  { key: 'load', title: 'New replica starts', note: 'image, weights, warm-up, readiness' },
];
// [from, to, numbered delay or 0]
const LINKS = [['lb', 'pods', 0], ['pods', 'prom', 1], ['prom', 'hpa', 2], ['hpa', 'deploy', 3],
  ['deploy', 'sched', 4], ['sched', 'load', 5], ['load', 'pods', 6]];

function PodChips({ x, y, ready, pending }) {
  return <g>{Array.from({ length: ready + pending }, (_, i) => {
    const isPending = i >= ready;
    return <rect key={i} x={x + i * 30} y={y} width="24" height="18" rx="3" fill={isPending ? 'none' : HUE.reactive}
      stroke={isPending ? HUE.reactive : 'none'} strokeDasharray={isPending ? '4 3' : undefined} opacity={isPending ? 1 : 0.85} />;
  })}</g>;
}

function loopLayout(W, narrow) {
  if (!narrow) {
    const gap = 44; const cols = 4; const bw = (W - gap * (cols - 1) - 8) / cols; const bh = 196; const row2 = 10 + bh + 74;
    const at = (c, r) => ({ x: 4 + c * (bw + gap), y: r ? row2 : 10, w: bw, h: bh });
    const place = { lb: at(0, 0), pods: at(1, 0), prom: at(2, 0), hpa: at(3, 0), deploy: at(3, 1), sched: at(2, 1), load: at(1, 1) };
    return { boxes: STATIONS.map(s => ({ ...s, ...place[s.key] })), H: row2 + bh + 8 };
  }
  const order = ['lb', 'pods', 'prom', 'hpa', 'deploy', 'sched', 'load'];
  const bw = W - 74; const bh = 118; const step = bh + 58;
  return { boxes: order.map((key, i) => ({ ...STATIONS.find(s => s.key === key), x: 4, y: 6 + i * step, w: bw, h: bh })), H: 6 + order.length * step - 50 };
}

export function ControlLoopFigure() {
  const frame = useFrame(680);
  const { W, narrow } = frame;
  const { boxes, H } = loopLayout(W, narrow);
  const box = key => boxes.find(b => b.key === key);
  const links = LINKS.map(([from, to, n]) => {
    const a = box(from); const b = box(to);
    if (narrow && from === 'load') {
      const rx = W - 30;
      return { n, path: `M ${a.x + a.w} ${a.y + a.h / 2} H ${rx} V ${b.y + b.h / 2} H ${b.x + b.w + 10}`,
        head: [b.x + b.w + 12, b.y + b.h / 2, b.x + b.w, b.y + b.h / 2], badge: [rx - 24, (a.y + b.y + b.h) / 2] };
    }
    let seg;
    if (narrow) seg = [a.x + 44, a.y + a.h, a.x + 44, b.y];
    else if (a.y === b.y) seg = b.x > a.x ? [a.x + a.w, a.y + 40, b.x, b.y + 40] : [a.x, a.y + 40, b.x + b.w, b.y + 40];
    else seg = b.y > a.y ? [a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y] : [a.x + a.w / 2, a.y, b.x + b.w / 2, b.y + b.h];
    const horizontal = seg[1] === seg[3];
    return { n, seg, badge: horizontal ? [(seg[0] + seg[2]) / 2, seg[1] - 22] : [seg[0] + 24, (seg[1] + seg[3]) / 2] };
  });
  return <>
    <Figure frame={frame} id="control-loop" height={H}
      label="The autoscaling control loop: the load balancer sends requests to replicas on GPU nodes; their engine metrics are scraped by Prometheus; the autoscaler reads them and changes the Deployment's replica count; the scheduler places the new pod and a node autoscaler adds a GPU node if none is free; the new replica loads its model and, once Ready, joins the load balancer's endpoints.">
      {boxes.map(b => {
        const titleLines = wrap(b.title, b.w - 20);
        const noteLines = wrap(b.note, b.w - 20, 15);
        return <g key={b.key}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="#151515" stroke={b.key === 'load' ? HUE.compute : '#5d5a54'}
            strokeDasharray={b.key === 'load' ? '6 4' : undefined} />
          {titleLines.map((t, i) => <Label key={i} x={b.x + 10} y={b.y + 24 + i * 20} weight="600">{t}</Label>)}
          {noteLines.map((t, i) => <Label key={`n${i}`} x={b.x + 10} y={b.y + 30 + titleLines.length * 20 + i * 19} fill={HUE.muted} size={15}>{t}</Label>)}
          {b.key === 'pods' && <PodChips x={b.x + 10} y={b.y + b.h - 28} ready={3} pending={1} />}
        </g>;
      })}
      {links.map(l => {
        const color = l.n === 6 ? HUE.compute : HUE.line;
        return <g key={l.n}>
          {l.path
            ? <><path d={l.path} fill="none" stroke={color} strokeWidth="2" strokeDasharray="6 4" />
              <Arrow x1={l.head[0]} y1={l.head[1]} x2={l.head[2]} y2={l.head[3]} color={color} /></>
            : <Arrow x1={l.seg[0]} y1={l.seg[1]} x2={l.seg[2]} y2={l.seg[3]} color={color} dashed={l.n === 6} />}
          {l.n > 0 && <g>
            <circle cx={l.badge[0]} cy={l.badge[1]} r="13" fill="#1b1b1b" stroke={HUE.compute} strokeWidth="2" />
            <text x={l.badge[0]} y={l.badge[1] + 5} textAnchor="middle" fill={HUE.compute} className="as-on-fill" style={{ fontSize: 15 }}>{l.n}</text>
          </g>}
        </g>;
      })}
    </Figure>
    <ol className="as-delay-key">
      <li><strong>Scrape:</strong> Prometheus reads each engine's metrics every 15 s to 1 min (its default interval is 1 min).</li>
      <li><strong>Decide:</strong> the HPA controller runs every 15 s; KEDA queries its trigger every 30 s by default.</li>
      <li><strong>Desired count:</strong> the Deployment's replica field changes and a new pod object is created at once.</li>
      <li><strong>Placement:</strong> if no node has a free GPU, the pod stays Pending and a node autoscaler provisions one.</li>
      <li><strong>Start-up:</strong> a new node, the container image and the model weights each take seconds to minutes.</li>
      <li><strong>Ready:</strong> after its readiness check passes, the replica is added to the endpoints the load balancer uses.</li>
    </ol>
  </>;
}

/* ---------- 3. What a replica's metrics show ---------- */

// A constructed replica: its KV pool holds 200 average-length requests at once.
const POOL = 200;
export function signalState(n) {
  const running = Math.min(n, POOL);
  const waiting = n - running;
  const stepMs = running ? 25 + 0.05 * running : 0;      // a decode step for the whole batch
  const busy = running ? stepMs / (stepMs + 1) : 0;       // 1 ms of scheduling between steps
  return { running, waiting, stepMs, busy, kv: running / POOL };
}

export function SignalLab() {
  const [n, setN] = useState(40);
  const frame = useFrame(680);
  const { W } = frame;
  const s = signalState(n);
  const pad = 6; const inner = W - 2 * pad;
  // Panel 1: one second of kernel activity.
  const p1 = 34; const stripH = 34;
  const steps = [];
  if (s.running) {
    let t = 0;
    while (t < 1000) { const end = Math.min(1000, t + s.stepMs); steps.push([t, end]); t = end + 1; }
  }
  const xs = ms => pad + (ms / 1000) * inner;
  // Panel 2: the KV pool as 200 cells.
  const p2 = p1 + stripH + 62; const cols = W < 520 ? 20 : 40; const rows = POOL / cols;
  const cell = Math.min(16, (inner - (cols - 1) * 2) / cols);
  const gridW = cols * cell + (cols - 1) * 2;
  // Panel 3: waiting requests as dots.
  const p3 = p2 + rows * (cell + 2) + 62;
  const shown = Math.min(s.waiting, 100); const dotCols = Math.max(10, Math.floor(inner / 16));
  const dotRows = Math.max(1, Math.ceil(100 / dotCols));
  const H = p3 + dotRows * 16 + 30;
  return <section className="flow-lab" aria-label="One replica's metrics as load grows">
    <Figure frame={frame} id="signal-lab" height={H}
      label={`One replica with ${n} requests: GPU kernels busy ${fmt(s.busy * 100, 0)} percent of the time, KV cache ${fmt(s.kv * 100, 0)} percent full, ${s.waiting} requests waiting.`}>
      <Label x={pad} y={20}>{`GPU kernels over one second: busy ${fmt(s.busy * 100, 0)}% of the time`}</Label>
      <rect x={pad} y={p1} width={inner} height={stripH} fill="none" stroke="#444" />
      {steps.map(([a, b], i) => <rect key={i} x={xs(a)} y={p1 + 1} width={Math.max(0.5, xs(b) - xs(a))} height={stripH - 2} fill={HUE.compute} opacity="0.9" />)}
      {!s.running && <Label x={pad + inner / 2} y={p1 + 23} anchor="middle" fill={HUE.muted}>idle: no kernels</Label>}
      <Label x={pad} y={p2 - 14}>{`KV-cache pool: ${s.running} of ${POOL} request slots in use (${fmt(s.kv * 100, 0)}%)`}</Label>
      {Array.from({ length: POOL }, (_, i) => <rect key={i} x={pad + (i % cols) * (cell + 2)} y={p2 + Math.floor(i / cols) * (cell + 2)}
        width={cell} height={cell} rx="2" fill={i < s.running ? HUE.kv : 'none'} stroke={i < s.running ? 'none' : '#4a4a4a'} />)}
      <Label x={pad} y={p3 - 14}>{s.waiting ? `Waiting for a KV slot: ${s.waiting} request${s.waiting === 1 ? '' : 's'}` : 'Waiting for a KV slot: none'}</Label>
      {Array.from({ length: shown }, (_, i) => <circle key={i} cx={pad + 7 + (i % dotCols) * 16} cy={p3 + 7 + Math.floor(i / dotCols) * 16} r="6" fill={HUE.short} />)}
      {!s.waiting && <line x1={pad} x2={pad + gridW} y1={p3 + 7} y2={p3 + 7} stroke="#444" strokeDasharray="4 4" />}
    </Figure>
    <FlowControls>
      <FlowSlider name="Requests sent to this replica" value={n} min={0} max={300} step={5} onChange={setN} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {'Kernels busy '}<strong>{fmt(s.busy * 100, 0)}%</strong>{'; KV cache '}<strong>{fmt(s.kv * 100, 0)}%</strong>
      {' full; '}<strong>{s.waiting}</strong>{' waiting; each decode step takes '}<strong>{fmt(s.stepMs, 1)} ms</strong>{'.'}
    </FlowReadout>
  </section>;
}

/* ---------- 4. A new replica's life ---------- */

export const PHASES = {
  node: [['decide', 15], ['add a GPU node', 180], ['schedule + pull image', 60], ['load weights', 175], ['warm up', 20]],
  warm: [['decide', 15], ['schedule + pull image', 60], ['load weights', 175], ['warm up', 20]],
};
const SERVE_MIN = 30; const DRAIN_S = 45;

export function LifecycleLab() {
  const [mode, setMode] = useState('node');
  const frame = useFrame(680);
  const { W, narrow } = frame;
  const phases = PHASES[mode];
  let t = 0;
  const rows = phases.map(([name, s]) => { const r = { name, start: t, end: t + s }; t += s; return r; });
  const ready = t;
  const serveEnd = ready + SERVE_MIN * 60; const gone = serveEnd + DRAIN_S;
  // Piecewise time axis: 0-10 min to scale, a break, then the last 2.5 minutes before removal.
  const labelW = narrow ? 0 : 262;
  const L = 6 + labelW; const R = W - 10; const split = L + (R - L) * 0.72; const resume = split + 22;
  const tailStart = serveEnd - 105;
  const x = s => (s <= 600 ? L + (s / 600) * (split - L) : resume + ((s - tailStart) / (gone - tailStart)) * (R - resume));
  const rowH = narrow ? 50 : 34; const top = 26;
  const allRows = [
    { name: 'GPU rented', start: 0, end: gone, kind: 'rent' },
    { name: 'serving requests', start: ready, end: serveEnd, kind: 'serve' },
    ...rows.map(r => ({ ...r, kind: 'phase' })),
    { name: 'drain: finish in-flight', start: serveEnd, end: gone, kind: 'drain' },
  ];
  const H = top + allRows.length * rowH + 64;
  const bar = (r, y) => {
    const segs = r.end <= 600 || r.start >= tailStart ? [[r.start, r.end]]
      : [[r.start, 600], [tailStart, r.end]].filter(([a, b]) => b > a);
    const fill = { rent: HUE.compute, serve: HUE.reactive, phase: '#77736b', drain: HUE.short }[r.kind];
    return segs.map(([a, b], i) => <rect key={i} x={x(a)} y={y} width={Math.max(2, x(b) - x(a))} height={narrow ? 16 : 18} rx="3"
      fill={fill} opacity={r.kind === 'rent' ? 0.35 : 0.9} />);
  };
  const clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  return <section className="flow-lab" aria-label="A replica's life from scale-up to removal">
    <Figure frame={frame} id="lifecycle-lab" height={H}
      label={`Time line of one replica: it is requested at 0:00 and Ready at ${clock(ready)}; it serves for ${SERVE_MIN} minutes, then drains for ${DRAIN_S} seconds before removal. The GPU is rented the whole time.`}>
      {allRows.map((r, i) => {
        const y = top + i * rowH + (narrow ? 20 : 0);
        const text = r.kind === 'phase' ? `${r.name} (${r.end - r.start} s)` : r.name;
        return <g key={r.name}>
          {bar(r, y)}
          <Label x={narrow ? 6 : L - 10} y={narrow ? y - 5 : y + 14} anchor={narrow ? 'start' : 'end'} fill={r.kind === 'phase' ? HUE.text : HUE.muted}>{text}</Label>
        </g>;
      })}
      <path d={`M ${x(ready)} ${H - 54} l -6 -10 h 12 z`} fill={HUE.reactive} />
      {x(ready) + 10 + textWidth(`Ready ${clock(ready)}`) <= split - 4
        ? <Label x={x(ready) + 10} y={H - 58} fill={HUE.reactive}>{`Ready ${clock(ready)}`}</Label>
        : <Label x={x(ready) - 10} y={H - 58} anchor="end" fill={HUE.reactive}>{`Ready ${clock(ready)}`}</Label>}
      <line x1={L} x2={split} y1={H - 52} y2={H - 52} stroke={HUE.line} />
      <line x1={resume} x2={R} y1={H - 52} y2={H - 52} stroke={HUE.line} />
      <path d={`M ${split + 3} ${H - 44} l 6 -16 M ${split + 11} ${H - 44} l 6 -16`} stroke={HUE.line} />
      {(narrow ? [0, 300, 600] : [0, 120, 240, 360, 480, 600]).map(s => <Label key={s} x={x(s)} y={H - 30} anchor={s === 0 ? 'start' : 'middle'} fill={HUE.muted}>{clock(s)}</Label>)}
      <Label x={R} y={H - 30} anchor="end" fill={HUE.muted}>{clock(gone)}</Label>
      <Label x={L} y={H - 4} fill={HUE.muted}>{narrow ? 'min:s after the decision' : 'minutes:seconds after the scale-up decision'}</Label>
    </Figure>
    <FlowControls>
      <FlowChoice label="When the scale-up starts" value={mode} onChange={setMode}
        options={[['node', 'no GPU free: add a node'], ['warm', 'a GPU node is free']]} />
    </FlowControls>
    <FlowReadout>
      {'Requested at 0:00, Ready at '}<strong>{clock(ready)}</strong>{'. Over its '}<strong>{fmt(gone / 60, 1)} rented minutes</strong>
      {' it spends '}<strong>{fmt(ready / 60, 1)} min</strong>{' starting, '}<strong>{SERVE_MIN} min</strong>{' serving and '}
      <strong>{DRAIN_S} s</strong>{' draining.'}
    </FlowReadout>
  </section>;
}

/* ---------- 5. Flapping: the same policy with and without a scale-down window ---------- */

function useTrace() { return useMemo(() => demandTrace(), []); }

function CapacityPanel({ trace, run, start, end, x0, y0, w, h, maxY, title }) {
  const x = t => x0 + ((t - start) / (end - start)) * w;
  const y = v => y0 + h - (v / maxY) * h;
  let demandPath = ''; let capPath = ''; let rentPath = '';
  for (let t = start; t < end; t += 1) {
    demandPath += `${t === start ? 'M' : 'L'} ${x(t).toFixed(1)} ${y(trace[t]).toFixed(1)} `;
    const c = run.ready[t] * MU;
    capPath += t === start ? `M ${x(t).toFixed(1)} ${y(c).toFixed(1)} ` : `H ${x(t).toFixed(1)} V ${y(c).toFixed(1)} `;
    const rent = (run.ready[t] + run.loading[t]) * MU;
    rentPath += t === start ? `M ${x(t).toFixed(1)} ${y(rent).toFixed(1)} ` : `H ${x(t).toFixed(1)} V ${y(rent).toFixed(1)} `;
  }
  const startsAt = [];
  for (let t = start; t < end; t += 1) {
    const now = run.ready[t] + run.loading[t]; const before = run.ready[t - 1] + run.loading[t - 1];
    if (now > before) startsAt.push(t);
  }
  return <g>
    <Label x={x0} y={y0 - 10}>{title}</Label>
    {[0, 5, 10, 15, 20].filter(v => v <= maxY).map(v => <g key={v}>
      <line x1={x0} x2={x0 + w} y1={y(v)} y2={y(v)} stroke="#2e2e2e" />
      <Label x={x0 - 6} y={y(v) + 5} anchor="end" fill={HUE.muted}>{v}</Label>
    </g>)}
    <path d={demandPath} fill="none" stroke={HUE.demand} strokeWidth="1.5" />
    <path d={`${rentPath} H ${x(end)}`} fill="none" stroke={HUE.compute} strokeWidth="1.5" strokeDasharray="5 3" />
    <path d={`${capPath} H ${x(end)}`} fill="none" stroke={HUE.reactive} strokeWidth="2.5" />
    {startsAt.map(t => <path key={t} d={`M ${x(t)} ${y0 + h + 4} l -5 9 h 10 z`} fill={HUE.compute} />)}
  </g>;
}

export function FlapFigure() {
  const trace = useTrace();
  const frame = useFrame(680);
  const { W } = frame;
  const start = 2 * DAY + 660; const end = 2 * DAY + 780;
  const runs = [0, 30].map(w => simulate(trace, 'reactive', 5, w));
  const sums = runs.map(r => summarise(trace, r, start, end));
  const x0 = 34; const w = W - x0 - 8; const h = 160; const gap = 76;
  const H = 30 + 2 * h + gap + 58;
  const xt = t => x0 + (t / 120) * w;
  return <>
    <ul className="as-key" aria-hidden="true">
      <li><span className="as-swatch" style={{ background: HUE.demand }} />demand</li>
      <li><span className="as-swatch" style={{ background: HUE.reactive }} />ready capacity</li>
      <li><span className="as-swatch as-swatch--dash" style={{ color: HUE.compute }} />rented, including loading</li>
      <li><span style={{ color: HUE.compute }}>▲</span>a replica is started</li>
    </ul>
    <Figure frame={frame} id="flap-figure" height={H}
      label={`Two panels, 11:00 to 13:00 on day 3, reactive policy with a 5-minute load: with no scale-down window the fleet starts ${sums[0].replica_starts} replicas; with a 30-minute window it starts ${sums[1].replica_starts}.`}>
      <CapacityPanel trace={trace} run={runs[0]} start={start} end={end} x0={x0} y0={30} w={w} h={h} maxY={20}
        title={`no scale-down window: ${sums[0].replica_starts} starts in two hours`} />
      <CapacityPanel trace={trace} run={runs[1]} start={start} end={end} x0={x0} y0={30 + h + gap} w={w} h={h} maxY={20}
        title={`30-minute window: ${sums[1].replica_starts} starts`} />
      {[0, 30, 60, 90, 120].map(m => <Label key={m} x={xt(m)} y={H - 28} anchor={m === 0 ? 'start' : m === 120 ? 'end' : 'middle'} fill={HUE.muted}>
        {`${11 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`}</Label>)}
      <Label x={x0} y={H - 7} fill={HUE.muted}>k tok/s, day 3</Label>
    </Figure>
  </>;
}

/* ---------- 6. Draining a spot replica ---------- */

// Same requests, speed and margin as spot_drain.py.
export const IN_FLIGHT = [['A', 800, 400, 240], ['B', 2200, 300, 900], ['C', 600, 1200, 1800],
  ['D', 1500, 700, 3300], ['E', 3000, 500, 4500], ['F', 400, 100, 600]];
const SPEED = 30; const MARGIN = 5;

export function drainPlan(notice) {
  return IN_FLIGHT.map(([name, prompt, done, left]) => {
    const seconds = left / SPEED;
    return { name, seconds, finish: seconds <= notice - MARGIN, recompute: prompt + done };
  });
}

export function DrainLab() {
  const [notice, setNotice] = useState(120);
  const frame = useFrame(680);
  const { W } = frame;
  const plan = drainPlan(notice);
  const L = 92; const R = W - 12; const top = 34; const rowH = 34;
  const x = s => L + (s / 160) * (R - L);
  const H = top + plan.length * rowH + 56;
  const moved = plan.filter(p => !p.finish);
  return <section className="flow-lab" aria-label="Draining a spot replica after its notice">
    <Figure frame={frame} id="drain-lab" height={H}
      label={`Six in-flight requests on a spot replica with a ${notice}-second notice: ${plan.filter(p => p.finish).map(p => p.name).join(', ')} finish in place; ${moved.map(p => p.name).join(', ') || 'none'} must move.`}>
      <line x1={x(notice - MARGIN)} x2={x(notice - MARGIN)} y1={top - 14} y2={H - 44} stroke={HUE.short} strokeDasharray="5 4" />
      <line x1={x(notice)} x2={x(notice)} y1={top - 14} y2={H - 44} stroke={HUE.short} strokeWidth="2.5" />
      <Label x={x(notice) + (notice > 100 ? -6 : 6)} y={top - 18} anchor={notice > 100 ? 'end' : 'start'} fill={HUE.short}>{`reclaimed at ${notice} s`}</Label>
      {plan.map((p, i) => {
        const y = top + i * rowH;
        const cut = Math.min(p.seconds, notice - MARGIN);
        const end = Math.min(p.seconds, 160);
        return <g key={p.name}>
          <Label x={6} y={y + 15} fill={p.finish ? HUE.text : HUE.short}>{`${p.name}  ${fmt(p.seconds, 0)} s`}</Label>
          <rect x={L} y={y} width={Math.max(2, x(cut) - L)} height="20" rx="3" fill={p.finish ? HUE.reactive : HUE.short} opacity="0.9" />
          {!p.finish && <rect x={x(cut)} y={y} width={Math.max(2, x(end) - x(cut))} height="20" rx="3" fill="none" stroke={HUE.short} strokeDasharray="4 3" />}
        </g>;
      })}
      <line x1={L} x2={R} y1={H - 44} y2={H - 44} stroke={HUE.line} />
      {[0, 40, 80, 120, 160].map(s => <Label key={s} x={x(s)} y={H - 24} anchor={s === 160 ? 'end' : 'middle'} fill={HUE.muted}>{s}</Label>)}
      <Label x={L} y={H - 4} fill={HUE.muted}>seconds after the notice</Label>
      <Label x={6} y={top - 18} fill={HUE.muted}>request, time left</Label>
    </Figure>
    <FlowControls>
      <FlowChoice label="Notice before the replica is reclaimed" value={notice} onChange={setNotice}
        options={[[120, '120 s'], [30, '30 s']]} />
    </FlowControls>
    <FlowReadout>
      {'Finish in place: '}<strong>{plan.filter(p => p.finish).map(p => p.name).join(', ')}</strong>{'. Move to another replica: '}
      <strong>{moved.map(p => p.name).join(', ') || 'none'}</strong>
      {moved.length ? <>{', which recomputes '}<strong>{moved.reduce((a, p) => a + p.recompute, 0).toLocaleString('en-US')} tokens</strong>{' of prompt and earlier output.'}</> : '.'}
    </FlowReadout>
  </section>;
}
