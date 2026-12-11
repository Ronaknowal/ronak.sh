import { useDeferredValue, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { ARM_HUE, DECODE_TONE, Drawing, INK, MUTED, PREFILL_TONE, RULE, fmt, pct } from './DisaggShared.jsx';
import { KV_PER_TOKEN, LAYERS, SIM, prefillTime, runSim, transfer } from '../../data/disaggregation-models.js';

const LINKS = [[25, '25'], [100, '100'], [400, '400'], [1600, '1,600']];
const niceStep = span => { const raw = span / 4, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(m => m * p).find(v => v >= raw); };
const msText = s => (s >= 10 ? `${fmt(s, 1)} s` : s >= 1 ? `${fmt(s, 2)} s` : s >= 0.01 ? `${fmt(s * 1e3, 1)} ms` : `${fmt(s * 1e3, 2)} ms`);

/* Lab 1: layer-by-layer transfer behind the prefill. */
export function DgPipelineLab() {
  const [prompt, setPrompt] = useState(4000);
  const [gbit, setGbit] = useState(25);
  const [bytes, setBytes] = useState(2);
  const kvPerToken = KV_PER_TOKEN / 2 * bytes;
  const pre = prefillTime(prompt);
  const [total, perLayer, exposed] = transfer(prompt, gbit, kvPerToken);
  const tc = pre / LAYERS;
  const lanes = useMemo(() => {
    const out = [];
    let free = 0;
    for (let i = 0; i < LAYERS; i += 1) {
      const start = Math.max((i + 1) * tc, free);
      free = start + perLayer;
      out.push([i * tc, (i + 1) * tc, start, free]);
    }
    return out;
  }, [tc, perLayer]);
  const end = pre + exposed;
  return <FlowLab id="pipeline-lab" label="Layer-by-layer KV transfer behind the prefill">
    <Drawing mechanism="transfer-pipeline" label={`Prefill of ${prompt} tokens and its KV transfer at ${gbit} Gb/s, layer by layer`} width={720} height={272} narrow={{ width: 360, height: 312 }}>
      {small => {
        const left = small ? 14 : 132, right = small ? 346 : 700;
        const sx = s => left + (s / end) * (right - left);
        const yc = small ? 60 : 50, yx = small ? 150 : 120, hh = 32;
        const step = niceStep(end);
        const ticks = Array.from({ length: Math.floor(end / step + 1e-9) + 1 }, (_, k) => k * step);
        const preX = sx(pre), late = preX - left > (right - left) / 2;
        const by = yx + hh + 14;
        return <g>
          {small
            ? <><text x={left} y={yc - 12} fill={MUTED} className="dg-small">prefill: 80 layers, computed in order</text>
              <text x={left} y={yx - 12} fill={MUTED} className="dg-small">KV of each layer crossing the link</text></>
            : <><text x={8} y={yc + 21} fill={MUTED} className="dg-small">prefill layers</text>
              <text x={8} y={yx + 21} fill={MUTED} className="dg-small">KV transfer</text></>}
          {lanes.map(([a, b, c, d], i) => <g key={i}>
            <rect x={sx(a)} y={yc} width={Math.max(0.6, sx(b) - sx(a))} height={hh} fill={PREFILL_TONE} opacity={i % 2 ? 0.55 : 0.85} />
            <rect x={sx(c)} y={yx} width={Math.max(0.6, sx(d) - sx(c))} height={hh} fill={DECODE_TONE} opacity={i % 2 ? 0.55 : 0.85} />
          </g>)}
          <line x1={preX} x2={preX} y1={yc - 6} y2={yc + hh + 4} stroke="white" strokeWidth="2" />
          <line x1={preX} x2={preX} y1={yx - 4} y2={by} stroke="white" strokeWidth="2" />
          <line x1={preX} x2={right} y1={by} y2={by} stroke="#f3d48f" strokeWidth="2" />
          <line x1={right} x2={right} y1={yx - 6} y2={by + 5} stroke="#f3d48f" strokeWidth="2" />
          <text x={late ? right : preX + 6} y={by + 20} textAnchor={late ? 'end' : 'start'} fill="#f3d48f" className="dg-small">{`still in flight after the prefill: ${msText(exposed)}`}</text>
          <line x1={left} x2={right} y1={by + 40} y2={by + 40} stroke={RULE} />
          {ticks.map((v, k) => <g key={k}>
            <line x1={sx(v)} x2={sx(v)} y1={by + 40} y2={by + 46} stroke={MUTED} />
            <text x={sx(v)} y={by + 62} textAnchor={k === 0 ? 'start' : sx(v) > right - 30 ? 'end' : 'middle'} fill={MUTED} className="dg-small">{msText(v)}</text>
          </g>)}
          <text x={left} y={by + 84} fill={MUTED} className="dg-small">{'time from the start of the prefill; white line: prefill ends'}</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="prompt tokens" value={prompt} min={500} max={32000} step={500} onChange={setPrompt} format={v => v.toLocaleString('en-US')} />
      <FlowChoice label="link, Gb/s" options={LINKS} value={gbit} onChange={setGbit} />
      <FlowChoice label="KV values" options={[[2, 'BF16, 2 bytes'], [1, 'FP8, 1 byte']]} value={bytes} onChange={setBytes} />
    </FlowControls>
    <FlowReadout>
      {'KV cache '}<strong>{`${fmt(prompt * kvPerToken / 1e9, 2)} GB`}</strong>{'. Prefill '}<strong>{msText(pre)}</strong>
      {' ('}<strong>{msText(tc)}</strong>{' per layer); one layer crosses in '}<strong>{msText(perLayer)}</strong>
      {', the whole cache in '}<strong>{msText(total)}</strong>{'. Still in flight when the prefill ends: '}<strong>{msText(exposed)}</strong>
      {`, which adds ${pct(exposed / pre, exposed / pre < 0.01 ? 2 : 1)} to the time to first token.`}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: the same eight replicas arranged three ways. */
const ARMS = [['colocated', 'co-located'], ['chunked', 'chunked prefill'], ['disaggregated', 'disaggregated']];
function useSimulations(rate, prompt, split, gbit) {
  const w0 = 750 / rate;
  const mixed = useMemo(() => ({
    colocated: runSim('colocated', rate, prompt, 4, 400, [[0], w0, w0 + 0.4]),
    chunked: runSim('chunked', rate, prompt, 4, 400, [[0], w0, w0 + 0.4]),
  }), [rate, prompt, w0]);
  const disaggregated = useMemo(() => runSim('disaggregated', rate, prompt, split, gbit, [[0, split], w0, w0 + 0.4]), [rate, prompt, split, gbit, w0]);
  return { ...mixed, disaggregated, w0 };
}

export function DgServingLab() {
  const [rate, setRate] = useState(14);
  const [prompt, setPrompt] = useState(3000);
  const [split, setSplit] = useState(3);
  const [gbit, setGbit] = useState(400);
  const settings = useDeferredValue({ rate, prompt, split, gbit });
  const res = useSimulations(settings.rate, settings.prompt, settings.split, settings.gbit);
  const pending = settings.rate !== rate || settings.prompt !== prompt || settings.split !== split || settings.gbit !== gbit;
  const overloaded = r => r.ttft_p99 > 5;
  const d = res.disaggregated;
  return <FlowLab id="serving-lab" label="Co-located, chunked and disaggregated serving on the same eight replicas">
    <Drawing mechanism="serving-timelines" label={`Four tenths of a second of work on single replicas under each arrangement, from ${fmt(res.w0, 1)} s`} width={720} height={330} narrow={{ width: 360, height: 480 }}>
      {small => {
        const left = small ? 14 : 170, right = small ? 346 : 700;
        const sx = s => left + ((s - res.w0) / 0.4) * (right - left);
        const rowGap = small ? 74 : 54, top = small ? 46 : 22;
        const rows = [
          ['co-located replica', res.colocated.events.filter(e => e[0] === 0)],
          ['chunked replica', res.chunked.events.filter(e => e[0] === 0)],
          ['prefill replica', d.events.filter(e => e[0] === 0 && e[1] === 'prefill')],
          ['its link', d.events.filter(e => e[0] === 0 && e[1] === 'transfer')],
          ['decode replica', d.events.filter(e => e[0] === settings.split)],
        ];
        const clip = v => Math.min(right, Math.max(left, v));
        return <g>
          {rows.map(([name, evs], r) => {
            const y = top + r * rowGap;
            return <g key={name}>
              {small
                ? <text x={left} y={y - 8} fill={MUTED} className="dg-small">{name}</text>
                : <text x={8} y={y + 20} fill={MUTED} className="dg-small">{name}</text>}
              <rect x={left} y={y} width={right - left} height={28} fill="#1b1c22" stroke={RULE} strokeWidth="1" />
              {evs.map((e, k) => {
                const [, kind, a, b, req] = e;
                const x1 = clip(sx(a)), x2 = clip(sx(b));
                if (x2 - x1 <= 0) return null;
                const decodeOnly = kind === 'decode' || (kind === 'mixed' && req < 0);
                const tone = kind === 'transfer' ? '#4fd1d9' : decodeOnly ? DECODE_TONE : PREFILL_TONE;
                const fill = decodeOnly ? '#3a3d48' : `${tone}55`;
                return <rect key={k} x={x1 + 0.5} y={y + 1} width={Math.max(1, x2 - x1 - 1)} height={26} fill={fill} stroke={tone} strokeWidth="1" />;
              })}
            </g>;
          })}
          {[0, 0.1, 0.2, 0.3, 0.4].map(v => <text key={v} x={sx(res.w0 + v)} y={top + 5 * rowGap + 8} textAnchor={v === 0 ? 'start' : v === 0.4 ? 'end' : 'middle'} fill={MUTED} className="dg-small">{`+${(v * 1e3).toFixed(0)} ms`}</text>)}
          <text x={right} y={top + 5 * rowGap + 30} textAnchor="end" fill={MUTED} className="dg-small">{`amber: prefill work; blue outline: decode step${small ? '' : '; cyan: KV on the link'}`}</text>
          {small && <text x={right} y={top + 5 * rowGap + 50} textAnchor="end" fill={MUTED} className="dg-small">cyan: KV on the link</text>}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="arrivals per second" value={rate} min={4} max={24} step={2} onChange={setRate} format={v => String(v)} />
      <FlowSlider name="mean prompt tokens" value={prompt} min={500} max={8000} step={500} onChange={setPrompt} format={v => v.toLocaleString('en-US')} />
      <FlowSlider name="replicas that prefill (of 8)" value={split} min={1} max={7} step={1} onChange={setSplit} format={v => `${v}P + ${8 - v}D`} />
      <FlowChoice label="link, Gb/s" options={LINKS} value={gbit} onChange={setGbit} />
    </FlowControls>
    <Drawing mechanism="serving-compare" label="99th-percentile time to first token and token gap for the three arrangements" width={720} height={200} narrow={{ width: 360, height: 232 }}>
      {small => {
        const nameX = 8, aX = small ? 120 : 150, aW = small ? 226 : 260, bX = small ? 120 : 440, bW = small ? 226 : 260;
        const rowH = small ? 70 : 52, top = small ? 30 : 40;
        const logx = (v, lo, hi) => Math.max(0, Math.min(1, (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))));
        return <g>
          {!small && <>
            <text x={aX} y={24} fill={MUTED} className="dg-small">TTFT, 99th percentile (log scale)</text>
            <text x={bX} y={24} fill={MUTED} className="dg-small">token gap, 99th percentile (log)</text>
          </>}
          {small && <text x={nameX} y={16} fill={MUTED} className="dg-small">99th percentiles, log scales</text>}
          {ARMS.map(([key, text], i) => {
            const r = res[key], y = top + i * rowH, by = small ? y + 34 : y;
            return <g key={key}>
              <text x={nameX} y={y + 17} fill={ARM_HUE[key]}>{small && key === 'chunked' ? 'chunked' : text}</text>
              <rect x={aX} y={y + 3} width={aW} height={20} fill="#24262e" stroke={RULE} />
              <rect x={aX} y={y + 3} width={aW * logx(r.ttft_p99, 0.01, 300)} height={20} fill={ARM_HUE[key]} opacity="0.55" />
              <text x={aX + 6} y={y + 18} fill={INK} className="dg-small">{`TTFT ${msText(r.ttft_p99)}${overloaded(r) ? ', overloaded' : ''}`}</text>
              <rect x={bX} y={by + 3} width={bW} height={20} fill="#24262e" stroke={RULE} />
              <rect x={bX} y={by + 3} width={bW * logx(r.itl_p99, 0.005, 2)} height={20} fill={ARM_HUE[key]} opacity="0.55" />
              <text x={bX + 6} y={by + 18} fill={INK} className="dg-small">{`gap ${msText(r.itl_p99)}`}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <FlowReadout className={pending ? 'dg-pending' : undefined}>
      {'Disaggregated '}<strong>{`${settings.split}P + ${8 - settings.split}D`}</strong>{': prefill replicas busy '}<strong>{pct(d.busy, 0)}</strong>
      {' of the time, decode batch '}<strong>{fmt(d.batch, 1)}</strong>{' requests on average, KV still in flight '}<strong>{msText(d.exposed_mean)}</strong>
      {' after a prefill ends. Median TTFT: co-located '}<strong>{msText(res.colocated.ttft_p50)}</strong>{', chunked '}<strong>{msText(res.chunked.ttft_p50)}</strong>
      {', disaggregated '}<strong>{msText(d.ttft_p50)}</strong>{'.'}
      {pending && <span className="dg-muted">{' Updating…'}</span>}
    </FlowReadout>
    <p className="flow-note">{`Model: eight replicas of four H100s, ${SIM.requests.toLocaleString('en-US')} seeded requests (the first ${SIM.warmup} not measured), prompts uniform between half and one and a half times the mean, outputs averaging ${SIM.meanOutput} tokens. Iteration times are roofline lower bounds; queueing, batching and transfers are simulated. The upper drawing shows 0.4 s from the middle of the run.`}</p>
  </FlowLab>;
}
