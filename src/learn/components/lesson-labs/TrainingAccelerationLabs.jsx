import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, Lines, Slider, ink, round, signed, textWidth, wrap } from './training-acceleration/TaShared.jsx';
import { memoryInk } from './training-acceleration/TaFigures.jsx';
import { MEMORY_LAB, accumulationComparison, workerMemory } from '../../data/training-acceleration-models.js';

/* ============================================================ §2 · accumulation into one gradient buffer */

const fraction = ({ numerator, denominator }) => `${numerator}/${denominator}`;

function accumulationLayout(W, fs, r) {
  const gutter = textWidth('x=4 y=3', fs) + 0.6 * fs;
  const right = Math.max(textWidth('1/4 1/6', fs), textWidth('−11.583', fs)) + 0.6 * fs;
  const bx0 = gutter, bx1 = W - right - 4;
  const value = textWidth('−26.4', fs) + 4;
  const rowH = 1.65 * fs, barH = 1.05 * fs;
  let y = 4;
  const header = wrap('each row adds (wx − y)x', fs, W - right - 6);
  const headerY = y; y += header.length * 1.3 * fs + 0.2 * fs;
  const groups = r.groups.map((group, g) => {
    const top = y; y += 1.35 * fs;
    const rows = [];
    for (let i = 0; i < group.count; i += 1) { rows.push({ index: group.start + i, y }); y += rowH; }
    y += 0.25 * fs;
    return { g, group, top, rows };
  });
  y += 0.6 * fs;
  const tracks = [
    { key: 'correct', steps: r.correctSteps, final: r.correct, title: 'one .grad buffer, every row ÷ 4', style: { stroke: ink.grad, fill: ink.grad, text: ink.grad } },
    { key: 'wrong', steps: r.wrongSteps, final: r.meanOfMeans, title: 'mean of microbatch means', style: { stroke: ink.wrong, fill: ink.wrong, text: ink.wrong, dash: '4 3' } },
  ].map(track => {
    const title = wrap(track.title, fs, W - 4);
    const titleY = y; y += title.length * 1.3 * fs + 0.15 * fs;
    const rows = track.steps.map(() => { const ry = y; y += rowH; return ry; });
    const finalY = y; y += rowH + 0.7 * fs;
    return { ...track, title, titleY, rows, finalY };
  });
  // shared scales
  const cMin = Math.min(0, ...r.contributions), cMax = Math.max(0, ...r.contributions);
  const all = [0];
  tracks.forEach(t => t.steps.forEach(s => all.push(s.from, s.to)));
  const gMin = Math.min(...all), gMax = Math.max(...all);
  const scale = (lo, hi) => {
    const a = bx0 + value, b = bx1 - value, span = hi - lo || 1;
    return v => a + ((v - lo) / span) * (b - a);
  };
  return { gutter, right, bx0, bx1, value, rowH, barH, header, headerY, groups, tracks, cx: scale(cMin, cMax), gx: scale(gMin, gMax), height: y - 0.4 * fs };
}

