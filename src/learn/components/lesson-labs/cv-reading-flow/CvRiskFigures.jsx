import React, { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Panels, Panel, Key, Source, Select, ResetButton, Table, tw, roleFill, tint, wrapped, spreadY } from './CvPrimitives.jsx';
import { FlowSlider } from '../LessonFlow.jsx';
import { stackBands, BandArrows, packCells, TableGlyph, StateGlyph, LossMarks } from './CvFoundationFigures.jsx';
import { wholeStatistic, BOOT_X, BOOT_Y, fmt, Fr } from './cv-models.js';

/* ---------- D30: which expectation repeats which object ---------- */
function ExpectationPanel({ fixed }) {
  const steps = fixed ? ['training table D', 'fitted object for D', 'fresh pairs (X, Y)', 'losses', 'average: Err(D)'] : ['new tables of size n', 'new fitted objects', 'fresh pairs (X, Y)', 'losses', 'average again: Errₙ'];
  return <Draw label={fixed ? 'One fixed training table D and its fitted object; only the fresh pairs are redrawn, and their average loss is Err(D)' : 'New training tables of size n, each refit to its own fitted object, then fresh pairs and losses; averaging over tables gives Err sub n'} layout={(w, fs) => ({ height: 0, labelW: Math.max(...steps.map(s => tw(s, fs))) + 10 })}>{(L, tools) => {
    const { fs, w } = tools, x0 = L.labelW + 6, cols = fixed ? 1 : 3, colW = (w - x0) / cols, gw = Math.min(colW - 14, 4.2 * fs), stepH = 2.1 * fs, gap = 1.5 * fs, y = i => fs * 0.4 + i * (stepH + gap);
    const out = steps.map((s, i) => <T key={s} x={0} y={y(i) + stepH / 2 + fs * 0.35} size={fs} fill={i === 4 ? C.amber : C.muted}>{s}</T>);
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * colW + (colW - gw) / 2, arrow = k => <Arrow key={`a${c}${k}`} x1={cx + gw / 2} y1={y(k) + stepH + 2} x2={cx + gw / 2} y2={y(k + 1) - 2} tools={tools} />;
      out.push(<TableGlyph key={`t${c}`} x={cx} y={y(0)} w={gw} h={stepH} fs={fs} />, arrow(0), <StateGlyph key={`s${c}`} x={cx} y={y(1)} w={gw} h={stepH} />, arrow(1), <TableGlyph key={`f${c}`} x={cx} y={y(2)} w={gw} h={stepH} colour={C.neutral} fs={fs} />, arrow(2), <LossMarks key={`l${c}`} x={cx} y={y(3) + stepH / 2} w={gw} fs={fs} />);
    }
    if (fixed) out.push(<path key="br" d={`M${x0 + 4},${y(0)}h-6V${y(1) + stepH}h6`} fill="none" stroke={C.amber} strokeWidth="2" />);
    out.push(<Cell key="avg" x={x0 + (w - x0) / 2 - Math.min(w - x0, fs * 7) / 2} y={y(4)} w={Math.min(w - x0, fs * 7)} h={stepH} size={fs} text={fixed ? 'Err(D)' : 'Errₙ'} stroke={C.amber} />);
    out.push(<Arrow key="last" x1={x0 + (w - x0) / 2} y1={y(3) + stepH} x2={x0 + (w - x0) / 2} y2={y(4) - 2} colour={C.amber} tools={tools} />);
    L.height = y(4) + stepH + 4;
    return out;
  }}</Draw>;
}
function D30() {
  return <Figure id="D30" name="Conditional error of one fitted object beside the expected error of a recipe at training size n">
    <Panels min={18}>
      <Panel title="Held fixed: the training table D"><ExpectationPanel fixed /></Panel>
      <Panel title="Redrawn: training tables of size n"><ExpectationPanel /></Panel>
    </Panels>
    <Key items={[[C.T, 'training table'], [C.cyan, 'fitted object'], [C.neutral, 'fresh rows'], [C.amber, 'what is averaged']]} />
  </Figure>;
}

