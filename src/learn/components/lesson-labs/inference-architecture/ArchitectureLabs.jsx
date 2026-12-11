import { useMemo, useState } from 'react';
import { HUE, useFrame, wrap, Label, Arrowheads, useSvgId, fmtMs, fmtInt, Slider, Choice } from './ArchitecturePrimitives.jsx';
import {
  STACK, unloaded, loaded, fixedPathMs, composite, SERIES_TIERS, retryStorm, STORM, warmup, WARM,
} from '../../../data/inference-architecture-models.js';

/* ------------------------------------------------------------------ load and queueing */

function PoolPicture({ model, workers }) {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const cols = 8, rowsPerWorker = 4;
  const gap = fs * 0.8;
  const queueW = Math.min(width * 0.3, 12 * cw);
  const poolX = queueW + gap;
  const avail = width - poolX - 2;
  const minBox = 15 * cw + fs * 0.8;
  const perRow = Math.max(1, Math.min(workers, 2, Math.floor((avail + gap) / (minBox + gap))));
  const boxW = (avail - (perRow - 1) * gap) / perRow;
  const cell = Math.min(fs * 1.25, (boxW - fs * 0.6) / cols);
  const boxH = rowsPerWorker * cell + fs * 2.2;
  const gridRows = Math.ceil(workers / perRow);
  const busy = model.stable ? Math.round(model.occupancy) : STACK.slots;
  const queued = model.stable ? model.queueLength : Infinity;
  const dots = Number.isFinite(queued) ? Math.min(24, Math.round(queued)) : 24;
  const dot = fs * 0.55;
  const qRows = Math.max(1, Math.floor((queueW - fs * 0.4) / (dot * 2.2)));
  const qLabel = Number.isFinite(queued)
    ? (queued < 0.05 ? 'queue: about 0' : `queue: ${queued < 10 ? queued.toFixed(1) : fmtInt(queued)} waiting`)
    : 'queue grows without limit';
  const qLines = wrap(qLabel, Math.max(8, Math.floor(queueW / cw)));
  const dotsTop = fs * 0.4 + qLines.length * fs * 1.25 + dot;
  const dotsBottom = dotsTop + Math.ceil(Math.max(1, dots) / qRows) * dot * 2.2;
  const arrowY = dotsBottom + fs * 0.6;
  const height = Math.max(fs * 0.4 + gridRows * (boxH + gap) + fs * 0.4, arrowY + fs * 0.8);
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`${workers} ${workers === 1 ? 'worker' : 'workers'} with ${STACK.slots} batch slots each; about ${busy} slots busy per worker; ${qLabel}.`}>
      <Arrowheads id={id} colors={{ a: HUE.router }} />
      <Label x={0} y={fs * 1.3} size={fs} fill={HUE.router} lines={qLines} lineGap={1.25} />
      {Array.from({ length: dots }, (_, i) => <circle key={i} cx={fs * 0.4 + (i % qRows) * dot * 2.2 + dot}
        cy={dotsTop + Math.floor(i / qRows) * dot * 2.2} r={dot * 0.8} fill={HUE.router} />)}
      <line x1={fs * 0.4} y1={arrowY} x2={poolX - 3} y2={arrowY} stroke={HUE.router} strokeWidth="1.6" markerEnd={`url(#${id}-a)`} />
      {Array.from({ length: workers }, (_, w) => {
        const bx = poolX + (w % perRow) * (boxW + gap);
        const by = fs * 0.4 + Math.floor(w / perRow) * (boxH + gap);
        return <g key={w}>
          <rect x={bx} y={by} width={boxW} height={boxH} rx="4" fill="none" stroke={HUE.worker} strokeWidth="1.4" />
          <Label x={bx + fs * 0.3} y={by + fs * 1.05} size={fs} fill={HUE.worker} lines={[`worker ${w + 1}: ${busy}/${STACK.slots}`]} />
          {Array.from({ length: STACK.slots }, (_, k) => <rect key={k} x={bx + fs * 0.3 + (k % cols) * cell}
            y={by + fs * 1.6 + Math.floor(k / cols) * cell} width={cell - 2} height={cell - 2}
            fill={k < busy ? HUE.worker : 'none'} stroke={HUE.worker} strokeWidth="0.8" opacity={k < busy ? 0.9 : 0.5} />)}
        </g>;
      })}
    </svg>
  </div>;
}

