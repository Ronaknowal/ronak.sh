import { ADAPTER, ARM_HUE, Arrow, Drawing, Figure, INK, LARGE, MUTED, RULE, SMALL, minus } from './ModelRoutingShared.jsx';
import { FEATURE_NAMES, ROWS, arm, largeLatency, routerTrace, smallLatency } from '../../data/model-routing-models.js';

const Box = ({ x, y, w, h, label, sub, sub2, tone = MUTED, selected = false, dashed = false }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="4" fill={`${tone}1c`} stroke={selected ? 'white' : tone} strokeWidth={selected ? 3 : 1.5} strokeDasharray={dashed ? '6 4' : undefined} />
  <text x={x + w / 2} y={y + (sub ? (sub2 ? h / 2 - 14 : h / 2 - 4) : h / 2 + 5)} textAnchor="middle" fill={INK} className="mr-strong">{label}</text>
  {sub && <text x={x + w / 2} y={y + (sub2 ? h / 2 + 6 : h / 2 + 15)} textAnchor="middle" fill={MUTED}>{sub}</text>}
  {sub2 && <text x={x + w / 2} y={y + h / 2 + 24} textAnchor="middle" fill={MUTED}>{sub2}</text>}
</g>;

function Pool({ x, y, w, h, title, tone, replicas, chosen, adapters }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill="none" stroke={chosen ? 'white' : tone} strokeWidth={chosen ? 3 : 1.5} />
    <text x={x + 10} y={y + 20} fill={INK}>{title}</text>
    {Array.from({ length: replicas }, (_, i) => <g key={i}>
      <rect x={x + 10 + i * 44} y={y + 32} width={36} height={36} rx="3" fill={`${tone}33`} stroke={tone} strokeWidth="1.5" />
      {adapters && adapters.map((a, k) => <rect key={a} x={x + 14 + i * 44 + k * 10} y={y + 58} width={8} height={7} fill="#ffc266" />)}
    </g>)}
    {adapters && <text x={x + 14 + replicas * 44} y={y + 56} fill={MUTED}>{`+ adapters: ${adapters.join(', ')}`}</text>}
  </g>;
}

/* 1. Where the model choice is made: client, gateway, model router and three model pools. */
export function MrRouterMap() {
  return <Figure id="router-map" caption="One request (white path) passes the gateway, which checks the caller and its limits, and reaches the model router. The router reads the prompt, the caller and any model the caller asked for, and picks a model pool: here the small model. Each pool runs replicas of one model; the third pool runs one base model with small adapters (amber tabs) for several fine-tuned variants. Dashed arrows are pools this request did not use. Choosing a replica inside the chosen pool is the next decision, taught in Request Routing & Load Balancing.">
    <Drawing mechanism="router-map" label="Client, gateway, model router and three model pools; the request goes to the small model pool" width={720} height={360} narrow={{ width: 360, height: 656 }}>
      {small => (small
        ? <g>
          <Box x={110} y={8} w={140} h={50} label="client" />
          <Arrow x1={180} y1={58} x2={180} y2={88} tone="white" />
          <Box x={90} y={90} w={180} h={62} label="gateway" sub="caller, limits" />
          <Arrow x1={180} y1={152} x2={180} y2={182} tone="white" />
          <Box x={50} y={184} w={260} h={92} label="model router" sub="reads prompt, caller" sub2="picks a model pool" selected />
          <Arrow x1={110} y1={276} x2={110} y2={312} tone="white" />
          <path d="M310 230 H332 V576" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="6 5" />
          <Arrow x1={332} y1={466} x2={292} y2={466} dashed />
          <Arrow x1={332} y1={576} x2={292} y2={576} dashed />
          <Pool x={20} y={314} w={270} h={84} title="small model pool" tone={SMALL} replicas={3} chosen />
          <Pool x={20} y={424} w={270} h={84} title="large model pool" tone={LARGE} replicas={2} />
          <Pool x={20} y={534} w={270} h={84} title="base + adapters" tone={ADAPTER} replicas={1} adapters={['sql', 'legal']} />
          <text x={20} y={640} fill={MUTED}>next: pick a replica in the pool</text>
        </g>
        : <g>
          <Box x={8} y={150} w={92} h={50} label="client" />
          <Arrow x1={100} y1={175} x2={124} y2={175} tone="white" />
          <Box x={126} y={140} w={116} h={70} label="gateway" sub="caller, limits" />
          <Arrow x1={242} y1={175} x2={266} y2={175} tone="white" />
          <Box x={268} y={120} w={160} h={110} label="model router" sub="reads prompt, caller" sub2="picks a pool" selected />
          <Arrow x1={428} y1={150} x2={458} y2={70} tone="white" />
          <Arrow x1={428} y1={175} x2={458} y2={175} dashed />
          <Arrow x1={428} y1={205} x2={458} y2={282} dashed />
          <Pool x={460} y={20} w={252} h={84} title="small model pool" tone={SMALL} replicas={3} chosen />
          <Pool x={460} y={132} w={252} h={84} title="large model pool" tone={LARGE} replicas={2} />
          <Pool x={460} y={244} w={252} h={84} title="base + adapters" tone={ADAPTER} replicas={1} adapters={['sql', 'legal']} />
          <text x={460} y={346} fill={MUTED}>next: pick a replica in the pool</text>
        </g>)}
    </Drawing>
  </Figure>;
}

/* 2. The learned router's arithmetic for two test requests. */
export const TRACE_ROWS = [141, 3];
const CATEGORY_TEXT = ['chat', 'extraction', 'code', 'reasoning'];
const signed = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;

function TraceBlock({ row, y0, small, theta }) {
  const r = ROWS[row], t = routerTrace(r);
  const goesSmall = t.p >= theta;
  const right = goesSmall ? r.smallRight : r.largeRight;
  const names = ['bias b', ...FEATURE_NAMES];
  const values = [t.b, ...t.parts];
  const raw = ['', `ln ${r.promptTokens}`, r.hasCode ? 'yes' : 'no', String(r.reasoningWords), String(r.questions)];
  const nameX = small ? 8 : 10, zero = small ? 222 : 300, scale = small ? 38 : 60, valueX = small ? 300 : 420;
  const rowH = 26, top = y0 + (small ? 58 : 40);
  const decisionX = small ? 8 : 480, decisionY = small ? top + 5 * rowH + 24 : top + 4;
  const tone = goesSmall ? SMALL : LARGE;
  return <g>
    <text x={nameX} y={y0 + 18} fill={INK} className="mr-strong">{small ? `request ${row} (${CATEGORY_TEXT[r.category]})` : `request ${row} (${CATEGORY_TEXT[r.category]}): ${r.promptTokens} prompt tokens, ${r.hasCode ? 'code' : 'no code'}, ${r.reasoningWords} reasoning phrases, ${r.questions} question${r.questions > 1 ? 's' : ''}`}</text>
    {small && <text x={nameX} y={y0 + 40} fill={MUTED}>{`${r.promptTokens} tokens, ${r.hasCode ? 'code' : 'no code'}, ${r.reasoningWords} reasoning, ${r.questions} question${r.questions > 1 ? 's' : ''}`}</text>}
    <line x1={zero} x2={zero} y1={top - 6} y2={top + 5 * rowH - 4} stroke={RULE} strokeWidth="1.5" />
    {values.map((v, i) => {
      const y = top + i * rowH, x2 = zero + v * scale;
      return <g key={i}>
        <text x={nameX} y={y + 13} fill={MUTED}>{small ? names[i].replace('log prompt tokens', 'log tokens').replace('reasoning phrases', 'reasoning') : `${names[i]}${raw[i] ? ` (${raw[i]})` : ''}`}</text>
        <rect x={Math.min(zero, x2)} y={y} width={Math.max(1.5, Math.abs(x2 - zero))} height={16} fill={v >= 0 ? SMALL : LARGE} opacity="0.8" />
        <text x={valueX} y={y + 13} textAnchor="end" fill={INK}>{signed(v)}</text>
      </g>;
    })}
    <text x={decisionX} y={decisionY + 10} fill={INK}>{`z = sum = ${minus(t.z.toFixed(2))}`}</text>
    <text x={decisionX} y={decisionY + 34} fill={INK}>{`P(small right) = ${t.p.toFixed(2)}`}</text>
    <text x={decisionX} y={decisionY + 58} fill={tone} className="mr-strong">{`${goesSmall ? '≥' : '<'} θ = ${theta.toFixed(2)}: ${goesSmall ? 'small' : 'large'} model`}</text>
    <text x={decisionX} y={decisionY + 82} fill={right ? INK : '#ff9fbd'}>{right ? 'its answer is right' : 'its answer is wrong'}</text>
    {!right && <text x={decisionX} y={decisionY + 106} fill={MUTED}>{`the ${goesSmall ? 'large' : 'small'} model was ${(goesSmall ? r.largeRight : r.smallRight) ? 'right' : 'wrong'}`}</text>}
  </g>;
}

export function MrLearnedTrace() {
  return <Figure id="learned-trace" caption="Two test requests through the learned router. Each bar is one term of z: the bias plus weight × standardised feature. Bars to the right (cyan) push towards the small model, bars to the left (violet) towards the large one. The sigmoid of z is the router's probability that the small model will be right, compared with θ = 0.50. Request 141 (id r0741 in the programme output below) is a short chat prompt with no warning signs, so the router is confident, and wrong: nothing in the four features shows what makes this question hard. Request 3 (id r0603) has three reasoning phrases and goes to the large model, which answers it correctly.">
    <Drawing mechanism="learned-router" label="Learned router contributions, probability and decision for two requests" width={720} height={420} narrow={{ width: 360, height: 760 }}>
      {small => <g>
        <TraceBlock row={TRACE_ROWS[0]} y0={0} small={small} theta={0.5} />
        <line x1={0} x2={small ? 360 : 720} y1={small ? 378 : 206} y2={small ? 378 : 206} stroke="#30333c" />
        <TraceBlock row={TRACE_ROWS[1]} y0={small ? 392 : 220} small={small} theta={0.5} />
      </g>}
    </Drawing>
  </Figure>;
}

/* 3. The cascade: confidence check, accept or escalate, on a shared time axis. */
export const CASCADE_ROWS = { accepted: 107, escalated: 204 };
export const CASCADE_TAU = -1.5;

export function MrCascadePath() {
  const a = ROWS[CASCADE_ROWS.accepted], e = ROWS[CASCADE_ROWS.escalated];
  const aS = smallLatency(a), eS = smallLatency(e), eL = largeLatency(e);
  return <Figure id="cascade-path" caption={`Every request first goes to the small model (cyan). Its answer comes with a confidence score: the lowest log-probability among the tokens it generated. Request A scores ${minus(a.confidence.toFixed(2))}, above the threshold τ = ${minus(CASCADE_TAU.toFixed(1))}, so its answer is returned after ${aS.toFixed(2)} s at the small model's price, r. Request B scores ${minus(e.confidence.toFixed(2))}; its small answer is thrown away and the large model (violet) answers from the start, so B pays both models, r + 1, and waits ${(eS + eL).toFixed(2)} s instead of ${eL.toFixed(2)} s. Costs are in units of one large-model request.`}>
    <Drawing mechanism="cascade-path" label="Two requests through a small-then-large cascade with a confidence threshold" width={720} height={330} narrow={{ width: 360, height: 470 }}>
      {small => {
        const gx0 = small ? 30 : 140, gx1 = small ? 340 : 700;
        const gx = c => gx0 + (c + 5) / 5 * (gx1 - gx0);
        const tx0 = small ? 30 : 140, tx1 = small ? 340 : 700, span = 8;
        const tx = s => tx0 + s / span * (tx1 - tx0);
        const gy = small ? 70 : 64;
        const laneA = small ? 190 : 150, laneB = small ? 300 : 222, axisY = small ? 410 : 284;
        const tau = gx(CASCADE_TAU);
        return <g>
          <text x={small ? 8 : 10} y={gy - 44} fill={MUTED}>small model confidence</text>
          <rect x={gx0} y={gy - 12} width={tau - gx0} height={24} fill={`${LARGE}22`} />
          <line x1={gx0} x2={gx1} y1={gy} y2={gy} stroke={RULE} strokeWidth="2" />
          {[-5, -4, -3, -2, -1, 0].map(c => <g key={c}>
            <line x1={gx(c)} x2={gx(c)} y1={gy + 12} y2={gy + 18} stroke={MUTED} />
            <text x={gx(c)} y={gy + 34} textAnchor="middle" fill={MUTED}>{minus(c)}</text>
          </g>)}
          <line x1={tau} x2={tau} y1={gy - 22} y2={gy + 14} stroke="white" strokeWidth="2" strokeDasharray="5 4" />
          <text x={tau + 6} y={gy - 40} fill={INK}>{`τ = ${minus(CASCADE_TAU.toFixed(1))}`}</text>
          <circle cx={gx(a.confidence)} cy={gy} r="7" fill={SMALL} stroke="#121318" strokeWidth="2" />
          <text x={gx(a.confidence)} y={gy - 16} textAnchor="middle" fill={INK}>A</text>
          <circle cx={gx(e.confidence)} cy={gy} r="7" fill={SMALL} stroke="#121318" strokeWidth="2" />
          <text x={gx(e.confidence)} y={gy - 16} textAnchor="middle" fill={INK}>B</text>
          <text x={gx0 + 4} y={gy + 54} fill={MUTED}>{small ? 'left of τ: escalate' : 'shaded, left of τ: escalate to the large model'}</text>

          <text x={small ? 8 : 10} y={laneA - (small ? 34 : 0) + 4} fill={INK} className="mr-strong">A</text>
          <rect x={tx(0)} y={laneA - 14} width={tx(aS) - tx(0)} height={24} rx="2" fill={`${SMALL}55`} stroke={SMALL} />
          {small ? <text x={tx0} y={laneA - 22} fill={MUTED}>{`small ${aS.toFixed(2)} s, kept`}</text>
            : <text x={tx(0) + 8} y={laneA + 4} fill={INK}>small</text>}
          <text x={tx(aS) + 8} y={laneA + 4} fill={INK}>{small ? `cost r` : `kept: returned at ${aS.toFixed(2)} s, cost r`}</text>

          <text x={small ? 8 : 10} y={laneB - (small ? 34 : 0) + 4} fill={INK} className="mr-strong">B</text>
          <rect x={tx(0)} y={laneB - 14} width={tx(eS) - tx(0)} height={24} rx="2" fill={`${SMALL}55`} stroke={SMALL} />
          <rect x={tx(eS)} y={laneB - 14} width={tx(eS + eL) - tx(eS)} height={24} rx="2" fill={`${LARGE}55`} stroke={LARGE} />
          {small ? <text x={tx0} y={laneB - 22} fill={MUTED}>{`small, then large: ${(eS + eL).toFixed(2)} s`}</text>
            : <text x={tx(0) + 8} y={laneB + 4} fill={INK}>small</text>}
          <text x={tx(eS) + 8} y={laneB + 4} fill={INK}>large</text>
          <text x={tx0} y={laneB + 32} fill={INK}>{small ? 'escalated: cost r + 1' : `escalated: returned at ${(eS + eL).toFixed(2)} s, cost r + 1`}</text>

          <line x1={tx0} x2={tx1} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 2, 4, 6, 8].map(s => <g key={s}>
            <line x1={tx(s)} x2={tx(s)} y1={axisY} y2={axisY + 6} stroke={MUTED} />
            <text x={tx(s)} y={axisY + 22} textAnchor="middle" fill={MUTED}>{s}</text>
          </g>)}
          <text x={tx1} y={axisY + 42} textAnchor="end" fill={MUTED}>seconds after arrival</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. A/B assignment by turn versus by conversation. */
export function MrSessionKeys() {
  const convs = ['conv-1', 'conv-2', 'conv-3'];
  const grids = [
    { title: 'key = conversation:turn', at: (c, t) => arm(`${c}:turn-${t}`, 50) },
    { title: 'key = conversation', at: c => arm(c, 50) },
  ];
  return <Figure id="session-keys" caption="Three conversations of four turns, with half of all keys sent to the challenger (amber) and half to the champion (blue). Hashing the turn mixes the two models inside conversations 1 and 2: each model reads the other's previous answers as its own history, and neither conversation measures either model. Hashing the conversation keeps every turn on one model. The assignments are the FNV-1a hashes printed by champion_challenger.py.">
    <Drawing mechanism="session-keys" label="Champion and challenger assignments per turn and per conversation" width={720} height={200} narrow={{ width: 360, height: 400 }}>
      {small => <g>
        {grids.map((g, k) => {
          const x0 = small ? 10 : 10 + k * 360, y0 = small ? k * 200 : 0;
          return <g key={g.title}>
            <text x={x0} y={y0 + 20} fill={INK} className="mr-strong">{g.title}</text>
            {[1, 2, 3, 4].map(t => <text key={t} x={x0 + 96 + (t - 1) * 62 + 29} y={y0 + 46} textAnchor="middle" fill={MUTED}>{`turn ${t}`}</text>)}
            {convs.map((c, i) => <g key={c}>
              <text x={x0} y={y0 + 76 + i * 44} fill={MUTED}>{c}</text>
              {[1, 2, 3, 4].map(t => {
                const which = g.at(c, t);
                return <g key={t}>
                  <rect x={x0 + 96 + (t - 1) * 62} y={y0 + 56 + i * 44} width={58} height={32} rx="3" fill={`${ARM_HUE[which]}44`} stroke={ARM_HUE[which]} strokeWidth="1.5" />
                  <text x={x0 + 96 + (t - 1) * 62 + 29} y={y0 + 77 + i * 44} textAnchor="middle" fill={INK}>{which === 'champion' ? 'champ' : 'chall'}</text>
                </g>;
              })}
            </g>)}
          </g>;
        })}
      </g>}
    </Drawing>
  </Figure>;
}

/* 5. GPU memory: full copies versus one base with adapters (numbers from adapter_memory.py). */
export function MrGpuMemory() {
  const bars = [
    { title: 'one fine-tuned copy per GPU (10 GPUs for 10 variants)', parts: [['weights 16 GB', 16, ADAPTER], ['KV cache and free 64 GB', 64, null]] },
    { title: 'two full copies on one GPU', parts: [['copy 1', 16, ADAPTER], ['copy 2', 16, ADAPTER], ['KV cache and free 48 GB', 48, null]] },
    { title: 'one base + 10 rank-16 adapters', parts: [['base 16 GB', 16, ADAPTER], ['', 0.27, '#ffc266'], ['KV cache and free 63.7 GB', 63.73, null]] },
  ];
  return <Figure id="gpu-memory" caption="Each bar is one 80 GB GPU drawn to scale. A full copy of an 8-billion-parameter model in bfloat16 takes 16 GB. Ten rank-16 LoRA adapters on its four attention projections take 0.27 GB together, a sliver at this scale (amber, marked), so ten variants fit on one GPU with almost all the rest left for the KV cache. The memory figures are printed by adapter_memory.py.">
    <Drawing mechanism="gpu-memory" label="Three 80 GB GPUs: dedicated copy, two copies, base plus ten adapters" width={720} height={270} narrow={{ width: 360, height: 330 }}>
      {small => {
        const x0 = small ? 10 : 10, x1 = small ? 350 : 710, k = (x1 - x0) / 80;
        const rowH = small ? 106 : 86;
        return <g>
          {bars.map((b, i) => {
            const y = 10 + i * rowH;
            let x = x0;
            return <g key={b.title}>
              <text x={x0} y={y + 16} fill={INK}>{small ? b.title.replace(' (10 GPUs for 10 variants)', '').replace('one fine-tuned copy per GPU', 'one copy per GPU') : b.title}</text>
              {b.parts.map(([label, gbs, tone], j) => {
                const w = Math.max(gbs * k, tone === '#ffc266' ? 3 : 0), px = x;
                x += w;
                return <g key={j}>
                  <rect x={px} y={y + 26} width={w} height={28} fill={tone ? `${tone}55` : '#24262e'} stroke={tone || RULE} strokeWidth={tone === '#ffc266' ? 2 : 1} />
                  {label && (small && j < b.parts.length - 1
                    ? null
                    : <text x={tone ? px + 6 : px + 8} y={y + 45} fill={INK}>{small && !tone ? `free ${label.match(/[\d.]+ GB/)[0]}` : label}</text>)}
                  {tone === '#ffc266' && <g>
                    <line x1={px + 1.5} x2={px + 1.5} y1={y + 56} y2={y + 64} stroke="#ffc266" strokeWidth="2" />
                    <text x={px + 6} y={y + 76} fill="#ffc266">10 adapters: 0.27 GB</text>
                  </g>}
                </g>;
              })}
              {small && <text x={x0} y={y + (i < 2 ? 76 : 96)} fill={MUTED}>{['weights 16 GB', 'two copies, 16 GB each', 'base 16 GB'][i]}</text>}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}
