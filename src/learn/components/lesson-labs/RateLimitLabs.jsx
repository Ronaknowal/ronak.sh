import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { AMBER, CYAN, Drawing, GRID, INK, MUTED, RULE, TENANT_HUE, Table, fmt, pct } from './RateLimitShared.jsx';
import {
  BUCKET_REQUESTS, FIRST, OUTPUT, TENANT_NAMES, backloggedShares, drrTrace, outputWorkload,
  percentile, runBucket, serve, simulateOutput, windowSeam,
} from '../../data/rate-limiting-models.js';

const NEUTRAL = '#8e93a3';
const thousands = v => (v === 0 ? '0' : `${v / 1000}k`);

/* Lab 1: a token bucket's level over one minute for a fixed schedule of requests. */
export function RlqBucketLab() {
  const [capacity, setCapacity] = useState(20000);
  const [rate, setRate] = useState(500);
  const run = useMemo(() => runBucket(capacity, rate), [capacity, rate]);
  const n = k => run.decisions.filter(d => d.decision === k);
  const admitted = n('admitted');
  return <FlowLab id="bucket-lab" label="Token bucket level over one minute">
    <Drawing mechanism="bucket-trace" label={`Bucket level over 60 s with capacity ${fmt(capacity)} and refill ${rate} tokens per second`} width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const x0 = small ? 50 : 64, x1 = small ? 348 : 704, yTop = 62, yBot = small ? 270 : 252;
        const sx = t => x0 + t / 60 * (x1 - x0), sy = v => yBot - v / 40000 * (yBot - yTop);
        return <g>
          <text x={x0} y="18" fill={MUTED}>{small ? 'requests: solid admitted, dashed 429, × too large' : 'requests at their arrival times: solid admitted, dashed refused with 429, × too large'}</text>
          {run.decisions.map((d, i) => {
            const x = sx(d.t), y = 38;
            if (d.decision === 'too large') return <g key={i} stroke={INK} strokeWidth="2.2"><line x1={x - 5} x2={x + 5} y1={y - 5} y2={y + 5} /><line x1={x - 5} x2={x + 5} y1={y + 5} y2={y - 5} /></g>;
            return <rect key={i} x={x - (small ? 3 : 4.5)} y={y - 6} width={small ? 6 : 9} height="12" fill={d.decision === 'admitted' ? NEUTRAL : 'none'} stroke={INK} strokeWidth="1.5" strokeDasharray={d.decision === 'admitted' ? undefined : '3 2'} />;
          })}
          {[0, 10000, 20000, 30000, 40000].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={x0 - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{thousands(v)}</text>
          </g>)}
          <line x1={x0} x2={x1} y1={sy(capacity)} y2={sy(capacity)} stroke={AMBER} strokeDasharray="6 5" opacity="0.8" />
          <path d={run.path.map((p, k) => `${k ? 'L' : 'M'}${sx(p[0])} ${sy(p[1])}`).join(' ')} fill="none" stroke={AMBER} strokeWidth="2.5" />
          {[0, 10, 20, 30, 40, 50, 60].map(t => <text key={t} x={sx(t)} y={yBot + 22} textAnchor={t === 60 ? 'end' : 'middle'} fill={MUTED}>{t === 60 ? '60 s' : t}</text>)}
        </g>;
      }}
    </Drawing>
    <p className="rlq-key">
      <span><i className="rlq-key-line" style={{ color: AMBER }} />level in tokens</span>
      <span><i className="rlq-key-dashed" style={{ borderColor: AMBER }} />capacity C</span>
    </p>
    <FlowControls>
      <FlowSlider name="capacity C (tokens)" value={capacity} min={5000} max={40000} step={1000} onChange={setCapacity} format={v => fmt(v)} />
      <FlowSlider name="refill R (tokens/s)" value={rate} min={100} max={1000} step={50} onChange={setRate} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {'Admitted '}<strong>{admitted.length}</strong>{' of 10 requests ('}<strong>{fmt(admitted.reduce((s, d) => s + d.cost, 0))}</strong>{' tokens); '}
      <strong>{n('rejected').length}</strong>{' refused with 429; '}<strong>{n('too large').length}</strong>{' larger than the bucket. No 60-second span can admit more than C + 60R = '}
      <strong>{fmt(capacity + 60 * rate)}</strong>{' tokens.'}
    </FlowReadout>
    <Table label="Each request's decision" headers={['arrives', 'tokens', 'decision', 'level after, or wait']}
      rows={run.decisions.map(d => [`${d.t} s`, fmt(d.cost), d.decision === 'rejected' ? '429' : d.decision === 'admitted' ? 'admitted' : d.decision,
        d.decision === 'admitted' ? fmt(d.level) : d.decision === 'rejected' ? `fits in ${fmt(d.wait, d.wait % 1 ? 1 : 0)} s` : '—'])} />
  </FlowLab>;
}

