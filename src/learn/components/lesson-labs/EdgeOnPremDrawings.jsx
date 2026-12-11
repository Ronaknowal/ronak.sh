import { Arrow, BAD, Box, Cross, Drawing, Figure, GRID, INK, MUTED, PAGE, RULE, TIER_HUE, niceStep } from './EdgeOnPremShared.jsx';
import { EDGE_DATA } from '../../data/edge-on-premise-data.js';

const DEV = TIER_HUE.device, SITE = TIER_HUE.site, CLOUD = TIER_HUE.cloud;

/* 1. The tiers, the links between them and the site boundary. */
export function EpTiers() {
  return <Figure id="tiers" caption="A technician's tablet (cyan), the server on the vessel or in the building (amber) and a cloud provider (violet). The dashed line is the organisation's own network: the tablet and the site server are inside it, the cloud is reached over the wide-area network (WAN). The solid amber path is a request with protected data, answered without leaving the site. The dashed violet path is a hard request with no protected data, which the router may send to a larger model in the cloud.">
    <Drawing mechanism="tier-map" label="Device, site server and cloud, with link latencies, the site boundary and two request paths" width={720} height={300} narrow={{ width: 360, height: 470 }}>
      {small => (small
        ? <g>
          <rect x={8} y={30} width={344} height={300} rx="6" fill="none" stroke={MUTED} strokeWidth="1.5" strokeDasharray="7 5" />
          <text x={18} y={52} fill={MUTED}>site network:</text>
          <text x={18} y={70} fill={MUTED}>protected data stays inside</text>
          <Box x={30} y={84} w={160} h={84} label="device" sub="phone, tablet" sub2="3B, 4-bit" tone={DEV} />
          <line x1={110} y1={168} x2={110} y2={226} stroke={MUTED} strokeWidth="2" />
          <text x={120} y={202} fill={INK}>LAN ~2 ms</text>
          <Box x={30} y={226} w={160} h={84} label="site server" sub="edge box, rack" sub2="8B–70B" tone={SITE} />
          <line x1={110} y1={310} x2={110} y2={370} stroke={MUTED} strokeWidth="2" />
          <text x={120} y={352} fill={INK}>WAN 20–150 ms</text>
          <Box x={30} y={370} w={160} h={84} label="cloud" sub="provider GPUs" sub2="largest models" tone={CLOUD} />
          <polyline points="190,140 230,140 230,268 202,268" fill="none" stroke={SITE} strokeWidth="2.5" />
          <Arrow x1={210} y1={268} x2={192} y2={268} tone={SITE} width={2.5} />
          <text x={238} y={190} fill={INK}>sensitive:</text>
          <text x={238} y={208} fill={INK}>on site</text>
          <polyline points="190,110 330,110 330,412 202,412" fill="none" stroke={CLOUD} strokeWidth="2.5" strokeDasharray="7 5" />
          <Arrow x1={210} y1={412} x2={192} y2={412} tone={CLOUD} width={2.5} />
          <text x={200} y={396} fill={INK}>not sensitive</text>
        </g>
        : <g>
          <rect x={12} y={40} width={433} height={250} rx="6" fill="none" stroke={MUTED} strokeWidth="1.5" strokeDasharray="7 5" />
          <text x={24} y={64} fill={MUTED}>site network: protected data stays inside</text>
          <Box x={30} y={90} w={160} h={84} label="device" sub="phone, tablet" sub2="3B, 4-bit" tone={DEV} />
          <Box x={265} y={90} w={160} h={84} label="site server" sub="edge box, rack" sub2="8B–70B" tone={SITE} />
          <Box x={560} y={90} w={150} h={84} label="cloud" sub="provider GPUs" sub2="largest models" tone={CLOUD} />
          <line x1={190} y1={132} x2={265} y2={132} stroke={MUTED} strokeWidth="2" />
          <text x={227} y={120} textAnchor="middle" fill={INK}>LAN ~2 ms</text>
          <line x1={425} y1={132} x2={560} y2={132} stroke={MUTED} strokeWidth="2" />
          <text x={505} y={120} textAnchor="middle" fill={INK}>WAN 20–150 ms</text>
          <polyline points="90,174 90,205 345,205 345,186" fill="none" stroke={SITE} strokeWidth="2.5" />
          <Arrow x1={345} y1={192} x2={345} y2={176} tone={SITE} width={2.5} />
          <text x={104} y={228} fill={INK}>sensitive request: answered on site</text>
          <polyline points="60,174 60,252 635,252 635,186" fill="none" stroke={CLOUD} strokeWidth="2.5" strokeDasharray="7 5" />
          <Arrow x1={635} y1={192} x2={635} y2={176} tone={CLOUD} width={2.5} />
          <text x={74} y={274} fill={INK}>hard request, not sensitive: may use the cloud</text>
        </g>)}
    </Drawing>
  </Figure>;
}

