import { Arrow, AMBER, CYAN, Drawing, Figure, GRID, INK, MUTED, PAPER, RULE, TENANT_HUE, fmt } from './RateLimitShared.jsx';
import { BUCKET, BUCKET_REQUESTS, leakyQueue, runBucket } from '../../data/rate-limiting-models.js';

const NEUTRAL = '#8e93a3';

/* Section 1: where each limit sits on the path of a request. */
export function RlqStack() {
  const rows = [
    { title: '1  Rate limit (gateway)', lines: ['requests and tokens per minute', 'too fast: 429 with Retry-After'], icon: 'bucket' },
    { title: '2  Quota (gateway)', lines: ['tokens or money per month', 'used up: refused until the reset'], icon: 'ledger' },
    { title: '3  Admission (engine)', lines: ['requests in flight, free KV memory', 'full: wait in a queue, or 429/503'], icon: 'slots' },
    { title: '4  Fair scheduler (engine)', lines: ['which tenant runs next', 'contention: shares by weight'], icon: 'queues' },
    { title: '5  Model engine', lines: ['prefill and decode on the GPU'], icon: 'gpu' },
  ];
  const top = 34, step = 96;
  const icon = (kind, y) => {
    if (kind === 'bucket') return <g>
      <path d={`M30 ${y + 6} L36 ${y + 66} L88 ${y + 66} L94 ${y + 6}`} fill="none" stroke={INK} strokeWidth="2" />
      <rect x="35" y={y + 34} width="54" height="31" fill={AMBER} opacity="0.75" />
    </g>;
    if (kind === 'ledger') return <g>
      <rect x="14" y={y + 24} width="96" height="22" fill="#24262e" stroke={RULE} />
      <rect x="14" y={y + 24} width="68" height="22" fill={CYAN} opacity="0.7" />
      <line x1="110" x2="110" y1={y + 16} y2={y + 54} stroke={INK} strokeWidth="2" />
    </g>;
    if (kind === 'slots') return <g>
      {[0, 1, 2, 3].map(i => <rect key={i} x={16 + i * 24} y={y + 16} width="20" height="40" fill={i < 3 ? NEUTRAL : 'none'} stroke={INK} strokeWidth="1.5" />)}
    </g>;
    if (kind === 'queues') return <g>
      {[['A', [18, 12, 22]], ['B', [30, 14]], ['C', [16, 26, 12, 20]]].map(([t, ws], r) => {
        let x = 14;
        return <g key={t}>{ws.map((w, i) => { const el = <rect key={i} x={x} y={y + 10 + r * 18} width={w} height="13" fill={TENANT_HUE[t]} opacity="0.85" />; x += w + 3; return el; })}</g>;
      })}
    </g>;
    return <g>
      <rect x="22" y={y + 14} width="80" height="42" rx="3" fill="#24262e" stroke={INK} strokeWidth="1.5" />
      <text x="62" y={y + 40} textAnchor="middle" fill={INK}>GPU</text>
    </g>;
  };
  return <Figure id="stack" caption="Five places a serving system can say no or say “not yet”, in the order a request meets them. Amber is bucket credit, cyan is quota spent, and blue, violet and rose are three tenants’ requests; these meanings hold for the whole lesson.">
    <Drawing mechanism="stack" label="Rate limit, quota, admission, fair scheduler and engine along the path of a request" width={400} height={top + 5 * step}>
      <text x="12" y="20" fill={MUTED}>requests from tenants arrive at the top</text>
      {rows.map((r, i) => {
        const y = top + i * step;
        return <g key={r.title}>
          {icon(r.icon, y)}
          <text x="128" y={y + 18} fill={INK} className="rlq-strong">{r.title}</text>
          {r.lines.map((l, j) => <text key={j} x="128" y={y + 40 + j * 20} fill={MUTED}>{l}</text>)}
          {i < rows.length - 1 && <Arrow x1={62} y1={y + 72} x2={62} y2={y + step + 4} tone={INK} />}
        </g>;
      })}
    </Drawing>
  </Figure>;
}

