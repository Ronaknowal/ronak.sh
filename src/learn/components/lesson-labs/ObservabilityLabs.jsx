import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { BASELINE, Drawing, ENGINE, ERROR, ESTIMATE, EVAL, EXACT, GATEWAY, GRID, INK, Key, MUTED, RULE, SLOW, TODAY, fixed, pct, thousands } from './ObservabilityShared.jsx';
import {
  BURN, BURN_RULES, DRIFT, HORIZON, LAYOUTS, SAMPLING, TTFT_SAMPLES, budgetUsed, bucketCounts, burnAlerts, burnSeries, driftCounts,
  estimateQuantile, exactQuantile, expectedShare, gbPerDay, headKeeps, naiveKl, psi, psiParts, scaled, tailKeeps,
} from '../../data/llm-observability-models.js';
import { SAMPLED_TRACES } from '../../data/llm-observability-data.js';

/* Lab 1: a percentile estimated from histogram buckets, against the exact sample percentile. */
export const HIST_SIZES = [50, 100, 150, 200, 300, 400, 500, 750, 1000, 1250, 1500, 2000];
const LAYOUT_OPTIONS = [['client default', 'client default'], ['OTel GenAI TTFT', 'OTel GenAI'], ['fitted to this service', 'fitted']];
const QUANTILES = [[0.5, 'p50'], [0.95, 'p95'], [0.99, 'p99']];

