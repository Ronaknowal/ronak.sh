import { Arrow, Drawing, Figure, INK, INSTANCE_HUE, MUTED, RULE, prefixHue } from './RequestRoutingShared.jsx';

const Box = ({ x, y, w, h, label, sub, tone = MUTED, selected = false, dashed = false }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="4" fill={`${tone}1c`} stroke={selected ? 'white' : tone} strokeWidth={selected ? 3 : 1.5} strokeDasharray={dashed ? '6 4' : undefined} />
  <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 5)} textAnchor="middle" fill={INK}>{label}</text>
  {sub && <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fill={MUTED} className="rr-small">{sub}</text>}
</g>;

/* 1. Where routing decisions happen: one request passing four decisions. */
function PoolSquares({ x, y, title, chosen, cols = 4, size = 40, gap = 12 }) {
  return <g>
    <text x={x} y={y + 14} fill={chosen ? INK : MUTED}>{title}</text>
    {['A', 'B', 'C', 'D'].map((n, i) => {
      const sx = x + (i % cols) * (size + gap), sy = y + 24 + Math.floor(i / cols) * (size + gap);
      const pick = chosen && n === 'C';
      return <g key={n}>
        <rect x={sx} y={sy} width={size} height={size} rx="3" fill={chosen ? `${INSTANCE_HUE[n]}26` : 'transparent'} stroke={pick ? 'white' : chosen ? INSTANCE_HUE[n] : RULE} strokeWidth={pick ? 3 : 1.5} />
        <text x={sx + size / 2} y={sy + size / 2 + 5} textAnchor="middle" fill={chosen ? INK : MUTED}>{n}</text>
      </g>;
    })}
  </g>;
}

export function RrLayers() {
  return <Figure id="layers" caption="One request meets four decisions. The L4 balancer sees only the client's address and port, so it can spread connections over gateway replicas but cannot read the model or the prompt. The gateway parses HTTP and sends the request to the pool serving the requested model. Inside that pool, an instance picker chooses one server, using the prompt's prefix and each server's load. The white outlines trace this request; dashed lines are paths it did not take.">
    <Drawing mechanism="routing-layers" label="A request passes an L4 balancer, a gateway, a model pool choice and an instance choice" width={720} height={300} narrow={{ width: 360, height: 540 }}>
      {small => (small
        ? <g>
          <Box x={125} y={10} w={110} h={56} label="client" />
          <Arrow x1={180} y1={66} x2={180} y2={104} tone="white" />
          <Box x={110} y={105} w={140} h={62} label="L4 balancer" sub="reads IP, port" selected />
          <Arrow x1={150} y1={167} x2={100} y2={209} tone="white" />
          <Arrow x1={210} y1={167} x2={260} y2={209} dashed />
          <Box x={20} y={210} w={150} h={62} label="gateway 1" sub="reads HTTP" selected />
          <Box x={195} y={210} w={150} h={62} label="gateway 2" sub="reads HTTP" dashed />
          <Arrow x1={60} y1={272} x2={60} y2={330} dashed />
          <Arrow x1={140} y1={272} x2={225} y2={330} tone="white" />
          <PoolSquares x={20} y={334} title="8B pool" chosen={false} cols={2} size={46} gap={10} />
          <PoolSquares x={200} y={334} title="70B pool" chosen cols={2} size={46} gap={10} />
          <text x={200} y={482} fill={INK} className="rr-small">model: 70B</text>
          <text x={20} y={516} fill={MUTED} className="rr-small">picker reads prompt prefix and load</text>
        </g>
        : <g>
          <Box x={10} y={118} w={100} h={56} label="client" />
          <Arrow x1={110} y1={146} x2={150} y2={146} tone="white" />
          <Box x={150} y={118} w={140} h={56} label="L4 balancer" sub="reads IP and port" selected />
          <Arrow x1={290} y1={138} x2={320} y2={88} tone="white" />
          <Arrow x1={290} y1={158} x2={320} y2={204} dashed />
          <Box x={320} y={58} w={140} h={56} label="gateway 1" sub="reads HTTP fields" selected />
          <Box x={320} y={178} w={140} h={56} label="gateway 2" sub="reads HTTP fields" dashed />
          <Arrow x1={460} y1={76} x2={514} y2={60} dashed />
          <Arrow x1={460} y1={98} x2={514} y2={218} tone="white" />
          <text x={474} y={152} textAnchor="end" fill={INK} className="rr-small">model: 70B</text>
          <PoolSquares x={520} y={20} title="8B model pool" chosen={false} />
          <PoolSquares x={520} y={178} title="70B pool: pick one" chosen />
          <text x={520} y={270} fill={MUTED} className="rr-small">reads prompt prefix and load</text>
        </g>)}
    </Drawing>
  </Figure>;
}