/* Section 2: request counts against token counts for two tenants in one minute. */
export function RlqCost() {
  const scale = 360 / 320000;
  return <Figure id="cost" caption="One minute from two tenants, with bar length proportional to tokens. Each of C’s requests carries a 60,000-token prompt (pale part) and 4,000 output tokens (solid part); A’s requests are 120 prompt tokens and 80 output tokens each, too small to draw separately. Counting requests ranks A as 60 times heavier; counting tokens ranks C as about 5.3 times heavier.">
    <Drawing mechanism="cost" label="Tenant A: 300 requests and 60,000 tokens; tenant C: 5 requests and 320,000 tokens" width={400} height={196}>
      <text x="20" y="22" fill={INK}>Tenant A: 300 requests × 200 tokens</text>
      <rect x="20" y="34" width={60000 * scale} height="24" fill={TENANT_HUE.A} opacity="0.85" />
      <text x={30 + 60000 * scale} y="52" fill={MUTED}>60,000 tokens</text>
      <text x="20" y="96" fill={INK}>Tenant C: 5 requests × 64,000 tokens</text>
      {[0, 1, 2, 3, 4].map(i => {
        const x = 20 + i * 72;
        return <g key={i}>
          <rect x={x} y="108" width={60000 * scale} height="24" fill={TENANT_HUE.C} opacity="0.35" />
          <rect x={x + 60000 * scale} y="108" width={4000 * scale} height="24" fill={TENANT_HUE.C} />
        </g>;
      })}
      <text x="20" y="156" fill={MUTED}>320,000 tokens</text>
      <text x="20" y="184" fill={INK}>requests: A is 60× C · tokens: C is 5.3× A</text>
    </Drawing>
  </Figure>;
}

/* Section 3: the bucket itself, with three requests drawn to the same token scale. */
export function RlqBucketAnatomy() {
  const u = 1 / 125, bottom = 280, top = bottom - 20000 * u;
  const level = 8000;
  const cols = [
    { x: 175, cost: 4000, lines: ['4,000', 'admitted'], state: 'ok' },
    { x: 260, cost: 15000, lines: ['15,000', '429: short', 'by 7,000'], state: 'short' },
    { x: 345, cost: 25000, lines: ['25,000', 'too large', '> capacity'], state: 'large' },
  ];
  return <Figure id="bucket" caption="A token bucket for one tenant. The amber fill is the credit the tenant may spend now; a tap adds R tokens per second until the bucket is full at C. Each request on the right is drawn to the same scale as the bucket. The 4,000-token request fits under the level and is admitted, leaving 4,000. The 15,000-token request is taller than the level: it is refused for now and would fit after 7,000 more tokens, 14 s of refill. The 25,000-token request is taller than the bucket itself, so no amount of waiting helps.">
    <Drawing mechanism="bucket-anatomy" label="Token bucket with capacity 20,000, level 8,000 and refill 500 tokens per second, and three requests of 4,000, 15,000 and 25,000 tokens" width={400} height={350}>
      <line x1="24" x2="392" y1={top} y2={top} stroke={MUTED} strokeDasharray="5 5" />
      <text x="122" y={top - 8} fill={MUTED}>capacity C = 20,000</text>
      <rect x="25" y={bottom - level * u} width="88" height={level * u} fill={AMBER} opacity="0.8" />
      <path d={`M24 ${top - 6} L24 ${bottom} L114 ${bottom} L114 ${top - 6}`} fill="none" stroke={INK} strokeWidth="2.5" />
      <text x="69" y={bottom - 18} textAnchor="middle" fill={INK}>level 8,000</text>
      <Arrow x1={104} y1={40} x2={104} y2={top - 10} tone={AMBER} width={3} head={10} />
      <text x="116" y="60" fill={INK}>refill R = 500 tokens/s</text>
      {cols.map(c => <g key={c.cost}>
        <rect x={c.x - 18} y={bottom - c.cost * u} width="36" height={c.cost * u}
          fill={c.state === 'ok' ? NEUTRAL : 'none'} stroke={INK} strokeWidth="2" strokeDasharray={c.state === 'ok' ? undefined : '6 4'} />
        {c.lines.map((l, j) => <text key={j} x={c.x} y={bottom + 20 + j * 18} textAnchor="middle" fill={j === 0 ? INK : MUTED}>{l}</text>)}
      </g>)}
    </Drawing>
  </Figure>;
}

