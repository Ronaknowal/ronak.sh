import { HUE, useFrame, wrap, Label, Arrowheads, useSvgId } from './StreamPrimitives.jsx';

// Drawings for Streaming & Server-Sent Events. Hues follow the inference vocabulary:
// rose = engine, cyan = app server and the bytes it writes, violet = reverse proxy,
// blue = load balancer and network, white = client, amber = the event being dispatched.

const MONO = '"JetBrains Mono", "Fira Code", Consolas, monospace';
const monoW = size => size * 0.62;

function Mono({ x, y, size, fill = HUE.text, anchor = 'start', children, weight = 400 }) {
  return <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} style={{ fontFamily: MONO }}
    fontWeight={weight} className="ss-label">{children}</text>;
}

function TimeAxis({ x, y, w, max, step, unit, fs }) {
  const ticks = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
  return <g>
    <line x1={x} y1={y} x2={x + w} y2={y} stroke={HUE.line} strokeWidth="1" />
    {ticks.map(t => {
      const tx = x + (t / max) * w;
      return <g key={t}>
        <line x1={tx} y1={y} x2={tx} y2={y + fs * 0.35} stroke={HUE.line} strokeWidth="1" />
        <Label x={tx} y={y + fs * 1.35} size={Math.max(12, fs * 0.86)} anchor={t === 0 ? 'start' : t === ticks[ticks.length - 1] ? 'end' : 'middle'}
          fill={HUE.muted} lines={[`${t}${t === ticks[ticks.length - 1] ? ' ' + unit : ''}`]} />
      </g>;
    })}
  </g>;
}

/* ------------------------------------------------------------- 1. waiting versus streaming */

// One answer: first token at 0.4 s, 600 tokens 30 ms apart, last at 18.37 s.
const ANSWER_FIRST_S = 0.4;
const ANSWER_TOKENS = 600;
const ANSWER_TPOT_S = 0.03;
export const ANSWER_LAST_S = ANSWER_FIRST_S + (ANSWER_TOKENS - 1) * ANSWER_TPOT_S;

export function WaitVersusStream() {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const max = 20;
  const x0 = 2, w = width - 6;
  const x = s => x0 + (s / max) * w;
  const rowH = fs * 1.4;
  const r1 = fs * 3.2, r2 = r1 + rowH + fs * 3.6;
  const axisY = r2 + rowH + fs * 1.6;
  const height = axisY + fs * 2;
  const ticks = [];
  for (let k = 0; k < ANSWER_TOKENS; k += 50) ticks.push(ANSWER_FIRST_S + k * ANSWER_TPOT_S);
  return <figure className="ss-figure" data-figure="wait-versus-stream" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`The same 600-token answer twice on one time axis from 0 to 20 seconds. Without streaming the reader sees nothing until all tokens are ready at ${ANSWER_LAST_S.toFixed(2)} seconds. With streaming the first token appears at 0.4 seconds and the rest follow every 30 milliseconds. Dashed lines mark 1 second and 10 seconds.`}>
      <Arrowheads id={id} colors={{}} />
      {[1, 10].map(s => <g key={s}>
        {[r1, r2].map(top => <line key={top} x1={x(s)} y1={top - fs * 0.15} x2={x(s)} y2={top + rowH + fs * 0.15}
          stroke={HUE.gateway} strokeDasharray="3 3" strokeWidth="1.6" />)}
        <line x1={x(s)} y1={fs * 1.45} x2={x(s)} y2={r1 - fs * 1.55} stroke={HUE.gateway} strokeWidth="1.6" />
        <Label x={x(s)} y={fs * 1.1} size={small} anchor="middle" fill={HUE.gateway} lines={[`${s} s`]} />
      </g>)}
      <Label x={x0} y={r1 - fs * 0.5} size={fs} fill={HUE.muted} lines={['without streaming']} />
      <rect x={x(0)} y={r1} width={x(ANSWER_LAST_S) - x(0)} height={rowH} fill="#26262b" stroke={HUE.line} strokeWidth="1" />
      <Label x={x(1) + fs * 0.5} y={r1 + rowH * 0.72} size={small} fill={HUE.muted} lines={['nothing on screen']} />
      <rect x={x(ANSWER_LAST_S)} y={r1 - fs * 0.2} width={Math.max(4, fs * 0.45)} height={rowH + fs * 0.4} fill={HUE.worker} />
      <Label x={x(ANSWER_LAST_S) - fs * 0.3} y={r1 + rowH + fs * 1.3} size={small} anchor="end" fill={HUE.worker}
        lines={[`all 600 tokens at ${ANSWER_LAST_S.toFixed(2)} s`]} />
      <Label x={x0} y={r2 - fs * 0.5} size={fs} fill={HUE.muted} lines={['streaming']} />
      <rect x={x(0)} y={r2} width={x(ANSWER_FIRST_S) - x(0)} height={rowH} fill="#3a3a40" />
      <line x1={x(ANSWER_FIRST_S)} y1={r2 + rowH / 2} x2={x(ANSWER_LAST_S)} y2={r2 + rowH / 2} stroke={HUE.worker} strokeWidth="1.4" />
      {ticks.map((t, i) => <line key={i} x1={x(t)} y1={r2} x2={x(t)} y2={r2 + rowH} stroke={HUE.worker} strokeWidth={i === 0 ? 3 : 1.4} />)}
      <line x1={x(ANSWER_LAST_S)} y1={r2} x2={x(ANSWER_LAST_S)} y2={r2 + rowH} stroke={HUE.worker} strokeWidth="1.4" />
      <Label x={x(ANSWER_FIRST_S) + 2} y={r2 + rowH + fs * 1.3} size={small} fill={HUE.worker}
        lines={['first token at 0.4 s; a tick every 50 tokens']} />
      <TimeAxis x={x0} y={axisY} w={w} max={max} step={5} unit="s" fs={fs} />
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 2. the bytes of an event stream */