/* 2. The pool as the router sees it: queues of work and resident system prompts. */
export const POOL_EXAMPLE = [
  { name: 'A', queue: [2.2], cache: [0, 2, 3] },
  { name: 'B', queue: [0.7, 0.7, 0.7], cache: [0, 4, 5] },
  { name: 'C', queue: [2.2, 2.2], cache: [1, 2, 6] },
  { name: 'D', queue: [0.7, 0.7], cache: [1, 4, 7] },
];
export const NEW_PREFIX = 1;
export const finishOn = inst => inst.queue.reduce((a, b) => a + b, 0) + (inst.cache.includes(NEW_PREFIX) ? 0.7 : 2.2);

export function RrPool() {
  const picks = { 'round robin': 'B', 'fewest requests': 'A', 'prefix hash owner': 'C', 'least finish time': 'D' };
  return <Figure id="pool" caption="Each row is one instance: first its queue, one bar per request, bar length in seconds of work; then, beside or below the queue, the three system prompts whose key/value state it holds. Here hue marks the system prompt; the arriving request carries prompt P1 (blue). Where P1 is resident (C and D), the request's service is 0.7 s instead of 2.2 s. The amber number is the finish time if the request joins that queue: backlog plus its own service there. The white label names the policy that picks that instance; the four policies pick four different instances.">
    <Drawing mechanism="pool-anatomy" label="Four instances with request queues and cached system prompts, and where four policies send a new request" width={720} height={330} narrow={{ width: 360, height: 560 }}>
      {small => {
        const scale = small ? 40 : 46, rowH = small ? 128 : 66, top = small ? 70 : 76;
        const qx = small ? 40 : 60, cx = small ? 40 : 360;
        return <g>
          <rect x={10} y={10} width={130} height={40} rx="4" fill={`${prefixHue(NEW_PREFIX)}30`} stroke={prefixHue(NEW_PREFIX)} strokeWidth="2" />
          <text x={75} y={35} textAnchor="middle" fill={INK}>new: prompt P1</text>
          <text x={152} y={35} fill={MUTED} className="rr-small">{small ? 'hit 0.7 s, miss 2.2 s' : 'service 0.7 s if P1 is resident, 2.2 s if not'}</text>
          {!small && <>
            <text x={qx} y={top - 8} fill={MUTED} className="rr-small">queued work (s)</text>
            <text x={cx} y={top - 8} fill={MUTED} className="rr-small">resident prompts</text>
          </>}
          {POOL_EXAMPLE.map((inst, r) => {
            const y = top + r * rowH;
            let x = qx;
            const finish = finishOn(inst);
            const who = Object.entries(picks).filter(([, n]) => n === inst.name).map(([k]) => k)[0];
            const cy = small ? y + 44 : y;
            return <g key={inst.name}>
              <text x={small ? 12 : 22} y={y + 20} fill={INK} className="rr-strong">{inst.name}</text>
              {inst.queue.map((w, k) => {
                const bar = <g key={k}><rect x={x} y={y + 4} width={w * scale - 3} height={24} rx="2" fill="#3a3d48" stroke={MUTED} strokeWidth="1" />
                  <text x={x + (w * scale - 3) / 2} y={y + 21} textAnchor="middle" fill={INK} className="rr-small">{w}</text></g>;
                x += w * scale;
                return bar;
              })}
              <text x={x + 8} y={y + 21} fill={MUTED} className="rr-small">{`${inst.queue.length} req`}</text>
              {inst.cache.map((pr, k) => <g key={pr}>
                <rect x={cx + k * 50} y={cy + 4} width={44} height={24} rx="2" fill={`${prefixHue(pr)}3a`} stroke={prefixHue(pr)} strokeWidth={pr === NEW_PREFIX ? 2.5 : 1.2} />
                <text x={cx + k * 50 + 22} y={cy + 21} textAnchor="middle" fill={INK} className="rr-small">{`P${pr}`}</text>
              </g>)}
              <text x={cx + 160} y={cy + 21} fill="#f3d48f" className="rr-small">{`finish ${finish.toFixed(1)} s`}</text>
              {who && <text x={cx + 160} y={cy + 44} fill={INK} className="rr-small">{`← ${who}`}</text>}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Count versus work on a shared time axis. */
export function RrCountWork() {
  const queues = [{ name: 'A', work: [6.0, 5.0] }, { name: 'B', work: [0.5, 0.8, 0.6, 0.7] }];
  const add = 1.2;
  return <Figure id="count-work" caption="Time runs left to right, in seconds. A holds two long requests (6.0 s and 5.0 s of work); B holds four short ones (0.5, 0.8, 0.6 and 0.7 s). A router that counts requests sees 2 against 4 and sends the new 1.2 s request (dashed) to A, where it finishes at 12.2 s. A router that adds up queued work sees 11.0 s against 2.6 s and sends it to B, where it finishes at 3.8 s.">
    <Drawing mechanism="count-versus-work" label="Two instances: two long requests versus four short ones, and where a new request finishes" width={720} height={260} narrow={{ width: 360, height: 310 }}>
      {small => {
        const left = small ? 34 : 50, right = small ? 345 : 700, span = 13;
        const sx = t => left + (t / span) * (right - left);
        const rowY = small ? [56, 166] : [50, 140];
        const axisY = rowY[1] + 72;
        return <g>
          <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 2, 4, 6, 8, 10, 12].map(t => <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 6} stroke={MUTED} />
            <text x={sx(t)} y={axisY + 22} textAnchor="middle" fill={MUTED} className="rr-small">{t}</text>
          </g>)}
          <text x={right} y={axisY + 42} textAnchor="end" fill={MUTED} className="rr-small">seconds from now</text>
          {queues.map((q, r) => {
            let t = 0;
            const y = rowY[r];
            const end = q.work.reduce((a, b) => a + b, 0);
            const fits = sx(end + add) + 150 < right;
            return <g key={q.name}>
              <text x={6} y={y + 20} fill={INK} className="rr-strong">{q.name}</text>
              {q.work.map((w, k) => {
                const g = <g key={k}><rect x={sx(t) + 1} y={y} width={sx(t + w) - sx(t) - 2} height={28} rx="2" fill={`${INSTANCE_HUE[q.name]}33`} stroke={INSTANCE_HUE[q.name]} />
                  {(sx(t + w) - sx(t)) > 30 && <text x={(sx(t) + sx(t + w)) / 2} y={y + 19} textAnchor="middle" fill={INK} className="rr-small">{w}</text>}</g>;
                t += w;
                return g;
              })}
              <rect x={sx(end) + 1} y={y} width={sx(end + add) - sx(end) - 2} height={28} rx="2" fill="transparent" stroke="white" strokeDasharray="5 4" strokeWidth="2" />
              <text x={fits ? sx(end + add) + 8 : sx(end + add)} y={fits ? y + 19 : y - 10} textAnchor={fits ? 'start' : 'end'} fill="#f3d48f" className="rr-small">{`new finishes at ${(end + add).toFixed(1)}`}</text>
              <text x={left} y={y + 48} fill={MUTED} className="rr-small">{`${q.work.length} requests, ${end.toFixed(1)} s of work`}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. Two random choices: sample two, join the shorter. */
export function RrTwoChoices() {
  const queues = [3, 1, 4, 2, 0, 5, 2, 3, 1, 2];
  const sampled = [2, 6];
  const chosen = 6;
  return <Figure id="two-choices" caption="Ten servers; each small square is a job waiting or in service. The router draws two servers at random (white outlines, here servers 2 and 6), compares only their queues (4 against 2) and sends the job to the shorter one. It never looks at the other eight, so it can miss server 4, which is idle. The next lab measures how much that costs.">
    <Drawing mechanism="two-choices" label="Ten queues; two sampled, the shorter chosen" width={720} height={230} narrow={{ width: 360, height: 360 }}>
      {small => {
        const cols = small ? 5 : 10, cw = small ? 68 : 68, size = small ? 14 : 16, base = small ? 120 : 160;
        return <g>
          {queues.map((q, k) => {
            const col = k % cols, row = Math.floor(k / cols);
            const x = 14 + col * cw, y = base + row * (small ? 170 : 0);
            const lit = sampled.includes(k);
            return <g key={k}>
              {Array.from({ length: q }, (_, j) => <rect key={j} x={x + 12} y={y - (j + 1) * (size + 3)} width={size * 2} height={size} rx="2" fill="#3a3d48" stroke={MUTED} />)}
              <rect x={x + 4} y={y + 4} width={48} height={26} rx="3" fill={lit ? '#ffffff18' : 'transparent'} stroke={lit ? 'white' : RULE} strokeWidth={lit ? 2.5 : 1.2} />
              <text x={x + 28} y={y + 22} textAnchor="middle" fill={lit ? INK : MUTED}>{k}</text>
              {k === chosen && <text x={x + 28} y={y + 52} textAnchor="middle" fill="#f3d48f" className="rr-small">joins</text>}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. Bounded loads: walk past a full instance. */
export function RrBoundedWalk() {
  const loads = { A: 5, B: 3, C: 4, D: 3 };
  const angle = { A: -45, B: 30, C: 140, D: 230 };
  const cap = 5;
  return <Figure id="bounded-walk" caption="Four instances on the ring, one point each for clarity. They hold 15 requests in total; with the new one that makes 16, so the mean is 4 and the bound c = 1.25 allows ⌈1.25 × 4⌉ = 5 per instance. The bar beside each instance shows its load against that limit. The new request's prompt hashes to a point before A on the ring, so A is its usual owner (solid white walk). A already holds 5, so the walk continues clockwise (dashed) to B, which holds 3, and the request goes there. When A drains, the same prompt goes to A again.">
    <Drawing mechanism="bounded-walk" label="A consistent-hash ring with load bars; a request skips the full instance A and goes to B" width={380} height={380}>
      {() => {
        const cx = 190, cy = 196, r = 104;
        const rad = deg => deg * Math.PI / 180;
        const at = (deg, rr = r) => [cx + rr * Math.cos(rad(deg)), cy + rr * Math.sin(rad(deg))];
        const keyDeg = -100;
        const [kx, ky] = at(keyDeg);
        const arc = (from, to, rr) => {
          const [x1, y1] = at(from, rr), [x2, y2] = at(to, rr);
          return `M${x1} ${y1} A${rr} ${rr} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
        };
        return <g>
          {[[-45, 30], [30, 140], [140, 230], [230, 315]].map(([a0, a1]) => <path key={a0} d={arc(a0 + 9, a1 - 9, r)} fill="none" stroke={RULE} strokeWidth="2" />)}
          <path d={arc(keyDeg + 4, angle.A - 9, r - 24)} fill="none" stroke="white" strokeWidth="2" />
          <path d={arc(angle.A + 9, angle.B - 9, r - 24)} fill="none" stroke="white" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx={kx} cy={ky} r="7" fill={prefixHue(1)} stroke="white" strokeWidth="2" />
          <text x={kx + 12} y={ky - 14} fill={INK}>new request</text>
          {Object.entries(angle).map(([n, deg]) => {
            const [x, y] = at(deg);
            const [ox, oy] = at(deg, r + 34);
            const right = Math.cos(rad(deg)) >= 0;
            const bx = right ? ox : ox - 64;
            const full = loads[n] >= cap;
            return <g key={n}>
              <circle cx={x} cy={y} r="15" fill={`${INSTANCE_HUE[n]}55`} stroke={n === 'B' ? 'white' : INSTANCE_HUE[n]} strokeWidth={n === 'B' ? 3 : 2} />
              <text x={x} y={y + 5} textAnchor="middle" fill={INK} className="rr-strong">{n}</text>
              <rect x={bx} y={oy - 10} width={64} height={12} fill="#2a2c34" stroke={RULE} />
              <rect x={bx} y={oy - 10} width={64 * loads[n] / cap} height={12} fill={INSTANCE_HUE[n]} opacity="0.8" />
              <text x={bx} y={oy + 20} fill={full ? '#ff9fbd' : MUTED}>{`${loads[n]} of ${cap}${full ? ', full' : ''}`}</text>
            </g>;
          })}
          <text x={cx} y={cy + 5} textAnchor="middle" fill={MUTED}>clockwise →</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. Health checks and draining on a time line. */
export function RrDrainTimeline() {
  const probes = Array.from({ length: 21 }, (_, k) => k * 2);
  return <Figure id="drain" caption="One instance, B, is taken out for a deployment at 9 s (white ticks). Its readiness endpoint starts failing at once. The balancer probes every 2 s and marks B down only after three failures in a row, at 14 s; from 9 s to 14 s it still sends new requests to B (the shaded stale window), and B must reject them so they can be retried elsewhere. Requests already running on B keep streaming until the last finishes at 31 s. The process is stopped at 39 s, when a 30 s grace period that began at 9 s ends.">
    <Drawing mechanism="drain-timeline" label="Timeline of probes, stale window, draining and termination for one instance" width={720} height={280} narrow={{ width: 360, height: 380 }}>
      {small => {
        const left = small ? 16 : 160, right = small ? 345 : 700, span = 40;
        const sx = t => left + (t / span) * (right - left);
        const lanes = small ? { probe: 70, router: 160, work: 250 } : { probe: 50, router: 120, work: 190 };
        const label = (text, y) => (small
          ? <text x={left} y={y - 28} fill={MUTED} className="rr-small">{text}</text>
          : <text x={8} y={y + 5} fill={MUTED} className="rr-small">{text}</text>);
        const tick = y => <line x1={sx(9)} x2={sx(9)} y1={y - 16} y2={y + 16} stroke="white" strokeWidth="2" />;
        return <g>
          <rect x={sx(9)} y={lanes.probe - 18} width={sx(14) - sx(9)} height={lanes.router - lanes.probe + 34} fill="#ff7fa822" />
          {label('health probes', lanes.probe)}
          {probes.map(t => (t >= 10
            ? <path key={t} d={`M${sx(t) - 5} ${lanes.probe - 5} L${sx(t) + 5} ${lanes.probe + 5} M${sx(t) - 5} ${lanes.probe + 5} L${sx(t) + 5} ${lanes.probe - 5}`} stroke="#ff7fa8" strokeWidth="2" />
            : <circle key={t} cx={sx(t)} cy={lanes.probe} r="4.5" fill={INSTANCE_HUE.B} />))}
          {label('balancer sends to B', lanes.router)}
          <line x1={sx(0)} x2={sx(14)} y1={lanes.router} y2={lanes.router} stroke={INSTANCE_HUE.B} strokeWidth="6" />
          <line x1={sx(14)} x2={sx(40)} y1={lanes.router} y2={lanes.router} stroke={RULE} strokeWidth="2" strokeDasharray="5 5" />
          <text x={sx(14) + 8} y={lanes.router + 26} fill={INK} className="rr-small">marked down at 14</text>
          {label('work running on B', lanes.work)}
          <line x1={sx(0)} x2={sx(31)} y1={lanes.work} y2={lanes.work} stroke={INSTANCE_HUE.B} strokeWidth="6" opacity="0.65" />
          <text x={sx(31)} y={lanes.work + 26} textAnchor="end" fill={INK} className="rr-small">last stream ends</text>
          <line x1={sx(39)} x2={sx(39)} y1={lanes.work - 16} y2={lanes.work + 16} stroke="#ff7fa8" strokeWidth="2" />
          <text x={sx(39)} y={lanes.work - 24} textAnchor="end" fill="#ff9fbd" className="rr-small">stopped</text>
          {tick(lanes.probe)}{tick(lanes.router)}{tick(lanes.work)}
          {[0, 10, 20, 30, 40].map(t => <text key={t} x={sx(t)} y={lanes.work + 58} textAnchor={t === 40 ? 'end' : t === 0 ? 'start' : 'middle'} fill={MUTED} className="rr-small">{t}</text>)}
          <text x={right} y={lanes.work + 80} textAnchor="end" fill={MUTED} className="rr-small">seconds</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}
