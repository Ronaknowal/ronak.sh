import { CodeBlock, Prose } from '../content';
import {
  ArrowHead, Canvas, Count, CultivarMark, Key, Label, NAMES, NonScore, Score, Sub, Table, clampX, fixed, ink,
  modelInk, round, textWidth,
} from './EndToEndShared.jsx';
import { endToEndExamples } from '../../data/endtoend-examples.js';
import { candidateByKey, classRecallTable, pairedChange, validationRows } from '../../data/endtoend-models.js';
import { meanAndScale, trainingAlcohol } from '../../data/endtoend-scaler.js';

const sign = text => String(text).replace('-', '−');
const two = value => sign(value.toFixed(2));

/* ------------------------------------------------------------ plot axes */

/** Axes with ticks and labels outside the plot box; no gridlines cross it. */
export function Axes({ box, sx, sy, xTicks, yTicks, fs, width, formatX = String, formatY = String }) {
  return <g>
    <line className="ete-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    <line className="ete-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line className="ete-axis" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <Label x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 7 + fs} anchor="middle">{text}</Label>
      </g>;
    })}
    {yTicks.map(value => {
      const text = formatY(value);
      return <g key={`y${value}`}>
        <line className="ete-axis" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
        <Label x={box.left - 8} y={Math.min(sy(value) + fs * 0.35, box.bottom + 0.35 * fs)} anchor="end">{text}</Label>
      </g>;
    })}
  </g>;
}

/* ======================================================== the study program */

export function StudyProgram() {
  const example = endToEndExamples.study;
  /* The program's stdout, whole: the page received it as two pieces split at
     the line that opens the test set, and joins them back at that newline. */
  const output = `${example.developmentOutput}\n${example.heldOutOutput}`;
  return <section className="python-example">
    <Prose>The question it answers: {example.question.charAt(0).toLowerCase() + example.question.slice(1)} Save
      the program as <code>{example.file}</code> beside <a href={example.dataset} download>wine.csv</a>, or
      download <a href={example.download} download>the program itself</a>. The CSV already contains the input,
      so running it downloads nothing.</Prose>
    <CodeBlock language="sh" filename="wine-study-setup.sh">{example.setup}</CodeBlock>
    <CodeBlock language={example.language} filename={example.file}>{example.code}</CodeBlock>
    <Prose dim>What it prints:</Prose>
    <CodeBlock language="output" filename="wine-study-output.txt">{output}</CodeBlock>
  </section>;
}

/* ============================================== fitting and applying a scaler */

