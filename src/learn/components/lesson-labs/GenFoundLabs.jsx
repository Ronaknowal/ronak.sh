import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { GENFOUND_DATA } from '../../data/genfound-data.js';
import { evaluateModel, forwardKl, mixturePdf, normalLogpdf, normalise, reverseKl, ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS } from '../../data/genfound-model.js';
import { areaPath, curvePath, Drawing, GRID, HELD, INK, MinutesAxis, MISS, MODEL, MUTED, num, REVERSE, ROUTE_HUE, RULE, SAMPLE, scale, TRUTH, VALUE } from './GenFoundShared.jsx';

const truePdf = x => mixturePdf(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS);
const held = GENFOUND_DATA.heldOut;
const count = (share, n = 80) => Math.round(share * n);

/** Density, generated samples and held-out times for one model on one minutes axis. */
function ModelPicture({ model, lo, hi, label, mechanism }) {
  const inReal = model.samples.map(s => held.some((r, i) => Math.abs(s.x - r) <= model.realRadius[i]));
  const covered = held.map(r => model.samples.some((s, i) => Math.abs(r - s.x) <= model.generatedRadius[i]));
  const pdf = x => Math.exp(model.logp(x));
  return <Drawing mechanism={mechanism} label={label} width={720} height={350} narrow={{ width: 360, height: 360 }}>
    {small => {
      const left = small ? 44 : 60, right = small ? 345 : 700;
      const X = scale(lo, hi, left, right);
      const top = 34, base = 160;
      const peak = Math.max(0.07, ...Array.from({ length: 200 }, (_, i) => pdf(lo + (hi - lo) * i / 199)));
      const Y = scale(0, Math.min(peak, 0.5) * 1.05, base, top);
      const clip = v => Math.max(top, Y(v));
      const binW = small ? 2 : 1;
      const stacks = {};
      const dotsY = small ? 262 : 258;
      const counts = {};
      model.samples.forEach(sm => { if (sm.x >= lo && sm.x <= hi) { const b = Math.floor((sm.x - lo) / binW); counts[b] = (counts[b] || 0) + 1; } });
      const tallest = Math.max(1, ...Object.values(counts));
      const step = Math.min(small ? 7 : 6.5, (dotsY - base - 34) / tallest);
      const below = model.samples.filter(s => s.x < lo).length, above = model.samples.filter(s => s.x > hi).length;
      const ticks = [];
      for (let t = Math.ceil(lo / 10) * 10; t <= hi; t += small ? 20 : 10) ticks.push(t);
      return <g>
        <text x={left - 8} y={18} fill={MUTED}>density (per minute)</text>
        <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
        <line x1={left} x2={right} y1={Y(0.05)} y2={Y(0.05)} stroke={GRID} />
        <text x={left - 8} y={Y(0.05) + 5} textAnchor="end" fill={MUTED}>0.05</text>
        <text x={left - 8} y={base + 5} textAnchor="end" fill={MUTED}>0</text>
        <path d={areaPath(x => Math.min(pdf(x), 1), lo, hi, X, v => clip(v), base, 300)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="2" />
        <path d={curvePath(truePdf, lo, hi, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
        <text x={left} y={base + 22} fill={MUTED}>{small ? 'samples (80)' : '80 generated samples, one dot each'}</text>
        {model.samples.map((s, i) => {
          if (s.x < lo || s.x > hi) return null;
          const b = Math.floor((s.x - lo) / binW);
          const h = stacks[b] || 0; stacks[b] = h + 1;
          const cx = X(lo + (b + 0.5) * binW), cy = dotsY - h * step;
          return <g key={i}>
            <circle cx={cx} cy={cy} r={Math.min(small ? 3 : 2.8, step * 0.45)} fill={SAMPLE} />
            {!inReal[i] && <circle cx={cx} cy={cy} r={Math.min(small ? 5.2 : 4.8, step * 0.75)} fill="none" stroke={MISS} strokeWidth="1.5" />}
          </g>;
        })}
        {below > 0 && <text x={left} y={dotsY - 30} fill={SAMPLE}>{`← ${below}`}</text>}
        {above > 0 && <text x={right} y={dotsY - 30} textAnchor="end" fill={SAMPLE}>{`${above} →`}</text>}
        <line x1={left} x2={right} y1={dotsY + 6} y2={dotsY + 6} stroke={RULE} />
        {held.map((r, i) => <line key={i} x1={X(r)} x2={X(r)} y1={dotsY + 16} y2={dotsY + 34} stroke={covered[i] ? HELD : MISS} strokeWidth={covered[i] ? 1.3 : 2.4} />)}
        <MinutesAxis X={X} y={dotsY + 40} ticks={ticks} label={null} />
        <text x={right} y={dotsY + 86} textAnchor="end" fill={MUTED}>{small ? 'held-out ticks; minutes' : 'held-out times as ticks; commute time (minutes)'}</text>
      </g>;
    }}
  </Drawing>;
}

function Key() {
  return <p className="gf-key">
    <span style={{ color: TRUTH }}><i className="gf-key-dash" />commute distribution</span>
    <span><i className="gf-key-bar" style={{ background: MODEL }} />model density</span>
    <span><i style={{ background: SAMPLE }} />generated sample</span>
    <span style={{ color: MISS }}><i className="gf-key-ring" />sample away from real times</span>
    <span><i className="gf-key-tick" style={{ background: HELD }} />held-out time</span>
    <span><i className="gf-key-tick" style={{ background: MISS }} />held-out time no sample reaches</span>
  </p>;
}

const pct = w => `${Math.round(100 * w)}%`;
const fixed = (x, d = 3) => x.toFixed(d).replace('-', '−');

/* Lab 1: mixture weights against held-out likelihood, fidelity and coverage. */
export function GfWeightsLab() {
  const [raw, setRaw] = useState([0.5, 0.3, 0.2]);
  const weights = normalise(raw);
  const model = useMemo(() => evaluateModel(weights), [weights.join(',')]);
  const set = k => v => setRaw(r => r.map((x, i) => (i === k ? v : x)));
  const allZero = raw.every(v => v === 0);
  return <FlowLab id="weights-lab" label="Mixture weights against held-out likelihood, fidelity and coverage">
    <ModelPicture model={model} lo={0} hi={80} mechanism="weights-picture" label={`Model with weights bike ${pct(weights[0])}, bus ${pct(weights[1])}, train ${pct(weights[2])}: density, 80 samples and held-out times`} />
    <FlowControls>
      {ROUTES.map((r, k) => <FlowSlider key={r} name={`${r} weight`} value={raw[k]} min={0} max={1} step={0.05} onChange={set(k)} format={v => v.toFixed(2)} />)}
    </FlowControls>
    <FlowReadout>
      {allZero ? 'All three sliders are at zero, so the weights fall back to equal shares. ' : ''}
      {'Weights after scaling to sum 1: '}<strong>{ROUTES.map((r, k) => `${r} ${pct(weights[k])}`).join(', ')}</strong>
      {'. Held-out log-likelihood '}<strong>{fixed(model.heldOutLogLik)}</strong>{' nats per time. Fidelity: '}<strong>{`${count(model.fidelity)} of 80`}</strong>
      {' samples land among real times. Coverage: '}<strong>{`${count(model.coverage)} of 80`}</strong>{' held-out times have a sample nearby.'}
    </FlowReadout>
    <Key />
  </FlowLab>;
}

/* Lab 2: one spread factor for all three routes; the trade-off curves. */
const SPREADS = Array.from({ length: 56 }, (_, i) => Number((0.25 + 0.05 * i).toFixed(2)));
let spreadCurve = null;
const getSpreadCurve = () => {
  if (!spreadCurve) spreadCurve = SPREADS.map(s => { const m = evaluateModel(TRUE_WEIGHTS, s); return { s, ll: m.heldOutLogLik, fid: m.fidelity, cov: m.coverage }; });
  return spreadCurve;
};

export function GfSpreadLab() {
  const [spread, setSpread] = useState(1);
  const model = useMemo(() => evaluateModel(TRUE_WEIGHTS, spread), [spread]);
  const curve = getSpreadCurve();
  const best = curve.reduce((a, b) => (b.ll > a.ll ? b : a));
  return <FlowLab id="spread-lab" label="One spread factor for all routes against held-out likelihood, fidelity and coverage">
    <ModelPicture model={model} lo={-10} hi={100} mechanism="spread-picture" label={`Model with every route's spread multiplied by ${spread.toFixed(2)}`} />
    <FlowControls>
      <FlowSlider name="spread factor" value={spread} min={0.25} max={3} step={0.05} onChange={setSpread} format={v => `× ${v.toFixed(2)}`} />
    </FlowControls>
    <FlowReadout>
      {'Route spreads '}<strong>{TRUE_SDS.map(s => num(s * spread, 2)).join(', ')}</strong>{' minutes. Held-out log-likelihood '}<strong>{fixed(model.heldOutLogLik)}</strong>
      {' nats per time; fidelity '}<strong>{`${count(model.fidelity)} of 80`}</strong>{'; coverage '}<strong>{`${count(model.coverage)} of 80`}</strong>{'. The amber ring on the lower curve marks the best held-out score, at a factor of '}<strong>{best.s.toFixed(2)}</strong>{'.'}
    </FlowReadout>
    <Drawing mechanism="spread-curves" label={`Fidelity, coverage and held-out log-likelihood for spread factors 0.25 to 3; marker at ${spread.toFixed(2)}`} width={720} height={430} narrow={{ width: 360, height: 450 }}>
      {small => {
        const left = small ? 56 : 70, right = small ? 340 : 690;
        const S = scale(0.25, 3, left, right);
        const top1 = 42, base1 = 170, top2 = small ? 240 : 236, base2 = small ? 384 : 372;
        const Y1 = scale(0, 1, base1, top1);
        const Y2 = scale(-8, -3.5, base2, top2);
        const line = (key, Y, tone, dash) => <polyline points={curve.map(c => `${S(c.s)},${Y(c[key])}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dash} />;
        const ticks = [0.25, 1, 2, 3];
        const labelX = spread < 1.7 ? S(2.4) : S(1.0);
        return <g>
          <line x1={S(spread)} x2={S(spread)} y1={top1} y2={base1} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1={S(spread)} x2={S(spread)} y1={top2} y2={base2} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={left - 10} y={20} fill={MUTED}>share of 80</text>
          {[0, 0.5, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y1(v)} y2={Y1(v)} stroke={GRID} />
            <text x={left - 8} y={Y1(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {line('fid', Y1, SAMPLE)}
          {line('cov', Y1, HELD, '7 5')}
          <text x={left - 10} y={top2 - 14} fill={MUTED}>held-out log-likelihood (nats)</text>
          {[-8, -6, -4].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y2(v)} y2={Y2(v)} stroke={GRID} />
            <text x={left - 8} y={Y2(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <polyline points={curve.filter(c => c.ll >= -8).map(c => `${S(c.s)},${Y2(c.ll)}`).join(' ')} fill="none" stroke={MODEL} strokeWidth="2.5" />
          <circle cx={S(best.s)} cy={Y2(best.ll)} r="4" fill="none" stroke={VALUE} strokeWidth="2" />
          <circle cx={S(spread)} cy={Y1(model.fidelity)} r="5.5" fill={SAMPLE} stroke="white" strokeWidth="2" />
          <circle cx={S(spread)} cy={Y1(model.coverage)} r="5.5" fill={HELD} stroke={SAMPLE} strokeWidth="2" />
          {model.heldOutLogLik >= -8
            ? <circle cx={S(spread)} cy={Y2(model.heldOutLogLik)} r="5.5" fill={MODEL} stroke="white" strokeWidth="2" />
            : <g>
              <path d={`M${S(spread) - 7} ${base2 - 14}L${S(spread) + 7} ${base2 - 14}L${S(spread)} ${base2 - 2}Z`} fill={MODEL} stroke="white" strokeWidth="1.5" />
              <text x={right} y={base2 - 10} textAnchor="end" fill={MODEL}>{`${fixed(model.heldOutLogLik, 2)}, below the chart`}</text>
            </g>}
          <line x1={left} x2={right} y1={base2} y2={base2} stroke={RULE} />
          <text x={labelX} y={Y1(0.7)} textAnchor="middle" fill={SAMPLE}>fidelity</text>
          <text x={labelX} y={Y1(0.52)} textAnchor="middle" fill={HELD}>coverage</text>
          {ticks.map(t => <text key={t} x={t === 0.25 ? S(t) + 2 : S(t)} y={base2 + 21} textAnchor={t === 0.25 ? 'start' : 'middle'} fill={MUTED}>{`× ${t}`}</text>)}
          <text x={right} y={base2 + 43} textAnchor="end" fill={MUTED}>spread factor</text>
        </g>;
      }}
    </Drawing>
  </FlowLab>;
}

/* Lab 3: one normal against the three-route distribution under two objectives. */
const MU_RANGE = [5, 60], SD_RANGE = [1.5, 25];
const OPTIMA = {
  forward: { mu: 29.6, sd: 13.702, label: 'forward-KL best' },
  reverse: { mu: 33.732, sd: 11.058, label: 'reverse-KL best' },
  local: { mu: 18.3, sd: 3.345, label: 'bike-only fit' },
};
let mapCache = null;
function klMaps() {
  if (mapCache) return mapCache;
  const nm = 45, ns = 38, cells = [];
  for (let i = 0; i < nm; i += 1) for (let j = 0; j < ns; j += 1) {
    const mu = MU_RANGE[0] + (MU_RANGE[1] - MU_RANGE[0]) * (i + 0.5) / nm;
    const sd = SD_RANGE[0] + (SD_RANGE[1] - SD_RANGE[0]) * (j + 0.5) / ns;
    cells.push({ i, j, f: forwardKl(mu, sd), r: reverseKl(mu, sd) });
  }
  mapCache = { nm, ns, cells };
  return mapCache;
}
const shade = v => {
  const t = Math.min(1, Math.max(0, (Math.log10(v) - Math.log10(0.3)) / (Math.log10(4) - Math.log10(0.3))));
  const a = [243, 212, 143], b = [28, 30, 38];
  return `rgb(${a.map((c, k) => Math.round(c + (b[k] - c) * t)).join(',')})`;
};

export function GfObjectivesLab() {
  const [mu, setMu] = useState(OPTIMA.forward.mu);
  const [sd, setSd] = useState(OPTIMA.forward.sd);
  const [preset, setPreset] = useState('forward');
  const fwd = forwardKl(mu, sd), rev = reverseKl(mu, sd);
  const maps = useMemo(klMaps, []);
  const choose = key => { setPreset(key); setMu(OPTIMA[key].mu); setSd(OPTIMA[key].sd); };
  const q = x => Math.exp(normalLogpdf(x, mu, sd));
  const peakQ = 1 / (sd * Math.sqrt(2 * Math.PI));
  return <FlowLab id="objectives-lab" label="One normal fitted to the commute distribution under forward and reverse KL">
    <Drawing mechanism="objectives-picture" label={`Commute density and a normal with mean ${mu} and spread ${sd} minutes`} width={720} height={240} narrow={{ width: 360, height: 250 }}>
      {small => {
        const left = small ? 44 : 60, right = small ? 345 : 700;
        const X = scale(-10, 80, left, right);
        const top = 30, base = 180;
        const Y = scale(0, 0.14, base, top);
        const clip = v => Math.max(top, Y(v));
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>density (per minute)</text>
          {[0.05, 0.1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={areaPath(q, -10, 80, X, clip, base, 300)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="2" />
          <path d={curvePath(truePdf, -10, 80, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <MinutesAxis X={X} y={base} ticks={small ? [0, 20, 40, 60, 80] : [0, 10, 20, 30, 40, 50, 60, 70, 80]} label={small ? 'minutes' : 'commute time (minutes)'} />
          {peakQ > 0.14 && <text x={right} y={18} textAnchor="end" fill={MODEL}>{`peak ${num(peakQ, 3)}: cut off`}</text>}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="mean of the normal" value={mu} min={MU_RANGE[0]} max={MU_RANGE[1]} step={0.1} onChange={v => { setMu(v); setPreset(null); }} format={v => `${v.toFixed(1)} min`} />
      <FlowSlider name="spread of the normal" value={sd} min={SD_RANGE[0]} max={SD_RANGE[1]} step={0.1} onChange={v => { setSd(v); setPreset(null); }} format={v => `${v.toFixed(1)} min`} />
      <label className="gf-select">
        <span>jump to a best fit</span>
        <select value={preset ?? ''} onChange={event => event.target.value && choose(event.target.value)}>
          <option value="">(slider values)</option>
          {Object.entries(OPTIMA).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
        </select>
      </label>
    </FlowControls>
    <Drawing mechanism="objective-maps" label={`Forward and reverse KL over mean and spread; current point mean ${mu}, spread ${sd}`} width={720} height={330} narrow={{ width: 360, height: 240 }}>
      {small => {
        const pw = small ? 128 : 280, ph = small ? 128 : 220;
        const panels = [['f', 'forward KL(p ‖ q)', 'forward'], ['r', 'reverse KL(q ‖ p)', 'reverse']];
        return <g>
          {panels.map(([key, title, which], pi) => {
            const ox = small ? 34 + pi * 176 : 70 + pi * 340, oy = 40;
            const M = scale(MU_RANGE[0], MU_RANGE[1], ox, ox + pw);
            const Sd = scale(SD_RANGE[0], SD_RANGE[1], oy + ph, oy);
            const cw = pw / maps.nm, ch = ph / maps.ns;
            const marks = which === 'forward' ? [OPTIMA.forward] : [OPTIMA.reverse, OPTIMA.local];
            return <g key={key}>
              <text x={ox} y={oy - 12} fill={INK}>{small ? (which === 'forward' ? 'forward KL' : 'reverse KL') : title}</text>
              {maps.cells.map(c => <rect key={`${c.i}-${c.j}`} x={ox + c.i * cw} y={oy + ph - (c.j + 1) * ch} width={cw + 0.8} height={ch + 0.8} fill={shade(c[key])} shapeRendering="crispEdges" />)}
              {marks.map(o => <g key={o.label}>
                <circle cx={M(o.mu)} cy={Sd(o.sd)} r="6" fill="none" stroke={which === 'forward' ? MODEL : REVERSE} strokeWidth="2.5" />
              </g>)}
              <path d={`M${M(mu) - 7} ${Sd(sd)}L${M(mu) + 7} ${Sd(sd)}M${M(mu)} ${Sd(sd) - 7}L${M(mu)} ${Sd(sd) + 7}`} stroke="white" strokeWidth="2.5" />
              <path d={`M${M(mu) - 7} ${Sd(sd)}L${M(mu) + 7} ${Sd(sd)}M${M(mu)} ${Sd(sd) - 7}L${M(mu)} ${Sd(sd) + 7}`} stroke="#121318" strokeWidth="1" />
              {(small ? [10, 50] : [10, 30, 50]).map(v => <text key={v} x={M(v)} y={oy + ph + 20} textAnchor="middle" fill={MUTED}>{v}</text>)}
              {(small ? [5, 25] : [5, 15, 25]).map(v => <text key={v} x={ox - 6} y={Sd(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>)}
              {!small && <text x={ox + pw} y={oy + ph + 42} textAnchor="end" fill={MUTED}>mean (min)</text>}
              {!small && <text x={ox - 6} y={oy + ph + 42} textAnchor="end" fill={MUTED}>spread</text>}
            </g>;
          })}
          {small && <text x={10} y={226} fill={MUTED}>across: mean; up: spread (min)</text>}
        </g>;
      }}
    </Drawing>
    <FlowReadout>
      {'Forward KL(p\u00a0‖\u00a0q) '}<strong>{fixed(fwd)}</strong>{' nats; reverse KL(q\u00a0‖\u00a0p) '}<strong>{fixed(rev)}</strong>{' nats. '}
      {fwd > 3 * rev ? 'The normal leaves real commutes uncovered, which forward KL punishes hard.' : rev > 2 * fwd ? 'The normal puts much of its mass where there are no commutes, which reverse KL punishes hard.' : fwd > 2 && rev > 2 ? 'Both directions are large: this normal is far from the commute distribution in both ways.' : 'The two directions give similar values for this normal.'}
    </FlowReadout>
    <p className="gf-key">
      <span><i style={{ background: 'rgb(243,212,143)', borderRadius: '2px' }} />KL 0.3 nats or less</span>
      <span><i style={{ background: 'rgb(28,30,38)', border: '1px solid #5d6170', borderRadius: '2px' }} />4 nats or more (shading on a log scale)</span>
      <span style={{ color: MODEL }}><i className="gf-key-ring" />forward-KL best</span>
      <span style={{ color: REVERSE }}><i className="gf-key-ring" />reverse-KL best and its bike-only basin</span>
      <span>white cross: the current normal</span>
    </p>
  </FlowLab>;
}