/* ---------- D31: training-size effect of the mean predictor ---------- */
function D31() {
  return <Figure id="D31" name="Expected training and fresh squared error of the sample-mean predictor against training size m">
    <Draw label="With sigma squared 4: training error 4(1 − 1/m) rises toward 4 and fresh error 4(1 + 1/m) falls toward 4. At m = 8 they are 7/2 and 9/2; at m = 12, 11/3 and 13/3. The fresh errors differ by 1/6." layout={(w, fs) => ({ height: fs * 15.4 })}>{(L, tools) => {
      const { fs, w } = tools, left = tw('5.0', fs) + 10, right = w - tw('fresh 4(1 + 1/m)', fs) - 12, top = fs * 0.8, bottom = fs * 12.4;
      const X = m => left + (m - 2) / 14 * (right - left), Y = v => bottom - (v - 1.8) / 4.4 * (bottom - top);
      const curve = f => Array.from({ length: 57 }, (_, i) => 2 + i / 4).map(m => `${X(m)},${Y(f(m))}`).join(' ');
      return <g>
        <line x1={left} x2={left} y1={top} y2={bottom} stroke={C.faint} /><line x1={left} x2={right} y1={bottom} y2={bottom} stroke={C.faint} />
        {[2, 3, 4, 5, 6].map(v => <T key={v} x={left - 5} y={Y(v) + fs * 0.35} size={fs} anchor="end" fill={C.muted}>{v.toFixed(1)}</T>)}
        {[2, 4, 8, 12, 16].map(m => <T key={m} x={X(m)} y={bottom + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{m}</T>)}
        <T x={right} y={bottom + fs * 2.6} size={fs} anchor="end" fill={C.muted}>training size m</T>
        <line x1={X(2)} x2={X(16)} y1={Y(4)} y2={Y(4)} stroke={C.neutral} strokeDasharray="5 4" />
        <polyline points={curve(m => 4 * (1 + 1 / m))} fill="none" stroke={C.V} strokeWidth="2" />
        <polyline points={curve(m => 4 * (1 - 1 / m))} fill="none" stroke={C.T} strokeWidth="2" />
        {(() => { const ys = spreadY([Y(4 * (1 + 1 / 16)) - fs * 0.5, Y(4) + fs * 0.35, Y(4 * (1 - 1 / 16)) + fs * 0.9], fs * 1.45); return [['fresh 4(1 + 1/m)', C.V], ['σ² = 4', C.neutral], ['training', C.T]].map(([t, c], i) => <T key={t} x={right + 6} y={ys[i]} size={fs} fill={c}>{t}</T>); })()}
        {[[8, 3.5, C.T], [8, 4.5, C.V], [12, 11 / 3, C.T], [12, 13 / 3, C.V]].map(([m, v, col], i) => <circle key={i} cx={X(m)} cy={Y(v)} r={5} fill={col} stroke="#101010" />)}
        <path d={`M${X(10) - 4},${Y(4.5)}H${X(10)}V${Y(13 / 3)}H${X(10) - 4}`} fill="none" stroke={C.amber} strokeWidth="2" />
        <T x={X(10) + 6} y={Y(4.5) - fs * 0.5} size={fs} fill={C.amber}>1/6</T>
      </g>;
    }}</Draw>
    <Table caption="Marked values (σ² = 4)" headers={['m', 'Training error', 'Fresh error']} rows={[['8', '7/2', '9/2'], ['12', '11/3', '13/3']]} />
    <Source>Exact calculation (risk_and_covariance_exact.py). The bracket is the fresh-risk difference between training sizes 8 and 12: a training-size effect, with no leak.</Source>
  </Figure>;
}

/* ---------- D32 and L09: common and individual variation ---------- */
const fr10 = v => new Fr(Math.round(v * 10), 10);
function Covariance({ a2, K }) {
  const b2 = Math.round((1 - a2) * 10) / 10, mean = a2 + b2 / K;
  return <Draw label={`A shared sign S feeds all ${K} scores and each score has its own sign E. The ${K} by ${K} covariance matrix has diagonal ${fmt(a2 + b2)} and off-diagonal ${fmt(a2)}; the mean has variance ${fmt(mean)} against ${fmt((a2 + b2) / K)} under independence.`} layout={(w, fs) => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, out = [], shown = Math.min(K, 6), node = Math.min(fs * 2.6, (w - 4) / shown - 6), gx = i => (w - shown * (node + 6)) / 2 + i * (node + 6) + node / 2;
    const yS = fs * 1.2, yZ = fs * 5.6, yE = fs * 9.6;
    out.push(<Cell key="S" x={w / 2 - fs * 1.4} y={yS} w={fs * 2.8} h={fs * 1.9} size={fs} text="S" stroke={C.amber} fill={tint(C.amber, 0.2)} />);
    for (let i = 0; i < shown; i++) {
      out.push(<Arrow key={`s${i}`} x1={w / 2} y1={yS + fs * 1.9 + 2} x2={gx(i)} y2={yZ - 2} colour={C.amber} tools={tools} width={1.2} />);
      out.push(<Cell key={`z${i}`} x={gx(i) - node / 2} y={yZ} w={node} h={fs * 1.9} size={fs} text={K > 6 && i === 5 ? '…' : `Z${i + 1}`} stroke={C.T} />);
      out.push(<Arrow key={`e${i}`} x1={gx(i)} y1={yE - 2} x2={gx(i)} y2={yZ + fs * 1.9 + 2} colour={C.cyan} tools={tools} width={1.2} />);
      out.push(<Cell key={`E${i}`} x={gx(i) - node / 2} y={yE} w={node} h={fs * 1.9} size={fs} text={K > 6 && i === 5 ? '…' : `E${i + 1}`} stroke={C.cyan} fill={tint(C.cyan, 0.15)} />);
    }
    const note = wrapped(0, 0, `a = ${fmt(Math.sqrt(a2), 4)} scales the shared sign S; b = ${fmt(Math.sqrt(b2), 4)} scales each E. Every sign is ±1 with mean 0.`, w, fs);
    out.push(<g key="note" transform={`translate(0,${yE + fs * 2.4})`}>{note.el}</g>);
    let y = yE + fs * 2.6 + note.height + fs * 0.8;
    const n = K <= 6 ? K : 3, cs = Math.min(fs * 3.2, (w - tw('Z10', fs) - 10) / n - 2), lab = tw('Z10', fs) + 8;
    out.push(<T key="mt" x={0} y={y + fs} size={fs} fill={C.muted}>{K <= 6 ? `covariance matrix, ${K} × ${K}` : `top-left 3 × 3 corner of the ${K} × ${K} covariance matrix`}</T>);
    y += fs * 1.6;
    for (let r = 0; r < n; r++) {
      out.push(<T key={`rl${r}`} x={0} y={y + r * (cs + 2) + cs / 2 + fs * 0.35} size={fs} fill={C.muted}>{`Z${r + 1}`}</T>);
      for (let c = 0; c < n; c++) out.push(<Cell key={`m${r}${c}`} x={lab + c * (cs + 2)} y={y + r * (cs + 2)} w={cs} h={cs} size={fs} text={r === c ? fmt(a2 + b2) : fmt(a2)} fill={r === c ? tint(C.T, 0.35) : tint(C.amber, 0.08 + 0.4 * a2)} />);
    }
    y += n * (cs + 2) + fs * 0.6;
    if (K > 6) { const s = wrapped(0, y, `${K} diagonal cells = a² + b² = ${fmt(a2 + b2)}; ${K * K - K} off-diagonal cells = a² = ${fmt(a2)}`, w, fs, C.text); out.push(<g key="sum">{s.el}</g>); y += s.height; }
    const barW = w - fs * 2, X = v => v * barW;
    y += fs * 0.8;
    out.push(<T key="bt" x={0} y={y + fs} size={fs} fill={C.muted}>variance of the mean on a 0 to 1 ruler</T>);
    y += fs * 1.5;
    out.push(<rect key="bc" x={0} y={y} width={X(a2)} height={fs * 1.1} fill={C.amber} />, <rect key="bi" x={X(a2)} y={y} width={X(b2 / K)} height={fs * 1.1} fill={C.cyan} />);
    out.push(<T key="bl" x={0} y={y + fs * 2.4} size={fs}>{`a² + b²/K = ${fmt(a2)} + ${fmt(b2 / K)} = ${fmt(mean)}`}</T>);
    y += fs * 3.2;
    out.push(<rect key="ind" x={0} y={y} width={X((a2 + b2) / K)} height={fs * 1.1} fill={C.neutral} />);
    out.push(<T key="il" x={0} y={y + fs * 2.4} size={fs} fill={C.muted}>{`if independent: (a² + b²)/K = ${fmt((a2 + b2) / K)}`}</T>);
    L.height = y + fs * 3;
    return out;
  }}</Draw>;
}
function D32() {
  return <Figure id="D32" name="A shared sign and individual signs, the covariance matrix they create, and the variance of the mean">
    <Covariance a2={0.5} K={4} />
    <Key items={[[C.amber, 'shared shock S and its a² share'], [C.cyan, 'individual shocks E'], [C.T, 'diagonal: each score’s variance']]} />
    <Source>Exact calculation at a² = b² = 1/2 and K = 4: diagonal 1, off-diagonal 1/2, mean variance 5/8 against 1/4 under independence. The shocks are centred, so their values can be negative.</Source>
  </Figure>;
}
function L09() {
  const [a2, setA2] = useState(0.5), [K, setK] = useState(4);
  const b2 = Math.round((1 - a2) * 10) / 10;
  return <FlowLab id="cv-lab-covariance" label="Change the shared share and the number of folds">
    <Covariance a2={a2} K={K} />
    <FlowControls>
      <FlowSlider name="Shared share a²" value={a2} min={0} max={1} step={0.1} onChange={v => setA2(Math.round(v * 10) / 10)} format={v => fmt(v, 1)} />
      <FlowSlider name="Folds K" value={K} min={2} max={10} step={1} onChange={setK} format={v => String(v)} />
      <ResetButton onClick={() => { setA2(0.5); setK(4); }} />
    </FlowControls>
    <FlowReadout>Each variance <strong>1</strong> (b² = {fmt(b2, 1)}); off-diagonal covariance <strong>{fmt(a2, 1)}</strong>; variance of the mean <strong>{fr10(a2).add(fr10(b2).div(K)).toString()} = {fmt(a2 + b2 / K)}</strong>; independence value <strong>{new Fr(1, K).toString()} = {fmt(1 / K)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------- D33: overlap does not force dependence ---------- */
function D33() {
  return <Figure id="D33" name="Leave-one-out training masks behind a rule that always predicts 0: the overlapping training rows never reach a prediction">
    <Draw label="Three of the eight leave-one-out masks on eight rows: each holds one row and trains on the other seven. The rule predicts 0 and ignores its training rows; each held label alone decides its correctness. Variance of the mean accuracy is 1/8, 1/16 and 1/32 at n = 2, 4 and 8." layout={(w, fs) => ({ height: 0 })}>{(L, tools) => {
      const { fs, w } = tools, lab = tw('held 7', fs) + 10, c = Math.min(fs * 2, (w - lab) / 8 - 2), rowH = c, out = [];
      let y = 0;
      out.push(<T key="h" x={0} y={fs} size={fs} fill={C.muted}>leave-one-out masks, n = 8 (three of eight)</T>); y = fs * 1.5;
      [0, 1, 7].forEach((held, r) => {
        out.push(<T key={`l${r}`} x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{`held ${held}`}</T>);
        for (let i = 0; i < 8; i++) out.push(<Cell key={`${r}${i}`} x={lab + i * (c + 2)} y={y} w={c} h={rowH} size={fs} text={i === held ? 'V' : ''} fill={i === held ? roleFill('V', 0.55) : roleFill('T', 0.2)} />);
        y += rowH + 4;
      });
      y += fs * 1.6;
      const nodeW = tw('predict 0 (training rows unused)', fs) + 16;
      out.push(<Arrow key="a1" x1={lab + 4 * (c + 2)} y1={y - fs * 1.4} x2={lab + 4 * (c + 2)} y2={y - 2} colour={C.line} dashed tools={tools} />);
      out.push(<T key="u" x={lab + 4 * (c + 2) + 8} y={y - fs * 0.5} size={fs} fill={C.muted}>unused</T>);
      out.push(<Cell key="node" x={0} y={y} w={Math.min(nodeW, w)} h={fs * 1.9} size={fs} text="predict 0 (training rows unused)" stroke={C.neutral} />);
      y += fs * 1.9 + fs * 1.6;
      out.push(<Cell key="ind" x={0} y={y} w={Math.min(w, tw('correct = 1 exactly when the held label is 0', fs) + 16)} h={fs * 1.9} size={fs} text="correct = 1 exactly when the held label is 0" stroke={C.V} />);
      out.push(<Arrow key="a2" x1={fs} y1={y - fs * 1.6 + 2} x2={fs} y2={y - 2} tools={tools} />);
      y += fs * 1.9 + fs * 1.4;
      const X = v => v / (1 / 8) * (w - tw('n = 8: 1/32', fs) - 20);
      [[2, 1 / 8, '1/8'], [4, 1 / 16, '1/16'], [8, 1 / 32, '1/32']].forEach(([n, v, t], i) => {
        out.push(<rect key={`b${i}`} x={0} y={y + i * fs * 1.9} width={X(v)} height={fs * 1.1} fill={C.V} />);
        out.push(<T key={`bt${i}`} x={X(v) + 6} y={y + i * fs * 1.9 + fs * 0.95} size={fs}>{`n = ${n}: ${t}`}</T>);
      });
      L.height = y + 3 * fs * 1.9;
      return out;
    }}</Draw>
    <Source>Exact calculation: independent fair labels give n independent Bernoulli(1/2) indicators, so the mean has variance 1/(4n). Whether a universally unbiased K-fold variance estimator exists is a separate question (Bengio and Grandvalet).</Source>
  </Figure>;
}

/* ---------- D34 and L10: the whole bootstrap statistic ---------- */
function BootTrace({ draw, label }) {
  const r = wholeStatistic(draw);
  return <Draw label={label} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, ax = fs * 0.7, x0 = fs * 1.8, inner = w - x0, rowH = fs * 1.9, cw = Math.min(fs * 4.2, inner / 4 - 6);
    const cellX = i => x0 + i * (cw + 6);
    const textBlock = lines => { const blocks = lines.map(([t, f]) => wrapped(0, 0, t, inner, fs, f)); return { h: blocks.reduce((s, b) => s + b.height, 0), draw: y => { let yy = y; return blocks.map((b, i) => { const el = <g key={i} transform={`translate(${x0},${yy})`}>{b.el}</g>; yy += b.height; return el; }); } }; };
    const bands = [{ h: fs * 1.4 + rowH, draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.muted}>source rows (x, y)</T>{BOOT_X.map((x, i) => <Cell key={i} x={cellX(i)} y={y + fs * 1.4} w={cw} h={rowH} size={fs} text={`${i}: (${x}, ${BOOT_Y[i]})`} fill={r.counts[i] ? tint(C.T, 0.25) : 'none'} hatch={r.counts[i] ? undefined : tools.hatch} />)}</g> }];
    bands.push({ h: fs * 1.4 + rowH + fs * 1.5, into: 'copies', colour: C.T, draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.muted}>{`draw [${draw.join(', ')}]: source·copy`}</T>{r.occ.map((o, i) => <Cell key={i} x={cellX(i)} y={y + fs * 1.4} w={cw} h={rowH} size={fs} text={`${o.source}·${o.copy}`} fill={tint(C.T, 0.25)} />)}<T x={x0} y={y + fs * 1.4 + rowH + fs * 1.2} size={fs} fill={C.muted}>{`weights [${r.counts.join(', ')}]; out of bag: ${r.outOfBag.join(', ') || 'none'}`}</T></g> });
    if (!r.defined) {
      const t = textBlock([['Only one distinct source: two source-held inner folds cannot be formed, so this recipe gives T no value.', C.red]]);
      bands.push({ h: t.h, into: 'inner folds', draw: t.draw });
    } else {
      const lines = [[`hold sources {${r.groups[0].join(', ')}} then {${r.groups[1].join(', ')}}; all copies of a source move together`, C.V]];
      r.candidates.forEach(c => lines.push([`k = ${c.k}: ${c.eligible ? `${c.correct}/${draw.length} correct, score ${c.score}` : 'ineligible (k exceeds a training count)'}`, c.k === r.chosenK ? C.amber : C.text]));
      const t = textBlock(lines);
      bands.push({ h: t.h, into: 'inner folds', colour: C.V, draw: t.draw });
      const refit = [`chosen k = ${r.chosenK}`, `mean ${fmt(r.refit.mean)}`, `variance ${fmt(r.refit.variance)}`];
      const packed = packCells(refit.map(t => ({ text: t, w: tw(t, fs) + 16 })), w, x0, rowH, 6);
      bands.push({ h: packed.height, into: 'refit on the whole draw', colour: C.amber, draw: y => packed.cells.map((c, i) => <Cell key={i} x={c.x} y={y + c.line * (rowH + 6)} w={c.w} h={rowH} size={fs} text={c.text} fill={tint(C.cyan, 0.14)} stroke={C.cyan} />) });
      const q = textBlock([[`query 1.5 → standardized ${fmt(r.standardizedQuery)}; nearest ${r.query.neighbours.map(n => `source ${n.source}·${n.copy} (class ${n.y})`).join(', ')}`, C.text], [`T = ${r.T} (fraction of class-1 votes)`, C.amber]]);
      bands.push({ h: q.h, into: 'query', draw: q.draw });
    }
    const S = stackBands(bands, fs, 2.3);
    L.height = S.height;
    return <g>{S.placed.map((b, i) => <g key={i}>{b.draw(b.y)}</g>)}<BandArrows placed={S.placed} gap={S.gap} ax={ax} tools={tools} fs={fs} /></g>;
  }}</Draw>;
}
function D34() {
  return <Figure id="D34" name="The whole select-and-refit statistic recomputed on two bootstrap draws of four source rows">
    <Panels min={22}>
      <Panel title="Draw [0, 0, 2, 2]"><BootTrace draw={[0, 0, 2, 2]} label="Draw 0, 0, 2, 2: weights 2, 0, 2, 0, out of bag 1 and 3; both candidates score 0, k = 1 wins; refit mean 1, variance 1; query 1.5 standardizes to 0.5, nearest source 2, class 1; T = 1" /></Panel>
      <Panel title="Draw [0, 1, 2, 3]"><BootTrace draw={[0, 1, 2, 3]} label="Draw 0, 1, 2, 3: k = 1 scores 3/4 and k = 2 scores 1/2, k = 1 wins; refit mean 1.5, variance 1.25; the query ties sources 1 and 2 and the smaller ID 1 gives class 0; T = 0" /></Panel>
    </Panels>
    <Source>Constructed example; bootstrap_the_whole_statistic.py and bootstrap_audit.json hold every fit. Resubstitution accuracy of the [0, 0, 2, 2] refit is 1, a different quantity from its grouped inner score 0. Of the 256 ordered draws, 4 give T no value (mass 1/64); T = 0 on 188 and T = 1 on 64 of the 252 defined draws.</Source>
  </Figure>;
}
function L10() {
  const [draw, setDraw] = useState([0, 0, 2, 2]);
  const r = wholeStatistic(draw);
  return <FlowLab id="cv-lab-bootstrap" label="Edit the bootstrap draw and rerun the whole statistic">
    <BootTrace draw={draw} label={`Trace for the draw ${draw.join(', ')}`} />
    <FlowControls>
      {draw.map((s, i) => <Select key={i} label={`Draw ${i + 1}`} value={String(s)} onChange={v => setDraw(d => d.map((x, j) => (j === i ? Number(v) : x)))} options={[0, 1, 2, 3].map(v => [String(v), `source ${v}`])} />)}
      <ResetButton onClick={() => setDraw([0, 0, 2, 2])} />
    </FlowControls>
    <FlowReadout>Weights <strong>[{r.counts.join(', ')}]</strong>; out of bag <strong>{r.outOfBag.join(', ') || 'none'}</strong>; {r.defined ? <>inner scores k = 1: <strong>{r.candidates[0].score.toString()}</strong>, k = 2: <strong>{r.candidates[1].eligible ? r.candidates[1].score.toString() : 'ineligible'}</strong>; selected <strong>k = {r.chosenK}</strong>; refit mean <strong>{fmt(r.refit.mean)}</strong>, variance <strong>{fmt(r.refit.variance)}</strong>; <strong>T = {r.T.toString()}</strong>.</> : <strong>T has no value: only one distinct source.</strong>}</FlowReadout>
    <p className="cv-source">Of the 256 ordered draws, 4 give T no value and 252 define it. The targets [0, 0, 1, 1] and the query 1.5 stay fixed. For comparison, the same draw applied to the values [1, 3, 5, 7] gives the plain sample mean {fmt(draw.reduce((t, i) => t + [1, 3, 5, 7][i], 0) / 4)}, a statistic with no selection step.</p>
  </FlowLab>;
}

