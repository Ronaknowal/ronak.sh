import { useState } from 'react';
import {
  acquisitionTable, addOption, countConfigurations, declaredCurves, declaredPareto, declaredResource,
  declaredSpace, dimensionLabels, familyLabels, familyOrder, halvingSchedule, improvementDensity,
  mixtureState, paretoAnalysis, removeOption, replayPrefix,
} from '../../data/automl-models.js';
import { candidates as recordedCandidates } from '../../data/automl-data.js';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Axes, Canvas, Choice, Key, Label, Slider, Table, clampX, fixed, ink, round, signed, textWidth, wrapWords,
} from './AutomlShared.jsx';
import { candidateNames } from './AutomlFigures.jsx';
import './automl-labs.css';

const familyInk = { logistic: ink.blue, tree: ink.cyan, neighbors: ink.violet, mlp: ink.peach };

/* ======================================================== §2 · the grammar tree */

const EDITS = [
  { key: 'addC', label: 'Add C = 10 to logistic regression', short: '+ C = 10', family: 'logistic', dimension: 'penalty', add: 10 },
  { key: 'addDepth', label: 'Add depth 8 to the tree', short: '+ depth 8', family: 'tree', dimension: 'depth', add: 8 },
  { key: 'addK', label: 'Add k = 15 to nearest neighbors', short: '+ k = 15', family: 'neighbors', dimension: 'count', add: 15 },
  { key: 'addWidths', label: 'Add widths (16, 8) to the network', short: '+ (16, 8)', family: 'mlp', dimension: 'widths', add: [16, 8] },
  { key: 'dropRaw', label: 'Remove raw scaling from logistic regression', short: '− raw', family: 'logistic', dimension: 'scaling', remove: 'raw' },
];
const optionText = (dimension, value) => {
  if (dimension === 'widths') return `(${value.join(', ')})`;
  if (dimension === 'scaling') return value === 'raw' ? 'raw' : 'standard';
  return String(value);
};
const sameOption = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function buildSpace(applied) {
  let space = JSON.parse(JSON.stringify(declaredSpace));
  EDITS.forEach(edit => {
    if (!applied.includes(edit.key)) return;
    if (edit.add !== undefined) space = addOption(space, edit.family, edit.dimension, edit.add).space;
    else space = removeOption(space, edit.family, edit.dimension, space[edit.family][edit.dimension].indexOf(edit.remove)).space;
  });
  return space;
}
const branchText = branch => (branch.dimensions.length > 1 ? `${branch.expression} = ${branch.count}` : String(branch.count));
const everyOptionProduct = space => familyOrder.reduce((product, family) => product
  * Object.values(space[family]).reduce((inner, values) => inner * values.length, 1), 1);
const everyOptionExpression = space => familyOrder.flatMap(family => Object.values(space[family]).map(values => values.length)).join(' × ');

function treeLayout(space, counted, W, fs) {
  const L = 1.6 * fs;
  const chipH = 1.35 * fs;
  const x0 = 0.5 * fs + 2;
  const x1 = x0 + 1.5 * fs;
  const x2 = x1 + 1.5 * fs;
  const items = [];
  let y = 1.1 * fs;
  const rootLines = wrapWords(`choose one family: ${counted.expression}`, W - x0 - 1.2 * fs, fs);
  items.push({ kind: 'root', x: x0, y, lines: rootLines });
  y += rootLines.length * L + 0.3 * fs;
  const families = familyOrder.map(family => {
    const branch = counted.branches.find(entry => entry.family === family);
    const head = `${familyLabels[family]}`;
    const product = branchText(branch);
    const together = textWidth(`${head}   ${product}`, fs) + x1 + 1.2 * fs <= W;
    const node = { kind: 'family', family, x: x1, y, head, product, together, dims: [] };
    y += (together ? 1 : 2) * L;
    Object.entries(space[family]).forEach(([dimension, values]) => {
      const label = `${dimensionLabels[dimension]}:`;
      const dim = { kind: 'dim', family, dimension, x: x2, y, label, chips: [] };
      let cx = x2 + 0.9 * fs + textWidth(label, fs) + 0.5 * fs;
      let cy = y;
      values.forEach(value => {
        const text = optionText(dimension, value);
        const w = textWidth(text, fs) + 0.9 * fs;
        if (cx + w > W - 2) { cy += chipH + 0.35 * fs; cx = x2 + 0.9 * fs; }
        dim.chips.push({ text, value, x: cx, y: cy, w });
        cx += w + 0.45 * fs;
      });
      dim.bottom = cy;
      node.dims.push(dim);
      y = cy + L;
    });
    y += 0.25 * fs;
    return node;
  });
  return { items, families, root: items[0], height: y + 0.2 * fs, chipH, x0, x1, x2 };
}

