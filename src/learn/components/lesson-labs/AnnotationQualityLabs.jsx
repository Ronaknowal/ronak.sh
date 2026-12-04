import { useState } from 'react';
import { Canvas, Choice, Label, Slider, approx, frac, ink, prob, round, textWidth } from './annotation-quality/AqShared.jsx';
import { EvidenceDrawing } from './annotation-quality/AqFigures.jsx';
import { auditEstimate, evidenceSteps } from '../../data/annotation-quality-models.js';

/* The two labs of "Data Annotation & Labeling — Advanced Workflows". Each reads:
 * drawing, controls under it, then one live sentence. */

/* ============================================================ §2 · worker evidence */

const A = { name: 'A', vote: '1', sens: 18, spec: 18 };

export function AnnotationEvidenceLab() {
  const [sens, setSens] = useState(12);
  const [spec, setSpec] = useState(12);
  const [copy, setCopy] = useState('no');
  const B = { name: 'B', vote: '0', sens, spec };
  const workers = copy === 'yes' ? [A, B, { ...B, copy: true }] : [A, B];
  const steps = evidenceSteps(10, workers);
  const pB = spec / 20, qB = (20 - sens) / 20;
  const ratio = pB / qB;
  const lean = ratio === 1 ? 'a likelihood ratio of 1, no evidence either way'
    : ratio > 1 ? `a likelihood ratio of ${round(ratio, 2)} toward class 0` : `a likelihood ratio of ${round(1 / ratio, 2)} toward class 1`;
  const changed = sens !== 12 || spec !== 12 || copy !== 'no';
  const label = `A said 1 with sensitivity and specificity .9; B said 0 with sensitivity ${prob(sens / 20)} and specificity ${prob(spec / 20)}${copy === 'yes' ? ", and B's 0 is counted a second time" : ''}. P(true 1 given the judgments) = ${frac(steps.exact)}.`;
  return <section id="annotation-worker-evidence" className="aq-lab" aria-label="How much does B's 0 pull against A's 1?">
    <EvidenceDrawing steps={steps} label={label} />
    <div className="aq-controls">
      <Slider label="B's sensitivity" value={sens} onChange={setSens} min={1} max={19} step={1} format={v => prob(v / 20)} />
      <Slider label="B's specificity" value={spec} onChange={setSpec} min={1} max={19} step={1} format={v => prob(v / 20)} />
      <Choice label="Count B's 0 a second time" value={copy} onChange={setCopy} options={[['no', 'No'], ['yes', 'Count again']]} />
      <button type="button" className="aq-reset" disabled={!changed} onClick={() => { setSens(12); setSpec(12); setCopy('no'); }}>Reset</button>
    </div>
    <p className="aq-readout" aria-live="polite">
      {`B's 0 multiplies class 0 by ${prob(pB)} and class 1 by ${prob(qB)}, ${lean}${copy === 'yes' ? ', applied twice' : ''}; A's 1 has ratio 9 toward class 1. `}
      {`P(true 1 | judgments) = ${frac(steps.exact)} ${approx(steps.posterior)}.`}
    </p>
  </section>;
}

/* ============================================================ §5 · stratified audit */

function auditLayout(width, fs, r) {
  const pad = 0.4 * fs;
  const innerW = width - 2 * pad;
  const popY = 1.0 * fs, popBar = popY + 0.5 * fs, popH = 1.4 * fs;
  const cell = 1.05 * fs, gap = 0.3 * fs;
  const perRow = Math.max(5, Math.floor((innerW + gap) / (cell + gap)));
  const rows = n => Math.max(1, Math.ceil(n / perRow));
  const easyTitle = popBar + popH + 3.0 * fs;
  const easyTop = easyTitle + 0.6 * fs;
  const hardTitle = easyTop + rows(r.easy.audited) * (cell + gap) + 1.9 * fs;
  const hardTop = hardTitle + 0.6 * fs;
  const estTop = hardTop + rows(40) * (cell + gap) + 1.6 * fs;
  const fit = text => (textWidth(text, fs) <= innerW ? [text] : [text.slice(0, text.lastIndexOf(' = ')), text.slice(text.lastIndexOf(' = ') + 1)]);
  const est = estimateRows(r).map(row => ({ ...row, lines: fit(row.text) }));
  let y = estTop;
  for (const row of est) { row.top = y; y += row.lines.length * 1.3 * fs + 0.5 * fs + 0.9 * fs + 1.1 * fs; }
  return { pad, innerW, popY, popBar, popH, cell, gap, perRow, easyTitle, easyTop, hardTitle, hardTop, est, axisY: y + 0.1 * fs, height: y + 0.6 * fs };
}

