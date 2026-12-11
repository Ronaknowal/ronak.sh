import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, FORMAT_HUE, GRID, INK, MUTED, PART_HUE, RULE, TIER_HUE, fmt, niceStep } from './EdgeOnPremShared.jsx';
import {
  APPLE, DEVICE_NAMES, DEVICE_SHORT, GB, MODEL_NAMES, SPECS, appleBound, budget, cloudMs, cloudPrefillMs, crossoverRttMs,
  decodeBound, edgeMs, edgePrefillMs, freeBytes, LATENCY,
} from '../../data/edge-on-premise-models.js';

const KV_STEPS = [1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
const AXES = [8, 16, 32, 64, 96, 128, 192];
const gbText = v => `${fmt(v / GB, v < 10 * GB ? 2 : 1)} GB`;
const tokText = v => (v >= 1024 ? `${v / 1024}k` : String(v));

/** Place labels left to right in rows so that none overlap; returns row per label. */
function rows(items, width) {
  const ends = [];
  return items.map(({ x }) => {
    let r = 0;
    while (ends[r] !== undefined && ends[r] > x - width / 2 - 6) r += 1;
    ends[r] = x + width / 2;
    return r;
  });
}

/* Lab 1: does a model, at a weight format and a context, fit a device's free memory? */
export function EpFitLab() {
  const [model, setModel] = useState('llama-3.1-8b');
  const [format, setFormat] = useState('Q4_K_M');
  const [kvIndex, setKvIndex] = useState(3);
  const kvTokens = KV_STEPS[kvIndex];
  const b = budget(model, format, kvTokens);
  const devices = Object.entries(SPECS.devices).map(([key, d]) => ({ key, free: freeBytes(d) }));
  // Show the bar and the first device whose free memory holds it (or every device when none does).
  const firstFit = devices.map(d => d.free).filter(f => f >= b.total).sort((x, y) => x - y)[0] ?? 0;
  const axis = AXES.find(a => a * GB >= Math.max(b.total * 1.04, firstFit * 1.04)) ?? AXES[AXES.length - 1];
  const fits = devices.filter(d => b.total <= d.free);
  return <FlowLab id="fit-lab" label="Memory needed by a model against the free memory of four devices">
    <Drawing mechanism="memory-fit" label={`${MODEL_NAMES[model]} in ${format} with ${kvTokens} tokens of KV cache needs ${gbText(b.total)}`} width={720} height={200} narrow={{ width: 360, height: 236 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 346 : 700;
        const sx = v => left + v / (axis * GB) * (right - left);
        const shown = devices.filter(d => d.free <= axis * GB);
        const labelW = small ? 92 : 112;
        const placed = shown.map(d => ({ ...d, x: Math.min(Math.max(sx(d.free), left + labelW / 2), right - labelW / 2) }));
        const rowOf = rows(placed, labelW);
        const barY = small ? 104 : 86, barH = 40;
        const parts = [['weights', b.weights], ['kv', b.kv], ['runtime', b.runtime]];
        let x0 = left;
        const lineTop = 18 + Math.max(0, ...rowOf) * 20 + 8;
        return <g>
          {placed.map((d, i) => {
            const y = 18 + rowOf[i] * 20;
            return <g key={d.key}>
              <line x1={sx(d.free)} x2={sx(d.free)} y1={lineTop} y2={barY + barH + 12} stroke={b.total <= d.free ? INK : MUTED} strokeWidth="2" strokeDasharray={b.total <= d.free ? undefined : '5 4'} />
              <text x={d.x} y={y} textAnchor="middle" fill={b.total <= d.free ? INK : MUTED}>{`${DEVICE_SHORT[d.key]} ${fmt(d.free / GB, 0)}`}</text>
            </g>;
          })}
          {parts.map(([k, v]) => {
            const x = x0, w = Math.max(1.5, sx(v) - left);
            x0 += w;
            return <rect key={k} x={x} y={barY} width={w} height={barH} fill={`${PART_HUE[k]}66`} stroke={PART_HUE[k]} strokeWidth="1.5" />;
          })}
          <line x1={left} x2={right} y1={barY + barH + 18} y2={barY + barH + 18} stroke={RULE} />
          {[0, 0.25, 0.5, 0.75, 1].map(f => <text key={f} x={left + f * (right - left)} y={barY + barH + 38} textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'} fill={MUTED}>{fmt(f * axis, 0)}</text>)}
          <text x={right} y={barY + barH + 60} textAnchor="end" fill={MUTED}>GB of memory</text>
        </g>;
      }}
    </Drawing>
    <p className="ep-key">
      <span><i style={{ background: `${PART_HUE.weights}aa` }} />weights</span>
      <span><i style={{ background: `${PART_HUE.kv}aa` }} />KV cache</span>
      <span><i style={{ background: `${PART_HUE.runtime}aa` }} />runtime buffers</span>
      <span><i className="ep-key-tick" />free memory of a device (solid: it fits)</span>
    </p>
    <FlowControls>
      <FlowChoice label="model" options={Object.entries(MODEL_NAMES)} value={model} onChange={setModel} />
      <FlowChoice label="weights" options={Object.keys(SPECS.formats_bits_per_weight).map(k => [k, k])} value={format} onChange={setFormat} />
      <FlowSlider name="tokens in the KV cache" value={kvIndex} min={0} max={KV_STEPS.length - 1} step={1} onChange={setKvIndex} format={i => tokText(KV_STEPS[i])} />
    </FlowControls>
    <FlowReadout>
      {`${MODEL_NAMES[model]} in ${format} (${SPECS.formats_bits_per_weight[format]} bits per weight): weights `}<strong>{gbText(b.weights)}</strong>
      {', KV cache for '}{kvTokens.toLocaleString('en-US')}{' tokens '}<strong>{gbText(b.kv)}</strong>{', runtime '}<strong>{gbText(b.runtime)}</strong>
      {'; total '}<strong>{gbText(b.total)}</strong>{'. '}
      {fits.length
        ? <>{'It fits on '}{fits.map((d, i) => <span key={d.key}>{i ? (i === fits.length - 1 ? ' and ' : ', ') : ''}{DEVICE_NAMES[d.key]}{' (decode at most '}<strong>{fmt(decodeBound(model, format, kvTokens, d.key), 1)}</strong>{' tokens/s)'}</span>)}{'.'}</>
        : 'It fits on none of the four devices.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: measured generation speed against the bandwidth bound, from llama.cpp's Apple Silicon runs. */
const FORMATS = ['F16', 'Q8_0', 'Q4_0'];
export function EpSpeedLab() {
  const [chipIndex, setChipIndex] = useState(2);
  const chip = APPLE.chips[chipIndex];
  const bounds = Object.fromEntries(FORMATS.map(f => [f, appleBound(chip, f)]));
  const tgMax = Math.max(...FORMATS.map(f => bounds[f])) * 1.05;
  const ppMax = Math.max(...FORMATS.map(f => chip.pp512[f] ?? 0)) * 1.05;
  const measured = FORMATS.filter(f => chip.tg128[f] !== null);
  return <FlowLab id="speed-lab" label="Measured generation and prompt speed against the bandwidth bound on Apple Silicon">
    <Drawing mechanism="speed-bound" label={`${chip.chip}: generation and prompt processing speed for F16, Q8_0 and Q4_0`} width={720} height={420} narrow={{ width: 360, height: 452 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 346 : 700;
        const panel = (title, top, max, value, bound) => {
          const sx = v => left + v / max * (right - left);
          const step = niceStep(max, small ? 3 : 5);
          const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
          const rowH = small ? 50 : 46;
          const axisY = top + 26 + 3 * rowH;
          return <g>
            <text x={left} y={top + 4} fill={INK}>{title}</text>
            {FORMATS.map((f, i) => {
              const y = top + 26 + i * rowH;
              const v = value(f), bd = bound ? bound(f) : null;
              const w = v === null ? 0 : Math.max(2, sx(v) - left);
              const text = v === null ? `${f}: not measured` : `${f}: ${fmt(v, 1)}${bd ? ` of ${fmt(bd, 1)}` : ''}`;
              return <g key={f}>
                <rect x={left} y={y + 6} width={w} height={20} fill={`${FORMAT_HUE[f]}66`} stroke={FORMAT_HUE[f]} />
                {bd !== null && <line x1={sx(bd)} x2={sx(bd)} y1={y + 4} y2={y + 31} stroke="white" strokeWidth="3" />}
                <text x={left} y={y} fill={INK}>{text}</text>
              </g>;
            })}
            <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
            {ticks.map((t, i) => <text key={t} x={sx(t)} y={axisY + 20} textAnchor={i === 0 ? 'start' : sx(t) > right - 20 ? 'end' : 'middle'} fill={MUTED}>{fmt(t, 0)}</text>)}
          </g>;
        };
        return <g>
          {panel('generating 128 tokens: tokens/s, measured of bound', 16, tgMax, f => chip.tg128[f], f => bounds[f])}
          {panel('processing a 512-token prompt: tokens/s', small ? 236 : 222, ppMax, f => chip.pp512[f], null)}
        </g>;
      }}
    </Drawing>
    <p className="ep-key">
      <span><i style={{ background: `${FORMAT_HUE.F16}aa` }} />F16 (16 bits)</span>
      <span><i style={{ background: `${FORMAT_HUE.Q8_0}aa` }} />Q8_0 (8.5 bits)</span>
      <span><i style={{ background: `${FORMAT_HUE.Q4_0}aa` }} />Q4_0 (4.5 bits)</span>
      <span><i className="ep-key-tick" />bandwidth bound</span>
    </p>
    <FlowControls>
      <FlowChoice label="chip" options={APPLE.chips.map((c, i) => [i, c.chip.split(' (')[0]])} value={chipIndex} onChange={setChipIndex} />
    </FlowControls>
    <FlowReadout>
      {`${chip.chip}, ${chip.bandwidth_gb_s} GB/s: generation reaches `}
      {measured.map((f, i) => <span key={f}>{i ? (i === measured.length - 1 ? ' and ' : ', ') : ''}<strong>{`${Math.round(100 * chip.tg128[f] / bounds[f])}%`}</strong>{` of the bound in ${f}`}</span>)}
      {'. Going from '}{measured[0]}{' to Q4_0 multiplies generation speed by '}<strong>{fmt(chip.tg128.Q4_0 / chip.tg128[measured[0]], 2)}</strong>
      {' and prompt speed by '}<strong>{fmt(chip.pp512.Q4_0 / chip.pp512[measured[0]], 2)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: time to first token, cloud against a local edge box. */
const RTT_STEPS = [5, 10, 20, 40, 80, 150, 300, 600];
export function EpLatencyLab() {
  const [rttIndex, setRttIndex] = useState(3);
  const [tokens, setTokens] = useState(200);
  const rtt = RTT_STEPS[rttIndex];
  const cloud = cloudMs(tokens, rtt), edge = edgeMs(tokens);
  const cross = crossoverRttMs(tokens);
  const segs = {
    cloud: [['network', rtt, MUTED], ['queue', LATENCY.queueMs, RULE], ['prefill', cloudPrefillMs(tokens), TIER_HUE.cloud]],
    edge: [['network', LATENCY.lanMs, MUTED], ['queue', LATENCY.queueMs, RULE], ['prefill', edgePrefillMs(tokens), TIER_HUE.site]],
  };
  const max = Math.max(cloud, edge) * 1.06;
  return <FlowLab id="latency-lab" label="Time to first token in the cloud and on a local edge box">
    <Drawing mechanism="latency-budget" label={`Time to first token: cloud ${Math.round(cloud)} ms, edge ${Math.round(edge)} ms, for a ${tokens}-token prompt at ${rtt} ms round trip`} width={720} height={200} narrow={{ width: 360, height: 220 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 346 : 700;
        const sx = v => left + v / max * (right - left);
        const step = niceStep(max, small ? 3 : 5);
        const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
        const rowY = { cloud: 30, edge: small ? 100 : 92 };
        const axisY = small ? 166 : 150;
        return <g>
          {Object.entries(segs).map(([side, parts]) => {
            let x = left;
            const total = side === 'cloud' ? cloud : edge;
            return <g key={side}>
              <text x={left} y={rowY[side]} fill={side === 'cloud' ? TIER_HUE.cloud : TIER_HUE.site}>{`${side === 'cloud' ? 'cloud' : 'edge box'}: ${fmt(total, 0)} ms`}</text>
              {parts.map(([name, v, tone]) => {
                const w = Math.max(1, sx(v) - left), x0 = x;
                x += w;
                return <rect key={name} x={x0} y={rowY[side] + 8} width={w} height={24} fill={`${tone}77`} stroke={tone} />;
              })}
            </g>;
          })}
          {[rowY.cloud, rowY.edge].map(y => <line key={y} x1={sx(edge)} x2={sx(edge)} y1={y + 4} y2={y + 36} stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />)}
          <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
          {ticks.map((t, i) => <text key={t} x={sx(t)} y={axisY + 20} textAnchor={i === 0 ? 'start' : sx(t) > right - 24 ? 'end' : 'middle'} fill={MUTED}>{fmt(t, 0)}</text>)}
          <text x={right} y={axisY + 42} textAnchor="end" fill={MUTED}>milliseconds</text>
        </g>;
      }}
    </Drawing>
    <p className="ep-key">
      <span><i style={{ background: `${MUTED}aa` }} />network round trip</span>
      <span><i style={{ background: `${RULE}` }} />queue</span>
      <span><i style={{ background: `${TIER_HUE.cloud}aa` }} />prefill, H100 (model)</span>
      <span><i style={{ background: `${TIER_HUE.site}aa` }} />prefill, M4 Pro (measured rate)</span>
      <span><i className="ep-key-dash" />edge total</span>
    </p>
    <FlowControls>
      <FlowSlider name="cloud round trip" value={rttIndex} min={0} max={RTT_STEPS.length - 1} step={1} onChange={setRttIndex} format={i => `${RTT_STEPS[i]} ms`} />
      <FlowSlider name="prompt tokens" value={tokens} min={50} max={4000} step={50} onChange={setTokens} format={v => v.toLocaleString('en-US')} />
    </FlowControls>
    <FlowReadout>
      {`With a ${tokens.toLocaleString('en-US')}-token prompt the first token arrives after `}<strong>{`${fmt(cloud, 0)} ms`}</strong>{' from the cloud and '}<strong>{`${fmt(edge, 0)} ms`}</strong>
      {` from the edge box, so the ${edge < cloud ? 'edge box' : 'cloud'} is faster. The edge box wins only when the round trip exceeds `}<strong>{`${fmt(cross, 0)} ms`}</strong>{' for this prompt length.'}
    </FlowReadout>
  </FlowLab>;
}

export { GRID };