export function ScalerRulerFigure() {
  const train = meanAndScale(trainingAlcohol);
  const validationValues = validationRows.map(row => row.alcohol);
  const refit = meanAndScale(validationValues);
  const specimen = validationRows[0];
  const z = (specimen.alcohol - train.mean) / train.scale;
  const zWrong = (specimen.alcohol - refit.mean) / refit.scale;
  const describe = `Three alcohol rulers from 11 to 15. The first carries the ${trainingAlcohol.length} training `
    + `values as ticks, their mean ${two(train.mean)} and one standard deviation ${round(train.scale, 3)} either `
    + `side. The second labels the same positions in z units of the training scale; validation specimen `
    + `${specimen.id} at alcohol ${specimen.alcohol} sits at z = ${two(z)}. The third, marked wrong, refits the `
    + `mean ${two(refit.mean)} and scale ${round(refit.scale, 3)} on the 36 validation values, which moves the `
    + `same specimen to z = ${two(zWrong)}.`;
  return <figure className="ete-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => 21.6 * fs}>{({ width: W, fs }) => {
      const left = 0.6 * fs;
      const right = W - 0.6 * fs;
      const x = value => left + (right - left) * (value - 11) / 4;
      const tickH = 1.0 * fs;
      const A1 = 3.9 * fs;
      const A2 = 11.0 * fs;
      const A3 = 17.9 * fs;
      const sx = x(specimen.alcohol);
      const muText = `= ${two(train.mean)}`;
      const sText = `bracket: ± s = ${round(train.scale, 3)}`;
      const diamond = (cx, cy) => <path d={`M${cx},${cy - 0.5 * fs} L${cx + 0.42 * fs},${cy} L${cx},${cy + 0.5 * fs} L${cx - 0.42 * fs},${cy} Z`}
        fill={ink.amber} stroke={ink.ground} strokeWidth="1" />;
      const zTicks = (mean, scale, y, colour) => [-2, -1, 0, 1, 2].map(k => <g key={`${y}${k}`}>
        <line stroke={colour} strokeWidth="1.2" x1={x(mean + k * scale)} x2={x(mean + k * scale)} y1={y} y2={y + 5} />
        <Label x={x(mean + k * scale)} y={y + 7 + fs} anchor="middle" fill={colour}>{k === 0 ? '0' : sign(String(k))}</Label>
      </g>);
      return <>
        <Label x={left} y={fs} fill={ink.light}>training rows: {trainingAlcohol.length} alcohol values</Label>
        <Label x={clampX(x(train.mean), textWidth(`μtrain ${muText}`, fs), W)} y={2.4 * fs} anchor="middle" fill={ink.light}>
          μ<Sub fs={fs}>train</Sub> {muText}</Label>
        {trainingAlcohol.map((value, index) => <line key={index} stroke={ink.neutral} strokeWidth="1"
          x1={x(value)} x2={x(value)} y1={A1 - tickH} y2={A1} />)}
        <line className="ete-axis" x1={left} x2={right} y1={A1} y2={A1} />
        <line stroke={ink.light} strokeWidth="2.6" x1={x(train.mean)} x2={x(train.mean)} y1={3.05 * fs} y2={A1 + 0.3 * fs} />
        {[11, 12, 13, 14, 15].map(value => <Label key={value} x={clampX(x(value), textWidth(value, fs), W)}
          y={A1 + 7 + fs} anchor="middle" fill={ink.muted}>{value}</Label>)}
        <line stroke={ink.light} strokeWidth="1.6" x1={x(train.mean - train.scale)} x2={x(train.mean + train.scale)}
          y1={A1 + 2.3 * fs} y2={A1 + 2.3 * fs} />
        {[-1, 1].map(k => <line key={k} stroke={ink.light} strokeWidth="1.6" x1={x(train.mean + k * train.scale)}
          x2={x(train.mean + k * train.scale)} y1={A1 + 1.95 * fs} y2={A1 + 2.65 * fs} />)}
        <Label x={clampX(x(train.mean), textWidth(sText, fs), W)} y={A1 + 3.7 * fs} anchor="middle" fill={ink.light}>{sText}</Label>
        {diamond(sx, A1)}

        <Label x={left} y={A2 - 1.6 * fs} fill={ink.light}>z with the training μ and s</Label>
        <line className="ete-axis" x1={left} x2={right} y1={A2} y2={A2} />
        {zTicks(train.mean, train.scale, A2, ink.light)}
        {diamond(sx, A2)}
        <Label x={clampX(sx, textWidth(`specimen ${specimen.id}: x = ${specimen.alcohol}, z = ${two(z)}`, fs), W, 'start')}
          y={A2 + 2.9 * fs} fill={ink.amber}>specimen {specimen.id}: x = {specimen.alcohol}, z = {two(z)}</Label>

        <Label x={left} y={A3 - 2.6 * fs} fill={ink.muted}>✕ wrong: μ and s refitted on the 36</Label>
        <Label x={left} y={A3 - 1.3 * fs} fill={ink.muted}>validation values ({two(refit.mean)}, {round(refit.scale, 3)})</Label>
        {validationValues.map((value, index) => <line key={index} stroke={ink.dim} strokeWidth="1"
          x1={x(value)} x2={x(value)} y1={A3 - 0.7 * fs} y2={A3} />)}
        <line stroke={ink.muted} strokeWidth="1.2" strokeDasharray="5 4" x1={left} x2={right} y1={A3} y2={A3} />
        {zTicks(refit.mean, refit.scale, A3, ink.muted)}
        {diamond(sx, A3)}
        <Label x={clampX(sx, textWidth(`same specimen: z = ${two(zWrong)}`, fs), W, 'start')} y={A3 + 2.9 * fs}
          fill={ink.muted}>same specimen: z = {two(zWrong)}</Label>
      </>;
    }}</Canvas>
    <figcaption>One alcohol ruler, read three ways. The ticks on the top ruler are the {trainingAlcohol.length} training
      values; their mean is {fixed(train.mean, 4)} and their standard deviation {fixed(train.scale, 4)} (the
      bracket spans one of each either side). Validation specimen {specimen.id}, the amber diamond, keeps its own
      measured alcohol of {specimen.alcohol} and is read against that fitted ruler: z = ({specimen.alcohol} −{' '}
      {fixed(train.mean, 4)}) / {fixed(train.scale, 4)} = {fixed(z, 4)}. The bottom ruler is the mistake: refitting
      the mean and scale on the 36 validation values ({fixed(refit.mean, 4)} and {fixed(refit.scale, 4)}) moves the
      same specimen to {fixed(zWrong, 4)}, a coordinate the fitted model never saw.</figcaption>
  </figure>;
}