/* Section 4: the same ten requests through a token bucket and through a leaky-bucket queue. */
export function RlqLeaky() {
  const decisions = runBucket(BUCKET.capacity, BUCKET.rate).decisions;
  const queue = leakyQueue(BUCKET_REQUESTS, BUCKET.capacity, BUCKET.rate);
  return <Figure id="leaky" caption="The ten requests from the bucket lab, drawn on one time axis; bar heights in the upper row are proportional to tokens. The token bucket lets each admitted request through at the moment it arrives (solid bars; dashed: refused). The leaky-bucket queue sends tokens on at exactly 500 per second, so each request it accepts occupies a stretch of the lower row, one after another; the crosses mark requests it dropped because the queue was full. The queue never sends faster than the refill rate, and the last request it accepts, which arrives at 58 s, is not fully sent until 96 s.">
    <Drawing mechanism="leaky" label="Token bucket passes bursts at arrival; leaky bucket queue spreads the same requests out at 500 tokens per second" width={720} height={250} narrow={{ width: 360, height: 270 }}>
      {small => {
        const x0 = small ? 16 : 40, x1 = small ? 344 : 700, sx = t => x0 + t / 100 * (x1 - x0);
        const base1 = small ? 112 : 104, h = small ? 60 : 64, laneY = small ? 160 : 150, axisY = small ? 226 : 214;
        return <g>
          <text x={x0} y="20" fill={INK}>{small ? 'token bucket: passes on arrival' : 'token bucket: an admitted request passes when it arrives'}</text>
          {decisions.map((d, i) => {
            const bh = Math.min(d.cost, 25000) / 25000 * h;
            return <rect key={i} x={sx(d.t) - 4} y={base1 - bh} width="8" height={bh} fill={d.decision === 'admitted' ? NEUTRAL : 'none'} stroke={INK} strokeWidth="1.5" strokeDasharray={d.decision === 'admitted' ? undefined : '4 3'} />;
          })}
          <line x1={x0} x2={x1} y1={base1} y2={base1} stroke={RULE} />
          <text x={x0} y={laneY - 14} fill={INK}>{small ? 'leaky queue: 500 tokens/s' : 'leaky bucket queue: tokens leave at 500 per second'}</text>
          {queue.map((q, i) => (q.joined
            ? <rect key={i} x={sx(q.start)} y={laneY} width={sx(q.leaves) - sx(q.start) - 1.5} height="20" fill={i % 2 ? NEUTRAL : '#c6c9d4'} opacity="0.85" />
            : <g key={i} stroke={INK} strokeWidth="2">
              <line x1={sx(q.t) - 5} x2={sx(q.t) + 5} y1={laneY + 26} y2={laneY + 36} />
              <line x1={sx(q.t) - 5} x2={sx(q.t) + 5} y1={laneY + 36} y2={laneY + 26} />
            </g>))}
          <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 20, 40, 60, 80, 100].map(t => <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 6} stroke={RULE} />
            <text x={sx(t)} y={axisY + 24} textAnchor={t === 0 ? 'start' : t === 100 ? 'end' : 'middle'} fill={MUTED}>{t === 100 ? '100 s' : t}</text>
          </g>)}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* Section 7: concurrency, the number of requests in flight at once. */
