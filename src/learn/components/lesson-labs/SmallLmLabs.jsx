import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { RESUME, EXCERPT } from '../../data/small-lm-model.js';
import { COLOR, T, num } from './SmallLmDrawings.jsx';
import './small-lm.css';

const MINUS = '−';
const signed = (v, d = 3) => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v).toFixed(d);
const sci = v => (v === 0 ? '0' : v.toPrecision(2).replace('-', MINUS));

// ------------------------------------------------------------ Lab 1: resume with and without saved state
const PARTS = [['optimizer', 'Optimizer moments'], ['step', 'Step counter'], ['rng', 'Random states']];

export function ResumeLab() {
  const [keep, setKeep] = useState({ optimizer: true, step: true, rng: true });
  const restored = PARTS.map(([p]) => p).filter(p => keep[p]);
  const branch = RESUME.branches.find(b => b.restored.length === restored.length && b.restored.every(p => restored.includes(p)));
  const L = 46, R = 346, top = 22, mid = 110, half = 80, lrTop = 262, lrB = 326;
  const sx = i => L + (i / 99) * (R - L);
  const sy = d => mid - (d / 0.25) * half;
  const diffPath = branch.diff.map((d, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(d).toFixed(1)}`).join(' ');
  const lrY = v => lrB - (v / 0.002) * (lrB - lrTop);
  const lrPath = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${lrY(v).toFixed(1)}`).join(' ');
  const exact = branch.first === null;
  const missing = PARTS.filter(([p]) => !keep[p]).map(([, label]) => label.toLowerCase());
  return <FlowLab id="slm-resume-lab" label="Which saved state does an exact resume need?">
    <svg viewBox="0 0 360 352" className="slm-svg slm-svg--wide" role="img"
      aria-label={`Resumed minus uninterrupted training loss for updates 1001 to 1100 with ${restored.length ? restored.join(', ') : 'only the weights'} restored. ${exact ? 'All differences are zero.' : `First difference at update ${branch.first}.`}`}>
      <T x={4} y={15} anchor="start" size={12.5} fill={COLOR.muted}>resumed minus uninterrupted loss (nats)</T>
      {[-0.2, -0.1, 0, 0.1, 0.2].map(v => <g key={v}>
        <line x1={L} y1={sy(v)} x2={R} y2={sy(v)} stroke={v === 0 ? '#7a7a7a' : '#2e2e2e'} />
        <T x={L - 6} y={sy(v) + 4} anchor="end" size={12.5} fill={COLOR.muted}>{signed(v, 1)}</T>
      </g>)}
      <path d={diffPath} fill="none" stroke={exact ? COLOR.value : COLOR.test} strokeWidth={exact ? 3 : 1.6} />
      {!exact && <line x1={sx(branch.first - 1001)} y1={top + 8} x2={sx(branch.first - 1001)} y2={mid + half + 6} stroke="#ffffff" strokeDasharray="3 3" />}
      {[1001, 1050, 1100].map(u => <T key={u} x={sx(u - 1001)} y={mid + half + 20} size={12.5} fill={COLOR.muted} anchor={u === 1100 ? 'end' : u === 1001 ? 'start' : 'middle'}>{u}</T>)}
      <T x={(L + R) / 2} y={mid + half + 36} size={12.5} fill={COLOR.muted}>update</T>
      <T x={L} y={lrTop - 10} anchor="start" size={12.5} fill={COLOR.muted}>learning rate used</T>
      <line x1={L} y1={lrB} x2={R} y2={lrB} stroke="#2e2e2e" />
      <path d={lrPath(RESUME.refLr)} fill="none" stroke={COLOR.plain} strokeWidth={4} strokeOpacity={0.5} />
      <path d={lrPath(branch.lr)} fill="none" stroke={COLOR.step} strokeWidth={1.8} />
      <T x={R} y={lrY(RESUME.refLr[99]) - 8} anchor="end" size={12.5} fill={COLOR.plain}>uninterrupted</T>
      {!keep.step && <T x={sx(30)} y={lrTop + 6} anchor="start" size={12.5} fill={COLOR.step}>warm-up starts again</T>}
      {[1001, 1050, 1100].map(u => <T key={u} x={sx(u - 1001)} y={lrB + 16} size={12.5} fill={COLOR.muted} anchor={u === 1100 ? 'end' : u === 1001 ? 'start' : 'middle'}>{u}</T>)}
    </svg>
    <FlowControls>
      {PARTS.map(([p, label]) => <FlowChoice key={p} label={label} value={keep[p]}
        options={[[true, 'restored'], [false, 'left out']]} onChange={v => setKeep({ ...keep, [p]: v })} />)}
    </FlowControls>
    <FlowReadout>
      {exact
        ? <>Weights plus all three parts restored: every one of the 100 losses matches the uninterrupted run, the largest weight difference at update 1100 is <strong>0</strong> and the tune score is <strong>{num(branch.tune, 4)}</strong> bits per byte, the same as without the interruption.</>
        : <>Leaving out the {missing.join(' and the ')}: the first loss that differs is at update <strong>{branch.first}</strong>, the largest weight difference at update 1100 is <strong>{sci(branch.maxWeight)}</strong>, and the tune score is <strong>{num(branch.tune, 4)}</strong> bits per byte against <strong>{num(RESUME.refTune, 4)}</strong> uninterrupted.</>}
    </FlowReadout>
  </FlowLab>;
}