function AccumulationDrawing({ r, weight }) {
  const describe = `Four rows with x = 1, 2, 3, 4 and y = 2, 0, 1, 3 at starting weight ${round(weight, 2)}. Their contributions (wx − y)x are ${r.contributions.map(v => round(v, 3)).join(', ')}, split into ${r.groups.length} microbatch${r.groups.length > 1 ? 'es' : ''} of ${r.groups.map(g => g.count).join(' and ')} rows. Dividing every row by 4 and adding into one buffer gives ${round(r.correct, 3)}. Taking each microbatch mean and averaging those means gives ${round(r.meanOfMeans, 3)}.`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => accumulationLayout(W, fs, r).height}>{({ width: W, fs }) => {
    const L = accumulationLayout(W, fs, r);
    const out = [];
    const weightX = W - L.right + 0.6 * fs;
    out.push(<Lines key="h" x={2} y={L.headerY + 0.95 * fs} lines={L.header} fs={fs} fill={ink.text} />);
    out.push(<Label key="wh" x={weightX} y={L.headerY + 0.95 * fs} fill={ink.muted}>weight</Label>);
    const z = L.cx(0);
    L.groups.forEach(({ g, group, top, rows }) => {
      out.push(<Label key={`g${g}`} x={2} y={top + 0.95 * fs} fill={ink.data}>{`mb ${g + 1} · ${group.count === 1 ? `row ${group.start + 1}` : `rows ${group.start + 1}–${group.start + group.count}`}`}</Label>);
      rows.forEach(({ index, y }) => {
        const v = r.contributions[index];
        const x1 = Math.min(z, L.cx(v)), x2 = Math.max(z, L.cx(v));
        const cy = y + L.rowH / 2;
        out.push(<g key={`r${index}`}>
          <Label x={2} y={cy + 0.35 * fs} fill={ink.data}>{`x=${r.x[index]} y=${r.y[index]}`}</Label>
          <rect x={x1} y={cy - L.barH / 2} width={Math.max(1, x2 - x1)} height={L.barH} fill={ink.grad} fillOpacity="0.5" stroke={ink.grad} strokeWidth="1.2" />
          <Label x={v < 0 ? x1 - 4 : x2 + 4} y={cy + 0.35 * fs} anchor={v < 0 ? 'end' : 'start'} fill={ink.grad}>{round(v, 3)}</Label>
          <Label x={weightX} y={cy + 0.35 * fs} fill={ink.grad}>1/4</Label>
          <Label x={weightX + textWidth('1/4 ', fs)} y={cy + 0.35 * fs} fill={ink.wrong}>{fraction(r.wrongRowWeight[index])}</Label>
        </g>);
      });
    });
    L.groups.forEach(({ g, rows }) => out.push(<line key={`z${g}`} x1={z} x2={z} y1={rows[0].y} y2={rows[rows.length - 1].y + L.rowH} stroke={ink.axis} strokeWidth="1" strokeDasharray="3 3" />));
    const gz = L.gx(0);
    L.tracks.forEach(track => {
      out.push(<Lines key={`t${track.key}`} x={2} y={track.titleY + 0.95 * fs} lines={track.title} fs={fs} fill={track.style.text} />);
      const firstY = track.rows[0];
      out.push(<line key={`z${track.key}`} x1={gz} x2={gz} y1={firstY} y2={track.finalY} stroke={ink.axis} strokeWidth="1" strokeDasharray="3 3" />);
      track.steps.forEach((step, i) => {
        const cy = track.rows[i] + L.rowH / 2;
        const a = L.gx(step.from), b = L.gx(step.to);
        out.push(<g key={`${track.key}${i}`}>
          <Label x={2} y={cy + 0.35 * fs} fill={ink.text}>{`mb ${i + 1}`}</Label>
          <rect x={Math.min(a, b)} y={cy - L.barH / 2} width={Math.max(1, Math.abs(b - a))} height={L.barH} fill={track.style.fill} fillOpacity="0.35" stroke={track.style.stroke} strokeWidth="1.2" strokeDasharray={track.style.dash} />
          <Label x={weightX} y={cy + 0.35 * fs} fill={track.style.text}>{signed(step.add, 3)}</Label>
        </g>);
      });
      const cy = track.finalY + L.rowH / 2, fx = L.gx(track.final);
      const text = round(track.final, 3);
      const leftSide = fx + 8 + textWidth(text, fs) > L.bx1;
      out.push(<g key={`f${track.key}`}>
        <Label x={2} y={cy + 0.35 * fs} fill={ink.text}>.grad</Label>
        <circle cx={fx} cy={cy} r={0.35 * fs} fill={track.style.stroke} />
        <Label x={leftSide ? fx - 0.6 * fs : fx + 0.6 * fs} y={cy + 0.35 * fs} anchor={leftSide ? 'end' : 'start'} fill={track.style.text}>{text}</Label>
      </g>);
    });
    return <>{out}</>;
  }}</Canvas>;
}