const WIRE = [
  { kind: 'field', name: 'retry', value: '3000', end: 'LF' },
  { kind: 'blank', end: 'LF', result: ['no event: the block has no data', 'reconnection delay becomes 3000 ms'] },
  { kind: 'field', name: 'id', value: '7', end: 'LF' },
  { kind: 'field', name: 'data', value: 'Hello', end: 'LF' },
  { kind: 'blank', end: 'LF', result: ['type: message', 'data: "Hello"', 'lastEventId: "7"'], event: true },
  { kind: 'comment', text: ': keep-alive', end: 'LF' },
  { kind: 'blank', end: 'LF', result: ['nothing: a comment-only block'] },
  { kind: 'field', name: 'event', value: 'done', end: 'CR LF' },
  { kind: 'field', name: 'id', value: '8', end: 'CR LF' },
  { kind: 'field', name: 'data', value: 'line one', end: 'CR LF' },
  { kind: 'field', name: 'data', value: 'line two', end: 'CR LF' },
  { kind: 'blank', end: 'CR LF', result: ['type: done', 'data: "line one" LF "line two"', 'lastEventId: "8"'], event: true },
];

export function WireBytes() {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const size = Math.max(12.5, fs * 0.95);
  const mw = monoW(size);
  const small = Math.max(12, fs * 0.86);
  const rowH = size * 1.65;
  const pad = fs * 0.45;
  const gutter = fs * 1.6;
  const resultX = gutter + fs * 1.2;
  const resultW = Math.min(width - resultX - 2, 38 * monoW(Math.max(12, fs * 0.86)) + 2 * pad);
  const resultChars = Math.max(10, Math.floor((resultW - 2 * pad) / monoW(small)));
  let y = fs * 0.4;
  const rows = WIRE.map(row => {
    const placed = { ...row, y };
    y += rowH;
    if (row.result) {
      const lines = row.result.flatMap(text => wrap(text, resultChars));
      placed.lines = lines;
      placed.boxY = y + fs * 0.2;
      placed.boxH = lines.length * small * 1.3 + pad * 1.4;
      y = placed.boxY + placed.boxH + fs * 0.7;
    }
    return placed;
  });
  const height = y + fs * 0.2;
  const endTag = (x, yy, text) => {
    const w = text.length * monoW(small) + fs * 0.5;
    return <g>
      <rect x={x} y={yy - small * 0.95} width={w} height={small * 1.3} rx="3" fill="none" stroke={HUE.output} strokeWidth="1.2" />
      <Mono x={x + w / 2} y={yy} size={small} anchor="middle" fill={HUE.output}>{text}</Mono>
    </g>;
  };
  return <figure className="ss-figure" data-figure="wire-bytes" ref={ref}>
    <p className="ss-key" aria-hidden="true">
      <span style={{ color: HUE.edge }}>field name</span>
      <span>: then <span style={{ color: HUE.gateway }}>·</span> one optional space, removed</span>
      <span>value</span>
      <span style={{ color: HUE.output }}>line end</span>
      <span style={{ color: HUE.cold }}>comment</span>
    </p>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="Twelve lines of an event stream and what a parser makes of each block. A retry line and a blank line set the reconnection delay to 3000 milliseconds but dispatch no event. An id line, a data line and a blank line dispatch a message event with data Hello and last event id 7. A comment line and a blank line dispatch nothing. Event, id and two data lines ending in CR LF, then a blank line, dispatch an event of type done whose data is the two lines joined by a line feed, with last event id 8.">
      <Arrowheads id={id} colors={{ d: HUE.gateway }} />
      {rows.map((row, i) => {
        const base = row.y + rowH * 0.7;
        let parts;
        if (row.kind === 'field') {
          const nx = gutter;
          const cx = nx + row.name.length * mw;
          const sx = cx + mw;
          const vx = sx + mw;
          const ex = vx + row.value.length * mw + mw * 0.6;
          parts = <g>
            <Mono x={nx} y={base} size={size} fill={HUE.edge}>{row.name}</Mono>
            <Mono x={cx} y={base} size={size} fill={HUE.muted}>:</Mono>
            <Mono x={sx} y={base} size={size} fill={HUE.gateway}>·</Mono>
            <Mono x={vx} y={base} size={size}>{row.value}</Mono>
            {endTag(ex, base, row.end)}
          </g>;
        } else if (row.kind === 'comment') {
          parts = <g>
            <Mono x={gutter} y={base} size={size} fill={HUE.cold}>{row.text}</Mono>
            {endTag(gutter + row.text.length * mw + mw * 0.6, base, row.end)}
          </g>;
        } else {
          parts = <g>
            {endTag(gutter, base, row.end)}
            <Label x={gutter + (row.end.length + 1) * monoW(small) + fs * 0.6} y={base} size={small} fill={HUE.gateway}
              lines={['blank line: dispatch']} />
          </g>;
        }
        return <g key={i}>
          <Mono x={0} y={base} size={small} fill={HUE.cold}>{String(i + 1)}</Mono>
          {parts}
          {row.result && <g>
            <path d={`M ${gutter + fs * 0.4} ${base + small * 0.45} V ${row.boxY + row.boxH / 2} H ${resultX - 3}`}
              fill="none" stroke={HUE.gateway} strokeWidth="1.4" markerEnd={`url(#${id}-d)`} />
            <rect x={resultX} y={row.boxY} width={resultW} height={row.boxH} rx="4"
              fill={row.event ? '#211c12' : 'none'} stroke={HUE.gateway} strokeWidth={row.event ? 1.6 : 1}
              strokeDasharray={row.event ? undefined : '4 3'} />
            {row.lines.map((line, k) => <Mono key={k} x={resultX + pad} y={row.boxY + pad * 0.7 + small * (1.0 + k * 1.3)}
              size={small} fill={row.event ? HUE.text : HUE.muted}>{line}</Mono>)}
          </g>}
        </g>;
      })}
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 3. a character cut by a read */

const CELLS = [
  { text: 'data: ', units: 3, group: 'ascii' },
  { text: 'e4', group: 'ni' }, { text: 'bd', group: 'ni' }, { text: 'a0', group: 'ni' },
  { text: 'e5', group: 'hao' }, { text: 'a5', group: 'hao' }, { text: 'bd', group: 'hao' },
  { text: '0a', group: 'lf' }, { text: '0a', group: 'lf' },
];
const GROUP_HUE = { ascii: HUE.muted, ni: HUE.worker, hao: HUE.output, lf: HUE.muted };
const READS = [
  { from: 0, to: 2, alone: 'data: �', stream: 'data: ', held: 'holds e4' },
  { from: 2, to: 5, alone: '� � �', stream: '你', held: 'holds e5' },
  { from: 5, to: 9, alone: '� � LF LF', stream: '好 LF LF', held: '' },
];

export function Utf8Split() {
  const { ref, width, fs } = useFrame();
  const small = Math.max(12, fs * 0.86);
  const nameW = 0;
  const units = CELLS.reduce((s, c) => s + (c.units || 1), 0);
  const unit = Math.min(fs * 2.6, (width - nameW - 4) / units);
  const x0 = nameW + 2;
  const starts = [];
  let u = 0;
  for (const c of CELLS) { starts.push(u); u += c.units || 1; }
  starts.push(u);
  const cx = i => x0 + starts[i] * unit;
  const charY = fs * 1.2;
  const cellY = charY + fs * 0.6;
  const cellH = fs * 1.7;
  const readY = cellY + cellH + fs * 1.6;
  const row1 = readY + fs * 2.6;
  const row2 = row1 + fs * 4.2;
  const height = row2 + fs * 2.4;
  const groups = [
    { label: '你', from: 1, to: 4, hue: HUE.worker },
    { label: '好', from: 4, to: 7, hue: HUE.output },
    { label: 'LF LF', from: 7, to: 9, hue: HUE.muted },
  ];
  return <figure className="ss-figure" data-figure="utf8-split" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="The bytes of data: 你好 followed by two line feeds, cut into three network reads: the first ends after byte e4, the second after byte e5. Decoding each read on its own gives replacement characters. One incremental decoder holds e4 until the next read, outputs 你, holds e5, then outputs 好 and the line feeds.">
      {groups.map(g => <g key={g.label}>
        <line x1={cx(g.from) + 2} y1={charY + fs * 0.3} x2={cx(g.to) - 2} y2={charY + fs * 0.3} stroke={g.hue} strokeWidth="1.4" />
        <Label x={(cx(g.from) + cx(g.to)) / 2} y={charY} size={fs} anchor="middle" fill={g.hue} lines={[g.label]} />
      </g>)}
      {CELLS.map((c, i) => <g key={i}>
        <rect x={cx(i) + 1} y={cellY} width={cx(i + 1) - cx(i) - 2} height={cellH} rx="3" fill="#151517"
          stroke={GROUP_HUE[c.group]} strokeWidth="1.4" />
        <Mono x={(cx(i) + cx(i + 1)) / 2} y={cellY + cellH * 0.68} size={small} anchor="middle" fill={GROUP_HUE[c.group]}>{c.text}</Mono>
      </g>)}
      {[2, 5].map(i => [[cellY - fs * 0.5, row1 - fs * 1.9], [row1 - fs * 0.5, row2 - fs * 2.25], [row2 - fs * 1.0, row2 + fs * 1.6]]
        .map(([a, b]) => <line key={`${i}-${a}`} x1={cx(i)} y1={a} x2={cx(i)} y2={b}
          stroke={HUE.gateway} strokeWidth="2" strokeDasharray="5 3" />))}
      {READS.map((r, k) => {
        const mid = (cx(r.from) + cx(r.to)) / 2;
        return <g key={k}>
          <Label x={mid} y={readY} size={small} anchor="middle" fill={HUE.gateway} lines={[`read ${k + 1}`]} />
          <Mono x={mid} y={row1 + fs * 0.4} size={small} anchor="middle" fill={HUE.bad}>{r.alone}</Mono>
          <Mono x={mid} y={row2 + fs * 0.1} size={small} anchor="middle">{r.stream}</Mono>
          {r.held && <Label x={mid} y={row2 + fs * 1.35} size={small} anchor="middle" fill={HUE.muted} lines={[r.held]} />}
        </g>;
      })}
      <Label x={2} y={row1 - fs * 1.0} size={small} fill={HUE.muted} lines={['decode each read on its own']} />
      <Label x={2} y={row2 - fs * 1.3} size={small} fill={HUE.muted} lines={['one decoder for the whole stream']} />
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 4. two providers frame one answer */

const OPENAI = [
  ['data', 'delta.role "assistant"'],
  ['data', 'delta.content "Hi"', 'hi'],
  ['data', 'delta.content "!"', 'bang'],
  ['data', 'finish_reason "stop"'],
  ['data', '[DONE]'],
];
const ANTHROPIC = [
  ['message_start', 'role, input usage'],
  ['content_block_start', 'index 0, type text', null, 'open'],
  ['ping', ''],
  ['content_block_delta', 'text_delta "Hi"', 'hi'],
  ['content_block_delta', 'text_delta "!"', 'bang'],
  ['content_block_stop', 'index 0', null, 'close'],
  ['message_delta', 'stop_reason "end_turn", usage'],
  ['message_stop', ''],
];
const PIECE_HUE = { hi: HUE.gateway, bang: HUE.router };

function EventLane({ title, rows, fs, width, y0, mw, size, small, nameField }) {
  const nameChars = Math.max(...rows.map(r => r[0].length));
  const bracketW = fs * 1.1;
  const nameX = bracketW;
  const detailChars = Math.max(...rows.map(r => r[1].length));
  const inline = nameX + (nameChars + 2) * mw + detailChars * monoW(small) + 4 < width;
  const rowH = inline ? size * 1.7 : size * 2.9;
  const heightOf = r => (inline || !r[1] ? size * 1.7 : rowH);
  let yy = y0 + fs * 1.6;
  const placed = rows.map(r => { const p = { r, y: yy, h: heightOf(r) }; yy += p.h; return p; });
  const end = yy;
  const open = placed.find(p => p.r[3] === 'open');
  const close = placed.find(p => p.r[3] === 'close');
  return {
    end,
    node: <g>
      <Label x={0} y={y0 + fs * 0.9} size={fs} weight={600} fill={HUE.text} lines={[title]} />
      {open && close && <g>
        <path d={`M ${bracketW * 0.75} ${open.y + size * 0.2} H ${bracketW * 0.3} V ${close.y + close.h - size * 0.5} H ${bracketW * 0.75}`}
          fill="none" stroke={HUE.output} strokeWidth="1.6" />
      </g>}
      {placed.map(({ r, y }, i) => {
        const base = y + size;
        const detailX = inline ? nameX + (nameChars + 2) * mw : nameX + mw * 2;
        const detailY = inline ? base : base + size * 1.3;
        return <g key={i}>
          <Mono x={nameX} y={base} size={size} fill={nameField === 'event' ? HUE.edge : HUE.edge}>{r[0]}</Mono>
          {r[1] && <Mono x={detailX} y={detailY} size={small} fill={r[2] ? PIECE_HUE[r[2]] : HUE.muted} weight={r[2] ? 700 : 400}>{r[1]}</Mono>}
        </g>;
      })}
    </g>,
  };
}

export function ProviderFrames() {
  const { ref, width, fs } = useFrame();
  const size = Math.max(12.5, fs * 0.9);
  const small = Math.max(12, fs * 0.86);
  const mw = monoW(size);
  const a = EventLane({ title: 'OpenAI Chat Completions: data lines only', rows: OPENAI, fs, width, y0: fs * 0.2, mw, size, small, nameField: 'data' });
  const b = EventLane({ title: 'Anthropic Messages: named events', rows: ANTHROPIC, fs, width, y0: a.end + fs * 1.2, mw, size, small, nameField: 'event' });
  const height = b.end + fs * 0.6;
  return <figure className="ss-figure" data-figure="provider-frames" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="The same answer, Hi!, framed by two APIs. OpenAI Chat Completions sends data lines carrying chunks: a role chunk, a chunk with content Hi, a chunk with content exclamation mark, a chunk with finish reason stop, then data [DONE]. Anthropic Messages sends named events: message_start, content_block_start for block 0, ping, two content_block_delta events with text deltas Hi and exclamation mark, content_block_stop, message_delta with stop reason end_turn and usage, and message_stop.">
      {a.node}
      {b.node}
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 5. the delivery path */

const HOPS = [
  { name: 'Inference engine', hue: HUE.worker, holds: 'emits each token as it is decoded', setting: null, buffer: 0 },
  { name: 'App server', hue: HUE.output, holds: 'writes when the handler yields an event', setting: 'StreamingResponse, one yield per event', buffer: 1 },
  { name: 'Compression', hue: HUE.gateway, holds: 'a compression block before any output', setting: 'leave text/event-stream uncompressed', buffer: 3 },
  { name: 'Reverse proxy (nginx)', hue: HUE.router, holds: 'buffers of 4–8 KB by default', clock: '60 s between two reads', setting: 'proxy_buffering off, or X-Accel-Buffering: no', buffer: 4 },
  { name: 'Load balancer', hue: HUE.edge, holds: 'passes bytes on', clock: 'idle 60 s (AWS ALB default)', setting: 'idle timeout above the longest silence', buffer: 0 },
  { name: 'CDN or edge proxy', hue: HUE.edge, holds: 'depends on the product and plan', setting: 'test with timestamps through it', buffer: 2 },
  { name: 'Browser', hue: HUE.client, holds: 'hands bytes to the reader as they arrive', limit: 'six connections per host on HTTP/1.1', setting: null, buffer: 0 },
];

export function DeliveryPath() {
  const { ref, width, fs, cw } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const scw = small * 0.58;
  const pad = fs * 0.5;
  const boxW = width - 2;
  const iconW = fs * 1.6;
  const chars = Math.max(10, Math.floor((boxW - 2 * pad - iconW) / scw));
  const gapY = fs * 1.5;
  let y = fs * 0.3;
  const hops = HOPS.map(h => {
    const hold = wrap(h.holds, chars);
    const clock = h.clock ? wrap(h.clock, chars) : [];
    const limit = h.limit ? wrap(h.limit, chars) : [];
    const setting = h.setting ? wrap(h.setting, Math.max(10, Math.floor((boxW - 2 * pad - iconW) / monoW(small)))) : [];
    const lines = hold.length + clock.length + limit.length + setting.length;
    const hgt = pad * 2 + fs * 1.3 + lines * small * 1.3;
    const p = { ...h, hold, clockLines: clock, limitLines: limit, settingLines: setting, y, h: hgt };
    y += hgt + gapY;
    return p;
  });
  const height = y - gapY + fs * 0.4;
  const textX = pad + iconW;
  return <figure className="ss-figure" data-figure="delivery-path" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="The path of a token from the inference engine to the browser: app server, compression, reverse proxy, load balancer, CDN or edge proxy, browser. For each hop the drawing shows whether it can hold bytes, its timeout if any, and the setting that controls it.">
      <Arrowheads id={id} colors={{ a: HUE.output }} />
      {hops.map((h, i) => {
        let ly = h.y + pad + fs * 1.3 + small * 0.95;
        const line = (text, k, fill, mono) => mono
          ? <Mono key={k} x={textX} y={ly + k * small * 1.3} size={small} fill={fill}>{text}</Mono>
          : <Label key={k} x={textX} y={ly + k * small * 1.3} size={small} fill={fill} lines={[text]} />;
        const all = [
          ...h.hold.map(t => [t, HUE.text, false, 'hold']),
          ...h.clockLines.map(t => [t, HUE.bad, false, 'clock']),
          ...h.limitLines.map(t => [t, HUE.muted, false, 'limit']),
          ...h.settingLines.map(t => [t, HUE.gateway, true, 'setting']),
        ];
        const firstClock = all.findIndex(a => a[3] === 'clock');
        return <g key={h.name}>
          {i > 0 && <line x1={width / 2} y1={hops[i - 1].y + hops[i - 1].h + 2} x2={width / 2} y2={h.y - 3}
            stroke={HUE.output} strokeWidth="1.8" markerEnd={`url(#${id}-a)`} />}
          <rect x={1} y={h.y} width={boxW - 1} height={h.h} rx="5" fill="#151517" stroke={h.hue} strokeWidth="1.8" />
          <Label x={pad} y={h.y + pad + fs * 0.9} size={fs} weight={600} fill={h.hue} lines={[h.name]} />
          {Array.from({ length: 4 }, (_, k) => <rect key={k} x={pad + (k % 2) * fs * 0.62} y={ly - small * 0.8 + Math.floor(k / 2) * fs * 0.62}
            width={fs * 0.5} height={fs * 0.5} fill={k < h.buffer ? h.hue : 'none'} stroke={h.hue} strokeWidth="0.9" />)}
          {firstClock >= 0 && <g>
            <circle cx={pad + fs * 0.55} cy={ly + firstClock * small * 1.3 - small * 0.35} r={fs * 0.45} fill="none" stroke={HUE.bad} strokeWidth="1.2" />
            <line x1={pad + fs * 0.55} y1={ly + firstClock * small * 1.3 - small * 0.35} x2={pad + fs * 0.55} y2={ly + firstClock * small * 1.3 - small * 0.35 - fs * 0.3} stroke={HUE.bad} strokeWidth="1.2" />
          </g>}
          {all.map(([t, fill, mono], k) => line(t, k, fill, mono))}
        </g>;
      })}
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 6. cancellation and resumption */

function Lifelines({ names, hues, x, top, bottom, fs }) {
  return <g>
    {names.map((n, i) => <g key={n}>
      <Label x={x(i)} y={top} size={fs} anchor="middle" weight={600} fill={hues[i]} lines={[n]} />
      <line x1={x(i)} y1={top + fs * 0.5} x2={x(i)} y2={bottom} stroke={hues[i]} strokeWidth="1.2" strokeDasharray="3 4" />
    </g>)}
  </g>;
}

function Msg({ from, to, y, label, hue, id, marker, fs, small, x, dashed, cut }) {
  const x1 = x(from), x2 = x(to);
  const dir = Math.sign(x2 - x1) || 1;
  const mid = cut ? x1 + (x2 - x1) * 0.55 : x2 - dir * 3;
  const labelX = (x1 + x2) / 2;
  const lines = wrap(label, Math.max(6, Math.floor((Math.abs(x2 - x1) - fs * 0.8) / (small * 0.58))));
  const lift = (cut ? fs * 0.8 : fs * 0.45) + (lines.length - 1) * small * 1.2;
  return <g>
    <line x1={x1 + dir * 2} y1={y} x2={mid} y2={y} stroke={hue} strokeWidth="1.8" strokeDasharray={dashed ? '6 4' : undefined}
      markerEnd={cut ? undefined : `url(#${id}-${marker})`} />
    {cut && <g stroke={HUE.bad} strokeWidth="2.2">
      <line x1={mid - fs * 0.35} y1={y - fs * 0.35} x2={mid + fs * 0.35} y2={y + fs * 0.35} />
      <line x1={mid - fs * 0.35} y1={y + fs * 0.35} x2={mid + fs * 0.35} y2={y - fs * 0.35} />
    </g>}
    <Label x={labelX} y={y - lift} size={small} anchor="middle" fill={HUE.text} lines={lines} />
  </g>;
}

function Note({ x, y, lines, hue, small, anchor = 'middle' }) {
  return <Label x={x} y={y} size={small} anchor={anchor} fill={hue} lines={lines} />;
}

export function CancelSequence() {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const margin = Math.min(width * 0.16, fs * 4.5);
  const x = i => margin + i * (width - 2 * margin) / 2;
  const top = fs * 1.1;
  const step = fs * 3.0;
  const chars = Math.max(10, Math.floor((width - margin - fs) / 2 / (small * 0.58)));
  const readNote = wrap('read returns end of file; wait the grace period', chars);
  const freeNote = wrap('KV blocks freed; slot reused', chars);
  const ys = [1, 2, 3.1].map(k => top + fs * 0.8 + k * step);
  ys.push(ys[2] + fs * 1.6);
  const graceNote = wrap('tokens 4–12 during the grace period', Math.max(6, Math.floor((width - 2 * margin) / 2 / (small * 0.58) - 1)));
  const graceY = ys[3] + readNote.length * small * 1.25 + fs * 1.0 + graceNote.length * small * 1.2;
  ys.push(graceY + fs * 2.6);
  const bottom = ys[4] + fs * 1.6 + freeNote.length * small * 1.25;
  const height = bottom + fs * 0.4;
  return <figure className="ss-figure" data-figure="cancel-sequence" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="Sequence: the client asks for the stream; the engine produces tokens 1 to 3 and the server sends them as events; the client closes the connection; the server's read sees end of file; the engine produces tokens 4 to 12 during the grace period; then the server cancels the generation; the engine frees the request's KV-cache blocks so the batch slot can take another request.">
      <Arrowheads id={id} colors={{ w: HUE.text, c: HUE.output, r: HUE.worker }} />
      <Lifelines names={['client', 'server', 'engine']} hues={[HUE.client, HUE.output, HUE.worker]} x={x} top={top} bottom={bottom} fs={fs} />
      <Msg from={0} to={1} y={ys[0]} label="GET …/events" hue={HUE.text} id={id} marker="w" fs={fs} small={small} x={x} />
      <Msg from={2} to={1} y={ys[1]} label="tokens 1–3" hue={HUE.worker} id={id} marker="r" fs={fs} small={small} x={x} />
      <Msg from={1} to={0} y={ys[1]} label="events 1–3" hue={HUE.output} id={id} marker="c" fs={fs} small={small} x={x} />
      <Msg from={0} to={1} y={ys[2]} label="client closes" hue={HUE.bad} id={id} marker="w" fs={fs} small={small} x={x} cut />
      <Note x={x(1) + fs * 0.4} y={ys[3]} anchor="start" hue={HUE.output} small={small} lines={readNote} />
      <line x1={x(2) - 2} y1={graceY} x2={x(1) + 3} y2={graceY} stroke={HUE.worker} strokeWidth="1.4" strokeDasharray="4 4"
        opacity="0.7" markerEnd={`url(#${id}-r)`} />
      <Label x={(x(1) + x(2)) / 2} y={graceY - fs * 0.45 - (graceNote.length - 1) * small * 1.2} size={small} anchor="middle"
        fill={HUE.worker} lines={graceNote} />
      <Msg from={1} to={2} y={ys[4]} label="cancel" hue={HUE.worker} id={id} marker="r" fs={fs} small={small} x={x} />
      <Note x={x(2) - fs * 0.4} y={ys[4] + fs * 1.4} anchor="end" hue={HUE.worker} small={small} lines={freeNote} />
    </svg>
  </figure>;
}

export function ResumeSequence() {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const margin = Math.min(width * 0.16, fs * 4.5);
  const x = i => margin + i * (width - 2 * margin) / 2;
  const top = fs * 1.1;
  const step = fs * 3.0;
  const ys = [1, 2, 3, 4.1, 5.2].map(k => top + fs * 0.8 + k * step);
  const seqBottom = ys[4] + fs * 1.4;
  // The event log: 17 cells, as in stream_demo.py run 2.
  const cells = 17;
  const logTop = seqBottom + fs * 2.4;
  const rowsOfCells = (width - 4) / cells < fs * 1.4 ? 2 : 1;
  const perRow = Math.ceil(cells / rowsOfCells);
  const cellW = Math.min(fs * 1.9, (width - 4) / perRow);
  const height = logTop + rowsOfCells * (cellW + fs * 0.4) + fs * 2.2;
  const kind = n => (n <= 5 ? 'sent' : n <= 9 ? 'replayed' : 'live');
  const chars = Math.max(10, Math.floor((width - 2 * margin) / 2 / (small * 0.58)));
  return <figure className="ss-figure" data-figure="resume-sequence" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="Sequence: the client receives events 1 to 5, then the connection drops. The engine keeps appending events 6 to 9 to the server's event log. The client reconnects with Last-Event-ID g2:5; the server replays events 6 to 9 from the log at once and then sends events 10 to 17 live. The log of 17 events is drawn below: 1 to 5 sent before the drop, 6 to 9 replayed, 10 to 17 live.">
      <Arrowheads id={id} colors={{ w: HUE.text, c: HUE.output, a: HUE.gateway }} />
      <Lifelines names={['client', 'server', 'event log']} hues={[HUE.client, HUE.output, HUE.gateway]} x={x} top={top} bottom={seqBottom} fs={fs} />
      <Msg from={1} to={0} y={ys[0]} label="events 1–5" hue={HUE.output} id={id} marker="c" fs={fs} small={small} x={x} />
      <Msg from={1} to={0} y={ys[1]} label="connection drops" hue={HUE.bad} id={id} marker="c" fs={fs} small={small} x={x} cut />
      <Msg from={1} to={2} y={ys[2]} label="append 6–9" hue={HUE.gateway} id={id} marker="a" fs={fs} small={small} x={x} />
      <Msg from={0} to={1} y={ys[3]} label="Last-Event-ID: g2:5" hue={HUE.text} id={id} marker="w" fs={fs} small={small} x={x} />
      <Msg from={1} to={0} y={ys[4]} label="6–9 at once, then 10–17" hue={HUE.output} id={id} marker="c" fs={fs} small={small} x={x} />
      <Note x={x(2) - fs * 0.3} y={ys[4] - fs * 0.45} anchor="end" hue={HUE.gateway} small={small} lines={wrap('read from cursor 5', Math.min(chars, 18))} />
      <Label x={2} y={logTop - fs * 0.7} size={small} fill={HUE.muted} lines={['the event log for this generation']} />
      {Array.from({ length: cells }, (_, i) => {
        const n = i + 1;
        const r = Math.floor(i / perRow), c = i % perRow;
        const cx = 2 + c * cellW, cy = logTop + r * (cellW + fs * 0.4);
        const k = kind(n);
        return <g key={n}>
          <rect x={cx + 1} y={cy} width={cellW - 2} height={cellW - 2} rx="3"
            fill={k === 'sent' ? '#16343a' : 'none'} stroke={k === 'replayed' ? HUE.gateway : HUE.output}
            strokeWidth={k === 'replayed' ? 2 : 1.1} strokeDasharray={k === 'live' ? '3 2' : undefined} />
          <text x={cx + cellW / 2} y={cy + cellW * 0.62} fontSize={Math.max(12, Math.min(small, cellW * 0.55))} textAnchor="middle" fill={HUE.text} className="ss-label">{n}</text>
        </g>;
      })}
      {(() => {
        const ky = logTop + rowsOfCells * (cellW + fs * 0.4) + fs * 1.1;
        const items = [['sent before the drop', HUE.output], ['replayed', HUE.gateway], ['live', HUE.output]];
        let kx = 2;
        return items.map(([t, h], i) => {
          const el = <Label key={t} x={kx} y={ky} size={small} fill={h} lines={[(i ? '· ' : '') + t]} />;
          kx += (t.length + (i ? 2 : 0)) * small * 0.58 + fs * 0.6;
          return el;
        });
      })()}
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 7. three transports */

function TransportPanel({ kind, x0, y0, w, fs, small, id }) {
  const left = x0 + w * 0.12, right = x0 + w * 0.88;
  const title = { sse: 'SSE: one HTTP response', ws: 'WebSocket: upgraded connection', h2: 'HTTP/2: streams on one connection' }[kind];
  const lines = wrap(title, Math.max(10, Math.floor(w / (fs * 0.58))));
  const top = y0 + lines.length * fs * 1.25 + fs * 0.4;
  const rows = [];
  const labelChars = Math.max(8, Math.floor((right - left - fs * 0.6) / (small * 0.58)));
  let y = top + fs * 1.9;
  const arrow = (dir, label, hue) => {
    const a = dir > 0 ? left : right, b = dir > 0 ? right : left;
    const lines = label ? wrap(label, labelChars) : [];
    y += lines.length ? lines.length * small * 1.2 + fs * 0.45 : fs * 0.8;
    const yy = y;
    rows.push(<g key={rows.length}>
      <line x1={a + dir * 3} y1={yy} x2={b - dir * 4} y2={yy} stroke={hue} strokeWidth="1.6"
        markerEnd={`url(#${id}-${hue === HUE.text ? 'w' : 'c'})`} />
      {lines.length > 0 && <Label x={(a + b) / 2} y={yy - fs * 0.4 - (lines.length - 1) * small * 1.2} size={small} anchor="middle" lines={lines} />}
    </g>);
  };
  const note = text => {
    const lines = wrap(text, labelChars);
    rows.push(<Label key={`n${rows.length}`} x={(left + right) / 2} y={y + fs * 1.3} size={small} anchor="middle" fill={HUE.muted} lines={lines} />);
    y += fs * 1.3 + (lines.length - 1) * small * 1.2 + fs * 0.4;
  };
  if (kind === 'sse') {
    arrow(1, 'GET, Accept: text/event-stream', HUE.text);
    arrow(-1, '200, text/event-stream', HUE.output);
    for (let i = 0; i < 3; i += 1) arrow(-1, '', HUE.output);
    note('events, server to client only');
  } else if (kind === 'ws') {
    arrow(1, 'GET, Upgrade: websocket', HUE.text);
    arrow(-1, '101 Switching Protocols', HUE.output);
    for (let i = 0; i < 4; i += 1) arrow(i % 2 ? 1 : -1, '', i % 2 ? HUE.text : HUE.output);
    note('frames in both directions');
  } else {
    const pipeY = y + fs * 0.4, pipeH = fs * 2.6;
    rows.push(<rect key="pipe" x={left} y={pipeY} width={right - left} height={pipeH} rx={pipeH / 2} fill="none" stroke={HUE.edge} strokeWidth="1.6" />);
    const frames = [1, 3, 1, 5, 3, 1, 5, 3];
    const hue = { 1: HUE.gateway, 3: HUE.router, 5: HUE.output };
    const fw = (right - left - fs) / frames.length;
    frames.forEach((s, i) => rows.push(<g key={`f${i}`}>
      <rect x={left + fs * 0.5 + i * fw + 1} y={pipeY + pipeH * 0.22} width={fw - 2} height={pipeH * 0.56} rx="2" fill="#151517" stroke={hue[s]} strokeWidth="1.4" />
      <text x={left + fs * 0.5 + i * fw + fw / 2} y={pipeY + pipeH * 0.64} fontSize={Math.max(12, Math.min(small, fw * 0.7))} textAnchor="middle" fill={hue[s]} className="ss-label">{s}</text>
    </g>));
    y = pipeY + pipeH - fs * 0.1;
    note('frames of streams 1, 3, 5 interleaved');
  }
  const bottom = y + fs * 0.3;
  return {
    bottom,
    node: <g>
      <Label x={x0} y={y0 + fs * 0.9} size={fs} weight={600} lines={lines} lineGap={1.25} />
      <line x1={left} y1={top + fs * 0.95} x2={left} y2={bottom} stroke={HUE.client} strokeWidth="1.2" />
      <line x1={right} y1={top + fs * 0.95} x2={right} y2={bottom} stroke={HUE.output} strokeWidth="1.2" />
      <Label x={left} y={top + fs * 0.6} size={small} anchor="middle" fill={HUE.client} lines={['client']} />
      <Label x={right} y={top + fs * 0.6} size={small} anchor="middle" fill={HUE.output} lines={['server']} />
      {rows}
    </g>,
  };
}

export function Transports() {
  const { ref, width, fs } = useFrame();
  const id = useSvgId();
  const small = Math.max(12, fs * 0.86);
  const cols = width >= fs * 48 ? 3 : 1;
  const gap = fs * 1.2;
  const w = cols === 3 ? (width - 2 * gap) / 3 : width;
  let y = fs * 0.2;
  let maxBottom = 0;
  const nodes = ['sse', 'ws', 'h2'].map((k, i) => {
    const x0 = cols === 3 ? i * (w + gap) : 0;
    const p = TransportPanel({ kind: k, x0, y0: cols === 3 ? fs * 0.2 : y, w, fs, small, id });
    if (cols === 1) y = p.bottom + fs * 1.4;
    maxBottom = Math.max(maxBottom, p.bottom);
    return <g key={k}>{p.node}</g>;
  });
  const height = maxBottom + fs * 0.4;
  return <figure className="ss-figure" data-figure="transports" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="Three transports. SSE: the client sends a GET with Accept text/event-stream and the server answers 200 with a stream of events, server to client only. WebSocket: the client sends a GET with Upgrade websocket, the server answers 101 Switching Protocols, then frames flow in both directions. HTTP/2: one connection carries frames of streams 1, 3 and 5 interleaved.">
      <Arrowheads id={id} colors={{ w: HUE.text, c: HUE.output }} />
      {nodes}
    </svg>
  </figure>;
}

/* ------------------------------------------------------------- 8. six connections versus one */

export function ConnectionSlots() {
  const { ref, width, fs } = useFrame();
  const small = Math.max(12, fs * 0.86);
  const laneH = fs * 1.15;
  const labelW = Math.min(width * 0.3, fs * 6);
  const x0 = labelW;
  const w = width - x0 - 2;
  const top1 = fs * 1.6;
  const lanes = 6;
  const waitY = top1 + lanes * (laneH + fs * 0.3) + fs * 0.4;
  const top2 = waitY + laneH + fs * 3.0;
  const pipeH = fs * 2.2;
  const height = top2 + pipeH + fs * 1.4;
  const hues = [HUE.gateway, HUE.router, HUE.output, HUE.worker, HUE.edge, HUE.gateway, HUE.router];
  const frames = 21;
  const fw = (w - fs * 0.6) / frames;
  return <figure className="ss-figure" data-figure="connection-slots" ref={ref}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label="HTTP/1.1: six connections to one host, each carrying one open stream; a seventh stream waits for a free connection. HTTP/2: a single connection carries frames from seven streams interleaved, so none waits.">
      <Label x={0} y={fs * 1.0} size={fs} weight={600} lines={['HTTP/1.1: six connections per host']} />
      {Array.from({ length: lanes }, (_, i) => {
        const y = top1 + i * (laneH + fs * 0.3);
        return <g key={i}>
          <Label x={0} y={y + laneH * 0.8} size={small} fill={HUE.muted} lines={[`conn. ${i + 1}`]} />
          <rect x={x0} y={y} width={w} height={laneH} rx="3" fill="none" stroke={HUE.edge} strokeWidth="1" />
          <rect x={x0 + 2} y={y + 2} width={w - 4} height={laneH - 4} rx="2" fill={hues[i]} opacity="0.22" />
          <Label x={x0 + fs * 0.4} y={y + laneH * 0.78} size={small} lines={[`stream ${i + 1}`]} />
        </g>;
      })}
      <rect x={x0} y={waitY} width={w} height={laneH} rx="3" fill="none" stroke={HUE.bad} strokeWidth="1.4" strokeDasharray="5 3" />
      <Label x={0} y={waitY + laneH * 0.8} size={small} fill={HUE.bad} lines={['waits']} />
      <Label x={x0 + fs * 0.4} y={waitY + laneH * 0.78} size={small} fill={HUE.bad} lines={['stream 7: no free connection']} />
      <Label x={0} y={top2 - fs * 0.6} size={fs} weight={600} lines={['HTTP/2: one connection, many streams']} />
      <rect x={x0} y={top2} width={w} height={pipeH} rx={pipeH / 2} fill="none" stroke={HUE.edge} strokeWidth="1.6" />
      <Label x={0} y={top2 + pipeH * 0.62} size={small} fill={HUE.muted} lines={['conn. 1']} />
      {Array.from({ length: frames }, (_, i) => {
        const s = (i * 3) % 7;
        return <g key={i}>
          <rect x={x0 + fs * 0.3 + i * fw + 1} y={top2 + pipeH * 0.2} width={fw - 2} height={pipeH * 0.6} rx="2" fill="#151517" stroke={hues[s]} strokeWidth="1.3" />
          {fw > small * 0.9 && <text x={x0 + fs * 0.3 + i * fw + fw / 2} y={top2 + pipeH * 0.64} fontSize={Math.max(12, Math.min(small, fw * 0.75))}
            textAnchor="middle" fill={HUE.text} className="ss-label">{s + 1}</text>}
        </g>;
      })}
    </svg>
  </figure>;
}
