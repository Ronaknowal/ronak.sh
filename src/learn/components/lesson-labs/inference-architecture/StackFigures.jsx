import { HUE, useFrame, wrap, Label, Arrowheads, useSvgId, fmtMs } from './ArchitecturePrimitives.jsx';
import { unloaded, STACK } from '../../../data/inference-architecture-models.js';

const ROWS = [
  { key: 'client', title: 'Client app', sub: 'sends the prompt, shows tokens', hue: HUE.client },
  { key: 'edge', title: 'Edge', sub: 'TLS, nearest region', hue: HUE.edge },
  { key: 'gateway', title: 'Gateway', sub: 'auth · validate · quota · input check', hue: HUE.gateway, cold: 'quota ledger' },
  { key: 'router', title: 'Router + pool balancer', sub: 'pick pool and worker; requests wait here', hue: HUE.router, cold: 'model registry and health' },
  { key: 'workers', title: 'Worker pool', hue: HUE.worker, cold: 'autoscaler' },
  { key: 'output', title: 'Output path', sub: 'output check · stream relay', hue: HUE.output, cold: 'metrics, logs, traces, billing (fed by every tier)' },
];

// The serving stack: tiers top to bottom, the request's path down the middle,
// the token stream's path back up the right side, and cold-path services on the left.
export function StackMap() {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const scw = small * 0.58;
  const pad = fs * 0.5;
  const laneW = fs * 2.4;
  const gap = fs * 0.9;
  const coldW = Math.max(9 * cw, Math.min(width * 0.28, 16 * cw));
  const x0 = coldW + gap;
  const mainW = width - x0 - laneW;
  const lineH = fs * 1.25;
  const sLineH = small * 1.2;
  const gapY = fs * 2.3;
  const subChars = Math.max(8, Math.floor((mainW - 2 * pad) / scw));
  const coldChars = Math.max(6, Math.floor((coldW - 2 * pad) / scw));
  const workerW = (mainW - pad * 3) / 2;
  const cellH = small * 1.7;
  let y = fs * 0.4;
  const rows = ROWS.map(row => {
    const titleLines = wrap(row.title, Math.floor((mainW - 2 * pad) / cw));
    const subLines = row.sub ? wrap(row.sub, subChars) : [];
    let h = pad * 2 + titleLines.length * lineH + subLines.length * sLineH;
    if (row.key === 'workers') h = pad * 2 + titleLines.length * lineH + 3 * (cellH + pad * 0.5) + pad * 1.2 + small * 1.7;
    const coldLines = row.cold ? wrap(row.cold, coldChars) : [];
    h = Math.max(h, coldLines.length * sLineH + pad * 2);
    const placed = { ...row, y, h, titleLines, subLines, coldLines };
    y += h + gapY;
    return placed;
  });
  const height = y - gapY + fs * 0.6;
  const reqX = x0 + mainW * 0.32;
  const resX = x0 + mainW * 0.72;
  const laneX = x0 + mainW + laneW * 0.5;
  const byKey = Object.fromEntries(rows.map(r => [r.key, r]));
  const hop = (n, cx, cy, color) => <g key={`hop${n}`}>
    <circle cx={cx} cy={cy} r={fs * 0.72} fill="#111" stroke={color} strokeWidth="1.6" />
    <text x={cx} y={cy + fs * 0.33} fontSize={small} textAnchor="middle" fill={HUE.text} fontWeight="700">{n}</text>
  </g>;
  const down = (from, to, x, color, n) => {
    const y1 = from.y + from.h, y2 = to.y;
    return <g key={`d${n}`}>
      <line x1={x} y1={y1 + 2} x2={x} y2={y2 - 2} stroke={color} strokeWidth="2.2" markerEnd={`url(#${id}-${n > 4 ? 'out' : 'req'})`} />
      {hop(n, x - fs * 1.15, (y1 + y2) / 2, color)}
    </g>;
  };
  const up = (from, to, x, color, n) => {
    const y1 = from.y, y2 = to.y + to.h;
    return <g key={`u${n}`}>
      <line x1={x} y1={y1 - 2} x2={x} y2={y2 + 2} stroke={color} strokeWidth="2.2" markerEnd={`url(#${id}-out)`} />
      {hop(n, x + fs * 1.15, (y1 + y2) / 2, color)}
    </g>;
  };
  const w = byKey.workers;
  const workerTop = w.y + pad + w.titleLines.length * lineH + pad * 0.4;
  const out = byKey.output, edge = byKey.edge;
  const hop6Y = (byKey.gateway.y + byKey.router.y + byKey.router.h) / 2;
  return <figure className="ia-figure" data-figure="stack-map" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="The serving stack. A request travels down from the client through the edge, the gateway and the router to a worker. Its tokens travel from the worker through the output path and back up to the client. Cold-path services on the left connect to the gateway, router, workers and output path with dashed lines.">
      <Arrowheads id={id} colors={{ req: HUE.text, out: HUE.output }} />
      {rows.map(row => <g key={row.key}>
        {row.cold && <g>
          <rect x={1} y={row.y} width={coldW - 2} height={row.h} rx="4" fill="none" stroke={HUE.cold} strokeDasharray="5 4" strokeWidth="1.4" />
          <Label x={pad + 1} y={row.y + pad + small * 0.85} size={small} fill={HUE.muted} lines={row.coldLines} />
          <line x1={coldW} y1={row.y + row.h / 2} x2={x0} y2={row.y + row.h / 2} stroke={HUE.cold} strokeDasharray="5 4" strokeWidth="1.4" />
        </g>}
        <rect x={x0} y={row.y} width={mainW} height={row.h} rx="5" fill="#151517" stroke={row.hue} strokeWidth="2" />
        <Label x={x0 + pad} y={row.y + pad + fs * 0.85} size={fs} weight={600} fill={row.hue} lines={row.titleLines} lineGap={1.25} />
        {row.subLines.length > 0 && <Label x={x0 + pad} y={row.y + pad + row.titleLines.length * lineH + small * 0.85}
          size={small} fill={HUE.text} lines={row.subLines} />}
      </g>)}
      {[0, 1].map(i => {
        const wx = x0 + pad + i * (workerW + pad);
        return <g key={`w${i}`}>
          <rect x={wx} y={workerTop} width={workerW} height={3 * (cellH + pad * 0.5) + pad * 0.6} rx="4" fill="none" stroke={HUE.worker} strokeWidth="1.3" />
          {['scheduler', 'KV pool', 'GPU'].map((part, j) => {
            const cy = workerTop + pad * 0.5 + j * (cellH + pad * 0.5);
            return <g key={part}>
              <rect x={wx + pad * 0.5} y={cy} width={workerW - pad} height={cellH} rx="3" fill="#2a1a20" stroke="none" />
              <Label x={wx + workerW / 2} y={cy + cellH * 0.5 + small * 0.35} size={small} anchor="middle" lines={[part]} />
            </g>;
          })}
          <Label x={wx + workerW / 2} y={workerTop + 3 * (cellH + pad * 0.5) + pad * 0.6 + small * 1.05}
            size={small} anchor="middle" fill={HUE.muted} lines={[`worker ${i + 1}`]} />
        </g>;
      })}
      {down(byKey.client, edge, reqX, HUE.text, 1)}
      {down(edge, byKey.gateway, reqX, HUE.text, 2)}
      {down(byKey.gateway, byKey.router, reqX, HUE.text, 3)}
      {down(byKey.router, w, reqX, HUE.text, 4)}
      {down(w, out, resX, HUE.output, 5)}
      <path d={`M ${x0 + mainW} ${out.y + out.h / 2} H ${laneX} V ${hop6Y + fs * 1.1}`}
        fill="none" stroke={HUE.output} strokeWidth="2.2" />
      <path d={`M ${laneX} ${hop6Y - fs * 1.1} V ${edge.y + edge.h / 2} H ${x0 + mainW + 3}`}
        fill="none" stroke={HUE.output} strokeWidth="2.2" markerEnd={`url(#${id}-out)`} />
      {hop(6, laneX, hop6Y, HUE.output)}
      {up(edge, byKey.client, resX, HUE.output, 7)}
    </svg>
  </figure>;
}