export function AccumulationWeightLab() {
  const [weight, setWeight] = useState(0.5), [microbatch, setMicrobatch] = useState('3');
  const r = accumulationComparison(weight, Number(microbatch));
  const agree = Math.abs(r.correct - r.meanOfMeans) < 1e-10;
  const equalSizes = r.groups.every(group => group.count === r.groups[0].count);
  return <Investigation id="accumulation-weights" kicker="Investigation" title="Does changing the grouping change the objective?">
    <Key items={[
      { name: 'one denominator: every row ÷ 4', colour: ink.grad, fill: ink.grad, mark: 'box' },
      { name: 'mean of microbatch means', colour: ink.wrong, dash: '4 3', mark: 'box' },
    ]} />
    <AccumulationDrawing r={r} weight={weight} />
    <div className="ta-controls">
      <Slider label="Starting weight w:" value={weight} onChange={v => setWeight(Math.round(v * 10) / 10)} min={-1} max={2} step={0.1} format={v => round(v, 1)} />
      <Choice label="Rows per microbatch" value={microbatch} onChange={setMicrobatch} options={[['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]} />
      <button type="button" className="ta-reset" onClick={() => { setWeight(0.5); setMicrobatch('3'); }}>Reset to w = 0.5, 3 rows</button>
    </div>
    <p className="ta-readout" aria-live="polite">
      One denominator: gradient {round(r.correct, 3)}, w {round(weight, 1)} → {round(r.correctWeight, 3)}.{' '}
      Mean of microbatch means: gradient {round(r.meanOfMeans, 3)}, w {round(weight, 1)} → {round(r.wrongWeight, 3)}.{' '}
      {agree
        ? (equalSizes ? 'Equal-sized microbatches give every row the same weight, so the two routes agree.' : 'The two routes agree at this weight only by coincidence; the row weights still differ.')
        : <>Row {r.x.length} has weight {fraction(r.wrongRowWeight[r.x.length - 1])} instead of 1/4, so the grouping has changed the objective.</>}
    </p>
  </Investigation>;
}

/* ============================================================ §4 · per-worker memory budget */

const KINDS = [['weights', 'weights'], ['gradients', 'gradients'], ['moments', 'Adam moments'], ['activations', 'saved activations']];
const STAGES = [['0', 'Replicated'], ['1', 'ZeRO 1'], ['2', 'ZeRO 2'], ['3', 'ZeRO 3']];
const X_MAX = 24;

function budgetLayout(W, fs, workers) {
  const gutter = textWidth('GPU 8', fs) + 0.6 * fs;
  const totalW = textWidth('18.67 GB', fs) + 0.5 * fs;
  const x0 = gutter, x1 = W - totalW - 4;
  const rowH = 1.75 * fs, barH = 1.15 * fs;
  let y = 4;
  const capLabelY = y; y += 1.4 * fs;
  const refTitle = wrap('one GPU, nothing split, all activations stored', fs, W - 4);
  const refTitleY = y; y += refTitle.length * 1.3 * fs + 0.1 * fs;
  const refY = y; y += rowH + 0.5 * fs;
  const yourTitle = wrap(`your setting: each of ${workers} GPU${workers > 1 ? 's' : ''}`, fs, W - 4);
  const yourTitleY = y; y += yourTitle.length * 1.3 * fs + 0.1 * fs;
  const rows = [];
  for (let i = 0; i < workers; i += 1) { rows.push(y); y += rowH; }
  const axisY = y + 0.3 * fs; y = axisY + 1.6 * fs;
  return { gutter, totalW, x0, x1, rowH, barH, capLabelY, refTitle, refTitleY, refY, yourTitle, yourTitleY, rows, axisY, height: y, xAt: v => x0 + (v / X_MAX) * (x1 - x0) };
}

function BudgetDrawing({ workers, stage, recompute, m, reference }) {
  const describe = `Memory per GPU on a 0 to 24 GB scale with the 16 GB device capacity marked. Reference, one GPU with nothing split: weights 4, gradients 4, Adam moments 8 and activations 8, total 24 GB. Your setting, ${workers} GPU${workers > 1 ? 's' : ''} with ${STAGES.find(s => s[0] === stage)[1]}${recompute ? ' and recomputation' : ''}: ${KINDS.map(([, name], i) => `${name} ${round(m.parts[i], 2)}`).join(', ')}, total ${round(m.total, 2)} GB on each GPU.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => budgetLayout(W, fs, workers).height}>{({ width: W, fs }) => {
    const L = budgetLayout(W, fs, workers);
    const cap = L.xAt(MEMORY_LAB.capacity);
    const bar = (parts, y, key) => {
      let acc = 0;
      const cy = y + (L.rowH - L.barH) / 2;
      const segments = parts.map((v, i) => {
        const a = L.xAt(acc); acc += v;
        const b = L.xAt(acc), style = memoryInk[KINDS[i][0]];
        return v > 0 ? <rect key={i} x={a} y={cy} width={Math.max(0.5, b - a)} height={L.barH} fill={style.fill} fillOpacity={style.opacity} stroke={style.stroke} strokeWidth="1" /> : null;
      });
      const end = L.xAt(acc);
      const text = `${round(acc, 2)} GB`;
      let tx = end + 0.4 * fs;
      if (end < cap && tx + textWidth(text, fs) > cap - 3) tx = cap + 0.4 * fs;
      return <g key={key}>{segments}
        <line x1={cap} x2={cap} y1={y} y2={y + L.rowH} stroke={ink.trace} strokeWidth="1.4" strokeDasharray="5 4" />
        <Label x={tx} y={cy + 0.85 * fs} fill={acc > MEMORY_LAB.capacity + 1e-9 ? '#f0a58a' : ink.text}>{text}</Label>
      </g>;
    };
    return <>
      <Label x={Math.min(cap, W - textWidth('16 GB device', fs) - 2)} y={L.capLabelY + 0.95 * fs} fill={ink.trace}>16 GB device</Label>
      <line x1={cap} x2={cap} y1={L.capLabelY + 1.25 * fs} y2={L.refTitleY} stroke={ink.trace} strokeWidth="1.4" strokeDasharray="5 4" />
      <Lines x={2} y={L.refTitleY + 0.95 * fs} lines={L.refTitle} fs={fs} fill={ink.muted} />
      <Label x={2} y={L.refY + 1.15 * fs} fill={ink.muted}>1 GPU</Label>
      {bar(reference.parts, L.refY, 'ref')}
      <Lines x={2} y={L.yourTitleY + 0.95 * fs} lines={L.yourTitle} fs={fs} fill={ink.text} />
      {L.rows.map((y, i) => <g key={i}>
        <Label x={2} y={y + 1.15 * fs} fill={ink.text}>{`GPU ${i + 1}`}</Label>
        {bar(m.parts, y, `w${i}`)}
      </g>)}
      <line x1={L.x0} x2={L.x1} y1={L.axisY} y2={L.axisY} stroke={ink.axis} strokeWidth="1.2" />
      {[0, 8, 16, 24].map(v => <g key={v}>
        <line x1={L.xAt(v)} x2={L.xAt(v)} y1={L.axisY} y2={L.axisY + 0.3 * fs} stroke={ink.axis} strokeWidth="1.2" />
        <Label x={L.xAt(v)} y={L.axisY + 1.3 * fs} anchor={v === 0 ? 'start' : v === 24 ? 'end' : 'middle'} fill={ink.muted}>{v === 24 ? '24 GB' : v}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

export function AccelerationBudgetLab() {
  const [stage, setStage] = useState('0'), [workers, setWorkers] = useState(4), [activations, setActivations] = useState('store');
  const recompute = activations === 'recompute';
  const m = workerMemory(workers, Number(stage), recompute);
  const reference = workerMemory(1, 0, false);
  const parts = m.parts.map(v => round(v, 2));
  return <Investigation id="training-memory" kicker="Investigation" title="Which part of the memory budget can your change reduce?">
    <Key items={KINDS.map(([key, name]) => ({ name, colour: memoryInk[key].stroke, fill: memoryInk[key].fill, mark: 'box' }))
      .concat([{ name: 'device capacity', colour: ink.trace, line: true, dash: '5 4' }])} />
    <BudgetDrawing workers={workers} stage={stage} recompute={recompute} m={m} reference={reference} />
    <div className="ta-controls">
      <Choice label="State partition" value={stage} onChange={setStage} options={STAGES} />
      <Slider label="GPUs:" value={workers} onChange={v => setWorkers(Math.round(v))} min={1} max={8} step={1} format={v => String(v)} />
      <Choice label="Activations" value={activations} onChange={setActivations} options={[['store', 'store all'], ['recompute', 'recompute (half)']]} />
    </div>
    <p className="ta-readout" aria-live="polite">
      Each GPU holds {parts[0]} + {parts[1]} + {parts[2]} + {parts[3]} = {round(m.total, 2)} GB:{' '}
      {m.fits ? `inside the 16 GB device with ${round(m.headroom, 2)} GB to spare.` : `${round(-m.headroom, 2)} GB more than the 16 GB device.`}
      {workers === 1 && stage !== '0' ? ' With one GPU there is nobody to share the partitions with, so splitting saves nothing.' : ''}
    </p>
  </Investigation>;
}