/* ===================================================== where information goes */

export function InformationLaneFigure() {
  const describe = 'Three lanes across the top: Train 106 rows, Validation 36 rows and Test 36 rows. Train fits '
    + 'one fitted pipeline holding the scaler mean and scale and the classifier coefficients; validation and test '
    + 'only apply it. Validation scores go down to "choose a candidate"; the test result goes down to "final '
    + 'report". A dashed amber route from the final report back to the choice is the mistake.';
  return <>
    <figure className="ete-figure">
      <Canvas label={describe} maxWidth={760} height={(W, fs) => 22.6 * fs}>{({ width: W, fs }) => {
        const cw = W / 3;
        const boxW = Math.min(cw - 0.5 * fs, 11 * fs);
        const cx = index => cw * index + cw / 2;
        const laneTop = 0.2 * fs;
        const laneH = 3.4 * fs;
        const pipeTop = laneTop + laneH + 3.4 * fs;
        const pipeH = 3.4 * fs;
        const sinkTop = pipeTop + pipeH + 3.4 * fs;
        const sinkH = 3.4 * fs;
        const lanes = [['Train', '106 rows', false], ['Validation', '36 rows', false], ['Test', '36 rows', true]];
        const arrowX = index => cx(index) - boxW / 2 + 0.9 * fs;
        const down = ['fits', 'applies', 'applies'];
        const routeY = sinkTop + sinkH + 1.4 * fs;
        return <>
          <defs>
            <ArrowHead id="ete-lane-light" colour={ink.light} />
            <ArrowHead id="ete-lane-neutral" colour={ink.neutral} />
            <ArrowHead id="ete-lane-amber" colour={ink.amber} />
          </defs>
          {lanes.map(([name, rows, dashed], index) => <g key={name}>
            <rect x={cx(index) - boxW / 2} y={laneTop} width={boxW} height={laneH} rx="3"
              fill="none" stroke={ink.neutral} strokeWidth="1.4" strokeDasharray={dashed ? '6 4' : undefined} />
            <Label x={cx(index)} y={laneTop + 1.25 * fs} anchor="middle" fill={ink.light} weight="600">{name}</Label>
            <Label x={cx(index)} y={laneTop + 2.75 * fs} anchor="middle" fill={ink.neutral}>{rows}</Label>
            <line x1={arrowX(index)} x2={arrowX(index)} y1={laneTop + laneH} y2={pipeTop - 2}
              stroke={index === 0 ? ink.light : ink.neutral} strokeWidth={index === 0 ? 2.6 : 1.6}
              strokeDasharray={index === 0 ? undefined : '6 4'}
              markerEnd={`url(#${index === 0 ? 'ete-lane-light' : 'ete-lane-neutral'})`} />
            <Label x={arrowX(index) + 0.5 * fs} y={laneTop + laneH + 2.0 * fs}
              fill={index === 0 ? ink.light : ink.neutral}>{down[index]}</Label>
          </g>)}
          <rect x={cx(0) - boxW / 2} y={pipeTop} width={cx(2) + boxW / 2 - (cx(0) - boxW / 2)} height={pipeH} rx="4"
            fill="none" stroke={ink.light} strokeWidth="1.6" />
          <Label x={W / 2} y={pipeTop + 1.3 * fs} anchor="middle" fill={ink.light} weight="600">one fitted pipeline</Label>
          <Label x={W / 2} y={pipeTop + 2.6 * fs} anchor="middle" fill={ink.neutral}>scaler μ, s · coefficients</Label>
          {[[1, 'scores'], [2, 'result']].map(([index, word]) => <g key={word}>
            <line x1={arrowX(index)} x2={arrowX(index)} y1={pipeTop + pipeH} y2={sinkTop - 2} stroke={ink.neutral}
              strokeWidth="1.6" markerEnd="url(#ete-lane-neutral)" />
            <Label x={arrowX(index) + 0.5 * fs} y={pipeTop + pipeH + 2.0 * fs} fill={ink.neutral}>{word}</Label>
          </g>)}
          {[[1, 'choose a', 'candidate'], [2, 'final', 'report']].map(([index, one, other]) => <g key={one}>
            <rect x={cx(index) - boxW / 2} y={sinkTop} width={boxW} height={sinkH} rx="3" fill="none"
              stroke={ink.neutral} strokeWidth="1.4" />
            <Label x={cx(index)} y={sinkTop + 1.25 * fs} anchor="middle" fill={ink.light}>{one}</Label>
            <Label x={cx(index)} y={sinkTop + 2.75 * fs} anchor="middle" fill={ink.light}>{other}</Label>
          </g>)}
          <path d={`M${cx(2)},${sinkTop + sinkH} L${cx(2)},${routeY} L${cx(1)},${routeY} L${cx(1)},${sinkTop + sinkH + 2}`}
            fill="none" stroke={ink.amber} strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#ete-lane-amber)" />
          <Label x={0.3 * fs} y={routeY + 1.6 * fs} fill={ink.amber}>✕ the mistake: reading the test</Label>
          <Label x={0.3 * fs} y={routeY + 2.9 * fs} fill={ink.amber}>result, then revising the choice</Label>
        </>;
      }}</Canvas>
      <figcaption>Only the training lane fits anything: the solid arrow is the one route by which specimens change
        the scaler&apos;s stored mean and scale and the classifier&apos;s coefficients. The dashed arrows apply that
        already-fitted pipeline without changing it. Validation scores travel on to the choice of candidate; the test
        result travels only to the final report, after the choice is made. The amber route is not part of the
        protocol; it is the counterexample described below.</figcaption>
    </figure>

    <Table caption="What each lane is allowed to change"
      headings={['Lane', 'What it may change', 'What it must not do']}
      rows={[
        ['Train, 106 specimens', 'The fitted state: scaler mean and scale, classifier coefficients',
          'Stand in for performance on a new specimen'],
        ['Validation, 36 specimens', 'The researcher\'s choice of candidate',
          'Also serve as the independent estimate of that choice'],
        ['Test, 36 specimens', 'Nothing, until the candidate is frozen',
          'Be read and then used to revise the model'],
      ]} />
  </>;
}