function TtftBars({ rows, maxMs }) {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const nameW = 10 * cw;
  const plotW = Math.max(60, width - nameW - 8 * cw);
  const rowH = fs * 2.2;
  const titleLines = ['time to first token'];
  // Legend drawn inside the plot: one swatch per part, wrapping only if the column is too narrow.
  const sw = fs * 0.9;
  const legendItems = [['fixed path', HUE.edge, false], ['waiting', HUE.router, true], ['prefill', HUE.worker, false]];
  const legend = [];
  let lx = 0, ly = fs * 1.25 + fs * 0.35;
  for (const [text, hue, hatch] of legendItems) {
    const w = sw + fs * 0.35 + text.length * cw;
    if (lx > 0 && lx + w > width) { lx = 0; ly += fs * 1.35; }
    legend.push({ text, hue, hatch, x: lx, y: ly });
    lx += w + fs * 0.9;
  }
  const head = ly + fs * 0.9;
  const height = head + rows.length * rowH + fs * 0.3;
  const x = ms => nameW + (ms / maxMs) * plotW;
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={rows.map(r => `${r.name}: time to first token ${fmtMs(r.fixed + r.wait + r.prefill)}`).join('; ')}>
      <Arrowheads id={id} colors={{}} />
      <Label x={0} y={fs * 1.05} size={fs} fill={HUE.muted} lines={titleLines} />
      {legend.map(item => <g key={item.text}>
        <rect x={item.x + 1} y={item.y} width={sw} height={sw} fill={item.hatch ? `url(#${id}-hatch)` : item.hue} stroke={item.hue} strokeWidth="1" />
        <Label x={item.x + sw + fs * 0.35} y={item.y + sw * 0.85} size={fs} fill={item.hue} lines={[item.text]} />
      </g>)}
      {rows.map((r, i) => {
        const y = head + i * rowH;
        const parts = [[r.fixed, HUE.edge, false], [r.wait, HUE.router, true], [r.prefill, HUE.worker, false]];
        let t = 0;
        return <g key={r.name}>
          <Label x={0} y={y + rowH * 0.58} size={fs} lines={[r.name]} />
          {parts.map(([ms, hue, hatch], j) => {
            const x1 = x(t); t += ms;
            const w = x(t) - x1;
            return w > 0.3 ? <rect key={j} x={x1} y={y + rowH * 0.18} width={Math.max(1.5, w)} height={rowH * 0.6}
              fill={hatch ? `url(#${id}-hatch)` : hue} stroke={hue} strokeWidth="1" /> : null;
          })}
          <Label x={width - 2} y={y + rowH * 0.58} size={fs} anchor="end" lines={[fmtMs(t)]} />
        </g>;
      })}
    </svg>
  </div>;
}

function TokenTicks({ rows }) {
  const { ref, width, fs, cw } = useFrame();
  const nameW = 10 * cw;
  const plotW = Math.max(60, width - nameW - 8 * cw);
  const maxMs = Math.max(...rows.map(r => r.tpot)) * 10;
  const rowH = fs * 2;
  const height = fs * 1.6 + rows.length * rowH;
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={rows.map(r => `${r.name}: one token every ${r.tpot.toFixed(1)} ms`).join('; ')}>
      <Label x={nameW} y={fs * 1.05} size={fs} fill={HUE.muted} lines={['next 10 tokens after the first']} />
      {rows.map((r, i) => {
        const y = fs * 1.6 + i * rowH;
        return <g key={r.name}>
          <Label x={0} y={y + rowH * 0.6} size={fs} lines={[r.name]} />
          <line x1={nameW} y1={y + rowH * 0.45} x2={nameW + plotW} y2={y + rowH * 0.45} stroke="#3a3a40" />
          {Array.from({ length: 11 }, (_, k) => <line key={k} x1={nameW + (k * r.tpot / maxMs) * plotW} y1={y + rowH * 0.15}
            x2={nameW + (k * r.tpot / maxMs) * plotW} y2={y + rowH * 0.75} stroke={HUE.worker} strokeWidth="2" />)}
          <Label x={width - 2} y={y + rowH * 0.6} size={fs} anchor="end" lines={[`${r.tpot.toFixed(1)} ms`]} />
        </g>;
      })}
    </svg>
  </div>;
}

