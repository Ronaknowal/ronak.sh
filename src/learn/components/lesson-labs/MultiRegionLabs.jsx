import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { AMBER, Drawing, GRID, INK, Key, MUTED, NEUTRAL, REGION_HUE, RULE, fmt } from './MultiRegionShared.jsx';
import {
  ACCESS_RTT_MS, HOLD, REGIONS, SERVER_MS, USER_SITES, downtime, failover, fibreFloorMs,
  rttMs, safeUtilisation, survivorLoad, total, ttftParts,
} from '../../data/multi-region-models.js';

const HANDSHAKE = '#5b5f6c';
const SEGMENT_FILL = { 'TCP handshake': HANDSHAKE, 'TLS handshake': '#7a7f8e', 'queue and prefill': AMBER };

/* Lab 1: time to first token for one user site and one serving region, three kinds of connection. */
export function MrgTtftLab() {
  const [site, setSite] = useState('Sydney');
  const [region, setRegion] = useState('Virginia');
  const rows = useMemo(() => [
    ['new connection, straight to the region', ttftParts(site, region, 'direct')],
    ['new connection, through a nearby edge', ttftParts(site, region, 'edge')],
    ['connection already open', ttftParts(site, region, 'reused')],
  ], [site, region]);
  const backbone = rttMs(site, region);
  const floor = site === region ? 0 : fibreFloorMs(site, region);
  return <FlowLab id="ttft-lab" label="Time to first token for a user site and a serving region">
    <Drawing mechanism="ttft-budget" label={`Time to first token for users near ${site} served from ${region}: ${rows.map(([n, p]) => `${n} ${total(p)} ms`).join('; ')}`} width={720} height={250} narrow={{ width: 360, height: 300 }}>
      {small => {
        const x0 = small ? 10 : 20, x1 = small ? 344 : 700, max = 1200;
        const sx = v => x0 + v / max * (x1 - x0);
        const rowH = small ? 78 : 66;
        return <g>
          <line x1={x0} x2={x1} y1={rows.length * rowH + 6} y2={rows.length * rowH + 6} stroke={RULE} />
          {[0, 400, 800, 1200].map(v => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={rows.length * rowH + 6} y2={rows.length * rowH + 14} stroke={RULE} />
            <text x={sx(v)} y={rows.length * rowH + 32} textAnchor={v === 0 ? 'start' : v === max ? 'end' : 'middle'} fill={MUTED}>{v === max ? '1,200 ms' : fmt(v)}</text>
          </g>)}
          {rows.map(([name, parts], i) => {
            const y = 12 + i * rowH;
            let acc = 0;
            return <g key={name}>
              <text x={x0} y={y + 16} fill={INK}>{small ? `${name.split(',')[0]}${name.includes('edge') ? ', via edge' : name.includes('straight') ? ', direct' : ''}: ${fmt(total(parts))} ms` : `${name}: ${fmt(total(parts))} ms`}</text>
              {parts.map(([seg, v]) => {
                const xa = sx(acc); acc += v;
                const fill = SEGMENT_FILL[seg] || REGION_HUE[region];
                return <rect key={seg} x={xa} y={y + 26} width={Math.max(0, sx(acc) - xa - 1.5)} height="22" fill={fill} fillOpacity={seg === 'queue and prefill' ? 0.85 : 1} />;
              })}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <Key items={[[HANDSHAKE, 'TCP handshake'], ['#7a7f8e', 'TLS handshake'], [REGION_HUE[region], 'request out, first token back'], [AMBER, `queue and prefill (${SERVER_MS} ms)`]]} />
    <FlowControls>
      <FlowChoice label="users near" options={USER_SITES.map(s => [s, s])} value={site} onChange={setSite} />
      <FlowChoice label="served from" options={REGIONS.map(r => [r, r])} value={region} onChange={setRegion} />
    </FlowControls>
    <FlowReadout>
      {site === region
        ? <>{'The region is next to its users: each round trip is the '}<strong>{ACCESS_RTT_MS}</strong>{' ms access hop, and a new connection costs '}<strong>{fmt(2 * ACCESS_RTT_MS)}</strong>{' ms of handshakes.'}</>
        : <>{'One round trip is '}<strong>{ACCESS_RTT_MS}</strong>{' ms of access plus '}<strong>{backbone}</strong>{' ms measured between the two regions; the floor in glass for that distance is '}<strong>{fmt(floor)}</strong>{' ms. Ending the handshakes at a nearby edge saves '}<strong>{fmt(total(rows[0][1]) - total(rows[1][1]))}</strong>{' ms; the request itself still makes the whole trip.'}</>}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: clients failing after Frankfurt goes down, behind GeoDNS and behind anycast. */
export function MrgFailoverLab() {
  const [ttl, setTtl] = useState(60);
  const [interval, setCheckInterval] = useState(10);
  const [share, setShare] = useState(0.1);
  const r = useMemo(() => failover(ttl, interval, share), [ttl, interval, share]);
  const horizon = Math.max(60, Math.ceil((r.worst * 1.08) / 60) * 60);
  return <FlowLab id="failover-lab" label="Clients failing after a region goes down, GeoDNS against anycast">
    <Drawing mechanism="failover-timeline" label={`Thirty clients after Frankfurt fails. Detection at ${r.detect} s. GeoDNS clients switch to Amsterdam between ${fmt(Math.min(...r.geo.map(c => c.at)))} and ${fmt(r.worst)} s; anycast clients all switch at ${r.detect} s.`} width={720} height={500} narrow={{ width: 360, height: 540 }}>
      {small => {
        const x0 = small ? 10 : 20, x1 = small ? 344 : 700, sx = t => x0 + Math.min(t, horizon) / horizon * (x1 - x0);
        const rowH = 5, laneTop = small ? [46, 284] : [44, 262];
        const sorted = [...r.geo].sort((p, q) => p.at - q.at);
        const lanes = [
          ['GeoDNS', sorted.map(c => c.at)],
          ['anycast front door', r.geo.map(() => r.anycast)],
        ];
        const ticks = [0, horizon / 4, horizon / 2, (3 * horizon) / 4, horizon];
        return <g>
          {lanes.map(([name, at], li) => {
            const top = laneTop[li];
            return <g key={name}>
              <text x={x0} y={top - 14} fill={INK} className="mrg-strong">{name}</text>
              {at.map((s, i) => {
                const y = top + i * rowH + 2;
                const ignores = li === 0 && sorted[i].ignores;
                return <g key={i}>
                  <line x1={sx(0)} x2={sx(s)} y1={y} y2={y} stroke={REGION_HUE.Frankfurt} strokeWidth="2.6" strokeDasharray="3 3" />
                  <line x1={sx(s)} x2={sx(horizon)} y1={y} y2={y} stroke={REGION_HUE.Amsterdam} strokeWidth="2.6" />
                  {ignores && <rect x={x0 - 8} y={y - 2} width="5" height="4" fill={AMBER} />}
                </g>;
              })}
              <line x1={sx(r.detect)} x2={sx(r.detect)} y1={top - 6} y2={top + 30 * rowH + 8} stroke={AMBER} strokeWidth="2" strokeDasharray="6 4" />
            </g>;
          })}
          <text x={sx(r.detect) + 6} y={laneTop[0] + 30 * rowH + 26} fill={AMBER} textAnchor={sx(r.detect) > x1 - 150 ? 'end' : 'start'} dx={sx(r.detect) > x1 - 150 ? -12 : 0}>{`marked down at ${r.detect} s`}</text>
          {ticks.map(t => <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={laneTop[1] + 30 * rowH + 8} y2={laneTop[1] + 30 * rowH + 14} stroke={RULE} />
            <text x={sx(t)} y={laneTop[1] + 30 * rowH + 32} textAnchor={t === 0 ? 'start' : t === horizon ? 'end' : 'middle'} fill={MUTED}>{t === horizon ? `${fmt(t)} s` : fmt(t)}</text>
          </g>)}
          <text x={x0} y={laneTop[1] + 30 * rowH + 56} fill={MUTED}>{small ? 'seconds after Frankfurt fails' : 'seconds after Frankfurt fails; one row per client'}</text>
        </g>;
      }}
    </Drawing>
    <Key items={[[REGION_HUE.Frankfurt, 'requests fail: address still points at Frankfurt', 'dashed'], [REGION_HUE.Amsterdam, 'served by Amsterdam', 'line'], [AMBER, `client whose resolver keeps answers ${HOLD} s`]]} />
    <FlowControls>
      <FlowSlider name="DNS TTL (s)" value={ttl} min={0} max={300} step={10} onChange={setTtl} format={v => String(v)} />
      <FlowSlider name="health-check interval (s)" value={interval} min={5} max={60} step={5} onChange={setCheckInterval} format={v => String(v)} />
      <FlowSlider name="resolvers ignoring the TTL" value={share} min={0} max={0.5} step={0.05} onChange={setShare} format={v => `${Math.round(v * 100)}%`} />
    </FlowControls>
    <FlowReadout>
      {'Behind GeoDNS a client fails for '}<strong>{fmt(r.mean, 1)}</strong>{' s on average and up to '}<strong>{fmt(r.worst)}</strong>{' s; behind anycast every client fails for '}<strong>{r.detect}</strong>{' s. At 3,000 requests per second that is about '}
      <strong>{fmt(Math.ceil(3000 * r.mean))}</strong>{' failed requests against '}<strong>{fmt(3000 * r.detect)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: downtime per year against region count, with and without correlated failures. */
const A_OPTIONS = [[0.99, '99%'], [0.995, '99.5%'], [0.999, '99.9%'], [0.9999, '99.99%']];
export function MrgAvailabilityLab() {
  const [a, setA] = useState(0.999);
  const [rate, setRate] = useState(1);
  const [n, setN] = useState(3);
  const points = useMemo(() => [1, 2, 3, 4, 5].map(k => ({ k, ...downtime(a, k, rate) })), [a, rate]);
  const cur = points[n - 1];
  return <FlowLab id="availability-lab" label="Downtime per year against the number of regions">
    <Drawing mechanism="availability-plot" label={`Downtime per year on a logarithmic axis for one to five regions at ${a * 100}% each, with ${rate} correlated one-hour events a year`} width={640} height={340} narrow={{ width: 360, height: 340 }}>
      {small => {
        const x0 = small ? 74 : 110, x1 = small ? 340 : 600, yTop = 20, yBot = 280;
        const lo = -3, hi = 6;
        const sx = k => x0 + (k - 1) / 4 * (x1 - x0);
        const sy = s => yBot - (Math.log10(Math.max(s, 10 ** lo)) - lo) / (hi - lo) * (yBot - yTop);
        const decades = small ? [-3, 0, 3, 6] : [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
        const name = e => ({ '-3': '1 ms', '-2': '10 ms', '-1': '0.1 s', 0: '1 s', 1: '10 s', 2: '100 s', 3: '1,000 s', 4: '10⁴ s', 5: '10⁵ s', 6: '10⁶ s' }[e]);
        const totalS = p => p.independent + p.correlated;
        const above = f => points.filter(p => f(p) >= 10 ** lo);
        const path = f => above(f).map((p, i) => `${i ? 'L' : 'M'}${sx(p.k)} ${sy(f(p))}`).join(' ');
        const firstBelow = points.find(p => p.independent < 10 ** lo);
        return <g>
          {decades.map(e => <g key={e}>
            <line x1={x0} x2={x1} y1={sy(10 ** e)} y2={sy(10 ** e)} stroke={GRID} />
            <text x={x0 - 8} y={sy(10 ** e) + 5} textAnchor="end" fill={MUTED}>{name(e)}</text>
          </g>)}
          {rate > 0 && <line x1={x0} x2={x1} y1={sy(points[0].correlated)} y2={sy(points[0].correlated)} stroke={AMBER} strokeWidth="2" strokeDasharray="7 5" />}
          <path d={path(p => p.independent)} fill="none" stroke={NEUTRAL} strokeWidth="2" strokeDasharray="3 4" />
          <path d={path(totalS)} fill="none" stroke={INK} strokeWidth="2.8" />
          {points.map(p => <g key={p.k}>
            {totalS(p) >= 10 ** lo && <circle cx={sx(p.k)} cy={sy(totalS(p))} r={p.k === n ? 7 : 4.5} fill={p.k === n ? INK : '#121318'} stroke={INK} strokeWidth="2" />}
            {(totalS(p) < 10 ** lo || p === firstBelow) && <path d={`M${sx(p.k) - 6} ${yBot + 2} l6 8 l6 -8 z`} fill={totalS(p) < 10 ** lo && p.k === n ? INK : NEUTRAL} />}
            <text x={sx(p.k)} y={yBot + 30} textAnchor="middle" fill={p.k === n ? INK : MUTED}>{p.k}</text>
          </g>)}
          <text x={x1} y={yBot + 52} textAnchor="end" fill={MUTED}>regions N</text>
        </g>;
      }}
    </Drawing>
    <Key items={[[INK, 'total', 'line'], [NEUTRAL, 'chance alone', 'dashed'], [AMBER, 'correlated, 1 h each', 'dashed'], [NEUTRAL, 'below 1 ms', 'triangle']]} />
    <FlowControls>
      <FlowSlider name="regions N" value={n} min={1} max={5} step={1} onChange={setN} format={v => String(v)} />
      <FlowSlider name="correlated events per year" value={rate} min={0} max={4} step={0.5} onChange={setRate} format={v => fmt(v, 1)} />
      <FlowChoice label="each region up" options={A_OPTIONS} value={a} onChange={setA} />
    </FlowControls>
    <FlowReadout>
      {'With '}<strong>{n}</strong>{` region${n > 1 ? 's' : ''}, chance alone takes everything down for `}<strong>{cur.independent >= 1 ? `${fmt(cur.independent, cur.independent < 100 ? 1 : 0)} s` : cur.independent >= 0.001 ? `${fmt(cur.independent * 1000, 1)} ms` : 'under 1 ms'}</strong>
      {' a year, and correlated events for '}<strong>{fmt(cur.correlated)}</strong>{' s: '}<strong>{fmt(cur.nines, 2)}</strong>{' nines in total.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 4: what the survivors carry when regions fail. */
export function MrgHeadroomLab() {
  const [n, setN] = useState(3);
  const [u, setU] = useState(0.7);
  const [lost, setLost] = useState(1);
  const k = Math.min(lost, n - 1);
  const load = survivorLoad(u, n, k), safe = safeUtilisation(n, k);
  const shed = Math.max(0, load - 1) * (n - k) / (u * n);
  return <FlowLab id="headroom-lab" label="Load on surviving regions after a failure">
    <Drawing mechanism="headroom-bars" label={`${n} equal regions at ${Math.round(u * 100)}% utilisation; ${k} fail and each survivor carries ${Math.round(load * 100)}% of its capacity`} width={640} height={320} narrow={{ width: 360, height: 320 }}>
      {small => {
        const x0 = small ? 50 : 70, x1 = small ? 350 : 620, yTop = 20, yBot = 270;
        const sy = v => yBot - Math.min(v, 2) / 2 * (yBot - yTop);
        const slot = (x1 - x0) / n, bw = Math.min(70, slot * 0.6);
        return <g>
          {[0, 0.5, 1, 1.5, 2].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={v === 1 ? INK : GRID} strokeWidth={v === 1 ? 1.6 : 1} />
            <text x={x0 - 8} y={sy(v) + 5} textAnchor="end" fill={v === 1 ? INK : MUTED}>{`${v * 100}%`}</text>
          </g>)}
          <line x1={x0} x2={x1} y1={sy(safe)} y2={sy(safe)} stroke={AMBER} strokeWidth="2" strokeDasharray="7 5" />
          {Array.from({ length: n }, (_, i) => {
            const cx = x0 + slot * (i + 0.5), x = cx - bw / 2, down = i >= n - k;
            if (down) return <g key={i}>
              <rect x={x} y={sy(u)} width={bw} height={yBot - sy(u)} fill="none" stroke={MUTED} strokeDasharray="4 4" />
              <g stroke={MUTED} strokeWidth="2.4"><line x1={cx - 9} y1={yBot - 22} x2={cx + 9} y2={yBot - 4} /><line x1={cx - 9} y1={yBot - 4} x2={cx + 9} y2={yBot - 22} /></g>
              <text x={cx} y={yBot + 22} textAnchor="middle" fill={MUTED}>down</text>
            </g>;
            return <g key={i}>
              <rect x={x} y={sy(u)} width={bw} height={yBot - sy(u)} fill={NEUTRAL} />
              <rect x={x} y={sy(Math.min(load, 2))} width={bw} height={sy(u) - sy(Math.min(load, 2))} fill={AMBER} fillOpacity="0.55" />
              {load > 1 && <rect x={x} y={sy(Math.min(load, 2))} width={bw} height={sy(1) - sy(Math.min(load, 2))} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="3 3" />}
              <text x={cx} y={yBot + 22} textAnchor="middle" fill={INK}>{`${Math.round(load * 100)}%`}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <Key items={[[NEUTRAL, 'own load'], [AMBER, 'load taken from failed regions'], [AMBER, 'highest safe utilisation, (N − k)/N', 'dashed']]} />
    <FlowControls>
      <FlowSlider name="regions N" value={n} min={2} max={6} step={1} onChange={setN} format={v => String(v)} />
      <FlowSlider name="utilisation before the failure" value={u} min={0.3} max={0.95} step={0.01} onChange={setU} format={v => `${Math.round(v * 100)}%`} />
      <FlowChoice label="regions lost" options={[[1, 'one'], [2, 'two']]} value={lost} onChange={setLost} />
    </FlowControls>
    <FlowReadout>
      {k < lost ? 'With two regions, losing both leaves nothing; showing one. ' : ''}
      {'Each survivor now carries '}<strong>{`${Math.round(load * 100)}%`}</strong>{' of its capacity. Running at or below '}<strong>{`${(safe * 100).toFixed(1)}%`}</strong>{` keeps it within capacity after losing ${k === 1 ? 'one region' : 'two regions'}`}
      {load > 1 ? <>{'; here '}<strong>{`${Math.round(shed * 100)}%`}</strong>{' of all requests must wait or be refused.'}</> : '.'}
    </FlowReadout>
  </FlowLab>;
}