/* ================================================ a net gain has two directions */

export function PairedChangeFigure({ reference = 'linear_two', candidate = 'linear_three' }) {
  const change = pairedChange(reference, candidate);
  const changed = change.rows.filter(row => row.state === 'repaired' || row.state === 'new error');
  const describe = `Two rows of ${change.total} cells, one per validation specimen in identifier order. The upper `
    + `row is the ${NAMES[reference]} model, the lower row the ${NAMES[candidate]} model; a filled cell is a correct `
    + `prediction and a hollow cell a wrong one. ${change.repaired.length} specimens are linked by solid amber lines `
    + `(repaired) and ${change.broken.length} by a dashed amber line (new error).`;
  return <>
    <figure className="ete-figure">
      <Canvas label={describe} maxWidth={760} height={(W, fs) => 13.2 * fs}>{({ width: W, fs }) => {
        const inset = 0.4 * fs;
        const step = (W - 2 * inset) / change.total;
        const cellW = Math.max(3, step * 0.72);
        const cellH = 1.3 * fs;
        const row1 = 1.5 * fs;
        const row2 = row1 + cellH + 2.4 * fs;
        const keyY = row2 + cellH + 3.0 * fs;
        const cell = (row, y, right, colour) => <rect key={`${row.id}${y}`} x={inset + step * row.index + (step - cellW) / 2}
          y={y} width={cellW} height={cellH}
          fill={right ? colour : ink.ground} stroke={colour} strokeWidth={right ? 0 : 1.2} />;
        const rows = change.rows.map((row, index) => ({ ...row, index }));
        return <>
          <Label x={inset} y={fs} fill={modelInk[reference]}>{NAMES[reference]} (before)</Label>
          {rows.map(row => cell(row, row1, row.before, modelInk[reference]))}
          {rows.filter(row => row.state === 'repaired' || row.state === 'new error').map(row => {
            const xm = inset + step * row.index + step / 2;
            return <line key={`l${row.id}`} x1={xm} x2={xm} y1={row1 + cellH + 2} y2={row2 - 2} stroke={ink.amber}
              strokeWidth="2.2" strokeDasharray={row.state === 'new error' ? '4 3' : undefined} />;
          })}
          {rows.map(row => cell(row, row2, row.after, modelInk[candidate]))}
          <Label x={inset} y={row2 + cellH + 1.2 * fs} fill={modelInk[candidate]}>{NAMES[candidate]} (after)</Label>
          <line x1={inset} x2={inset + 2 * fs} y1={keyY - 0.35 * fs} y2={keyY - 0.35 * fs} stroke={ink.amber} strokeWidth="2.2" />
          <Label x={inset + 2.5 * fs} y={keyY} fill={ink.amber}>repaired: {change.repaired.length}</Label>
          <line x1={inset} x2={inset + 2 * fs} y1={keyY + 1.05 * fs} y2={keyY + 1.05 * fs} stroke={ink.amber}
            strokeWidth="2.2" strokeDasharray="4 3" />
          <Label x={inset + 2.5 * fs} y={keyY + 1.4 * fs} fill={ink.amber}>new error: {change.broken.length}</Label>
          <Label x={inset} y={keyY + 2.9 * fs} fill={ink.neutral}>filled = correct · hollow = wrong</Label>
        </>;
      }}</Canvas>
      <figcaption><Count part={change.referenceCorrect} whole={change.total} role="validation" noun="correct" /> before
        and <Count part={change.candidateCorrect} whole={change.total} role="validation" noun="correct" /> after. The
        net move of {change.net > 0 ? '+' : ''}{change.net} is {change.repaired.length} repairs
        minus {change.broken.length} new {change.broken.length === 1 ? 'error' : 'errors'}: the average alone cannot
        tell you that anything moved backwards.</figcaption>
    </figure>

    <Table caption="The specimens whose outcome changed, by identifier"
      headings={['Specimen', 'Actual cultivar', 'Before', 'After', 'Change']}
      rows={changed.map(row => [
        String(row.id), String(row.actual),
        row.before ? 'correct' : 'wrong', row.after ? 'correct' : 'wrong', row.state,
      ])}
      footnote={`The other ${change.total - changed.length} specimens keep the same outcome under both `
        + 'candidates. That shows only that the outcome did not move, not that the two models agree about them '
        + 'for the same reason.'} />
  </>;
}