const weightedText = r => {
  if (r.weighted === null) return 'weighted: unmeasured';
  const terms = [0, 1].filter(i => r.rates[i] !== null).map(i => `${prob(r.weights[i])} × ${pct(r.rates[i])}`);
  return `weighted: ${terms.join(' + ')} = ${pct(r.weighted)}`;
};
const estimateRows = r => [
  { key: 'pooled', text: `pooled: ${frac(r.pooledExact)} = ${pct(r.pooled)}`, value: r.pooled, fill: '#3a3e43', stroke: ink.muted, tone: ink.text },
  { key: 'weighted', text: weightedText(r), value: r.weighted, fill: ink.releaseFill, stroke: ink.release, tone: '#f0ce82' },
];

const pct = (value, digits = 1) => (value === null ? 'unmeasured' : `${round(100 * value, digits)}%`);

/** Release population split by stratum, the audited items of each stratum (error
 * items crossed out), and the pooled and weighted estimates on one 0–50% scale. */
function AuditDrawing({ share, r }) {
  const label = `Release: ${100 - share}% easy, ${share}% difficult. Audit: ${r.easy.audited} easy items with ${r.easy.errors} errors; ${r.hard.audited} difficult items with ${r.hard.errors} errors. Pooled rate ${pct(r.pooled)}; population-weighted rate ${pct(r.weighted)}.`;
  return <Canvas maxWidth={640} label={label} height={(width, fs) => auditLayout(width, fs, r).height}>{({ width, fs }) => {
    const L = auditLayout(width, fs, r);
    const out = [];
    const x0 = L.pad, w = L.innerW;
    /* population */
    out.push(<Label key="pop" x={x0} y={L.popY} fill={ink.release} weight={600}>release population</Label>);
    const split = x0 + (1 - share / 100) * w;
    out.push(<rect key="pe" x={x0} y={L.popBar} width={Math.max(0.5, split - x0)} height={L.popH} fill="#1f2226" stroke={ink.release} strokeWidth={1.4} />);
    out.push(<rect key="ph" x={split} y={L.popBar} width={Math.max(0.5, x0 + w - split)} height={L.popH} fill="#3a3e43" stroke={ink.release} strokeWidth={1.4} />);
    out.push(<Label key="pel" x={x0} y={L.popBar + L.popH + 1.15 * fs} fill={ink.text}>{`easy ${100 - share}%`}</Label>);
    out.push(<Label key="phl" x={x0 + w} y={L.popBar + L.popH + 1.15 * fs} anchor="end" fill={ink.text}>{`difficult ${share}%`}</Label>);
    /* audited items */
    const cells = (n, errors, top, key) => {
      for (let i = 0; i < n; i++) {
        const cx = x0 + (i % L.perRow) * (L.cell + L.gap), cy = top + Math.floor(i / L.perRow) * (L.cell + L.gap);
        const bad = i < errors;
        out.push(<rect key={`${key}${i}`} x={cx} y={cy} width={L.cell} height={L.cell} rx={2} fill={bad ? '#2a2d31' : ink.dataFill} stroke={bad ? ink.trace : ink.data} strokeWidth={bad ? 1.6 : 1.1} />);
        if (bad) {
          const m = 0.25 * L.cell;
          out.push(<path key={`${key}x${i}`} d={`M${cx + m},${cy + m} L${cx + L.cell - m},${cy + L.cell - m} M${cx + L.cell - m},${cy + m} L${cx + m},${cy + L.cell - m}`} stroke={ink.trace} strokeWidth={1.6} />);
        }
      }
    };
    out.push(<Label key="et" x={x0} y={L.easyTitle} fill={ink.data}>{`easy audit: ${r.easy.errors} errors in ${r.easy.audited} = ${pct(r.rates[0])}`}</Label>);
    cells(r.easy.audited, r.easy.errors, L.easyTop, 'e');
    out.push(<Label key="ht" x={x0} y={L.hardTitle} fill={ink.data}>{r.hard.audited ? `difficult audit: ${r.hard.errors} errors in ${r.hard.audited} = ${pct(r.rates[1])}` : 'difficult audit: no items'}</Label>);
    if (r.hard.audited) cells(r.hard.audited, r.hard.errors, L.hardTop, 'h');
    else out.push(<rect key="hnone" x={x0} y={L.hardTop} width={L.cell} height={L.cell} rx={2} fill="none" stroke={ink.muted} strokeWidth={1.1} strokeDasharray="3 3" />);
    /* estimates on one 0–50% scale */
    const scale = v => (v / 0.5) * w;
    L.est.forEach(row => {
      row.lines.forEach((line, k) => out.push(<Label key={`${row.key}t${k}`} x={x0} y={row.top + 0.95 * fs + k * 1.3 * fs} fill={row.tone} weight={600}>{line}</Label>));
      const by = row.top + 0.95 * fs + (row.lines.length - 1) * 1.3 * fs + 0.5 * fs;
      out.push(<rect key={`${row.key}f`} x={x0} y={by} width={w} height={0.9 * fs} fill="none" stroke={ink.dim} strokeWidth={1} />);
      if (row.value !== null) out.push(<rect key={`${row.key}b`} x={x0} y={by} width={Math.max(0.5, scale(row.value))} height={0.9 * fs} fill={row.fill} stroke={row.stroke} strokeWidth={1.4} />);
      else out.push(<line key={`${row.key}n`} x1={x0} x2={x0 + w} y1={by + 0.45 * fs} y2={by + 0.45 * fs} stroke={ink.muted} strokeWidth={1.2} strokeDasharray="4 4" />);
    });
    out.push(<Label key="ax0" x={x0} y={L.axisY} fill={ink.muted}>0%</Label>);
    out.push(<Label key="ax1" x={x0 + w} y={L.axisY} anchor="end" fill={ink.muted}>50%</Label>);
    return <>{out}</>;
  }}</Canvas>;
}