function GrammarTree({ space, counted, highlight, target }) {
  const describe = `A tree. The root, choose one family, totals ${counted.expression}. ${familyOrder.map(family => {
    const branch = counted.branches.find(entry => entry.family === family);
    return `${familyLabels[family]}: ${Object.entries(space[family]).map(([dimension, values]) => `${dimensionLabels[dimension]} ${values.map(value => optionText(dimension, value)).join(' or ')}`).join('; ')}; ${branch.expression} = ${branch.count}`;
  }).join('. ')}.`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => treeLayout(space, counted, W, fs).height}>{({ width: W, fs }) => {
    const t = treeLayout(space, counted, W, fs);
    const dotR = Math.max(3.5, 0.28 * fs);
    const mid = y => y - 0.35 * fs;
    const lastFamily = t.families[t.families.length - 1];
    return <>
      <line x1={t.x0} x2={t.x0} y1={mid(t.root.y)} y2={mid(lastFamily.y)} stroke={ink.muted} strokeWidth="1.4" />
      <circle cx={t.x0} cy={mid(t.root.y)} r={dotR + 1} fill={highlight ? ink.amber : ink.text} />
      {t.root.lines.map((line, index) => <Label key={index} x={t.x0 + 0.9 * fs} y={t.root.y + index * 1.6 * fs}
        fill={highlight ? ink.amber : ink.text} weight="600">{line}</Label>)}
      {t.families.map(node => {
        const colour = familyInk[node.family];
        const changed = highlight && highlight.family === node.family;
        const lastDim = node.dims[node.dims.length - 1];
        return <g key={node.family}>
          <line x1={t.x0} x2={node.x} y1={mid(node.y)} y2={mid(node.y)} stroke={ink.muted} strokeWidth="1.4" />
          <line x1={node.x} x2={node.x} y1={mid(node.y)} y2={mid(lastDim.y)} stroke={colour} strokeWidth="1.4" />
          <circle cx={node.x} cy={mid(node.y)} r={dotR} fill={colour} />
          <Label x={node.x + 0.9 * fs} y={node.y} fill={colour} weight="600">{node.head}</Label>
          <Label x={node.together ? node.x + 0.9 * fs + textWidth(`${node.head}   `, fs) : node.x + 0.9 * fs}
            y={node.together ? node.y : node.y + 1.6 * fs} fill={changed ? ink.amber : ink.neutral}>{node.product}</Label>
          {node.dims.map(dim => <g key={dim.dimension}>
            <line x1={node.x} x2={dim.x} y1={mid(dim.y)} y2={mid(dim.y)} stroke={colour} strokeWidth="1.2" />
            <circle cx={dim.x} cy={mid(dim.y)} r={dotR * 0.8} fill={colour} />
            <Label x={dim.x + 0.9 * fs} y={dim.y} fill={target && target.family === dim.family && target.dimension === dim.dimension ? ink.amber : ink.neutral}
              weight={target && target.family === dim.family && target.dimension === dim.dimension ? '600' : undefined}>{dim.label}</Label>
            {dim.chips.map(chip => {
              const added = highlight && highlight.family === dim.family && highlight.dimension === dim.dimension
                && highlight.add !== undefined && sameOption(highlight.add, chip.value);
              return <g key={chip.text}>
                <rect x={chip.x} y={chip.y - 1.02 * fs} width={chip.w} height={t.chipH} rx="3" fill="none"
                  stroke={added ? ink.amber : colour} strokeWidth={added ? 2.2 : 1.3} />
                <Label x={chip.x + chip.w / 2} y={chip.y} anchor="middle" fill={added ? ink.amber : ink.text}>{chip.text}</Label>
              </g>;
            })}
          </g>)}
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function SearchSpaceLab() {
  const [applied, setApplied] = useState([]);
  const [choice, setChoice] = useState(EDITS[0].key);
  const [last, setLast] = useState(null);
  const space = buildSpace(applied);
  const counted = countConfigurations(space);
  const isApplied = applied.includes(choice);
  const toggle = () => {
    const before = countConfigurations(space);
    const next = isApplied ? applied.filter(key => key !== choice) : [...applied, choice];
    const after = countConfigurations(buildSpace(next));
    setApplied(next);
    setLast({ key: choice, undone: isApplied, before, after });
  };
  const lastEdit = last ? EDITS.find(entry => entry.key === last.key) : null;
  const highlight = last && !last.undone ? lastEdit : null;
  const sentence = (() => {
    if (!last) return `The declared space holds ${counted.expression} configurations. Choose an edit and apply it.`;
    const family = lastEdit.family;
    const beforeBranch = last.before.branches.find(entry => entry.family === family);
    const afterBranch = last.after.branches.find(entry => entry.family === family);
    const change = last.after.total - last.before.total;
    const verb = last.undone ? `Undoing “${lastEdit.label}”` : lastEdit.label.replace(/^Add/, 'Adding').replace(/^Remove/, 'Removing');
    const beforeSize = beforeBranch.dimensions.find(entry => entry.dimension === lastEdit.dimension).size;
    const others = beforeBranch.count / beforeSize;
    const why = others === 1 ? 'every other setting in its branch has a single value, so the value is one configuration' : `the value pairs with each of the ${round(others, 0)} combinations of the other settings in its own branch`;
    return `${verb} changes the count by ${signed(change, 0)}: ${why}. ${familyLabels[family]} goes from ${branchText(beforeBranch)} to ${branchText(afterBranch)}, and the total from ${last.before.total} to ${last.after.total}. No other branch changes.`;
  })();
  return <Investigation id="grammar-tree" kicker="Investigation" title="Edit the grammar tree and count it">
    <GrammarTree space={space} counted={counted} highlight={highlight} target={EDITS.find(entry => entry.key === choice)} />
    <div className="am-controls">
      <Choice label="Edit to the grammar" value={choice} onChange={setChoice} options={EDITS.map(entry => [entry.key, entry.short])} />
      <button type="button" onClick={toggle}>{isApplied ? 'Undo this edit' : 'Apply this edit'}</button>
      <button type="button" className="am-reset" onClick={() => { setApplied([]); setLast(null); }}>Reset</button>
    </div>
    <Key items={[
      ...familyOrder.map(family => ({ name: familyLabels[family].toLowerCase(), colour: familyInk[family], line: false, mark: 'dot' })),
      { name: 'setting the chosen edit changes; value just added', colour: ink.amber, line: false, mark: 'square' },
    ]} />
    <p className="am-readout" aria-live="polite">
      {sentence} Multiplying every option count in the whole form instead would give {everyOptionExpression(space)} = {everyOptionProduct(space)}, counting combinations such as a tree depth for a logistic model, which do not exist.
    </p>
    <Table caption={`Where the ${counted.total} configurations come from: alternatives add across branches, and settings active together inside a branch multiply.`}
      headings={['branch', 'active settings', 'count']}
      rows={counted.branches.map(branch => [
        branch.label,
        branch.dimensions.map(entry => `${entry.label} (${entry.size})`).join(', '),
        branchText(branch),
      ])}
      rowClass={index => (highlight && counted.branches[index].family === highlight.family ? 'is-selected' : undefined)} />
  </Investigation>;
}

/* ======================================================== §2 · expected improvement */

const ACQ = { best: 0.4, A: { mean: 0.35, deviation: 0.02 }, C: { mean: 0.5, deviation: 0 } };
const B_START = { mean: 0.4, deviation: 0.2 };
const ACQ_DOMAIN = [-0.4, 1.4];
const candidateInk = { A: ink.blue, B: ink.amber, C: ink.cyan };

export function AcquisitionLab() {
  const [b, setB] = useState(B_START);
  const list = [{ id: 'A', ...ACQ.A }, { id: 'B', ...b }, { id: 'C', ...ACQ.C }];
  const table = acquisitionTable(ACQ.best, list);
  const densities = table.rows.map(row => (row.deterministic ? null : improvementDensity(ACQ.best, row.mean, row.deviation, ACQ_DOMAIN)));
  const weightPeak = Math.max(1e-9, ...densities.filter(Boolean).flatMap(entry => entry.points.map(point => point.weighted)));
  const describe = `Three rows share one loss axis from ${ACQ_DOMAIN[0]} to ${ACQ_DOMAIN[1]}, with the incumbent b = ${ACQ.best}. ${table.rows.map(row => (row.deterministic
    ? `${row.id}: a point mass at ${round(row.mean, 2)}, expected improvement ${fixed(row.value, 4)}`
    : `${row.id}: a Gaussian with mean ${round(row.mean, 2)} and deviation ${round(row.deviation, 2)}; the shaded region left of b is its density weighted by b − f, expected improvement ${fixed(row.value, 4)}`)).join('. ')}.`;
  return <Investigation id="expected-improvement" kicker="Investigation" title="Shade the improvement worth buying">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => 1.6 * fs + 3 * (1.5 * fs + Math.max(3.4 * fs, 0.12 * W)) + 2.6 * fs}>{({ width: W, fs }) => {
      const top = 1.6 * fs;
      const bandH = 1.5 * fs;
      const ph = Math.max(3.4 * fs, 0.12 * W);
      const rowTop = index => top + index * (bandH + ph);
      const left = 6;
      const right = W - 6;
      const sx = value => left + (right - left) * (value - ACQ_DOMAIN[0]) / (ACQ_DOMAIN[1] - ACQ_DOMAIN[0]);
      const bx = sx(ACQ.best);
      const bottom = rowTop(3);
      return <>
        <Label x={clampX(bx, textWidth(`b = ${ACQ.best}`, fs), W)} y={1.05 * fs} anchor="middle" fill={ink.text}>{`b = ${ACQ.best}`}</Label>
        {table.rows.map((row, index) => {
          const y0 = rowTop(index) + bandH;
          const base = y0 + ph;
          const colour = candidateInk[row.id];
          const density = densities[index];
          const text = `${row.id}: μ ${round(row.mean, 2)}, σ ${round(row.deviation, 2)}, EI ${fixed(row.value, 4)}`;
          let shape = null;
          if (density) {
            const peak = Math.max(...density.points.map(point => point.density));
            const curve = density.points.map(point => `${sx(point.loss).toFixed(2)},${(base - (ph - 4) * point.density / peak).toFixed(2)}`).join(' ');
            const shaded = density.points.filter(point => point.loss <= ACQ.best);
            const area = shaded.length > 1
              ? `${sx(shaded[0].loss).toFixed(2)},${base} ${shaded.map(point => `${sx(point.loss).toFixed(2)},${(base - (ph - 4) * point.weighted / weightPeak).toFixed(2)}`).join(' ')} ${sx(shaded.at(-1).loss).toFixed(2)},${base}`
              : null;
            shape = <>
              {area && <polygon points={area} fill={ink.amber} fillOpacity="0.35" stroke="none" />}
              <polyline points={curve} fill="none" stroke={colour} strokeWidth="2" />
            </>;
          } else {
            const mx = sx(row.mean);
            shape = <>
              {row.mean < ACQ.best && <rect x={mx} y={base - 0.55 * ph} width={bx - mx} height={0.3 * ph} fill={ink.amber} fillOpacity="0.35" />}
              <line x1={mx} x2={mx} y1={base} y2={y0 + 4} stroke={colour} strokeWidth="2.4" />
              <circle cx={mx} cy={y0 + 4} r="4" fill={colour} />
            </>;
          }
          return <g key={row.id}>
            <Label x={2} y={rowTop(index) + 1.05 * fs} fill={colour}>{text}</Label>
            <line x1={left} x2={right} y1={base} y2={base} stroke={ink.axis} strokeWidth="1" />
            {shape}
            <line x1={bx} x2={bx} y1={y0} y2={base} stroke={ink.text} strokeWidth="1.4" strokeDasharray="3 3" />
          </g>;
        })}
        <Axes box={{ left, right, top: bottom, bottom }} sx={sx} sy={() => bottom} xTicks={[-0.4, 0, 0.4, 0.8, 1.2]} fs={fs} width={W}
          formatX={value => round(value, 1)} />
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Slider label="B’s predicted mean μ" value={b.mean} min={0.4} max={0.55} step={0.01} decimals={2} onChange={mean => setB({ ...b, mean })} />
      <Slider label="B’s predicted deviation σ" value={b.deviation} min={0} max={0.3} step={0.01} decimals={2} onChange={deviation => setB({ ...b, deviation })} />
      <button type="button" className="am-reset" onClick={() => setB(B_START)}>Reset</button>
    </div>
    <Key items={[
      { name: 'predictive density, each row scaled to its own peak', colour: ink.neutral },
      { name: 'density × (b − f), on one scale for every row', colour: ink.amber, line: false, mark: 'block' },
      { name: 'point mass: a known loss', colour: ink.cyan, line: false, mark: 'dot' },
      { name: 'incumbent b', colour: ink.text, dash: '3 3' },
    ]} />
    <p className="am-readout" aria-live="polite">
      {table.winner
        ? <>Expected improvement picks <b>{table.winner}</b> at {fixed(table.highest, 4)}. </>
        : <>{table.tied.join(' and ')} tie at {fixed(table.highest, 4)}. </>}
      B&rsquo;s mean {round(b.mean, 2)} is {b.mean > ACQ.best ? 'worse than' : 'equal to'} the incumbent, so all of B&rsquo;s value comes from the
      {' '}{b.deviation === 0 ? 'chance of a lower loss, and with σ = 0 there is none: EI is 0' : `chance of a lower loss: probability ${fixed(table.rows[1].probabilityOfImprovement, 4)} of any improvement, expected size ${fixed(table.rows[1].value, 4)}`}.
      {' '}A&rsquo;s mean is better by 0.05 but its narrow spread caps what it can buy.
    </p>
    <Table caption="Expected improvement, and the separate probability of improvement, for the current surrogate predictions."
      headings={['candidate', 'μ', 'σ', 'expected improvement', 'probability of improvement']}
      rows={table.rows.map(row => [row.id, round(row.mean, 2), round(row.deviation, 2), fixed(row.value, 6), fixed(row.probabilityOfImprovement, 6)])}
      rowClass={index => (table.rows[index].id === table.winner ? 'is-selected' : undefined)} />
  </Investigation>;
}

/* ======================================================== §3 · successive halving */

const D_START = declaredCurves[3].losses[0];

export function HalvingLab() {
  const [dFirst, setDFirst] = useState(D_START);
  const [accounting, setAccounting] = useState('restart');
  const curves = declaredCurves.map(curve => (curve.id === 'D' ? { ...curve, losses: [dFirst, ...curve.losses.slice(1)] } : curve));
  const schedule = halvingSchedule(curves);
  const work = schedule.work[accounting];
  const range = [0, 0.42];
  const describe = `Loss against resource for nine candidates at 1, 3 and 9 units. ${schedule.rungs.map(rung => `At ${rung.resource} unit${rung.resource === 1 ? '' : 's'}, ${rung.survivors.join(', ')} ${rung.survivors.length === 1 ? 'is kept' : 'are kept'}`).join('; ')}. The schedule selects ${schedule.selectedId} at ${schedule.selectedFinalLoss}. ${schedule.missedBetter ? `D, removed early, would have reached ${schedule.counterfactualFinalLoss}; its dashed continuation was never bought.` : ''} Work ${work} units, against ${schedule.work.allFull} for fitting all nine at 9 units.`;
  const geometry = (W, fs) => {
    const ph = Math.max(13 * fs, 0.55 * W);
    const plotBottom = 0.8 * fs + ph;
    const workTop = plotBottom + 3.6 * fs;
    return { ph, plotBottom, workTop, height: workTop + 2 * (1.5 * fs + 1.1 * fs + 0.5 * fs) };
  };
  return <Investigation id="successive-halving" kicker="Investigation" title="Follow the survivors and the evidence never bought">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const left = textWidth('0.4', fs) + 12;
      const gutter = textWidth('D 0.02', fs) + 1.4 * fs;
      const right = W - gutter;
      const box = { left, right, top: 0.8 * fs, bottom: g.plotBottom };
      const xs = [left + 0.06 * (right - left), (left + right) / 2, right - 0.04 * (right - left)];
      const sx = resource => xs[declaredResource.indexOf(resource)];
      const sy = value => box.bottom - (box.bottom - box.top) * (value - range[0]) / (range[1] - range[0]);
      const colourOf = id => (id === schedule.selectedId ? ink.amber : id === 'D' ? ink.rose : ink.neutral);
      const ends = [{ id: schedule.selectedId, value: schedule.selectedFinalLoss }];
      if (schedule.missedBetter) ends.push({ id: schedule.counterfactualId, value: schedule.counterfactualFinalLoss });
      const placed = ends.map(end => ({ ...end, y: sy(end.value) })).sort((a, c) => a.y - c.y);
      for (let i = 1; i < placed.length; i += 1) placed[i].ly = Math.max(placed[i].y, (placed[i - 1].ly ?? placed[i - 1].y) + 1.25 * fs);
      placed.forEach(entry => { entry.ly = Math.min(entry.ly ?? entry.y, box.bottom); });
      const cuts = schedule.rungs.slice(0, -1).map(rung => {
        const kept = rung.ranked[rung.survivors.length - 1].loss;
        const out = rung.ranked[rung.survivors.length]?.loss ?? kept;
        return { x: sx(rung.resource), y: sy((kept + out) / 2) };
      });
      const allFull = schedule.work.allFull;
      const barW = right - left;
      return <>
        {schedule.traces.map(trace => {
          const colour = colourOf(trace.id);
          const strong = trace.id === schedule.selectedId || trace.id === 'D';
          return <g key={trace.id}>
            {trace.unpurchased.length > 1 && <polyline fill="none" stroke={trace.id === 'D' ? ink.rose : ink.faint} strokeWidth={trace.id === 'D' ? 1.8 : 1.1}
              strokeDasharray="5 4" points={trace.unpurchased.map(([r, v]) => `${sx(r).toFixed(2)},${sy(v).toFixed(2)}`).join(' ')} />}
            {trace.purchased.length > 1 && <polyline fill="none" stroke={colour} strokeWidth={strong ? 2.6 : 1.5}
              points={trace.purchased.map(([r, v]) => `${sx(r).toFixed(2)},${sy(v).toFixed(2)}`).join(' ')} />}
            {trace.purchased.map(([r, v]) => <circle key={r} cx={sx(r)} cy={sy(v)} r={strong ? 4 : 3} fill={colour} />)}
          </g>;
        })}
        {cuts.map((cut, index) => <line key={index} x1={cut.x - 0.9 * fs} x2={cut.x + 0.9 * fs} y1={cut.y} y2={cut.y} stroke={ink.amber} strokeWidth="2" strokeDasharray="4 3" />)}
        {placed.map(entry => <g key={entry.id}>
          {Math.abs(entry.ly - entry.y) > 1 && <line x1={xs[2] + 5} y1={entry.y} x2={right + 0.5 * fs} y2={entry.ly - 0.35 * fs} stroke={colourOf(entry.id)} strokeWidth="1" />}
          <Label x={right + 0.7 * fs} y={entry.ly} fill={colourOf(entry.id)}>{`${entry.id} ${round(entry.value, 2)}`}</Label>
        </g>)}
        <Axes box={box} sx={sx} sy={sy} xTicks={declaredResource} yTicks={[0, 0.1, 0.2, 0.3, 0.4]} fs={fs} width={W}
          formatX={value => `${value} u`} formatY={value => round(value, 1)} />
        {[
          { text: `this schedule: ${work} units`, value: work, colour: ink.amber },
          { text: `all nine at full: ${allFull} units`, value: allFull, colour: ink.neutral },
        ].map((bar, index) => {
          const y = g.workTop + index * 3.1 * fs;
          return <g key={index}>
            <Label x={left} y={y} fill={bar.colour}>{textWidth(bar.text, fs) + left < W ? bar.text : `${bar.value} units`}</Label>
            <rect x={left} y={y + 0.5 * fs} width={barW * bar.value / allFull} height={1.1 * fs} fill="none" stroke={bar.colour} strokeWidth="2" />
          </g>;
        })}
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Slider label="D’s loss at 1 unit" value={dFirst} min={0.05} max={0.2} step={0.01} decimals={2} onChange={setDFirst} />
      <Choice label="Each rung’s training" value={accounting} onChange={setAccounting}
        options={[['restart', 'restart'], ['resume', 'resume']]} />
      <button type="button" className="am-reset" onClick={() => { setDFirst(D_START); setAccounting('restart'); }}>Reset</button>
    </div>
    <Key items={[
      { name: 'bought measurements', colour: ink.neutral },
      { name: 'never bought', colour: ink.faint, dash: '5 4' },
      { name: 'selected', colour: ink.amber },
      { name: 'candidate D', colour: ink.rose },
      { name: 'cut between kept and removed', colour: ink.amber, dash: '4 3' },
    ]} />
    <p className="am-readout" aria-live="polite">
      At 1 unit {schedule.rungs[0].survivors.join(', ')} are kept{schedule.rungs[0].eliminated.some(entry => entry.id === 'D') ? ` and D, at ${round(dFirst, 2)}, is removed` : `, D among them at ${round(dFirst, 2)}`}.
      {' '}At 3 units {schedule.rungs[1].survivors.join(', ')} is kept, and the schedule selects <b>{schedule.selectedId}</b> at {round(schedule.selectedFinalLoss, 2)}.
      {' '}{schedule.missedBetter
        ? `D would have reached ${round(schedule.counterfactualFinalLoss, 2)} at 9 units, but that value was never bought.`
        : 'No candidate would have finished lower, so nothing better was missed.'}
      {' '}Work: {accounting === 'restart' ? schedule.work.restartExpression : schedule.work.resumeExpression} = {work} units, against {schedule.work.allFull} for all nine at full resource.
    </p>
    <Table caption="The nine constructed curves. Values in brackets were never bought."
      headings={['candidate', '1 unit', '3 units', '9 units', 'outcome']}
      rows={schedule.traces.map(trace => {
        const curve = curves.find(entry => entry.id === trace.id);
        const bought = trace.purchased.length;
        return [
          trace.id,
          ...curve.losses.map((loss, rung) => (rung < bought ? round(loss, 2) : `(${round(loss, 2)})`)),
          trace.id === schedule.selectedId ? 'selected' : `removed at ${declaredResource[bought - 1]} unit${bought === 1 ? '' : 's'}`,
        ];
      })}
      rowClass={index => (schedule.traces[index].id === schedule.selectedId ? 'is-selected' : undefined)} />
  </Investigation>;
}

/* ======================================================== §5 · replay a finite search */

export function SearchReplayLab() {
  const [budget, setBudget] = useState(3);
  const replay = replayPrefix({ budget });
  const order = replayPrefix({ budget: recordedCandidates.length }).order;
  const floor = 0.99;
  const last = replay.steps.at(-1);
  const name = index => candidateNames[index];
  const describe = `Candidates in their fixed reveal order, positions 1 to ${order.length}; the first ${budget} are revealed. ${replay.steps.map(step => `${step.position}: ${name(step.index)}, ${fixed(step.score, 6)}`).join('; ')}. The amber step line is the best score so far, ${fixed(replay.best, 6)}; the ringed point is the recommendation, ${name(replay.recommended)}. Scores below ${floor} sit on the floor row.`;
  return <Investigation id="search-replay" kicker="Investigation" title="Replay the finite search one candidate at a time">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => Math.max(12 * fs, 0.42 * W) + 3.8 * fs}>{({ width: W, height: H, fs }) => {
      const left = textWidth('< 0.99', fs) + 12;
      const right = W - 0.8 * fs;
      const floorY = H - 3.4 * fs - 0.9 * fs;
      const box = { left, right, top: 0.8 * fs, bottom: floorY - 2.4 * fs };
      const sx = position => left + (right - left) * (position - 0.5) / order.length;
      const sy = value => (value < floor ? floorY : box.bottom - (box.bottom - box.top) * (value - floor) / (1 - floor));
      // Best so far: flat until the next reveal, then a vertical rise if it improved.
      const stepPoints = replay.steps.flatMap((step, index) => {
        const next = replay.steps[index + 1];
        return next ? [[sx(step.position), sy(step.best)], [sx(next.position), sy(step.best)]] : [[sx(step.position), sy(step.best)]];
      });
      return <>
        <line x1={left} x2={right} y1={floorY} y2={floorY} stroke={ink.guide} strokeWidth="1" strokeDasharray="2 4" />
        <polyline fill="none" stroke={ink.amber} strokeWidth="2.2" points={stepPoints.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')} />
        {replay.steps.map(step => <circle key={step.position} cx={sx(step.position)} cy={sy(step.score)} r={Math.max(4, 0.3 * fs)} fill={ink.blue} />)}
        <circle cx={sx(replay.steps.find(step => step.index === replay.recommended).position)} cy={sy(replay.best)} r={Math.max(8, 0.6 * fs)}
          fill="none" stroke={ink.amber} strokeWidth="2.2" />
        <Axes box={{ ...box, bottom: floorY }} sx={sx} sy={() => floorY} xTicks={order.map((_, index) => index + 1)} fs={fs} width={W}
          formatX={value => String(value)} />
        <line className="am-axis" x1={left} x2={left} y1={box.top} y2={floorY} />
        {[0.99, 0.995, 1].map(value => <g key={value}>
          <line className="am-axis" x1={left - 5} x2={left} y1={sy(value)} y2={sy(value)} />
          <text className="am-tick" x={left - 8} y={sy(value) + 0.35 * fs} textAnchor="end">{round(value, 3)}</text>
        </g>)}
        <text className="am-tick" x={left - 8} y={floorY + 0.35 * fs} textAnchor="end">{'< 0.99'}</text>
        <Label x={right} y={H - 0.45 * fs} anchor="end" fill={ink.neutral}>reveal position</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Slider label="Candidates revealed" value={budget} min={1} max={order.length} step={1} decimals={0} onChange={setBudget} />
      <button type="button" className="am-reset" onClick={() => setBudget(3)}>Reset</button>
    </div>
    <Key items={[
      { name: 'a revealed candidate’s mean fold accuracy', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'best so far', colour: ink.amber },
      { name: 'the recommendation', colour: ink.amber, line: false, mark: 'ring' },
    ]} />
    <p className="am-readout" aria-live="polite">
      After {budget} candidate{budget === 1 ? '' : 's'} ({budget * 3} fits) the best mean fold accuracy is {fixed(replay.best, 6)} and the recommendation is <b>{name(replay.recommended)}</b>.
      {' '}The last reveal, {name(last.index)} at {fixed(last.score, 6)}, {last.position === 1 ? 'is the first evidence.'
        : last.tieDecided ? 'ties the best score and wins the registry-order tie rule: the score is flat but the recommendation moves.'
          : last.scoreImproved ? 'raises the best score and becomes the recommendation.'
            : last.score === last.best ? 'ties the best score but comes later in the registry, so the recommendation stays.'
              : 'is worse than the incumbent and changes nothing.'}
    </p>
    <Table caption="The revealed candidates, in reveal order."
      headings={['#', 'candidate', 'mean fold accuracy', 'best so far', 'recommended']}
      rows={replay.steps.map(step => [String(step.position), name(step.index), fixed(step.score, 6), fixed(step.best, 6), name(step.recommended)])}
      rowClass={index => (replay.steps[index].recommendationChanged ? 'is-selected' : undefined)} />
  </Investigation>;
}

/* ======================================================== §6 · frontier and cap */

export function DeploymentLab() {
  const [cap, setCap] = useState(5);
  const analysis = paretoAnalysis(declaredPareto, cap);
  const xDomain = [0, 10];
  const yDomain = [0.88, 0.97];
  const describe = `Latency in milliseconds against accuracy for five hypothetical candidates: ${analysis.rows.map(row => `${row.id} at ${row.latency} ms and ${row.accuracy}, ${row.dominated ? `dominated by ${row.dominatedBy}` : 'on the frontier'}, ${row.feasible ? 'within the cap' : 'over the cap'}`).join('; ')}. The cap is a vertical line at ${cap} ms. ${analysis.selectedId ? `${analysis.selectedId} is shipped.` : 'No candidate meets the cap.'}`;
  return <Investigation id="deployment-cap" kicker="Investigation" title="Choose under a hard latency cap">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => Math.max(11 * fs, 0.5 * W) + 3.2 * fs}>{({ width: W, height: H, fs }) => {
      const left = textWidth('0.96', fs) + 12;
      const right = W - 0.8 * fs;
      const box = { left, right, top: 2 * fs, bottom: H - 3.4 * fs };
      const sx = value => left + (right - left) * (value - xDomain[0]) / (xDomain[1] - xDomain[0]);
      const sy = value => box.bottom - (box.bottom - box.top) * (value - yDomain[0]) / (yDomain[1] - yDomain[0]);
      const capX = sx(cap);
      const capText = `cap ${round(cap, 1)} ms`;
      const r = Math.max(5, 0.36 * fs);
      return <>
        <line x1={capX} x2={capX} y1={box.top - 0.4 * fs} y2={box.bottom} stroke={ink.rose} strokeWidth="2" strokeDasharray="6 4" />
        <Label x={clampX(capX, textWidth(capText, fs), W)} y={1.2 * fs} anchor="middle" fill={ink.rose}>{capText}</Label>
        {analysis.rows.map(row => {
          const x = sx(row.latency);
          const y = sy(row.accuracy);
          const colour = row.feasible ? ink.blue : ink.rose;
          const w = textWidth(row.id, fs);
          const rightSide = { x0: x + r + 4, x1: x + r + 9 + w };
          const crossesCap = capX >= rightSide.x0 - 2 && capX <= rightSide.x1 + 2;
          const lx = x + r + 4;
          return <g key={row.id}>
            {row.dominated
              ? <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="none" stroke={colour} strokeWidth="2" />
              : <circle cx={x} cy={y} r={r} fill={colour} />}
            {row.id === analysis.selectedId && <circle cx={x} cy={y} r={r + 5} fill="none" stroke={ink.amber} strokeWidth="2.2" />}
            {crossesCap
              ? <Label x={x} y={y - r - 0.35 * fs - (row.id === analysis.selectedId ? 6 : 2)} anchor="middle" fill={colour}>{row.id}</Label>
              : <Label x={row.id === analysis.selectedId ? lx + 5 : lx} y={y + 0.35 * fs} fill={colour}>{row.id}</Label>}
          </g>;
        })}
        <Axes box={box} sx={sx} sy={sy} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0.88, 0.92, 0.96]} fs={fs} width={W}
          formatX={value => String(value)} formatY={value => round(value, 2)} />
        <Label x={right} y={H - 0.45 * fs} anchor="end" fill={ink.neutral}>latency, ms</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Slider label="Latency cap (ms)" value={cap} min={1} max={10} step={0.5} decimals={1} onChange={setCap} />
      <button type="button" className="am-reset" onClick={() => setCap(5)}>Reset</button>
    </div>
    <Key items={[
      { name: 'on the frontier', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'dominated', colour: ink.blue, line: false, mark: 'square' },
      { name: 'over the cap', colour: ink.rose, line: false, mark: 'dot' },
      { name: 'shipped', colour: ink.amber, line: false, mark: 'ring' },
    ]} />
    <p className="am-readout" aria-live="polite">
      The frontier is {analysis.frontierIds.join(', ')}, whatever the cap. {analysis.infeasible
        ? <>No candidate meets a {round(cap, 1)} ms cap, and that is the answer: the nearest miss is not a permitted choice.</>
        : <>At or under {round(cap, 1)} ms the feasible candidates are {analysis.feasibleIds.join(', ')}, and the rule ships <b>{analysis.selectedId}</b>, the most accurate of them.</>}
    </p>
    <Table caption="Dominance and feasibility are separate decisions."
      headings={['candidate', 'latency (ms)', 'accuracy', 'dominated by', 'within the cap', 'shipped']}
      rows={analysis.rows.map(row => [row.id, round(row.latency, 1), round(row.accuracy, 2), row.dominatedBy ?? 'nothing', row.feasible ? 'yes' : 'no', row.id === analysis.selectedId ? 'yes' : 'no'])}
      rowClass={index => (analysis.rows[index].id === analysis.selectedId ? 'is-selected' : undefined)} />
  </Investigation>;
}

/* ======================================================== §7 · the operation mixture */

const MIX_START = { identity: 0, x: 2 };
const opInk = { zero: ink.neutral, identity: ink.blue, negation: ink.violet };

export function MixtureLab() {
  const [settings, setSettings] = useState(MIX_START);
  const logits = [Math.log(2), settings.identity, 0];
  const state = mixtureState({ active: ['zero', 'identity', 'negation'], logits, x: settings.x, target: 1, step: 0.4 });
  const ops = state.operations;
  const gradPeak = Math.max(...ops.map(op => Math.abs(op.gradient)));
  const describe = `Input x = ${settings.x}. Three operations: ${ops.map(op => `${op.label} outputs ${round(op.output, 2)} with weight ${round(op.probability, 3)} and gradient ${round(op.gradient, 3)}`).join('; ')}. The mixture ō = ${round(state.mixed, 4)}; the target is 1; one step of size 0.4 moves ō to ${round(state.updatedOutput, 4)}.`;
  const geometry = (W, fs) => {
    const rowH = 1.9 * fs;
    const header = 1.5 * fs;
    const rowsBottom = header + 3 * rowH;
    const lineTop = rowsBottom + 2.2 * fs;
    return { rowH, header, rowsBottom, lineTop, height: lineTop + 3.6 * fs };
  };
  return <Investigation id="operation-mixture" kicker="Investigation" title="Mix three operations on one edge">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const nameW = textWidth('negation', fs) + 10;
      const outW = textWidth('o = −2.5', fs) + 10;
      const rest = W - nameW - outW - 4;
      const pX = nameW + outW;
      const pW = rest * 0.5 - 0.6 * fs;
      const gX = pX + rest * 0.5 + 0.6 * fs;
      const gW = rest * 0.5 - 0.6 * fs;
      const gMid = gX + gW / 2;
      const domain = [-3.2, 3.2];
      const nx = value => 0.8 * fs + (W - 1.6 * fs) * (value - domain[0]) / (domain[1] - domain[0]);
      const ly = g.lineTop + 0.8 * fs;
      return <>
        <Label x={pX} y={1.05 * fs} fill={ink.neutral}>weight p</Label>
        <Label x={gX} y={1.05 * fs} fill={ink.neutral}>{textWidth('gradient', fs) <= gW ? 'gradient' : '∂L/∂α'}</Label>
        <line x1={gMid} x2={gMid} y1={g.header + 0.2 * fs} y2={g.rowsBottom} stroke={ink.axis} strokeWidth="1" />
        {ops.map((op, index) => {
          const y = g.header + index * g.rowH + g.rowH / 2;
          const colour = opInk[op.id];
          const gw = gradPeak > 1e-12 ? (gW / 2 - 2) * op.gradient / gradPeak : 0;
          return <g key={op.id}>
            <Label x={2} y={y + 0.35 * fs} fill={colour}>{op.label}</Label>
            <Label x={nameW} y={y + 0.35 * fs} fill={ink.text}>{`o = ${round(op.output, 2)}`}</Label>
            <rect x={pX} y={y - 0.45 * fs} width={Math.max(1, pW * op.probability)} height={0.9 * fs} fill={colour} fillOpacity="0.85" />
            <rect x={pX} y={y - 0.45 * fs} width={pW} height={0.9 * fs} fill="none" stroke={ink.faint} strokeWidth="1" />
            {Math.abs(gw) > 0.5 && <rect x={gw < 0 ? gMid + gw : gMid} y={y - 0.35 * fs} width={Math.abs(gw)} height={0.7 * fs}
              fill={op.gradient < 0 ? ink.amber : ink.muted} />}
          </g>;
        })}
        <line x1={nx(domain[0])} x2={nx(domain[1])} y1={ly} y2={ly} stroke={ink.axis} strokeWidth="1.2" />
        {[-3, -2, -1, 0, 1, 2, 3].map(value => <g key={value}>
          <line x1={nx(value)} x2={nx(value)} y1={ly} y2={ly + 5} stroke={ink.axis} />
          <text className="am-tick" x={nx(value)} y={ly + 5 + 1.1 * fs} textAnchor="middle">{signed(value, 0).replace('+', '')}</text>
        </g>)}
        <path d={`M${nx(1)},${ly - 1.1 * fs} l${0.45 * fs},${0.45 * fs} l${-0.45 * fs},${0.45 * fs} l${-0.45 * fs},${-0.45 * fs} Z`} fill={ink.violet} />
        {Math.abs(state.updatedOutput - state.mixed) > 0.02 && <line x1={nx(state.mixed)} x2={nx(state.updatedOutput)} y1={ly - 0.65 * fs} y2={ly - 0.65 * fs}
          stroke={ink.amber} strokeWidth="2" />}
        <circle cx={nx(state.updatedOutput)} cy={ly - 0.65 * fs} r={Math.max(4, 0.3 * fs)} fill="none" stroke={ink.amber} strokeWidth="2" />
        <circle cx={nx(state.mixed)} cy={ly - 0.65 * fs} r={Math.max(4, 0.3 * fs)} fill={ink.text} />
        <Label x={2} y={g.lineTop - 0.6 * fs} fill={ink.neutral}>{textWidth('mixture output ō on a number line', fs) < W ? 'mixture output ō on a number line' : 'output ō'}</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Slider label="Identity logit α" value={settings.identity} min={-3} max={3} step={0.1} decimals={1} onChange={identity => setSettings({ ...settings, identity })} />
      <Slider label="Input x" value={settings.x} min={-3} max={3} step={0.5} decimals={1} onChange={x => setSettings({ ...settings, x })} />
      <button type="button" className="am-reset" onClick={() => setSettings(MIX_START)}>Reset</button>
    </div>
    <Key items={[
      { name: 'softmax weight of each operation', colour: ink.blue, line: false, mark: 'block' },
      { name: 'negative gradient: a step raises this logit', colour: ink.amber, line: false, mark: 'block' },
      { name: 'ō now', colour: ink.text, line: false, mark: 'dot' },
      { name: 'ō after one step of 0.4', colour: ink.amber, line: false, mark: 'ring' },
      { name: 'target 1', colour: ink.violet, line: false, mark: 'diamond' },
    ]} />
    <p className="am-readout" aria-live="polite">
      The weights are {ops.map(op => `${op.label} ${fixed(op.probability, 3)}`).join(', ')}, so ō = {round(state.mixed, 4)} and the loss ½(ō − 1)² is {round(state.loss, 4)}.{' '}
      {state.zeroGradient
        ? `Every architecture gradient is exactly zero because ${state.zeroGradientReason}; no step can move the mixture.`
        : `The most negative gradient belongs to ${state.descendId}, so one step of size 0.4 raises its logit and moves ō to ${round(state.updatedOutput, 4)}${state.movesTowardTarget ? ', closer to the target' : ', which is not closer to the target'}.`}
    </p>
    <Table caption={`Each operation at x = ${settings.x}. The zero and negation logits stay at ln 2 and 0.`}
      headings={['operation', 'logit', 'weight p', 'output o', '∂L/∂α']}
      rows={ops.map(op => [op.label, op.id === 'zero' ? 'ln 2' : round(op.logit, 1), fixed(op.probability, 4), round(op.output, 2), round(op.gradient, 4)])} />
  </Investigation>;
}
