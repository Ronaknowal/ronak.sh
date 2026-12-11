import { useMemo, useState } from 'react';
import { HUE, useFrame, wrap, Label, Arrowheads, useSvgId, Slider, Choice } from './StreamPrimitives.jsx';
import { FLUSH, delivery, IDLE, idle } from '../../../data/streaming-sse-models.js';

const NB = ' '; // keep a number and its unit on one line
const fmtS = s => (s >= 10 ? `${s.toFixed(1)}${NB}s` : `${s.toFixed(2)}${NB}s`);
const fmtMs = ms => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}${NB}s` : `${Math.round(ms)}${NB}ms`);

/* ------------------------------------------------------------------ lab 1: flushing and proxy buffering */

function DeliveryTimelines({ result }) {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const maxMs = 1800;
  const x0 = 2, w = width - 6;
  const x = ms => x0 + (ms / maxMs) * w;
  const nameChars = Math.max(5, Math.floor((x(FLUSH.firstMs) - fs * 0.6) / (small * 0.58)));
  const names = [['write', 'server writes', HUE.output], ['forward', 'proxy forwards', HUE.router], ['arrive', 'reader receives', HUE.client]]
    .map(([key, label, hue]) => ({ key, hue, lines: wrap(label, nameChars) }));
  const tickH = Math.max(fs * 1.2, Math.max(...names.map(n => n.lines.length)) * small * 1.2);
  const rowGap = tickH + fs * 2.4;
  const rows = names.map((n, i) => ({ ...n, y: fs * 0.6 + i * rowGap }));
  const bursts = result.releases < result.events.length ? [...new Set(result.events.map(e => e.forwardMs))] : [];
  const burstTop = rows[2].y + tickH + fs * 0.3;
  const axisY = burstTop + bursts.length * small * 1.3 + fs * 0.6;
  const height = axisY + fs * 2.2;
  const forwards = [...new Set(result.events.map(e => e.forwardMs))];
  const arrivals = [...new Set(result.events.map(e => e.arriveMs))];
  const byForward = ms => result.events.filter(e => e.forwardMs === ms).length;
  const ticks = [0, 400, 800, 1200, 1600];
  return <div className="ss-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`Server writes ${result.events.length} events between ${FLUSH.firstMs} and ${result.events.at(-1).writeMs} milliseconds. The proxy forwards them in ${forwards.length} ${forwards.length === 1 ? 'release' : 'releases'}. The reader receives its first token at ${result.ttftMs} milliseconds and the last at ${result.lastMs} milliseconds.`}>
      <Arrowheads id={id} colors={{}} />
      {rows.map(r => <g key={r.key}>
        <Label x={x0} y={r.y + tickH / 2 - (r.lines.length - 1) * small * 0.6 + small * 0.35} size={small} fill={r.hue} lines={r.lines} />
        <line x1={x0} y1={r.y + tickH} x2={x0 + w} y2={r.y + tickH} stroke="#2e2e33" strokeWidth="1" />
      </g>)}
      {result.events.map((e, i) => <g key={i}>
        <line x1={x(e.writeMs)} y1={rows[0].y + tickH} x2={x(e.forwardMs)} y2={rows[1].y} stroke={HUE.line} strokeWidth="0.8" opacity="0.7" />
        <line x1={x(e.writeMs)} y1={rows[0].y} x2={x(e.writeMs)} y2={rows[0].y + tickH} stroke={HUE.output} strokeWidth={1.4} />
      </g>)}
      {forwards.map((ms, i) => {
        const n = byForward(ms);
        return <g key={i}>
          <line x1={x(ms)} y1={rows[1].y + tickH} x2={x(ms + FLUSH.netMs)} y2={rows[2].y} stroke={HUE.line} strokeWidth="0.8" opacity="0.7" />
          <rect x={x(ms) - (n > 1 ? 2.5 : 0.8)} y={rows[1].y} width={n > 1 ? 5 : 1.6} height={tickH} fill={HUE.router} />
        </g>;
      })}
      {arrivals.map((ms, i) => <rect key={i} x={x(ms) - (result.releases < result.events.length ? 2.5 : 0.8)} y={rows[2].y}
        width={result.releases < result.events.length ? 5 : 1.6} height={tickH} fill={HUE.client} />)}
      {bursts.map((ms, i) => {
        const text = `${byForward(ms)} events`;
        const ax = x(ms + FLUSH.netMs);
        const anchor = ax + text.length * small * 0.58 > width - 2 ? 'end' : 'start';
        return <Label key={`n${i}`} x={ax} y={burstTop + (i + 0.85) * small * 1.3}
          size={small} anchor={anchor} fill={HUE.client} lines={[text]} />;
      })}
      <line x1={x0} y1={axisY} x2={x0 + w} y2={axisY} stroke={HUE.line} />
      {ticks.map(t => <g key={t}>
        <line x1={x(t)} y1={axisY} x2={x(t)} y2={axisY + fs * 0.35} stroke={HUE.line} />
        <Label x={x(t)} y={axisY + fs * 1.4} size={small} anchor={t === 0 ? 'start' : 'middle'} fill={HUE.muted}
          lines={[t === 1600 ? '1600 ms' : String(t)]} />
      </g>)}
    </svg>
  </div>;
}

export function FlushLab() {
  const [flushEvery, setFlush] = useState(1);
  const [proxy, setProxy] = useState(0);
  const result = useMemo(() => delivery(flushEvery, proxy), [flushEvery, proxy]);
  const direct = useMemo(() => delivery(1, 0), []);
  return <section className="flow-lab ss-lab" id="flush-lab" aria-label="Flush policy and proxy buffering">
    <figure className="ss-figure" data-figure="flush-lab">
      <DeliveryTimelines result={result} />
    </figure>
    <div className="ss-controls">
      <Slider name="tokens per event" value={flushEvery} min={1} max={8} step={1} onChange={setFlush} />
      <Choice label="proxy holds" options={[[0, 'nothing'], [4096, '4 KB'], [8192, '8 KB']]} value={proxy} onChange={setProxy} />
    </div>
    <p className="ss-readout" aria-live="polite">
      {result.events.length} events, {result.totalBytes.toLocaleString('en-US')} bytes in all. The reader sees the first token at <strong>{fmtMs(result.ttftMs)}</strong> (one token per event and no proxy buffer: {fmtMs(direct.ttftMs)}){result.heldMs > 0 ? <>, after it waited <strong>{fmtMs(result.heldMs)}</strong> in the proxy</> : null}.{' '}
      {result.releases === 1
        ? <>Everything arrives in <strong>one burst</strong> at {fmtMs(result.lastMs)}.</>
        : <>Arrivals come in <strong>{result.releases}</strong> {result.releases === result.events.length ? 'separate reads' : 'bursts'}; the longest wait between them is <strong>{fmtMs(result.largestGapMs)}</strong>.</>}
    </p>
  </section>;
}

/* ------------------------------------------------------------------ lab 2: keep-alive against an idle timeout */

function IdleTimeline({ result, timeoutS, silenceS }) {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const cut = result.closedAt;
  const maxS = Math.max(40, Math.ceil((result.endS + 4) / 20) * 20, Math.ceil((timeoutS + 4) / 20) * 20);
  const x0 = 2, w = width - 6;
  const x = s => x0 + (s / maxS) * w;
  const bytesTitle = wrap('bytes on the connection: tokens and keep-alive comments', Math.max(10, Math.floor((width - 4) / (small * 0.58))));
  const bytesY = fs * 0.9 + bytesTitle.length * small * 1.25;
  const tickH = fs * 1.2;
  // labels under the two groups of tokens; the second drops a line when they would touch
  const cw = small * 0.58;
  const lost = cut !== null;
  const leftText = `${IDLE.before} tokens`;
  const rightText = lost ? `${IDLE.after} tokens, never delivered` : `${IDLE.after} tokens`;
  const leftX = x(result.writes[0].t);
  const leftEnd = leftX + leftText.length * cw;
  let rightX = x(result.resumeAt);
  let rightAnchor = 'start';
  if (rightX + rightText.length * cw > width - 2) { rightAnchor = 'end'; rightX = Math.min(width - 2, x(result.endS)); }
  const rightStart = rightAnchor === 'start' ? rightX : rightX - rightText.length * cw;
  const groupY1 = bytesY + tickH + fs * 1.2;
  const rightRow = rightStart > leftEnd + fs * 0.8 ? 0 : 1;
  const groupY2 = groupY1 + rightRow * small * 1.3;
  // the plot header: its name, and the timeout on the same line if both fit
  const headName = 'seconds since the last byte';
  const headTimeout = `red dashed line: idle timeout ${timeoutS} s`;
  const headTwoLines = (headName.length + headTimeout.length + 3) * cw > width - 4;
  const plotTop = groupY2 + fs * (headTwoLines ? 3.8 : 2.6);
  const plotH = fs * 6;
  const yv = v => plotTop + plotH - (Math.min(v, maxS) / Math.max(timeoutS * 1.25, 1)) * plotH;
  const axisY = plotTop + plotH + fs * 0.6;
  const height = axisY + fs * 2.2;
  // time since the last byte: rises at slope 1, drops to 0 at each write, until the cut
  const pts = [];
  let last = 0;
  const visible = result.writes.filter(wr => cut === null || wr.t < cut);
  for (const wr of visible) {
    pts.push([wr.t, Math.min(wr.t - last, timeoutS * 1.25)]);
    pts.push([wr.t, 0]);
    last = wr.t;
  }
  const endT = cut === null ? result.endS : cut;
  pts.push([endT, Math.min(endT - last, timeoutS * 1.25)]);
  const path = pts.map(([t, v], i) => `${i ? 'L' : 'M'} ${x(t).toFixed(1)} ${yv(v).toFixed(1)}`).join(' ');
  const step = maxS <= 60 ? 10 : maxS <= 120 ? 20 : 40;
  const ticks = [];
  for (let t = 0; t <= maxS; t += step) ticks.push(t);
  return <div className="ss-plot" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`${result.writes.filter(wr => wr.kind === 'token').length} tokens and ${result.writes.filter(wr => wr.kind === 'comment').length} keep-alive comments over ${result.endS.toFixed(1)} seconds with a ${silenceS}-second silence. ${cut === null ? 'The connection survives.' : `The load balancer closes the connection at ${cut.toFixed(2)} seconds.`}`}>
      <Arrowheads id={id} colors={{}} />
      <Label x={x0} y={bytesY - fs * 0.45 - (bytesTitle.length - 1) * small * 1.25} size={small} fill={HUE.muted} lines={bytesTitle} />
      <line x1={x0} y1={bytesY + tickH} x2={x0 + w} y2={bytesY + tickH} stroke="#2e2e33" />
      {result.writes.map((wr, i) => {
        const lost = cut !== null && wr.t >= cut;
        if (wr.kind === 'comment') {
          return lost ? null : <rect key={i} x={x(wr.t) - fs * 0.25} y={bytesY + tickH * 0.25} width={fs * 0.5} height={fs * 0.5}
            transform={`rotate(45 ${x(wr.t)} ${bytesY + tickH * 0.25 + fs * 0.25})`} fill="none" stroke={HUE.gateway} strokeWidth="1.4" />;
        }
        return <line key={i} x1={x(wr.t)} y1={bytesY} x2={x(wr.t)} y2={bytesY + tickH}
          stroke={lost ? HUE.cold : HUE.worker} strokeWidth="1.6" strokeDasharray={lost ? '2 2' : undefined} />;
      })}
      <Label x={leftX} y={groupY1} size={small} fill={HUE.worker} lines={[leftText]} />
      <Label x={rightX} y={groupY2} size={small} anchor={rightAnchor} fill={lost ? HUE.cold : HUE.worker} lines={[rightText]} />
      <Label x={x0} y={plotTop - fs * (headTwoLines ? 1.75 : 0.5)} size={small} fill={HUE.muted} lines={[headName]} />
      <Label x={headTwoLines ? x0 : x0 + w} y={plotTop - fs * 0.5} size={small} anchor={headTwoLines ? 'start' : 'end'} fill={HUE.bad} lines={[headTimeout]} />
      <line x1={x0} y1={yv(timeoutS)} x2={x0 + w} y2={yv(timeoutS)} stroke={HUE.bad} strokeWidth="1.3" strokeDasharray="6 4" />
      <path d={path} fill="none" stroke={HUE.edge} strokeWidth="1.8" />
      {cut !== null && <g>
        <g stroke={HUE.bad} strokeWidth="2.4">
          <line x1={x(cut) - fs * 0.4} y1={yv(timeoutS) - fs * 0.4} x2={x(cut) + fs * 0.4} y2={yv(timeoutS) + fs * 0.4} />
          <line x1={x(cut) - fs * 0.4} y1={yv(timeoutS) + fs * 0.4} x2={x(cut) + fs * 0.4} y2={yv(timeoutS) - fs * 0.4} />
        </g>
        <line x1={x(cut)} y1={bytesY - fs * 0.1} x2={x(cut)} y2={bytesY + tickH + fs * 0.1} stroke={HUE.bad} strokeWidth="1.6" />
        <line x1={x(cut)} y1={yv(timeoutS) + fs * 0.5} x2={x(cut)} y2={plotTop + plotH} stroke={HUE.bad} strokeWidth="1" strokeDasharray="2 3" />
      </g>}
      <line x1={x0} y1={plotTop + plotH} x2={x0 + w} y2={plotTop + plotH} stroke={HUE.line} />
      {ticks.map(t => <g key={t}>
        <line x1={x(t)} y1={plotTop + plotH} x2={x(t)} y2={plotTop + plotH + fs * 0.35} stroke={HUE.line} />
        <Label x={x(t)} y={axisY + fs * 0.9} size={small} anchor={t === 0 ? 'start' : t === ticks.at(-1) && x(t) > width - 30 ? 'end' : 'middle'}
          fill={HUE.muted} lines={[t === ticks.at(-1) ? `${t} s` : String(t)]} />
      </g>)}
    </svg>
  </div>;
}

export function IdleLab() {
  const [silence, setSilence] = useState(90);
  const [keepalive, setKeepalive] = useState(0);
  const [timeout, setTimeoutS] = useState(60);
  const result = useMemo(() => idle(silence, keepalive || null, timeout), [silence, keepalive, timeout]);
  return <section className="flow-lab ss-lab" id="idle-lab" aria-label="Keep-alive comments and an idle timeout">
    <figure className="ss-figure" data-figure="idle-lab">
      <IdleTimeline result={result} timeoutS={timeout} silenceS={silence} />
    </figure>
    <div className="ss-controls">
      <Slider name="silent stretch" value={silence} min={5} max={150} step={5} onChange={setSilence} format={v => `${v} s`} />
      <Choice label="keep-alive every" options={[[0, 'off'], [5, '5 s'], [15, '15 s'], [45, '45 s']]} value={keepalive} onChange={setKeepalive} />
      <Choice label="idle timeout" options={[[30, '30 s'], [60, '60 s'], [120, '120 s']]} value={timeout} onChange={setTimeoutS} />
    </div>
    <p className="ss-readout" aria-live="polite">
      The longest stretch without a byte is <strong>{fmtS(result.longestGapS)}</strong>.{' '}
      {result.closedAt === null
        ? <>The connection survives and all <strong>{result.tokens}</strong> tokens arrive{result.comments ? <>, with {result.comments} keep-alive {result.comments === 1 ? 'comment' : 'comments'} on the way</> : null}.</>
        : <>The balancer closes the connection at <strong>{result.closedAt.toFixed(2)}{NB}s</strong>: <strong>{result.delivered}</strong> of {result.tokens} tokens arrived{result.comments ? <> despite {result.comments} keep-alive {result.comments === 1 ? 'comment' : 'comments'}</> : null}.</>}
    </p>
  </section>;
}

export { IDLE };
