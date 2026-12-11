import { Arrow, DECODE_TONE, Drawing, Figure, INK, MUTED, PREFILL_TONE, REQUEST_HUE, RULE } from './DisaggShared.jsx';
import { FLOPS, HBM, intensity, prefillTime, stepTime } from '../../data/disaggregation-models.js';

const ms = s => `${(s * 1e3).toFixed(1)} ms`;

/* 1. One request alone on a replica: one long prefill, then one token per step. */
export function DgOneRequest() {
  const prompt = 4000;
  const pre = prefillTime(prompt);
  const steps = [];
  let t = pre;
  for (let k = 0; t < 0.26; k += 1) { const d = stepTime(0, 0, [prompt + 1 + k]); steps.push([t, t + d]); t += d; }
  const step = steps[0][1] - steps[0][0];
  return <Figure id="one-request" caption={`Time runs left to right in milliseconds for one request with a ${prompt.toLocaleString('en-US')}-token prompt, alone on one replica of four H100 GPUs. The amber bar is the prefill: every prompt token passes through all 80 layers in one forward pass, which ends by producing token 1. Each blue tick after it is one decode step producing one more token. The time to first token (TTFT) is ${ms(pre)}; after that the tokens arrive ${ms(step)} apart. Both times are roofline lower bounds from the cost model in section 2.`}>
    <Drawing mechanism="one-request" label="Time line of one request: a long prefill, then evenly spaced decode steps" width={720} height={200} narrow={{ width: 360, height: 230 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 346 : 700, span = 0.26;
        const sx = s => left + (s / span) * (right - left);
        const y = small ? 74 : 64, axis = y + 70;
        return <g>
          <rect x={sx(0)} y={y} width={sx(pre) - sx(0)} height={34} rx="3" fill={`${PREFILL_TONE}40`} stroke={PREFILL_TONE} strokeWidth="2" />
          <text x={sx(pre / 2)} y={y + 22} textAnchor="middle" fill={INK}>{small ? 'prefill' : `prefill: ${prompt.toLocaleString('en-US')} tokens at once`}</text>
          {steps.map(([a, b], k) => <g key={k}>
            <rect x={sx(a) + 1} y={y + 6} width={Math.max(2, sx(b) - sx(a) - 2)} height={22} rx="2" fill={`${DECODE_TONE}30`} stroke={DECODE_TONE} strokeWidth="1.2" />
            <line x1={sx(b)} x2={sx(b)} y1={y - 4} y2={y + 38} stroke={DECODE_TONE} strokeWidth="2" />
          </g>)}
          <line x1={sx(pre)} x2={sx(pre)} y1={y - 26} y2={y + 38} stroke="white" strokeWidth="2.5" />
          <text x={sx(pre) - 6} y={y - 30} textAnchor="end" fill={INK} className="dg-small">token 1</text>
          <text x={sx(steps[2][1]) + 6} y={y - 12} fill={MUTED} className="dg-small">{small ? 'one token per step' : 'one more token per decode step'}</text>
          <Arrow x1={sx(0)} y1={y + 52} x2={sx(pre)} y2={y + 52} tone={INK} width={1.5} head={7} />
          <text x={sx(pre / 2)} y={y + 47} textAnchor="middle" fill="#f3d48f" className="dg-small">{`TTFT ${ms(pre)}`}</text>
          <line x1={sx(0)} x2={sx(span)} y1={axis} y2={axis} stroke={RULE} />
          {[0, 50, 100, 150, 200, 250].map(v => <g key={v}>
            <line x1={sx(v / 1e3)} x2={sx(v / 1e3)} y1={axis} y2={axis + 6} stroke={MUTED} />
            <text x={sx(v / 1e3)} y={axis + 22} textAnchor={v === 0 ? 'start' : 'middle'} fill={MUTED} className="dg-small">{v}</text>
          </g>)}
          <text x={right} y={axis + 44} textAnchor="end" fill={MUTED} className="dg-small">milliseconds after arrival</text>
          <text x={sx(steps[0][1])} y={y + 70 - 18} fill={MUTED} className="dg-small" textAnchor="start" dx="4">{`gap ${ms(step)}`}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 2. Roofline for one replica, with the two phases placed from their arithmetic intensity. */
export const ROOF_POINTS = [
  { key: 'd1', text: 'decode, batch 1', short: 'decode, batch 1', q: { batch: 1 }, tone: DECODE_TONE },
  { key: 'd64', text: 'batch 64', short: 'batch 64', q: { batch: 64 }, tone: DECODE_TONE },
  { key: 'd256', text: 'batch 256', short: '256', q: { batch: 256 }, tone: DECODE_TONE },
  { key: 'p512', text: 'prefill, 512 tokens', short: '512', q: { prompt: 512 }, tone: PREFILL_TONE },
  { key: 'p4000', text: 'prefill, 4,000 tokens', short: '4,000', q: { prompt: 4000 }, tone: PREFILL_TONE },
];
export function DgRoofline() {
  const ridge = FLOPS / HBM;
  const pts = ROOF_POINTS.map(p => { const r = intensity(p.q); return { ...p, ai: r.ai, perf: r.flops / r.time }; });
  return <Figure id="roofline" caption={`A roofline for one replica, both axes logarithmic. The horizontal axis is arithmetic intensity: FLOPs done per byte moved between HBM and the chips. The vertical axis is the FLOP rate that intensity allows. Left of the ridge at ${ridge.toFixed(0)} FLOP per byte the slanted roof applies: memory bandwidth limits the rate. Right of it the flat roof applies: the chips' arithmetic limits it. Amber dots are prefills, blue dots decode steps at context 2,000, each placed from the cost model. Prefill sits on the flat roof; decode at batch 1 does about one FLOP per byte and uses well under 1% of the arithmetic, and batching moves it up the slope.`}>
    <Drawing mechanism="roofline" label="Roofline with prefill on the compute roof and decode steps on the memory slope" width={720} height={380} narrow={{ width: 360, height: 400 }}>
      {small => {
        const left = small ? 52 : 86, right = small ? 346 : 700, top = 30, bottom = small ? 330 : 310;
        const x0 = -0.5, x1 = 4, y0 = 12, y1 = 16;
        const sx = ai => left + (Math.log10(ai) - x0) / (x1 - x0) * (right - left);
        const sy = f => bottom - (Math.log10(f) - y0) / (y1 - y0) * (bottom - top);
        const roof = ai => Math.min(FLOPS, ai * HBM);
        const xs = [10 ** x0, ridge, 10 ** x1];
        const place = {
          d1: [12, 24, 'start'],
          d64: [12, 24, 'start'],
          d256: small ? [-10, -12, 'end'] : [-12, -12, 'end'],
          p512: small ? [0, 26, 'middle'] : [0, 30, 'middle'],
          p4000: small ? [0, 26, 'middle'] : [8, 54, 'end'],
        };
        const tick = 6;
        return <g>
          <line x1={left} x2={left} y1={top} y2={bottom} stroke={RULE} />
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={RULE} />
          {[12, 13, 14, 15, 16].map(e => <g key={e}>
            <line x1={left - tick} x2={left} y1={sy(10 ** e)} y2={sy(10 ** e)} stroke={MUTED} />
            <text x={left - 10} y={sy(10 ** e) + 5} textAnchor="end" fill={MUTED} className="dg-small">{['1', '10', '100', '1,000', '10,000'][e - 12]}</text>
          </g>)}
          {[1, 10, 100, 1000, 10000].map(v => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={bottom} y2={bottom + tick} stroke={MUTED} />
            <text x={sx(v)} y={bottom + 22} textAnchor={v === 10000 ? 'end' : 'middle'} fill={MUTED} className="dg-small">{v.toLocaleString('en-US')}</text>
          </g>)}
          <text x={(left + right) / 2} y={bottom + 46} textAnchor="middle" fill={MUTED} className="dg-small">FLOP per byte of HBM traffic</text>
          <text x={8} y={16} fill={MUTED} className="dg-small">{small ? 'TFLOP/s, one replica' : 'TFLOP/s that one replica can reach'}</text>
          <path d={xs.map((ai, k) => `${k ? 'L' : 'M'}${sx(ai)} ${sy(roof(ai))}`).join(' ')} fill="none" stroke={INK} strokeWidth="2.5" />
          <line x1={sx(ridge)} x2={sx(ridge)} y1={sy(1e14)} y2={bottom} stroke={MUTED} strokeDasharray="5 5" />
          <text x={sx(ridge) + 6} y={bottom - 10} fill={MUTED} className="dg-small">{`ridge ${ridge.toFixed(0)}`}</text>
          <text x={left + 10} y={small ? 52 : 50} fill={INK} className="dg-small">{small ? 'memory-bound' : 'slope: memory-bound, 13.4 TB/s'}</text>
          <text x={small ? right : sx(1500)} y={sy(FLOPS) - 12} textAnchor={small ? 'end' : 'middle'} fill={INK} className="dg-small">{small ? 'prefill: compute-bound' : 'flat: compute-bound, 3,958 TFLOP/s'}</text>
          {pts.map(p => {
            const [dx, dy, anchor] = place[p.key];
            return <g key={p.key}>
              <circle cx={sx(p.ai)} cy={sy(p.perf)} r="6.5" fill={p.tone} stroke="#121318" strokeWidth="2" />
              <text x={sx(p.ai) + dx} y={sy(p.perf) + dy} textAnchor={anchor} fill={INK} className="dg-small">{small ? p.short : p.text}</text>
            </g>;
          })}
          {small && <text x={left} y={bottom + 64} fill={MUTED} className="dg-small">amber: prefill; blue: decode step</text>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Interference: one replica decoding A, B, C when D's long prompt arrives. */
export const INTERFERENCE = (() => {
  const contexts = [2000, 2400, 1600];
  const iterate = (mode) => {
    const its = [];
    let t = 0, c = [...contexts], done = 0, dTok = false, dCtx = 4001;
    const decode = () => {
      const d = stepTime(0, 0, dTok ? [...c, dCtx] : c);
      its.push({ start: t, end: t + d, kind: 'decode', d: dTok });
      t += d; c = c.map(x => x + 1); if (dTok) dCtx += 1;
    };
    decode(); decode();
    if (mode === 'whole') {
      const d = prefillTime(4000);
      its.push({ start: t, end: t + d, kind: 'prefill' }); t += d; dTok = true;
    } else {
      while (done < 4000) {
        const k = Math.min(512, 4000 - done);
        const d = stepTime(k, done, c);
        its.push({ start: t, end: t + d, kind: 'mixed', k }); t += d; done += k; c = c.map(x => x + 1);
      }
      dTok = true;
    }
    while (t < 0.215) decode();
    return its;
  };
  const whole = iterate('whole'), chunked = iterate('chunked');
  // the longest wait between successive tokens of A, B and C
  const longest = its => { let g = 0, last = null; for (const it of its) { if (it.kind !== 'prefill') { if (last !== null) g = Math.max(g, it.end - last); last = it.end; } } return g; };
  const firstWhole = whole[2].end, firstChunked = chunked.find(it => it.kind === 'mixed' && it.k < 512).end;
  return { whole, chunked, stallWhole: longest(whole), stallChunked: longest(chunked), firstWhole, firstChunked };
})();

export function DgInterference() {
  const { whole, chunked, stallWhole, stallChunked, firstWhole, firstChunked } = INTERFERENCE;
  return <Figure id="interference" caption={`One replica, two schedules, the same 215 ms. Requests A, B and C (blue, cyan and violet) are decoding; each block is one engine iteration and the coloured dots at its right edge are the tokens it emits. Then D (amber) arrives with a 4,000-token prompt. In the upper schedule the engine runs D's whole prefill as one iteration: A, B and C emit nothing for ${ms(stallWhole)} instead of every ${ms(whole[0].end - whole[0].start)}, and D's first token comes at ${ms(firstWhole)}. In the lower schedule D's prompt is cut into 512-token chunks, and each iteration carries one chunk plus one decode token for A, B and C: their longest gap shrinks to ${ms(stallChunked)}, while D's first token comes at ${ms(firstChunked)}, almost as early.`}>
    <Drawing mechanism="interference" label="Two time lines of one replica: a whole prefill stalls three decoding requests; chunked prefill keeps them moving" width={720} height={352} narrow={{ width: 360, height: 400 }}>
      {small => {
        const left = small ? 14 : 150, right = small ? 346 : 700, span = 0.215;
        const sx = s => left + (s / span) * (right - left);
        const rows = small ? [[78, 'whole prefill in one iteration'], [238, 'chunked prefill, 512 tokens per iteration']] : [[70, 'whole prefill'], [200, 'chunked prefill']];
        const lane = (its, y) => its.map((it, k) => {
          const w = sx(it.end) - sx(it.start);
          const tone = it.kind === 'decode' ? DECODE_TONE : PREFILL_TONE;
          const fill = it.kind === 'decode' ? '#3a3d48' : `${PREFILL_TONE}40`;
          const dots = it.kind === 'prefill' ? ['D'] : ['A', 'B', 'C', ...(it.d || (it.kind === 'mixed' && it.k < 512) ? ['D'] : [])];
          return <g key={k}>
            <rect x={sx(it.start) + 0.8} y={y} width={Math.max(1.5, w - 1.6)} height={30} rx="2" fill={fill} stroke={it.kind === 'decode' ? RULE : tone} strokeWidth="1.2" />
            {dots.map((n, j) => <circle key={n} cx={sx(it.end) - 3.5} cy={y - 8 - j * 8.5} r="3.4" fill={REQUEST_HUE[n]} />)}
          </g>;
        });
        const bracket = (from, to, y, text, anchor = 'middle') => <g>
          <line x1={sx(from)} x2={sx(to)} y1={y} y2={y} stroke={INK} strokeWidth="1.5" />
          <line x1={sx(from)} x2={sx(from)} y1={y - 5} y2={y + 5} stroke={INK} strokeWidth="1.5" />
          <line x1={sx(to)} x2={sx(to)} y1={y - 5} y2={y + 5} stroke={INK} strokeWidth="1.5" />
          <text x={anchor === 'middle' ? (sx(from) + sx(to)) / 2 : sx(to)} y={y + 20} textAnchor={anchor} fill="#f3d48f" className="dg-small">{text}</text>
        </g>;
        const wp = whole[2];
        const c0 = chunked[2], cLast = chunked.find(it => it.kind === 'mixed' && it.k < 512);
        return <g>
          {rows.map(([y, text]) => (small
            ? <text key={y} x={left} y={y - 48} fill={MUTED} className="dg-small">{text}</text>
            : <text key={y} x={8} y={y + 20} fill={MUTED} className="dg-small">{text}</text>))}
          {lane(whole, rows[0][0])}
          <text x={(sx(wp.start) + sx(wp.end)) / 2} y={rows[0][0] + 20} textAnchor="middle" fill={INK} className="dg-small">{small ? 'D prefill' : "D's prefill, 4,000 tokens"}</text>
          {bracket(whole[1].end, whole[3].end, rows[0][0] + 46, `A, B, C wait ${ms(stallWhole)}`)}
          {lane(chunked, rows[1][0])}
          {bracket(c0.start, cLast.end, rows[1][0] + 46, small ? 'D in 8 chunks' : "D's prompt in 8 chunks; A, B, C keep emitting")}
          <line x1={left} x2={right} y1={rows[1][0] + 96} y2={rows[1][0] + 96} stroke={RULE} />
          {[0, 50, 100, 150, 200].map(v => <g key={v}>
            <line x1={sx(v / 1e3)} x2={sx(v / 1e3)} y1={rows[1][0] + 96} y2={rows[1][0] + 102} stroke={MUTED} />
            <text x={sx(v / 1e3)} y={rows[1][0] + 118} textAnchor={v === 0 ? 'start' : 'middle'} fill={MUTED} className="dg-small">{v}</text>
          </g>)}
          <text x={right} y={rows[1][0] + 140} textAnchor="end" fill={MUTED} className="dg-small">milliseconds</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. The two-pool architecture with one request's KV blocks crossing the link. */
function Gpus({ x, y, label, tone, lit, small }) {
  const s = small ? 16 : 18;
  return <g>
    <rect x={x} y={y} width={s * 4 + 22} height={s + 38} rx="4" fill={lit ? `${tone}22` : 'transparent'} stroke={lit ? 'white' : tone} strokeWidth={lit ? 2.5 : 1.4} />
    <text x={x + 8} y={y + 18} fill={INK} className="dg-small">{label}</text>
    {[0, 1, 2, 3].map(k => <rect key={k} x={x + 8 + k * (s + 2)} y={y + 26} width={s} height={s - 4} rx="2" fill="#3a3d48" stroke={tone} strokeWidth="1" />)}
  </g>;
}
function BlockTable({ x, y, cells, small }) {
  const c = small ? 9 : 10;
  return <g>
    {cells.map((n, k) => <rect key={k} x={x + (k % 8) * (c + 2)} y={y + Math.floor(k / 8) * (c + 2)} width={c} height={c} rx="1.5" fill={n ? REQUEST_HUE[n] : '#24262e'} stroke={n ? 'none' : RULE} strokeWidth="1" opacity={n ? 0.9 : 1} />)}
  </g>;
}
export function DgArchitecture() {
  const table1 = ['A', 'A', 'A', 'A', 'A', 'C', 'C', 'C', 'C', 'C', 'C', 'D', 'D', 'D', 'D', 'D', 'D', 'D', '', '', '', '', '', ''];
  const table0 = ['B', 'B', 'B', 'B', 'B', 'B', 'B', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''];
  const table2 = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''];
  return <Figure id="architecture" caption="Two pools of replicas, each replica four GPUs. The router sends request D (amber) to prefill replica P0 and, at the same moment, names the decode replica that will finish it, D1, which reserves room for D's cache. P0 computes D's keys and values layer by layer. Each layer's slab (layer 0 at the left, layer 79 at the right) crosses the link as soon as it is ready and lands in free blocks of D1's KV memory, the grid of small squares coloured by the request each block belongs to. D1 already holds A's and C's blocks; D0 holds B's. When the last layer arrives, D1 adds D to the batch it is decoding, and D's tokens stream from D1. P0 never decodes, so a burst of arriving prompts cannot stall A, B, C or D.">
    <Drawing mechanism="two-pools" label="Router, prefill pool and decode pool, with one request's KV cache crossing the link layer by layer" width={720} height={380} narrow={{ width: 360, height: 690 }}>
      {small => {
        if (small) {
          return <g>
            <rect x={120} y={10} width={120} height={44} rx="4" fill="transparent" stroke={MUTED} strokeWidth="1.5" />
            <text x={180} y={38} textAnchor="middle" fill={INK}>router</text>
            <Arrow x1={160} y1={54} x2={90} y2={96} tone={REQUEST_HUE.D} />
            <text x={14} y={116} fill={MUTED} className="dg-small">prefill pool</text>
            <Gpus x={14} y={124} label="P0: prefills D" tone={PREFILL_TONE} lit small />
            <Gpus x={190} y={124} label="P1" tone={PREFILL_TONE} small />
            <text x={74} y={226} fill={INK} className="dg-small">D's KV: 80 layer slabs, 1.31 GB</text>
            {Array.from({ length: 80 }, (_, k) => <rect key={k} x={40 + k * 3.3} y={240} width={2.2} height={42} fill={REQUEST_HUE.D} opacity={0.35 + 0.65 * (k / 79)} />)}
            <text x={40} y={302} fill={MUTED} className="dg-small">layer 0</text>
            <text x={40 + 79 * 3.3 + 2.2} y={302} textAnchor="end" fill={MUTED} className="dg-small">layer 79</text>
            <Arrow x1={60} y1={180} x2={60} y2={236} tone={REQUEST_HUE.D} width={3} />
            <Arrow x1={60} y1={312} x2={60} y2={392} tone={REQUEST_HUE.D} width={3} />
            <text x={74} y={350} fill={INK} className="dg-small">link, e.g. 400 Gb/s</text>
            <text x={74} y={370} fill={MUTED} className="dg-small">InfiniBand, or NVLink</text>
            <text x={14} y={412} fill={MUTED} className="dg-small">decode pool</text>
            <text x={346} y={412} textAnchor="end" fill={MUTED} className="dg-small">D1 named by the router</text>
            {[['D0', table0, 420], ['D1', table1, 510], ['D2', table2, 600]].map(([n, cells, y]) => <g key={n}>
              <rect x={14} y={y} width={332} height={78} rx="4" fill={n === 'D1' ? '#ffffff10' : 'transparent'} stroke={n === 'D1' ? 'white' : DECODE_TONE} strokeWidth={n === 'D1' ? 2.5 : 1.4} />
              <text x={24} y={y + 22} fill={INK} className="dg-small">{n}</text>
              <BlockTable x={60} y={y + 12} cells={cells} small />
              {n === 'D1' && <text x={340} y={y + 70} textAnchor="end" fill="#f3d48f" className="dg-small">tokens of D →</text>}
            </g>)}
          </g>;
        }
        return <g>
          <rect x={10} y={160} width={96} height={48} rx="4" fill="transparent" stroke={MUTED} strokeWidth="1.5" />
          <text x={58} y={190} textAnchor="middle" fill={INK}>router</text>
          <Arrow x1={106} y1={176} x2={142} y2={98} tone={REQUEST_HUE.D} />
          <text x={136} y={150} fill={REQUEST_HUE.D} className="dg-small">D</text>
          <text x={150} y={26} fill={MUTED} className="dg-small">prefill pool</text>
          <Gpus x={150} y={36} label="P0: prefills D" tone={PREFILL_TONE} lit />
          <Gpus x={150} y={112} label="P1" tone={PREFILL_TONE} />
          <path d="M58 208 C 60 362, 430 362, 482 238" fill="none" stroke={MUTED} strokeWidth="1.5" strokeDasharray="6 5" />
          <Arrow x1={481} y1={241} x2={490} y2={226} tone={MUTED} width={1.5} />
          <text x={258} y={368} textAnchor="middle" fill={MUTED} className="dg-small">router names D1 up front</text>
          <text x={260} y={190} fill={INK} className="dg-small">D's KV cache: 80 layer slabs, 1.31 GB</text>
          {Array.from({ length: 80 }, (_, k) => <rect key={k} x={262 + k * 2.25} y={200} width={1.5} height={40} fill={REQUEST_HUE.D} opacity={0.35 + 0.65 * (k / 79)} />)}
          <text x={262} y={258} fill={MUTED} className="dg-small">layer 0</text>
          <text x={262 + 79 * 2.25 + 1.5} y={258} textAnchor="end" fill={MUTED} className="dg-small">layer 79</text>
          <Arrow x1={200} y1={92} x2={256} y2={206} tone={REQUEST_HUE.D} width={3} />
          <Arrow x1={446} y1={220} x2={480} y2={220} tone={REQUEST_HUE.D} width={3} />
          <text x={262} y={280} fill={INK} className="dg-small">link: 400 Gb/s</text>
          <text x={262} y={298} fill={MUTED} className="dg-small">InfiniBand, or NVLink</text>
          <text x={490} y={26} fill={MUTED} className="dg-small">decode pool: KV blocks</text>
          {[['D0', table0, 36], ['D1', table1, 150], ['D2', table2, 264]].map(([n, cells, y]) => <g key={n}>
            <rect x={490} y={y} width={220} height={96} rx="4" fill={n === 'D1' ? '#ffffff10' : 'transparent'} stroke={n === 'D1' ? 'white' : DECODE_TONE} strokeWidth={n === 'D1' ? 2.5 : 1.4} />
            <text x={500} y={y + 22} fill={INK} className="dg-small">{n}</text>
            <BlockTable x={540} y={y + 12} cells={cells} />
            {n === 'D1' && <text x={700} y={y + 88} textAnchor="end" fill="#f3d48f" className="dg-small">tokens of D →</text>}
          </g>)}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. Lease life cycle of one request's blocks on the prefill side. */
export function DgLease() {
  const nodes = [
    ['computing', 'computing on P', 'prefill running'],
    ['held', 'held on P', 'lease 30 s starts'],
    ['read', 'claimed by D', 'queued or reading'],
    ['owned', 'owned by D', 'D has a full copy'],
    ['freed', 'freed on P', 'blocks reusable'],
  ];
  return <Figure id="lease" caption="The prefill replica's record of one request's KV blocks. Solid arrows are the normal path: the prefill ends and the lease starts; the decode replica takes the request into its queue and sends heartbeats while the request waits and while it reads the blocks; it reports a full copy, and the prefill replica frees the blocks. The dashed arrows are the lease running out, from either waiting state, because no decode replica took the request or the one that did crashed. The blocks are freed either way, so nothing leaks. A read report that arrives after expiry is refused (rose), and the decode replica must prefill the prompt itself or fail the request.">
    <Drawing mechanism="lease" label="State diagram of a KV block lease: computing, held, claimed by decode (queued or reading), owned by decode, freed, with timeout edges" width={720} height={300} narrow={{ width: 360, height: 560 }}>
      {small => {
        const pos = small
          ? { computing: [20, 14], held: [20, 112], read: [20, 210], owned: [20, 308], freed: [20, 432] }
          : { computing: [10, 30], held: [190, 30], read: [370, 30], owned: [550, 30], freed: [370, 200] };
        const w = small ? 200 : 160, h = 62;
        const mid = (n, side) => {
          const [x, y] = pos[n];
          return { top: [x + w / 2, y], bottom: [x + w / 2, y + h], left: [x, y + h / 2], right: [x + w, y + h / 2] }[side];
        };
        const edge = (a, sa, b, sb, dashed = false, tone = INK) => { const [x1, y1] = mid(a, sa), [x2, y2] = mid(b, sb); return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} tone={tone} dashed={dashed} width={2} />; };
        return <g>
          {nodes.map(([key, title, sub]) => { const [x, y] = pos[key]; return <g key={key}>
            <rect x={x} y={y} width={w} height={h} rx="6" fill={key === 'freed' ? '#ffffff0d' : '#24262e'} stroke={key === 'owned' ? DECODE_TONE : key === 'freed' ? INK : PREFILL_TONE} strokeWidth="1.8" />
            <text x={x + w / 2} y={y + 26} textAnchor="middle" fill={INK}>{title}</text>
            <text x={x + w / 2} y={y + 47} textAnchor="middle" fill={MUTED} className="dg-small">{sub}</text>
          </g>; })}
          {small ? <>
            {edge('computing', 'bottom', 'held', 'top')}
            {edge('held', 'bottom', 'read', 'top')}
            {edge('read', 'bottom', 'owned', 'top')}
            {edge('owned', 'bottom', 'freed', 'top')}
            <path d={`M${pos.held[0] + w} ${pos.held[1] + 31} H 300 V ${pos.freed[1] + 44} H ${pos.freed[0] + w + 8}`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />
            <path d={`M${pos.read[0] + w} ${pos.read[1] + 31} H 270 V ${pos.freed[1] + 20} H ${pos.freed[0] + w + 8}`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />
            <Arrow x1={pos.freed[0] + w + 9} y1={pos.freed[1] + 20} x2={pos.freed[0] + w} y2={pos.freed[1] + 20} tone={INK} />
            <Arrow x1={pos.freed[0] + w + 9} y1={pos.freed[1] + 44} x2={pos.freed[0] + w} y2={pos.freed[1] + 44} tone={INK} />
            <text x={128} y={pos.owned[1] + h + 36} fill={MUTED} className="dg-small">read report</text>
            <text x={290} y={pos.owned[1] + 30} textAnchor="middle" fill={MUTED} className="dg-small" transform={`rotate(-90 290 ${pos.owned[1] + 30})`}>lease expires</text>
            <text x={pos.freed[0]} y={pos.freed[1] + h + 26} fill="#ff9fbd" className="dg-small">late read report: refused;</text>
            <text x={pos.freed[0]} y={pos.freed[1] + h + 46} fill="#ff9fbd" className="dg-small">D recomputes or fails</text>
          </> : <>
            {edge('computing', 'right', 'held', 'left')}
            {edge('held', 'right', 'read', 'left')}
            {edge('read', 'right', 'owned', 'left')}
            <path d={`M${pos.owned[0] + w / 2} ${pos.owned[1] + h} V ${pos.freed[1] + 31} H ${pos.freed[0] + w + 10}`} fill="none" stroke={INK} strokeWidth="2" />
            <Arrow x1={pos.freed[0] + w + 11} y1={pos.freed[1] + 31} x2={pos.freed[0] + w} y2={pos.freed[1] + 31} tone={INK} />
            <text x={pos.owned[0] + w / 2 + 8} y={pos.freed[1] - 34} fill={MUTED} className="dg-small">read report</text>
            <path d={`M${pos.held[0] + w / 2} ${pos.held[1] + h} V ${pos.freed[1] + 31} H ${pos.freed[0] - 10}`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />
            <Arrow x1={pos.freed[0] - 11} y1={pos.freed[1] + 31} x2={pos.freed[0]} y2={pos.freed[1] + 31} tone={INK} dashed />
            <Arrow x1={pos.read[0] + w / 2} y1={pos.read[1] + h} x2={pos.read[0] + w / 2} y2={pos.freed[1]} tone={INK} dashed />
            <text x={pos.held[0] + w / 2 + 8} y={pos.held[1] + h + 34} fill={MUTED} className="dg-small">lease expires</text>
            <text x={pos.read[0] + w / 2 + 8} y={pos.read[1] + h + 34} fill={MUTED} className="dg-small">lease expires</text>
            <text x={pos.freed[0] + w / 2} y={pos.freed[1] + h + 24} textAnchor="middle" fill="#ff9fbd" className="dg-small">late read report: refused; D recomputes or fails</text>
          </>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}