export function RlqConcurrency() {
  const bars = [[1, 0, 0, 6], [2, 1, 1, 9], [3, 2, 2, 5], [4, 3, 3, 10], [5, 4, 5, 8], [6, 6, 6, 11]];
  const sx = t => 40 + t * 28, rowY = i => 28 + i * 24;
  const counts = [[0, 1], [1, 2], [2, 3], [3, 4], [8, 3], [9, 2], [10, 1], [11, 0]];
  const cy = c => 262 - c * 14;
  return <Figure id="concurrency" caption="Six requests against a limit of four in flight. Each bar runs from the start of prefill to the last output token. Request 5 arrives at 4 s, when four are already running, so it waits (dashed) until request 3 finishes at 5 s. The step line below counts requests in flight; it touches the limit and never crosses it. A request’s token count does not decide how long it holds its slot: its output length and the server’s speed do.">
    <Drawing mechanism="concurrency" label="Six requests on a timeline with a concurrency limit of four; request 5 waits one second" width={400} height={300}>
      {bars.map(([n, arrive, start, end], i) => <g key={n}>
        <text x="22" y={rowY(i) + 5} textAnchor="end" fill={INK}>{n}</text>
        {arrive < start && <line x1={sx(arrive)} x2={sx(start)} y1={rowY(i)} y2={rowY(i)} stroke={INK} strokeWidth="2" strokeDasharray="4 3" />}
        <rect x={sx(start)} y={rowY(i) - 7} width={sx(end) - sx(start)} height="14" fill={NEUTRAL} opacity="0.9" />
      </g>)}
      <line x1={sx(0)} x2={sx(12)} y1={cy(4)} y2={cy(4)} stroke={MUTED} strokeDasharray="5 5" />
      <text x={sx(12)} y={cy(4) - 8} textAnchor="end" fill={MUTED}>limit 4</text>
      <path d={counts.map(([t, c], k) => `${k ? `L${sx(t)} ${cy(counts[k - 1][1])} ` : 'M'}${sx(t)} ${cy(c)}`).join(' ')} fill="none" stroke={INK} strokeWidth="2.5" />
      <text x={sx(0)} y={cy(4) - 8} fill={MUTED}>in flight</text>
      <line x1={sx(0)} x2={sx(12)} y1="270" y2="270" stroke={RULE} />
      {[0, 2, 4, 6, 8, 10, 12].map(t => <text key={t} x={sx(t)} y="290" textAnchor="middle" fill={MUTED}>{t === 12 ? '12 s' : t}</text>)}
    </Drawing>
  </Figure>;
}

/* Section 10: two gateways racing on one shared bucket, then the atomic version. */
export function RlqRace() {
  const g1 = 70, st = 200, g2 = 330;
  const msg = (y, from, to, label, tone = INK) => <g>
    <Arrow x1={from} y1={y} x2={to + (to > from ? -2 : 2)} y2={y} tone={tone} />
    <text x={(from + to) / 2} y={y - 8} textAnchor="middle" fill={INK}>{label}</text>
  </g>;
  const box = (y, text, wide = 120) => <g>
    <rect x={st - wide / 2} y={y - 16} width={wide} height="24" rx="3" fill={PAPER} stroke={AMBER} strokeWidth="1.5" />
    <text x={st} y={y + 1} textAnchor="middle" fill={INK}>{text}</text>
  </g>;
  const lanes = (y0, y1, gaps = []) => [g1, st, g2].map(x => {
    if (x !== st || !gaps.length) return <line key={x} x1={x} x2={x} y1={y0} y2={y1} stroke={GRID} strokeWidth="2" />;
    const cuts = [y0, ...gaps.flat(), y1];
    return <g key={x}>{cuts.filter((_, i) => i % 2 === 0).map((a, i) => <line key={i} x1={x} x2={x} y1={a} y2={cuts[2 * i + 1]} stroke={GRID} strokeWidth="2" />)}</g>;
  });
  return <Figure id="race" caption="Time runs down the page. Upper panel: two gateways each read the shared level, decide at home, and write back. Both read 6,000 before either writes, both see room for a 4,000-token request, both admit it, and both write 2,000. The tenant has spent 8,000 tokens from a bucket that held 6,000, and the store still says 2,000 are left. Lower panel: each gateway sends one script that checks and charges in a single step on the store, so the second check sees the first one’s result.">
    <Drawing mechanism="race" label="Read-then-write race on a shared bucket, and the same two requests with an atomic script" width={400} height={560}>
      <text x="8" y="20" fill={INK} className="rlq-strong">Read, then write: two commands</text>
      {[['gateway 1', g1], ['store', st], ['gateway 2', g2]].map(([t, x]) => <text key={t} x={x} y="46" textAnchor="middle" fill={MUTED}>{t}</text>)}
      {lanes(56, 252)}
      {msg(80, g1, st, 'read level')}
      {msg(112, g2, st, 'read level')}
      {msg(144, st, g1, '6,000')}
      {msg(176, st, g2, '6,000')}
      {msg(208, g1, st, 'write 2,000')}
      {msg(240, g2, st, 'write 2,000')}
      {box(272, 'level 2,000', 130)}
      <text x={st} y="304" textAnchor="middle" fill={MUTED}>8,000 spent from a 6,000 bucket</text>
      <text x="8" y="350" fill={INK} className="rlq-strong">One atomic script per request</text>
      {[['gateway 1', g1], ['store', st], ['gateway 2', g2]].map(([t, x]) => <text key={t + '2'} x={x} y="376" textAnchor="middle" fill={MUTED}>{t}</text>)}
      {lanes(386, 512, [[418, 450]])}
      {msg(410, g1, st, 'take 4,000')}
      {box(436, '6,000 → 2,000', 130)}
      {msg(470, st, g1, 'admitted')}
      {msg(502, g2, st, 'take 4,000')}
      {box(528, '2,000: short', 130)}
      <text x={g2} y="552" textAnchor="middle" fill={INK}>gets 429</text>
    </Drawing>
  </Figure>;
}