export function LoadLab() {
  const [rate, setRate] = useState(10);
  const [workers, setWorkers] = useState(2);
  const [prompt, setPrompt] = useState(1200);
  const alone = unloaded(prompt);
  const model = loaded(prompt, rate, workers);
  const fixed = fixedPathMs();
  const rows = [{ name: 'alone', fixed, wait: 0, prefill: alone.prefill }];
  if (model.stable) {
    rows.push({ name: 'mean', fixed, wait: model.meanWait, prefill: model.prefill });
    rows.push({ name: 'P99', fixed, wait: model.wait99, prefill: model.prefill });
  }
  const maxMs = Math.max(...rows.map(r => r.fixed + r.wait + r.prefill));
  const ticks = [{ name: 'alone', tpot: alone.tpot }];
  if (model.stable) ticks.push({ name: 'at load', tpot: model.tpot });
  return <section className="flow-lab ia-lab" id="load-lab" aria-label="Latency at a chosen load">
    <figure className="ia-figure" data-figure="load-lab">
      <PoolPicture model={model} workers={workers} />
      {model.stable ? <>
        <TtftBars rows={rows} maxMs={maxMs} />
        <TokenTicks rows={ticks} />
      </> : <p className="ia-unstable">The queue grows without limit, so there is no steady P99 to draw.</p>}
    </figure>
    <div className="ia-controls">
      <Slider name="arrivals per second" value={rate} min={0.5} max={14} step={0.5} onChange={setRate} format={v => v.toFixed(1)} />
      <Choice label="workers" options={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} value={workers} onChange={setWorkers} />
      <Slider name="prompt tokens" value={prompt} min={200} max={6000} step={200} onChange={setPrompt} format={fmtInt} />
    </div>
    <p className="ia-readout" aria-live="polite">{model.stable
      ? <>Each worker holds about <strong>{model.occupancy.toFixed(1)}</strong> of its {STACK.slots} slots ({Math.round(100 * model.utilisation)}% busy). An arrival waits with probability <strong>{model.pWait < 0.0001 ? 'below 0.0001' : model.pWait.toFixed(4)}</strong>. Mean time to first token <strong>{fmtMs(model.meanTtft)}</strong>, P99 <strong>{fmtMs(model.p99Ttft)}</strong>; TPOT <strong>{model.tpot.toFixed(1)} ms</strong> (alone {alone.tpot.toFixed(1)} ms).</>
      : <>Unstable: about <strong>{rate.toFixed(1)}</strong> requests/s need more than the <strong>{workers * STACK.slots}</strong> batch slots can serve with {fmtInt(prompt)}-token prompts.</>}</p>
  </section>;
}

/* ------------------------------------------------------------------ availability */