/* 4. Two real blocks of GPT-2 weights on the Q4_0 grid. */
function BlockRow({ block, y, sx, title, tone }) {
  const d = block.scale;
  const levels = Array.from({ length: 16 }, (_, q) => (q - 8) * d);
  const used = new Set(block.codes);
  const top = y + 30, axis = y + 70, bottom = y + 104;
  return <g>
    <text x={sx.left} y={y + 6} fill={INK}>{title}</text>
    <line x1={sx.left} x2={sx.right} y1={axis} y2={axis} stroke={RULE} />
    {levels.map((v, q) => <line key={q} x1={sx(v)} x2={sx(v)} y1={axis - 7} y2={axis + 7} stroke={used.has(q) ? tone : RULE} strokeWidth={used.has(q) ? 2.5 : 1.5} />)}
    {block.weights.map((w, i) => {
      const back = (block.codes[i] - 8) * d;
      const yy = top + (i % 2) * 8;
      return <g key={i}>
        <line x1={sx(w)} y1={yy + 4} x2={sx(back)} y2={bottom - 4} stroke={`${INK}55`} strokeWidth="1" />
        <circle cx={sx(w)} cy={yy} r="3.6" fill={INK} />
        <circle cx={sx(back)} cy={bottom} r="3.6" fill={tone} />
      </g>;
    })}
  </g>;
}