// One request traced in time: the first panel zooms into the time to first token, the second
// shows the whole response. All values come from the page's model (latency_budget.py).
const SEGMENTS = [
  { key: 'netIn', label: 'network in', hue: HUE.edge },
  { key: 'gateway', label: 'gateway', hue: HUE.gateway },
  { key: 'router', label: 'router', hue: HUE.router },
  { key: 'queue', label: 'queue', hue: HUE.router, hatch: true },
  { key: 'prefill', label: 'prefill', hue: HUE.worker },
  { key: 'relay', label: 'relay', hue: HUE.output },
  { key: 'netOut', label: 'network out', hue: HUE.edge },
];

export function segmentsFor(wait, prefill, s = STACK) {
  const values = { netIn: s.networkOneWayMs, gateway: s.gatewayMs, router: s.routerMs, queue: wait, prefill, relay: s.relayMs, netOut: s.networkOneWayMs };
  let t = 0;
  return SEGMENTS.map(seg => {
    const start = t;
    t += values[seg.key];
    return { ...seg, start, ms: values[seg.key] };
  });
}

export function Waterfall({ rows, maxMs, title }) {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const nameW = 12 * cw;
  const valueW = 7 * cw;
  const plotX = nameW;
  const plotW = Math.max(60, width - nameW - valueW);
  const rowH = fs * 1.7;
  const top = fs * 1.6;
  const ttft = rows.at(-1).start + rows.at(-1).ms;
  const height = top + rows.length * rowH + fs * 3.6;
  const x = ms => plotX + (ms / maxMs) * plotW;
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
      <Arrowheads id={id} colors={{ b: HUE.text }} />
      <Label x={plotX} y={fs * 1.05} size={fs} fill={HUE.muted} lines={[title]} />
      {rows.map((r, i) => {
        const y = top + i * rowH;
        const w = Math.max(r.ms > 0 ? 2 : 0, x(r.start + r.ms) - x(r.start));
        return <g key={r.key}>
          <Label x={0} y={y + rowH * 0.62} size={fs} fill={r.hue} lines={[r.label]} />
          <line x1={plotX} y1={y + rowH - 1} x2={plotX + plotW} y2={y + rowH - 1} stroke="#2a2a2e" />
          {w > 0 && <rect x={x(r.start)} y={y + rowH * 0.2} width={w} height={rowH * 0.6} fill={r.hatch ? `url(#${id}-hatch)` : r.hue} stroke={r.hue} strokeWidth="1" />}
          <Label x={width - 2} y={y + rowH * 0.62} size={fs} anchor="end" lines={[r.ms > 0 ? fmtMs(r.ms) : '0 ms']} />
        </g>;
      })}
      {(() => {
        const y = top + rows.length * rowH + fs * 0.9;
        return <g>
          <line x1={x(0)} y1={y} x2={x(ttft)} y2={y} stroke={HUE.text} strokeWidth="1.6" markerStart={`url(#${id}-b)`} markerEnd={`url(#${id}-b)`} />
          <Label x={x(0)} y={y + fs * 1.8} size={fs} weight={600} lines={[`time to first token ${fmtMs(ttft)}`]} />
        </g>;
      })()}
    </svg>
  </div>;
}