/* Section 11: nested budgets, with and without a floor for the priority key. */
export function RlqFloor() {
  const sx = v => 20 + v / 100000 * 340;
  const row = (y, floor) => {
    const batch = floor ? 80000 : 95000;
    return <g>
      <rect x={sx(0)} y={y} width={sx(100000) - sx(0)} height="26" fill="#24262e" stroke={RULE} />
      <rect x={sx(0)} y={y} width={sx(batch) - sx(0)} height="26" fill={TENANT_HUE.C} opacity="0.8" />
      {floor
        ? <rect x={sx(80000)} y={y} width={sx(95000) - sx(80000)} height="26" fill={TENANT_HUE.A} opacity="0.9" />
        : <rect x={sx(95000)} y={y + 3} width={sx(110000) - sx(95000)} height="20" fill="none" stroke={TENANT_HUE.A} strokeWidth="2" strokeDasharray="5 4" />}
      {floor && <line x1={sx(80000)} x2={sx(80000)} y1={y - 8} y2={y + 34} stroke={INK} strokeWidth="2" />}
      <line x1={sx(100000)} x2={sx(100000)} y1={y - 8} y2={y + 34} stroke={INK} strokeWidth="2" />
    </g>;
  };
  return <Figure id="floor" caption="One minute in an organisation whose keys share 100,000 tokens. Rose is the batch key C, blue the interactive key A. Without a floor, C’s 95,000 tokens arrive first and A’s 15,000 (dashed) no longer fit, although A used nothing. With 20,000 tokens kept for A alone, C stops at 80,000 and A’s request fits. The floor costs C up to 20,000 tokens in every minute, even when A is idle, unless unused floor is lent back, which needs a rule of its own.">
    <Drawing mechanism="floor" label="Organisation budget of 100,000 tokens per minute without and with a 20,000-token floor for the priority key" width={400} height={226}>
      <text x="20" y="22" fill={INK}>no floor</text>
      {row(34, false)}
      <text x="20" y="86" fill={MUTED}>C gets 95,000 · A gets 0 of 15,000</text>
      <text x="20" y="132" fill={INK}>20,000 kept for A</text>
      {row(144, true)}
      <text x="20" y="196" fill={MUTED}>C gets 80,000 · A gets 15,000</text>
      <text x={sx(100000)} y="218" textAnchor="end" fill={MUTED}>100,000 / min</text>
    </Drawing>
  </Figure>;
}

