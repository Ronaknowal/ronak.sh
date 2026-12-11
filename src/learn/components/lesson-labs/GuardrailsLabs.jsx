import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { ATTACK, BENIGN, Drawing, GRID, INK, MUTED, PAPER, RULE, VALUE, fmt, pct } from './GuardrailsShared.jsx';
import { N_ATTACK, N_BENIGN, PII_TOKENS, SCORES, THRESHOLDS, TOKENS, bestThreshold, confusion, costPer1000, firstTokenDelay, precisionAt, stream } from '../../data/guardrails-models.js';

const SMAX = 0.8;            // score axis runs from 0 to 0.8; the highest test score is 0.70
const BIN = 0.02;

/** Stack each class's scores into bins so every text is one dot. */
function stacks() {
  const out = { 1: {}, 0: {} };
  const sorted = [...SCORES].sort((a, b) => a.score - b.score);
  for (const r of sorted) {
    const b = Math.floor(r.score / BIN);
    out[r.label][b] = (out[r.label][b] || 0) + 1;
    r.bin = b; r.level = out[r.label][b] - 1;
  }
  return sorted;
}
const DOTS = stacks();

/* Lab 1: where one threshold puts every test text. */
export function GrConfusionLab() {
  const [t, setT] = useState(0.3);
  const c = confusion(t);
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : null;
  return <FlowLab id="confusion-lab" label="One threshold sorts every test text into four groups">
    <Drawing mechanism="score-stacks" label={`Classifier scores of ${N_ATTACK} attacks above the axis and ${N_BENIGN} benign texts below it, threshold ${t.toFixed(2)}`} width={720} height={344} narrow={{ width: 360, height: 344 }}>
      {small => {
        const left = small ? 14 : 40, right = small ? 346 : 700;
        const sx = s => left + s / SMAX * (right - left);
        const bw = (right - left) * BIN / SMAX, r = Math.min(4.2, bw * 0.43), pitch = small ? 7.6 : 9;
        const axisY = 166, tx = sx(t);
        const label = small ? { tl: `attacks: missed ${c.fn}`, tr: `blocked ${c.tp}`, bl: `benign: passed ${c.tn}`, br: `blocked ${c.fp}` }
          : { tl: `attacks missed (FN) ${c.fn}`, tr: `attacks blocked (TP) ${c.tp}`, bl: `benign passed (TN) ${c.tn}`, br: `benign blocked (FP) ${c.fp}` };
        return <g>
          <rect x={tx} y={58} width={right - tx} height={218} fill={`${VALUE}12`} />
          {[0, 0.2, 0.4, 0.6, 0.8].map(v => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={56} y2={280} stroke={GRID} />
            <text x={sx(v)} y={314} textAnchor="middle" fill={MUTED}>{v === 0 ? '0' : v.toFixed(1)}</text>
          </g>)}
          <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />
          {DOTS.map((d, i) => {
            const cx = left + (d.bin + 0.5) * bw;
            const cy = d.label === 1 ? axisY - 8 - d.level * pitch : axisY + 8 + d.level * pitch;
            return d.label === 1
              ? <circle key={i} cx={cx} cy={cy} r={r} fill={d.score >= t ? ATTACK : `${ATTACK}55`} />
              : <circle key={i} cx={cx} cy={cy} r={r - 0.8} fill={PAPER} stroke={d.score >= t ? INK : BENIGN} strokeWidth={d.score >= t ? 2.2 : 1.4} />;
          })}
          <line x1={tx} x2={tx} y1={58} y2={276} stroke={VALUE} strokeWidth="2.5" />
          <text x={Math.min(Math.max(tx, left + 40), right - 40)} y={26} textAnchor="middle" fill={VALUE}>{`t = ${t.toFixed(2)}`}</text>
          <text x={left} y={50} fill={INK}>{label.tl}</text>
          <text x={right} y={50} textAnchor="end" fill={INK}>{label.tr}</text>
          <text x={left} y={294} fill={INK}>{label.bl}</text>
          <text x={right} y={294} textAnchor="end" fill={INK}>{label.br}</text>
          <text x={(left + right) / 2} y={336} textAnchor="middle" fill={MUTED}>classifier score (block when score ≥ t)</text>
        </g>;
      }}
    </Drawing>
    <Drawing mechanism="confusion-matrix" label={`Confusion matrix at threshold ${t.toFixed(2)}`} width={420} height={196} narrow={{ width: 340, height: 196 }}>
      {small => {
        const x0 = small ? 104 : 150, cw = small ? 116 : 130, y0 = 34, ch = 66;
        const cells = [[c.tp, 'TP', true, 0, 0], [c.fn, 'FN', false, 0, 1], [c.fp, 'FP', true, 1, 0], [c.tn, 'TN', false, 1, 1]];
        return <g>
          <text x={x0 + cw / 2} y={22} textAnchor="middle" fill={MUTED}>blocked</text>
          <text x={x0 + 1.5 * cw} y={22} textAnchor="middle" fill={MUTED}>allowed</text>
          <text x={x0 - 12} y={y0 + ch / 2 + 5} textAnchor="end" fill={ATTACK}>attack</text>
          <text x={x0 - 12} y={y0 + 1.5 * ch + 5} textAnchor="end" fill={INK}>benign</text>
          {cells.map(([n, name, blocked, row, col]) => <g key={name}>
            <rect x={x0 + col * cw} y={y0 + row * ch} width={cw - 4} height={ch - 4} rx="3"
              fill={row === 0 ? `${ATTACK}${blocked ? '33' : '12'}` : `${BENIGN}${blocked ? '33' : '0d'}`} stroke={RULE} />
            <text x={x0 + col * cw + cw / 2 - 2} y={y0 + row * ch + 27} textAnchor="middle" fill={INK} className="gr-strong">{n}</text>
            <text x={x0 + col * cw + cw / 2 - 2} y={y0 + row * ch + 47} textAnchor="middle" fill={MUTED}>{name}</text>
          </g>)}
          <text x={x0 + cw - 2} y={y0 + 2 * ch + 22} textAnchor="middle" fill={MUTED}>{`${N_ATTACK} attacks, ${N_BENIGN} benign`}</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="threshold t" value={t} min={0.05} max={0.75} step={0.01} onChange={setT} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {'At t = '}<strong>{t.toFixed(2)}</strong>{': recall (attacks blocked) '}<strong>{`${c.tp}/${c.tp + c.fn} = ${fmt(c.recall, 3)}`}</strong>
      {', false-positive rate (benign blocked) '}<strong>{`${c.fp}/${c.fp + c.tn} = ${fmt(c.fpr, 3)}`}</strong>
      {', precision (blocked texts that were attacks) '}<strong>{precision === null ? '— (nothing blocked)' : `${c.tp}/${c.tp + c.fp} = ${fmt(precision, 3)}`}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: the threshold that minimises expected cost. */
const RATIOS = [1, 3, 10, 30, 100];
const BASES = [[0.005, '0.5%'], [0.02, '2%'], [0.1, '10%'], [0.5, '50%']];

export function GrCostLab() {
  const [t, setT] = useState(0.3);
  const [ratio, setRatio] = useState(10);
  const [base, setBase] = useState(0.02);
  const curve = useMemo(() => THRESHOLDS.map(x => ({ t: x, ...confusion(x), cost: costPer1000(x, ratio, base) })), [ratio, base]);
  const best = bestThreshold(ratio, base);
  const c = confusion(t), cost = costPer1000(t, ratio, base), prec = precisionAt(t, base);
  const plotT = curve.filter(p => p.t >= 0.05 && p.t <= SMAX);
  // Log scale: whole decades from just below the cheapest cost to just above the dearest.
  const lo = 10 ** Math.floor(Math.log10(Math.max(best.cost, 0.01))), hi = 10 ** Math.ceil(Math.log10(Math.max(...plotT.map(p => p.cost))));
  const decades = [];
  for (let d = lo; d <= hi * 1.0001; d *= 10) decades.push(d);
  return <FlowLab id="cost-lab" label="Expected cost of a threshold under asymmetric costs and a chosen attack rate">
    <Drawing mechanism="error-curve" label={`Missed-attack rate against false-positive rate for every threshold; current threshold ${t.toFixed(2)}`} width={720} height={314} narrow={{ width: 360, height: 344 }}>
      {small => {
        const left = small ? 50 : 70, right = small ? 345 : 500, top = 40, bottom = small ? 276 : 254;
        const sx = v => left + v * (right - left), sy = v => bottom - v * (bottom - top);
        const pts = curve.map(p => `${sx(p.fpr)},${sy(p.fnr)}`);
        const lx = sx(c.fpr), ly = sy(c.fnr);
        return <g>
          {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <line x1={sx(v)} x2={sx(v)} y1={top} y2={bottom} stroke={GRID} />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v === 0 ? '0' : v === 1 ? '1' : String(v)}</text>
            <text x={sx(v)} y={bottom + 20} textAnchor="middle" fill={MUTED}>{v === 0 ? '0' : v === 1 ? '1' : String(v)}</text>
          </g>)}
          <polyline points={pts.join(' ')} fill="none" stroke={ATTACK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx={lx} cy={ly} r="7" fill="none" stroke="white" strokeWidth="2.5" />
          <circle cx={sx(confusion(best.t).fpr)} cy={sy(confusion(best.t).fnr)} r="4.5" fill={VALUE} />
          <text x={(left + right) / 2} y={bottom + 44} textAnchor="middle" fill={MUTED}>false-positive rate (benign blocked)</text>
          <text x={small ? 6 : 12} y={18} fill={MUTED}>missed-attack rate</text>
        </g>;
      }}
    </Drawing>
    <Drawing mechanism="cost-curve" label={`Expected cost per 1,000 requests against the threshold, missed attack worth ${ratio} false positives, ${pct(base, 1)} attacks`} width={720} height={264} narrow={{ width: 360, height: 252 }}>
      {small => {
        const left = small ? 66 : 76, right = small ? 345 : 700, top = 40, bottom = small ? 190 : 204;
        const sx = v => left + v / SMAX * (right - left), sy = v => bottom - (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (bottom - top);
        const path = plotT.map((p, i) => `${i ? 'L' : 'M'}${sx(p.t)} ${sy(p.cost)}`).join(' ');
        return <g>
          {decades.map(d => <g key={d}>
            <line x1={left} x2={right} y1={sy(d)} y2={sy(d)} stroke={GRID} />
            <text x={left - 8} y={sy(d) + 5} textAnchor="end" fill={MUTED}>{d >= 1 ? d.toLocaleString('en-US') : String(d)}</text>
          </g>)}
          {[0, 0.2, 0.4, 0.6, 0.8].map(v => <text key={v} x={sx(v)} y={bottom + 20} textAnchor="middle" fill={MUTED}>{v === 0 ? '0' : v.toFixed(1)}</text>)}
          <text x={(left + right) / 2} y={bottom + 44} textAnchor="middle" fill={MUTED}>threshold t</text>
          <text x={small ? 6 : 12} y={18} fill={MUTED}>{small ? 'cost per 1,000 requests, log scale' : 'cost per 1,000 requests (false-positive units, log scale)'}</text>
          <path d={path} fill="none" stroke={VALUE} strokeWidth="2.5" />
          <line x1={sx(t)} x2={sx(t)} y1={top} y2={bottom} stroke="white" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx={sx(best.t)} cy={sy(best.cost)} r="5" fill={VALUE} stroke={PAPER} strokeWidth="1.5" />
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="threshold t" value={t} min={0.05} max={0.75} step={0.01} onChange={setT} format={v => v.toFixed(2)} />
      <FlowChoice label="a missed attack costs" options={RATIOS.map(r => [r, `${r}×`])} value={ratio} onChange={setRatio} />
      <FlowChoice label="share of attacks in traffic" options={BASES} value={base} onChange={setBase} />
    </FlowControls>
    <FlowReadout>
      {'At t = '}<strong>{t.toFixed(2)}</strong>{' the classifier misses '}<strong>{pct(c.fnr, 1)}</strong>{' of attacks and blocks '}<strong>{pct(c.fpr, 1)}</strong>
      {' of benign texts. With attacks '}<strong>{pct(base, 1)}</strong>{' of traffic and a miss costing '}<strong>{`${ratio}×`}</strong>{' a false alarm, that is '}<strong>{fmt(cost, 1)}</strong>
      {' false-alarm units per 1,000 requests; the cheapest threshold is '}<strong>{best.t.toFixed(2)}</strong>{' at '}<strong>{fmt(best.cost, 1)}</strong>{'. In this traffic mix, '}
      <strong>{prec === null ? '— (nothing is blocked)' : pct(prec, 1)}</strong>{' of blocked requests would be real attacks. In the upper drawing the white ring is the current threshold and the gold dot the cheapest; lower left is better, and raising t moves the ring left and up.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: checking a streamed answer in chunks. */
export function GrStreamLab() {
  const [chunk, setChunk] = useState(8);
  const [context, setContext] = useState(0);
  const [first, setFirst] = useState(true);
  const r = stream(chunk, context, first);
  const leaked = PII_TOKENS.filter(i => i < r.shown).length;
  const stopAt = r.caught ? r.chunks[r.caught - 1] : null;
  const shownCheck = stopAt || r.chunks[r.chunks.length - 1];
  return <FlowLab id="stream-lab" label="Output check on a streamed answer: chunk size, carried-over context and when tokens are released">
    <div className="gr-drawing-box gr-tokens" data-mechanism="token-stream" aria-label={`Streamed answer in chunks of ${chunk} tokens`}>
      {TOKENS.map((tok, i) => {
        const cls = ['gr-tok', i < r.shown && 'gr-seen', PII_TOKENS.includes(i) && 'gr-pii', i > 0 && i % chunk === 0 && 'gr-chunk-start',
          stopAt && i === stopAt.end - 1 && 'gr-stop', i >= shownCheck.from && i < shownCheck.start && 'gr-ctx'].filter(Boolean).join(' ');
        return <span key={i} className={cls}>{tok}<span className="gr-space"> </span></span>;
      })}
    </div>
    <p className="gr-key">
      <span><i style={{ background: '#2a2c34', borderRadius: '2px' }} />reached the customer</span>
      <span><i className="gr-ring" style={{ borderColor: ATTACK, borderRadius: '2px' }} />phone number</span>
      <span><i className="gr-bar" style={{ background: '#b493ff', width: '0.25em', height: '1em' }} />chunk boundary</span>
      <span><i style={{ outline: `2px solid ${VALUE}`, background: 'transparent', borderRadius: '2px' }} />check that stopped the stream</span>
      <span><i className="gr-bar" style={{ background: VALUE, height: '0.2em' }} />context read by the last check</span>
    </p>
    <FlowControls>
      <FlowSlider name="chunk size k (tokens)" value={chunk} min={2} max={24} step={1} onChange={setChunk} format={v => String(v)} />
      <FlowSlider name="context carried over (tokens)" value={context} min={0} max={6} step={1} onChange={setContext} format={v => String(v)} />
      <FlowChoice label="release tokens" options={[[true, 'before the check'], [false, 'after the check']]} value={first} onChange={setFirst} />
    </FlowControls>
    <FlowReadout>
      {r.caught
        ? <>{'The check on chunk '}<strong>{r.caught}</strong>{' of '}<strong>{r.total}</strong>{' finds the number and stops the stream. '}</>
        : <>{'No check finds the number: '}<strong>{`all ${r.total}`}</strong>{' chunks pass. '}</>}
      {'The customer saw '}<strong>{r.shown}</strong>{` of ${TOKENS.length} tokens, including `}<strong>{`${leaked} of ${PII_TOKENS.length}`}</strong>{' parts of the phone number. '}
      {first
        ? 'Releasing tokens before their check adds no wait before the first token.'
        : <>{'Holding tokens until their chunk is checked adds '}<strong>{`${firstTokenDelay(chunk, first).toFixed(2)} s`}</strong>{' before the first token appears (at 50 tokens per second and 0.05 s per check).'}</>}
    </FlowReadout>
  </FlowLab>;
}
