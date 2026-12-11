import { AMBER, Arrow, Drawing, Figure, GRID, INK, MUTED, NEUTRAL, REGION_HUE, RULE, fmt } from './MultiRegionShared.jsx';
import { FLOOR_PAIRS, fibreFloorMs, measuredRtt } from '../../data/multi-region-models.js';

const EU_LINE = AMBER;

function RegionBox({ name, x, y, w, h, state }) {
  const hue = REGION_HUE[name];
  const rows = ['gateway', 'GPU workers', 'KV caches'];
  const rowH = (h - 34) / 3;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill="none" stroke={hue} strokeWidth="2.2" />
    <text x={x + 10} y={y + 20} fill={hue} className="mrg-strong">{name}</text>
    {rows.map((r, i) => <g key={r}>
      <rect x={x + 8} y={y + 28 + i * rowH} width={w - 16} height={rowH - 5} rx="3" fill={hue} fillOpacity={state === 'trace' && i === 0 ? 0.32 : 0.14} stroke="none" />
      <text x={x + 14} y={y + 28 + i * rowH + rowH / 2 + 2} fill={INK}>{r}</text>
    </g>)}
  </g>;
}

function Step({ x, y, n }) {
  return <g>
    <circle cx={x} cy={y} r="11" fill="#121318" stroke={INK} strokeWidth="1.8" />
    <text x={x} y={y + 5} textAnchor="middle" fill={INK} className="mrg-strong">{n}</text>
  </g>;
}