function AvailabilityChain({ workerA, replicas, result }) {
  const { ref, width, fs, cw } = useFrame();
  const pad = fs * 0.5;
  const boxW = Math.min(width - 2, 30 * cw);
  const x0 = (width - boxW) / 2;
  const rowH = fs * 2.6;
  const gapY = fs * 1.1;
  const repW = (boxW - pad * (replicas + 1)) / replicas;
  const poolH = fs * 1.5 + rowH + pad;
  const tiers = [...SERIES_TIERS.slice(0, 3), { key: 'pool' }, SERIES_TIERS[3]];
  let y = fs * 0.3;
  const placed = tiers.map(t => {
    const h = t.key === 'pool' ? poolH : rowH;
    const p = { ...t, y, h };
    y += h + gapY;
    return p;
  });
  const height = y - gapY + fs * 0.4;
  const hue = { edge: HUE.edge, gateway: HUE.gateway, router: HUE.router, pool: HUE.worker, output: HUE.output };
  const fmtA = a => a.toFixed(a > 0.99999 ? 8 : 4);
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`Tiers in series: edge, gateway, router, a worker pool of ${replicas} replicas at ${workerA.toFixed(3)} each, and the output path. Composite availability ${result.total.toFixed(6)}.`}>
      {placed.map((p, i) => <g key={p.key}>
        {i > 0 && <line x1={width / 2} y1={placed[i - 1].y + placed[i - 1].h} x2={width / 2} y2={p.y} stroke={HUE.line} strokeWidth="1.6" />}
        {p.key !== 'pool' ? <g>
          <rect x={x0} y={p.y} width={boxW} height={p.h} rx="4" fill="#151517" stroke={hue[p.key]} strokeWidth="1.8" />
          <Label x={x0 + pad} y={p.y + p.h * 0.62} size={fs} fill={hue[p.key]} lines={[p.label]} />
          <Label x={x0 + boxW - pad} y={p.y + p.h * 0.62} size={fs} anchor="end" lines={[p.a.toFixed(4)]} />
        </g> : <g>
          <rect x={x0} y={p.y} width={boxW} height={p.h} rx="4" fill="none" stroke={HUE.worker} strokeWidth="1.8" strokeDasharray="6 4" />
          <Label x={x0 + pad} y={p.y + fs * 1.1} size={fs} fill={HUE.worker} lines={[`worker pool ${fmtA(result.pool)}`]} />
          {Array.from({ length: replicas }, (_, k) => {
            const rx = x0 + pad + k * (repW + pad);
            const ry = p.y + fs * 1.5;
            return <g key={k}>
              <rect x={rx} y={ry} width={repW} height={rowH} rx="3" fill="#2a1a20" stroke={HUE.worker} strokeWidth="1.2" />
              <Label x={rx + repW / 2} y={ry + rowH * 0.62} size={Math.max(12, fs * 0.86)} anchor="middle" lines={[workerA.toFixed(3)]} />
            </g>;
          })}
        </g>}
      </g>)}
    </svg>
  </div>;
}

export function AvailabilityLab() {
  const [workerA, setWorkerA] = useState(0.995);
  const [replicas, setReplicas] = useState(1);
  const result = composite(workerA, replicas);
  return <section className="flow-lab ia-lab" id="availability-lab" aria-label="Availability of tiers in series">
    <figure className="ia-figure" data-figure="availability-lab">
      <AvailabilityChain workerA={workerA} replicas={replicas} result={result} />
    </figure>
    <div className="ia-controls">
      <Slider name="one worker's availability" value={workerA} min={0.99} max={0.999} step={0.001} onChange={v => setWorkerA(Number(v.toFixed(3)))} format={v => v.toFixed(3)} />
      <Choice label="worker replicas" options={[[1, '1'], [2, '2'], [3, '3']]} value={replicas} onChange={setReplicas} />
    </div>
    <p className="ia-readout" aria-live="polite">The request path is up <strong>{(100 * result.total).toFixed(4)}%</strong> of the time: about <strong>{result.downtimeHours.toFixed(1)} hours</strong> down per year. The pool alone is up {(100 * result.pool).toFixed(result.pool > 0.99999 ? 6 : 4)}%.</p>
  </section>;
}

/* ------------------------------------------------------------------ retry storm */

