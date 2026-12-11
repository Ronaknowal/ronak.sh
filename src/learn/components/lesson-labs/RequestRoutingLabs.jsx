import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, INK, INSTANCE_HUE, INSTANCE_NAMES, MUTED, POLICY_HUE, RULE, fmt, pct, prefixHue } from './RequestRoutingShared.jsx';
import { POOL, POOL_POLICIES, hash32, meanFieldTail, ringOwner, ringStudy, RING_KEYS, runPool, simulateChoices } from '../../data/request-routing-models.js';

const POLICY_TEXT = { random: 'random', two: 'two choices', jsq: 'shortest queue' };

/* Lab 1: random, two choices and join-the-shortest-queue in the supermarket model. */
export function RrChoicesLab() {
  const [n, setN] = useState(100);
  const [lam, setLam] = useState(0.9);
  const runs = useMemo(() => Object.fromEntries(['random', 'two', 'jsq'].map(p => [p, simulateChoices(p, n, lam)])), [n, lam]);
  const floor = 1e-4;
  return <FlowLab id="choices-lab" label="Random, two choices and shortest queue">
    <Drawing mechanism="choices-tails" label={`Share of servers holding at least i jobs, n = ${n}, load ${lam}`} width={720} height={330} narrow={{ width: 360, height: 360 }}>
      {small => {
        const left = small ? 58 : 80, right = small ? 345 : 700, top = 44, bottom = small ? 290 : 270;
        const sx = i => left + (i - 1) / 5 * (right - left);
        const sy = v => top + (Math.log10(1) - Math.log10(Math.max(v, floor))) / 4 * (bottom - top);
        const series = (values, tone, dashed, hollow, key) => {
          const pts = values.map((v, k) => [sx(k + 1), v > 0 ? sy(v) : bottom]);
          return <g key={key}>
            <path d={pts.filter((_, k) => values[k] >= floor).map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke={tone} strokeWidth="2" strokeDasharray={dashed ? '6 5' : undefined} />
            {pts.map((p, k) => (values[k] < floor
              ? <path key={k} d={`M${p[0] - 6} ${bottom + 6} L${p[0]} ${bottom - 4} L${p[0] + 6} ${bottom + 6} Z`} fill={tone} />
              : <circle key={k} cx={p[0]} cy={p[1]} r={hollow ? 5 : 4.5} fill={hollow ? '#121318' : tone} stroke={tone} strokeWidth="2" />))}
          </g>;
        };
        return <g>
          <text x={8} y={18} fill={MUTED} className="rr-small">share of servers holding at least i jobs (log scale)</text>
          {[1, 0.1, 0.01, 0.001, 0.0001].map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke="#30333c" />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED} className="rr-small">{v >= 0.01 ? String(v) : v === 0.001 ? '10⁻³' : '10⁻⁴'}</text>
          </g>)}
          {[1, 2, 3, 4, 5, 6].map(i => <text key={i} x={sx(i)} y={bottom + 28} textAnchor="middle" fill={MUTED} className="rr-small">{i}</text>)}
          <text x={(left + right) / 2} y={bottom + 50} textAnchor="middle" fill={MUTED} className="rr-small">i: jobs at a server (triangle on the axis: below 10⁻⁴)</text>
          {series([1, 2, 3, 4, 5, 6].map(i => meanFieldTail(lam, 1, i)), POLICY_HUE.random, true, true, 'mfr')}
          {series([1, 2, 3, 4, 5, 6].map(i => meanFieldTail(lam, 2, i)), POLICY_HUE.two, true, true, 'mf2')}
          {['random', 'two', 'jsq'].map(p => series(runs[p].tails, POLICY_HUE[p], false, false, p))}
        </g>;
      }}
    </Drawing>
    <p className="rr-key">
      {['random', 'two', 'jsq'].map(p => <span key={p}><i style={{ background: POLICY_HUE[p] }} />{POLICY_TEXT[p]}</span>)}
      <span><i className="rr-key-hollow" />dashed, hollow: large‑n formula</span>
    </p>
    <FlowControls>
      <FlowSlider name="servers n" value={n} min={10} max={200} step={10} onChange={setN} format={v => String(v)} />
      <FlowSlider name="load per server λ" value={lam} min={0.5} max={0.95} step={0.05} onChange={setLam} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {'Mean time in system (service takes 1 on average): random '}<strong>{fmt(runs.random.meanTime)}</strong>
      {', two choices '}<strong>{fmt(runs.two.meanTime)}</strong>{', shortest queue '}<strong>{fmt(runs.jsq.meanTime)}</strong>
      {'. Longest queue seen: '}<strong>{runs.random.longest}</strong>{', '}<strong>{runs.two.longest}</strong>{' and '}<strong>{runs.jsq.longest}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: the consistent-hash ring with virtual nodes, before and after E joins. */
