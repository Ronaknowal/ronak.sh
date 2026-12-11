import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, GRID, INK, LAYER_HUE, MUTED, RULE, WRONG, fmt } from './CachingStrategiesShared.jsx';
import { CACHE_DATA } from '../../data/caching-strategies-data.js';
import { ANSWERABLE, KV_MODELS, breakEvenGbit, decide, fetchSeconds, kvBytesPerToken, neighbours, recomputeSeconds, sweepAt } from '../../data/caching-strategies-models.js';

const SEM = LAYER_HUE.semantic, ENG = LAYER_HUE.engine;
const FEATURED = [
  [2, 'refund policy'],
  [0, 'return a product'],
  [4, 'French Polynesia'],
  [6, 'closed Sunday'],
  [9, 'express time'],
  [24, 'haiku'],
];

/* Lab 1: one similarity threshold over a labelled set of queries. */
export function CsThresholdLab() {
  const [query, setQuery] = useState(4);
  const [tau, setTau] = useState(0.8);
  const near = useMemo(() => neighbours(query).slice(0, 4), [query]);
  const label = CACHE_DATA.queries[query].label;
  const d = decide(query, tau);
  const all = sweepAt(tau);
  const sweep = CACHE_DATA.sweep;
  return <FlowLab id="threshold-lab" label="Similarity threshold against right and wrong answers">
    <Drawing mechanism="threshold-ruler" label={`Similarity of the four nearest stored questions to the query, threshold ${tau.toFixed(2)}`} width={720} height={262} narrow={{ width: 360, height: 322 }}>
      {small => {
        const left = small ? 20 : 270, right = small ? 340 : 700;
        const sx = v => left + Math.max(0, v) * (right - left);
        const rowY = i => (small ? 74 + i * 52 : 58 + i * 42);
        const axisY = small ? 74 + 3 * 52 + 36 : 58 + 3 * 42 + 22;
        const tx = sx(tau);
        return <g>
          {small
            ? near.map((s, i) => <g key={s.id}>
              <rect x={tx} y={rowY(i) + 8} width={right - tx} height={20} fill={`${SEM}22`} />
              <line x1={tx} x2={tx} y1={rowY(i) + 6} y2={rowY(i) + 30} stroke={SEM} strokeWidth="2" strokeDasharray="4 3" />
            </g>)
            : <>
              <rect x={tx} y={34} width={right - tx} height={axisY - 34} fill={`${SEM}22`} />
              <line x1={tx} x2={tx} y1={28} y2={axisY} stroke={SEM} strokeWidth="2" strokeDasharray="6 4" />
            </>}
          {small && <line x1={tx} x2={tx} y1={axisY - 8} y2={axisY + 4} stroke={SEM} strokeWidth="2" />}
          <text x={Math.min(Math.max(tx, left + 40), right - 40)} y={small ? 26 : 20} textAnchor="middle" fill={INK}>{`τ = ${tau.toFixed(2)}`}</text>
          {near.map((s, i) => {
            const y = rowY(i), lineY = small ? y + 18 : y;
            const same = s.id === label;
            const served = d.served && i === 0;
            return <g key={s.id}>
              <line x1={left} x2={right} y1={lineY} y2={lineY} stroke={GRID} />
              <text x={small ? left : left - 14} y={small ? y + 2 : y + 5} textAnchor={small ? 'start' : 'end'} fill={same ? INK : WRONG}>{`${s.short} · ${s.sim.toFixed(3)}`}</text>
              {served && <circle cx={sx(s.sim)} cy={lineY} r="11" fill="none" stroke="white" strokeWidth="2" />}
              {same
                ? <circle cx={sx(s.sim)} cy={lineY} r="6" fill="white" />
                : <circle cx={sx(s.sim)} cy={lineY} r="5.5" fill="#121318" stroke={WRONG} strokeWidth="2.5" />}
            </g>;
          })}
          <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 0.25, 0.5, 0.75, 1].map(v => <text key={v} x={sx(v)} y={axisY + 20} textAnchor="middle" fill={MUTED}>{v === 0 ? '0' : v === 1 ? '1' : String(v)}</text>)}
          <text x={right} y={axisY + 42} textAnchor="end" fill={MUTED}>cosine similarity to the query</text>
        </g>;
      }}
    </Drawing>
    <Drawing mechanism="threshold-sweep" label={`Hits, right hits and wrong hits over 26 queries against the threshold; marker at ${tau.toFixed(2)}`} width={720} height={262} narrow={{ width: 360, height: 262 }}>
      {small => {
        const left = small ? 40 : 60, right = small ? 345 : 700, top = 32, bottom = small ? 200 : 200;
        const sx = t => left + (t - 0.5) / 0.49 * (right - left);
        const sy = n => bottom - n / 24 * (bottom - top);
        const line = (k, tone, dash) => <path d={sweep.map((r, i) => `${i ? 'L' : 'M'}${sx(r.tau)} ${sy(r[k])}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dash} />;
        return <g>
          <text x={left} y={18} fill={MUTED}>queries out of 26</text>
          {[0, 6, 12, 18, 24].map(n => <g key={n}>
            <line x1={left} x2={right} y1={sy(n)} y2={sy(n)} stroke={GRID} />
            <text x={left - 8} y={sy(n) + 5} textAnchor="end" fill={MUTED}>{n}</text>
          </g>)}
          {[0.5, 0.6, 0.7, 0.8, 0.9].map(t => <text key={t} x={sx(t)} y={bottom + 26} textAnchor="middle" fill={MUTED}>{t.toFixed(1)}</text>)}
          <text x={right} y={bottom + 48} textAnchor="end" fill={MUTED}>threshold τ</text>
          {line('hits', SEM)}
          {line('right', 'white', '7 5')}
          {line('wrong', WRONG, '2 4')}
          <line x1={sx(tau)} x2={sx(tau)} y1={top} y2={bottom} stroke={SEM} strokeWidth="2" strokeDasharray="6 4" />
        </g>;
      }}
    </Drawing>
    <p className="cs-key">
      <span><i style={{ background: 'white' }} />right answer for this query</span>
      <span><i className="cs-key-hollow-pink" />wrong answer for it</span>
      <span><i className="cs-key-ring" />served</span>
      <span><i style={{ background: SEM, borderRadius: '1px', height: '0.25em' }} />all hits</span>
      <span><i style={{ background: 'white', borderRadius: '1px', height: '0.25em' }} />right (dashed)</span>
      <span><i style={{ background: WRONG, borderRadius: '1px', height: '0.25em' }} />wrong (dotted)</span>
      <span><i className="cs-key-dash-violet" />current τ</span>
    </p>
    <FlowControls>
      <FlowSlider name="threshold τ" value={tau} min={0.5} max={0.99} step={0.01} onChange={setTau} format={v => v.toFixed(2)} />
      <label className="cs-select">
        <span>query</span>
        <select value={query} onChange={event => setQuery(Number(event.target.value))}>
          {FEATURED.map(([q, text]) => <option key={q} value={q}>{text}</option>)}
        </select>
      </label>
    </FlowControls>
    <FlowReadout>
      {`“${CACHE_DATA.queries[query].question}” `}
      {d.served
        ? <>{'receives the answer stored for “'}{d.served.question}{'” ('}<strong>{d.right ? 'right' : 'wrong'}</strong>{', similarity '}<strong>{d.best.sim.toFixed(3)}</strong>{').'}</>
        : <>{'misses: its nearest stored question scores '}<strong>{d.best.sim.toFixed(3)}</strong>{', below the threshold.'}</>}
      {' '}
      {`Over all 26 queries at τ = ${tau.toFixed(2)}: `}<strong>{all.hits}</strong>{' hits, '}<strong>{all.right}</strong>{' right and '}<strong>{all.wrong}</strong>{' wrong'}
      {all.hits ? <>{' (precision '}<strong>{fmt(all.right / all.hits, 2)}</strong>{')'}</> : null}
      {'; '}<strong>{all.right}</strong>{` of the ${ANSWERABLE} answerable queries get their answer from the cache.`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: fetch a prefix's KV cache from another instance, or recompute it. */
const BANDWIDTHS = [5, 10, 25, 50, 100, 200, 400];
export function CsFetchLab() {
  const [model, setModel] = useState('8B');
  const [bwIndex, setBwIndex] = useState(3);
  const [tokens, setTokens] = useState(8000);
  const m = KV_MODELS[model];
  const gbit = BANDWIDTHS[bwIndex];
  const rec = recomputeSeconds(m, tokens), fet = fetchSeconds(m, tokens, gbit);
  const be = breakEvenGbit(m);
  const gb = kvBytesPerToken(m) * tokens / 1e9;
  const sec = v => (v < 0.1 ? `${(v * 1000).toFixed(0)} ms` : `${v.toFixed(2)} s`);
  const tickText = v => (v < 0.1 ? `${Number((v * 1000).toPrecision(3))} ms` : `${Number(v.toPrecision(3))} s`);
  return <FlowLab id="fetch-lab" label="Fetch or recompute a shared prefix">
    <Drawing mechanism="fetch-or-recompute" label={`Recompute ${sec(rec)} against fetch ${sec(fet)} for ${tokens} tokens of the ${model} model at ${gbit} Gb/s`} width={720} height={190} narrow={{ width: 360, height: 230 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 346 : 700;
        const max = Math.max(rec, fet) * 1.08;
        const sx = v => left + v / max * (right - left);
        const rows = [['recompute on this GPU', rec, ENG], ['fetch from the shared tier', fet, MUTED]];
        const y0 = small ? 22 : 22, gap = small ? 66 : 58;
        const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw));
        const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(v => v >= raw);
        const ticks = Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => i * step);
        return <g>
          {rows.map(([name, v, tone], i) => {
            const y = y0 + i * gap;
            const w = Math.max(2, sx(v) - left);
            const txt = sec(v);
            const inside = w > (small ? 120 : 140);
            return <g key={name}>
              <text x={left} y={y + 4} fill={MUTED}>{name}</text>
              <rect x={left} y={y + 12} width={w} height={22} rx="2" fill={`${tone}66`} stroke={tone} />
              <text x={inside ? left + w - 8 : left + w + 8} y={y + 28} textAnchor={inside ? 'end' : 'start'} fill={INK}>{txt}</text>
            </g>;
          })}
          <line x1={left} x2={right} y1={y0 + 2 * gap} y2={y0 + 2 * gap} stroke={RULE} />
          {ticks.map((t, i) => <text key={i} x={sx(t)} y={y0 + 2 * gap + 20} textAnchor={i === 0 ? 'start' : sx(t) > right - 30 ? 'end' : 'middle'} fill={MUTED}>{i === 0 ? '0' : tickText(t)}</text>)}
          <text x={right} y={y0 + 2 * gap + (small ? 44 : 42)} textAnchor="end" fill={MUTED}>time to have the prefix's KV blocks</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="model" options={[['8B', 'Llama 3.1 8B'], ['70B', 'Llama 3.1 70B']]} value={model} onChange={setModel} />
      <FlowSlider name="link bandwidth" value={bwIndex} min={0} max={BANDWIDTHS.length - 1} step={1} onChange={setBwIndex} format={i => `${BANDWIDTHS[i]} Gb/s`} />
      <FlowSlider name="prefix tokens" value={tokens} min={1000} max={32000} step={1000} onChange={setTokens} format={v => v.toLocaleString('en-US')} />
    </FlowControls>
    <FlowReadout>
      {'The prefix’s KV cache is '}<strong>{`${fmt(gb, 2)} GB`}</strong>{` (${kvBytesPerToken(m).toLocaleString('en-US')} bytes per token). Recomputing it takes `}<strong>{sec(rec)}</strong>{'; fetching it takes '}<strong>{sec(fet)}</strong>
      {`, so ${fet < rec ? 'fetching' : 'recomputing'} is faster by `}<strong>{`${fmt(Math.max(rec, fet) / Math.min(rec, fet), 1)}×`}</strong>{'. Ignoring the 1 ms fetch overhead, fetching wins above '}<strong>{`${fmt(be, 1)} Gb/s`}</strong>{' for this model, whatever the prefix length.'}
    </FlowReadout>
  </FlowLab>;
}
