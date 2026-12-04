import { Canvas, Label, Lines, Markers, ink, judgmentInk, fraction, textWidth, wrap } from './DaShared.jsx';
import { agreementFromMatrix } from '../../../data/annotation-agreement-model.js';

/* Static drawings for the Data Annotation lesson, plus the agreement drawing the
 * judgment board reuses. Colour roles are declared in DaShared.jsx. */

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const CATEGORY = ['U', 'R'];

/* ============================================================ §2 · judgments → proposal → release */

function releaseLayout(width, fs) {
  const gap = 1.9 * fs;
  const pad = 0.5 * fs;
  const docLines = ['task 17', ...wrap('Payments fail for all users.', fs, Math.min(width - 2 * pad, 18 * fs) - 1.4 * fs)];
  const docW = Math.max(...docLines.map(line => textWidth(line, fs))) + 2.2 * fs;
  const docH = docLines.length * 1.3 * fs + 0.9 * fs;
  const docY = 0.3 * fs;
  const tokenW = textWidth('A: U', fs) + 1.0 * fs;
  const tokenH = 1.9 * fs;
  const tokenY = docY + docH + gap;
  const majorityLines = ['majority', 'U, 2 of 3'];
  const archiveLines = ['audit record', 'A U · B R · C U'];
  const majorityW = Math.max(...majorityLines.map(line => textWidth(line, fs))) + 1.2 * fs;
  const archiveW = Math.max(...archiveLines.map(line => textWidth(line, fs))) + 1.2 * fs;
  const rowH = 2 * 1.3 * fs + 0.8 * fs;
  const midY = tokenY + tokenH + gap;
  const spread = Math.min(width - 2 * pad, majorityW + archiveW + 6 * fs);
  const left = (width - spread) / 2;
  const archiveX = left + spread - archiveW;
  const reviewLines = ['review', 'rubric v1, reason'];
  const reviewW = Math.max(...reviewLines.map(line => textWidth(line, fs))) + 1.2 * fs;
  const reviewY = midY + rowH + gap;
  const releaseLines = ['released row', '17 · Urgent', 'annotation 71'];
  const releaseW = Math.max(...releaseLines.map(line => textWidth(line, fs))) + 1.2 * fs;
  const releaseH = 3 * 1.3 * fs + 0.8 * fs;
  const releaseY = reviewY + rowH + gap;
  // The review and release boxes hang below the majority box and must stay on the canvas.
  const flowX = Math.max(left + majorityW / 2, pad + Math.max(reviewW, releaseW) / 2);
  const majorityX = flowX - majorityW / 2;
  const tokenXs = [0, 1, 2].map(i => left + tokenW / 2 + i * (spread - tokenW) / 2);
  return { gap, pad, docLines, docW, docH, docY, tokenW, tokenH, tokenY, majorityLines, archiveLines, majorityW, archiveW, rowH, midY,
    majorityX, archiveX, reviewLines, reviewW, reviewY, releaseLines, releaseW, releaseH, releaseY, flowX, tokenXs,
    height: releaseY + releaseH + 0.4 * fs };
}

