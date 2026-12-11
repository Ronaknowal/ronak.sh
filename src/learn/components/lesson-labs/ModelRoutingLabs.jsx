import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, INK, LARGE, METHOD_HUE, MUTED, RULE, SMALL, fmt, minus, pct } from './ModelRoutingShared.jsx';
import {
  ALWAYS_LARGE_QUALITY, ALWAYS_SMALL_QUALITY, ROWS, TAUS, THETAS, cascade, cheapest, histogram, learned, percentile, perfect, rules,
} from '../../data/model-routing-models.js';

const jitter = i => ((i * 37) % 29) - 14;

/* Lab 1: the cascade's threshold, cost ratio, break-even and latency. */
export function MrCascadeLab() {
  const [tau, setTau] = useState(-1.5);
  const [ratio, setRatio] = useState(0.2);
  const s = useMemo(() => cascade(tau, ratio), [tau, ratio]);
  const direct = useMemo(() => histogram(s.direct, 1, 24), [s]);
  const escalated = useMemo(() => histogram(s.escalated, 1, 24), [s]);
  const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  return <FlowLab id="cascade-lab" label="Cascade threshold, cost and latency">
    <Drawing mechanism="cascade-strip" label={`Small-model confidence of 600 test requests with threshold ${tau}`} width={720} height={222} narrow={{ width: 360, height: 236 }}>
      {small => {
        const x0 = small ? 70 : 130, x1 = small ? 350 : 705;
        const sx = c => x0 + (c + 5.5) / 5.5 * (x1 - x0);
        const rows = small ? [76, 140] : [70, 130];
        const axisY = small ? 180 : 168;
        const t = sx(tau);
        return <g>
          <rect x={x0} y={rows[0] - 24} width={t - x0} height={rows[1] - rows[0] + 48} fill={`${LARGE}22`} />
          <text x={x0 + 4} y={22} fill={LARGE}>{`escalated ${ROWS.length - Math.round(s.h * ROWS.length)}`}</text>
          <text x={x1} y={22} textAnchor="end" fill={SMALL}>{`kept ${Math.round(s.h * ROWS.length)}`}</text>
          <text x={8} y={rows[0] + 5} fill={INK}>{small ? 'right' : 'small right'}</text>
          <text x={8} y={rows[1] + 5} fill={INK}>{small ? 'wrong' : 'small wrong'}</text>
          {ROWS.map(r => <circle key={r.index} cx={sx(r.confidence)} cy={rows[r.smallRight ? 0 : 1] + jitter(r.index) * (small ? 1.1 : 1)} r={small ? 2.4 : 3}
            fill={r.smallRight ? SMALL : 'none'} stroke={SMALL} strokeWidth={r.smallRight ? 0 : 1.2} opacity="0.8" />)}
          <line x1={t} x2={t} y1={34} y2={axisY - 4} stroke="white" strokeWidth="2" strokeDasharray="5 4" />
          <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke={RULE} />
          {[-5, -4, -3, -2, -1, 0].map(c => <g key={c}>
            <line x1={sx(c)} x2={sx(c)} y1={axisY} y2={axisY + 6} stroke={MUTED} />
            <text x={sx(c)} y={axisY + 22} textAnchor="middle" fill={MUTED}>{minus(c)}</text>
          </g>)}
          <text x={x1} y={axisY + 40} textAnchor="end" fill={MUTED}>{small ? 'confidence (min log-prob)' : 'small model confidence: lowest token log-probability'}</text>
        </g>;
      }}
    </Drawing>
    <Drawing mechanism="cascade-latency" label="Latency of kept and escalated requests, as shares of each group" width={720} height={250} narrow={{ width: 360, height: 270 }}>
      {small => {
        const x0 = small ? 10 : 20, x1 = small ? 350 : 700, bw = (x1 - x0) / 24;
        const groups = [['kept: small model only', direct, SMALL, s.direct.length, s.direct], ['escalated: small, then large', escalated, LARGE, s.escalated.length, s.escalated]];
        const rowH = small ? 92 : 82, barMax = small ? 46 : 44, top = 20;
        const axisY = top + 2 * rowH + 6;
        const share = (c, n) => (n ? c / n : 0);
        const tallest = Math.max(1e-9, ...groups.flatMap(([, counts, , n]) => counts.map(c => share(c, n))));
        return <g>
          {groups.map(([title, counts, tone, n, values], g) => {
            const base = top + g * rowH + barMax + 22;
            return <g key={title}>
              <text x={x0} y={top + g * rowH + 4} fill={tone}>{small ? `${title.split(':')[0]} (${n})` : `${title} (${n})`}</text>
              <text x={x1} y={top + g * rowH + 4} textAnchor="end" fill={MUTED}>{n ? `mean ${fmt(mean(values), 1)} s, p95 ${fmt(percentile(values, 95), 1)} s` : 'none'}</text>
              <line x1={x0} x2={x1} y1={base} y2={base} stroke={RULE} />
              {counts.map((c, i) => (c ? <rect key={i} x={x0 + i * bw + 1} y={base - share(c, n) / tallest * barMax} width={bw - 2}
                height={share(c, n) / tallest * barMax} fill={`${tone}88`} stroke={tone} strokeWidth="1" /> : null))}
            </g>;
          })}
          {[0, 4, 8, 12, 16, 20].map(t => <text key={t} x={x0 + t * bw} y={axisY + 16} textAnchor={t === 0 ? 'start' : 'middle'} fill={MUTED}>{t}</text>)}
          <text x={x1} y={axisY + 38} textAnchor="end" fill={MUTED}>{small ? 'seconds; last bar: 23 s or more' : 'seconds to the answer (last bar: 23 s or more); bar height: share of the group'}</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="threshold τ" value={tau} min={-5} max={0} step={0.1} onChange={v => setTau(Math.round(v * 10) / 10)} format={v => minus(v.toFixed(1))} />
      <FlowSlider name="cost ratio r = cₛ / cₗ" value={ratio} min={0.02} max={0.5} step={0.02} onChange={v => setRatio(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
    </FlowControls>
    <Drawing mechanism="cascade-cost" label={`Cascade cost against kept share h, cost ratio ${ratio}`} width={720} height={290} narrow={{ width: 360, height: 300 }}>
      {small => {
        const x0 = small ? 50 : 80, x1 = small ? 345 : 690, y0 = small ? 240 : 230, y1 = 40;
        const hx = h => x0 + h * (x1 - x0), cy = c => y0 - c / 1.5 * (y0 - y1);
        const be = hx(ratio);
        return <g>
          <rect x={be} y={y1} width={x1 - be} height={y0 - y1} fill="#ffc26612" />
          {[0, 0.5, 1, 1.5].map(c => <g key={c}>
            <line x1={x0} x2={x1} y1={cy(c)} y2={cy(c)} stroke="#30333c" />
            <text x={x0 - 8} y={cy(c) + 5} textAnchor="end" fill={MUTED}>{c}</text>
          </g>)}
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map(h => <text key={h} x={hx(h)} y={y0 + 22} textAnchor="middle" fill={MUTED}>{h}</text>)}
          <text x={x1} y={y0 + 44} textAnchor="end" fill={MUTED}>{small ? 'h: share kept from small' : 'h: share of answers kept from the small model'}</text>
          <line x1={x0} x2={x1} y1={cy(1)} y2={cy(1)} stroke={LARGE} strokeWidth="2.5" strokeDasharray="8 5" />
          <text x={x1} y={cy(1) - 10} textAnchor="end" fill={LARGE}>always large: 1</text>
          <line x1={hx(0)} x2={hx(1)} y1={cy(1 + ratio)} y2={cy(ratio)} stroke={METHOD_HUE.cascade} strokeWidth="2.5" />
          <line x1={be} x2={be} y1={y1 - 14} y2={y0} stroke="white" strokeWidth="1.5" strokeDasharray="3 4" />
          <text x={be + 6} y={y1 - 18 < 14 ? 14 : y1 - 18} fill={INK}>{`break-even h = r = ${ratio.toFixed(2)}`}</text>
          <circle cx={hx(s.h)} cy={cy(s.cost)} r="7" fill={METHOD_HUE.cascade} stroke="white" strokeWidth="2.5" />
        </g>;
      }}
    </Drawing>
    <p className="mr-key">
      <span style={{ color: METHOD_HUE.cascade }}><i className="mr-key-line" /><span>cascade cost <span style={{ whiteSpace: 'nowrap' }}>r + (1 − h)</span></span></span>
      <span style={{ color: LARGE }}><i className="mr-key-dash" />always large = 1</span>
      <span><i style={{ background: METHOD_HUE.cascade, border: '2px solid white' }} />this threshold</span>
      <span>shaded: h above r, where the cascade is cheaper</span>
    </p>
    <FlowReadout>
      {'The small answer is kept for '}<strong>{pct(s.h)}</strong>{' of requests ('}<strong>{s.wrongKept}</strong>{' of them wrong) and '}<strong>{pct(1 - s.h)}</strong>
      {' are escalated. Quality '}<strong>{fmt(s.quality, 3)}</strong>{` (always small ${fmt(ALWAYS_SMALL_QUALITY, 3)}, always large ${fmt(ALWAYS_LARGE_QUALITY, 3)}); cost `}
      <strong>{fmt(s.cost)}</strong>{' × always-large. Mean latency '}<strong>{`${fmt(mean(s.direct))} s`}</strong>{' kept, '}<strong>{`${fmt(mean(s.escalated))} s`}</strong>{' escalated.'}
      {s.cost > 1 && <span className="mr-warn">{' Above break-even: always using the large model would be cheaper.'}</span>}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: cost against quality for every router on the same 600 test requests. */
export function MrFrontierLab() {
  const [ratio, setRatio] = useState(0.2);
  const [target, setTarget] = useState(0.85);
  const curves = useMemo(() => ({
    cascade: TAUS.map(tau => ({ ...cascade(tau, ratio), tau })),
    learned: THETAS.map(theta => ({ ...learned(theta, ratio), theta })),
  }), [ratio]);
  const rule = rules(ratio), oracle = perfect(ratio);
  const best = {
    cascade: cheapest(curves.cascade, target),
    learned: cheapest(curves.learned, target),
    rules: rule.quality >= target ? rule : null,
    random: target <= ALWAYS_LARGE_QUALITY ? (() => {
      const f = Math.max(0, (target - ALWAYS_SMALL_QUALITY) / (ALWAYS_LARGE_QUALITY - ALWAYS_SMALL_QUALITY));
      return { cost: ratio + f * (1 - ratio), quality: target };
    })() : null,
  };
  return <FlowLab id="frontier-lab" label="Cost and quality of every router">
    <Drawing mechanism="frontier" label={`Quality against cost for four routers, cost ratio ${ratio}, target ${target}`} width={720} height={380} narrow={{ width: 360, height: 360 }}>
      {small => {
        const x0 = small ? 52 : 70, x1 = small ? 345 : 700, y0 = small ? 300 : 320, y1 = 24;
        const qx = c => x0 + c / 1.5 * (x1 - x0), qy = q => y0 - (q - 0.65) / 0.27 * (y0 - y1);
        const line = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${qx(p.cost).toFixed(1)} ${qy(p.quality).toFixed(1)}`).join(' ');
        const ring = (p, tone) => p && <circle cx={qx(p.cost)} cy={qy(p.quality)} r="9" fill="none" stroke="white" strokeWidth="2.5" />;
        return <g>
          {[0.7, 0.75, 0.8, 0.85, 0.9].map(q => <g key={q}>
            <line x1={x0} x2={x1} y1={qy(q)} y2={qy(q)} stroke="#30333c" />
            <text x={x0 - 8} y={qy(q) + 5} textAnchor="end" fill={MUTED}>{q.toFixed(2)}</text>
          </g>)}
          {[0, 0.5, 1, 1.5].map(c => <g key={c}>
            <line x1={qx(c)} x2={qx(c)} y1={y1} y2={y0} stroke="#30333c" />
            <text x={qx(c)} y={y0 + 22} textAnchor="middle" fill={MUTED}>{c}</text>
          </g>)}
          <text x={x1} y={y0 + 44} textAnchor="end" fill={MUTED}>{small ? 'cost (always large = 1)' : 'cost per request (always large = 1); quality: share answered right'}</text>
          <line x1={x0} x2={x1} y1={qy(target)} y2={qy(target)} stroke="white" strokeWidth="1.5" strokeDasharray="6 5" />
          <line x1={qx(ratio)} y1={qy(ALWAYS_SMALL_QUALITY)} x2={qx(1)} y2={qy(ALWAYS_LARGE_QUALITY)} stroke={METHOD_HUE.random} strokeWidth="2" strokeDasharray="7 5" />
          <path d={line(curves.learned)} fill="none" stroke={METHOD_HUE.learned} strokeWidth="2.5" />
          <path d={line(curves.cascade)} fill="none" stroke={METHOD_HUE.cascade} strokeWidth="2.5" />
          <rect x={qx(rule.cost) - 6} y={qy(rule.quality) - 6} width={12} height={12} fill={METHOD_HUE.rules} stroke="#121318" strokeWidth="1.5" />
          <path d={`M${qx(oracle.cost)} ${qy(oracle.quality) - 8} L${qx(oracle.cost) + 8} ${qy(oracle.quality)} L${qx(oracle.cost)} ${qy(oracle.quality) + 8} L${qx(oracle.cost) - 8} ${qy(oracle.quality)} Z`} fill="white" stroke="#121318" strokeWidth="1.5" />
          <circle cx={qx(ratio)} cy={qy(ALWAYS_SMALL_QUALITY)} r="7" fill={SMALL} stroke="#121318" strokeWidth="1.5" />
          <circle cx={qx(1)} cy={qy(ALWAYS_LARGE_QUALITY)} r="7" fill={LARGE} stroke="#121318" strokeWidth="1.5" />
          {ring(best.cascade)}{ring(best.learned)}{ring(best.rules)}
        </g>;
      }}
    </Drawing>
    <p className="mr-key">
      <span><i style={{ background: SMALL }} />always small</span>
      <span><i style={{ background: LARGE }} />always large</span>
      <span style={{ color: METHOD_HUE.random }}><i className="mr-key-dash" />random mix</span>
      <span style={{ color: METHOD_HUE.rules }}><i style={{ background: METHOD_HUE.rules, borderRadius: 0 }} />rules</span>
      <span style={{ color: METHOD_HUE.learned }}><i className="mr-key-line" />learned router, every θ</span>
      <span style={{ color: METHOD_HUE.cascade }}><i className="mr-key-line" />cascade, every τ</span>
      <span><i style={{ background: 'white', borderRadius: 0, transform: 'rotate(45deg) scale(0.8)' }} />router that knew the answers</span>
      <span><i className="mr-key-hollow" style={{ color: 'white' }} />cheapest point at the target (white dashed line)</span>
    </p>
    <FlowControls>
      <FlowSlider name="cost ratio r = cₛ / cₗ" value={ratio} min={0.02} max={0.5} step={0.02} onChange={v => setRatio(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
      <FlowSlider name="quality target" value={target} min={0.7} max={0.9} step={0.01} onChange={v => setTarget(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {`Cheapest way to reach quality ${target.toFixed(2)}: `}
      {[['cascade', best.cascade, p => ` (τ = ${minus(p.tau.toFixed(1))})`], ['learned router', best.learned, p => ` (θ = ${p.theta.toFixed(2)})`], ['rules', best.rules, () => ''], ['random mix', best.random, () => '']]
        .map(([name, p, extra], i) => <span key={name}>{i ? '; ' : ''}{`${name} `}{p ? <><strong>{fmt(p.cost)}</strong>{extra(p)}</> : <strong>not reachable</strong>}</span>)}
      {'. A router that knew the answers would reach '}<strong>{fmt(oracle.quality, 3)}</strong>{' at cost '}<strong>{fmt(oracle.cost)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}
