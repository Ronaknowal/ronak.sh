import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { DOCS, IGNORE, NLL, NLL3, padBatch, slots, allowedMatrix, packRow, lossRule, CU_SEQLENS } from '../../data/lm-batches-model.js';
import { DOC_COLOR, PAD_COLOR, T, Cell, pieceText } from './LmBatchDrawings.jsx';
import './lm-batches.css';

const MINUS = '−';
const fixed = (value, digits = 3) => value.toFixed(digits).replace('-', MINUS);
const quote = piece => `‘${pieceText(piece)}’`;
const range = keys => (keys.length === 0 ? 'no key' : keys.length === 1 ? `key ${keys[0]}` : `keys ${keys[0]}–${keys.at(-1)}`);

function Matrix({ cells, allowed, query, cw, rh, left, top, docOf }) {
  return <g>
    {cells.map((q, i) => {
      const y = top + i * rh;
      const empty = !allowed[i].some(Boolean);
      return <g key={i}>
        {i === query && <rect x={2} y={y - 1} width={left + cells.length * cw} height={rh} rx={4} fill="none" stroke="#ffffff" strokeWidth={2} />}
        <T x={left - 12} y={y + rh / 2 + 5} fill={i === query ? '#ffffff' : '#b9b9b9'} weight={i === query ? 700 : 400}>{i}</T>
        {!empty && cells.map((k, j) => {
          const ok = allowed[i][j];
          const color = DOC_COLOR[docOf(k)];
          return <rect key={j} x={left + j * cw + 2} y={y + 2} width={cw - 4} height={rh - 5} rx={3}
            fill={ok ? color : 'none'} fillOpacity={ok ? (i === query ? 0.55 : 0.3) : 0}
            stroke={ok ? color : '#4d4d4d'} strokeWidth={1} strokeDasharray={ok ? undefined : '2 3'} />;
        })}
        {empty && <T x={left + (cells.length * cw) / 2} y={y + rh / 2 + 5} fill="#f3d48f" size={13}>no allowed key</T>}
      </g>;
    })}
  </g>;
}

// Lab 1: one padded row, its causal + padding pattern and the traced slot.
export function PaddedMaskLab() {
  const [side, setSide] = useState('right');
  const [row, setRow] = useState(0);
  const [query, setQuery] = useState(2);
  const cells = padBatch(side)[row];
  const allowed = allowedMatrix(cells);
  const pairs = slots(cells);
  const cw = 40, rh = 30, left = 34, top = 92;
  const keys = allowed[query].map((ok, j) => (ok ? j : null)).filter(j => j !== null);
  const q = cells[query];
  const target = pairs[query]?.target;
  const counted = pairs[query]?.counted;
  const total = pairs.filter(p => p.counted).length;
  const svgW = left + cells.length * cw + 48;
  return <FlowLab id="lmb-padded-mask-lab" label="Which positions may a slot read, and does its target count?">
    <svg viewBox={`0 0 ${svgW} ${top + cells.length * rh + 8}`} className="lmb-svg lmb-svg--lab" role="img"
      aria-label={`Row ${row}, ${side} padding. Query ${query} may read ${range(keys)}.`}>
      <T x={left} y={14} anchor="start" fill="#c9c9c9">key position j →</T>
      <T x={left + cells.length * cw + 24} y={14} fill="#c9c9c9">target</T>
      {cells.map((k, j) => {
        const x = left + j * cw;
        return <g key={j}>
          <T x={x + cw / 2} y={36} size={13} fill="#b9b9b9">{j}</T>
          <Cell x={x + 2} y={42} w={cw - 4} h={26} doc={row} real={k.real} selected={keys.includes(j) && j === query}>
            <T x={x + cw / 2} y={60}>{k.real ? pieceText(k.piece) : 'PAD'}</T>
          </Cell>
          <T x={x + cw / 2} y={84} size={13} fill="#f3d48f">p{k.position}</T>
        </g>;
      })}
      <Matrix cells={cells} allowed={allowed} query={query} cw={cw} rh={rh} left={left} top={top} docOf={() => row} />
      {cells.map((_, i) => {
        const pair = pairs[i];
        const x = left + cells.length * cw + 4, y = top + i * rh;
        if (!pair) return <T key={i} x={x + 20} y={y + rh / 2 + 5} fill="#b9b9b9">none</T>;
        return <Cell key={i} x={x} y={y + 2} w={40} h={rh - 5} doc={row} real={pair.target.real} ignored={!pair.counted}>
          <T x={x + 20} y={y + rh / 2 + 5} fill={pair.counted ? '#ececec' : '#b9b9b9'}>{pair.counted ? pieceText(pair.target.piece) : `${MINUS}100`}</T>
        </Cell>;
      })}
    </svg>
    <FlowControls>
      <FlowChoice label="Padding side" options={[['right', 'right'], ['left', 'left']]} value={side} onChange={setSide} />
      <FlowChoice label="Batch row" options={[[0, 'row 0 (A)'], [1, 'row 1 (B)']]} value={row} onChange={setRow} />
      <FlowChoice label="Query position i" options={cells.map((_, i) => [i, String(i)])} value={query} onChange={setQuery} />
    </FlowControls>
    <FlowReadout>
      Row {row}, {side} padding: query {query} holds {q.real ? quote(q.piece) : 'padding'} at position ID <strong>{q.position}</strong> and may read <strong className="lmb-nowrap">{range(keys)}</strong>.{' '}
      {keys.length === 0 && <>Its softmax has nothing to normalise, so the implementation must give it a finite fill rather than −∞. </>}
      {target ? <>It is scored against label {query + 1}: {counted ? <><strong>{quote(target.piece)}</strong>, which counts</> : <><strong>{MINUS}100</strong>, ignored</>}.</> : <>No label follows the last position, so this is not a prediction slot.</>}{' '}
      Row total: <strong>{total}</strong> counted targets of {pairs.length} slots.
    </FlowReadout>
  </FlowLab>;
}