function StormPlot({ result, title, yMax, outage }) {
  const { ref, width, fs, cw } = useFrame();
  const axisW = 4 * cw + fs * 0.4;
  const plotW = width - axisW - 4;
  const plotH = fs * 9;
  const top = fs * 1.8;
  const height = top + plotH + fs * 2.6;
  const xMax = STORM.horizon;
  const x = t => axisW + (t / xMax) * plotW;
  const y = v => top + plotH - (v / yMax) * plotH;
  const offered = result.rows.map(r => `${x(r.t)},${y(r.offered)} ${x(r.t + 1)},${y(r.offered)}`).join(' ');
  const cap = result.rows.map(r => `${x(r.t)},${y(r.capacity)} ${x(r.t + 1)},${y(r.capacity)}`).join(' ');
  const yTicks = Array.from({ length: yMax / 100 + 1 }, (_, i) => i * 100);
  const xTicks = [0, 30, 60, 90];
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`${title}: peak offered load ${result.peak} requests per second; ${result.gaveUp} requests gave up; offered load back within capacity ${result.recovered === null ? 'never within 90 s' : `at ${result.recovered} s`}.`}>
      <Label x={axisW} y={fs * 1.1} size={fs} fill={HUE.gateway} weight={600} lines={[title]} />
      <rect x={x(STORM.outageStart)} y={top} width={x(STORM.outageStart + outage) - x(STORM.outageStart)} height={plotH} fill="#ff8a7a1f" />
      {yTicks.map(v => <g key={v}>
        <line x1={axisW} y1={y(v)} x2={axisW + plotW} y2={y(v)} stroke="#2c2c31" />
        <Label x={axisW - fs * 0.3} y={y(v) + fs * 0.35} size={Math.max(12, fs * 0.86)} anchor="end" fill={HUE.muted} lines={[String(v)]} />
      </g>)}
      {xTicks.map(t => <Label key={t} x={x(t)} y={top + plotH + fs * 1.2} size={Math.max(12, fs * 0.86)} anchor={t === 0 ? 'start' : t === 90 ? 'end' : 'middle'} fill={HUE.muted} lines={[`${t} s`]} />)}
      <polyline points={cap} fill="none" stroke={HUE.muted} strokeWidth="1.6" strokeDasharray="6 4" />
      <line x1={axisW} y1={y(STORM.newPerSecond)} x2={axisW + plotW} y2={y(STORM.newPerSecond)} stroke={HUE.client} strokeWidth="1" strokeDasharray="2 3" />
      <polyline points={offered} fill="none" stroke={HUE.gateway} strokeWidth="2" />
    </svg>
  </div>;
}

export function StormLab() {
  const [outage, setOutage] = useState(10);
  const [attempts, setAttempts] = useState(4);
  const [policy, setPolicy] = useState('jitter');
  const atOnce = useMemo(() => retryStorm('at once', outage, attempts), [outage, attempts]);
  const other = useMemo(() => retryStorm(policy, outage, attempts), [policy, outage, attempts]);
  const yMax = Math.max(200, Math.ceil(Math.max(atOnce.peak, other.peak) / 100) * 100);
  const names = { jitter: 'back-off with full jitter', budget: 'jitter plus a 10% retry budget' };
  const back = r => (r.recovered === null ? 'not within 90 s' : `at ${r.recovered} s`);
  return <section className="flow-lab ia-lab" id="storm-lab" aria-label="Offered load during a capacity dip">
    <figure className="ia-figure" data-figure="storm-lab">
      <p className="ia-key"><span className="ia-key-offered">solid: requests offered per second</span> <span className="ia-key-cap">dashed: capacity</span> <span className="ia-key-new">dotted: new demand, 80/s</span> <span className="ia-key-outage">shaded: outage</span></p>
      <StormPlot result={atOnce} title="clients retry at once" yMax={yMax} outage={outage} />
      <StormPlot result={other} title={`clients use ${names[policy]}`} yMax={yMax} outage={outage} />
    </figure>
    <div className="ia-controls">
      <Slider name="outage length" value={outage} min={2} max={30} step={1} onChange={setOutage} format={v => `${v} s`} />
      <Slider name="attempts per request" value={attempts} min={2} max={6} step={1} onChange={setAttempts} />
      <Choice label="lower panel" options={[['jitter', 'back-off with jitter'], ['budget', 'jitter + retry budget']]} value={policy} onChange={setPolicy} />
    </div>
    <p className="ia-readout" aria-live="polite">Retry at once: peak <strong>{atOnce.peak}/s</strong>, <strong>{fmtInt(atOnce.attempts)}</strong> attempts, <strong>{atOnce.gaveUp}</strong> requests gave up, back within capacity {back(atOnce)}. {policy === 'jitter' ? 'Back-off with jitter' : 'Jitter plus budget'}: peak <strong>{other.peak}/s</strong>, <strong>{fmtInt(other.attempts)}</strong> attempts, <strong>{other.gaveUp}</strong> gave up, back within capacity {back(other)}.</p>
  </section>;
}