export function RrRingLab() {
  const [vnodes, setVnodes] = useState(4);
  const [joined, setJoined] = useState(false);
  const study = useMemo(() => ringStudy(vnodes), [vnodes]);
  const ring = joined ? study.r5 : study.r4;
  const sample = RING_KEYS.slice(0, 48);
  const traced = RING_KEYS[7];
  return <FlowLab id="ring-lab" label="Consistent-hash ring with virtual nodes">
    <Drawing mechanism="hash-ring" label={`Hash ring with ${vnodes} points per instance${joined ? ', after E joins' : ''}`} width={360} height={360}>
      {() => {
        const cx = 180, cy = 180, R = 146, rk = 116;
        const ang = p => (p / 4294967296) * 2 * Math.PI - Math.PI / 2;
        const pt = (p, rad) => [cx + rad * Math.cos(ang(p)), cy + rad * Math.sin(ang(p))];
        const segs = ring.positions.map((p, i) => {
          const prev = i === 0 ? ring.positions[ring.positions.length - 1] - 4294967296 : ring.positions[i - 1];
          return { from: prev, to: p, name: ring.names[i] };
        });
        const arc = (a, b, rad) => {
          const [x1, y1] = pt(a, rad), [x2, y2] = pt(b, rad);
          const large = (b - a) > 2147483648 ? 1 : 0;
          return `M${x1} ${y1} A${rad} ${rad} 0 ${large} 1 ${x2} ${y2}`;
        };
        const tracePoint = study.r4 && (() => {
          const h = hash32(traced);
          const owner = ringOwner(ring, traced);
          const idx = ring.positions.findIndex(p => p >= h);
          const target = idx < 0 ? ring.positions[0] + 4294967296 : ring.positions[idx];
          return { h, owner, target };
        })();
        return <g>
          {segs.map((s, i) => <path key={i} d={arc(s.from, s.to, R)} fill="none" stroke={INSTANCE_HUE[s.name]} strokeWidth={s.name === 'E' ? 16 : 12} opacity={s.name === 'E' ? 1 : 0.85} />)}
          {ring.positions.map((p, i) => { const [x1, y1] = pt(p, R - 10), [x2, y2] = pt(p, R + 12); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#121318" strokeWidth="2" />; })}
          {sample.map(k => {
            const [x, y] = pt(hash32(k), rk);
            const now = ringOwner(ring, k), before = ringOwner(study.r4, k);
            return <circle key={k} cx={x} cy={y} r="4.5" fill={INSTANCE_HUE[now]} stroke={joined && now !== before ? 'white' : 'none'} strokeWidth="2" />;
          })}
          {tracePoint && <g>
            <path d={arc(tracePoint.h, tracePoint.target, rk - 22)} fill="none" stroke="white" strokeWidth="2" />
            {(() => { const [x, y] = pt(tracePoint.target, rk - 22); const [x0, y0] = pt(tracePoint.target - 4e7, rk - 22); return <path d={`M${x} ${y} L${x0 + (y - y0) * 0.35} ${y0 - (x - x0) * 0.35} L${x0 - (y - y0) * 0.35} ${y0 + (x - x0) * 0.35} Z`} fill="white" />; })()}
            {(() => { const [x, y] = pt(tracePoint.h, rk); return <circle cx={x} cy={y} r="7" fill="none" stroke="white" strokeWidth="2.5" />; })()}
          </g>}
          <text x={cx} y={cy - 10} textAnchor="middle" fill={INK}>{`${ring.instances.length} instances`}</text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill={MUTED} className="rr-small">{`${vnodes} point${vnodes > 1 ? 's' : ''} each`}</text>
          <text x={cx} y={cy + 34} textAnchor="middle" fill={MUTED} className="rr-small">{`white arc: one key → ${tracePoint.owner}`}</text>
        </g>;
      }}
    </Drawing>
    <p className="rr-key">
      {INSTANCE_NAMES.slice(0, joined ? 5 : 4).map(nm => <span key={nm}><i style={{ background: INSTANCE_HUE[nm] }} />{nm}</span>)}
      <span>outer arcs: ranges owned; inner dots: 48 of the 10,000 keys{joined ? '; white ring: key that moved' : ''}</span>
    </p>
    <FlowControls>
      <FlowChoice label="points per instance" options={[[1, '1'], [4, '4'], [16, '16'], [64, '64']]} value={vnodes} onChange={setVnodes} />
      <FlowChoice label="pool" options={[[false, 'A–D'], [true, 'E joins']]} value={joined} onChange={setJoined} />
    </FlowControls>
    <FlowReadout>
      {'Over 10,000 keys: when E joins, '}<strong>{pct(study.moved)}</strong>{' of keys move, all of them to E (E’s share is '}<strong>{pct(study.share)}</strong>
      {'). Modulo hashing would move '}<strong>{pct(study.modMoved)}</strong>{'. Before E joins, the busiest instance holds '}<strong>{fmt(study.peak, 3)}</strong>{' × the mean.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: cache affinity against load balance in a four-instance pool. */
const POOL_TEXT = {
  round_robin: 'round robin', least_requests: 'fewest requests', consistent_hash: 'prefix hash',
  bounded_hash: 'bounded hash', cost_aware: 'least finish time',
};
export function RrAffinityLab() {
  const [policy, setPolicy] = useState('bounded_hash');
  const [rate, setRate] = useState(3);
  const [hot, setHot] = useState(0.5);
  const [factor, setFactor] = useState(125);
  const all = useMemo(() => Object.fromEntries(POOL_POLICIES.map(p => [p, runPool(p, { rate, hotShare: hot, factor })])), [rate, hot, factor]);
  const r = all[policy];
  const overloaded = res => Math.max(...res.utilisation) > 0.97;
  return <FlowLab id="affinity-lab" label="Cache affinity against load balance">
    <Drawing mechanism="affinity-instances" label={`Four instances under ${POOL_TEXT[policy]}: busy time, share of requests and resident prompts`} width={720} height={300} narrow={{ width: 360, height: 470 }}>
      {small => {
        const rowH = small ? 108 : 64, top = small ? 36 : 44;
        const barX = small ? 40 : 50, barW = small ? 300 : 280, cacheX = small ? 40 : 350;
        return <g>
          {!small && <>
            <text x={barX} y={26} fill={MUTED} className="rr-small">busy share of the run (white tick: 100%)</text>
            <text x={cacheX} y={26} fill={MUTED} className="rr-small">prompts resident at the end</text>
          </>}
          {small && <text x={barX} y={20} fill={MUTED} className="rr-small">busy share; resident prompts below</text>}
          {r.utilisation.map((u, i) => {
            const y = top + i * rowH, name = INSTANCE_NAMES[i], busy = u > 0.97;
            const cy = small ? y + 50 : y;
            return <g key={name}>
              <text x={small ? 10 : 22} y={y + 20} fill={INK} className="rr-strong">{name}</text>
              <rect x={barX} y={y + 4} width={barW} height={22} fill="#24262e" stroke={RULE} />
              <rect x={barX} y={y + 4} width={barW * Math.min(u, 1)} height={22} fill={busy ? '#ff7fa8' : '#8e93a3'} opacity="0.75" />
              <line x1={barX + barW} x2={barX + barW} y1={y} y2={y + 30} stroke="white" strokeWidth="2" />
              <text x={barX + 8} y={y + 20} fill={INK} className="rr-small">{`${pct(u, 0)} busy · ${pct(r.share[i], 0)} of requests${busy ? ' · overloaded' : ''}`}</text>
              {r.cached[i].map((p, j) => <g key={p}>
                <rect x={cacheX + j * 54} y={cy + 4} width={48} height={22} rx="2" fill={`${prefixHue(p)}3a`} stroke={prefixHue(p)} strokeWidth={p === 0 ? 2.5 : 1.2} />
                <text x={cacheX + j * 54 + 24} y={cy + 20} textAnchor="middle" fill={INK} className="rr-small">{`P${p}`}</text>
              </g>)}
              {r.hotServed[i] > 0 && <text x={cacheX + 166} y={cy + 20} fill="#f3d48f" className="rr-small">{`P0 served ${r.hotServed[i]}`}</text>}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <label className="rr-select"><span>policy drawn above</span><select value={policy} onChange={e => setPolicy(e.target.value)}>{POOL_POLICIES.map(p => <option key={p} value={p}>{POOL_TEXT[p]}</option>)}</select></label>
      <FlowSlider name="share using prompt P0" value={hot} min={0} max={0.9} step={0.1} onChange={setHot} format={v => pct(v, 0)} />
      <FlowSlider name="bound c (bounded hash)" value={factor} min={100} max={200} step={5} onChange={setFactor} format={v => (v / 100).toFixed(2)} />
      <FlowSlider name="arrivals per second" value={rate} min={1} max={3.5} step={0.25} onChange={setRate} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {`${POOL_TEXT[policy]}: `}<strong>{pct(r.hitRate)}</strong>{' of requests found their prompt resident; median response '}<strong>{`${fmt(r.p50)} s`}</strong>
      {', 99th percentile '}<strong>{`${fmt(r.p99)} s`}</strong>{'.'}
      {overloaded(r) && <span className="rr-warn">{' Overloaded: one queue grows all run, so a longer run would give larger percentiles.'}</span>}
    </FlowReadout>
    <Drawing mechanism="affinity-compare" label="Hit rate and 99th-percentile response for all five policies at these settings" width={720} height={270} narrow={{ width: 360, height: 420 }}>
      {small => {
        const rowH = small ? 76 : 40, top = small ? 30 : 44;
        const nameX = 8, hitX = small ? 150 : 170, hitW = small ? 190 : 180, p99X = small ? 150 : 420, p99W = small ? 190 : 270;
        const logx = v => Math.max(0, Math.min(1, (Math.log10(Math.max(v, 0.5)) - Math.log10(0.5)) / (Math.log10(2000) - Math.log10(0.5))));
        return <g>
          {!small && <>
            <text x={hitX} y={24} fill={MUTED} className="rr-small">prompt resident (0–100%)</text>
            <text x={p99X} y={24} fill={MUTED} className="rr-small">99th percentile, log scale</text>
          </>}
          {small && <text x={nameX} y={18} fill={MUTED} className="rr-small">resident %, then P99 on a log scale</text>}
          {POOL_POLICIES.map((p, i) => {
            const y = top + i * rowH, res = all[p];
            const py = small ? y + 30 : y;
            return <g key={p}>
              <text x={nameX} y={y + 17} fill={INK}>{POOL_TEXT[p]}</text>
              <rect x={hitX} y={y + 3} width={hitW} height={18} fill="#24262e" stroke={RULE} strokeWidth={1} />
              <rect x={hitX} y={y + 3} width={hitW * res.hitRate} height={18} fill={prefixHue(0)} opacity="0.7" />
              <text x={hitX + 6} y={y + 17} fill={INK} className="rr-small">{pct(res.hitRate, 0)}</text>
              <rect x={p99X} y={py + 3} width={p99W} height={18} fill="#24262e" stroke={RULE} strokeWidth={1} />
              <rect x={p99X} y={py + 3} width={p99W * logx(res.p99)} height={18} fill={overloaded(res) ? '#ff7fa8' : '#8e93a3'} opacity="0.75" />
              <text x={p99X + 6} y={py + 17} fill={INK} className="rr-small">{`${fmt(res.p99, res.p99 < 10 ? 1 : 0)} s`}</text>
            </g>;
          })}
          {!small && [1, 10, 100, 1000].map(v => <text key={v} x={p99X + p99W * logx(v)} y={top + 5 * rowH + 8} textAnchor="middle" fill={MUTED} className="rr-small">{v}</text>)}
        </g>;
      }}
    </Drawing>
    <p className="flow-note">{`Model: ${POOL.instances} instances, each serving one request at a time and keeping ${POOL.cacheSlots} of ${POOL.prefixes} system prompts resident; ${POOL.requests.toLocaleString('en-US')} requests from one seeded trace, the first ${POOL.warmup} excluded. A resident prompt saves ${POOL.prefixTokens.toLocaleString('en-US')} tokens of prefill (1.5 s here). Constants are chosen to show the trade-off, not measured on a GPU.`}</p>
  </FlowLab>;
}