export function ObsHistogramLab() {
  const [layout, setLayout] = useState('OTel GenAI TTFT');
  const [q, setQ] = useState(0.95);
  const [sizeIndex, setSizeIndex] = useState(HIST_SIZES.length - 1);
  const n = HIST_SIZES[sizeIndex];
  const s = useMemo(() => {
    const xs = TTFT_SAMPLES.slice(0, n), bounds = LAYOUTS[layout];
    const cum = bucketCounts(xs, bounds);
    const est = estimateQuantile(q, bounds, cum);
    const exact = exactQuantile(xs, q);
    const sorted = [...xs].sort((a, b) => a - b);
    const slo = cum[bounds.indexOf(1)];
    return { xs, bounds, cum, est, exact, sorted, slo };
  }, [layout, q, n]);
  const rank = q * n;
  const rankText = Number.isInteger(rank) ? thousands(rank) : rank.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const b = s.est.bucket, lower = b > 0 ? s.bounds[b - 1] : 0, upper = s.bounds[b];
  const inside = s.cum[b] - (b > 0 ? s.cum[b - 1] : 0);
  const err = s.est.value - s.exact;
  const label = QUANTILES.find(([v]) => v === q)[1];
  return <FlowLab id="histogram-lab" label="Percentile from histogram buckets">
    <Drawing mechanism="histogram-quantile" label={`Cumulative counts of ${n} TTFT samples, bucket layout ${layout}, ${label}`} width={720} height={310} narrow={{ width: 360, height: 300 }}>
      {small => {
        const x0 = small ? 44 : 70, x1 = small ? 350 : 705, yb = small ? 236 : 246, yt = 24, xMax = 3;
        const sx = v => x0 + Math.min(v, xMax) / xMax * (x1 - x0), sy = c => yb - c / n * (yb - yt);
        const cdf = ['M', sx(0), sy(0)];
        s.sorted.forEach((v, i) => { if (v <= xMax) cdf.push('H', sx(v), 'V', sy(i + 1)); });
        cdf.push('H', x1);
        const pts = [[0, 0]];
        s.bounds.forEach((bd, i) => { if (bd !== null) pts.push([bd, s.cum[i]]); });
        let estPath = `M${sx(0)} ${sy(0)}`;
        for (let i = 1; i < pts.length; i += 1) {
          const [a, ca] = pts[i - 1], [c, cc] = pts[i];
          if (a >= xMax) break;
          if (c <= xMax) estPath += ` L${sx(c)} ${sy(cc)}`;
          else estPath += ` L${sx(xMax)} ${sy(ca + (cc - ca) * (xMax - a) / (c - a))}`;
        }
        const ry = sy(rank);
        const ticks = small ? [0, 1, 2, 3] : [0, 0.5, 1, 1.5, 2, 2.5, 3];
        return <g>
          {ticks.map(t => <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={yb} y2={yb + 22} stroke={MUTED} />
            <text x={sx(t)} y={yb + 40} textAnchor="middle" fill={MUTED}>{`${t} s`}</text>
          </g>)}
          {s.bounds.map((bd, i) => (bd !== null && bd <= xMax ? <line key={i} x1={sx(bd)} x2={sx(bd)} y1={yb} y2={yb + 14} stroke={ESTIMATE} strokeWidth="2" /> : null))}
          <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={RULE} />
          <line x1={sx(1)} x2={sx(1)} y1={yt} y2={yb} stroke={ERROR} strokeWidth="1.5" strokeDasharray="6 4" />
          <text x={sx(1) + 6} y={yb - 10} fill={ERROR}>SLO 1 s</text>
          <text x={x0 - 8} y={sy(0) + 5} textAnchor="end" fill={MUTED}>0</text>
          <text x={x0 - 8} y={sy(n) + 5} textAnchor="end" fill={MUTED}>{thousands(n)}</text>
          <path d={cdf.join(' ')} fill="none" stroke={EXACT} strokeWidth="2" />
          <path d={estPath} fill="none" stroke={ESTIMATE} strokeWidth="2.5" />
          {pts.filter(([v]) => v <= xMax && v > 0).map(([v, c]) => <circle key={v} cx={sx(v)} cy={sy(c)} r="3.5" fill={ESTIMATE} />)}
          <line x1={x0} x2={x1} y1={ry} y2={ry} stroke="white" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x={x1} y={ry + 27} textAnchor="end" fill={INK}>{`rank ${label === 'p50' ? '0.5' : label === 'p95' ? '0.95' : '0.99'} × ${thousands(n)} = ${rankText}`}</text>
          <circle cx={sx(s.exact)} cy={ry} r="7" fill="none" stroke={EXACT} strokeWidth="3" />
          <circle cx={sx(s.est.value)} cy={ry} r="5" fill={ESTIMATE} stroke="white" strokeWidth="1.5" />
        </g>;
      }}
    </Drawing>
    <Key items={[[EXACT, 'exact: every sample', 'line'], [ESTIMATE, 'buckets: straight lines between bounds', 'line'], ['white', 'rank q·N', 'dash'], [ERROR, 'SLO bound', 'dash']]} />
    <FlowControls>
      <FlowChoice label="buckets" options={LAYOUT_OPTIONS} value={layout} onChange={setLayout} />
      <FlowChoice label="percentile" options={QUANTILES} value={q} onChange={setQ} />
      <FlowSlider name="samples" value={sizeIndex} min={0} max={HIST_SIZES.length - 1} step={1} onChange={v => setSizeIndex(Math.round(v))} format={v => thousands(HIST_SIZES[Math.round(v)])} />
    </FlowControls>
    <FlowReadout>
      {`${label} from the buckets: `}<strong>{`${fixed(s.est.value)} s`}</strong>{`; exact ${label} of the ${thousands(n)} samples: `}<strong>{`${fixed(s.exact)} s`}</strong>{`; error ${err >= 0 ? '+' : '−'}${Math.abs(err).toFixed(3)} s (${err >= 0 ? '+' : '−'}${Math.abs(100 * err / s.exact).toFixed(0)}%). `}
      {s.est.inInf
        ? `Rank ${rankText} falls in the +Inf bucket, so the estimate is the highest finite bound, ${lower} s.`
        : `Rank ${rankText} falls in the bucket from ${lower} s to ${upper} s, which holds ${thousands(inside)} request${inside === 1 ? '' : 's'}; the estimate assumes they are spread evenly across it.`}
      {` Share at or below the 1 s SLO, read from the le="1.0" bucket: ${thousands(s.slo)}/${thousands(n)} = ${(s.slo / n).toFixed(4)}.`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: head versus tail sampling on a stream of traces. */
export function ObsSamplingLab() {
  const [policy, setPolicy] = useState('head');
  const [rate, setRate] = useState(0.05);
  const keep = policy === 'head' ? headKeeps : tailKeeps;
  const kept = SAMPLED_TRACES.map(t => keep(t, rate));
  const errors = SAMPLED_TRACES.filter(t => t[0]).length, slow = SAMPLED_TRACES.filter(t => !t[0] && t[1]).length;
  const keptErrors = SAMPLED_TRACES.filter((t, i) => t[0] && kept[i]).length;
  const keptSlow = SAMPLED_TRACES.filter((t, i) => !t[0] && t[1] && kept[i]).length;
  const share = expectedShare(policy, rate);
  return <FlowLab id="sampling-lab" label="Head and tail sampling of traces">
    <Drawing mechanism="trace-sampling" label={`400 traces, ${policy} sampling at ${pct(rate)}; filled traces are kept`} width={720} height={196} narrow={{ width: 360, height: 368 }}>
      {small => {
        const cols = small ? 20 : 40, cell = 17.6, ox = small ? 4 : 8, oy = 10;
        return <g>
          {SAMPLED_TRACES.map((t, i) => {
            const tone = t[0] ? ERROR : t[1] ? SLOW : MUTED;
            const x = ox + (i % cols) * cell + cell / 2, y = oy + Math.floor(i / cols) * cell + cell / 2;
            return kept[i]
              ? <circle key={i} cx={x} cy={y} r="6.5" fill={tone} stroke="white" strokeWidth="1.2" />
              : <circle key={i} cx={x} cy={y} r="5.5" fill="none" stroke={tone} strokeWidth="1.2" opacity={t[0] || t[1] ? 0.9 : 0.4} />;
          })}
        </g>;
      }}
    </Drawing>
    <Key items={[[ERROR, `error (${errors})`], [SLOW, `slower than 8 s (${slow})`], [MUTED, 'ordinary'], [MUTED, 'hollow: dropped', 'hollow']]} />
    <FlowControls>
      <FlowChoice label="policy" options={[['head', 'head'], ['tail', 'tail: errors + slow + rate']]} value={policy} onChange={setPolicy} />
      <FlowSlider name="sampling rate" value={rate} min={0} max={0.2} step={0.005} onChange={v => setRate(Math.round(v * 1000) / 1000)} format={v => pct(v)} />
    </FlowControls>
    <FlowReadout>
      {'Kept '}<strong>{`${kept.filter(Boolean).length} of 400`}</strong>{` traces shown, including ${keptErrors} of ${errors} errors and ${keptSlow} of ${slow} slow traces. Over the whole stream this policy keeps about `}<strong>{pct(share, 2)}</strong>{` of traces: at 1,000 requests a second, `}<strong>{`${gbPerDay(1000, share).toFixed(1)} GB`}</strong>{` of spans a day, against ${gbPerDay(1000, 1).toFixed(1)} GB for keeping everything.`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: has today's answer-length distribution drifted from the baseline? */
const ALPHA_OPTIONS = [[0.1, 'α = 0.1'], [0.5, 'α = 0.5'], [2, 'α = 2']];
const BIN_TICKS = [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000+']];

export function ObsDriftLab() {
  const [scale, setScale] = useState(1.2);
  const [alpha, setAlpha] = useState(0.5);
  const s = useMemo(() => {
    const today = driftCounts(scaled(DRIFT.today, scale));
    const base = DRIFT.base;
    const nt = today.reduce((a, b) => a + b, 0), nb = base.reduce((a, b) => a + b, 0);
    return {
      today, base, q: today.map(k => k / nt), p: base.map(k => k / nb), parts: psiParts(today, base, alpha), value: psi(today, base, alpha),
      k6: naiveKl(today, base, 1e-6), k12: naiveKl(today, base, 1e-12), orphan: today.reduce((a, k, i) => a + (base[i] === 0 ? k : 0), 0),
    };
  }, [scale, alpha]);
  const limit = DRIFT.limits[alpha === 2 ? '2.0' : String(alpha)];
  const maxP = Math.max(0.25, ...s.q, ...s.p);
  const maxPart = Math.max(0.02, ...s.parts);
  return <FlowLab id="drift-lab" label="Drift between baseline and today's answer lengths">
    <Drawing mechanism="drift-histograms" label={`Share of answers per 50-token bin, baseline and today scaled by ${scale.toFixed(2)}`} width={720} height={232} narrow={{ width: 360, height: 232 }}>
      {small => {
        const x0 = small ? 40 : 56, x1 = small ? 352 : 705, yb = 180, yt = 16, w = (x1 - x0) / 21;
        const sy = v => yb - v / maxP * (yb - yt);
        return <g>
          {[0, 0.1, 0.2].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={x0 - 6} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v.toFixed(1)}</text>
          </g>)}
          {s.p.map((p, i) => <rect key={`b${i}`} x={x0 + i * w + 1} y={sy(p)} width={w - 2} height={yb - sy(p)} fill="none" stroke={BASELINE} strokeWidth="2" />)}
          {s.q.map((q, i) => <rect key={`t${i}`} x={x0 + i * w + w * 0.28} y={sy(q)} width={w * 0.44} height={yb - sy(q)} fill={TODAY} fillOpacity="0.85" />)}
          {s.base.map((k, i) => (k === 0 ? <text key={`z${i}`} x={x0 + (i + 0.5) * w} y={Math.min(yb - 8, sy(s.q[i]) - 8)} textAnchor="middle" fill={ERROR} className="obs-strong">0</text> : null))}
          <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={RULE} />
          {BIN_TICKS.map(([v, t]) => <text key={v} x={v === 1000 ? x1 : x0 + v / 50 * w} y={yb + 20} textAnchor={v === 0 ? 'start' : v === 1000 ? 'end' : 'middle'} fill={MUTED}>{t}</text>)}
          <text x={x1} y={yb + 42} textAnchor="end" fill={MUTED}>{small ? 'answer length, tokens' : 'answer length in tokens (50-token bins); bar height: share of answers'}</text>
        </g>;
      }}
    </Drawing>
    <Drawing mechanism="drift-contributions" label={`Each bin's contribution to PSI, alpha ${alpha}`} width={720} height={170} narrow={{ width: 360, height: 144 }}>
      {small => {
        const x0 = small ? 40 : 56, x1 = small ? 352 : 705, yb = small ? 96 : 120, yt = 28, w = (x1 - x0) / 21;
        const sy = v => yb - v / maxPart * (yb - yt);
        return <g>
          <text x={x0} y={16} fill={MUTED}>{`tallest bar ${s.parts.reduce((a, b) => Math.max(a, b), 0).toFixed(3)}`}</text>
          {s.parts.map((v, i) => <rect key={i} x={x0 + i * w + 2} y={sy(v)} width={w - 4} height={Math.max(0.5, yb - sy(v))} fill={ENGINE} fillOpacity="0.85" />)}
          <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={RULE} />
          {BIN_TICKS.map(([v, t]) => <text key={v} x={v === 1000 ? x1 : x0 + v / 50 * w} y={yb + 20} textAnchor={v === 0 ? 'start' : v === 1000 ? 'end' : 'middle'} fill={MUTED}>{t}</text>)}
          <text x={x1} y={yb + 42} textAnchor="end" fill={MUTED}>{small ? '(q − p) ln(q / p) per bin' : 'each bin’s term (q − p) ln(q / p), after smoothing'}</text>
        </g>;
      }}
    </Drawing>
    <Key items={[[BASELINE, 'baseline week, 1,000 answers', 'hollow'], [TODAY, "today, 500 answers", 'box'], [ENGINE, 'PSI term', 'box'], [ERROR, '0: empty baseline bin', 'dot']]} />
    <FlowControls>
      <FlowSlider name="today's lengths × " value={scale} min={0.7} max={1.6} step={0.05} onChange={v => setScale(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
      <FlowChoice label="smoothing" options={ALPHA_OPTIONS} value={alpha} onChange={setAlpha} />
    </FlowControls>
    <FlowReadout>
      {'PSI '}<strong>{s.value.toFixed(4)}</strong>{` against a threshold of ${limit.toFixed(4)} for α = ${alpha}: `}<strong>{s.value > limit ? 'alarm' : 'no alarm'}</strong>{`. Today has ${s.orphan} answer${s.orphan === 1 ? '' : 's'} in bins where the baseline has none. Unsmoothed KL with ε added to empty baseline bins: ${s.k6.toFixed(4)} for ε = 10⁻⁶, ${s.k12.toFixed(4)} for ε = 10⁻¹².`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 4: multiwindow burn-rate alerts during one incident. */
export const BURN_SHARES = [0.02, 0.03, 0.05, 0.08, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1];
export const BURN_DURATIONS = [5, 10, 20, 30, 60, 90, 120, 180, 240, 360, 480, 720, 1080, 1440, 2160, 2880];
const START = 600;
const LONG_HUE = [GATEWAY, ENGINE, EVAL];
const fmtDuration = m => (m < 60 ? `${m} min` : m % 60 === 0 ? `${m / 60} h` : `${(m / 60).toFixed(1)} h`);

export function ObsBurnLab() {
  const [shareIndex, setShareIndex] = useState(4);
  const [durIndex, setDurIndex] = useState(9);
  const share = BURN_SHARES[shareIndex], length = BURN_DURATIONS[durIndex];
  const s = useMemo(() => ({
    series: BURN_RULES.map(r => burnSeries(START, length, share, r.long)),
    alerts: burnAlerts(START, length, share),
  }), [share, length]);
  return <FlowLab id="burn-lab" label="Burn-rate alerts during an incident">
    <Drawing mechanism="burn-rate" label={`Burn rates over three days for an incident with ${pct(share, 0)} bad requests lasting ${fmtDuration(length)}`} width={720} height={380} narrow={{ width: 360, height: 386 }}>
      {small => {
        const x0 = small ? 44 : 60, x1 = small ? 350 : 705, yt = 20, yb = small ? 210 : 200;
        const sx = m => x0 + m / HORIZON * (x1 - x0);
        const lo = Math.log10(0.1), hi = Math.log10(200);
        const sy = v => yb - (Math.log10(Math.max(0.1, Math.min(200, v))) - lo) / (hi - lo) * (yb - yt);
        const lane0 = yb + 64, laneH = 44;
        return <g>
          <rect x={sx(START)} y={yt} width={Math.max(2, sx(Math.min(HORIZON, START + length)) - sx(START))} height={yb - yt} fill={ERROR} fillOpacity="0.14" />
          {[0.1, 1, 10, 100].map(v => <g key={v}>
            <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={x0 - 6} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {BURN_RULES.map((r, k) => <g key={r.name}>
            <line x1={x0} x2={x1} y1={sy(r.rate)} y2={sy(r.rate)} stroke={LONG_HUE[k]} strokeWidth="1.5" strokeDasharray="6 5" />
          </g>)}
          {s.series.map((ser, k) => {
            let d = '';
            for (let m = 0; m < HORIZON; m += 5) d += `${m ? 'L' : 'M'}${sx(m).toFixed(1)} ${sy(ser[m]).toFixed(1)}`;
            return <path key={k} d={d} fill="none" stroke={LONG_HUE[k]} strokeWidth="2.2" />;
          })}
          {BURN_RULES.map((r, k) => <text key={r.name} x={x0 + 6} y={k === 0 ? sy(r.rate) - 6 : sy(r.rate) + 17} fill={LONG_HUE[k]}>{`${r.rate}`}</text>)}
          <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={RULE} />
          {[0, 24, 48, 72].map(h => <text key={h} x={sx(h * 60)} y={yb + 20} textAnchor={h === 0 ? 'start' : h === 72 ? 'end' : 'middle'} fill={MUTED}>{`${h} h`}</text>)}
          {s.alerts.map((a, k) => {
            const y = lane0 + k * laneH;
            return <g key={a.name}>
              <line x1={x0} x2={x1} y1={y} y2={y} stroke={GRID} />
              {a.span && <rect x={sx(a.span[0])} y={y - 7} width={Math.max(3, sx(a.span[1]) - sx(a.span[0]))} height={14} fill={k < 2 ? ERROR : SLOW} />}
              <text x={x0} y={y - 12} fill={MUTED}>{a.name}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <Key items={[[GATEWAY, '1 h burn rate', 'line'], [ENGINE, '6 h', 'line'], [EVAL, '3 d', 'line'], [MUTED, 'dashed: thresholds 14.4, 6, 1', 'dash'], [ERROR, 'incident; page firing', 'box'], [SLOW, 'ticket firing', 'box']]} />
    <FlowControls>
      <FlowSlider name="bad share during the incident" value={shareIndex} min={0} max={BURN_SHARES.length - 1} step={1} onChange={v => setShareIndex(Math.round(v))} format={v => pct(BURN_SHARES[Math.round(v)], 0)} />
      <FlowSlider name="duration" value={durIndex} min={0} max={BURN_DURATIONS.length - 1} step={1} onChange={v => setDurIndex(Math.round(v))} format={v => fmtDuration(BURN_DURATIONS[Math.round(v)])} />
    </FlowControls>
    <FlowReadout>
      {`Burn rate during the incident: ${(share / BURN.budget).toFixed(0)}; it uses `}<strong>{pct(budgetUsed(length, share), 2)}</strong>{' of the 30-day budget. '}
      {'Alerts: '}{s.alerts.map(a => `${a.name} ${a.span ? `fires ${fmtDuration(a.span[0] - START)} after the start, clears ${fmtDuration(a.span[1] - START)} after it` : 'does not fire'}`).join('; ')}{'.'}
    </FlowReadout>
  </FlowLab>;
}