// ------------------------------------------------------------ Lab 2: where the model beats the count model
const BYTES = Array.from(new TextEncoder().encode(EXCERPT.text));
// Group the byte targets into characters so a multi-byte character is one cell; EOS is the last target.
const CELLS = (() => {
  const cells = [];
  let b = 0;
  for (const ch of Array.from(EXCERPT.text)) {
    const n = new TextEncoder().encode(ch).length;
    cells.push({ ch, start: b, n });
    b += n;
  }
  cells.push({ ch: 'EOS', start: b, n: 1 });
  return cells;
})();
const bits = (arr, cell) => arr.slice(cell.start, cell.start + cell.n).reduce((a, v) => a + v, 0) / Math.LN2;
const MODELS = [['transformer', 'our model'], ['ngram', '4‑gram'], ['difference', 'difference']];

function shade(model, value) {
  if (model === 'difference') {             // diverging around 0: sky = our model better, violet = 4‑gram better
    const t = Math.max(-1, Math.min(1, value / 8));
    return t >= 0 ? `rgba(56, 189, 248, ${0.12 + 0.7 * t})` : `rgba(192, 132, 252, ${0.12 + 0.7 * -t})`;
  }
  const t = Math.min(1, value / 16);
  return `rgba(251, 146, 60, ${0.06 + 0.8 * t})`;
}

export function SurprisalLab() {
  const [model, setModel] = useState('transformer');
  const [pick, setPick] = useState(CELLS.findIndex(c => c.ch === 'O'));
  const value = cell => (model === 'difference' ? bits(EXCERPT.ngram, cell) - bits(EXCERPT.transformer, cell)
    : bits(EXCERPT[model], cell));
  const c = CELLS[pick];
  const tf = bits(EXCERPT.transformer, c), ng = bits(EXCERPT.ngram, c);
  const totalTf = EXCERPT.transformer.reduce((a, v) => a + v, 0) / Math.LN2;
  const totalNg = EXCERPT.ngram.reduce((a, v) => a + v, 0) / Math.LN2;
  const better = CELLS.filter(cell => bits(EXCERPT.transformer, cell) < bits(EXCERPT.ngram, cell)).length;
  return <FlowLab id="slm-surprisal-lab" label="Where in a test paragraph does the trained model beat the 4‑gram?">
    <div className="slm-strip" role="group" aria-label="Characters of the test paragraph, shaded by surprisal">
      {CELLS.map((cell, i) => <button key={i} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}
        style={{ background: shade(model, value(cell)) }}
        aria-label={`${cell.ch === ' ' ? 'space' : cell.ch}: ${num(value(cell), 1)} bits`}>{cell.ch === ' ' ? '␣' : cell.ch === 'EOS' ? '⏎' : cell.ch}</button>)}
    </div>
    <p className="slm-scale">
      {model === 'difference'
        ? <><span className="slm-scale-bar" style={{ background: 'linear-gradient(90deg, rgba(192,132,252,.82), rgba(60,60,60,.3), rgba(56,189,248,.82))' }} /> 4‑gram better by 8 bits · equal · our model better by 8 bits</>
        : <><span className="slm-scale-bar" style={{ background: 'linear-gradient(90deg, rgba(251,146,60,.06), rgba(251,146,60,.86))' }} /> 0 bits (certain) · 16 bits or more (very surprised)</>}
    </p>
    <FlowControls>
      <FlowChoice label="Shade by" value={model} options={MODELS} onChange={setModel} />
    </FlowControls>
    <FlowReadout>
      {c.ch === 'EOS' ? 'The end of the paragraph' : <>The character <strong>{c.ch === ' ' ? 'space' : `“${c.ch}”`}</strong>{c.n > 1 ? ` (${c.n} bytes)` : ''}</>} costs our model <strong>{num(tf, 2)}</strong> bits and the 4‑gram <strong>{num(ng, 2)}</strong> bits. Over the whole paragraph ({BYTES.length} bytes) the totals are <strong>{num(totalTf / BYTES.length, 3)}</strong> and <strong>{num(totalNg / BYTES.length, 3)}</strong> bits per byte; our model is cheaper on <strong>{better}</strong> of the {CELLS.length} cells.
    </FlowReadout>
  </FlowLab>;
}