function Box({ x, y, w, h, stroke, fill = 'none', dash, lines, fs, textFill = ink.text, radius = 4 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={radius} fill={fill} stroke={stroke} strokeWidth={1.6} strokeDasharray={dash} />
    <Lines x={x + w / 2} y={y + 0.4 * fs + 0.95 * fs} lines={lines} fs={fs} anchor="middle" fill={textFill} />
  </g>;
}

export function ReleaseFigure() {
  const judgments = [['A', 'U'], ['B', 'R'], ['C', 'U']];
  return <Canvas maxWidth={620} label="One message, three independent judgments A Urgent, B Routine, C Urgent; a strict majority proposes Urgent; a reviewer records rubric v1 and a reason; the released row is task 17, Urgent, annotation 71; a separate audit record keeps all three judgments."
    height={(width, fs) => releaseLayout(width, fs).height}>{({ width, fs }) => {
    const L = releaseLayout(width, fs);
    const docX = width / 2 - L.docW / 2;
    const fold = 0.9 * fs;
    const tokenBottom = L.tokenY + L.tokenH;
    return <>
      <Markers id="da-release" />
      {/* the source message as a document with a folded corner */}
      <path d={`M${docX},${L.docY} H${docX + L.docW - fold} L${docX + L.docW},${L.docY + fold} V${L.docY + L.docH} H${docX} Z`}
        fill={ink.dataFill} stroke={ink.data} strokeWidth={1.6} />
      <path d={`M${docX + L.docW - fold},${L.docY} V${L.docY + fold} H${docX + L.docW}`} fill="none" stroke={ink.data} strokeWidth={1.2} />
      <Lines x={width / 2} y={L.docY + 0.45 * fs + 0.95 * fs} lines={L.docLines} fs={fs} anchor="middle" fill={ink.text} />
      {/* one arrow from the message to each independent rater */}
      {L.tokenXs.map((x, i) => <line key={`in-${i}`} x1={width / 2 + (i - 1) * 0.6 * fs} y1={L.docY + L.docH} x2={x} y2={L.tokenY - 0.15 * fs}
        stroke={ink.axis} strokeWidth={1.4} markerEnd="url(#da-release-fwd)" />)}
      {judgments.map(([rater, value], i) => {
        const style = judgmentInk(value);
        const x = L.tokenXs[i] - L.tokenW / 2;
        return <g key={rater}>
          <rect x={x} y={L.tokenY} width={L.tokenW} height={L.tokenH} rx={L.tokenH / 2} fill={style.fill} stroke={style.stroke} strokeWidth={1.8} />
          <Label x={L.tokenXs[i]} y={L.tokenY + L.tokenH / 2 + 0.36 * fs} anchor="middle" fill={style.text}>{`${rater}: ${value}`}</Label>
        </g>;
      })}
      {/* solid: votes into the majority rule; dashed: every judgment kept unchanged */}
      {L.tokenXs.map((x, i) => <line key={`vote-${i}`} x1={x} y1={tokenBottom} x2={L.majorityX + L.majorityW * (0.3 + 0.2 * i)} y2={L.midY - 0.15 * fs}
        stroke={ink.axis} strokeWidth={1.4} markerEnd="url(#da-release-fwd)" />)}
      {L.tokenXs.map((x, i) => <line key={`keep-${i}`} x1={x} y1={tokenBottom} x2={L.archiveX + L.archiveW * (0.3 + 0.2 * i)} y2={L.midY - 0.15 * fs}
        stroke={ink.data} strokeWidth={1.3} strokeDasharray="5 4" markerEnd="url(#da-release-keep)" />)}
      <Box x={L.majorityX} y={L.midY} w={L.majorityW} h={L.rowH} stroke={ink.op} lines={L.majorityLines} fs={fs} />
      <Box x={L.archiveX} y={L.midY} w={L.archiveW} h={L.rowH} stroke={ink.data} fill={ink.dataFill} dash="5 4" lines={L.archiveLines} fs={fs} />
      <line x1={L.flowX} y1={L.midY + L.rowH} x2={L.flowX} y2={L.reviewY - 0.15 * fs} stroke={ink.axis} strokeWidth={1.4} markerEnd="url(#da-release-fwd)" />
      <Box x={L.flowX - L.reviewW / 2} y={L.reviewY} w={L.reviewW} h={L.rowH} stroke={ink.op} lines={L.reviewLines} fs={fs} />
      <line x1={L.flowX} y1={L.reviewY + L.rowH} x2={L.flowX} y2={L.releaseY - 0.15 * fs} stroke={ink.agree} strokeWidth={1.6} markerEnd="url(#da-release-agree)" />
      <Box x={L.flowX - L.releaseW / 2} y={L.releaseY} w={L.releaseW} h={L.releaseH} stroke={ink.agree} fill={ink.agreeFill} lines={L.releaseLines} fs={fs} textFill="#f0ce82" />
    </>;
  }}</Canvas>;
}

/* ============================================================ §3 · agreement matrix, chance square and κ */

function agreementLayout(width, fs, stats) {
  const pad = 0.4 * fs;
  const gap = 1.6 * fs;
  const rowLab = textWidth('A: U', fs) + 0.6 * fs;
  const shareLab = textWidth('5/6', fs) + 0.6 * fs;
  const need = rowLab + shareLab + 4 * 3.4 * fs + gap + 2 * pad;
  const side = width >= need;
  const cell = side
    ? Math.min((width - 2 * pad - gap - rowLab - shareLab) / 4, 4.2 * fs)
    : Math.min((width - 2 * pad - Math.max(rowLab, shareLab)) / 2, 4.2 * fs);
  const titleY = 1.1 * fs;
  const colY = titleY + 1.6 * fs;
  const gridTop = colY + 0.7 * fs;
  const panelH = gridTop + 2 * cell;
  const a = { x: pad + rowLab, y: 0 };
  const b = side ? { x: pad + rowLab + 2 * cell + gap + shareLab, y: 0 } : { x: pad + Math.max(rowLab, shareLab), y: panelH + gap };
  if (!side) a.x = pad + Math.max(rowLab, shareLab);
  const panelsBottom = side ? panelH : 2 * panelH + gap;
  const textMax = width - 2 * pad;
  const formula = stats.paired
    ? `pₑ = (${stats.aCounts[0]}×${stats.bCounts[0]} + ${stats.aCounts[1]}×${stats.bCounts[1]})/${stats.square} = ${fraction(stats.products, stats.square)}`
    : 'pₑ: no paired judgments';
  const formulaLines = wrap(formula, fs, textMax);
  const formulaY = panelsBottom + 1.9 * fs;
  const lineTop = formulaY + (formulaLines.length - 1) * 1.3 * fs + 1.0 * fs;
  const axisY = lineTop + 2.4 * fs;
  const kappaText = !stats.paired
    ? 'κ: no paired judgments'
    : !stats.defined
      ? 'κ: denominator 1 − pₑ = 0'
      : `κ = (${fraction(stats.matches, stats.paired)} − ${fraction(stats.products, stats.square)})/(1 − ${fraction(stats.products, stats.square)}) = ${fraction(stats.kappaNumerator, stats.kappaDenominator)}`;
  const kappaLines = wrap(kappaText, fs, textMax);
  const kappaY = axisY + 3.3 * fs;
  const height = kappaY + (kappaLines.length - 1) * 1.3 * fs + 0.6 * fs;
  return { pad, gap, rowLab, shareLab, side, cell, titleY, colY, gridTop, a, b, formulaLines, formulaY, axisY, kappaLines, kappaY, height };
}

/** The 2 × 2 agreement matrix (squares sized by count), the chance square built from
 * each rater's shares, and one 0–1 line with pₑ, pₒ and κ's filled share. */
export function AgreementDrawing({ stats, label, maxWidth = 640 }) {
  return <Canvas maxWidth={maxWidth} label={label} height={(width, fs) => agreementLayout(width, fs, stats).height}>{({ width, fs }) => {
    const L = agreementLayout(width, fs, stats);
    const { cell } = L;
    const n = stats.paired;
    const out = [];
    /* panel A: counts of pairs, rows A, columns B */
    out.push(<Label key="a-title" x={L.a.x} y={L.titleY} fill={ink.muted}>{`pairs, n = ${n}`}</Label>);
    CATEGORY.forEach((category, j) => out.push(<Label key={`a-col-${j}`} x={L.a.x + (j + 0.5) * cell} y={L.colY} anchor="middle" fill={judgmentInk(category).text}>{`B: ${category}`}</Label>));
    CATEGORY.forEach((category, i) => out.push(<Label key={`a-row-${i}`} x={L.a.x - 0.4 * fs} y={L.gridTop + (i + 0.5) * cell + 0.36 * fs} anchor="end" fill={judgmentInk(category).text}>{`A: ${category}`}</Label>));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = L.a.x + j * cell, y = L.gridTop + i * cell;
      const count = stats.matrix[i][j];
      const diagonal = i === j;
      const room = cell - 1.7 * fs;
      const most = Math.max(...stats.matrix.flat());
      const side = count ? Math.max(3, room * Math.sqrt(count / most)) : 0;
      const style = diagonal ? judgmentInk(CATEGORY[i]) : { stroke: ink.muted, fill: '#26282b' };
      out.push(<g key={`a-${i}-${j}`}>
        <rect x={x} y={y} width={cell} height={cell} fill="none" stroke={diagonal ? ink.agree : ink.dim} strokeWidth={diagonal ? 2.4 : 1.2} />
        {side > 0 && <rect x={x + cell - 0.3 * fs - side} y={y + cell - 0.3 * fs - side} width={side} height={side} fill={style.fill} stroke={style.stroke} strokeWidth={1.4} />}
        <Label x={x + 0.35 * fs} y={y + 1.15 * fs} fill={diagonal ? '#f0ce82' : ink.text}>{String(count)}</Label>
      </g>);
    }
    /* panel B: the chance square, rows A's shares, columns B's shares */
    out.push(<Label key="b-title" x={L.b.x} y={L.b.y + L.titleY} fill={ink.muted}>by chance</Label>);
    const s = 2 * cell;
    const top = L.b.y + L.gridTop;
    out.push(<rect key="b-frame" x={L.b.x} y={top} width={s} height={s} fill="none" stroke={ink.dim} strokeWidth={1.2} strokeDasharray={n ? undefined : '4 3'} />);
    if (n) {
      const aShare = stats.aCounts.map(count => count / n), bShare = stats.bCounts.map(count => count / n);
      const xs = [L.b.x, L.b.x + bShare[0] * s, L.b.x + s];
      const ys = [top, top + aShare[0] * s, top + s];
      for (let j = 0; j < 2; j++) if (stats.bCounts[j]) {
        const label = fraction(stats.bCounts[j], n);
        const half = textWidth(label, fs) / 2;
        out.push(<Label key={`b-col-${j}`} x={clamp((xs[j] + xs[j + 1]) / 2, L.b.x + half - 0.6 * fs, width - L.pad - half)} y={L.b.y + L.colY} anchor="middle" fill={judgmentInk(CATEGORY[j]).text}>{label}</Label>);
      }
      for (let i = 0; i < 2; i++) if (stats.aCounts[i]) out.push(<Label key={`b-row-${i}`} x={L.b.x - 0.4 * fs} y={(ys[i] + ys[i + 1]) / 2 + 0.36 * fs} anchor="end" fill={judgmentInk(CATEGORY[i]).text}>{fraction(stats.aCounts[i], n)}</Label>);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const w = xs[j + 1] - xs[j], h = ys[i + 1] - ys[i];
        if (w <= 0 || h <= 0) continue;
        const diagonal = i === j;
        out.push(<rect key={`b-${i}-${j}`} x={xs[j]} y={ys[i]} width={w} height={h} fill={diagonal ? ink.chanceFill : 'none'} stroke={diagonal ? ink.chance : ink.dim} strokeWidth={diagonal ? 1.8 : 1} />);
        const product = fraction(stats.aCounts[i] * stats.bCounts[j], stats.square);
        if (diagonal && w >= textWidth(product, fs) + 0.6 * fs && h >= 1.7 * fs) out.push(<Label key={`b-p-${i}`} x={xs[j] + w / 2} y={ys[i] + h / 2 + 0.36 * fs} anchor="middle" fill={ink.chance}>{product}</Label>);
      }
    }
    out.push(<Lines key="formula" x={L.pad} y={L.formulaY} lines={L.formulaLines} fs={fs} fill={ink.chance} />);
    /* the 0–1 line: pₑ, pₒ, the span 1 − pₑ (dashed) and the part pₒ − pₑ (filled) */
    const x0 = L.pad + textWidth('0', fs) + 0.7 * fs, x1 = width - L.pad - textWidth('1', fs) - 0.7 * fs;
    const at = value => x0 + value * (x1 - x0);
    const band = 0.9 * fs, y = L.axisY;
    out.push(<line key="axis" x1={x0} x2={x1} y1={y} y2={y} stroke={ink.axis} strokeWidth={1.2} />);
    out.push(<Label key="zero" x={x0 - 0.45 * fs} y={y + 0.36 * fs} anchor="end" fill={ink.muted}>0</Label>);
    out.push(<Label key="one" x={x1 + 0.45 * fs} y={y + 0.36 * fs} anchor="start" fill={ink.muted}>1</Label>);
    if (n) {
      const pe = stats.expected, po = stats.observed;
      if (stats.defined) out.push(<rect key="span" x={at(pe)} y={y - band / 2} width={at(1) - at(pe)} height={band} fill="none" stroke={ink.agree} strokeWidth={1.4} strokeDasharray="4 3" />);
      if (po > pe) out.push(<rect key="gain" x={at(pe)} y={y - band / 2} width={at(po) - at(pe)} height={band} fill={ink.agree} fillOpacity={0.55} stroke={ink.agree} strokeWidth={1.4} />);
      if (po < pe) out.push(<rect key="loss" x={at(po)} y={y - band / 2} width={at(pe) - at(po)} height={band} fill="#3a3d41" stroke={ink.muted} strokeWidth={1.4} />);
      out.push(<line key="pe" x1={at(pe)} x2={at(pe)} y1={y - 0.85 * fs} y2={y + 0.85 * fs} stroke={ink.chance} strokeWidth={2.4} />);
      out.push(<line key="po" x1={at(po)} x2={at(po)} y1={y - 0.85 * fs} y2={y + 0.85 * fs} stroke={ink.agree} strokeWidth={2.4} />);
      const poLabel = `pₒ ${fraction(stats.matches, n)}`, peLabel = `pₑ ${fraction(stats.products, stats.square)}`;
      const ph = textWidth(poLabel, fs) / 2, eh = textWidth(peLabel, fs) / 2;
      out.push(<Label key="po-l" x={clamp(at(po), x0 + ph, x1 - ph)} y={y - 1.25 * fs} anchor="middle" fill="#f0ce82">{poLabel}</Label>);
      out.push(<Label key="pe-l" x={clamp(at(pe), x0 + eh, x1 - eh)} y={y + 1.95 * fs} anchor="middle" fill={ink.chance}>{peLabel}</Label>);
    }
    out.push(<Lines key="kappa" x={L.pad} y={L.kappaY} lines={L.kappaLines} fs={fs} fill={ink.text} />);
    return <>{out}</>;
  }}</Canvas>;
}

const INITIAL = agreementFromMatrix([[2, 1], [1, 2]]);
const ALL_ROUTINE = agreementFromMatrix([[0, 0], [0, 6]]);

export function AgreementFigure() {
  return <AgreementDrawing stats={INITIAL} label="Agreement matrix for six paired judgments: A Urgent and B Urgent 2, A Urgent and B Routine 1, A Routine and B Urgent 1, both Routine 2. Chance square with both raters' shares one half: diagonal products one quarter each, so the chance baseline is one half. On a line from 0 to 1, observed agreement two thirds sits above the baseline one half; kappa, the filled part of the remaining span, is one third." />;
}

export function UndefinedFigure() {
  return <AgreementDrawing stats={ALL_ROUTINE} label="All six pairs Routine and Routine. The chance square is one Routine block covering everything, so the chance baseline is 1, observed agreement is 1 and the remaining span 1 minus the baseline has zero width: kappa's denominator is 0." />;
}