/* Figure 1: users, edges, regions, the EU boundary and the control plane; one traced request. */
export function MrgGlobalMap() {
  return <Figure id="global-map">
    <Drawing mechanism="global-map" label="A global inference service: users near Frankfurt, Virginia, Tokyo and Sydney reach nearby edge locations; four regions (Frankfurt and Amsterdam inside an EU residency boundary, Virginia, Tokyo) each hold a gateway, GPU workers and KV caches; a separate control plane sends configuration to every region. A request from Sydney is traced through five numbered steps to Tokyo." width={720} height={470} narrow={{ width: 360, height: 700 }}>
      {small => {
        if (!small) {
          const users = [['Frankfurt', 120], ['Virginia', 400], ['Tokyo', 528], ['Sydney', 680]];
          const regions = [['Frankfurt', 30], ['Amsterdam', 172], ['Virginia', 345], ['Tokyo', 515]];
          const rY = 190, rW = 130, rH = 128;
          return <g>
            {users.map(([n, x]) => <g key={n}>
              <text x={n === 'Sydney' ? 718 : x} y="18" textAnchor={n === 'Sydney' ? 'end' : 'middle'} fill={MUTED}>{`users near ${n}`}</text>
              <circle cx={x} cy="44" r="12" fill={NEUTRAL} />
              <line x1={x} y1="56" x2={x} y2="104" stroke={RULE} strokeWidth="1.5" />
              <rect x={x - 9} y="104" width="18" height="18" fill="none" stroke={INK} strokeWidth="1.6" />
            </g>)}
            <text x="140" y="118" fill={MUTED}>edge locations: TLS ends here</text>
            <rect x="18" y={rY - 12} width="310" height={rH + 24} rx="8" fill="none" stroke={EU_LINE} strokeWidth="1.8" strokeDasharray="7 5" />
            <text x="190" y={rY - 18} fill={EU_LINE}>EU residency boundary</text>
            {regions.map(([n, x]) => <RegionBox key={n} name={n} x={x} y={rY} w={rW} h={rH} state={n === 'Tokyo' ? 'trace' : undefined} />)}
            <line x1="120" y1="122" x2="95" y2={rY} stroke={RULE} strokeDasharray="3 4" />
            <line x1="400" y1="122" x2="410" y2={rY} stroke={RULE} strokeDasharray="3 4" />
            <rect x="18" y="400" width="627" height="54" rx="6" fill="none" stroke={MUTED} strokeWidth="1.6" />
            <text x="30" y="422" fill={INK} className="mrg-strong">control plane</text>
            <text x="30" y="443" fill={MUTED}>routing policy, health, quotas, model versions</text>
            {regions.map(([n, x]) => <line key={n} x1={x + rW / 2} y1={rY + rH} x2={x + rW / 2} y2="400" stroke={MUTED} strokeDasharray="2 4" />)}
            <text x="380" y="422" fill={MUTED}>configuration only, no requests</text>
            <polyline points={`680,56 680,104`} fill="none" stroke={INK} strokeWidth="2.6" />
            <Arrow x1={680} y1={122} x2={647} y2={rY + 36} tone={INK} width={2.6} head={10} />
            <Step x={702} y={80} n="1" />
            <Step x={706} y={130} n="2" />
            <Step x={694} y={160} n="3" />
            <Step x={684} y={196} n="4" />
            <Step x={626} y={rY + 41} n="5" />
          </g>;
        }
        const users = [['Frankfurt', 48], ['Virginia', 136], ['Tokyo', 224], ['Sydney', 306]];
        const boxes = [['Frankfurt', 14, 172], ['Amsterdam', 186, 172], ['Virginia', 14, 372], ['Tokyo', 186, 372]];
        const bW = 156, bH = 124;
        return <g>
          <text x="8" y="16" fill={MUTED}>users near</text>
          {users.map(([n, x]) => <g key={n}>
            <circle cx={x} cy="40" r="11" fill={NEUTRAL} />
            <text x={x} y="72" textAnchor="middle" fill={MUTED}>{n}</text>
            <line x1={x} y1="78" x2={x} y2="100" stroke={RULE} strokeWidth="1.5" />
            <rect x={x - 8} y="100" width="16" height="16" fill="none" stroke={INK} strokeWidth="1.6" />
          </g>)}
          <text x="8" y="140" fill={MUTED}>edge locations: TLS ends here</text>
          <rect x="6" y="160" width="344" height="148" rx="8" fill="none" stroke={EU_LINE} strokeWidth="1.8" strokeDasharray="7 5" />
          <text x="10" y="328" fill={EU_LINE}>EU residency boundary</text>
          {boxes.map(([n, x, y]) => <RegionBox key={n} name={n} x={x} y={y} w={bW} h={bH} state={n === 'Tokyo' ? 'trace' : undefined} />)}
          <rect x="14" y="540" width="328" height="70" rx="6" fill="none" stroke={MUTED} strokeWidth="1.6" />
          <text x="24" y="563" fill={INK} className="mrg-strong">control plane</text>
          <text x="24" y="584" fill={MUTED}>routing policy, health, quotas,</text>
          <text x="24" y="602" fill={MUTED}>model versions</text>
          {[92, 264].map(x => <line key={x} x1={x} y1="496" x2={x} y2="540" stroke={MUTED} strokeDasharray="2 4" />)}
          <text x="14" y="640" fill={MUTED}>configuration flows down from the</text>
          <text x="14" y="660" fill={MUTED}>control plane; requests never do</text>
          <polyline points="306,116 352,140 352,420" fill="none" stroke={INK} strokeWidth="2.6" />
          <Arrow x1={352} y1={420} x2={344} y2={420} tone={INK} width={2.6} head={8} />
          <Step x={330} y={96} n="1" />
          <Step x={336} y={150} n="2" />
          <Step x={334} y={322} n="3" />
          <Step x={334} y={356} n="4" />
          <Step x={312} y={412} n="5" />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* Figure 2: the fibre floor against measured median round trips. */
export function MrgFloorBars() {
  const rows = FLOOR_PAIRS.map(([a, b]) => ({ name: `${a}–${b}`, floor: fibreFloorMs(a, b), measured: measuredRtt(a, b) }));
  return <Figure id="floor-bars">
    <Drawing mechanism="floor-bars" label="For seven pairs of cities, the shortest possible round trip in glass against the measured median round trip between cloud regions. Measured times are 1.3 to 3 times the floor." width={720} height={350} narrow={{ width: 360, height: 470 }}>
      {small => {
        const x0 = small ? 12 : 190, x1 = small ? 340 : 690, max = 335;
        const sx = v => x0 + v / max * (x1 - x0);
        const rowH = small ? 58 : 40, top = small ? 30 : 34;
        return <g>
          {[0, 100, 200, 300].map(v => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={top + rows.length * rowH} y2={top + rows.length * rowH + 6} stroke={RULE} />
            <text x={sx(v)} y={top + rows.length * rowH + 20} textAnchor={v === 0 ? 'start' : 'middle'} fill={MUTED}>{v === 300 ? '300 ms' : v}</text>
          </g>)}
          {rows.map((r, i) => {
            const y = top + i * rowH + (small ? 22 : 6);
            return <g key={r.name}>
              <text x={small ? x0 : x0 - 12} y={small ? y - 6 : y + 15} textAnchor={small ? 'start' : 'end'} fill={INK}>{r.name}</text>
              <rect x={x0} y={y} width={sx(r.measured) - x0} height="20" fill={NEUTRAL} fillOpacity="0.55" />
              <rect x={x0} y={y + 6} width={sx(r.floor) - x0} height="8" fill={AMBER} />
              <text x={sx(r.measured) + 6} y={y + 15} fill={MUTED}>{`${r.measured}`}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <p className="mrg-key">
      <span><i style={{ background: AMBER }} />floor: great-circle distance there and back at 200,000 km/s</span>
      <span><i style={{ background: NEUTRAL, opacity: 0.55 }} />measured median round trip, ms</span>
    </p>
  </Figure>;
}

/* Figure 3: GeoDNS and anycast, the two ways a client finds a region. */
export function MrgSteering() {
  return <Figure id="steering">
    <Drawing mechanism="steering" label="Upper panel, GeoDNS: the client asks its resolver, which returns a cached answer or asks the authoritative DNS service; the answer is one region's own address, and the client connects straight to Frankfurt. Lower panel, anycast: every edge announces the same address; routing delivers the client to the nearest edge, which forwards the request to a healthy region, with Amsterdam as its fallback." width={680} height={450} narrow={{ width: 360, height: 610 }}>
      {small => {
        const W = small ? 360 : 680;
        const bw = small ? 100 : 150;
        const col = small ? [14, 130, 246] : [20, 220, 440];
        const top2 = small ? 312 : 246;
        const box = (x, y, w, label, sub, tone = INK) => <g>
          <rect x={x} y={y} width={w} height="46" rx="5" fill="none" stroke={tone} strokeWidth="1.8" />
          <text x={x + 8} y={y + 19} fill={tone}>{label}</text>
          {sub && <text x={x + 8} y={y + 38} fill={MUTED}>{sub}</text>}
        </g>;
        const regionY1 = small ? 200 : 160, regionY2 = small ? top2 + 176 : top2 + 120;
        return <g>
          <text x="0" y="16" fill={INK} className="mrg-strong">GeoDNS</text>
          {box(col[0], 30, bw, 'client', small ? 'keeps answer' : 'keeps the answer')}
          {box(col[1], 30, bw, 'resolver', small ? 'TTL cache' : 'TTL-bound cache')}
          {box(col[2], 30, small ? 100 : 200, 'DNS service', small ? 'checks' : 'health checks')}
          <Arrow x1={col[0] + bw} y1={46} x2={col[1]} y2={46} tone={MUTED} />
          <Arrow x1={col[1] + bw} y1={46} x2={col[2]} y2={46} tone={MUTED} />
          <Arrow x1={col[2]} y1={66} x2={col[1] + bw} y2={66} tone={MUTED} dashed />
          <Arrow x1={col[1]} y1={66} x2={col[0] + bw} y2={66} tone={MUTED} dashed />
          <text x={col[1] + 4} y="100" fill={MUTED}>{small ? 'answer:' : 'answer: Frankfurt’s address'}</text>
          {small && <text x={col[1] + 4} y="118" fill={MUTED}>Frankfurt</text>}
          {box(small ? 14 : 420, regionY1, small ? 150 : 120, 'Frankfurt', 'region', REGION_HUE.Frankfurt)}
          {box(small ? 190 : 560, regionY1, small ? 150 : 110, 'Amsterdam', 'region', REGION_HUE.Amsterdam)}
          <Arrow x1={col[0] + 30} y1={76} x2={small ? 50 : 420} y2={small ? regionY1 : regionY1 + 20} tone={REGION_HUE.Frankfurt} width={2.4} />
          {small
            ? <text x={52} y={150} fill={REGION_HUE.Frankfurt}>connects</text>
            : <text x={150} y={168} fill={REGION_HUE.Frankfurt}>connects straight to it</text>}
          <line x1="0" x2={W} y1={top2 - 26} y2={top2 - 26} stroke={GRID} />
          <text x="0" y={top2} fill={INK} className="mrg-strong">anycast</text>
          {box(col[0], top2 + 16, bw, 'client', small ? 'one address' : 'one fixed address')}
          {[0, 1, 2].map(i => {
            const x = small ? 150 + i * 68 : 250 + i * 80;
            return <g key={i}>
              <rect x={x} y={top2 + 20} width={small ? 56 : 64} height="38" rx="4" fill="none" stroke={INK} strokeWidth={i === 0 ? 2.4 : 1.4} />
              <text x={x + 8} y={top2 + 44} fill={i === 0 ? INK : MUTED}>edge</text>
            </g>;
          })}
          <Arrow x1={col[0] + bw} y1={top2 + 39} x2={small ? 150 : 250} y2={top2 + 39} tone={MUTED} />
          {small
            ? <g><text x={14} y={top2 + 88} fill={MUTED}>all three</text><text x={14} y={top2 + 106} fill={MUTED}>announce the</text><text x={14} y={top2 + 124} fill={MUTED}>same address</text></g>
            : <g><text x={500} y={top2 + 34} fill={MUTED}>all three announce</text><text x={500} y={top2 + 52} fill={MUTED}>the same address</text></g>}
          {box(small ? 14 : 420, regionY2, small ? 150 : 120, 'Frankfurt', 'region', REGION_HUE.Frankfurt)}
          {box(small ? 190 : 560, regionY2, small ? 150 : 110, 'Amsterdam', 'region', REGION_HUE.Amsterdam)}
          <Arrow x1={small ? 170 : 282} y1={top2 + 58} x2={small ? 130 : 470} y2={regionY2} tone={REGION_HUE.Frankfurt} width={2.4} />
          <Arrow x1={small ? 196 : 304} y1={top2 + 58} x2={small ? 250 : 600} y2={regionY2} tone={REGION_HUE.Amsterdam} width={1.6} dashed />
          {small
            ? <g><text x={14} y={regionY2 + 70} fill={MUTED}>the edge forwards to a healthy</text><text x={14} y={regionY2 + 88} fill={MUTED}>region; dashed: its fallback</text></g>
            : <g><text x={20} y={top2 + 110} fill={MUTED}>the edge forwards to a healthy</text><text x={20} y={top2 + 128} fill={MUTED}>region; dashed: its fallback</text></g>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* Figure 4: the residency routing table drawn as a matrix. */
export const RESIDENCY_ROWS = [
  { policy: 'EU only', site: 'Frankfurt', eligible: ['Frankfurt', 'Amsterdam'], normal: 'Frankfurt', failed: 'Amsterdam' },
  { policy: 'EU only', site: 'Sydney', eligible: ['Frankfurt', 'Amsterdam'], normal: 'Amsterdam', failed: 'Amsterdam' },
  { policy: 'US only', site: 'Frankfurt', eligible: ['Virginia'], normal: 'Virginia', failed: 'Virginia' },
  { policy: 'any', site: 'Sydney', eligible: ['Frankfurt', 'Amsterdam', 'Virginia', 'Tokyo'], normal: 'Tokyo', failed: 'Tokyo' },
  { policy: 'Canada only', site: 'Virginia', eligible: [], normal: null, failed: null },
];
const COLS = ['Frankfurt', 'Amsterdam', 'Virginia', 'Tokyo'];

export function MrgResidencyMatrix() {
  return <Figure id="residency-matrix">
    <Drawing mechanism="residency-matrix" label="Rows are requests (a contract's allowed jurisdiction and where the user is); columns are the four regions. Allowed cells are outlined in the region's colour; a filled dot marks the region chosen when all regions are healthy and a ring marks the choice while Frankfurt is down. The Canada-only row has no allowed region and is refused with 503." width={680} height={330} narrow={{ width: 360, height: 520 }}>
      {small => {
        const labelW = small ? 0 : 250, cellW = small ? 86 : 100, x0 = small ? 8 : labelW;
        const headY = 24, rowH = small ? 88 : 52, top = small ? 44 : 40;
        return <g>
          {COLS.map((c, j) => <text key={c} x={x0 + j * cellW + cellW / 2} y={headY} textAnchor="middle" fill={REGION_HUE[c]} className="mrg-strong">{c}</text>)}
          {RESIDENCY_ROWS.map((r, i) => {
            const y = top + i * rowH + (small ? 30 : 0);
            const label = `${r.policy}, user near ${r.site}`;
            return <g key={label}>
              <text x={small ? 8 : labelW - 14} y={small ? y - 10 : y + 27} textAnchor={small ? 'start' : 'end'} fill={INK}>{label}</text>
              {COLS.map((c, j) => {
                const x = x0 + j * cellW, ok = r.eligible.includes(c);
                return <g key={c}>
                  {r.eligible.length > 0 && <rect x={x + 4} y={y + 4} width={cellW - 8} height="38" rx="4" fill={ok ? REGION_HUE[c] : 'none'} fillOpacity={ok ? 0.12 : 0} stroke={ok ? REGION_HUE[c] : GRID} strokeWidth={ok ? 2 : 1} strokeDasharray={ok ? undefined : '3 3'} />}
                  {r.normal === c && <circle cx={x + cellW / 2 - 12} cy={y + 23} r="7" fill={INK} />}
                  {r.failed === c && <circle cx={x + cellW / 2 + 12} cy={y + 23} r="7" fill="none" stroke={INK} strokeWidth="2.2" />}
                </g>;
              })}
              {r.eligible.length === 0 && <text x={x0 + 2 * cellW} y={y + 28} textAnchor="middle" fill={AMBER} className="mrg-strong">{'refused: 503, no allowed region'}</text>}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <p className="mrg-key">
      <span><i style={{ background: 'transparent', border: `2px solid ${MUTED}` }} />allowed by the contract</span>
      <span><i style={{ background: INK, borderRadius: '50%' }} />chosen, all regions healthy</span>
      <span><i style={{ background: 'transparent', border: `2px solid ${INK}`, borderRadius: '50%' }} />chosen while Frankfurt is down</span>
    </p>
  </Figure>;
}

/* Figure 5: a model version rolled out region by region, and a session that crosses over. */
const STAGES = ['Tokyo 5%', 'Tokyo all', 'Virginia', 'Amsterdam', 'Frankfurt'];
const UPGRADED_AT = { Tokyo: 0, Virginia: 2, Amsterdam: 3, Frankfurt: 4 };
const ROLL_ROWS = ['Tokyo', 'Virginia', 'Amsterdam', 'Frankfurt'];

export function MrgRollout() {
  return <Figure id="rollout">
    <Drawing mechanism="rollout" label="Rows are regions, columns are five rollout stages separated by gates. Grey cells run version 1, hatched cells version 2; Tokyo runs a 5% canary at stage 1. A conversation starts in Frankfurt at stage 3 on version 1 and fails over to Amsterdam at stage 4, where it continues on version 2." width={680} height={300} narrow={{ width: 360, height: 330 }}>
      {small => {
        const x0 = small ? 92 : 130, cw = small ? 52 : 104, rh = small ? 50 : 46, top = small ? 46 : 40;
        const cellX = k => x0 + k * cw;
        return <g>
          <defs>
            <pattern id="mrg-v2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="#2a2c33" />
              <line x1="0" y1="0" x2="0" y2="7" stroke={AMBER} strokeWidth="2.4" />
            </pattern>
          </defs>
          {STAGES.map((s, k) => <text key={s} x={cellX(k) + cw / 2} y={top - 12} textAnchor="middle" fill={MUTED}>{small ? String(k + 1) : `${k + 1}. ${s}`}</text>)}
          {ROLL_ROWS.map((r, i) => <g key={r}>
            <text x={x0 - 10} y={top + i * rh + rh / 2 + 5} textAnchor="end" fill={REGION_HUE[r]} className="mrg-strong">{r}</text>
            {STAGES.map((s, k) => {
              const v2 = k >= UPGRADED_AT[r];
              const canary = r === 'Tokyo' && k === 0;
              return <g key={s}>
                <rect x={cellX(k) + 3} y={top + i * rh + 4} width={cw - 6} height={rh - 8} rx="3" fill={v2 && !canary ? 'url(#mrg-v2)' : '#4a4d58'} stroke={RULE} />
                {canary && <rect x={cellX(k) + 3} y={top + i * rh + 4} width={Math.max(6, (cw - 6) * 0.05)} height={rh - 8} fill="url(#mrg-v2)" />}
              </g>;
            })}
          </g>)}
          {[1, 2, 3, 4].map(k => <g key={k}>
            <path d={`M${cellX(k)} ${top + 4 * rh + 6} l7 9 l-7 9 l-7 -9 z`} fill={AMBER} />
          </g>)}
          <text x={x0 - 10} y={top + 4 * rh + 21} textAnchor="end" fill={AMBER}>gates</text>
          {/* the conversation: Frankfurt row from stage 3, then Amsterdam from stage 4 */}
          {(() => {
            const yF = top + 3 * rh + rh / 2, yA = top + 2 * rh + rh / 2;
            const xs = cellX(2) + cw * 0.3, xm = cellX(3) + cw * 0.15, xe = cellX(4) + cw * 0.7;
            return <g>
              <polyline points={`${xs},${yF} ${xm},${yF} ${xm},${yA} ${xe},${yA}`} fill="none" stroke={INK} strokeWidth="3" />
              <circle cx={xs} cy={yF} r="5" fill={INK} />
              <path d={`M${xe} ${yA - 6} l9 6 l-9 6 z`} fill={INK} />
              <g stroke={INK} strokeWidth="2.4"><line x1={xm + 10} y1={yF - 8} x2={xm + 26} y2={yF + 8} /><line x1={xm + 10} y1={yF + 8} x2={xm + 26} y2={yF - 8} /></g>
            </g>;
          })()}
          <text x={small ? 8 : x0} y={top + 4 * rh + 48} fill={INK}>{small ? 'white line: one conversation; × Frankfurt' : 'white line: one conversation. Frankfurt fails (×) at stage 4; the conversation'}</text>
          <text x={small ? 8 : x0} y={top + 4 * rh + 68} fill={INK}>{small ? 'fails, the rest runs on version 2' : 'continues in Amsterdam, which already runs version 2'}</text>
        </g>;
      }}
    </Drawing>
    <p className="mrg-key">
      <span><i style={{ background: '#4a4d58' }} />version 1</span>
      <span><i style={{ background: `repeating-linear-gradient(45deg, ${AMBER} 0 2px, #2a2c33 2px 6px)` }} />version 2</span>
      <span><i style={{ background: AMBER, transform: 'rotate(45deg) scale(0.75)' }} />gate: error rate, latency and quality checks before the next stage</span>
    </p>
    <ol className="mrg-stage-list">
      {STAGES.map((s, k) => <li key={s}>{['Tokyo sends 5% of its traffic to version 2 (canary)', 'all of Tokyo on version 2', 'Virginia upgraded', 'Amsterdam upgraded', 'Frankfurt upgraded'][k]}</li>)}
    </ol>
  </Figure>;
}

export { fmt };