export function ResponseLine({ ttft, tpot, tokens, maxMs, label }) {
  const { ref, width, fs, cw } = useFrame();
  const tickText = `ticks every 10 tokens; TPOT ${tpot.toFixed(1)} ms`;
  const tickLines = tickText.length * cw < width - 4 ? [tickText] : wrap(tickText, Math.floor((width - 4) / cw));
  const id = useSvgId();
  const plotW = width - 4;
  const x = ms => 2 + (ms / maxMs) * plotW;
  const e2e = ttft + (tokens - 1) * tpot;
  const h = fs * 7.4 + (tickLines.length - 1) * fs * 1.2;
  const barY = fs * 1.6;
  const barH = fs * 1.2;
  const ticks = [];
  for (let k = 0; k < tokens; k += 10) ticks.push(ttft + k * tpot);
  const zoomX1 = x(ttft), zoomX2 = x(ttft + tpot);
  const tickLabelRight = tickLines.length === 1 && zoomX2 + fs * 0.4 + tickText.length * cw < width;
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img"
      aria-label={`${label}: first token at ${fmtMs(ttft)}, then one token every ${tpot.toFixed(1)} ms, last token at ${fmtMs(e2e)}.`}>
      <Arrowheads id={id} colors={{ b: HUE.text }} />
      <Label x={2} y={fs * 1.05} size={fs} fill={HUE.muted} lines={[label]} />
      <rect x={x(0)} y={barY} width={Math.max(2, x(ttft) - x(0))} height={barH} fill="#3a3a40" stroke={HUE.text} strokeWidth="1" />
      <line x1={x(ttft)} y1={barY + barH / 2} x2={x(e2e)} y2={barY + barH / 2} stroke={HUE.worker} strokeWidth="1.4" />
      {ticks.map((t, i) => <line key={i} x1={x(t)} y1={barY} x2={x(t)} y2={barY + barH} stroke={HUE.worker} strokeWidth={i === 0 ? 2.4 : 1.4} />)}
      <line x1={x(e2e)} y1={barY - fs * 0.3} x2={x(e2e)} y2={barY + barH + fs * 0.3} stroke={HUE.worker} strokeWidth="2.4" />
      <Label x={x(0)} y={barY + barH + fs * 1.3} size={fs} lines={[`first token ${fmtMs(ttft)}`]} />
      <Label x={width - 2} y={barY + barH + fs * 2.7} size={fs} anchor="end" fill={HUE.worker}
        lines={[`token ${tokens} at ${fmtMs(e2e)}`]} />
      <Label x={tickLabelRight ? zoomX2 + fs * 0.4 : 2} y={barY + barH + fs * 4.1} size={fs} fill={HUE.muted}
        lines={tickLines} />
      <line x1={zoomX1} y1={barY - fs * 0.25} x2={zoomX1} y2={barY + barH + fs * 0.25} stroke={HUE.text} strokeWidth="1" />
    </svg>
  </div>;
}

