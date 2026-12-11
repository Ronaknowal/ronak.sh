import { Arrow, Drawing, ENGINE, EVAL, Figure, GATEWAY, INK, MUTED, RULE, TOOL, thousands } from './ObservabilityShared.jsx';
import { EVALS, TRACE } from '../../data/llm-observability-data.js';

const tierOf = name => {
  if (/^(engine request|queue|prefill|decode)$/.test(name)) return ENGINE;
  if (name.startsWith('execute_tool')) return TOOL;
  if (name.startsWith('evaluate')) return EVAL;
  return GATEWAY;
};

/* 1. One request's trace: every span on one time axis, nested under its parent. */
export function ObsTraceGantt() {
  const spans = TRACE.spans.map(([name, id, parent, start, end, depth]) => ({ name, id, parent, start, end, depth }));
  const index = Object.fromEntries(spans.map((s, i) => [s.id, i]));
  const tMax = 4400;
  return <Figure id="trace-gantt" caption={`One chat request, traced. Each bar is a span: one timed piece of work, drawn from its start to its end on the shared time axis (milliseconds after the request arrived). The tree lines on the left join each span to its parent, the span that started it; all ${spans.length} spans carry the same trace ID, ${TRACE.traceId.slice(0, 8)}…, so a tracing backend can assemble them. Colour shows which tier emitted the span: gateway blue, inference engine violet, tool amber, evaluation worker cyan. The engine's queue span is hollow because nothing is computed while a request waits. The white dot on the second decode bar, and the white tick on the time axis, mark the first token the user sees, ${thousands(TRACE.firstVisible)} ms in; the diamond marks the log line written when the second model call ended. The evaluation span starts after the answer was sent: it is part of the same trace because the queue message carried the trace context.`}>
    <Drawing mechanism="trace-gantt" label="Gantt chart of one request's spans, nested by parent" width={720} height={560} narrow={{ width: 360, height: 760 }}>
      {small => {
        const rowH = small ? 46 : 32, top = small ? 14 : 16;
        const x0 = small ? 12 : 262, x1 = small ? 300 : 700;
        const sx = t => x0 + t / tMax * (x1 - x0);
        const cy = i => top + i * rowH + (small ? 30 : 12);
        const textY = i => top + i * rowH + (small ? 12 : 17);
        const axisY = top + spans.length * rowH + (small ? 4 : 6);
        const nameX = d => 10 + d * 16 + (d ? 8 : 0);
        return <g>
          {spans.map((s, i) => {
            const p = index[s.parent];
            if (p === undefined) return null;
            const vx = 10 + spans[p].depth * 16 + 4;
            const y0 = small ? textY(p) + 5 : cy(p) + 7, y1 = small ? textY(i) - 5 : cy(i);
            return <path key={`t${i}`} d={`M${vx} ${y0} V${y1} H${nameX(s.depth) - 4}`} fill="none" stroke={RULE} strokeWidth="1.5" />;
          })}
          {spans.map((s, i) => {
            const tone = tierOf(s.name);
            const a = sx(s.start), b = Math.max(sx(s.end), a + 3), y = cy(i);
            const ms = `${thousands(s.end - s.start)} ms${s.id === TRACE.logSpan ? ', log line' : ''}`;
            const room = x1 + (small ? 58 : 18) - b;
            const right = room > ms.length * 7.4;
            return <g key={s.id}>
              <text x={nameX(s.depth)} y={textY(i)} fill={INK} className={s.depth === 0 ? 'obs-strong' : undefined}>{s.name}</text>
              {s.name === 'queue'
                ? <rect x={a} y={y - 7} width={b - a} height={14} fill="none" stroke={tone} strokeWidth="1.5" strokeDasharray="4 3" />
                : <rect x={a} y={y - 7} width={b - a} height={14} fill={tone} fillOpacity={s.name === 'decode' ? 0.55 : 0.85} stroke={tone} />}
              {s.id === TRACE.logSpan && <path d={`M${b} ${y - 8} L${b + 7} ${y} L${b} ${y + 8} L${b - 7} ${y} Z`} fill="white" />}
              <text x={right ? Math.max(b + (s.id === TRACE.logSpan ? 12 : 6), small ? 58 : 0) : a - 6} y={y + 5} textAnchor={right ? 'start' : 'end'} fill={MUTED}>{ms}</text>
            </g>;
          })}
          <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 1000, 2000, 3000, 4000].map(t => <line key={`k${t}`} x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 6} stroke={MUTED} />)}
          <line x1={sx(TRACE.firstVisible)} x2={sx(TRACE.firstVisible)} y1={axisY - 8} y2={axisY + 8} stroke="white" strokeWidth="3" />
          {spans.map((sp, i) => (sp.start === TRACE.firstVisible ? <circle key={`f${i}`} cx={sx(sp.start)} cy={cy(i)} r="6" fill="white" stroke="#121318" strokeWidth="1.5" /> : null))}
          {[0, 1000, 2000, 3000, 4000].map(t => <text key={t} x={sx(t)} y={axisY + 20} textAnchor={t === 0 ? 'start' : 'middle'} fill={MUTED}>{`${t / 1000} s`}</text>)}
          <text x={small ? x0 : sx(TRACE.firstVisible) + 6} y={axisY + 42} fill={INK}>{`first visible token, ${thousands(TRACE.firstVisible)} ms`}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