/* ============================================ where the improvement went backwards */

export function RecallComparisonFigure({ reference = 'linear_two', candidate = 'linear_three' }) {
  const referenceTable = classRecallTable(candidateByKey[reference].validationConfusion);
  const candidateTable = classRecallTable(candidateByKey[candidate].validationConfusion);
  const shortName = { linear_two: 'two-feature', linear_three: 'three-feature' };
  const describe = 'Recall per actual cultivar as horizontal bars, two per cultivar: '
    + referenceTable.map((row, index) => `cultivar ${row.actual}, ${row.correct}/${row.support} for the `
      + `${NAMES[reference]} model and ${candidateTable[index].correct}/${candidateTable[index].support} for the `
      + `${NAMES[candidate]} model`).join('; ') + '.';
  return <>
    <figure className="ete-figure">
      <Canvas label={describe} maxWidth={760} height={(W, fs) => 3 * 4.6 * fs + 4.0 * fs}>{({ width: W, fs }) => {
        const x0 = 0.4 * fs;
        const labelW = textWidth('14/14 three-feature', fs) + 0.8 * fs;
        const L = Math.max(4 * fs, W - x0 - labelW);
        const groupH = 4.6 * fs;
        const barH = 0.95 * fs;
        const axisY = 3 * groupH + 0.3 * fs;
        return <>
          {referenceTable.map((row, index) => {
            const top = index * groupH;
            const fell = candidateTable[index].recall < row.recall;
            const bars = [[reference, row], [candidate, candidateTable[index]]];
            return <g key={row.actual}>
              <CultivarMark cultivar={row.actual} x={x0 + 0.45 * fs} y={top + 0.7 * fs} r={0.38 * fs} />
              <Label x={x0 + 1.2 * fs} y={top + fs} fill={ink.light}>cultivar {row.actual} · {row.support} specimens</Label>
              {fell && <Label x={x0 + 1.2 * fs + textWidth(`cultivar ${row.actual} · ${row.support} specimens `, fs)}
                y={top + fs} fill={ink.amber}>{W > 30 * fs ? '· recall fell' : ''}</Label>}
              {bars.map(([key, entry], position) => {
                const y = top + 1.5 * fs + position * (barH + 0.45 * fs);
                const length = entry.recall * L;
                return <g key={key}>
                  <rect x={x0} y={y} width={Math.max(1, length)} height={barH} fill={modelInk[key]} />
                  <Label x={x0 + length + 0.4 * fs} y={y + 0.8 * fs} fill={modelInk[key]}>
                    {entry.correct}/{entry.support} {shortName[key]}</Label>
                </g>;
              })}
            </g>;
          })}
          <line className="ete-axis" x1={x0} x2={x0 + L} y1={axisY} y2={axisY} />
          {[0, 0.5, 1].map(value => <g key={value}>
            <line className="ete-axis" x1={x0 + value * L} x2={x0 + value * L} y1={axisY} y2={axisY + 5} />
            <Label x={clampX(x0 + value * L, textWidth(String(value), fs), W)} y={axisY + 6 + fs} anchor="middle"
              fill={ink.muted}>{String(value)}</Label>
          </g>)}
          <Label x={x0 + L} y={axisY + 3.0 * fs} anchor="end" fill={ink.muted}>validation recall</Label>
        </>;
      }}</Canvas>
      <figcaption>Each pair of bars is one actual cultivar. Cyan is the {NAMES[reference]} model and peach the{' '}
        {NAMES[candidate]} model; the fraction at the end of each bar is correct over support. Cultivars 1 and 2 rise
        to every specimen correct, cultivar 0 falls from {referenceTable[0].correct}/{referenceTable[0].support} to{' '}
        {candidateTable[0].correct}/{candidateTable[0].support}, and the mean of the three still rises.</figcaption>
    </figure>

    <Table caption="The same recalls, with their denominators"
      headings={['Actual cultivar', 'Specimens', NAMES[reference], NAMES[candidate], 'Recall moved']}
      rows={referenceTable.map((row, index) => [
        `cultivar ${row.actual}`,
        String(row.support),
        <Score key={`r${index}`} digits={4}
          record={{ metric: `recall for cultivar ${row.actual}`, value: row.recall, role: 'validation' }} />,
        <Score key={`c${index}`} digits={4} record={{ metric: `recall for cultivar ${row.actual}`,
          value: candidateTable[index].recall, role: 'validation' }} />,
        candidateTable[index].recall > row.recall ? 'up'
          : candidateTable[index].recall < row.recall ? 'down' : 'same',
      ])}
      footnote={'Balanced accuracy is the mean of each model\'s three recalls, so a cultivar with fewer specimens '
        + 'still contributes a third of it.'} />
  </>;
}