/* ------------------------------------------------------------------ warm-up */

const MARKS = [0, 1, 2, 5, 10, 20, 30, 45];

function WarmGrid({ result, title }) {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const nameW = 4.5 * cw;
  const colW = (width - nameW) / MARKS.length;
  const cellH = fs * 2.4;
  const top = fs * 3.1;
  const height = top + WARM.workers * cellH + fs * 0.4;
  const small = Math.max(12, fs * 0.86);
  return <div className="ia-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`${title}. ${result.coldStarts} requests started on the cold worker; the busiest warm worker held ${result.warmPeak} requests.`}>
      <Arrowheads id={id} colors={{}} />
      <Label x={0} y={fs * 1.05} size={fs} fill={HUE.worker} weight={600} lines={[title]} />
      {MARKS.map((t, j) => <Label key={t} x={nameW + (j + 0.5) * colW} y={top - fs * 0.45} size={small} anchor="middle" fill={HUE.muted} lines={[`${t}s`]} />)}
      {Array.from({ length: WARM.workers }, (_, w) => {
        const y = top + w * cellH;
        const restarted = w === WARM.workers - 1;
        return <g key={w}>
          <Label x={0} y={y + cellH * 0.62} size={small} fill={restarted ? HUE.worker : HUE.text} weight={restarted ? 700 : 400} lines={[`w${w + 1}`]} />
          {MARKS.map((t, j) => {
            const snap = result.snapshots[t];
            const n = snap.inFlight[w];
            const cx = nameW + j * colW + 2;
            const bw = colW - 4;
            const barH = (n / WARM.slots) * (cellH - 4);
            const cold = restarted && t < WARM.coldPeriodS;
            return <g key={t}>
              <rect x={cx} y={y + 2} width={bw} height={cellH - 4} fill="none" stroke="#33333a" />
              <rect x={cx} y={y + cellH - 2 - barH} width={bw} height={barH} fill={cold ? `url(#${id}-cold)` : HUE.worker} opacity={cold ? 1 : 0.55} />
              <Label x={cx + bw / 2} y={y + cellH * 0.62} size={small} anchor="middle" lines={[String(n)]} />
            </g>;
          })}
        </g>;
      })}
    </svg>
  </div>;
}

export function WarmupLab() {
  const [ramp, setRamp] = useState(30);
  const none = useMemo(() => warmup(0), []);
  const ramped = useMemo(() => warmup(ramp), [ramp]);
  return <section className="flow-lab ia-lab" id="warmup-lab" aria-label="A restarted worker with and without an admission ramp">
    <figure className="ia-figure" data-figure="warmup-lab">
      <WarmGrid result={none} title="no ramp: worker 4 restarts at 0 s" />
      <WarmGrid result={ramped} title={`a ${ramp} s ramp on worker 4`} />
    </figure>
    <div className="ia-controls">
      <Slider name="ramp length" value={ramp} min={5} max={60} step={5} onChange={setRamp} format={v => `${v} s`} />
    </div>
    <p className="ia-readout" aria-live="polite">Without a ramp, <strong>{none.coldStarts}</strong> requests start on the cold worker and <strong>{none.snapshots[0].inFlight[3]}</strong> of them arrive in its first second. With a {ramp} s ramp, <strong>{ramped.coldStarts}</strong> start cold, and the busiest warm worker holds <strong>{ramped.warmPeak}</strong> of its {WARM.slots} slots (no ramp: {none.warmPeak}).{ramped.overflow > 0 ? <> <strong>{ramped.overflow}</strong> arrivals found no open slot.</> : null}</p>
  </section>;
}