/* ---------- D35: the holdout identity ---------- */
function D35() {
  return <Figure id="D35" name="Probability tree for two fair zero-one losses and the terms of the holdout identity">
    <Draw label="Two fair zero-one holdout losses give four equally likely pairs, merging into held means 0, 1/2 and 1 with masses 1/4, 1/2 and 1/4. A = 1/4 and mu = 1/2 are fixed outside the randomness." layout={(w, fs) => ({ height: fs * 13 })}>{(L, tools) => {
      const { fs, w } = tools, col = [w * 0.08, w * 0.36, w * 0.64, w * 0.9], y = (k, n) => fs * 1.6 + (k + 0.5) * (fs * 9 / n);
      const out = [];
      ['first loss', 'second loss', 'held mean H̄'].forEach((t, i) => out.push(<T key={t} x={i === 2 ? w : col[i + 1]} y={fs} size={fs} anchor={i === 2 ? 'end' : 'middle'} fill={C.muted}>{t}</T>));
      out.push(<circle key="r" cx={col[0]} cy={y(0, 1)} r={5} fill={C.neutral} />);
      [0, 1].forEach(a => { out.push(<line key={`a${a}`} x1={col[0]} y1={y(0, 1)} x2={col[1] - fs} y2={y(a, 2)} stroke={C.line} />, <T key={`at${a}`} x={col[1]} y={y(a, 2) + fs * 0.35} size={fs} anchor="middle">{a}</T>);
        [0, 1].forEach(b => { const k = a * 2 + b, m = (a + b) / 2, mk = [0, 0.5, 1].indexOf(m);
          out.push(<line key={`b${k}`} x1={col[1] + fs} y1={y(a, 2)} x2={col[2] - fs} y2={y(k, 4)} stroke={C.line} />, <T key={`bt${k}`} x={col[2]} y={y(k, 4) + fs * 0.35} size={fs} anchor="middle">{b}</T>);
          out.push(<line key={`c${k}`} x1={col[2] + fs} y1={y(k, 4)} x2={col[3] - fs * 1.4} y2={y(mk, 3)} stroke={C.V} strokeOpacity=".7" />); }); });
      [['0', '1/4'], ['1/2', '1/2'], ['1', '1/4']].forEach(([m, p], k) => out.push(<T key={`m${k}`} x={col[3]} y={y(k, 3) + fs * 0.35} size={fs} anchor="middle" fill={C.V}>{m}</T>, <T key={`p${k}`} x={col[3]} y={y(k, 3) + fs * 1.6} size={fs} anchor="middle" fill={C.muted}>{`mass ${p}`}</T>));
      out.push(<T key="fix" x={0} y={fs * 12.4} size={fs} fill={C.amber}>fixed: A = 1/4 (training-only estimate), μ = 1/2</T>);
      return out;
    }}</Draw>
    <Table caption="The identity, term by term" headers={['Held mean H̄', 'Mass', '(A − H̄)²', '(H̄ − μ)²']} rows={[['0', '1/4', '1/16', '1/4'], ['1/2', '1/2', '1/16', '0'], ['1', '1/4', '9/16', '1/4'], ['expectation', '', '3/16', '1/8']]} />
    <Source>Exact calculation (holdout_mse_identity.py). 3/16 − 1/8 = 1/16 = (A − μ)²: the cross-term vanishes because the held mean is centred on μ. A single observed H̄ = 0 gives 1/16 − 1/8 = −1/16, left unclipped. Under perfect dependence the held-mean variance would be 1/4.</Source>
  </Figure>;
}

export const riskDrawings = { D30, D31, D32, D33, D34, D35, L09, L10 };