const Box = ({ x, y, w, h, title, lines = [], tone = MUTED, strong = true }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="4" fill={`${tone}1c`} stroke={tone} strokeWidth="1.5" />
  <text x={x + w / 2} y={y + 22} textAnchor="middle" fill={INK} className={strong ? 'obs-strong' : undefined}>{title}</text>
  {lines.map((l, k) => <text key={k} x={x + w / 2} y={y + 42 + 19 * k} textAnchor="middle" fill={MUTED}>{l}</text>)}
</g>;

const SINKS = [
  ['metrics', ['Prometheus pulls', '/metrics every 15 s'], MUTED],
  ['logs', ['local buffer, then', 'shipped to a store'], MUTED],
  ['spans', ['batched to a collector,', 'then a trace backend'], MUTED],
  ['eval samples', ['queue, then judge', 'workers, minutes later'], EVAL],
];

/* 2. Where each signal leaves the serving path. */
export function ObsSignalMap() {
  return <Figure id="signal-map" caption="The request path (solid white) runs from the client through the gateway to the inference engine, and tokens stream back the same way. The gateway forwards the trace context to the engine in a traceparent header. Each process also emits telemetry, drawn dashed: it is written to an in-process buffer or registry and leaves the request path at once, so a slow or failed telemetry backend cannot slow the answer. Prometheus pulls metrics on its own schedule; logs and spans are shipped in the background; a sample of finished requests is queued for evaluation and scored minutes later, carrying the same trace ID.">
    <Drawing mechanism="signal-map" label="Serving path with metric, log, span and evaluation taps" width={720} height={340} narrow={{ width: 360, height: 640 }}>
      {small => (small
        ? <g>
          <Box x={20} y={10} w={150} h={44} title="client" />
          <Arrow x1={70} y1={54} x2={70} y2={96} tone="white" />
          <Arrow x1={120} y1={96} x2={120} y2={56} tone="white" />
          <text x={128} y={82} fill={MUTED}>tokens</text>
          <Box x={20} y={98} w={150} h={50} title="gateway" tone={GATEWAY} />
          <Arrow x1={70} y1={148} x2={70} y2={196} tone="white" />
          <Arrow x1={120} y1={196} x2={120} y2={150} tone="white" />
          <text x={128} y={170} fill={INK}>traceparent</text>
          <text x={128} y={188} fill={MUTED}>down, tokens up</text>
          <Box x={20} y={198} w={150} h={50} title="engine" tone={ENGINE} />
          <path d="M170 123 H345" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <path d="M170 223 H345" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <path d="M345 123 V300" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <text x={10} y={288} fill={MUTED}>telemetry, off the request path</text>
          <path d="M92 300 H345" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          {SINKS.map(([title, lines, tone], k) => {
            const x = k % 2 ? 185 : 10, y = k < 2 ? 330 : 470;
            const ax = x + 82;
            return <g key={title}>
              {k < 2 && <Arrow x1={ax} y1={300} x2={ax} y2={328} dashed />}
              {k >= 2 && <path d={`M${ax} 300 V310 H${k === 2 ? 4 : 356} V456 H${ax} V468`} fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />}
              <Box x={x} y={y} w={165} h={100} title={title} lines={lines} tone={tone} />
            </g>;
          })}
          <text x={10} y={604} fill={MUTED}>solid: request path</text>
          <text x={10} y={626} fill={MUTED}>dashed: asynchronous telemetry</text>
        </g>
        : <g>
          <Box x={10} y={50} w={100} h={60} title="client" />
          <Box x={170} y={40} w={170} h={70} title="gateway" lines={['auth, route, filter']} tone={GATEWAY} />
          <Box x={430} y={40} w={180} h={70} title="inference engine" lines={['queue, prefill, decode']} tone={ENGINE} />
          <Arrow x1={110} y1={64} x2={168} y2={64} tone="white" />
          <Arrow x1={168} y1={96} x2={112} y2={96} tone="white" />
          <Arrow x1={340} y1={58} x2={428} y2={58} tone="white" />
          <Arrow x1={428} y1={96} x2={342} y2={96} tone="white" />
          <text x={385} y={26} textAnchor="middle" fill={INK}>traceparent</text>
          <line x1={385} x2={385} y1={32} y2={52} stroke={RULE} />
          <text x={385} y={128} textAnchor="middle" fill={MUTED}>tokens</text>
          <path d="M255 110 V160" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <path d="M520 110 V160" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <path d="M92 160 H628" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <text x={712} y={150} textAnchor="end" fill={MUTED}>off the request path</text>
          {SINKS.map(([title, lines, tone], k) => {
            const x = 10 + k * 177, ax = x + 82;
            return <g key={title}>
              <Arrow x1={ax} y1={160} x2={ax} y2={208} dashed />
              <Box x={x} y={210} w={165} h={96} title={title} lines={lines} tone={tone} />
            </g>;
          })}
          <text x={10} y={332} fill={MUTED}>solid: request path; dashed: asynchronous telemetry</text>
        </g>)}
    </Drawing>
  </Figure>;
}

/* 3. Pass rates with 95% intervals at two sample sizes. */
export function ObsEvalIntervals() {
  const rows = EVALS.map(([model, n, k, lo, hi]) => ({ model, n, k, lo, hi, tone: model === 'A' ? GATEWAY : ENGINE, truth: model === 'A' ? 0.82 : 0.78 }));
  return <Figure id="eval-intervals" caption="Two models graded on sampled answers, with their true pass rates 0.82 (A, blue) and 0.78 (B, violet) marked by short white ticks. With 10 graded answers each, both scored 8 of 10 and the 95% intervals run from 0.49 to 0.94: the sample cannot tell the models apart, or tell either from a model that passes half its answers. With 1,000 answers the intervals shrink to about ±0.025 and the gap starts to show, though the two intervals still overlap slightly.">
    <Drawing mechanism="eval-intervals" label="Pass rates and 95% Wilson intervals for two models at n = 10 and n = 1,000" width={720} height={318} narrow={{ width: 360, height: 360 }}>
      {small => {
        const x0 = small ? 16 : 150, x1 = small ? 344 : 700, sx = v => x0 + (v - 0.4) / 0.6 * (x1 - x0);
        const ys = small ? [70, 124, 218, 272] : [56, 104, 182, 230];
        const axisY = small ? 306 : 262;
        return <g>
          <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke={RULE} />
          {[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map(v => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={axisY} y2={axisY + 6} stroke={MUTED} />
            <text x={sx(v)} y={axisY + 20} textAnchor="middle" fill={MUTED}>{v.toFixed(1)}</text>
          </g>)}
          <text x={small ? x0 : 10} y={small ? 26 : ys[0] + 5} fill={INK} className="obs-strong">n = 10</text>
          <text x={small ? x0 : 10} y={small ? 174 : ys[2] + 5} fill={INK} className="obs-strong">n = 1,000</text>
          {rows.map((r, i) => {
            const y = ys[i];
            return <g key={i}>
              <line x1={sx(r.lo)} x2={sx(r.hi)} y1={y} y2={y} stroke={r.tone} strokeWidth="3" />
              <line x1={sx(r.lo)} x2={sx(r.lo)} y1={y - 8} y2={y + 8} stroke={r.tone} strokeWidth="2.5" />
              <line x1={sx(r.hi)} x2={sx(r.hi)} y1={y - 8} y2={y + 8} stroke={r.tone} strokeWidth="2.5" />
              <line x1={sx(r.truth)} x2={sx(r.truth)} y1={y + 6} y2={y + 16} stroke="white" strokeWidth="2" />
              <circle cx={sx(r.k / r.n)} cy={y} r="6" fill={r.tone} stroke="white" strokeWidth="1.5" />
              <text x={x0} y={y - 14} fill={r.tone}>{`${r.model}: ${thousands(r.k)}/${thousands(r.n)} = ${(r.k / r.n).toFixed(3)}, ${r.lo.toFixed(3)} to ${r.hi.toFixed(3)}`}</text>
            </g>;
          })}
          <text x={x1} y={axisY + 42} textAnchor="end" fill={MUTED}>pass rate</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}
