import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Label, ink, judgmentInk, fraction, round, textWidth } from './data-annotation/DaShared.jsx';
import { AgreementDrawing, ReleaseFigure } from './data-annotation/DaFigures.jsx';
import { annotationMessages, initialAnnotations, annotationAgreement } from '../../data/annotation-agreement-model.js';

export { ReleaseFigure as AnnotationReleaseFigure };

const RATERS = ['A', 'B', 'C'];
const NAMES = { U: 'Urgent', R: 'Routine', '': 'abstain' };
const NEXT = { U: 'R', R: '', '': 'U' };

function boardLayout(width, fs) {
  const pad = 0.4 * fs;
  const tagW = Math.max(...annotationMessages.map((message, i) => textWidth(`${i + 1} ${message.tag}`, fs))) + 0.6 * fs;
  const cellGap = 0.35 * fs;
  const cell = Math.max(34, Math.min(2.1 * fs, (width - 2 * pad - tagW - 5.6 * fs) / 3 - cellGap));
  const headY = 1.1 * fs;
  const top = 1.6 * fs;
  const rowH = cell + cellGap;
  const cellX = [0, 1, 2].map(j => pad + tagW + j * (cell + cellGap));
  const arrowX0 = cellX[2] + cell + 0.4 * fs;
  const proposalW = textWidth('none', fs) + 0.9 * fs;
  const proposalX = arrowX0 + 1.7 * fs;
  return { pad, tagW, cellGap, cell, headY, top, rowH, cellX, arrowX0, proposalW, proposalX, height: top + 6 * rowH + 0.3 * fs };
}

/** Six messages × three raters. Each judgment cell is a button: U → R → abstain → U.
 * An amber ring joins A and B when their judgments agree (a diagonal pair). */
function JudgmentBoard({ rows, proposals, onCycle }) {
  return <Canvas role="group" maxWidth={480} label="Judgment board: six messages, raters A, B and C. Each cell is a button that changes that rater's judgment; the last column is the strict-majority proposal."
    height={(width, fs) => boardLayout(width, fs).height}>{({ width, fs }) => {
    const L = boardLayout(width, fs);
    const out = [];
    out.push(<defs key="defs"><marker id="da-board-fwd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill={ink.axis} /></marker></defs>);
    out.push(<Label key="h-msg" x={L.pad} y={L.headY} fill={ink.muted}>message</Label>);
    RATERS.forEach((rater, j) => out.push(<Label key={`h-${rater}`} x={L.cellX[j] + L.cell / 2} y={L.headY} anchor="middle" fill={ink.muted}>{rater}</Label>));
    out.push(<Label key="h-prop" x={Math.min(L.proposalX + L.proposalW / 2, width - L.pad - textWidth('majority', fs) / 2)} y={L.headY} anchor="middle" fill={ink.muted}>majority</Label>);
    rows.forEach((labels, i) => {
      const y = L.top + i * L.rowH;
      const mid = y + L.cell / 2;
      out.push(<Label key={`tag-${i}`} x={L.pad} y={mid + 0.36 * fs} fill={ink.data}>{`${i + 1} ${annotationMessages[i].tag}`}</Label>);
      if (labels[0] && labels[0] === labels[1]) out.push(<rect key={`agree-${i}`} x={L.cellX[0] - 0.17 * fs} y={y - 0.17 * fs} width={2 * L.cell + L.cellGap + 0.34 * fs} height={L.cell + 0.34 * fs}
        rx={4} fill="none" stroke={ink.agree} strokeWidth={2} />);
      labels.forEach((value, j) => {
        const style = judgmentInk(value);
        const x = L.cellX[j];
        const activate = () => onCycle(i, j);
        out.push(<g key={`c-${i}-${j}`} className="da-cell" role="button" tabIndex={0}
          aria-label={`Message ${i + 1}, ${annotationMessages[i].tag}, rater ${RATERS[j]}: ${NAMES[value]}. Change to ${NAMES[NEXT[value]]}.`}
          onClick={activate} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } }}>
          <rect className="da-cell-ring" x={x + 0.12 * fs} y={y + 0.12 * fs} width={L.cell - 0.24 * fs} height={L.cell - 0.24 * fs} rx={3}
            fill={value ? style.fill : '#101112'} stroke={style.stroke} strokeWidth={1.6} strokeDasharray={style.dash} />
          <Label x={x + L.cell / 2} y={mid + 0.36 * fs} anchor="middle" fill={style.text}>{value || '—'}</Label>
        </g>);
      });
      out.push(<line key={`arrow-${i}`} x1={L.arrowX0} x2={L.proposalX - 0.2 * fs} y1={mid} y2={mid} stroke={ink.axis} strokeWidth={1.3} markerEnd="url(#da-board-fwd)" />);
      const proposal = proposals[i];
      const style = judgmentInk(proposal);
      out.push(<g key={`p-${i}`}>
        <rect x={L.proposalX} y={mid - 0.8 * fs} width={L.proposalW} height={1.6 * fs} rx={0.8 * fs} fill={proposal ? style.fill : 'none'} stroke={style.stroke} strokeWidth={1.5} strokeDasharray={style.dash} />
        <Label x={L.proposalX + L.proposalW / 2} y={mid + 0.36 * fs} anchor="middle" fill={style.text}>{proposal || 'none'}</Label>
      </g>);
    });
    return <>{out}</>;
  }}</Canvas>;
}

const fresh = () => initialAnnotations.map(row => [...row]);

export function AnnotationAgreementLab() {
  const [rows, setRows] = useState(fresh);
  const r = annotationAgreement(rows);
  const cycle = (item, rater) => setRows(previous => previous.map((row, i) => (i === item ? row.map((value, j) => (j === rater ? NEXT[value] : value)) : row)));
  const pe = fraction(r.products, r.square);
  let sentence;
  if (!r.paired) sentence = 'No message has judgments from both A and B, so pₒ, pₑ and κ have no denominator: —.';
  else if (!r.defined) sentence = `A and B are paired on ${r.paired} of 6 messages and agree on ${r.matches}: pₒ = ${fraction(r.matches, r.paired)} and pₑ = 1, so 1 − pₑ = 0 and κ is — (nothing to divide by).`;
  else sentence = `A and B are paired on ${r.paired} of 6 messages and agree on ${r.matches}: pₒ = ${fraction(r.matches, r.paired)}, pₑ = ${pe}, κ = ${fraction(r.kappaNumerator, r.kappaDenominator)} ≈ ${round(r.kappa, 3)}.`;
  const changed = rows.some((row, i) => row.some((value, j) => value !== initialAnnotations[i][j]));
  return <Investigation id="annotation-agreement" kicker="Investigation" title="Which judgment changes move κ, and which only move the majority?">
    <JudgmentBoard rows={rows} proposals={r.proposals} onCycle={cycle} />
    <AgreementDrawing stats={r} maxWidth={480} label={`Agreement for the current board: ${r.paired} paired judgments, ${r.matches} on the diagonal; chance baseline ${r.paired ? pe : 'none'}.`} />
    <div className="da-controls">
      <button type="button" className="da-reset" disabled={!changed} onClick={() => setRows(fresh())}>Reset the board</button>
    </div>
    <p className="da-readout" aria-live="polite">{sentence}</p>
  </Investigation>;
}