/* Lab 2: the window seam. One full window's worth at 59 s, a second request later. */
export function RlqWindowLab() {
  const [t2, setT2] = useState(75);
  const [size2, setSize2] = useState(5000);
  const r = useMemo(() => windowSeam(t2, size2), [t2, size2]);
  const rows = [
    ['fixed window', r.fixed, 'counts this window only'],
    ['sliding log', r.log, 'counts the last 60 s exactly'],
    ['sliding counter', r.counter, 'previous window spread evenly'],
  ];
  return <FlowLab id="window-lab" label="Fixed window, sliding log and sliding counter at a window boundary">
    <Drawing mechanism="window-seam" label={`A 10,000-token request at 59 s and a ${fmt(size2)}-token request at ${t2} s under three window rules`} width={720} height={330} narrow={{ width: 360, height: 372 }}>
      {small => {
        const x0 = small ? 12 : 20, x1 = small ? 348 : 700, sx = t => x0 + t / 120 * (x1 - x0);
        const rowH = small ? 106 : 96, top = 34, h = v => v / 10000 * 34;
        return <g>
          {rows.map(([name, res, how], i) => {
            const base = top + i * rowH + (small ? 80 : 62);
            const textY = top + i * rowH + 12;
            return <g key={name}>
              <text x={sx(0) + 6} y={textY} fill={INK}>{`${name}: ${res.ok ? 'admits' : 'refuses'}`}</text>
              {!small && <text x={sx(60) + 6} y={textY} fill={MUTED}>{how}</text>}
              {small && <text x={sx(0) + 6} y={textY + 20} fill={MUTED}>{how}</text>}
              {name === 'sliding log' && <g>
                <line x1={sx(t2 - 60)} x2={sx(t2)} y1={base + 8} y2={base + 8} stroke={INK} strokeWidth="2" />
                <line x1={sx(t2 - 60)} x2={sx(t2 - 60)} y1={base + 3} y2={base + 13} stroke={INK} strokeWidth="2" />
              </g>}
              {name === 'sliding counter' && <g>
                <rect x={sx(0)} y={base - 8} width={sx(60) - sx(0)} height="8" fill={NEUTRAL} opacity="0.35" />
                <rect x={sx(t2 - 60)} y={base - 8} width={Math.max(0, sx(60) - sx(t2 - 60))} height="8" fill={NEUTRAL} opacity="0.9" />
              </g>}
              {name !== 'sliding counter' && <rect x={sx(FIRST[0]) - 3} y={base - h(FIRST[1])} width="6" height={h(FIRST[1])} fill={NEUTRAL} stroke={INK} strokeWidth="1.5" />}
              {name === 'sliding counter' && <rect x={sx(FIRST[0]) - 3} y={base - h(FIRST[1])} width="6" height={h(FIRST[1])} fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 2" />}
              <rect x={sx(t2) - 3} y={base - h(size2)} width="6" height={h(size2)} fill={res.ok ? NEUTRAL : 'none'} stroke={INK} strokeWidth="1.5" strokeDasharray={res.ok ? undefined : '4 3'} />
              <line x1={x0} x2={x1} y1={base} y2={base} stroke={RULE} />
              {[0, 60, 120].map(t => <line key={t} x1={sx(t)} x2={sx(t)} y1={base - 38} y2={base + 14} stroke={RULE} strokeDasharray="5 5" />)}
            </g>;
          })}
          {[0, 60, 120].map(t => <text key={t} x={sx(t)} y={top + 2 * rowH + (small ? 80 : 62) + 34} textAnchor={t === 0 ? 'start' : t === 120 ? 'end' : 'middle'} fill={MUTED}>{t === 120 ? '120 s' : `${t} s`}</text>)}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="second request at (s)" value={t2} min={60} max={119} step={1} onChange={setT2} format={v => String(v)} />
      <FlowSlider name="second request (tokens)" value={size2} min={1000} max={10000} step={500} onChange={setSize2} format={v => fmt(v)} />
    </FlowControls>
    <FlowReadout>
      {'Tokens in the 60 s ending at '}{t2}{' s once each rule has decided: fixed window '}<strong>{fmt(r.fixed.inWindow)}</strong>
      {', sliding log '}<strong>{fmt(r.log.inWindow)}</strong>{', sliding counter '}<strong>{fmt(r.counter.inWindow)}</strong>
      {'. The counter estimated '}<strong>{fmt(r.counter.counted)}</strong>{' tokens already used; the true figure is '}<strong>{fmt(r.log.counted)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: reserving max_tokens against charging generated tokens, on an output bucket. */
export function RlqReserveLab() {
  const [policy, setPolicy] = useState('reserve');
  const [maxTokens, setMaxTokens] = useState(2048);
  const [load, setLoad] = useState('light');
  const requests = useMemo(() => outputWorkload(load), [load]);
  const r = useMemo(() => simulateOutput(policy, maxTokens, requests), [policy, maxTokens, requests]);
  return <FlowLab id="reserve-lab" label="Reserve max_tokens or charge generated tokens">
    <Drawing mechanism="reserve-trace" label={`Output bucket level over the first 5 minutes, ${policy === 'reserve' ? 'reserving' : 'charging generated tokens'}, max_tokens ${maxTokens}, ${load} load`} width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const x0 = small ? 54 : 64, x1 = small ? 348 : 704, yTop = 46, yBot = small ? 262 : 244;
        const lo = -2000, hi = 10000, shownSteps = OUTPUT.detailSteps;
        const sx = s => x0 + s / shownSteps * (x1 - x0), sy = v => yBot - (v - lo) / (hi - lo) * (yBot - yTop);
        const line = r.detail.map((v, k) => `${k ? 'L' : 'M'}${sx(k + 1).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
        const held = policy === 'reserve'
          ? `${r.detail.map((v, k) => `${k ? 'L' : 'M'}${sx(k + 1).toFixed(1)} ${sy(v + r.detailUnused[k]).toFixed(1)}`).join(' ')} ${r.detail.map((v, k) => [k, v]).reverse().map(([k, v]) => `L${sx(k + 1).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ')} Z`
          : null;
        return <g>
          <text x={x0} y="18" fill={MUTED}>{small ? 'first 5 minutes; ticks: refused' : 'first 5 minutes of the run; ticks: requests refused because the bucket was short'}</text>
          {r.rejectedAt.filter(s => s < shownSteps).map((s, i) => <line key={i} x1={sx(s)} x2={sx(s)} y1="26" y2="38" stroke={INK} strokeWidth="1.5" />)}
          {[-2000, 0, 2000, 4000, 6000, 8000, 10000].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? RULE : GRID} strokeWidth={v === 0 ? 1.5 : 1} />
            <text x={x0 - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v < 0 ? `−${-v / 1000}k` : thousands(v)}</text>
          </g>)}
          <line x1={x0} x2={x1} y1={sy(OUTPUT.capacity)} y2={sy(OUTPUT.capacity)} stroke={AMBER} strokeDasharray="6 5" opacity="0.8" />
          {held && <path d={held} fill={AMBER} opacity="0.25" />}
          <path d={line} fill="none" stroke={AMBER} strokeWidth="1.8" />
          {[0, 1, 2, 3, 4, 5].map(m => <text key={m} x={sx(m * 240)} y={yBot + 22} textAnchor={m === 5 ? 'end' : 'middle'} fill={MUTED}>{m === 5 ? '5 min' : m}</text>)}
        </g>;
      }}
    </Drawing>
    <p className="rlq-key">
      <span><i className="rlq-key-line" style={{ color: AMBER }} />level</span>
      <span><i className="rlq-key-dashed" style={{ borderColor: AMBER }} />capacity 6,000</span>
      {policy === 'reserve' && <span><i style={{ background: AMBER, opacity: 0.35 }} />reserved, not yet generated</span>}
    </p>
    <FlowControls>
      <FlowChoice label="charge" options={[['reserve', 'reserve max_tokens'], ['actual', 'generated tokens']]} value={policy} onChange={setPolicy} />
      <FlowChoice label="traffic" options={[['light', 'about 75% of the refill'], ['heavy', 'about twice the refill']]} value={load} onChange={setLoad} />
      <FlowSlider name="max_tokens" value={maxTokens} min={256} max={4096} step={256} onChange={setMaxTokens} format={v => fmt(v)} />
    </FlowControls>
    <FlowReadout>
      {'Admitted '}<strong>{r.accepted}</strong>{' of '}{requests.length}{' requests, refused '}<strong>{r.rejected}</strong>{', cut short by max_tokens '}<strong>{r.truncated}</strong>
      {'; '}<strong>{fmt(r.generated)}</strong>{' tokens generated, at most '}<strong>{fmt(r.mostIn60s)}</strong>{' in any minute. Lowest level '}<strong>{fmt(r.lowest)}</strong>
      {policy === 'reserve' ? <>{'; up to '}<strong>{fmt(r.mostUnused)}</strong>{' tokens held by reservations at once.'}</> : '.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 4: deficit round robin, one visit at a time. */
export function RlqDrrLab() {
  const [weightC, setWeightC] = useState(2);
  const [k, setK] = useState(0);
  const weights = { A: 1, B: 1, C: weightC };
  const visits = useMemo(() => drrTrace({ A: 1, B: 1, C: weightC }), [weightC]);
  const shares = useMemo(() => backloggedShares({ A: 1, B: 1, C: weightC }), [weightC]);
  const step = Math.min(k, visits.length);
  const done = visits.slice(0, step);
  const current = step ? visits[step - 1] : null;
  const queues = { A: [800, 600, 900, 300], B: [1500, 400, 700], C: [1200, 900, 1100, 600, 500] };
  for (const v of done) queues[v.queue] = v.after;
  const deficits = current ? current.deficits : { A: 0, B: 0, C: 0 };
  const served = done.flatMap((v, i) => v.served.map(c => ({ c, q: v.queue, now: i === step - 1 })));
  const setWeight = w => { setWeightC(w); setK(0); };
  return <FlowLab id="drr-lab" label="Deficit round robin, one visit at a time">
    <Drawing mechanism="drr" label={`Deficit round robin after ${step} visits; weight of C ${weightC}`} width={720} height={300} narrow={{ width: 360, height: 400 }}>
      {small => {
        const rowH = small ? 92 : 62, top = small ? 30 : 34;
        const qx = small ? 14 : 136, qs = small ? 1 / 16 : 1 / 20;
        const cx = small ? 14 : 400, cs = small ? 1 / 16 : 1 / 20;
        const laneY = top + 3 * rowH + (small ? 26 : 30), ls = small ? 1 / 40 : 1 / 20, lx = small ? 14 : 136;
        return <g>
          {!small && <>
            <text x={qx} y={18} fill={MUTED}>queue, next request on the left</text>
            <text x={cx} y={18} fill={MUTED}>deficit counter (credit)</text>
          </>}
          {['A', 'B', 'C'].map((name, i) => {
            const y = top + i * rowH;
            const isNow = current && current.queue === name;
            let x = qx;
            const qy = small ? y + 12 : y;
            const cy = small ? y + 46 : y;
            return <g key={name}>
              {isNow && <path d={small ? `M${qx + 296} ${y - 14} l10 -6 l0 12 Z` : `M${qx - 22} ${qy + 3} l12 7 l-12 7 Z`} fill={INK} />}
              <text x={small ? qx : 12} y={small ? y - 2 : qy + 15} fill={INK} className={isNow ? 'rlq-strong' : undefined}>{small ? `${name} · weight ${weights[name]} · credit ${fmt(deficits[name])}` : `${name} · weight ${weights[name]}`}</text>
              {queues[name].map((c, j) => { const w = c * qs; const el = <rect key={j} x={x} y={qy + 2} width={w - 2} height="18" fill={TENANT_HUE[name]} opacity="0.85" />; x += w; return el; })}
              {!queues[name].length && <text x={qx} y={qy + 16} fill={MUTED}>empty</text>}
              <rect x={cx} y={cy + 4} width={Math.max(0, deficits[name] * cs)} height="14" fill={AMBER} opacity="0.75" />
              {!small && <text x={cx + Math.max(0, deficits[name] * cs) + 8} y={cy + 16} fill={INK}>{fmt(deficits[name])}</text>}
            </g>;
          })}
          <text x={lx} y={laneY - 10} fill={MUTED}>{small ? 'served so far, in order' : 'served so far, in order (white outline: this visit)'}</text>
          {(() => {
            let x = lx;
            return served.map((s, i) => { const w = s.c * ls; const el = <rect key={i} x={x} y={laneY} width={Math.max(1, w - 1.5)} height="20" fill={TENANT_HUE[s.q]} opacity="0.85" stroke={s.now ? 'white' : 'none'} strokeWidth="2" />; x += w; return el; });
          })()}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="step through the visits">
        <span className="flow-choice-label">visit</span>
        <button type="button" onClick={() => setK(Math.max(0, step - 1))} disabled={step === 0}>previous</button>
        <button type="button" onClick={() => setK(Math.min(visits.length, step + 1))} disabled={step === visits.length}>next</button>
        <button type="button" onClick={() => setK(0)} disabled={step === 0}>reset</button>
      </div>
      <FlowChoice label="weight of C" options={[[1, '1'], [2, '2'], [3, '3']]} value={weightC} onChange={setWeight} />
    </FlowControls>
    <FlowReadout>
      {current
        ? <>{`Round ${current.round}, queue ${current.queue}: credit ${fmt(current.credit - weights[current.queue] * 1000)} + ${fmt(weights[current.queue] * 1000)} = `}<strong>{fmt(current.credit)}</strong>
          {'; serves '}<strong>{current.served.length ? current.served.map(c => fmt(c)).join(' and ') : 'nothing'}</strong>{'; '}
          {current.after.length ? <>{'credit left '}<strong>{fmt(current.left)}</strong>{`, so the next request (${fmt(current.after[0])}) waits for the next round.`}</> : 'the queue is empty, so its credit is reset to 0.'}</>
        : <>{'Before the first visit every credit is 0. Each visit adds the queue’s weight × 1,000 tokens of credit.'}</>}
      {` Visit ${step} of ${visits.length}. If every queue always had work, the long-run token shares would be A ${pct(shares.A)}, B ${pct(shares.B)}, C ${pct(shares.C)}.`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 5: three tenants on one batching server under three admission orders. */
const POLICY_TEXT = { fcfs: 'first come, first served', 'round robin': 'round robin over tenants', vtc: 'virtual token counter' };
const TENANT_LABEL = { chat: 'A chat', docs: 'B documents', batch: 'C batch' };
const TENANT_KEY = { chat: 'A', docs: 'B', batch: 'C' };
export function RlqVtcLab() {
  const [policy, setPolicy] = useState('fcfs');
  const [gap, setGap] = useState(16);
  const r = useMemo(() => serve(policy, gap), [policy, gap]);
  const chat = r.waits.chat;
  const total = Object.fromEntries(TENANT_NAMES.map(n => [n, r.service[n].reduce((a, b) => a + b, 0)]));
  const all = TENANT_NAMES.reduce((s, n) => s + total[n], 0);
  return <FlowLab id="vtc-lab" label="Three tenants on one batching server">
    <Drawing mechanism="vtc" label={`Weighted tokens served per 500 steps for three tenants under ${POLICY_TEXT[policy]}`} width={720} height={290} narrow={{ width: 360, height: 300 }}>
      {small => {
        const x0 = small ? 50 : 64, x1 = small ? 348 : 704, yTop = 30, yBot = small ? 256 : 246;
        const max = 70000, bw = (x1 - x0) / 12;
        const sy = v => yBot - v / max * (yBot - yTop);
        return <g>
          <text x={x0} y="16" fill={MUTED}>{small ? 'weighted tokens served per 500 steps' : 'weighted tokens served in each 500-step slice (input × 1 + output × 2)'}</text>
          {[0, 20000, 40000, 60000].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={x0 - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{thousands(v)}</text>
          </g>)}
          {Array.from({ length: 12 }, (_, b) => {
            let acc = 0;
            return <g key={b}>{TENANT_NAMES.map(n => {
              const v = r.service[n][b];
              const y = sy(acc + v), hgt = sy(acc) - sy(acc + v);
              acc += v;
              return <rect key={n} x={x0 + b * bw + 2} y={y} width={bw - 4} height={Math.max(0, hgt)} fill={TENANT_HUE[TENANT_KEY[n]]} opacity="0.85" />;
            })}</g>;
          })}
          <line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={RULE} />
          {[0, 3000, 6000].map(s => <text key={s} x={x0 + s / 6000 * (x1 - x0)} y={yBot + 20} textAnchor={s === 0 ? 'start' : s === 6000 ? 'end' : 'middle'} fill={MUTED}>{s === 6000 ? '6,000 steps' : fmt(s)}</text>)}
        </g>;
      }}
    </Drawing>
    <p className="rlq-key">{TENANT_NAMES.map(n => <span key={n}><i style={{ background: TENANT_HUE[TENANT_KEY[n]] }} />{TENANT_LABEL[n]}</span>)}</p>
    <FlowControls>
      <FlowChoice label="admission order" options={[['fcfs', 'first come'], ['round robin', 'round robin'], ['vtc', 'VTC']]} value={policy} onChange={setPolicy} />
      <FlowSlider name="C sends one request every 1 to … steps" value={gap} min={16} max={160} step={8} onChange={setGap} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {`Under ${POLICY_TEXT[policy]}, chat requests that started waited `}<strong>{chat.length ? fmt(percentile(chat, 0.5)) : '—'}</strong>{' steps at the median and '}<strong>{chat.length ? fmt(percentile(chat, 0.99)) : '—'}</strong>
      {' at the 99th percentile. Shares of weighted service: '}
      {TENANT_NAMES.map((n, i) => <span key={n}>{i ? ', ' : ''}{TENANT_LABEL[n]}{' '}<strong>{pct(total[n] / all)}</strong></span>)}
      {'. Still waiting at the end: '}{TENANT_NAMES.map((n, i) => <span key={n}>{i ? ', ' : ''}{TENANT_KEY[n]}{' '}<strong>{r.left[n]}</strong></span>)}{'.'}
    </FlowReadout>
  </FlowLab>;
}