// The static first view: one request with nothing else running.
export function TracedRequest() {
  const one = unloaded(1200);
  const rows = segmentsFor(0, one.prefill);
  return <figure className="ia-figure" data-figure="traced-request">
    <Waterfall rows={rows} maxMs={one.ttft} title="first 223 ms, one row per stage" />
    <ResponseLine ttft={one.ttft} tpot={one.tpot} tokens={STACK.outputTokens} maxMs={one.e2e} label="the whole response, 150 output tokens" />
  </figure>;
}

// Static: the overload loop, with the two places a mitigation cuts it.
export function CascadeLoop() {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const nodes = [
    ['A worker group is lost or slows', HUE.worker],
    ['Requests wait longer in the pool queue', HUE.router],
    ['Clients reach their timeout', HUE.client],
    ['Clients send retries', HUE.client],
    ['Arrivals rise above new demand', HUE.gateway],
  ];
  const loopW = fs * 3.2;
  const cutW = Math.min(14 * cw, width * 0.36);
  const boxX = loopW;
  const boxW = width - loopW - cutW - fs * 0.6;
  const chars = Math.max(10, Math.floor((boxW - fs) / cw));
  const pad = fs * 0.5;
  const gapY = fs * 1.6;
  let y = fs * 0.3;
  const placed = nodes.map(([text, hue]) => {
    const lines = wrap(text, chars);
    const h = lines.length * fs * 1.25 + pad * 2;
    const p = { text, hue, lines, y, h };
    y += h + gapY;
    return p;
  });
  const height = y - gapY + fs * 0.6;
  const cuts = { 1: 'deadline, shed load early', 3: 'retry budget, back-off with jitter' };
  const cutChars = Math.max(8, Math.floor((cutW - fs * 0.4) / (fs * 0.86 * 0.58)));
  const lx = loopW * 0.45;
  const last = placed.at(-1), second = placed[1];
  return <figure className="ia-figure" data-figure="cascade-loop" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="A positive feedback loop: a lost worker group makes requests wait longer, clients time out and retry, arrivals rise, which makes requests wait longer again. A deadline with early load shedding cuts the loop at the queue; a retry budget with back-off and jitter cuts it at the retries.">
      <Arrowheads id={id} colors={{ n: HUE.text, loop: HUE.bad }} />
      {placed.map((p, i) => <g key={i}>
        <rect x={boxX} y={p.y} width={boxW} height={p.h} rx="5" fill="#151517" stroke={p.hue} strokeWidth="1.8" />
        <Label x={boxX + pad} y={p.y + pad + fs * 0.85} size={fs} lines={p.lines} lineGap={1.25} />
        {i < placed.length - 1 && <line x1={boxX + boxW / 2} y1={p.y + p.h + 2} x2={boxX + boxW / 2} y2={placed[i + 1].y - 2}
          stroke={HUE.text} strokeWidth="1.8" markerEnd={`url(#${id}-n)`} />}
        {cuts[i] && <g>
          <line x1={boxX + boxW + 2} y1={p.y + p.h / 2} x2={boxX + boxW + fs * 0.6} y2={p.y + p.h / 2} stroke={HUE.gateway} strokeWidth="1.6" />
          <Label x={boxX + boxW + fs * 0.75} y={p.y + p.h / 2 - (wrap(cuts[i], cutChars).length - 1) * fs * 0.86 * 0.6 + fs * 0.3}
            size={fs * 0.86 < 12 ? 12 : fs * 0.86} fill={HUE.gateway} lines={wrap(cuts[i], cutChars)} />
        </g>}
      </g>)}
      <path d={`M ${boxX} ${last.y + last.h / 2} H ${lx} V ${second.y + second.h / 2} H ${boxX - 2}`}
        fill="none" stroke={HUE.bad} strokeWidth="2" markerEnd={`url(#${id}-loop)`} />
      <text className="ia-label" fontSize={Math.max(12, fs * 0.86)} fill={HUE.bad} textAnchor="middle"
        transform={`translate(${lx - fs * 0.55} ${(second.y + last.y + last.h) / 2}) rotate(-90)`}>feeds back</text>
    </svg>
  </figure>;
}