/* ================================================= training against validation */

export function FitAndGeneralisationFigure() {
  const rows = ['linear_two', 'forest_two', 'linear_three'].map(key => candidateByKey[key]);
  return <Table caption="Each candidate on the rows it was fitted on, and on the rows it was not"
    headings={['Candidate', 'Training balanced accuracy', 'Validation balanced accuracy', 'Gap']}
    rows={rows.map(candidate => [
      NAMES[candidate.key],
      <Score key={`${candidate.key}-t`} record={candidate.trainingBalancedAccuracy} />,
      <Score key={`${candidate.key}-v`} record={candidate.validationBalancedAccuracy} />,
      <NonScore key={`${candidate.key}-gap`}>
        {fixed(candidate.trainingBalancedAccuracy.value - candidate.validationBalancedAccuracy.value, 6)}
      </NonScore>,
    ])}
    footnote={'The gap subtracts a validation quantity from a training quantity. It is a diagnostic about the '
      + 'fit, not an estimate of anything, and it is the only number on this page that mixes two roles. The '
      + 'forest has the widest gap and the middle validation score; a bigger gap on its own neither condemns nor '
      + 'recommends a candidate.'} />;
}

/* ===================================================== pairing in a resample */

const PAIRED_CASES = [['A', 0, 0], ['B', 1, 0], ['C', 0, 1], ['D', 1, 0]];
const RESAMPLE = ['A', 'B', 'B', 'D'];

export function PairedResampleFigure() {
  const byId = Object.fromEntries(PAIRED_CASES.map(row => [row[0], row]));
  const diff = row => row[1] - row[2];
  const diffText = value => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');
  const describe = 'Two small grids. The first lists cases A to D with a reference error indicator, a candidate '
    + 'error indicator and their difference: A 0 0 0, B 1 0 +1, C 0 1 −1, D 1 0 +1; mean difference 1/4. The '
    + 'second is one paired resample, A, B, B and D, which carries both indicators of each drawn case together; '
    + 'mean difference 3/4.';
  return <figure className="ete-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => {
      const gridW = 1.6 * fs + 3 * Math.max(2.8 * fs, textWidth('cand', fs) + 0.6 * fs);
      return 2 * gridW + 3 * fs <= W ? 10.6 * fs : 22.4 * fs;
    }}>{({ width: W, fs }) => {
      const cw = Math.max(2.8 * fs, textWidth('cand', fs) + 0.6 * fs);
      const rh = 1.5 * fs;
      const gridW = 1.6 * fs + 3 * cw;
      const side = 2 * gridW + 3 * fs <= W;
      const grid = (title, ids, x0, y0, mean) => <g key={title}>
        <Label x={x0} y={y0 + fs} fill={ink.light}>{title}</Label>
        {['ref', 'cand', 'diff'].map((head, column) => <Label key={head} x={x0 + 1.6 * fs + column * cw + cw / 2}
          y={y0 + 2.4 * fs} anchor="middle" fill={column === 2 ? ink.amber : ink.muted}>{head}</Label>)}
        {ids.map((id, position) => {
          const row = byId[id];
          const y = y0 + 2.9 * fs + position * rh;
          return <g key={`${title}${position}`}>
            <Label x={x0 + 0.2 * fs} y={y + 1.05 * fs} fill={ink.light}>{id}</Label>
            {[row[1], row[2], diff(row)].map((value, column) => <g key={column}>
              <rect x={x0 + 1.6 * fs + column * cw + 2} y={y + 2} width={cw - 4} height={rh - 4} fill="none"
                stroke={column === 2 ? ink.amber : ink.axis} strokeWidth="1.2" />
              <Label x={x0 + 1.6 * fs + column * cw + cw / 2} y={y + 1.05 * fs} anchor="middle"
                fill={column === 2 ? ink.amber : ink.text}>{column === 2 ? diffText(value) : String(value)}</Label>
            </g>)}
          </g>;
        })}
        <Label x={x0} y={y0 + 2.9 * fs + 4 * rh + 1.2 * fs} fill={ink.amber}>mean diff = {mean}</Label>
      </g>;
      const second = side ? [gridW + 3 * fs, 0] : [0, 11.6 * fs];
      return <>
        {grid('four cases', PAIRED_CASES.map(row => row[0]), 0.3 * fs, 0, '1/4')}
        {grid('one paired resample', RESAMPLE, 0.3 * fs + second[0], second[1], '3/4')}
      </>;
    }}</Canvas>
    <figcaption>Constructed cases, not wine predictions. In each row, ref and cand are the error indicators of a
      reference and a candidate model on the same case, and diff is reference minus candidate. The resample draws
      case IDs with replacement and copies the whole row each time, so B appears twice with both of its indicators.
      Resampling the two columns separately could pair B&apos;s reference error with C&apos;s candidate error, which
      no single case ever produced.</figcaption>
  </figure>;
}