// ------------------------------------------------------------ Lab 3: which claims survive a lost artifact
export const ARTIFACTS = [
  ['corpus', 'corpus files + manifest'],
  ['code', 'code + config (seed)'],
  ['weights', 'final weights'],
  ['optimizer', 'optimizer moments'],
  ['step', 'step counter'],
  ['rng', 'random states'],
  ['baseline', 'baselines.json'],
  ['seeds', 'sample prompts + seeds'],
];
export const CLAIMS = [
  ['same data', ['corpus']],
  ['retrain from scratch', ['corpus', 'code']],
  ['resume exactly', ['corpus', 'code', 'weights', 'optimizer', 'step', 'rng']],
  ['test score', ['corpus', 'code', 'weights']],
  ['beats the baseline', ['corpus', 'code', 'weights', 'baseline']],
  ['same samples', ['code', 'weights', 'seeds']],
];
const RECOVER = { baseline: 'baselines.py can rebuild it from the corpus' };

export function ArtifactLab() {
  const [lost, setLost] = useState('optimizer');
  const L = 150, R = 214, rowA = 34, rowC = 44, top = 26;
  const ay = i => top + i * rowA + 12;
  const cy = i => top + 10 + i * rowC + 12;
  const broken = CLAIMS.filter(([, needs]) => needs.includes(lost) && !RECOVER[lost]);
  const label = ARTIFACTS.find(([k]) => k === lost)[1];
  return <FlowLab id="slm-artifact-lab" label="Which claims of the report survive when one artifact is lost?">
    <svg viewBox={`0 0 360 ${top + ARTIFACTS.length * rowA + 8}`} className="slm-svg slm-svg--wide" role="img"
      aria-label={`With ${label} lost, ${broken.length ? `these claims can no longer be checked: ${broken.map(([c]) => c).join(', ')}` : 'every claim can still be checked'}.`}>
      <T x={L} y={15} anchor="end" size={12.5} fill={COLOR.muted}>artifact</T>
      <T x={R} y={15} anchor="start" size={12.5} fill={COLOR.muted}>claim it supports</T>
      {CLAIMS.map(([claim, needs], j) => needs.map(a => {
        const i = ARTIFACTS.findIndex(([k]) => k === a);
        const cut = a === lost && !RECOVER[lost];
        return <line key={`${claim}-${a}`} x1={L + 4} y1={ay(i)} x2={R - 4} y2={cy(j)}
          stroke={cut ? COLOR.test : a === lost ? COLOR.value : '#5a5a5a'} strokeWidth={a === lost ? 2 : 1} strokeDasharray={cut ? '4 3' : undefined} />;
      }))}
      {ARTIFACTS.map(([k, name], i) => <g key={k}>
        <T x={L - 6} y={ay(i) + 4} anchor="end" size={13} fill={k === lost ? COLOR.test : COLOR.text}
          textDecoration={k === lost ? 'line-through' : undefined}>{name}</T>
      </g>)}
      {CLAIMS.map(([claim], j) => {
        const bad = broken.some(([c]) => c === claim);
        return <g key={claim}>
          <rect x={R} y={cy(j) - 13} width={140} height={24} rx={5} fill={bad ? 'none' : '#1c1c1c'}
            stroke={bad ? COLOR.test : COLOR.value} strokeDasharray={bad ? '4 3' : undefined} />
          <T x={R + 70} y={cy(j) + 4} size={13} fill={bad ? COLOR.test : COLOR.text}>{claim}</T>
        </g>;
      })}
    </svg>
    <FlowControls>
      <FlowChoice label="Lose" value={lost} options={ARTIFACTS} onChange={setLost} />
    </FlowControls>
    <FlowReadout>
      {RECOVER[lost]
        ? <>Losing <strong>{label}</strong> costs nothing permanent: {RECOVER[lost]}, because the counts are a deterministic function of the training split.</>
        : <>Losing <strong>{label}</strong> breaks <strong>{broken.length}</strong> of the {CLAIMS.length} claims: {broken.map(([c]) => c).join(', ')}.{lost === 'weights' ? ' Retraining from the corpus and code on the same machine would rebuild them exactly; elsewhere it gives a different model.' : ''}</>}
    </FlowReadout>
  </FlowLab>;
}
