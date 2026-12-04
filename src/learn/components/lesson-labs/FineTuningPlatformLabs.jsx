import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { supervisedTokenTrace, lowRankUpdate, lowRankExample } from '../../data/fine-tuning-platform-models.js';
import { Arrow, ButtonChoice, Canvas, Cells, Key, Label, NumberSlider, ink, round, textWidth } from './fine-tuning-reading-flow/FineTuningShared.jsx';

/* The fine-tuning lesson's two investigations. Each reads: drawing, controls, live
 * readout. Colour roles are declared in fine-tuning-reading-flow/FineTuningShared.jsx. */

const subscript = n => String(n).replace(/\d/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);
const countWord = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n);
const listWords = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/* ============================================================ §2 shifted targets */

function Hatch({ x, y, w, h, gapW }) {
  /* Diagonal hatching in the two margins of a cell, clear of its centred text. */
  const side = (w - gapW) / 2;
  const step = 7;
  const lines = [];
  for (const x0 of [x, x + w - side]) {
    for (let offset = step; offset < side + h; offset += step) {
      const x1 = x0 + Math.max(0, offset - h), y1 = y + Math.min(h, offset);
      const x2 = x0 + Math.min(side, offset), y2 = y + Math.max(0, offset - side);
      lines.push(<line key={`${x0}-${offset}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3c4045" strokeWidth="1.2" />);
    }
  }
  return <g>{lines}</g>;
}

function TokenTraceDrawing({ trace, maxLength }) {
  const allRows = [...trace.rows.map(row => ({ ...row, kept: true })), ...trace.removed.map(row => ({ ...row, kept: false }))];
  const active = trace.rows.filter(row => row.active);
  const describe = `The sequence runs down the page, one row per position. Kept positions 0 to ${maxLength - 1}: ${trace.rows.map(row => `${row.position} ${row.token}, attention ${row.attention ? 1 : 0}, label ${row.label}`).join('; ')}. `
    + (trace.removed.length ? `Below the cut at length ${maxLength}, truncation removed ${trace.removed.map(row => row.token).join(', ')}. ` : '')
    + (active.length ? `Arrows run from the logits at ${active.map(row => row.source).join(', ')} to the supervised labels ${active.map(row => row.token).join(', ')}.` : 'No label is supervised, so no arrow is drawn.');
  return <Canvas label={describe} maxWidth={620} divisor={30} layout={(W, fs) => {
    const pad = 0.6 * fs;
    const colT = textWidth('10', fs) + 0.4 * fs;
    const tokenW = textWidth('assistant', fs) + pad * 2;
    const logitW = Math.max(textWidth('z₁₀', fs) + pad * 2, textWidth('logits', fs) + 0.2 * fs);
    const gap = 0.6 * fs;
    /* Narrow columns shorten the attention heading; the key above names it in full. */
    const fixed = colT + 2 * tokenW + logitW + 3 * gap + 1.6 * fs;
    const maskHead = fixed + textWidth('attention', fs) + 0.4 * fs <= W ? 'attention' : 'attn';
    const maskW = textWidth(maskHead, fs) + 0.4 * fs;
    const shift = Math.max(1.6 * fs, (W - (colT + tokenW + maskW + logitW + tokenW + 3 * gap)) * 0.6);
    const xT = 0;
    const xTok = colT + gap;
    const xMask = xTok + tokenW + gap;
    const xLogit = xMask + maskW + gap;
    const xLabel = xLogit + logitW + shift;
    const rowH = 2 * fs;
    const cellH = 1.55 * fs;
    const top = 1.9 * fs;
    const cutGap = 2.2 * fs;
    const height = top + allRows.length * rowH + cutGap + 0.3 * fs;
    return { maskHead, colT, tokenW, maskW, logitW, xT, xTok, xMask, xLogit, xLabel, rowH, cellH, top, cutGap, height };
  }}>{({ width: W, fs, maskHead, tokenW, maskW, logitW, xT, xTok, xMask, xLogit, xLabel, rowH, cellH, top, cutGap }) => {
    const rowY = index => top + index * rowH + (index >= maxLength ? cutGap : 0);
    const mid = index => rowY(index) + cellH / 2;
    const text = index => mid(index) + 0.35 * fs;
    const cutY = top + maxLength * rowH + 0.45 * fs;
    const rightEdge = Math.min(W - 1, xLabel + tokenW);
    return <>
      <Label x={xT} y={1.1 * fs} fill={ink.muted}>t</Label>
      <Label x={xTok + tokenW / 2} y={1.1 * fs} anchor="middle" fill={ink.muted}>input</Label>
      <Label x={xMask + maskW / 2} y={1.1 * fs} anchor="middle" fill={ink.context}>{maskHead}</Label>
      <Label x={xLogit + logitW / 2} y={1.1 * fs} anchor="middle" fill={ink.muted}>logits</Label>
      <Label x={xLabel + tokenW / 2} y={1.1 * fs} anchor="middle" fill={ink.muted}>label</Label>
      {allRows.map((row, index) => {
        const y = rowY(index);
        if (!row.kept) {
          return <g key={`r${row.position}`}>
            <Label x={xT} y={text(index)} fill={ink.muted}>{row.position}</Label>
            <rect x={xTok} y={y} width={tokenW} height={cellH} rx="3" fill="none" stroke={ink.axis} strokeWidth="1.2" strokeDasharray="4 4" />
            <Label x={xTok + tokenW / 2} y={text(index)} anchor="middle" fill={ink.muted} decoration="line-through">{row.token}</Label>
            <Label x={xMask} y={text(index)} fill={ink.muted}>removed</Label>
          </g>;
        }
        const pad = row.token === 'PAD';
        const predictsNext = trace.rows[index + 1]?.active;
        return <g key={`r${row.position}`}>
          <Label x={xT} y={text(index)} fill={ink.muted}>{row.position}</Label>
          <rect x={xTok} y={y} width={tokenW} height={cellH} rx="3" fill={ink.fill} stroke={pad ? ink.axis : ink.box} strokeWidth="1.3" />
          <Label x={xTok + tokenW / 2} y={text(index)} anchor="middle" fill={pad ? ink.muted : ink.data}>{row.token}</Label>
          <rect x={xMask} y={y} width={maskW} height={cellH} rx="3" fill={ink.fill} stroke={row.attention ? ink.context : ink.axis} strokeWidth="1.3" />
          <Label x={xMask + maskW / 2} y={text(index)} anchor="middle" fill={row.attention ? ink.context : ink.muted}>{row.attention ? 1 : 0}</Label>
          <rect x={xLogit} y={y} width={logitW} height={cellH} rx="3" fill={ink.fill} stroke={predictsNext ? ink.target : ink.axis} strokeWidth={predictsNext ? 1.8 : 1.2} />
          <Label x={xLogit + logitW / 2} y={text(index)} anchor="middle" fill={predictsNext ? ink.target : ink.muted}>{`z${subscript(row.position)}`}</Label>
          <rect x={xLabel} y={y} width={tokenW} height={cellH} rx="3" fill={row.active ? '#2a2114' : ink.fill} stroke={row.active ? ink.target : ink.ignored} strokeWidth={row.active ? 1.8 : 1.2} />
          {!row.active && <Hatch x={xLabel} y={y} w={tokenW} h={cellH} gapW={textWidth('−100', fs) + 0.8 * fs} />}
          <Label x={xLabel + tokenW / 2} y={text(index)} anchor="middle" fill={row.active ? ink.target : ink.ignored}>{row.label}</Label>
          {row.active && <Arrow x1={xLogit + logitW + 2} y1={mid(index - 1)} x2={xLabel - 2} y2={mid(index) - 0.15 * fs} colour={ink.target} width={1.8} />}
        </g>;
      })}
      <line x1={0} x2={rightEdge} y1={cutY} y2={cutY} stroke={ink.data} strokeWidth="1.6" strokeDasharray="6 4" />
      <Label x={0} y={cutY + 1.25 * fs} fill={ink.data}>{`maximum length ${maxLength}${trace.removed.length ? ': cut here' : ''}`}</Label>
    </>;
  }}</Canvas>;
}

export function FineTuningMaskLab() {
  const [answerCount, setAnswerCount] = useState(1);
  const [maxLength, setMaxLength] = useState(7);
  const [mode, setMode] = useState('answer');
  const trace = supervisedTokenTrace(answerCount, maxLength, mode === 'answer');
  const active = trace.rows.filter(row => row.active);
  const padded = trace.rows.filter(row => row.token === 'PAD').length;
  const lost = trace.removed.filter(row => mode === 'full' || row.position >= 4).length;
  let readout;
  if (active.length === 0) {
    readout = `No active targets. Truncation at length ${maxLength} cut every supervised token, so this record has no mean loss to compute: reject or repair it before training.`;
  } else {
    const pairs = active.length <= 4
      ? ` Logits at ${active.length === 1 ? 'position' : 'positions'} ${listWords(active.map(row => String(row.source)))} predict ${listWords(active.map(row => row.token))}.`
      : ` The first is predicted by the logits at position ${active[0].source}, the last by those at ${active[active.length - 1].source}.`;
    readout = `${countWord(active.length)} active ${active.length === 1 ? 'target' : 'targets'}.${pairs} The mean loss divides by ${active.length}, not by the sequence length ${maxLength}.`;
  }
  const after = trace.truncated
    ? ` Truncation removed ${trace.removed.length} ${trace.removed.length === 1 ? 'token' : 'tokens'}${lost ? `, ${lost} of them supervised` : ''}.`
    : padded ? ` ${countWord(padded)} padding ${padded === 1 ? 'position has' : 'positions have'} attention 0 and label −100.` : ' The record fills the length exactly.';
  return <Investigation id="fine-tuning-masks" kicker="Investigation" title="Which token is actually teaching the model?">
    <Key items={[
      { name: 'supervised target', colour: ink.target, mark: 'box' },
      { name: 'ignored label −100', colour: ink.ignored, mark: 'hatch' },
      { name: 'attention mask', colour: ink.context, mark: 'box' },
      { name: 'logits at t − 1 predict the label at t', colour: ink.target, mark: 'line' },
    ]} />
    <TokenTraceDrawing trace={trace} maxLength={maxLength} />
    <div className="ft-controls">
      <NumberSlider label="Answer tokens" value={answerCount} onChange={setAnswerCount} min={0} max={5} step={1} decimals={0} />
      <NumberSlider label="Maximum length" value={maxLength} onChange={setMaxLength} min={4} max={11} step={1} decimals={0} />
      <ButtonChoice label="Loss supervision" value={mode} onChange={setMode} options={[['answer', 'Answer and EOS'], ['full', 'All non-padding']]} />
      <button type="button" className="ft-reset" onClick={() => { setAnswerCount(1); setMaxLength(7); setMode('answer'); }}>Reset</button>
    </div>
    <p className="ft-readout" aria-live="polite">{readout}{after}</p>
  </Investigation>;
}

/* ============================================================ §3 rank-one correction */

function LowRankDrawing({ first, second, alpha, result }) {
  const { x, a, weight, base } = lowRankExample;
  const fmt = value => round(value, 5);
  const describe = `Input x = [1, 2, −1] goes down two paths. Frozen W, 2 × 3 with 6 values, gives xWᵀ = [0.5, −0.5]. Trainable A, 1 × 3, compresses x to h = xAᵀ = −1.5; trainable B, 2 × 1, holds [${fmt(first)}, ${fmt(second)}]; the scale s = α/r = ${fmt(alpha)} gives the correction [${result.correction.map(fmt).join(', ')}]. The sum is y = [${result.output.map(fmt).join(', ')}]. The merged matrix W′ = W + sBA has rows [${result.merged[0].map(fmt).join(', ')}] and [${result.merged[1].map(fmt).join(', ')}] and gives the same y.`;
  return <Canvas label={describe} maxWidth={600} divisor={28} layout={(W, fs) => {
    const small = textWidth('−0.5', fs) + 0.7 * fs;
    const wide = textWidth('−5.98125', fs) + 0.7 * fs;
    const ch = 1.6 * fs;
    const line = 1.4 * fs;
    const left = W * 0.27;
    const right = W * 0.73;
    const y0 = 1.1 * fs;
    const yX = y0 + 0.4 * fs;
    const yHead = yX + ch + 2.6 * fs;
    const yGrid = yHead + 0.5 * fs;
    const yH = yGrid + 2 * ch + 2.2 * fs;
    const yHCell = yH + 0.4 * fs;
    const yB = yHCell + ch + 2.2 * fs;
    const yBCell = yB + 0.4 * fs;
    const yScale = yBCell + 2 * ch + 2 * fs;
    const yCorr = yScale + 2.2 * fs;
    const yPlus = yCorr + ch + 1.8 * fs;
    const yY = yPlus + 2.6 * fs;
    const yYCell = yY + 0.4 * fs;
    const yRule = yYCell + ch + 1.4 * fs;
    const yM = yRule + 1.8 * fs;
    const yM2 = yM + line;
    const yMCell = yM2 + 0.5 * fs;
    const height = yMCell + 2 * ch + 0.4 * fs;
    return { small, wide, ch, left, right, y0, yX, yHead, yGrid, yH, yHCell, yB, yBCell, yScale, yCorr, yPlus, yY, yYCell, yRule, yM, yM2, yMCell, height };
  }}>{({ width: W, fs, small, wide, ch, left, right, y0, yX, yHead, yGrid, yH, yHCell, yB, yBCell, yScale, yCorr, yPlus, yY, yYCell, yRule, yM, yM2, yMCell }) => {
    const centre = W / 2;
    const row = (values, cx, y, cell, colour, stroke, dash) => <Cells x={cx - (values[0].length * cell) / 2} y={y} rows={values} cell={cell} h={ch} fs={fs} colour={colour} stroke={stroke} dash={dash} />;
    const xLeftEdge = centre - (3 * small) / 2;
    const r = 0.75 * fs;
    return <>
      <Label x={centre} y={y0} anchor="middle" fill={ink.data}>input x</Label>
      {row([x.map(value => round(value))], centre, yX, small, ink.data)}
      <Arrow x1={xLeftEdge + small} y1={yX + ch + 2} x2={left} y2={yHead - 1.2 * fs} />
      <Arrow x1={xLeftEdge + 2 * small} y1={yX + ch + 2} x2={right} y2={yHead - 1.2 * fs} />
      <Label x={left} y={yHead - 0.2 * fs} anchor="middle" fill={ink.frozen}>W frozen · 6</Label>
      {row(weight.map(values => values.map(value => round(value))), left, yGrid, small, ink.frozen, ink.frozen, '5 3')}
      <Label x={right} y={yHead - 0.2 * fs} anchor="middle" fill={ink.a}>A trainable · 3</Label>
      {row([a.map(value => round(value))], right, yGrid, small, ink.a, ink.a)}
      <Arrow x1={right} y1={yGrid + ch + 2} x2={right} y2={yH - 1.1 * fs} colour={ink.a} />
      <Label x={right} y={yH} anchor="middle" fill={ink.data}>h = xAᵀ</Label>
      {row([[round(result.coordinate)]], right, yHCell, small, ink.data)}
      <Arrow x1={right} y1={yHCell + ch + 2} x2={right} y2={yB - 1.1 * fs} />
      <Label x={right} y={yB} anchor="middle" fill={ink.b}>B trainable · 2</Label>
      {row([[round(first, 2)], [round(second, 2)]], right, yBCell, small, ink.b, ink.b)}
      <Arrow x1={right} y1={yBCell + 2 * ch + 2} x2={right} y2={yScale - 1.1 * fs} colour={ink.b} />
      <Label x={right} y={yScale} anchor="middle" fill={ink.data}>{`× s = α/r = ${round(alpha, 2)}`}</Label>
      <Arrow x1={right} y1={yScale + 0.6 * fs} x2={right} y2={yCorr - 2} />
      {row([result.correction.map(value => fmt(value))], right, yCorr, wide, ink.b)}
      <Arrow x1={left} y1={yGrid + 2 * ch + 2} x2={left} y2={yH - 1.1 * fs} colour={ink.frozen} />
      <Label x={left} y={yH} anchor="middle" fill={ink.data}>xWᵀ</Label>
      {row([base.map(value => round(value))], left, yHCell, small, ink.frozen)}
      <line x1={left} x2={left} y1={yHCell + ch + 2} y2={yPlus} stroke={ink.neutral} strokeWidth="1.6" />
      <Arrow x1={left} y1={yPlus} x2={centre - r - 2} y2={yPlus} />
      <line x1={right} x2={right} y1={yCorr + ch + 2} y2={yPlus} stroke={ink.neutral} strokeWidth="1.6" />
      <Arrow x1={right} y1={yPlus} x2={centre + r + 2} y2={yPlus} />
      <circle cx={centre} cy={yPlus} r={r} fill={ink.fill} stroke={ink.neutral} strokeWidth="1.6" />
      <line x1={centre - 0.45 * r} x2={centre + 0.45 * r} y1={yPlus} y2={yPlus} stroke={ink.data} strokeWidth="1.6" />
      <line x1={centre} x2={centre} y1={yPlus - 0.45 * r} y2={yPlus + 0.45 * r} stroke={ink.data} strokeWidth="1.6" />
      <Arrow x1={centre} y1={yPlus + r + 2} x2={centre} y2={yY - 1.1 * fs} />
      <Label x={centre} y={yY} anchor="middle" fill={ink.target}>output y</Label>
      {row([result.output.map(value => fmt(value))], centre, yYCell, wide, ink.target, ink.target)}
      <line x1={0} x2={W} y1={yRule} y2={yRule} stroke="#2a2d31" strokeWidth="1" />
      <Label x={centre} y={yM} anchor="middle" fill={ink.data}>merged: W′ = W + sBA</Label>
      <Label x={centre} y={yM2} anchor="middle" fill={ink.muted}>xW′ᵀ gives the same y</Label>
      {row(result.merged.map(values => values.map(value => fmt(value))), centre, yMCell, wide, ink.data)}
    </>;
  }}</Canvas>;
}

export function LowRankUpdateLab() {
  const [first, setFirst] = useState(0.2);
  const [second, setSecond] = useState(-0.1);
  const [alpha, setAlpha] = useState(2);
  const result = lowRankUpdate(first, second, alpha);
  const note = alpha === 0 || (first === 0 && second === 0)
    ? 'The correction is exactly zero, so y equals the frozen output xWᵀ and W′ equals W.'
    : first === 0 || second === 0
      ? 'A zero entry in B switches off the correction for its output channel only.'
      : 'Both channels receive the same coordinate h, each scaled by its own B entry; at rank one they cannot respond to a second direction of x.';
  return <Investigation id="low-rank-path" kicker="Investigation" title="Follow a rank-one correction through its bottleneck">
    <Key items={[
      { name: 'frozen W', colour: ink.frozen, mark: 'box', dash: '5 3' },
      { name: 'trainable A', colour: ink.a, mark: 'box' },
      { name: 'trainable B', colour: ink.b, mark: 'box' },
      { name: 'output y', colour: ink.target, mark: 'box' },
    ]} />
    <LowRankDrawing first={first} second={second} alpha={alpha} result={result} />
    <div className="ft-controls">
      <NumberSlider label="B, first output" value={first} onChange={setFirst} min={-1} max={1} step={0.05} decimals={2} />
      <NumberSlider label="B, second output" value={second} onChange={setSecond} min={-1} max={1} step={0.05} decimals={2} />
      <NumberSlider label="Scaling α" value={alpha} onChange={setAlpha} min={0} max={4} step={0.25} decimals={2} />
      <button type="button" className="ft-reset" onClick={() => { setFirst(0.2); setSecond(-0.1); setAlpha(2); }}>Reset</button>
    </div>
    <p className="ft-readout" aria-live="polite">
      Correction s·h·B = <span className="ft-nowrap">[{result.correction.map(value => round(value, 5)).join(', ')}]</span>; output y = <span className="ft-nowrap">[{result.output.map(value => round(value, 5)).join(', ')}]</span>. {note}
    </p>
  </Investigation>;
}