// Lab 2: pack A and B into one row under a boundary policy.
export function PackingPolicyLab() {
  const [policy, setPolicy] = useState('separate');
  const [query, setQuery] = useState(5);
  const cells = packRow(policy);
  const allowed = allowedMatrix(cells, policy === 'separate');
  const pairs = slots(cells);
  const cw = 28, rh = 24, left = 44, top = 112;
  const keys = allowed[query].map((ok, j) => (ok ? j : null)).filter(j => j !== null);
  const pair = pairs[query];
  const cellsAllowed = allowed.flat().filter(Boolean).length;
  const targets = pairs.filter(p => p.counted).length;
  const bSum = (policy === 'stream' ? NLL.streamB : NLL.B).reduce((a, b) => a + b, 0);
  const aloneB = NLL.B.reduce((a, b) => a + b, 0);
  return <FlowLab id="lmb-packing-lab" label="What does a packed slot read under each boundary policy?">
    <svg viewBox={`0 0 ${left + cells.length * cw + 6} ${top + cells.length * rh + 6}`} className="lmb-svg lmb-svg--lab" role="img"
      aria-label={`Packed row, ${policy} policy. Query ${query} may read ${range(keys)}. ${cellsAllowed} allowed cells, ${targets} counted targets.`}>
      <T x={4} y={14} anchor="start" fill="#c9c9c9">token</T>
      <T x={4} y={58} anchor="start" fill="#c9c9c9" size={13}>pos</T>
      <T x={4} y={84} anchor="start" fill="#c9c9c9" size={13}>label</T>
      {cells.map((k, j) => {
        const x = left + j * cw;
        const isTarget = pair && j === query + 1;
        return <g key={j}>
          <T x={x + cw / 2} y={14} size={13} fill="#b9b9b9">{j}</T>
          <Cell x={x + 1} y={20} w={cw - 2} h={24} doc={k.doc} selected={j === query}>
            <T x={x + cw / 2} y={37} size={13}>{DOCS[k.doc].name}</T>
          </Cell>
          <T x={x + cw / 2} y={60} size={13} fill="#f3d48f">{k.position}</T>
          <rect x={x + 2} y={68} width={cw - 4} height={22} rx={3} fill="none"
            stroke={isTarget ? '#ffffff' : k.label === IGNORE ? '#7a7a7a' : DOC_COLOR[k.doc]} strokeWidth={isTarget ? 2 : 1} strokeDasharray={k.label === IGNORE ? '3 3' : undefined} />
          <T x={x + cw / 2} y={84} size={13} fill={k.label === IGNORE ? '#b9b9b9' : '#ececec'}>{k.label === IGNORE ? '×' : '✓'}</T>
        </g>;
      })}
      {policy === 'separate' && CU_SEQLENS.slice(1, -1).map(o => <line key={o} x1={left + o * cw} y1={18} x2={left + o * cw} y2={top + cells.length * rh} stroke="#f3d48f" strokeWidth={1.5} strokeDasharray="5 3" />)}
      <Matrix cells={cells} allowed={allowed} query={query} cw={cw} rh={rh} left={left} top={top} docOf={k => k.doc} />
    </svg>
    <p className="lmb-key">Tokens: {cells.map((k, j) => <span key={j}><span className="lmb-nowrap" style={{ color: DOC_COLOR[k.doc] }}>{j} {pieceText(k.piece)}</span>{j < cells.length - 1 ? ' · ' : ''}</span>)}. Label ✓ is a target; × is −100.</p>
    <FlowControls>
      <FlowChoice label="Boundary policy" options={[['stream', 'one stream'], ['separate', 'separate documents']]} value={policy} onChange={setPolicy} />
      <FlowChoice label="Query position i" options={pairs.map(p => [p.i, String(p.i)])} value={query} onChange={setQuery} />
    </FlowControls>
    <FlowReadout>
      Query {query} ({quote(cells[query].piece)}, document {DOCS[cells[query].doc].name}, position ID {cells[query].position}) may read <strong className="lmb-nowrap">{range(keys)}</strong>;
      its target {quote(pair.target.piece)} {pair.counted ? <strong>counts</strong> : <><strong>is ignored</strong> (label −100)</>}.{' '}
      This policy allows <strong>{cellsAllowed}</strong> query–key cells and scores <strong>{targets}</strong> targets.
      Measured on <span className="lmb-nowrap">GPT-2</span>, document B's six slot losses sum to <strong>{fixed(bSum, 4)}</strong> nats here and {fixed(aloneB, 4)} nats with B alone.
    </FlowReadout>
  </FlowLab>;
}