/* ===================================================== optimism of a maximum */

const NOISE_OUTCOMES = [['both high', 0.6, 0.6], ['A high, B low', 0.6, 0.4], ['A low, B high', 0.4, 0.6], ['both low', 0.4, 0.4]];

export function SelectionOptimismFigure() {
  const describe = 'Four equally likely noise outcomes, one per row, each with candidate A as a circle and B as a '
    + 'square on a score axis from .3 to .7. The larger of the two is ringed in amber and printed at the right: '
    + '.6, .6, .6 and .4. Each candidate averages .5; the ringed maximum averages .55.';
  return <figure className="ete-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => 2.6 * fs + 4 * 2.0 * fs + 3.8 * fs}>{({ width: W, fs }) => {
      const gutter = textWidth('A high, B low', fs) + 0.8 * fs;
      const rightW = textWidth('max .6', fs) + 0.6 * fs;
      const left = gutter + 0.6 * fs;
      const right = W - rightW - 0.6 * fs;
      const x = value => left + (right - left) * (value - 0.3) / 0.4;
      const rowH = 2.0 * fs;
      const top = 2.6 * fs;
      const axisY = top + 4 * rowH;
      const r = 0.36 * fs;
      return <>
        <circle cx={0.6 * fs} cy={0.65 * fs} r={r} fill={ink.light} />
        <Label x={1.3 * fs} y={fs} fill={ink.light}>A</Label>
        <rect x={3.0 * fs - r} y={0.65 * fs - r} width={2 * r} height={2 * r} fill={ink.neutral} />
        <Label x={3.7 * fs} y={fs} fill={ink.neutral}>B</Label>
        <circle cx={6.0 * fs} cy={0.65 * fs} r={1.7 * r} fill="none" stroke={ink.amber} strokeWidth="2" />
        <Label x={6.9 * fs} y={fs} fill={ink.amber}>selected</Label>
        <line x1={x(0.5)} x2={x(0.5)} y1={top} y2={axisY} stroke={ink.axis} strokeDasharray="3 4" />
        {NOISE_OUTCOMES.map(([name, a, b], index) => {
          const y = top + index * rowH + rowH / 2;
          const pickA = a >= b;
          const best = Math.max(a, b);
          return <g key={name}>
            <Label x={0.3 * fs} y={y + 0.35 * fs} fill={ink.text}>{name}</Label>
            <circle cx={x(a)} cy={y - 0.42 * fs} r={r} fill={ink.light} />
            <rect x={x(b) - r} y={y + 0.42 * fs - r} width={2 * r} height={2 * r} fill={ink.neutral} />
            <circle cx={x(best)} cy={pickA ? y - 0.42 * fs : y + 0.42 * fs} r={1.7 * r} fill="none" stroke={ink.amber}
              strokeWidth="2" />
            <Label x={W - 0.3 * fs} y={y + 0.35 * fs} anchor="end" fill={ink.amber}>max {String(best).replace(/^0/, '')}</Label>
          </g>;
        })}
        <line className="ete-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
        {[0.4, 0.5, 0.6].map(value => <g key={value}>
          <line className="ete-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 5} />
          <Label x={x(value)} y={axisY + 6 + fs} anchor="middle" fill={ink.muted}>{String(value).replace(/^0/, '')}</Label>
        </g>)}
        <Label x={right} y={axisY + 3.0 * fs} anchor="end" fill={ink.muted}>reported score</Label>
      </>;
    }}</Canvas>
    <figcaption>A constructed noise model, not an estimate of this study&apos;s selection bias. Both candidates have
      true score .5 (the dotted line) and independent, equally likely noise of ±.1. Each candidate&apos;s own score
      averages .5 over the four rows; the ringed maximum averages (.6 + .6 + .6 + .4)/4 = .55.</figcaption>
  </figure>;
}