export function AnnotationAuditLab() {
  const [share, setShare] = useState(20);
  const [hard, setHard] = useState(20);
  const r = auditEstimate(share, hard);
  const changed = share !== 20 || hard !== 20;
  let sentence;
  if (r.weighted === null) sentence = `No difficult item is audited, yet difficult items are ${share}% of the release: their error rate is unmeasured, so no overall estimate exists. The pooled ${pct(r.pooled)} describes only the easy items.`;
  else if (share === 0) sentence = `The release has no difficult items, so the weighted estimate is the easy rate, ${pct(r.weighted)}; the pooled ${pct(r.pooled)} still mixes in audited difficult items that the release does not contain.`;
  else sentence = `The audit gives difficult items ${round(100 * hard / (20 + hard), 1)}% of its sample; the release gives them ${share}%. Pooled ${pct(r.pooled)}, weighted by population ${pct(r.weighted)}.`;
  return <section id="annotation-stratified-audit" className="aq-lab" aria-label="Which estimate follows the release when the audit over-samples difficult items?">
    <AuditDrawing share={share} r={r} />
    <div className="aq-controls">
      <Slider label="Difficult share of the release" value={share} onChange={setShare} min={0} max={100} step={1} format={v => `${v}%`} />
      <Slider label="Difficult items audited" value={hard} onChange={setHard} min={0} max={40} step={5} format={v => String(v)} />
      <button type="button" className="aq-reset" disabled={!changed} onClick={() => { setShare(20); setHard(20); }}>Reset</button>
    </div>
    <p className="aq-readout" aria-live="polite">{sentence}</p>
  </section>;
}