// Lab 3: the same slot losses under four counting rules.
const RULES = [
  ['tokens', 'counted targets'],
  ['slots', 'every slot'],
  ['eos', 'padding removed by ID'],
  ['rows', 'mean of row means'],
];
export function MaskedLossLab() {
  const [rule, setRule] = useState('tokens');
  const batch = padBatch('right');
  const { numerator, denominator } = lossRule(rule);
  const values = [NLL3.A, NLL3.B];
  const cw = 52, left = 44, top = 30, rh = 40;
  const isCounted = (b, i) => {
    const counted = i < values[b].length;
    if (rule === 'eos') return counted && i !== values[b].length - 1;
    return counted;
  };
  return <FlowLab id="lmb-loss-lab" label="Which slots enter the numerator and the denominator?">
    <svg viewBox={`0 0 ${left + 6 * cw + 6} ${top + 2 * rh + 8}`} className="lmb-svg lmb-svg--lab" role="img"
      aria-label={`Slot losses. Rule ${rule}: ${fixed(numerator)} divided by ${denominator}.`}>
      {Array.from({ length: 6 }, (_, i) => <T key={i} x={left + i * cw + cw / 2} y={18} fill="#b9b9b9" size={13}>slot {i}</T>)}
      {batch.map((row, b) => {
        const y = top + b * rh;
        return <g key={b}>
          <T x={4} y={y + 23} anchor="start" fill={DOC_COLOR[b]} weight={600}>row {b}</T>
          {slots(row).map(({ i, counted }) => {
            const inSum = isCounted(b, i);
            const inDen = rule === 'slots' || inSum;
            const x = left + i * cw;
            return <g key={i}>
              <rect x={x + 2} y={y + 2} width={cw - 4} height={rh - 6} rx={4}
                fill={inSum ? DOC_COLOR[b] : 'none'} fillOpacity={inSum ? 0.25 : 0}
                stroke={inDen ? DOC_COLOR[b] : PAD_COLOR} strokeWidth={inDen && !inSum ? 2 : 1.2} strokeDasharray={inSum ? undefined : '4 3'} />
              <T x={x + cw / 2} y={y + 23} size={13} fill={inSum ? '#ececec' : '#b9b9b9'}>{counted ? fixed(values[b][i]) : `${MINUS}100`}</T>
            </g>;
          })}
        </g>;
      })}
    </svg>
    <FlowControls>
      <FlowChoice label="Counting rule" options={RULES} value={rule} onChange={setRule} />
    </FlowControls>
    <FlowReadout>
      {rule === 'rows'
        ? <>Row means {fixed(values[0].reduce((a, b) => a + b, 0) / 3)} and {fixed(values[1].reduce((a, b) => a + b, 0) / 6)} average to <strong>{fixed(numerator / denominator)}</strong> nats: each row weighs one half, so each of row 0's three targets weighs twice as much as one of row 1's six.</>
        : <>Numerator <strong>{fixed(numerator)}</strong> nats ÷ denominator <strong>{denominator}</strong> = <strong>{fixed(numerator / denominator)}</strong> nats per target{rule === 'tokens' ? ' — the batch mean the model returns.' : rule === 'slots' ? ': the ignored slots add 0 to the sum but 3 to the count, which shrinks the mean.' : ': the genuine EOS targets left both sums, so stopping is never trained.'}</>}
    </FlowReadout>
  </FlowLab>;
}