/* Section 11: a monthly quota used up and reset, and three ways to place resets. */
export function RlqQuotaMonth() {
  return <Figure id="quota" caption="Upper drawing: a monthly quota of 4,000,000 tokens and a steady 200,000 tokens a day. The ledger reaches the budget at the end of day 20, and every request for the remaining 11 days of a 31-day month is refused with a quota error. On the first of the next month the ledger returns to zero. Lower drawing: the first three resets for a subscription that starts on 31 January, under three rules; calendar months make the first period one day long.">
    <Drawing mechanism="quota-month" label="Quota ledger reaching its budget on day 20 and resetting; reset dates under three rules" width={720} height={372} narrow={{ width: 360, height: 470 }}>
      {small => {
        const x0 = small ? 20 : 60, x1 = small ? 344 : 690;
        const sx = d => x0 + d / 36 * (x1 - x0);
        const yTop = 40, yBot = small ? 170 : 160, sy = v => yBot - v / 4000000 * (yBot - yTop);
        const used = d => Math.min(4000000, d * 200000);
        const pts = [];
        for (let d = 0; d <= 31; d++) pts.push([sx(d), sy(used(d))]);
        const bY = small ? 252 : 246;
        const schemes = [
          ['calendar month', [1, 29, 60]],
          ['every 30 days', [30, 60, 90]],
          ['same day each month', [28, 59, 89]],
        ];
        const tx = d => x0 + d / 92 * (x1 - x0);
        const rowH = small ? 64 : 30;
        return <g>
          <text x={x0} y="22" fill={MUTED}>{small ? 'tokens used this month' : 'tokens used this month (budget 4,000,000)'}</text>
          <line x1={x0} x2={x1} y1={sy(4000000)} y2={sy(4000000)} stroke={CYAN} strokeDasharray="6 5" />
          <rect x={sx(20)} y={yTop} width={sx(31) - sx(20)} height={yBot - yTop} fill={CYAN} opacity="0.08" />
          <path d={pts.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke={CYAN} strokeWidth="3" />
          <line x1={sx(31)} x2={sx(31)} y1={sy(4000000)} y2={yBot} stroke={CYAN} strokeWidth="3" />
          <path d={`M${sx(31)} ${yBot} L${sx(35)} ${sy(800000)}`} fill="none" stroke={CYAN} strokeWidth="3" />
          <text x={(sx(20) + sx(31)) / 2} y={yTop + 36} textAnchor="middle" fill={INK}>refused</text>
          <line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={RULE} />
          {[0, 10, 20, 31].map(d => <text key={d} x={sx(d)} y={yBot + 20} textAnchor="middle" fill={MUTED}>{d === 31 ? '31: reset' : d}</text>)}
          <text x={x0} y={bY - 12} fill={MUTED}>{small ? 'resets after a 31 January start' : 'first three resets after a 31 January start'}</text>
          {schemes.map(([name, days], r) => {
            const y = bY + 18 + r * rowH;
            return <g key={name}>
              <text x={x0} y={small ? y : y + 5} fill={INK}>{name}</text>
              {(() => {
                const ly = small ? y + 26 : y;
                const lx0 = small ? x0 : x0 + 190;
                const lx = d => lx0 + d / 92 * (x1 - lx0);
                return <g>
                  <line x1={lx0} x2={x1} y1={ly} y2={ly} stroke={RULE} />
                  {days.map(d => <rect key={d} x={lx(d) - 3} y={ly - 9} width="6" height="18" fill={CYAN} />)}
                  <line x1={lx(0)} x2={lx(0)} y1={ly - 9} y2={ly + 9} stroke={INK} strokeWidth="2" />
                </g>;
              })()}
            </g>;
          })}
          {(() => {
            const ly = small ? bY + 18 + 2 * rowH + 26 : bY + 18 + 2 * rowH;
            const lx0 = small ? x0 : x0 + 190;
            const lx = d => lx0 + d / 92 * (x1 - lx0);
            return [[0, '31 Jan'], [29, '1 Mar'], [60, '1 Apr'], [90, '1 May']].map(([d, t]) => <text key={t} x={lx(d)} y={ly + 30} textAnchor={d === 0 ? 'start' : d === 90 ? 'end' : 'middle'} fill={MUTED}>{t}</text>);
          })()}
        </g>;
      }}
    </Drawing>
  </Figure>;
}