/* ================================================== the defer-or-answer rule */

export function DeferCostFigure() {
  const describe = 'Expected cost per case against p, the probability that the automatic answer is right, from 0 '
    + 'to 1, with cost from 0 to 4. The line 10(1 − p) for a wrong-answer cost of 10 enters the frame at p = 0.6 '
    + 'and crosses the flat deferral cost of 2 at p = 0.8. The line 2(1 − p) for a wrong-answer cost of 2 starts '
    + 'at 2 at p = 0 and stays below the deferral line everywhere else.';
  return <figure className="ete-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => 4.6 * fs + Math.min(16 * fs, 0.55 * W) + 3.6 * fs}>{({ width: W, height: H, fs }) => {
      const keyH = 4.6 * fs;
      const box = { left: textWidth('4', fs) + 1.4 * fs, right: W - 1.0 * fs, top: keyH + 0.6 * fs, bottom: H - 3.6 * fs };
      const sx = p => box.left + (box.right - box.left) * p;
      const sy = cost => box.bottom - (box.bottom - box.top) * cost / 4;
      const keyLine = (y, dash, colour, text) => <g key={text}>
        <line x1={0.3 * fs} x2={2.4 * fs} y1={y - 0.35 * fs} y2={y - 0.35 * fs} stroke={colour} strokeWidth="2.4"
          strokeDasharray={dash} />
        <Label x={2.9 * fs} y={y} fill={colour}>{text}</Label>
      </g>;
      return <>
        {keyLine(fs, undefined, ink.light, 'answer, C = 10: 10(1 − p)')}
        {keyLine(2.35 * fs, '8 5', ink.neutral, 'answer, C = 2: 2(1 − p)')}
        {keyLine(3.7 * fs, '2 4', ink.muted, 'defer: d = 2')}
        <Axes box={box} sx={sx} sy={sy} xTicks={[0, 0.5, 0.8, 1]} yTicks={[0, 2, 4]} fs={fs} width={W} />
        <line x1={sx(0)} x2={sx(1)} y1={sy(2)} y2={sy(2)} stroke={ink.muted} strokeWidth="2.4" strokeDasharray="2 4" />
        <line x1={sx(0.6)} x2={sx(1)} y1={sy(4)} y2={sy(0)} stroke={ink.light} strokeWidth="2.4" />
        <line x1={sx(0)} x2={sx(1)} y1={sy(2)} y2={sy(0)} stroke={ink.neutral} strokeWidth="2.4" strokeDasharray="8 5" />
        <circle cx={sx(0.8)} cy={sy(2)} r={0.32 * fs} fill={ink.amber} />
        <Label x={sx(0.8) + 0.5 * fs} y={sy(2) - 0.7 * fs} fill={ink.amber}>p = 0.8</Label>
        <circle cx={sx(0)} cy={sy(2)} r={0.32 * fs} fill={ink.amber} />
        <Label x={sx(0) + 0.6 * fs} y={sy(2) - 0.7 * fs} fill={ink.amber}>p = 0</Label>
        <Label x={box.right} y={box.bottom + 3.0 * fs} anchor="end" fill={ink.muted}>p, chance the answer is right</Label>
      </>;
    }}</Canvas>
    <figcaption>Expected cost per case, with cost on the vertical axis from 0 to 4. Answering costs C(1 − p);
      deferring costs d whatever p is. With C = 10 and d = 2 the answer line (which enters the frame at p = 0.6)
      crosses the deferral line at p = 1 − 2/10 = 0.8: answer above it, defer below. With C = 2 and d = 2 the
      crossing moves to p = 1 − 2/2 = 0, so answering is never more expensive than deferring.</figcaption>
  </figure>;
}

export { Key };