export function EpQuantBlocks() {
  const { typical, outlier } = EDGE_DATA.blocks;
  return <Figure id="quant-blocks" caption={`Two blocks of 32 weights from GPT-2's first attention layer. White dots: the weights as trained. Ticks: the 16 values a Q4_0 code can stand for, spaced d apart; coloured ticks are the ones in use. Coloured dots: where each weight lands after rounding, joined to it by a thin line. In the typical block the largest weight is ${typical.max_over_median} times the median magnitude and the grid fits the weights. In the outlier block one weight, ${outlier.weights.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0).toFixed(3)}, is ${outlier.max_over_median} times the median, so the spacing grows to ${Math.abs(outlier.scale).toFixed(3)} and the other 31 weights collapse onto the four codes nearest zero.`}>
    <Drawing mechanism="quant-blocks" label="Weights of a typical and an outlier block against the 16 levels of a 4-bit code" width={720} height={318} narrow={{ width: 360, height: 344 }}>
      {small => {
        const left = small ? 14 : 30, right = small ? 346 : 700;
        const lo = -1.3, hi = 1.45;
        const sx = v => left + (v - lo) / (hi - lo) * (right - left);
        sx.left = left; sx.right = right;
        const used = b => new Set(b.codes).size;
        const gap = small ? 130 : 120;
        return <g>
          <BlockRow block={typical} y={18} sx={sx} tone={DEV} title={small ? `typical: ${used(typical)} codes used` : `typical block: ${used(typical)} of 16 codes used, d = ${typical.scale.toFixed(3)}`} />
          <BlockRow block={outlier} y={18 + gap} sx={sx} tone={SITE} title={small ? `outlier: ${used(outlier)} codes used` : `outlier block: ${used(outlier)} of 16 codes used, d = ${Math.abs(outlier.scale).toFixed(3)}`} />
          {[-1, -0.5, 0, 0.5, 1].map(v => <text key={v} x={sx(v)} y={18 + 2 * gap + (small ? 18 : 22)} textAnchor="middle" fill={MUTED}>{v === 0 ? '0' : String(v).replace('-', '−')}</text>)}
          <text x={right} y={18 + 2 * gap + (small ? 40 : 44)} textAnchor="end" fill={MUTED}>weight value</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. The router's decisions over time, from router.py. */
export function EpRouterTrace() {
  const { requests, outages } = EDGE_DATA.router;
  const lanes = ['device', 'site', 'cloud', 'queued'];
  const tone = { device: DEV, site: SITE, cloud: CLOUD, queued: MUTED };
  const opens = tier => {
    const spans = [];
    let start = null;
    requests.forEach(r => {
      if (r[tier] === 'open' && start === null) start = r.t;
      if (r[tier] !== 'open' && start !== null) { spans.push([start, r.t]); start = null; }
    });
    if (start !== null) spans.push([start, 80]);
    return spans;
  };
  return <Figure id="router-trace" caption="Each mark is one request of router.py, placed at its arrival time in the lane of the tier that answered it. Filled circle: answered by a tier with the skill it needed. Ring: answered by the best permitted tier that was up, marked degraded. Square in the bottom lane: queued, because no permitted tier could hold its prompt. A cross is a call that failed. Hatched spans: the link was down. A thick rose bar under a lane: that tier's circuit breaker was open, so the router skipped it without waiting for a timeout.">
    <Drawing mechanism="router-trace" label="Router decisions over 80 seconds with link outages and circuit breaker states" width={720} height={300} narrow={{ width: 360, height: 340 }}>
      {small => {
        const left = small ? 12 : 96, right = small ? 348 : 704;
        const sx = t => left + t / 80 * (right - left);
        const laneY = i => (small ? 62 + i * 66 : 46 + i * 56);
        const axisY = laneY(3) + (small ? 34 : 34);
        return <g>
          <defs>
            <pattern id="ep-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke={BAD} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>
          {lanes.map((lane, i) => <g key={lane}>
            <line x1={left} x2={right} y1={laneY(i)} y2={laneY(i)} stroke={GRID} strokeWidth="1.5" />
            <text x={small ? left : left - 12} y={small ? laneY(i) - 22 : laneY(i) + 5} textAnchor={small ? 'start' : 'end'} fill={tone[lane]}>{lane === 'site' ? 'site' : lane}</text>
          </g>)}
          {Object.entries(outages).map(([tier, [a, b]]) => {
            const i = lanes.indexOf(tier);
            return <g key={tier}>
              <rect x={sx(a)} y={laneY(i) - 15} width={sx(b) - sx(a)} height={30} fill="url(#ep-hatch)" stroke={BAD} strokeOpacity="0.5" />
            </g>;
          })}
          {['site', 'cloud'].map(tier => opens(tier).map(([a, b]) => {
            const i = lanes.indexOf(tier);
            return <rect key={`${tier}${a}`} x={sx(a)} y={laneY(i) + 18} width={sx(b) - sx(a)} height={6} fill={BAD} />;
          }))}
          {requests.map(r => {
            const fails = r.tried.filter(x => x.endsWith(':failed')).map(x => x.split(':')[0]);
            const x = sx(r.t);
            return <g key={r.t}>
              {fails.map(f => <Cross key={f} x={x} y={laneY(lanes.indexOf(f))} r={5} />)}
              {r.outcome === 'queued'
                ? <rect x={x - 6} y={laneY(3) - 6} width={12} height={12} fill={PAGE} stroke={INK} strokeWidth="2" />
                : r.outcome === 'degraded'
                  ? <circle cx={x} cy={laneY(lanes.indexOf(r.tier))} r={6} fill={PAGE} stroke={tone[r.tier]} strokeWidth="2.5" />
                  : <circle cx={x} cy={laneY(lanes.indexOf(r.tier))} r={6.5} fill={tone[r.tier]} />}
            </g>;
          })}
          <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 20, 40, 60, 80].map(t => <text key={t} x={sx(t)} y={axisY + 20} textAnchor={t === 0 ? 'start' : t === 80 ? 'end' : 'middle'} fill={MUTED}>{t}</text>)}
          <text x={right} y={axisY + 42} textAnchor="end" fill={MUTED}>seconds</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 7. Moving a model across an air gap. */
export function EpAirGap() {
  const build = [['build and test', 'pinned runtime'], ['manifest', 'SHA-256 per file'], ['sign manifest', 'private key']];
  const site = [['verify signature', 'public key'], ['check hashes,', 'version, runtime'], ['switch current', 'keep previous']];
  return <Figure id="air-gap" caption="The build side runs where the model is built; the site side runs on the isolated site. Only the bundle crosses, on removable media or a one-way link. The site trusts a bundle because its manifest carries a valid signature from a key it already holds, and every file matches the manifest's hash; it then installs by switching one pointer, so a failed check or a bad model never leaves the site half updated.">
    <Drawing mechanism="air-gap" label="Signed model bundle carried across an air gap and verified before installation" width={720} height={290} narrow={{ width: 360, height: 610 }}>
      {small => (small
        ? <g>
          <text x={20} y={18} fill={MUTED}>build side</text>
          {build.map(([a, b], i) => <g key={a}>
            <Box x={60} y={28 + i * 86} w={240} h={56} label={a} sub={b} tone={CLOUD} />
            {i < 2 && <Arrow x1={180} y1={84 + i * 86} x2={180} y2={112 + i * 86} />}
          </g>)}
          <rect x={8} y={276} width={344} height={44} fill={`${BAD}14`} stroke={BAD} strokeDasharray="6 4" />
          <text x={18} y={296} fill={INK}>air gap:</text>
          <text x={18} y={314} fill={INK}>removable media</text>
          <Arrow x1={180} y1={256} x2={180} y2={340} tone={INK} />
          <text x={20} y={360} fill={MUTED}>site side</text>
          {site.map(([a, b], i) => <g key={a}>
            <Box x={60} y={370 + i * 82} w={240} h={56} label={a} sub={b} tone={SITE} />
            {i < 2 && <Arrow x1={180} y1={426 + i * 82} x2={180} y2={450 + i * 82} />}
          </g>)}
        </g>
        : <g>
          <text x={30} y={20} fill={MUTED}>build side</text>
          <text x={450} y={20} fill={MUTED}>site side</text>
          {build.map(([a, b], i) => <g key={a}>
            <Box x={30} y={34 + i * 88} w={230} h={58} label={a} sub={b} tone={CLOUD} />
            {i < 2 && <Arrow x1={145} y1={92 + i * 88} x2={145} y2={120 + i * 88} />}
          </g>)}
          <rect x={300} y={30} width={110} height={250} fill={`${BAD}14`} stroke={BAD} strokeDasharray="6 4" />
          <text x={355} y={128} textAnchor="middle" fill={INK}>air gap</text>
          <text x={355} y={148} textAnchor="middle" fill={MUTED}>removable</text>
          <text x={355} y={166} textAnchor="middle" fill={MUTED}>media</text>
          <polyline points="260,239 290,239 290,200 420,200 420,63 432,63" fill="none" stroke={INK} strokeWidth="2" />
          <Arrow x1={424} y1={63} x2={448} y2={63} tone={INK} />
          {site.map(([a, b], i) => <g key={a}>
            <Box x={450} y={34 + i * 88} w={240} h={58} label={a} sub={b} tone={SITE} />
            {i < 2 && <Arrow x1={570} y1={92 + i * 88} x2={570} y2={120 + i * 88} />}
          </g>)}
        </g>)}
    </Drawing>
  </Figure>;
}

/* 8. Telemetry buffered offline and synced when the link returns, from offline_buffer.py. */
export function EpOfflineTimeline() {
  const { series, online, capacity } = EDGE_DATA.offline;
  const last = series[series.length - 1];
  return <Figure id="offline-timeline" caption={`96 hours of an edge box that is online only in the shaded windows. Blue: raw records waiting in the local buffer; they pile up through each offline stretch and drain at up to ${EDGE_DATA.offline.uplink_per_hour.toLocaleString('en-US')} an hour when the link returns. When the buffer reaches its limit of ${capacity.toLocaleString('en-US')} records the oldest are dropped; the rose line counts them (${last.dropped} by the end). The hourly counters are sent first in every online window, so totals stay exact even for hours whose raw records were dropped.`}>
    <Drawing mechanism="offline-timeline" label="Buffered telemetry records, buffer limit and dropped records over 96 hours with online windows" width={720} height={270} narrow={{ width: 360, height: 300 }}>
      {small => {
        const left = small ? 44 : 64, right = small ? 346 : 700, top = 30, bottom = small ? 220 : 196;
        const sx = h => left + h / 96 * (right - left);
        const sy = v => bottom - v / 2200 * (bottom - top);
        const path = key => `M${sx(0)} ${sy(0)} ` + series.map(r => `L${sx(r.hour + 1)} ${sy(r[key])}`).join(' ');
        return <g>
          {online.map(([a, b]) => <rect key={a} x={sx(a)} y={top} width={sx(b) - sx(a)} height={bottom - top} fill={`${DEV}22`} />)}
          <text x={sx(online[1][0]) + 4} y={top - 8} fill={DEV}>online</text>
          {[0, 1000, 2000].map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v.toLocaleString('en-US')}</text>
          </g>)}
          <line x1={left} x2={right} y1={sy(capacity)} y2={sy(capacity)} stroke={INK} strokeDasharray="6 4" />
          <text x={sx(67)} y={sy(capacity) - 8} textAnchor="middle" fill={INK}>buffer limit</text>
          <path d={path('buffered')} fill="none" stroke="#6daeff" strokeWidth="2.5" />
          <path d={path('dropped')} fill="none" stroke={BAD} strokeWidth="2.5" strokeDasharray="2 3" />
          <text x={sx(small ? 20 : 12)} y={sy(0) - 10} fill={BAD}>{small ? 'dropped' : 'dropped (total)'}</text>
          <text x={sx(47)} y={sy(1500)} fill="#6daeff">buffered</text>
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={RULE} />
          {[0, 24, 48, 72, 96].map(h => <text key={h} x={sx(h)} y={bottom + 20} textAnchor={h === 0 ? 'start' : h === 96 ? 'end' : 'middle'} fill={MUTED}>{h}</text>)}
          <text x={right} y={bottom + 42} textAnchor="end" fill={MUTED}>hours</text>
          <text x={left - 8} y={top - 8} textAnchor="start" fill={MUTED}>{small ? '' : 'records'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 9. A staged rollout with gates, from fleet_rollout.py. */
export function EpRollout() {
  const runs = EDGE_DATA.rollout;
  const [goodName, badName] = Object.keys(runs);
  const good = runs[goodName], bad = runs[badName];
  const BLUE = '#6daeff';
  return <Figure id="rollout" caption="Two rollouts of 8,000 servers, each a separate run of fleet_rollout.py. Upper panel: share of servers on the new model (solid) against the stage target (dashed). Lower panel: the whole fleet's error rate per day, with the old model's 0.50% as the reference line. Gates on days 3, 5 and 7 compare servers on the new model with those still on the old one. The better model (blue) advances through every gate, its share lagging each target because a server updates only on a day it checks in. The worse model (rose) is stopped at the first gate while only 1% of the fleet runs it, and the fleet's error rate barely moves.">
    <Drawing mechanism="rollout" label="Share of the fleet on the new model and fleet error rate by day, for a better and a worse model" width={720} height={380} narrow={{ width: 360, height: 420 }}>
      {small => {
        const left = small ? 48 : 64, right = small ? 346 : 700;
        const sx = d => left + d / 11 * (right - left);
        const t1 = 30, b1 = small ? 180 : 170, t2 = small ? 236 : 224, b2 = small ? 360 : 330;
        const sy1 = v => b1 - v * (b1 - t1);
        const sy2 = v => b2 - (v - 0.0042) / (0.0055 - 0.0042) * (b2 - t2);
        const line = (rows, key, sy, tone, dash) => <path d={rows.map((r, i) => `${i ? 'L' : 'M'}${sx(r.day)} ${sy(r[key])}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dash} />;
        const stair = (rows, tone) => <path d={rows.map((r, i) => `${i ? `L${sx(r.day)} ${sy1(rows[i - 1].target)} ` : 'M'}${sx(r.day)} ${sy1(r.target)}`).join(' ') + ` L${sx(11)} ${sy1(rows[rows.length - 1].target)}`} fill="none" stroke={tone} strokeWidth="1.5" strokeDasharray="6 4" />;
        return <g>
          <text x={left} y={t1 - 12} fill={MUTED}>share on the new model</text>
          {[0, 0.5, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy1(v)} y2={sy1(v)} stroke={GRID} />
            <text x={left - 8} y={sy1(v) + 5} textAnchor="end" fill={MUTED}>{`${v * 100}%`}</text>
          </g>)}
          {[3, 5, 7].map(d => <g key={d}>
            <line x1={sx(d)} x2={sx(d)} y1={t1} y2={b1} stroke={RULE} strokeDasharray="2 4" />
            <line x1={sx(d)} x2={sx(d)} y1={t2} y2={b2} stroke={RULE} strokeDasharray="2 4" />
          </g>)}
          <text x={sx(3) + 4} y={t1 + 14} fill={MUTED}>gates</text>
          {stair(good, BLUE)}
          {line(good, 'share_new', sy1, BLUE)}
          {stair(bad, BAD)}
          {line(bad, 'share_new', sy1, BAD)}
          <text x={sx(7.6)} y={sy1(0.9) + 32} fill={BLUE}>{small ? 'better' : 'better model'}</text>
          <text x={sx(7.6)} y={sy1(0) - 10} fill={BAD}>{small ? 'worse, halted' : 'worse model, halted'}</text>
          <text x={left} y={t2 - 12} fill={MUTED}>fleet error rate</text>
          {[0.0045, 0.005, 0.0055].map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy2(v)} y2={sy2(v)} stroke={GRID} />
            <text x={left - 8} y={sy2(v) + 5} textAnchor="end" fill={MUTED}>{`${(v * 100).toFixed(2)}%`}</text>
          </g>)}
          <line x1={left} x2={right} y1={sy2(0.005)} y2={sy2(0.005)} stroke={INK} strokeDasharray="6 4" />
          {line(good, 'fleet_error', sy2, BLUE)}
          {line(bad, 'fleet_error', sy2, BAD)}
          <line x1={left} x2={right} y1={b2} y2={b2} stroke={RULE} />
          {[0, 2, 4, 6, 8, 10].map(d => <text key={d} x={sx(d)} y={b2 + 20} textAnchor={d === 0 ? 'start' : 'middle'} fill={MUTED}>{d}</text>)}
          <text x={right} y={b2 + 42} textAnchor="end" fill={MUTED}>day</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

export { niceStep };