// Static: one decode loop feeding three bounded client buffers.
export function RelayBuffers() {
  const { ref, width, fs, cw } = useFrame();
  const clients = [
    { name: 'A reads 40/s', filled: 1, full: false },
    { name: 'B reads 40/s', filled: 2, full: false },
    { name: 'C reads 10/s', filled: 8, full: true },
  ];
  const id = useSvgId();
  const loopW = Math.min(width * 0.34, 15 * cw);
  const cells = 8;
  const bufX = loopW + fs * 2.2;
  const bufW = width - bufX - 2;
  const cell = Math.min(fs * 1.6, bufW / cells);
  const rowH = fs * 4.6;
  const top = fs * 0.4;
  const height = top + clients.length * rowH + fs * 0.4;
  const loopLines = wrap('decode loop: one chunk per stream every 25 ms', Math.floor((loopW - fs * 0.6) / cw));
  const loopH = loopLines.length * fs * 1.25 + fs;
  const loopY = (height - loopH) / 2;
  return <figure className="ia-figure" data-figure="relay-buffers" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="A decode loop writes one chunk per stream every 25 milliseconds into three buffers of eight chunks. Clients A and B read as fast as chunks arrive and their buffers hold one or two chunks. Client C reads 10 chunks per second; its buffer is full, so the relay closes that stream instead of pausing the loop.">
      <Arrowheads id={id} colors={{ a: HUE.output }} />
      <rect x={1} y={loopY} width={loopW - 2} height={loopH} rx="5" fill="#151517" stroke={HUE.worker} strokeWidth="1.8" />
      <Label x={fs * 0.4} y={loopY + fs * 0.5 + fs * 0.85} size={fs} lines={loopLines} lineGap={1.25} />
      {clients.map((c, i) => {
        const y = top + i * rowH;
        const by = y + fs * 1.7;
        return <g key={c.name}>
          <line x1={loopW} y1={loopY + loopH / 2} x2={bufX - 3} y2={by + cell / 2} stroke={HUE.output} strokeWidth="1.5" markerEnd={`url(#${id}-a)`} />
          <Label x={bufX} y={y + fs * 1.1} size={fs} fill={c.full ? HUE.bad : HUE.text} lines={[c.name]} />
          {Array.from({ length: cells }, (_, k) => <rect key={k} x={bufX + k * cell} y={by} width={cell - 2} height={cell - 2}
            fill={k < c.filled ? HUE.output : 'none'} stroke={c.full ? HUE.bad : HUE.output} strokeWidth={c.full ? 1.8 : 1} />)}
          {c.full && <Label x={bufX} y={by + cell + fs * 1.05} size={Math.max(12, fs * 0.86)} fill={HUE.bad}
            lines={['full: stream closed']} />}
        </g>;
      })}
    </svg>
  </figure>;
}

export { fmtMs };
